/* ===================== 3D: 가볍게 그리기 =====================
   재 보니(2026-12-31) 그리기 시간의 절반 넘게가 나무·덤불이었다. 한 그루가 삼각형 200~540개인데 멀리서도 다 그리고
   그림자 때문에 한 번 더 그렸다. 규칙·판정은 그대로 두고 그리는 양만 줄인다.
   1) 먼 나무·덤불은 꼭짓점을 뭉친 단순한 모양으로 그린다. 그리는 순간에만 바꿔 끼우고 바로 되돌려서,
      쓰러지는 나무(07zw)·깔린 덤불(07zw2)·클릭(07z-pick)은 늘 원래 모양을 본다.
   2) 해 그림자는 매 화면이 아니라 가까이서는 초당 30번, 멀리서는 12번 다시 그린다. 카메라가 많이 움직이면 바로 그린다.
      그림자 지도와 그 좌표는 함께 멈추므로 땅 위의 그림자가 밀리지 않는다.
   3) 120Hz 넘는 화면에서도 초당 60번 남짓까지만 그린다.
   4) 그래도 느리면(3초 평균 40fps 아래) 해상도를 한 단계씩 낮춘다. 더 느리면 07z-lite가 저사양을 켠다.
   비교용으로 끄기: FAST.off=1 */
const FAST={off:0,lod1:13,lod2:30,geo:new WeakMap(),list:null,sh:{t:-1e9,x:0,z:0,d:0},gap:1000/75,scale:1,minScale:.6,m:{t0:0,n:0,last:0,warm:0}};

/* 꼭짓점 뭉치기: 형상을 축마다 k칸으로 나눠 같은 칸의 꼭짓점을 평균 하나로 합치고, 찌그러진 삼각형은 버린다 */
function fastCluster(geo,k){const T=V3.T,A=geo.attributes,P=A.position,ix=geo.index,n=ix?ix.count:P.count;
  geo.computeBoundingBox();const b=geo.boundingBox,sx=(b.max.x-b.min.x)||1,sy=(b.max.y-b.min.y)||1,sz=(b.max.z-b.min.z)||1;
  const cell=i=>{const f=(v,m,s)=>Math.min(k-1,Math.floor((v-m)/s*k));return (f(P.getX(i),b.min.x,sx)*64+f(P.getY(i),b.min.y,sy))*64+f(P.getZ(i),b.min.z,sz);};
  const names=Object.keys(A).filter(q=>!A[q].isInstancedBufferAttribute&&!A[q].isInterleavedBufferAttribute);
  const id=new Map(),sum=names.map(()=>[]),cnt=[],of=new Int32Array(P.count);
  for(let i=0;i<P.count;i++){const c=cell(i);let j=id.get(c);if(j===undefined){id.set(c,j=cnt.length);cnt.push(0);names.forEach((q,a)=>{for(let e=0;e<A[q].itemSize;e++)sum[a].push(0);});}
    of[i]=j;cnt[j]++;names.forEach((q,a)=>{const w=A[q].itemSize;for(let e=0;e<w;e++)sum[a][j*w+e]+=A[q].getComponent(i,e);});}
  const out=[],seen=new Set();
  for(let i=0;i<n;i+=3){const t=[0,1,2].map(e=>of[ix?ix.getX(i+e):i+e]);if(t[0]===t[1]||t[1]===t[2]||t[0]===t[2])continue;
    const m=t.indexOf(Math.min(...t)),key=t[m]+','+t[(m+1)%3]+','+t[(m+2)%3];if(seen.has(key))continue;seen.add(key);out.push(...t);}
  const g=new T.BufferGeometry();names.forEach((q,a)=>{const w=A[q].itemSize,F=new Float32Array(sum[a].length);for(let i=0;i<F.length;i++)F[i]=sum[a][i]/cnt[(i/w)|0];
    if(q==='normal')for(let i=0;i<F.length;i+=3){const l=Math.hypot(F[i],F[i+1],F[i+2]);if(l>1e-6){F[i]/=l;F[i+1]/=l;F[i+2]/=l;}else F[i+1]=1;}
    g.setAttribute(q,new T.BufferAttribute(F,w));});
  g.setIndex(out);return g;}
const fastTri=g=>(g.index?g.index.count:g.attributes.position.count)/3;
/* 삼각형이 목표 비율 아래인 것 가운데 가장 고운 것 */
function fastSimplify(geo,ratio){const want=fastTri(geo)*ratio;let best=null;
  for(let k=3;k<=14;k++){const g=fastCluster(geo,k);const t=fastTri(g);if(t<8){g.dispose();continue;}if(best&&t>want){g.dispose();break;}if(best)best.dispose();best=g;if(t>want)break;}
  return best&&fastTri(best)<fastTri(geo)*.75?best:geo;}
function fastLods(geo){let L=FAST.geo.get(geo);if(!L){L=[geo,fastSimplify(geo,.4),fastSimplify(geo,.18)];FAST.geo.set(geo,L);}return L;}

/* 단순하게 그릴 메시: 지면 그룹에서 형상이 무겁고 많이 놓인 것(나무·덤불·가로수). 지면을 새로 지으면 다시 고른다 */
{const _w=v3BuildWorld;v3BuildWorld=function(){const v=_w.apply(this,arguments);FAST.list=null;return v;};}
function fastIndex(){const L=[];for(const o of V3.G.world.children){if(!o.isInstancedMesh||!o.geometry.attributes.position||Array.isArray(o.material))continue;
    const t=fastTri(o.geometry);if(t<100||t*o.count<4000)continue;if(!o.boundingSphere)o.computeBoundingSphere();L.push(o);}
  return FAST.list=L;}
function fastLevel(o,cam){const c=o.boundingSphere.center,p=cam.position,h=Math.max(0,Math.hypot(c.x-p.x,c.z-p.z)-o.boundingSphere.radius),d=Math.hypot(h,p.y-c.y)*Math.tan(cam.fov*Math.PI/360)/.344;   // 망원으로 당기면 가까운 것으로 친다
  return d>FAST.lod2?2:d>FAST.lod1?1:0;}

/* 이번 화면에 그림자를 다시 그릴까 */
function fastShadow(now){const s=V3.cs,L=FAST.sh,far=s.d>16;const mv=Math.hypot(s.x-L.x,s.z-L.z);
  if(now-L.t<(far?80:30)&&now>=L.t&&mv<s.d*.12&&Math.abs(s.d-L.d)<s.d*.12)return false;L.t=now;L.x=s.x;L.z=s.z;L.d=s.d;return true;}

function fastHook(){const ren=V3.ren;if(!ren||ren.userData_fast)return;ren.userData_fast=1;const prev=ren.render;
  ren.render=function(scene,cam){
    if(FAST.off||scene!==V3.scene||!cam||!cam.isPerspectiveCamera||ren.getRenderTarget()!==null)return prev.call(ren,scene,cam);
    const sm=ren.shadowMap,au=sm.autoUpdate,L=FAST.list||fastIndex(),old=[];
    if(au&&cam===V3.cam&&!V3.press&&V3.sun&&V3.sun.castShadow)sm.autoUpdate=fastShadow(performance.now());
    for(const o of L){const k=fastLevel(o,cam);if(k){const g=fastLods(o.geometry)[k];if(g!==o.geometry){old.push(o,o.geometry);o.geometry=g;}}}
    try{return prev.call(ren,scene,cam);}finally{sm.autoUpdate=au;for(let i=0;i<old.length;i+=2)old[i].geometry=old[i+1];}};}

/* 초당 60번 남짓까지만: 화면 주사율이 높으면 건너뛴다 */
function fastRaf(now){if(!FAST.off&&V3.on&&now-(V3.last||0)<FAST.gap-1&&now>=(V3.last||0)){requestAnimationFrame(fastRaf);return;}
  if(!FAST.off)fastMeasure(now);v3Frame(now);}

/* 해상도 자동 조절. 한 번 낮추면 새로고침할 때까지 그대로 둔다(오르내리면 화면이 깜빡인다) */
if(typeof v3PixelRatio==='function'){const f=v3PixelRatio;v3PixelRatio=function(){const p=f.apply(this,arguments);return FAST.off||FAST.scale===1?p:Math.max(Math.min(p,.5),p*FAST.scale);};}
function fastMeasure(now){const m=FAST.m;if(!G||G.boot||G.over||LITE.mode==='off'||LITE.on||V3.press||FAST.scale<=FAST.minScale&&!(typeof FILM==='object'&&FILM.force==null&&FILM.q>0))return;
  if(typeof document!=='undefined'&&document.visibilityState==='hidden'){m.t0=0;return;}
  if(!m.warm)m.warm=now+5000;if(now<m.warm)return;
  if(m.last&&now-m.last>400)m.t0=0;m.last=now;if(!m.t0){m.t0=now;m.n=0;return;}m.n++;
  if(now-m.t0>=3000){const fps=m.n*1000/(now-m.t0);m.t0=0;if(fps<40){if(typeof filmDown==='function'&&filmDown()){m.warm=now+1500;return;}FAST.scale=Math.max(FAST.minScale,FAST.scale*.85);m.warm=now+1500;v3Size();}}}

if(typeof startView==='function'){const f=startView;startView=async function(){const r=await f.apply(this,arguments);try{fastHook();}catch(e){console.warn('fast',e);}return r;};}
