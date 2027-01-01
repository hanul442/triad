/* ===================== 폭발 마무리 (2027-01-01) =====================
   07q2(포탄)·07zzk(고폭탄) 위에 빠져 있던 것을 얹는다. 규칙은 건드리지 않는다.
   - 섬광: 0.2초 동안 희게 빛나며 둘레까지 밝힌 뒤 주황으로 꺼진다. 움직이는 빛은 게임 전체에 하나뿐이라 동시 폭발이 많아도 느려지지 않는다
   - 흙 줄기: 여러 갈래로 뻗어 솟았다가 휘어 떨어진다
   - 파편 연기 꼬리, 땅에 지는 연기 그림자, 수십 초 남는 옅은 포연
   - 그을음: 폭발마다 땅 그림에 한 번만 옅게 찍어, 많이 맞은 마을일수록 검게 변한다
   - 격파된 기갑 차량: 노란 불덩이가 1초 넘게 커진다
   - 파편 조각(v3Debris): 조각마다 따로 그리던 것을 한 묶음으로 그린다
   저사양(LITE)에서는 파편 묶음과 그을음만 쓴다. BMX.off=1이면 예전 모습. */
const BMX={off:0,sh:[],haze:[],cap:28,hazeCap:10};
const bmxLow=()=>typeof LITE==='object'&&LITE.on;
const bmxG=(x,z)=>typeof v3TopAt==='function'?v3TopAt(x,z):0;

function bmxExtra(x,y,z,s,o){if(!V3.on||!PFX.on)return;o=o||{};const sq=Math.sqrt(s),gnd=o.ground!==false,wet=o.wet;
  if(V3.flash){BMX.fl=performance.now();BMX.flS=s;V3.flash.intensity=Math.max(V3.flash.intensity,(10+12*s)*(wet?.5:1));}
  if(gnd&&!wet&&s>=.4)dsScar('soot',x,z,s*.62);
  if(bmxLow())return;
  pfx({x,y:y+.12*s,z,life:.2,s0:s*2.2,s1:s*3.6,k:PFXK.FLASH,col:'#ffe9c4',a:wet?.25:.6,fi:.01,wind:0});
  if(gnd){const ej=(BLX_SURF[o.surf||blxSurf(x,y,z)]||BLX_SURF.soil).ej;
    // 흙 줄기: 같은 방향의 알갱이가 빠르기만 달라 한 줄로 늘어선다
    const nj=pfxN(4+3*Math.min(s,2));for(let j=0;j<nj;j++){const a=Math.random()*6.283,el=blxR(.75,1.4),sp=blxR(3.6,6.2)*sq,c=blxPick(ej);
      for(let i=0;i<7;i++){const v=sp*(.34+.66*i/6);pfx({x,y:y+.04,z,vx:Math.cos(a)*Math.cos(el)*v,vy:Math.sin(el)*v,vz:Math.sin(a)*Math.cos(el)*v,drag:1.5,acc:-4.2,
        life:blxR(1,1.6)*Math.min(sq,1.4),s0:.07*s,s1:(.24-.02*i)*s,col:c,a:.9,fi:.02,wind:.2});}}}
  if(s>=.55&&!wet){// 파편 연기 꼬리: 길을 미리 셈해 지나는 때에 맞춰 연기를 놓는다
    const nt=pfxN(2+2*Math.min(s,2));for(let j=0;j<nt;j++){const a=Math.random()*6.283,el=blxR(gnd?.5:-.1,1.25),sp=blxR(2.6,4.4)*sq,vx=Math.cos(a)*Math.cos(el)*sp,vz=Math.sin(a)*Math.cos(el)*sp,vy=Math.sin(el)*sp;
      pfx({x,y:y+.05,z,vx,vy,vz,drag:0,acc:-5,life:1,s0:.045,s1:.03,k:PFXK.SPARK,col:'#ffb060',a:.9,fi:.01,wind:0});
      for(let t=.05;t<1.1;t+=.075){const py=y+.05+vy*t-2.5*t*t;if(py<.02)break;
        pfx({x:x+vx*t,y:py,z:z+vz*t,vy:.05,life:blxR(1.3,2.2),s0:.05*sq,s1:(.2-.07*t)*sq,col:'#8d867b',a:.55*(1-t*.5),fi:.02,dl:t,wind:1});}}}
  bmxShadow(x,z,s);
  // 포연: 크고 옅은 덩이가 오래 걸려 흘러간다
  const t=PFX.t;BMX.haze=BMX.haze.filter(e=>e>t);if(s>=.7&&!wet&&BMX.haze.length<BMX.hazeCap&&PFX.q>.6){const L=blxR(18,28);BMX.haze.push(t+L);
    pfx({x,y:y+.5*s,z,vy:.05,drag:.3,life:L,s0:1.1*s,s1:blxR(2.4,3.2)*Math.min(s,1.6),col:'#8f887c',a:.17,fi:.12,wind:.8,dl:.8,rs:.05});}}

/* 연기 그림자: 땅 위 부드러운 검은 얼룩을 한 묶음으로. 연기가 오르는 만큼 해 반대쪽으로 밀리고 바람을 따라간다 */
function bmxShadow(x,z,s){const y=bmxG(x,z);if(y>.3||G&&G.elv)return;if(BMX.sh.length>=BMX.cap)BMX.sh.shift();BMX.sh.push({x,z,y,s,t:PFX.t,L:blxR(7,10)});}
function bmxShMesh(){const T=V3.T,C=BMX.cap;const g=new T.InstancedBufferGeometry(),b=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);g.index=b.index;g.setAttribute('position',b.attributes.position);
  const P=BMX.sp=new T.InstancedBufferAttribute(new Float32Array(C*4),4),A=BMX.sa=new T.InstancedBufferAttribute(new Float32Array(C),1);P.setUsage(T.DynamicDrawUsage);A.setUsage(T.DynamicDrawUsage);g.setAttribute('p',P);g.setAttribute('a',A);g.instanceCount=0;
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    vertexShader:'attribute vec4 p;attribute float a;varying vec2 q;varying float k;void main(){q=position.xz*2.;k=a;gl_Position=projectionMatrix*viewMatrix*vec4(position*vec3(p.w,1.,p.w)+p.xyz,1.);}',
    fragmentShader:'varying vec2 q;varying float k;void main(){float d=max(0.,1.-dot(q,q));float w=.8+.2*sin(q.x*7.+k*9.)*cos(q.y*6.);gl_FragColor=vec4(.03,.035,.05,k*d*d*w);}'});
  const o=BMX.shM=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=1;o.userData.keepGeo=1;o.userData.keepMat=1;V3.scene.add(o);}
function bmxShFrame(){if(!BMX.sh.length&&!BMX.shOn)return;if(!BMX.shM)bmxShMesh();const sd=V3.sun.position,tg=V3.sun.target.position;let dx=sd.x-tg.x,dy=sd.y-tg.y,dz=sd.z-tg.z;const l=Math.hypot(dx,dy,dz)||1;dy=Math.max(.25,dy/l);dx/=l;dz/=l;
  const lit=Math.min(1,V3.sun.intensity/2)*(1-(typeof nightK==='function'?nightK():0));BMX.sh=BMX.sh.filter(e=>PFX.t-e.t<e.L);let i=0;
  for(const e of BMX.sh){const t=PFX.t-e.t,k=t/e.L,h=Math.min(2.2,.25+.55*t)*Math.sqrt(e.s);
    BMX.sp.setXYZW(i,e.x-dx/dy*h+DS.wind[0]*t,e.y+.022,e.z-dz/dy*h+DS.wind[1]*t,(.9+2.3*Math.sqrt(k))*Math.min(e.s,2));BMX.sa.setX(i,.5*lit*Math.min(1,t*4)*(1-k)*(1-k));i++;}
  BMX.shM.geometry.instanceCount=i;BMX.shM.visible=i>0;BMX.shOn=i>0;BMX.sp.needsUpdate=BMX.sa.needsUpdate=true;}

/* 그을음 얼룩: 가운데가 짙고 사방으로 검은 줄이 뻗는다. 옅게 찍어 겹칠수록 검어진다 */
{const _d=dsDraw;dsDraw=function(sc){if(sc.k!=='soot')return _d.apply(this,arguments);const g=V3.gctx,P=V3.gP;if(!g||BMX.off)return;const R=mulberry(sc.s),rr=sc.r*P;g.save();g.translate(sc.x*P,sc.z*P);
  const gr=g.createRadialGradient(0,0,0,0,0,rr);gr.addColorStop(0,'rgba(12,10,8,.5)');gr.addColorStop(.45,'rgba(16,14,11,.26)');gr.addColorStop(1,'rgba(20,17,13,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,rr,0,7);g.fill();
  for(let i=0;i<13;i++){const a=R()*6.283,w=.05+R()*.09,d=rr*(.8+R()*.9);g.fillStyle=`rgba(15,12,9,${.1+R()*.14})`;g.beginPath();g.moveTo(Math.cos(a-w*2)*rr*.2,Math.sin(a-w*2)*rr*.2);g.lineTo(Math.cos(a-w*.5)*d,Math.sin(a-w*.5)*d);g.lineTo(Math.cos(a+w*.5)*d,Math.sin(a+w*.5)*d);g.lineTo(Math.cos(a+w*2)*rr*.2,Math.sin(a+w*2)*rr*.2);g.fill();}
  g.restore();};}

{const _h=gfxShellHit;gfxShellHit=function(x,y,z,s,mat){const r=_h.apply(this,arguments);if(BMX.off||!V3.on)return r;const m=mat||gfxGround(x,z);bmxExtra(x,y,z,s,{wet:m==='water'});return r;};}
{const _p=pfxBlast;pfxBlast=function(x,y,z,s,o){const r=_p.apply(this,arguments);if(BMX.off||!V3.on||o&&o.cook)return r;bmxExtra(x,y,z,s||1,{ground:!(o&&o.ground===false)&&y<bmxG(x,z)+.4,wet:blxSurf(x,y,z)==='water'});return r;};}

/* 격파된 기갑 차량: 포탑 틈으로 노란 불이 솟고, 불덩이가 1초 넘게 커진 뒤 검은 연기 기둥이 남는다 */
{const _k=v3FxKill;v3FxKill=function(u){const r=_k.apply(this,arguments);const t=u&&UT[u.type];if(BMX.off||!V3.on||!t||t.cls!=='veh'||!t.armor)return r;const [x,y,z]=v3Pos(u.r,u.c,u);
  setTimeout(()=>{if(!V3.on)return;if(!PFX.on)pfxInit();if(!PFX.on)return;const S=u.type==='tank'?1:.8,lo=bmxLow();
    for(let i=0,n=pfxN(lo?8:16);i<n;i++){const dl=i/n*.75,g=.35+dl*1.1,a=Math.random()*6.283;
      pfx({x:x+Math.cos(a)*.14*g,y:y+.1+.5*dl*S,z:z+Math.sin(a)*.14*g,vx:Math.cos(a)*blxR(.2,.7),vy:blxR(.7,1.5)*S,vz:Math.sin(a)*blxR(.2,.7),drag:1.7,acc:.35,life:blxR(.8,1.25),s0:.22*S*g,s1:blxR(.75,1.15)*S*g,k:PFXK.FIRE,col:'#ffe29a',a:.9,fi:.06,dl,wind:.3});}
    for(let i=0,n=pfxN(lo?4:9);i<n;i++)pfx({x:x+blxR(-.1,.1),y:y+.3,z:z+blxR(-.1,.1),vy:blxR(.7,1.3),drag:.5,life:blxR(6,10),s0:.3*S,s1:blxR(1.1,1.7)*S,col:i%3?'#2a2622':'#403a33',a:.8,fi:.05,em:'#ff7a20',emI:1.2,emK:.07,dl:.35+i*.16});
    bmxExtra(x,y+.1,z,S,{ground:false});bmxShadow(x,z,S*1.3);},430);return r;};}

/* 파편 조각 한 묶음. 바닥(지붕)에 떨어져 몇 초 머문 뒤 줄어든다 */
const BMD={cap:260,L:[],m:null};
{const _v=v3Debris;v3Debris=function(x,y,z,n,pow){if(BMX.off)return _v.apply(this,arguments);if(!V3.on)return;const sf=blxSurf(x,y,z),S=BLX_SURF[sf==='water'||sf==='snow'?'pave':sf]||BLX_SURF.soil,t0=performance.now();
  for(let i=0;i<n;i++){const a=Math.random()*6.283,h=blxR(.6,1.6)*pow,s=.5+Math.random()*1.6;if(BMD.L.length>=BMD.cap)BMD.L.shift();
    BMD.L.push({x,y,z,vx:Math.cos(a)*h,vz:Math.sin(a)*h,vy:(1.2+Math.random()*2.2)*pow,rx:blxR(4,12),rz:blxR(4,12),s,h:blxR(.6,1.4),c:blxPick(S.ej),t0,stay:blxR(3500,6500),rest:null});}};}
function bmdFrame(now){const L=BMD.L;if(!L.length){if(BMD.m)BMD.m.visible=false;return;}const T=V3.T;
  if(!BMD.m){const g=new T.BoxGeometry(.07,.02,.05),m=BMD.m=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:1,flatShading:true}),BMD.cap);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.setColorAt(0,new T.Color());m.frustumCulled=false;m.userData.keepGeo=m.userData.keepMat=1;V3.scene.add(m);BMD.o=new T.Object3D();BMD.k=new T.Color();}
  const o=BMD.o,m=BMD.m;BMD.L=L.filter(d=>now-d.t0<d.stay+600);let i=0;
  for(const d of BMD.L){const t=Math.max(0,(now-d.t0)/1000);
    if(!d.rest){const px=d.x+d.vx*t,pz=d.z+d.vz*t,py=d.y+d.vy*t-4.9*t*t,gy=bmxG(px,pz)+.01;if(t>.05&&py<=gy)d.rest=[px,gy,pz,Math.random()*6.283];else{o.position.set(px,py,pz);o.rotation.set(d.rx*t,0,d.rz*t);}}
    if(d.rest){o.position.set(d.rest[0],d.rest[1],d.rest[2]);o.rotation.set(0,d.rest[3],0);}
    const q=Math.max(.01,Math.min(1,(d.stay+600-(now-d.t0))/600));o.scale.set(d.s*q,d.s*d.h*q,d.s*q);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,BMD.k.set(d.c));i++;}
  m.count=i;m.visible=i>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;}

{const _f=pfxFrame;pfxFrame=function(now,dt){const r=_f.apply(this,arguments);if(BMX.off||!V3.on||!V3.T)return r;bmdFrame(now);if(PFX.on)bmxShFrame();
  // 섬광 색·닿는 거리: 희게 시작해 주황으로
  const F=V3.flash;if(F&&BMX.fl){const e=(now-BMX.fl)/220;if(e<1){F.distance=10+5*Math.min(BMX.flS,2);F.color.setRGB(1,.93-.4*e,.8-.68*e);}else{BMX.fl=0;F.distance=10;F.color.set('#ffaa55');}}return r;};}
