/* ===================== 헬기 추락을 실제처럼 (2026-12-20) =====================
   예전: 맞은 헬기가 제자리에서 돌며 떨어진 뒤, 모형 통째로 63° 기울어 꼬리를 땅에 박은 채 서 있었고(원점이 바닥 가운데라
   기울이면 기수가 하늘로 솟는다), 온통 같은 검은색이었다. 수송헬기(휴이 투입)는 격추돼도 화면에 아무 일도 없었다.
   지금: 꼬리 로터를 잃은 헬기처럼 점점 빨리 돌며 기수를 숙이고 앞으로 미끄러지듯 떨어진다(엔진 불·검은 연기 꼬리).
   땅(또는 지붕)에 닿으면 연료가 터지는 불덩이, 부러져 날아가는 로터 날, 동체는 옆으로 누운 채 바닥에 붙고
   꼬리붐은 꺾여 떨어져 나간다. 잔해는 그을린 색(원래 도장이 희미하게 남음)으로, 처음엔 달아올라 붉게 빛나다 식고,
   한동안 불타며 연기를 올린다. 공격헬기는 남은 탄약이 몇 번 더 터진다. 건물이 무너지면 잔해도 따라 내려앉는다.
   규칙(05f-air crashTick·05f3-aa)은 그대로: 화면만 바꾼다. HCR.off=1이면 예전 모습. */
const HCR={off:0,max:8,list:[]};
const hcrOk=()=>!HCR.off&&typeof V3==='object'&&V3.on&&V3.T;
const hcrR=(a,b)=>a+Math.random()*(b-a);
/* 그을린 재질: 원래 색을 검게 눌러 도장이 희미하게 남게. 유리는 깨져 검게. 처음엔 열로 붉게 달아오른다 */
function hcrChar(m,planes){const T=V3.T;const src=Array.isArray(m)?m[0]:m;const c=new T.Color(src&&src.color?src.color:'#555');
  const glass=src&&(src.transparent||src.opacity<1||(src.metalness>.5&&src.roughness<.3));
  c.lerp(new T.Color(glass?'#0b0b0b':'#1b1916'),glass?.9:.74);
  const n=new T.MeshStandardMaterial({color:c,roughness:glass?.35:.96,metalness:glass?.2:.12,flatShading:true,side:T.DoubleSide,
    emissive:new T.Color('#ff3a0c'),emissiveIntensity:0,clippingPlanes:planes||null,clipShadows:!!planes});
  n.userData.glow=Math.random()<.35?hcrR(.08,.22):0;return n;}
/* 모형에서 돌아가는 부분(로터 원반·날·꼬리 로터)·사람·짐을 떼어 낸다. 날 정보는 조각 만들 때 쓴다 */
function hcrStrip(root){const kill=[],blades=[];
  root.traverse(o=>{if(o===root)return;const ud=o.userData||{};
    if(ud.rotor||ud.trot){o.traverse(b=>{if(b.isMesh&&b.geometry&&b.geometry.type==='BoxGeometry'){const p=b.geometry.parameters;if(Math.max(p.width,p.height)>Math.max(p.depth,.3)*2)blades.push({L:Math.max(p.width,p.height),w:Math.min(p.depth,Math.min(p.width,p.height)*4),tail:!!ud.trot});}});kill.push(o);return;}
    if(ud.tor||ud.sol||ud.sling||ud.pax)kill.push(o);
    if(o.isMesh&&o.material&&(o.material.type==='MeshBasicMaterial'||(o.material.transparent&&!o.material.metalness)))kill.push(o);});
  for(const o of kill)if(o.parent)o.parent.remove(o);return blades;}
/* 잔해 만들기: 동체는 옆으로 눕고, 꼬리붐은 부러져 꺾인다(같은 모형을 두 번 쓰고 자르는 면으로 나눈다) */
function hcrWreck(src,x,gy,z,psi,o){o=o||{};const T=V3.T;if(V3.ren)V3.ren.localClippingEnabled=true;
  const root=new T.Group();root.userData.hcr=1;V3.G.fx.add(root);
  const base=src.clone();base.position.set(0,0,0);base.rotation.set(0,0,0);base.scale.copy(src.scale);
  const blades=hcrStrip(base);base.updateMatrixWorld(true);
  const bb=new T.Box3().setFromObject(base);const L=bb.max.x-bb.min.x;if(!(L>0)){root.add(base);return root;}
  const xs=bb.min.x+L*(o.cut??.42),hy=(bb.min.y+bb.max.y)/2;
  const tail=base.clone();const pf=new T.Plane(),pt=new T.Plane();const mats=[];
  const recolor=(g,pl)=>g.traverse(m=>{if(m.isMesh){const n=hcrChar(m.material,[pl]);mats.push(n);m.material=n;m.castShadow=true;m.receiveShadow=true;m.userData.keepGeo=1;}});
  recolor(base,pf);recolor(tail,pt);
  const roll=(Math.random()<.5?1:-1)*hcrR(1.15,1.45);// 옆으로 누운 동체
  const PF=new T.Group(),PT=new T.Group();root.add(PF);root.add(PT);
  PF.rotation.order=PT.rotation.order='YZX';
  base.position.set(-xs,-hy,0);PF.add(base);PF.rotation.set(roll,psi,hcrR(-.16,-.04));
  tail.position.set(-xs,-hy,0);PT.add(tail);const bend=(Math.random()<.5?1:-1)*hcrR(.45,.95);
  PT.rotation.set(roll*hcrR(.3,.8),psi+bend,hcrR(-.1,.12));
  // 부러진 자리: 꼬리 쪽은 동체 뒤로 조금 떨어져 꺾인다
  const back=new T.Vector3(-Math.cos(psi),0,Math.sin(psi));
  PF.position.set(x,gy+1,z);PT.position.set(x+back.x*.04,gy+1,z+back.z*.04);
  root.updateMatrixWorld(true);
  const sink=(P,d)=>{P.updateMatrixWorld(true);const b=new T.Box3().setFromObject(P);P.position.y+=gy-d-b.min.y;P.updateMatrixWorld(true);};
  sink(PF,.012);sink(PT,.008);
  const plane=(P,pl,sgn)=>{const n=new T.Vector3(sgn,0,0).applyQuaternion(P.getWorldQuaternion(new T.Quaternion())).normalize();pl.setFromNormalAndCoplanarPoint(n,P.getWorldPosition(new T.Vector3()));pl.constant+=.004;};
  plane(PF,pf,1);plane(PT,pt,-1);
  root.userData.planes=[pf,pt];root.userData.mats=mats;root.userData.gy=gy;root.userData.x=x;root.userData.z=z;root.userData.t0=performance.now();
  // 부러진 로터 날: 몇 개는 잔해 곁에 휘어져 떨어져 있다
  hcrBlades(root,blades,x,gy,z,psi,o.fly!==false);
  return root;}
/* 로터 날 조각: 땅에 닿는 순간 부러져 사방으로 튀고, 회전하며 날아가 바닥에 눕는다 */
function hcrBlades(root,blades,x,gy,z,psi,fly){const T=V3.T;const M=V3._hcrBladeM||(V3._hcrBladeM=new T.MeshStandardMaterial({color:'#1d1c1a',roughness:.9,metalness:.2,flatShading:true}));
  const main=blades.filter(b=>!b.tail);const n=Math.min(6,Math.max(2,main.length+1));const w=main.length?main[0].w:.04,Lb=main.length?main[0].L:.6;
  for(let i=0;i<n;i++){const len=Lb*hcrR(.25,.6);const g=new T.Group();
    const a=new T.Mesh(new T.BoxGeometry(len*.6,.005,w),M),b=new T.Mesh(new T.BoxGeometry(len*.4,.005,w),M);a.castShadow=b.castShadow=true;
    a.position.x=len*.3;b.position.x=len*.6;b.rotation.y=hcrR(-.6,.6);b.rotation.z=hcrR(-.3,.3);b.position.x+=Math.cos(b.rotation.y)*len*.2-len*.2;g.add(a);g.add(b);
    const ang=psi+i/n*6.283+hcrR(-.4,.4),d=hcrR(.15,.65);const tx=x+Math.cos(ang)*d,tz=z-Math.sin(ang)*d;const ty=(typeof v3TopAt==='function'?v3TopAt(tx,tz):gy)+.004;
    const ry=hcrR(0,6.283);root.add(g);
    if(!fly){g.position.set(tx,ty,tz);g.rotation.set(0,ry,0);continue;}
    const sx=x,sy=gy+.12,sz=z,T0=performance.now(),dur=hcrR(500,900),spin=hcrR(8,16);
    V3.fx.push({o:new T.Object3D(),t0:T0,dur:dur+30,upd:(_,k)=>{const e=1-Math.pow(1-k,1.6);g.position.set(sx+(tx-sx)*e,sy+(ty-sy)*k+Math.sin(k*Math.PI)*hcrR(.18,.2),sz+(tz-sz)*e);
      g.rotation.set(k<1?k*spin*.3:0,ry+(1-k)*spin,0);if(k>.97)g.position.y=ty;}});}}
/* 불타는 잔해: 한동안 큰 불과 검은 연기, 처음엔 달아오른 금속이 식는다, 공격헬기는 남은 탄약이 몇 번 터진다 */
function hcrBurn(root,x,gy,z,o){o=o||{};if(typeof pfxFire==='function'){pfxFire(x,z,gy+.04,5,o.burn||70,.32);pfxFire(x+hcrR(-.15,.15),z+hcrR(-.15,.15),gy+.03,2,(o.burn||70)*.5,.2);}
  if(o.ammo&&typeof pfxBlast==='function')for(let i=0;i<4;i++){const dl=hcrR(1500,9000)+i*1200;setTimeout(()=>{if(!V3.on||!root.parent)return;const px=x+hcrR(-.2,.2),pz=z+hcrR(-.2,.2);
    pfxBlast(px,gy+.06,pz,hcrR(.35,.55),{ground:false,fire:1.3,cook:1});if(typeof sndBoom==='function')sndBoom(px,pz,.45);else if(typeof sfx==='function')sfx('boom',.6,px,pz);},dl);}
  V3.fx.push({o:new V3.T.Object3D(),t0:performance.now(),dur:1e9,upd:()=>{if(!root.parent)return false;const now=performance.now(),t=(now-root.userData.t0)/1000;
    // 달아오른 금속: 처음 몇 초 밝다가 20초에 걸쳐 식는다
    if(t<26){const k=t<1.2?1:Math.max(0,1-(t-1.2)/24);for(const m of root.userData.mats)m.emissiveIntensity=m.userData.glow*k*k*(.85+.15*Math.sin(now/90+m.id));}
    else if(!root.userData.cold){root.userData.cold=1;for(const m of root.userData.mats)m.emissiveIntensity=0;}
    // 건물이 무너지면 잔해도 내려앉는다
    if(!root.userData.ck||now-root.userData.ck>900){root.userData.ck=now;const ny=typeof v3TopAt==='function'?v3TopAt(root.userData.x,root.userData.z):root.userData.gy;
      if(ny<root.userData.gy-.05){const d=ny-root.userData.gy;root.userData.gy=ny;root.position.y+=d;for(const p of root.userData.planes)p.constant-=d*p.normal.y;}}}});
  HCR.list.push(root);while(HCR.list.length>HCR.max){const old=HCR.list.shift();if(old.parent)old.parent.remove(old);for(const m of old.userData.mats||[])m.dispose();}}
/* 땅에 부딪힘: 연료가 터지는 불덩이와 흙·파편, 패인 자리, 그 뒤 불타는 잔해 */
function hcrImpact(model,x,gy,z,psi,o){o=o||{};
  if(typeof pfxBlast==='function')pfxBlast(x,gy+.05,z,o.big?1.5:1.2,{fire:2.6,fuel:1});
  if(typeof dsSpray==='function')dsSpray(x,gy+.15,z,120,1.3);if(typeof v3Debris==='function')v3Debris(x,gy+.1,z,14,1.1);
  if(typeof dsScar==='function'){dsScar('crater',x,z,.3);dsScar('scorch',x,z,.55);}
  V3.shake=Math.max(V3.shake||0,.3);
  const w=hcrWreck(model,x,gy,z,psi,{cut:o.cut});hcrBurn(w,x,gy,z,{ammo:o.ammo,burn:o.burn});return w;}
/* 떨어지는 동안: 꼬리 로터를 잃어 점점 빨리 돌고, 기수를 숙이며 앞으로 미끄러진다. 엔진에서 불과 검은 연기.
   obj는 세계에 놓인 그룹(그 안의 body가 모형). fall: 게임 초. 끝나면 done(x,gy,z,psi) */
function hcrFall(obj,body,o){const T=V3.T;const t0=G.time||0,fall=o.fall||2.2;const x0=obj.position.x,y0=obj.position.y,z0=obj.position.z;
  const psi0=body.rotation.y||0;const turn=Math.random()<.5?1:-1;const fx=Math.cos(psi0),fz=-Math.sin(psi0);const drift=o.drift??.35;
  body.rotation.order='YZX';let last=0,lastT=t0,psi=psi0,landed=false;const hub=o.hub;
  // 맞는 순간: 엔진 쪽 작은 불덩이와 떨어지는 파편
  if(typeof pfxBlast==='function')pfxBlast(x0,y0+.12,z0,.45,{ground:false,fire:1.4});
  V3.fx.push({o:obj,t0:performance.now(),dur:1e9,upd:(ob)=>{if(landed)return false;const gt=G.time||0;const t=Math.max(0,gt-t0),k=Math.min(1,t/fall);const dt=Math.max(0,Math.min(.1,gt-lastT));lastT=gt;const now=performance.now();
    // 돌기: 처음엔 느리게, 갈수록 빨리(초당 1.5바퀴까지)
    psi+=turn*dt*(2+k*8);const px=x0+fx*drift*Math.sin(k*1.4)+Math.cos(t*3)*.05*k,pz=z0+fz*drift*Math.sin(k*1.4)-Math.sin(t*3)*.05*k;
    const gy=typeof v3TopAt==='function'?v3TopAt(px,pz):0;const py=y0+(gy-y0)*Math.pow(k,1.75);
    ob.position.set(px,Math.max(gy+.02,py),pz);body.rotation.set(Math.sin(t*4.2)*.18*k+turn*.15*k,psi,-.08-.3*k+Math.sin(t*3.1)*.06);
    if(hub)hub.rotation.y-=dt*(26*(1-k*.6));
    if(typeof pfx==='function'&&now-last>45){last=now;const sy=ob.position.y+.1;
      pfx({x:px,y:sy,z:pz,vx:hcrR(-.1,.1),vy:hcrR(.1,.3),vz:hcrR(-.1,.1),drag:.4,acc:.03,life:hcrR(4,7),s0:.1,s1:hcrR(.5,.8),col:Math.random()<.6?'#1c1a17':'#34302b',a:.75,fi:.05,em:'#ff6a1a',emI:1.2,emK:.06});
      pfx({x:px+hcrR(-.03,.03),y:sy,z:pz+hcrR(-.03,.03),vy:hcrR(.1,.3),drag:2,life:hcrR(.25,.45),s0:hcrR(.08,.13),s1:.03,k:PFXK.FIRE,col:'#ffd2a0',a:.9,fi:.05,wind:.5});}
    if(k>=1||py<=gy+.02&&k>.6){landed=true;ob.visible=false;o.done&&o.done(px,gy,pz,psi);return false;}}});}

/* ---------- 공격·의무후송·보급 헬기(부대): 격추되면 ---------- */
{const _ak=typeof v3AirKill==='function'?v3AirKill:null;
 v3AirKill=function(u){if(!hcrOk()||!UT[u.type]||!UT[u.type].heli||!V3.uo)return _ak&&_ak.apply(this,arguments);const o=V3.uo.get(u.id);if(!o||!o.userData.body)return _ak&&_ak.apply(this,arguments);const T=V3.T;
  const src=o.userData.body;const g=new T.Group();g.position.copy(o.position);const b=src.clone();b.rotation.copy(src.rotation);b.traverse(m=>{if(m.isMesh){m.userData.keepGeo=1;m.userData.keepMat=1;}});g.add(b);V3.G.fx.add(g);
  let hub=null;b.traverse(m=>{if(m.userData&&m.userData.rotor&&!hub)hub=m;});
  if(typeof sfx==='function')sfx('boom',1.1,g.position.x,g.position.z);V3.shake=Math.max(V3.shake||0,.08);
  hcrFall(g,b,{fall:2.2,hub,drift:.3,done:(x,gy,z,psi)=>{const w=hcrImpact(b,x,gy,z,psi,{ammo:u.type==='gunship',big:u.type!=='gunship'});}});};}

/* ---------- 수송헬기 투입(휴이 등): 대공에 맞아 떨어지면 ---------- */
{const _vh=v3Heli;v3Heli=function(r,c,n){const n0=V3.fx?V3.fx.length:0;const out=_vh.apply(this,arguments);if(!hcrOk()||!V3.fx||V3.fx.length<=n0)return out;
  const f=V3.fx[V3.fx.length-1];const H=f.o;if(!H||!H.userData||!H.userData.body)return out;const t0=G.time;let E=null,gone=false;
  const up=f.upd;f.upd=function(ob,k){if(gone)return false;
    if(!E){E=(G.trh||[]).find(e=>e.n===n&&e.r===r&&e.c===c&&!e.hcr&&Math.abs((e.t0??t0)-t0)<.6)||null;if(E)E.hcr=1;}
    if(E&&E.down){gone=true;H.visible=false;const T=V3.T;const src=H.userData.body;const g=new T.Group();g.position.copy(H.position);const b=src.clone();b.rotation.copy(src.rotation);b.scale.copy(src.scale);g.add(b);V3.G.fx.add(g);
      b.traverse(m=>{if(m.isMesh){m.userData.keepGeo=1;m.userData.keepMat=1;}});let hub=null;b.traverse(m=>{if(m.userData&&m.userData.rotor&&!hub)hub=m;});
      if(typeof sfx==='function')sfx('boom',1.1,g.position.x,g.position.z);
      hcrFall(g,b,{fall:1.6,hub,drift:.25,done:(x,gy,z,psi)=>hcrImpact(b,x,gy,z,psi,{big:1})});return false;}
    // 투입 포기(크게 맞음): 그 자리에서 기수를 돌려 올라가며 왔던 쪽으로 빠진다
    if(E&&E.abort){const b=H.userData.body;if(!H.userData.ab){H.userData.ab={t:G.time,x:H.position.x,y:H.position.y,z:H.position.z,p:b.rotation.y,q:b.rotation.y+Math.PI};}
      const A=H.userData.ab,q=Math.min(1,(G.time-A.t)/4),e=q*q;b.rotation.order='YZX';const yaw=A.p+(A.q-A.p)*Math.min(1,q*2.5);b.rotation.set(-.35*Math.sin(Math.min(1,q*2.5)*Math.PI),yaw,-.15*Math.min(1,q*3));
      H.position.set(A.x+Math.cos(A.q)*e*N*.5,A.y+e*3,A.z-Math.sin(A.q)*e*N*.5);if(H.userData.hub)H.userData.hub.rotation.y-=.4;
      if(typeof pfx==='function'&&Math.random()<.5)pfx({x:H.position.x,y:H.position.y+.12,z:H.position.z,vy:.15,drag:.3,life:hcrR(3,5),s0:.08,s1:.45,col:'#3a3632',a:.6,fi:.05});
      if(q>=1){H.visible=false;gone=true;return false;}return;}
    return up.call(this,ob,k);};
  return out;};}
