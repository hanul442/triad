/* ===================== 화면: 건물 화재 (05h-fire·05o3-scar 불 번짐) =====================
   예전: 바깥 벽마다 층마다 둥근 주황 점 하나(벽 가운데, 창과 상관없이), 지붕 가운데서 검은 연기. 다 타오른 건물도 멀리서는 안 타 보였고,
        불은 늘 1층부터 위로 올라갔으며 위층이 내려앉은 건물도 원래 높이까지 불이 떠 있었다.
   지금(실제 건물 화재 모습):
   - 불은 맞은 층에서 시작해 위로 빨리, 아래로 느리게 번진다(x.fireLo~x.fireFl, 05o3-scar). 그 층들의 실제 창(07w-city 창 자리)마다
     안쪽이 주황으로 일렁이며 빛난다(창마다 세기·깜박임이 다르다).
   - 다 타오른 창에서는 불길이 창 윗부분으로 넘쳐 나와 벽을 타고 위로 핥고 오른다. 창 위로 짙은 연기가 쏟아져 나와 바람 쪽으로 기운다.
   - 연기는 불이 막 붙었을 때 회색, 다 타오르면 검게 짙어진다. 맨 위층까지 타고 속이 많이 탔으면(x.gut) 지붕을 뚫고 불길과 큰 연기 기둥이 솟는다.
   - 불이 꺼진 뒤에도 2분쯤 옅은 연기가 몇 창에서 피어오르다 멎는다(잔불).
   - 높이는 지금 남은 층(bldgH)까지만.
   멀리 있으면 입자 수를 줄인다(07q-pfx 품질 PFX.q). */
const FIV={flame:5,smoke:2.6,roof:5,smoldT:120,maxWin:24};
/* 칸의 창 자리(07w-city 창과 같은 자리): [{x,z,nx,nz,ry,f,y0,hw,ph}] */
function fivWins(r,c){const x=G.map[r][c];const k=key(r,c);const H=v3Hash,FH=FLOOR_H,IN=typeof BLD_IN!=='undefined'?BLD_IN:.08;
  const nf=Math.max(1,Math.round(bldgH(x)));const dmg=1-x.bhp/x.bmax;
  const same=(a,b)=>inb(a,b)&&G.map[a][b].t==='bldg'&&x.blk!=null&&G.map[a][b].blk===x.blk&&G.map[a][b].bhp/G.map[a][b].bmax>.5&&dmg<.5;
  const x0=c+(same(r,c-1)?0:IN),x1=c+1-(same(r,c+1)?0:IN),z0=r+(same(r-1,c)?0:IN),z1=r+1-(same(r+1,c)?0:IN);
  const out=[];if(typeof cxFaces!=='function')return out;
  const ks=x.ks||(x.ind?'ware':x.f>=8?'tower':x.dist==='res'&&x.f<=2?'house':'panel');const bk=x.blk??k;
  const s=ks==='house'&&H(bk,5)<.45?0:((typeof KSTY!=='undefined'&&KSTY[ks])||{s:0}).s;const W=(typeof CX_WIN!=='undefined'&&CX_WIN[s])||[.31,.78];const u0=((H(bk,3)*8)|0)*.37;
  for(const f of cxFaces(r,c,x0,x1,z0,z1))for(const [t,n] of cxCols(f,u0,.06))for(let i=0;i<nf;i++){const [px,pz]=cxAt(f,t,.018);
    out.push({x:px,z:pz,nx:f.nx,nz:f.nz,ry:f.ry,f:i,y0:.06+i*FH+W[0]*FH,hw:(W[1]-W[0])*FH,ph:H(k*7+n,i*13+t*100|0)});}
  return out;}
/* 창 안쪽 불빛: 건물마다 인스턴스 하나 */
function fivBuild(k){const T=V3.T;const r=kr(k),c=kc(k);const W=fivWins(r,c);
  const mat=new T.MeshBasicMaterial({color:'#ffffff',blending:T.AdditiveBlending,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const im=new T.InstancedMesh(V3.fivG||(V3.fivG=new T.PlaneGeometry(1,1)),mat,Math.max(1,W.length));im.userData.keepGeo=1;im.frustumCulled=false;
  const col=new T.Color();W.forEach((w,i)=>im.setColorAt(i,col.set(w.ph<.35?'#ffb050':'#ff7a24')));
  V3.scene.add(im);return {im,W,mat,sig:bldgH(G.map[r][c])+':'+V3.seed,m:new T.Matrix4(),q:new T.Quaternion(),e:new T.Euler(),v:new T.Vector3(),s:new T.Vector3()};}
/* 이 창이 지금 타나: 0~1 */
function fivOn(X,w,t){const lo=X.fireLo??0,hi=X.fireFl??0;if(w.f<lo-.5||w.f>hi+.5)return 0;
  const edge=Math.min(1,(hi+.5-w.f)*1.5,(w.f-(lo-.5))*1.5);   // 번지는 가장자리 층은 아직 약하다
  return Math.max(0,edge)*(X.fire||0)*(w.ph<.12?.35:1);}       // 몇 창은 방이 덜 탄다
v3FiresDraw=function(now){if(!V3.T||!G)return;V3.fireO=V3.fireO||new Map();const want=new Set(G.fires||[]);
  for(const [k,o] of V3.fireO){const X=G.map[kr(k)][kc(k)];const sig=X.t==='bldg'?bldgH(X)+':'+V3.seed:'';
    if(!want.has(k)||X.t!=='bldg'||o.sig!==sig||!o.im){if(o.im){V3.scene.remove(o.im);o.mat.dispose();o.im.dispose&&o.im.dispose();}else if(o.g){V3.scene.remove(o.g);}V3.fireO.delete(k);}}
  const t=now/1000;
  for(const k of want){const X=G.map[kr(k)][kc(k)];if(X.t!=='bldg')continue;let o=V3.fireO.get(k);if(!o){o=fivBuild(k);V3.fireO.set(k,o);}
    o.W.forEach((w,i)=>{const I=fivOn(X,w,t);const fl=.65+Math.sin(t*(9+w.ph*7)+w.ph*40)*.2+Math.sin(t*(4.3+w.ph*3)+w.ph*9)*.15;
      const a=I*fl;o.e.set(0,w.ry,0);o.q.setFromEuler(o.e);o.v.set(w.x,w.y0+w.hw*.5,w.z);
      if(a<.02)o.s.set(0,0,0);else o.s.set(.11,w.hw*.92,1);o.m.compose(o.v,o.q,o.s);o.im.setMatrixAt(i,o.m);
      o.im.setColorAt(i,(o.c||(o.c=new V3.T.Color())).setRGB(Math.min(1,1.05*a),Math.min(1,(.3+.2*w.ph)*a),.06*a*a));});
    o.im.instanceMatrix.needsUpdate=true;if(o.im.instanceColor)o.im.instanceColor.needsUpdate=true;}};
/* 불길·연기 입자 */
const FIV_E=new Map();   // k -> {acc...}
function fivEmit(X,k,dt,cs,far){const r=kr(k),c=kc(k);let e=FIV_E.get(k);const sig=bldgH(X)+':'+V3.seed;
  if(!e||e.sig!==sig){e={sig,W:fivWins(r,c),a:0,s:0,rf:0,t0:PFX.t};FIV_E.set(k,e);}
  const d=Math.hypot(c+.5-cs.x,r+.5-cs.z);const lod=(d>far?.2:d>far*.6?.55:1)*PFX.q;const I=X.fire||0;const wx=DS.wind[0],wz=DS.wind[1];
  const burn=e.W.filter(w=>fivOn(X,w,0)>.05);if(!burn.length)return;
  // 너무 많으면 이번 프레임에 몇 창만(돌아가며)
  const n=Math.min(burn.length,FIV.maxWin);const sc=burn.length/n;
  e.a+=dt*FIV.flame*I*n*lod*sc;e.s+=dt*FIV.smoke*(.4+I)*n*lod*sc;
  let g=0;while(e.a>=1&&g++<24){e.a-=1;const w=burn[Math.random()*burn.length|0];const p=fivOn(X,w,0);if(p<.35||Math.random()>p)continue;
    // 창 윗부분에서 넘쳐 나와 벽을 타고 오른다
    const y=w.y0+w.hw*pfxR(.55,.95),out=pfxR(.01,.05),side=pfxR(-.045,.045);
    pfx({x:w.x+w.nx*out+w.nz*side,y,z:w.z+w.nz*out-w.nx*side,vx:w.nx*pfxR(.05,.16),vy:pfxR(.22,.5)*(.6+p*.6),vz:w.nz*pfxR(.05,.16),drag:.9,acc:.25,life:pfxR(.5,.95)*(.6+p*.5),
      s0:pfxR(.18,.28)*(.7+p*.5),s1:.06,k:PFXK.FIRE,col:Math.random()<.3?'#ffe2b0':'#ffb066',a:.92,fi:.1,rs:(Math.random()-.5)*2,wind:.5});}
  g=0;while(e.s>=1&&g++<16){e.s-=1;const w=burn[Math.random()*burn.length|0];const p=fivOn(X,w,0);
    const dark=I>.55?(Math.random()<.55?'#1d1a17':'#2c2824'):(Math.random()<.5?'#4a4540':'#5d5852');
    pfx({x:w.x+w.nx*.04,y:w.y0+w.hw*.9,z:w.z+w.nz*.04,vx:w.nx*pfxR(.06,.14)+wx*.5,vy:pfxR(.28,.5),vz:w.nz*pfxR(.06,.14)+wz*.5,drag:.25,acc:.03,life:pfxR(6,10),
      s0:.1,s1:pfxR(.55,.95)*(.6+p*.6),col:dark,a:.5+I*.15,fi:.06,em:p>.5?'#ff6a1a':null,emI:1,emK:.07});}
  // 지붕을 뚫은 불: 맨 위층까지 탔고 속이 많이 탔으면
  const top=roofFl(X)-1;if((X.fireFl??0)>=top-.2&&I>.5&&(X.gut||0)>.45){const b=bldgBox(r,c);const cx=(b[0]+b[1])/2,cz=(b[2]+b[3])/2,hw=(b[1]-b[0])*.32,y=v3Top(r,c);
    e.rf+=dt*FIV.roof*I*lod*(1+(X.gut||0));g=0;while(e.rf>=1&&g++<10){e.rf-=1;
      pfx({x:cx+pfxR(-1,1)*hw,y:y+.01,z:cz+pfxR(-1,1)*hw,vx:0,vy:pfxR(.35,.7),vz:0,drag:.6,acc:.25,life:pfxR(.5,.9),s0:pfxR(.12,.2),s1:.05,k:PFXK.FIRE,col:'#ffc27a',a:.9,fi:.1,rs:(Math.random()-.5)*2,wind:.6});
      pfx({x:cx+pfxR(-1,1)*hw,y:y+.15,z:cz+pfxR(-1,1)*hw,vx:wx*.6,vy:pfxR(.5,.8),vz:wz*.6,drag:.08,acc:.02,life:pfxR(10,15),s0:.3,s1:pfxR(1.6,2.4),col:Math.random()<.6?'#1f1c19':'#35302b',a:.6,fi:.06,em:'#ff6a1a',emI:1.3,emK:.08});}}}
/* 잔불: 꺼진 뒤 한동안 옅은 연기 */
function fivSmold(dt,cs,far){const S=V3.fivS||(V3.fivS=new Map());const now=PFX.t;
  for(const [k,o] of S){const X=G.map[kr(k)][kc(k)];const age=now-o.t0;if(age>FIV.smoldT||X.t!=='bldg'||X.fire>0){S.delete(k);continue;}
    const d=Math.hypot(kc(k)+.5-cs.x,kr(k)+.5-cs.z);if(d>far)continue;o.a+=dt*1.2*(1-age/FIV.smoldT)*PFX.q;
    while(o.a>=1){o.a-=1;const w=o.W[Math.random()*o.W.length|0];if(!w)break;
      pfx({x:w.x+w.nx*.04,y:w.y0+w.hw*.9,z:w.z+w.nz*.04,vx:DS.wind[0]*.5,vy:pfxR(.15,.3),vz:DS.wind[1]*.5,drag:.2,acc:.02,life:pfxR(5,8),s0:.06,s1:pfxR(.35,.6),col:Math.random()<.5?'#6a655e':'#57524c',a:.35,fi:.1});}}}
pfxBldgFires=function(dt,cs,far){if(!G)return;const want=new Set(G.fires||[]);
  for(const k of FIV_E.keys())if(!want.has(k)){const X=G.map[kr(k)][kc(k)];const e=FIV_E.get(k);
    if(X&&X.t==='bldg'&&X.burnt){const lo=Math.floor(X.fireLo??0),hi=Math.floor(X.fireFl??0);const W=e.W.filter(w=>w.f>=lo&&w.f<=hi&&Math.random()<.25);
      if(W.length)(V3.fivS||(V3.fivS=new Map())).set(k,{t0:PFX.t,a:0,W});}
    FIV_E.delete(k);}
  for(const k of want){const X=G.map[kr(k)][kc(k)];if(!X||X.t!=='bldg')continue;try{fivEmit(X,k,dt,cs,far);}catch(e){}}
  fivSmold(dt,cs,far);};
