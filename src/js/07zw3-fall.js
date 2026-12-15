/* ===================== 화면: 건물이 층째 꺾여 내려앉고, 큰 덩이는 부서져 굴러간다 (05o4-struct·05q3-fall) =====================
   예전 v3FxCollapse: 층마다 통짜 상자를 쌓고 경첩으로 35~65° 기울인 뒤, 상자들이 바닥까지 다 내려오기 전(55%)에 멈춘 채
   '영구 잔해'로 붙박였다. 그래서 무너진 자리에 창문 무늬가 그대로인 기운 탑이 남고, 헬기·옆 건물과 겹쳐 보였다.
   지금:
   - 층마다 네 덩이(2×2)로 나눈다. 꺾인 층 위는 한 몸으로 떨어지다가, 아래(쌓인 잔해 위)에 닿는 층부터 차례로 부서진다(팬케이크).
   - 약한 쪽(x.cdir)이 있으면 꺾인 층 모서리를 축으로 중력에 따라 점점 빨리 기운다. 일정 각도를 넘으면 덩이들이 떨어져 나가
     제 속도·회전 그대로 날아가고, 땅·지붕에 닿으면 작은 조각으로 부서진다.
   - 작은 조각(인스턴스 하나로 그림)은 중력으로 떨어지고, 튀고, 구르다 멈춘다. 다른 건물 벽에 부딪히면 튕기고 지붕 위에는 얹힌다.
     30초쯤 뒤 땅속으로 천천히 가라앉는다(그 자리는 지도 잔해 더미·돌무더기 그림이 이어받는다).
   - 위층만 내려앉을 때(05o4-struct x.lost)도 같은 방법: 그 층들이 남은 지붕 위로 떨어져 부서지고, 조각 일부는 가장자리에서 길로 굴러떨어진다.
   - 맞은 구멍(05o3-scar)에서 콘크리트 조각이 쏟아져 벽을 타고 떨어져 길에 구른다.
   1칸 ≈ 9.4 m(한 층 3 m = FLOOR_H .32), 중력 ≈ 1.05칸/초². */
const FAL={g:1.15,cap:1400,life:32,sink:4,rest:.035,maxFx:3};
const FAL_COL=['#6e6a63','#5f5b55','#7d786f','#57534d','#857f75','#4a4642'];
/* ---------- 작은 조각: 인스턴스 하나 ---------- */
const CHK={P:[],im:null,i:0};
function chkInit(){const T=V3.T;if(!T||!V3.G)return false;if(CHK.im&&CHK.im.parent===V3.G.fx)return true;
  if(CHK.im){if(CHK.im.parent)CHK.im.parent.remove(CHK.im);}
  const geo=new T.BoxGeometry(1,1,1);const mat=new T.MeshStandardMaterial({color:'#ffffff',roughness:.95,flatShading:true});if(typeof v3FowMat==='function')v3FowMat(mat);
  const im=new T.InstancedMesh(geo,mat,FAL.cap);im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;im.count=0;im.userData.keepGeo=1;im.userData.keepMat=1;
  im.instanceMatrix.setUsage(T.DynamicDrawUsage);const col=new T.Color();for(let i=0;i<FAL.cap;i++)im.setColorAt(i,col.set('#000000'));
  V3.G.fx.add(im);CHK.im=im;CHK.P=[];CHK.i=0;CHK.m=new T.Matrix4();CHK.q=new T.Quaternion();CHK.e=new T.Euler();CHK.v=new T.Vector3();CHK.s=new T.Vector3();CHK.c=new T.Color();return true;}
/* 조각 하나: 위치·속도·크기·색. 수명이 다하면 가라앉는다 */
function chk(o){if(!chkInit())return;const P=CHK.P;let p;
  if(P.length<FAL.cap){p={};P.push(p);p.slot=P.length-1;}else{p=P[CHK.i];CHK.i=(CHK.i+1)%FAL.cap;}
  Object.assign(p,{x:o.x,y:o.y,z:o.z,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,sx:o.sx||.04,sy:o.sy||o.sx*.55||.02,sz:o.sz||o.sx*.8||.03,
    rx:Math.random()*6.28,ry:Math.random()*6.28,rz:Math.random()*6.28,wx:(Math.random()-.5)*9,wy:(Math.random()-.5)*6,wz:(Math.random()-.5)*9,
    t:0,life:(o.life||FAL.life)*(.8+Math.random()*.4),rest:false,dl:o.dl||0});
  CHK.im.setColorAt(p.slot,CHK.c.set(o.col||FAL_COL[Math.random()*FAL_COL.length|0]));CHK.im.instanceColor.needsUpdate=true;
  CHK.im.count=Math.max(CHK.im.count,P.length);}
/* (x,z,y)가 다른 서 있는 건물 벽 속이면 그 상자 [x0,x1,z0,z1] */
function falWall(x,z,y,skip){const r=Math.floor(z),c=Math.floor(x);if(!inb(r,c))return null;const X=G.map[r][c];if(X.t!=='bldg'||(skip&&skip.r===r&&skip.c===c))return null;
  const b=bldgBox(r,c);if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&y<v3Top(r,c)-.04)return b;return null;}
/* 바닥 높이: 서 있는 건물 상자 안이면 지붕, 아니면 땅(무너진 칸은 돌무더기 조금) */
function falGround(x,z,skip,y){const r=Math.floor(z),c=Math.floor(x);if(!inb(r,c))return 0;const X=G.map[r][c];
  if(X.t==='bldg'&&!(skip&&skip.r===r&&skip.c===c)){const b=bldgBox(r,c);if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]){const top=v3Top(r,c);if(y==null||y>top-.04)return top;}}
  if(skip&&skip.r===r&&skip.c===c&&skip.pile!=null){const b=skip.box;if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])return skip.pile;}
  return X.t==='rubble'?.03:.005;}
function chkFrame(dt){if(!CHK.im||!CHK.P.length)return;const P=CHK.P,g=FAL.g,m=CHK.m,q=CHK.q,e=CHK.e,v=CHK.v,s=CHK.s;let any=false;
  for(const p of P){if(p.dead)continue;if(p.dl>0){p.dl-=dt;m.makeScale(0,0,0);CHK.im.setMatrixAt(p.slot,m);any=true;continue;}
    p.t+=dt;let k=1;
    if(p.t>p.life){k=1-(p.t-p.life)/FAL.sink;if(k<=0){p.dead=true;m.makeScale(0,0,0);CHK.im.setMatrixAt(p.slot,m);any=true;continue;}}
    if(!p.rest){p.vy-=g*dt;const nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;
      // 다른 건물 벽에 부딪힘: 벽 높이보다 낮으면 튕긴다
      const r=p.sy*.5;
      if(falWall(nx,nz,p.y,p.own)){p.vx*=-.25;p.vz*=-.25;}else{p.x=nx;p.z=nz;}
      const wb=falWall(p.x,p.z,p.y,p.own);if(wb){// 벽 속에서 생겼으면 가까운 바깥으로
        const d=[p.x-wb[0],wb[1]-p.x,p.z-wb[2],wb[3]-p.z];const m=d.indexOf(Math.min(...d));if(m===0)p.x=wb[0]-.01;else if(m===1)p.x=wb[1]+.01;else if(m===2)p.z=wb[2]-.01;else p.z=wb[3]+.01;}
      p.y+=p.vy*dt;const gy=falGround(p.x,p.z,p.own,p.y)+r;
      if(p.y<=gy){p.y=gy;if(p.vy<-.25){p.vy=-p.vy*.22;p.vx*=.62;p.vz*=.62;p.wx*=.5;p.wz*=.5;}
        else{p.vy=0;const sp=Math.hypot(p.vx,p.vz);const f=Math.max(0,1-dt*(sp>.3?3.2:7));p.vx*=f;p.vz*=f;
          // 구른다: 가는 쪽으로 돈다
          if(sp>.02){const rr=Math.max(.01,r);p.wx=p.vz/rr;p.wz=-p.vx/rr;p.wy*=.9;}else{p.rest=true;}}}
      p.rx+=p.wx*dt;p.ry+=p.wy*dt;p.rz+=p.wz*dt;}
    e.set(p.rx,p.ry,p.rz);q.setFromEuler(e);v.set(p.x,p.y-(1-k)*p.sy*1.2,p.z);s.set(p.sx*k,p.sy*k,p.sz*k);m.compose(v,q,s);CHK.im.setMatrixAt(p.slot,m);any=true;}
  if(any)CHK.im.instanceMatrix.needsUpdate=true;}
/* 큰 덩이 하나를 조각으로 부순다 */
function chkBreak(x,y,z,w,h,d,vx,vy,vz,col,own,n){n=n||Math.max(3,Math.round(6+w*d*130));const pw=Math.cbrt(w*h*d);
  // 큰 바닥판 조각 몇 개 + 부스러기 여럿(멱법칙처럼 작은 것이 많다)
  for(let i=0;i<n;i++){const big=i<n*.18;const s=pw*(big?.32+Math.random()*.22:.06+Math.pow(Math.random(),1.8)*.22);
    chk({x:x+(Math.random()-.5)*w,y:y+(Math.random()-.5)*h*.6,z:z+(Math.random()-.5)*d,
    vx:vx*.25+(Math.random()-.5)*.6,vy:Math.abs(vy)*.08+Math.random()*.35,vz:vz*.25+(Math.random()-.5)*.6,sx:s*(1+Math.random()*.6),sy:s*(big?.22+Math.random()*.15:.4+Math.random()*.4),sz:s*(.7+Math.random()*.5),col:Math.random()<.3?col:null,own});}}
/* 먼지 한 뭉치(입자 엔진이 있으면) */
function falDust(x,y,z,s,n){if(typeof pfx!=='function'||typeof PFX==='undefined')return;if(!PFX.on&&typeof pfxInit==='function')pfxInit();if(!PFX.on)return;
  const c=typeof pfxDustC==='function'?pfxDustC:()=>'#a99a83';for(let i=0;i<(n||4);i++){const a=Math.random()*6.283;
    pfx({x:x+Math.cos(a)*s*.2,y,z:z+Math.sin(a)*s*.2,vx:Math.cos(a)*(.3+Math.random()*.6)*s,vy:.15+Math.random()*.4,vz:Math.sin(a)*(.3+Math.random()*.6)*s,drag:1.4,acc:.01,life:6+Math.random()*8,s0:.25*s,s1:(1+Math.random())*s,col:c(),a:.5,fi:.04});}}
/* ---------- 층 덩이 ---------- */
function falMat(x,k){const T=V3.T;const st=(typeof KSTY!=='undefined'&&KSTY[x.ks])||null;const bk=x.blk??k;const col=st?st.c[(v3Hash(bk,7)*st.c.length)|0]:'#8f8b84';
  const mat=new T.MeshStandardMaterial({map:V3.M.wall&&V3.M.wall.map||null,color:col,roughness:.95});if(typeof v3FowMat==='function')v3FowMat(mat);return {mat,col};}
/* 층 fl0..fl1-1을 2×2 덩이로 만든다 */
function falBlocks(r,c,fl0,fl1,mat,root){const T=V3.T;const b=bldgBox(r,c);const w=(b[1]-b[0])/2,d=(b[3]-b[2])/2;const B=[];
  const geo=new T.BoxGeometry(w*.985,FLOOR_H*.97,d*.985);B.geo=geo;
  for(let f=fl0;f<fl1;f++)for(let i=0;i<2;i++)for(let j=0;j<2;j++){const m=new T.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;m.userData.keepGeo=1;m.userData.keepMat=1;
    m.position.set(b[0]+w*(i+.5),.06+(f+.5)*FLOOR_H,b[2]+d*(j+.5));root.add(m);B.push({m,f,i,j,w,d,st:'grp',vx:0,vy:0,vz:0,ax:new T.Vector3(1,0,0),av:0});}
  return B;}
/* 한 장면: 덩이들의 움직임을 프레임마다 돌린다 */
const FAL_RUN=[];
function falRun(o){FAL_RUN.push(o);if(FAL_RUN.length>FAL.maxFx){const old=FAL_RUN.shift();old.end();}}
function falFrame(dt){for(const o of FAL_RUN.slice()){if(o.step(dt)){o.end();FAL_RUN.splice(FAL_RUN.indexOf(o),1);}}}
/* 덩이를 떼어 내 자유롭게 날아가게 */
function falFree(o,B,vx,vy,vz,wa,wv){const T=V3.T;const p=new T.Vector3();B.m.getWorldPosition(p);const q=new T.Quaternion();B.m.getWorldQuaternion(q);
  o.root.attach?o.root.attach(B.m):null;B.m.position.copy(p);B.m.quaternion.copy(q);B.st='free';B.vx=vx;B.vy=vy;B.vz=vz;B.ax=wa.clone().normalize();B.av=wv;}
function falStepFree(o,B,dt){const T=V3.T;B.vy-=FAL.g*dt;B.m.position.x+=B.vx*dt;B.m.position.y+=B.vy*dt;B.m.position.z+=B.vz*dt;
  if(B.av){const q=new T.Quaternion().setFromAxisAngle(B.ax,B.av*dt);B.m.quaternion.premultiply(q);}
  const p=B.m.position;if(falWall(p.x,p.z,p.y,o.own)){B.vx*=-.3;B.vz*=-.3;falSmash(o,B,p.y);return;}
  const gy=falGround(p.x,p.z,o.own,p.y);if(p.y-FLOOR_H*.4<=gy){falSmash(o,B,Math.max(gy+FLOOR_H*.25,p.y));}}
/* 덩이가 부딪혀 부서진다 */
function falSmash(o,B,y){const p=B.m.position;B.st='gone';B.m.visible=false;chkBreak(p.x,y,p.z,B.w,FLOOR_H,B.d,B.vx,B.vy,B.vz,o.col,o.own);
  if(Math.random()<.5)falDust(p.x,y,p.z,.5+Math.random()*.4,3);if(Math.random()<.3&&typeof v3Debris==='function')v3Debris(p.x,y,p.z,3,.5);
  V3.shake=Math.max(V3.shake||0,.04);}
/* ---------- 칸 전체 붕괴 ---------- */
function fallFx(r,c,f){if(!V3.on||!V3.T)return;const T=V3.T;const X=G.map[r][c];const k=key(r,c);const nf=Math.max(1,f||3);
  const {mat,col}=falMat(X,k);const root=new T.Group();V3.G.fx.add(root);const b=bldgBox(r,c);
  const own={r,c,box:b,pile:.04};const ds=X&&X.cdir>=0?X.cdir:-1;
  const fail=Math.min(nf-1,Math.random()<.6?0:1);   // 꺾인 층
  const B=falBlocks(r,c,0,nf,mat,root);
  // 꺾인 층 위는 한 덩어리(grp)로, 아래는 제자리(base)
  const grp=new T.Group();grp.position.set((b[0]+b[1])/2,.06+fail*FLOOR_H,(b[2]+b[3])/2);root.add(grp);const lower=[];
  for(const q of B){if(q.f>=fail)grp.attach(q.m);else{q.st='base';lower.push(q);}}
  const o={root,own,col,B,grp,t:0,v:0,front:.06+fail*FLOOR_H,top:.06+fail*FLOOR_H,ds,th:0,w:0,broke:false,nf,fail};
  const lx=ds>=0?[0,1,0,-1][ds]:0,lz=ds>=0?[-1,0,1,0][ds]:0;
  if(ds>=0){// 기울기 축: 약한 쪽 아래 모서리
    const hx=ds===1?b[1]:ds===3?b[0]:(b[0]+b[1])/2,hz=ds===0?b[2]:ds===2?b[3]:(b[2]+b[3])/2,hy=.06+fail*FLOOR_H;
    const piv=new T.Group();piv.position.set(hx,hy,hz);root.add(piv);piv.attach(grp);o.piv=piv;o.axis=new T.Vector3(lz,0,-lx).normalize();
    o.hgt=(nf-fail)*FLOOR_H;o.thB=(X.ctilt||45)*Math.PI/180*.55;o.w=.08;}
  // 아래층: 위가 떠난 뒤 조금 있다 제자리에서 주저앉는다
  o.lowT=ds>=0?.9:0;
  o.step=dt=>{o.t+=dt;const g=FAL.g;
    if(ds>=0&&!o.broke){// 기울며 쓰러짐: 넘어지는 막대처럼 각가속도 ∝ sin θ
      const al=1.5*g/Math.max(.3,o.hgt)*Math.sin(o.th+.06);o.w+=al*dt;o.th+=o.w*dt;o.piv.quaternion.setFromAxisAngle(o.axis,o.th);
      // 위층 끝부터 덩이가 떨어져 나간다
      const brk=o.thB;if(o.th>brk*.55){for(const q of B){if(q.st!=='grp')continue;const hf=(q.f-o.fail+.5)/(o.nf-o.fail);
          if(o.th>brk*(1-hf*.45)||o.th>brk){const p=new T.Vector3();q.m.getWorldPosition(p);const rx=p.x-o.piv.position.x,ry=p.y-o.piv.position.y,rz=p.z-o.piv.position.z;
            const cr=new T.Vector3().crossVectors(o.axis,new T.Vector3(rx,ry,rz)).multiplyScalar(o.w);   // v = ω × r
            falFree(o,q,cr.x*(.8+Math.random()*.4)+(Math.random()-.5)*.2,cr.y,cr.z*(.8+Math.random()*.4)+(Math.random()-.5)*.2,o.axis,o.w*(.6+Math.random()*.6));}}}
      if(!B.some(q=>q.st==='grp'))o.broke=true;}
    else if(ds<0){// 팬케이크: 위층 덩어리가 떨어져 쌓인 잔해 위에서 한 층씩 부서진다
      const live=B.filter(q=>q.st==='grp');
      if(live.length){o.v+=g*dt;const dy=o.v*dt;o.grp.position.y-=dy;o.front-=dy;
        // 조금씩 기울고 비틀린다
        o.grp.rotation.z=Math.sin(o.t*1.3)*.02*o.t;o.grp.rotation.x=Math.cos(o.t*1.1)*.015*o.t;
        if(o.front<=o.top){// 맨 아래 층이 쌓인 잔해에 닿음
          const fl=Math.min(...live.map(q=>q.f));for(const q of live)if(q.f===fl){const p=new T.Vector3();q.m.getWorldPosition(p);q.vx=(p.x-(b[0]+b[1])/2)*1.6;q.vz=(p.z-(b[2]+b[3])/2)*1.6;q.vy=-o.v;falSmash(o,q,o.top+FLOOR_H*.3);}
          o.front+=FLOOR_H;o.top+=FLOOR_H*.12;own.pile=o.top;o.v*=.72;V3.shake=Math.max(V3.shake||0,.06);
          // 가장자리 덩이가 가끔 떨어져 나와 길로 떨어진다
          for(const q of live)if(q.st==='grp'&&Math.random()<.04){const cx=(q.i-.5)*2,cz=(q.j-.5)*2;falFree(o,q,cx*(.3+Math.random()*.5),-o.v*.5,cz*(.3+Math.random()*.5),new T.Vector3(cz,0,-cx),.8+Math.random());}}}}
    for(const q of B)if(q.st==='free')falStepFree(o,q,dt);
    // 아래층(꺾인 층 밑)이 주저앉는다
    if(o.t>o.lowT){for(const q of lower){if(q.st!=='base')continue;if(Math.random()<dt*2.2){q.vx=(Math.random()-.5)*.4;q.vz=(Math.random()-.5)*.4;q.vy=0;falSmash(o,q,.06+q.f*FLOOR_H*.35+FLOOR_H*.2);}}}
    return o.t>9||B.every(q=>q.st==='gone'||q.st==='base'&&false);};
  o.end=()=>{for(const q of B)if(q.st!=='gone'){const p=new T.Vector3();q.m.getWorldPosition(p);q.st='gone';chkBreak(p.x,Math.max(.05,p.y*.3),p.z,q.w,FLOOR_H,q.d,0,0,0,col,own,4);}
    V3.G.fx.remove(root);B.geo.dispose();mat.dispose();};
  falRun(o);
  // 처음 떨어져 나오는 벽 조각과 무너지는 소리
  chkBreak((b[0]+b[1])/2,.06+fail*FLOOR_H+.1,(b[2]+b[3])/2,b[1]-b[0],.2,b[3]-b[2],lx*.6,.3,lz*.6,col,own,14);
  if(typeof dsScar==='function')dsScar('rubble',(b[0]+b[1])/2+lx*.4,(b[2]+b[3])/2+lz*.4,.9);
  setTimeout(()=>{if(!V3.on)return;V3.shake=Math.max(V3.shake||0,.25);if(typeof sndCrumble==='function')sndCrumble(c+.5,r+.5,f);},600);}
/* ---------- 위층만 내려앉음 ---------- */
function falFloorFx(r,c,rf0,rf1){if(!V3.on||!V3.T)return;const T=V3.T;const X=G.map[r][c];if(!X||X.t!=='bldg')return;const k=key(r,c);
  const {mat,col}=falMat(X,k);const root=new T.Group();V3.G.fx.add(root);const b=bldgBox(r,c);const own={r,c,box:b,pile:.06+rf1*FLOOR_H};
  const B=falBlocks(r,c,rf1,rf0,mat,root);const grp=new T.Group();grp.position.set((b[0]+b[1])/2,.06+rf1*FLOOR_H,(b[2]+b[3])/2);root.add(grp);for(const q of B)grp.attach(q.m);
  const side=X._stSide!=null?X._stSide:-1;const lx=side>=0?[0,1,0,-1][side]:0,lz=side>=0?[-1,0,1,0][side]:0;
  const o={root,own,col,B,t:0,v:0,front:.06+rf1*FLOOR_H,top:.06+rf1*FLOOR_H};
  o.step=dt=>{o.t+=dt;const live=B.filter(q=>q.st==='grp');
    if(live.length){o.v+=FAL.g*dt;const dy=o.v*dt;grp.position.y-=dy;grp.position.x+=lx*dy*.35;grp.position.z+=lz*dy*.35;o.front-=dy;
      grp.rotation.x+=lz*dt*.5;grp.rotation.z-=lx*dt*.5;
      if(o.front<=o.top){const fl=Math.min(...live.map(q=>q.f));for(const q of live)if(q.f===fl){const p=new T.Vector3();q.m.getWorldPosition(p);
          // 지붕 가장자리 덩이는 길 쪽으로 밀려 떨어진다
          const cx=(q.i-.5)*2,cz=(q.j-.5)*2;const out=(cx*lx+cz*lz)>0||Math.random()<.25;
          if(out){falFree(o,q,(cx*.5+lx*.8)*(.5+Math.random()*.5),.1,(cz*.5+lz*.8)*(.5+Math.random()*.5),new T.Vector3(cz+lz,0,-cx-lx),1+Math.random());}
          else{q.vx=cx*.7+lx*.6;q.vz=cz*.7+lz*.6;q.vy=-o.v;falSmash(o,q,o.top+FLOOR_H*.2);}}
        o.front+=FLOOR_H;o.top+=FLOOR_H*.1;own.pile=o.top;o.v*=.7;}}
    for(const q of B)if(q.st==='free')falStepFree(o,q,dt);
    return o.t>7||B.every(q=>q.st==='gone');};
  o.end=()=>{for(const q of B)if(q.st!=='gone'){const p=new T.Vector3();q.m.getWorldPosition(p);q.st='gone';chkBreak(p.x,p.y,p.z,q.w,FLOOR_H,q.d,0,0,0,col,own,3);}V3.G.fx.remove(root);B.geo.dispose();mat.dispose();};
  falRun(o);falDust((b[0]+b[1])/2,.06+rf1*FLOOR_H,(b[2]+b[3])/2,.9,8);
  if(typeof dsDust==='function')dsDust(c+.5,r+.5,1.1,12000,8,null,(rf1+.5)*FLOOR_H*.6);V3.shake=Math.max(V3.shake||0,.08);if(typeof sfx==='function')sfx('boom',.9,c+.5,r+.5);}
/* ---------- 맞은 구멍에서 쏟아지는 조각 ---------- */
function falScarFx(r,c,q,kg){if(!V3.on||!V3.T||!q)return;const X=G.map[r][c];if(!X||X.t!=='bldg')return;const b=bldgBox(r,c);
  const n=Math.min(40,Math.round(3+Math.cbrt(Math.max(.3,kg))*5));const big=Math.cbrt(Math.max(.3,kg));const own={r,c,box:b};
  const st=(typeof KSTY!=='undefined'&&KSTY[X.ks])||null;const col=st?st.c[(v3Hash(X.blk??key(r,c),7)*st.c.length)|0]:null;
  if(q.s===4){const x=c+q.t,z=r+q.u,y=v3Top(r,c)+.01;for(let i=0;i<n;i++){const a=Math.random()*6.283,sp=(.2+Math.random()*.9)*big*.5;const s=.012+Math.random()*.03*Math.min(2,big*.6);
      chk({x,y,z,vx:Math.cos(a)*sp,vy:.6+Math.random()*1.4*Math.min(2,big*.6),vz:Math.sin(a)*sp,sx:s,col:Math.random()<.4?col:null,own:null,life:24});}return;}
  const nx=[0,1,0,-1][q.s],nz=[-1,0,1,0][q.s];
  const fx=nx>0?b[1]:nx<0?b[0]:b[0]+(b[1]-b[0])*q.t,fz=nz>0?b[3]:nz<0?b[2]:b[2]+(b[3]-b[2])*q.t;
  const y=Math.min(v3Top(r,c)-.03,.06+(q.fl+.45)*FLOOR_H);
  for(let i=0;i<n;i++){const s=.01+Math.random()*.026*Math.min(2.2,big*.6);const out=(.12+Math.pow(Math.random(),1.6)*.85)*Math.min(2.2,.6+big*.3);   // 대부분 벽 밑에, 몇 개만 멀리
    const lat=(Math.random()-.5)*.8*out;
    chk({x:fx+nx*.03+(nz?0:0)+(Math.random()-.5)*q.R*1.2*Math.abs(nz),y:y+(Math.random()-.5)*q.R,z:fz+nz*.03+(Math.random()-.5)*q.R*1.2*Math.abs(nx),
      vx:nx*out+(nz?lat:0),vy:Math.random()*.6,vz:nz*out+(nx?lat:0),sx:s,col:Math.random()<.4?col:null,own:null,life:24,dl:Math.random()*.15});}
  if(kg>=1.5)falDust(fx+nx*.05,y,fz+nz*.05,.35+big*.1,2);}
/* ---------- 연결 ---------- */
Object.assign(FXH,{floorFall:falFloorFx,scar:falScarFx});
// 느린 기기에서도 떨어지는 시간이 맞게: 프레임 dt(최대 .05) 대신 실제 흐른 시간을 잘게 나눠 돈다
if(typeof dsFrame==='function'){const _f=dsFrame;dsFrame=function(now,dt){_f(now,dt);if(!V3.on)return;
  let t=Math.min(.25,Math.max(0,(now-(FAL.last??now))/1000));FAL.last=now;if(typeof G!=='undefined'&&G&&G.paused)t=0;
  try{while(t>1e-4){const h=Math.min(.034,t);t-=h;falFrame(h);chkFrame(h);}}catch(e){console.warn('fall fx',e);}};}
