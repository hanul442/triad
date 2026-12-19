/* ===================== 큰 연출: 미사일 폭발·포병 발사 (07zzc-bigfx) =====================
   2026-12-18 한서: "미사일 폭발이 너무 슴슴, 연기·불도 슴슴, 연기가 더 났으면. 탄도미사일도. 포병 진지에서 쏘는 모습이 하나도 안 보인다."
   - 순항·탄도미사일 탄착: 폭탄 공습(07x-strike)보다 큰 불덩이·버섯 연기·바닥 먼지 벽·충격파·유리 파편,
     그리고 몇 분 남는 검은 연기 기둥과 여러 군데 타는 불. 탄도미사일은 수직으로 꽂혀 흙기둥이 높이 솟는다.
   - 미사일 꼬리 연기: 스프라이트 몇 개 대신 빛을 받는 입자(07q-pfx)로, 하늘에 한동안 남는 비행운.
     발사 차량에서 쏠 때는 땅을 덮는 흰 발사 연기와 불꽃.
   - 포병 화력진지(fbat): 포탄이 실제로 나가는 순간 포 한 문이 표적 쪽으로 포신을 돌리고,
     포구 화염·포구 제퇴기 옆 불꽃·앞으로 밀려 나가는 흰 연기·땅에서 일어나는 먼지·포신 주퇴(반동)·소리.
   - 불(pfxFire)과 불타는 건물 연기를 더 짙고 크게.
   화면만 바꾼다. 시뮬 결과(피해·명중·시간)는 그대로. BFX.off=1이면 예전 모습. */
const BFX={off:0,P:{cruise:1.35,tbm:1.75,down:.55},plume:{cruise:150,tbm:200},gun:{P:1.4}};
const bfxR=(a,b)=>a+Math.random()*(b-a);
const bfxOk=()=>!BFX.off&&V3.on&&typeof pfx==='function'&&(PFX.on||(pfxInit(),PFX.on));
function bfxNear(x,z){const cs=V3.cs;if(!cs)return .5;const d=Math.hypot(cs.x-x,cs.z-z);return Math.min(1,Math.max(0,1.3-d/(cs.d*1.4)));}
function bfxLater(ms,fn){V3.fx.push({o:new V3.T.Object3D(),t0:performance.now()+ms,dur:60,upd:o=>{if(o.userData.d)return;o.userData.d=1;try{fn();}catch(e){}}});}

/* ---------- 1) 미사일 탄착 ---------- */
{const _old=v3MsBoom;v3MsBoom=function(x,z,R){if(!bfxOk())return _old.apply(this,arguments);
  const kind=R>2?'tbm':R>1?'cruise':'down';const P=BFX.P[kind];const big=kind!=='down';
  const top=v3TopAt(x,z),onB=top>.2,y=onB?top+.08:top+.06;const near=bfxNear(x,z);   // 건물에 맞으면 지붕 위에서 터지는 모습(속에서 터뜨리면 벽에 가려 안 보인다)
  // 섬광: 장면 전체가 하얗게
  if(typeof v3ScreenFlash==='function')v3ScreenFlash((big?.95:.45)*near);
  if(V3.flash){V3.flash.position.set(x,y+1.4,z);V3.flash.intensity=Math.max(V3.flash.intensity,big?80:30);V3.flashT=performance.now();}
  pfx({x,y:y+.3,z,life:.22,s0:4.5*P,s1:9*P,k:PFXK.FLASH,col:'#fff6e0',a:1,fi:.01,wind:0});
  // 불덩이: 기본 폭발 + 크게 굴러 오르는 불덩이
  pfxBlast(x,y,z,2.6*P,{ground:!onB,fire:1.9});
  const nf=pfxN(34*P);for(let i=0;i<nf;i++){const a=Math.random()*6.283,el=pfxR(.1,1.35),sp=pfxR(1,2.8)*P;
    pfx({x,y:y+.15,z,vx:Math.cos(a)*Math.cos(el)*sp,vy:Math.sin(el)*sp+1,vz:Math.sin(a)*Math.cos(el)*sp,drag:2.6,acc:.6,life:pfxR(1.1,2.2),s0:.45*P,s1:pfxR(1.1,1.8)*P,k:PFXK.FIRE,col:'#ffffff',a:.95,fi:.03,rs:(Math.random()-.5)*2,wind:.2});}
  if(big&&typeof pfxMushroom==='function'){pfxMushroom(x,y,z,P*1.15);bfxLater(350,()=>pfxMushroom(x,y+.4*P,z,P*.8));}
  // 바닥을 굴러 나가는 먼지 벽 + 충격파 고리
  if(typeof pfxDustWall==='function')pfxDustWall(x,.02,z,P*(big?1.25:.8),onB?'#9c9283':null);
  if(typeof pfxRing==='function'){pfxRing(x,.03,z,5.2*P);if(big)bfxLater(90,()=>pfxRing(x,.05,z,7.5*P));}
  // 탄도미사일: 수직으로 꽂혀 흙·잔해 기둥이 높이 솟았다가 떨어진다
  if(kind==='tbm'){const nc=pfxN(26);for(let i=0;i<nc;i++){const a=Math.random()*6.283,sp=pfxR(.1,.7);
      pfx({x,y:y+.1,z,vx:Math.cos(a)*sp,vy:pfxR(5,9),vz:Math.sin(a)*sp,drag:1.6,acc:-.9,life:pfxR(5,8),s0:.3,s1:pfxR(1.2,2),col:Math.random()<.5?'#5e5446':'#857761',a:.8,fi:.02,rs:(Math.random()-.5)*.4});}
    for(let i=0;i<pfxN(40);i++){const a=Math.random()*6.283,sp=pfxR(.5,2.2);pfx({x,y:y+.2,z,vx:Math.cos(a)*sp,vy:pfxR(4,9),vz:Math.sin(a)*sp,drag:.4,acc:-6,life:pfxR(1.5,3),s0:.05,s1:.04,col:'#3d362e',a:.95,fi:.01,wind:0});}}
  // 잔해·흙·패인 자국·유리
  if(typeof v3Debris==='function')v3Debris(x,y+.2,z,Math.round((big?44:16)*P),1.8*P);
  if(typeof dsSpray==='function')dsSpray(x,y+.25,z,Math.round((big?280:90)*P),2.2*P);
  if(typeof dsScar==='function'){dsScar('crater',x,z,(big?.62:.3)*P);if(big)dsScar('scorch',x,z,1.1*P);}
  if(big&&typeof pfxGlass==='function')pfxGlass(x,z,2.4*P);
  // 남는 것: 몇 분 가는 검은 연기 기둥, 탄착점과 둘레 여러 곳의 불
  if(big){const d=BFX.plume[kind];bfxPlume(x,onB?top*.8:.05,z,P*1.2,d);bfxLater(2500,()=>bfxPlume(x+bfxR(-.5,.5),.05,z+bfxR(-.5,.5),P*.75,d*.6));bfxHaze(x,z,P,d*.4);}
  const nfire=big?(kind==='tbm'?7:5):1;for(let i=0;i<nfire;i++){const a=Math.random()*6.283,rd=i?bfxR(.4,1.3)*P:0;const px=x+Math.cos(a)*rd,pz=z+Math.sin(a)*rd;const py=v3TopAt(px,pz);
    pfxFire(px,pz,py>.2?py*.75:py+.03,i?bfxR(1,2.2):3,i?bfxR(35,70):(big?110:25),i?.35:.6*P);}
  // 흔들림: 바로 한 번, 땅울림이 조금 늦게 한 번 더
  V3.shake=Math.max(V3.shake,(big?1.35:.5)*Math.max(.35,near));if(big)bfxLater(260,()=>{V3.shake=Math.max(V3.shake,.55*Math.max(.3,near));});
  if(big&&typeof sndBigBoom==='function')sndBigBoom(x,z,P);
  // 몇 초 동안 띄엄띄엄 잔폭(연료·탄약이 터진다)
  if(big){const n=4+(Math.random()*3|0);for(let i=0;i<n;i++){const a=Math.random()*6.283,rd=.4+Math.random()*1.1*P,px=x+Math.cos(a)*rd,pz=z+Math.sin(a)*rd;
    bfxLater(800+i*650+Math.random()*900,()=>{const yy=v3TopAt(px,pz)*.5+.15;pfxBlast(px,yy,pz,.7,{fire:2});if(typeof dsSpray==='function')dsSpray(px,yy,pz,24,.5);V3.shake=Math.max(V3.shake,.08*near);if(typeof sndBoom==='function')sndBoom(px,pz,.5);});}}};}

// 몇 분 가는 연기 기둥: 굵고 짙게, 검은빛과 잿빛이 섞여 어두운 시가지 위에서도 보인다. 시간이 갈수록 가늘고 옅어진다
function bfxPlume(x,y,z,P,dur){pfxEmit({x,y,z,dur,rate:3.6*P,fn:e=>{const age=(PFX.t-e.t1+dur)/dur,k=1-age*.55;const r=Math.random();
  pfx({x:e.x+pfxR(-.35,.35)*P,y:e.y+.2,z:e.z+pfxR(-.35,.35)*P,vx:pfxR(-.06,.06),vy:pfxR(.5,.85),vz:pfxR(-.06,.06),drag:.12,acc:.01,life:pfxR(16,24),s0:.45*P,s1:pfxR(2.4,3.4)*P*k,col:r<.45?'#1e1b18':r<.8?'#38322b':'#5b544b',a:.62*k,fi:.05,em:'#ff6a1a',emI:.9*k,emK:.04,wind:1.1,rs:(Math.random()-.5)*.3});}});}
// 탄착점 둘레에 낮게 깔려 흘러가는 잿빛 연기·먼지
function bfxHaze(x,z,P,dur){pfxEmit({x,y:.05,z,dur,rate:1.6*P,fn:e=>{const a=Math.random()*6.283,rd=pfxR(.3,1.6)*P;
  pfx({x:e.x+Math.cos(a)*rd,y:pfxR(.05,.3),z:e.z+Math.sin(a)*rd,vx:pfxR(-.15,.15),vy:pfxR(.05,.2),vz:pfxR(-.15,.15),drag:.4,life:pfxR(10,16),s0:.4,s1:pfxR(1.4,2.2)*P,col:Math.random()<.5?'#6d665c':'#857c6f',a:.32,fi:.15,wind:1});}});}

/* ---------- 2) 미사일 꼬리 연기와 발사 ---------- */
// 꼬리 연기: 따로 만드는 스프라이트 대신 빛을 받는 입자. 하늘에 오래(수명 ×1.8) 남아 퍼지는 비행운
{const _p=v3Puff;v3Puff=function(x,y,z,col,sz,dur,op){if(!bfxOk())return _p.apply(this,arguments);
  pfx({x:x+bfxR(-.02,.02),y,z:z+bfxR(-.02,.02),vx:bfxR(-.03,.03),vy:bfxR(.02,.08),vz:bfxR(-.03,.03),drag:.5,acc:.004,life:dur/1000*1.8,s0:sz*1.1,s1:sz*(4+Math.random()*1.5),col,a:Math.min(.85,(op||.5)*1.3),fi:.04,wind:.8,rs:(Math.random()-.5)*.3});};}
// 미사일 몸통 뒤 불꽃: 순항·탄도미사일(길이 .3 이상)은 크게
{const _m=v3MsMesh;v3MsMesh=function(len,col){const g=_m.apply(this,arguments);if(BFX.off||len<.25)return g;
  for(const o of g.children)if(o.isSprite){o.scale.setScalar(.16+len*.25);o.material.color.set('#ffe2b0');}
  const T=V3.T;const s=new T.Sprite(new T.SpriteMaterial({map:V3.puff,color:'#ff8a3a',blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.7}));s.scale.setScalar(.3+len*.4);s.position.x=-len/2-.12;g.add(s);return g;};}
// 발사 차량에서 쏠 때: 불꽃과 땅을 덮는 흰 발사 연기, 솟아오르는 연기 기둥
{const _s=FXH.strikeM;FXH.strikeM=function(j){const ln=typeof GEAR!=='undefined'&&GEAR._ln;const r=_s&&_s.apply(this,arguments);
  if(!ln||!bfxOk())return r;try{bfxLaunchCloud(ln.x,ln.z,j.kind==='tbm'?1.25:.85);}catch(e){}return r;};}
function bfxLaunchCloud(x,z,P){const gy=v3TopAt(x,z);
  pfx({x,y:gy+.4,z,life:.25,s0:1.2*P,s1:2.4*P,k:PFXK.FLASH,col:'#fff0cc',a:1,fi:.01,wind:0});
  if(V3.flash){V3.flash.position.set(x,gy+.8,z);V3.flash.intensity=Math.max(V3.flash.intensity,30*P);V3.flashT=performance.now();}
  // 분사 불꽃: 1.5초 동안 땅에 부딪혀 옆으로 퍼진다
  pfxEmit({x,y:gy+.05,z,dur:1.5,rate:40*P,fn:e=>{const a=Math.random()*6.283,sp=bfxR(1,2.6)*P;pfx({x:e.x,y:e.y+.05,z:e.z,vx:Math.cos(a)*sp,vy:bfxR(.1,.6),vz:Math.sin(a)*sp,drag:5,acc:.6,life:bfxR(.25,.5),s0:.15*P,s1:bfxR(.35,.6)*P,k:PFXK.FIRE,col:'#ffffff',a:.9,fi:.03,wind:.3});}});
  // 흰 발사 연기: 바닥을 덮고 오래 머문다
  const n=pfxN(36*P);for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.4,sp=bfxR(1.2,3.2)*P;
    pfx({x,y:gy+bfxR(.05,.35),z,vx:Math.cos(a)*sp,vy:bfxR(.1,.5),vz:Math.sin(a)*sp,drag:1.5,acc:.02,life:bfxR(12,20),s0:.3*P,s1:bfxR(1.4,2.2)*P,col:Math.random()<.5?'#e9e5dc':'#d3cdc1',a:.62,fi:.04,wind:.6,rs:(Math.random()-.5)*.3});}
  pfxEmit({x,y:gy+.1,z,dur:3,rate:12*P,fn:e=>pfx({x:e.x+bfxR(-.2,.2),y:e.y+bfxR(0,1.5)*P,z:e.z+bfxR(-.2,.2),vx:bfxR(-.1,.1),vy:bfxR(.3,.9),vz:bfxR(-.1,.1),drag:.6,life:bfxR(10,16),s0:.4*P,s1:bfxR(1.2,1.9)*P,col:Math.random()<.5?'#ece8e0':'#cfc9bd',a:.55,fi:.05,wind:.7})});
  if(typeof dsDust==='function')dsDust(x,z,1.6*P,9000,14,typeof acDustCol==='function'?acDustCol():'#a89c86',gy);
  V3.shake=Math.max(V3.shake,.25*bfxNear(x,z));}

/* ---------- 3) 포병 화력진지 발사 ---------- */
// 견인포 모형에 포신 그룹·포구를 적어 둔다(조준·반동·포구 위치)
{const _h=v3HowitzerMesh;v3HowitzerMesh=function(){const b=_h.apply(this,arguments);try{const el=b.children.find(c=>c.isGroup);
  if(el){b.userData.how=1;b.userData.elev=el;b.userData.muz=el.children[el.children.length-1];el.userData.z0=el.position.z;el.userData.rx0=el.rotation.x;}}catch(e){}return b;};}
function bfxGuns(o){if(o.userData.bfxG&&o.userData.bfxG.every(b=>b.parent))return o.userData.bfxG;const L=[];o.traverse(q=>{if(q.userData&&q.userData.how)L.push(q);});o.userData.bfxG=L;return L;}
const BFX_V={};
function bfxFbatShot(f,s){const o=V3.fortObj&&V3.fortObj.get(f.id);const T=V3.T;const guns=o&&o.visible!==false?bfxGuns(o):[];
  const gi=(BFX_V[f.id]=((BFX_V[f.id]||0)+1))%Math.max(1,guns.length);const b=guns[gi];
  let X=f.x,Z=f.z,Y=v3TopAt(f.x,f.z)+.25,dx=s.x1-f.x,dz=s.z1-f.z,dy=0;
  if(b){const el=b.userData.elev,mz=b.userData.muz;
    // 포 한 문이 표적 쪽으로 포신을 돌리고 올린다(고각 사격이면 더 높이)
    o.updateMatrixWorld(true);const p=b.parent.worldToLocal(new T.Vector3(s.x1,0,s.z1));b.rotation.y=Math.atan2(-(p.x-b.position.x),-(p.z-b.position.z));
    el.rotation.x=typeof layFbCur==='function'&&f._ly&&!LAY.off?layFbCur(f).e*Math.PI/180:s.hiA?1.05:.6;   // 06zt-lay가 이미 돌려 놓은 사각o.updateMatrixWorld(true);
    const w=new T.Vector3();mz.getWorldPosition(w);X=w.x;Y=w.y;Z=w.z;const d=new T.Vector3(0,0,-1).transformDirection(el.matrixWorld);dx=d.x;dy=d.y;dz=d.z;
    // 포신 주퇴: 한순간 뒤로 밀렸다가 천천히 제자리로
    const z0=el.userData.z0;V3.fx.push({o:el,t0:performance.now(),dur:900,upd:(q,k)=>{const r=k<.04?k/.04:Math.pow(1-(k-.04)/.96,2);q.position.z=z0+.055*r;if(k>=1)q.position.z=z0;}});}
  else{const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;dy=.6;const M=Math.hypot(dx,dy,dz);dx/=M;dy/=M;dz/=M;}
  bfxMuzzle(X,Y,Z,dx,dy,dz,v3TopAt(X,Z),BFX.gun.P*(s.smk?.85:1));
  if(typeof sndLaunch==='function')try{sndLaunch(X,Z,'gun');}catch(e){}}
// 포구 화염·연기·먼지. P=1이 155mm 견인포
function bfxMuzzle(X,Y,Z,dx,dy,dz,gy,P){const hx=Math.hypot(dx,dz)||1,px=-dz/hx,pz=dx/hx;
  pfx({x:X+dx*.12,y:Y+dy*.12,z:Z+dz*.12,life:.07,s0:.45*P,s1:.9*P,k:PFXK.FLASH,col:'#fff1d0',a:1,fi:.01,wind:0});
  pfx({x:X+dx*.25,y:Y+dy*.25,z:Z+dz*.25,life:.16,s0:.5*P,s1:.8*P,k:PFXK.FLASH,col:'#ff9a48',a:.6,fi:.02,wind:0});
  pfx({x:X,y:Y,z:Z,vx:dx*2,vy:dy*2,vz:dz*2,life:.07,s0:.09*P,s1:.06*P,len:.9*P,lmin:.7*P,k:PFXK.STREAK,col:'#ffc878',a:1,fi:.01,wind:0});
  // 앞으로 뿜는 불꽃, 포구 제퇴기 양옆으로 새는 불꽃
  for(let i=0;i<pfxN(10);i++){const sp=bfxR(3,8)*P,j=.25;pfx({x:X,y:Y,z:Z,vx:(dx+bfxR(-j,j))*sp,vy:(dy+bfxR(-j,j))*sp,vz:(dz+bfxR(-j,j))*sp,drag:9,acc:.3,life:bfxR(.12,.28),s0:.1*P,s1:bfxR(.3,.5)*P,k:PFXK.FIRE,col:'#ffffff',a:.95,fi:.03,wind:.2});}
  for(const sd of [-1,1])for(let i=0;i<pfxN(3);i++){const sp=bfxR(2,4)*P;pfx({x:X,y:Y,z:Z,vx:(px*sd+dx*.3)*sp,vy:bfxR(-.2,.4),vz:(pz*sd+dz*.3)*sp,drag:9,life:bfxR(.1,.2),s0:.07*P,s1:.22*P,k:PFXK.FIRE,col:'#ffffff',a:.9,fi:.03,wind:.2});}
  // 흰 발사 연기: 앞으로 밀려 나가 크게 부풀고, 양옆으로도 퍼진 뒤 몇 초 머문다
  for(let i=0;i<pfxN(16);i++){const sp=bfxR(.6,3.2)*P,j=.45;pfx({x:X+dx*.1,y:Y+dy*.1,z:Z+dz*.1,vx:(dx+bfxR(-j,j))*sp,vy:(dy*.6+bfxR(-.1,.3))*sp,vz:(dz+bfxR(-j,j))*sp,drag:2.4,acc:.03,life:bfxR(5,9),s0:.15*P,s1:bfxR(.8,1.4)*P,col:Math.random()<.5?'#e2ddd3':'#c4beb2',a:.62,fi:.03,wind:.8,rs:(Math.random()-.5)*.4});}
  for(const sd of [-1,1])for(let i=0;i<pfxN(4);i++){const sp=bfxR(.8,2)*P;pfx({x:X,y:Y,z:Z,vx:(px*sd)*sp,vy:bfxR(0,.3),vz:(pz*sd)*sp,drag:2.5,acc:.02,life:bfxR(4,7),s0:.12*P,s1:bfxR(.6,1)*P,col:'#d6d0c5',a:.5,fi:.03,wind:.8});}
  // 땅에서 일어나는 먼지: 포 둘레로 고리처럼, 포구 아래는 더 짙게
  const gx=X-dx*.35,gz=Z-dz*.35;for(let i=0;i<pfxN(14);i++){const a=i/14*6.283+Math.random()*.4,sp=bfxR(1,2.4)*P;
    pfx({x:gx,y:gy+bfxR(.03,.12),z:gz,vx:Math.cos(a)*sp+dx*1.2,vy:bfxR(.05,.3),vz:Math.sin(a)*sp+dz*1.2,drag:2.6,acc:.02,life:bfxR(4,7),s0:.15*P,s1:bfxR(.6,1)*P,col:pfxDustC(),a:.5,fi:.03,wind:.8});}
  for(let i=0;i<pfxN(6);i++){const sp=bfxR(1.5,3.5)*P;pfx({x:X+dx*.2,y:gy+.05,z:Z+dz*.2,vx:dx*sp+bfxR(-.4,.4),vy:bfxR(.1,.5),vz:dz*sp+bfxR(-.4,.4),drag:2.2,life:bfxR(3,6),s0:.15*P,s1:bfxR(.7,1.1)*P,col:pfxDustC(),a:.55,fi:.03,wind:.8});}
  if(typeof pfxRing==='function')pfxRing(X,gy+.03,Z,.45*P);
  // 포구에서 한동안 가늘게 새는 연기
  pfxEmit({x:X,y:Y,z:Z,dur:2.5,rate:5,fn:e=>pfx({x:e.x,y:e.y,z:e.z,vx:dx*.1,vy:bfxR(.15,.35),vz:dz*.1,drag:.4,life:bfxR(2.5,4),s0:.05*P,s1:bfxR(.25,.4)*P,col:'#bdb7ac',a:.35,fi:.1,wind:1})});
  if(V3.flash){V3.flash.position.set(X+dx*.4,Y+.3,Z+dz*.4);V3.flash.intensity=Math.max(V3.flash.intensity,16*P);V3.flashT=performance.now();}
  V3.shake=Math.max(V3.shake,.12*bfxNear(X,Z));}
// 포탄이 실제로 나가는 순간(포탄 시작 시각)을 매 화면 본다: 화력진지에서 나간 포탄마다 발사 장면
function bfxShellLaunches(){if(BFX.off||!G||!G.shells||!V3.on)return;const seen=V3.bfxLf||(V3.bfxLf=new WeakSet());const gt=(G.time||0)+(typeof RT!=='undefined'?Math.min(RT.acc||0,.1):0);
  for(const s of G.shells){if(seen.has(s)||gt<s.t0)continue;seen.add(s);if(gt-s.t0>.6||s.src!=null||s.off&&s.fb==null)continue;   // 화력진지 포탄도 off 표시가 남아 있다(06ze가 지도 밖 포탄을 옮겨 씀)
    let f=s.fb!=null?(G.forts||[]).find(q=>q.id===s.fb):null;
    if(!f)f=(G.forts||[]).find(q=>q.k==='fbat'&&q.n===s.n&&Math.hypot(q.x-s.x0,q.z-s.z0)<1.2);
    if(!f)continue;try{if(bfxOk())bfxFbatShot(f,s);}catch(e){}}}
{const _d=v3ShellsDraw;v3ShellsDraw=function(){const r=_d.apply(this,arguments);try{bfxShellLaunches();}catch(e){}return r;};}
// 자주포도 발사 연기·먼지를 조금 더
{const _l=v3FxLaunch;v3FxLaunch=function(a){const r=_l.apply(this,arguments);try{if(bfxOk()&&a&&a.type==='spg'&&typeof gfxBarrel==='function'){const br=gfxBarrel(a);if(br){let dx=br.dx,dy=Math.max(br.dy,.55),dz=br.dz;const L=Math.hypot(dx,dy,dz);
  const gy=v3TopAt(br.x,br.z);const P=.8;const hx=Math.hypot(dx,dz)||1;
  for(let i=0;i<pfxN(10);i++){const sp=bfxR(.6,2.6)*P,j=.45;pfx({x:br.x,y:br.y,z:br.z,vx:(dx/L+bfxR(-j,j))*sp,vy:(dy/L*.6+bfxR(-.1,.3))*sp,vz:(dz/L+bfxR(-j,j))*sp,drag:2.4,acc:.03,life:bfxR(4,7),s0:.12,s1:bfxR(.6,1)*P,col:Math.random()<.5?'#e2ddd3':'#c4beb2',a:.55,fi:.03,wind:.8});}
  for(let i=0;i<pfxN(10);i++){const an=i/10*6.283,sp=bfxR(.8,2);pfx({x:br.x-dx/hx*.3,y:gy+.05,z:br.z-dz/hx*.3,vx:Math.cos(an)*sp,vy:bfxR(.05,.25),vz:Math.sin(an)*sp,drag:2.6,life:bfxR(3,6),s0:.12,s1:bfxR(.5,.8),col:pfxDustC(),a:.45,fi:.03,wind:.8});}}}}catch(e){}return r;};}

/* ---------- 4) 불과 불탄 건물 연기: 더 짙고 크게 ---------- */
{const _fs=pfxFireSmoke;pfxFireSmoke=function(e){if(BFX.off)return _fs(e);const sp=e.sp||.4,sz=e.sz||1;
  pfx({x:e.x+pfxR(-.4,.4)*sp,y:e.y+.2,z:e.z+pfxR(-.4,.4)*sp,vx:0,vy:pfxR(.4,.7),vz:0,drag:.15,acc:.02,life:pfxR(8,13),s0:.16*sz,s1:pfxR(1.1,1.8)*sz,col:Math.random()<.5?'#211e1a':'#35302a',a:.66,fi:.07,em:'#ff6a1a',emI:1.3,emK:.08,rs:(Math.random()-.5)*.4});};}
{const _f=pfxFire;pfxFire=function(x,z,y,n,dur,spread){const e0=PFX.em.length;const r=_f.apply(this,arguments);if(BFX.off)return r;
  // 연기를 내뿜는 쪽(pfxFireSmoke)만 더 자주
  for(let i=e0;i<PFX.em.length;i++){const e=PFX.em[i];if(e.fn===pfxFireSmoke)e.rate=Math.min(5,(e.rate||1)*1.8);}return r;};}
// 불타는 건물: 창마다 새는 연기(07zw4) 위로, 지붕 위에 굵은 검은 연기 기둥이 바람에 기울어 오른다
{const _b=pfxBldgFires;pfxBldgFires=function(dt,cs,far){const r=_b.apply(this,arguments);if(BFX.off||!G)return r;const A=V3.bfxBf||(V3.bfxBf=new Map());
  for(const k of A.keys())if(!(G.fires||[]).includes(k))A.delete(k);
  for(const k of G.fires||[]){const X=G.map[kr(k)][kc(k)];if(!X||X.t!=='bldg'||!(X.fire>0))continue;const d=Math.hypot(kc(k)+.5-cs.x,kr(k)+.5-cs.z);const lod=d>far?.25:1;
    let e=A.get(k);if(!e){const b=bldgBox(kr(k),kc(k));e={x:(b[0]+b[1])/2,z:(b[2]+b[3])/2,w:Math.max(.15,(b[1]-b[0])*.3),a:0};A.set(k,e);}
    e.a+=dt*(.6+Math.min(1,X.fire)*1.6)*PFX.q*lod;const y=v3Top(kr(k),kc(k));let g=0;
    while(e.a>=1&&g++<6){e.a-=1;pfx({x:e.x+pfxR(-1,1)*e.w,y:y+.2,z:e.z+pfxR(-1,1)*e.w,vx:DS.wind[0]*.4,vy:pfxR(.55,.9),vz:DS.wind[1]*.4,drag:.08,acc:.02,life:pfxR(13,19),s0:.4,s1:pfxR(2.2,3.2),col:Math.random()<.6?'#1b1815':'#2d2924',a:.55,fi:.06,em:'#ff6a1a',emI:.9,emK:.05,rs:(Math.random()-.5)*.3});}}
  return r;};}
