/* ===================== 폭발을 실제처럼 (2026-12-20) =====================
   예전: 포탄이든 폭탄이든 모두 주황 불덩이가 크게 피고 검은 기름 연기 버섯이 솟았다(연료 폭발 모습).
   실제 고폭탄(포탄·박격포·폭탄·미사일 탄두)은 불덩이가 아주 잠깐(0.1~0.2초) 번쩍이고, 그 뒤 보이는 건 대부분
   흙과 파편이다: 땅이 원뿔 모양으로 검게 솟구치고(흙기둥), 흙덩이가 포물선을 그리며 떨어지고, 땅을 따라 먼지 치마가
   빠르게 퍼진 뒤, 회갈색 먼지·화약 연기가 오래 걸려 바람에 흘러간다. 맞은 곳의 재질에 따라 색이 다르다
   (흙·포장도로·콘크리트 지붕·눈·모래), 물에 떨어지면 흰 물기둥이 솟았다가 무너진다.
   연료·탄약이 타는 폭발(유조차·탄약 더미·헬기 추락·유폭)은 예전처럼 큰 불덩이와 검은 연기(o.fuel, fire≥2.4, o.cook).
   파편(v3Debris)은 맞은 곳 재질 색으로, 바닥(지붕 위면 지붕)에 떨어져 몇 초 남는다(예전엔 지붕 위 폭발도 땅바닥 높이에 떨어졌다).
   포탄이 불을 내는 것은 탈 것이 있는 곳(풀·숲·건물)뿐 — 도로·광장·물·눈 위에선 불이 붙지 않는다. BLX.off=1이면 예전 모습. */
const BLX={off:0};
const blxR=(a,b)=>a+Math.random()*(b-a);
const BLX_SURF={
  soil:{ej:['#3a3128','#4a3f31','#2f2922'],du:['#8a7c66','#9b8c74','#7a6d5b']},
  pave:{ej:['#45423e','#55514b','#3a3734'],du:['#97918a','#aaa39a','#86817a']},
  roof:{ej:['#5a5650','#6c675f','#4a4742'],du:['#aba497','#bfb8ab','#99928a']},
  snow:{ej:['#4a443c','#e4e8ea','#5a544b'],du:['#d4d9dc','#e2e6e8','#bfc5c8']},
  sand:{ej:['#7d6748','#927a56','#6a5739'],du:['#c0a57b','#cfb68f','#ad936a']},
  water:{ej:['#eef3f5','#d5dde0','#c3ccd0'],du:['#dfe6e8','#eef2f3','#cfd8dc']}};
/* 맞은 곳 재질: 물·건물(지붕/벽)·도로·흙, 기후가 눈/사막이면 그 위를 덮는다 */
function blxSurf(x,y,z){const r=Math.floor(z),c=Math.floor(x);const m=typeof inb==='function'&&inb(r,c)?G.map[r][c]:null;const t=m?m.t:'park';
  const cl=typeof bmClime==='function'?bmClime():'temp';
  if(t==='water'&&y<.4)return 'water';
  if(t==='bldg'&&y>.25)return cl==='winter'&&y>=v3TopAt(x,z)-.1?'snow':'roof';
  if(cl==='winter')return 'snow';if(cl==='desert')return t==='road'||t==='plaza'?'pave':'sand';
  return t==='road'||t==='plaza'?'pave':t==='bldg'||t==='rubble'?'roof':'soil';}
const blxPick=a=>a[Math.random()*a.length|0];
/* 고폭탄 폭발. s: 크기(포탄 1, 큰 포탄 1.4, 폭탄 2~2.6) */
function blxHE(x,y,z,s,o){const gnd=o.ground!==false;const sq=Math.sqrt(s),cs=Math.min(s,2.4);const sf=o.surf||blxSurf(x,y,z);const S=BLX_SURF[sf]||BLX_SURF.soil;
  const du=()=>o.dust&&Math.random()<.6?o.dust:blxPick(S.du),ej=()=>blxPick(S.ej);const wet=sf==='water';
  // 1. 섬광: 한순간 하얗게(0.05초), 바깥으로 주황 번짐
  pfx({x,y:y+.06*s,z,life:.05+.02*s,s0:s*.6,s1:s*1.5,k:PFXK.FLASH,col:'#fff4de',a:1,fi:.01,wind:0});
  pfx({x,y:y+.08*s,z,life:.14+.04*s,s0:s*.8,s1:s*1.3,k:PFXK.FLASH,col:'#ff9a48',a:wet?.25:.5,fi:.02,wind:0});
  // 2. 불덩이: 아주 짧다(고폭탄은 연료가 없다). 큰 폭탄만 조금 더 남는다
  const nf=pfxN((wet?2:5)+4*s);for(let i=0;i<nf;i++){const a=Math.random()*6.283,el=gnd?blxR(.1,1.2):blxR(-1.2,1.2),sp=blxR(1.6,3.6)*sq;
    pfx({x,y:y+.04,z,vx:Math.cos(a)*Math.cos(el)*sp,vy:Math.sin(el)*sp*.8+.3,vz:Math.sin(a)*Math.cos(el)*sp,drag:9,acc:.4,life:blxR(.12,.24)*(.8+.25*s),s0:.1*s,s1:blxR(.22,.38)*s,k:PFXK.FIRE,col:'#ffffff',a:.95,fi:.03,rs:(Math.random()-.5)*3,wind:.2});}
  if(s>=1.5&&!wet)for(let i=0;i<pfxN(4+3*s);i++){const a=Math.random()*6.283,r=blxR(0,.2)*s;
    pfx({x:x+Math.cos(a)*r,y:y+.1*s,z:z+Math.sin(a)*r,vx:Math.cos(a)*blxR(.3,.8)*sq,vy:blxR(.8,1.6)*sq,vz:Math.sin(a)*blxR(.3,.8)*sq,drag:3,acc:.3,life:blxR(.4,.75),s0:.2*s,s1:blxR(.4,.6)*s,k:PFXK.FIRE,col:'#ffcf8a',a:.85,fi:.04,wind:.2});}
  // 3. 파편 불티: 아주 빠르고 짧게(0.1~0.25초)
  const nk=pfxN(8+6*s);for(let i=0;i<nk;i++){const a=Math.random()*6.283,el=gnd?blxR(.02,1.1):blxR(-1.2,1.2),sp=blxR(6,11)*sq;
    pfx({x,y:y+.05,z,vx:Math.cos(a)*Math.cos(el)*sp,vy:Math.sin(el)*sp,vz:Math.sin(a)*Math.cos(el)*sp,drag:.6,acc:-3,life:blxR(.1,.24),s0:.02,s1:.014,k:PFXK.SPARK,col:'#ffe6b0',a:1,fi:.01,wind:0});}
  if(gnd){
    // 4. 흙기둥: 검은 흙·물이 원뿔 모양으로 빠르게 솟구쳤다가 멈춰 걸린다
    const nc=pfxN((wet?18:16)+9*s);const tilt=blxR(0,6.283),lean=blxR(0,.18);for(let i=0;i<nc;i++){const a=Math.random()*6.283,el=blxR(wet?1.3:1.12,1.55),sp=blxR(wet?3:1.6,wet?7.5:7)*sq;
      // 한 방향으로 살짝 기운 좁은 원뿔: 속도가 제각각이라 기둥을 따라 늘어서 보인다
      const vx=Math.cos(a)*Math.cos(el)*sp+Math.cos(tilt)*lean*sp,vz=Math.sin(a)*Math.cos(el)*sp+Math.sin(tilt)*lean*sp;
      pfx({x:x+blxR(-.04,.04)*s,y:y+.04,z:z+blxR(-.04,.04)*s,vx,vy:Math.sin(el)*sp,vz,drag:wet?1.4:2.3,acc:wet?-4.5:-.45,
        life:wet?blxR(1.4,2.4):blxR(2.5,4.5)*Math.min(sq,1.3),s0:.07*s,s1:blxR(.3,.6)*cs,col:ej(),a:wet?.85:.9,fi:.015,dl:blxR(0,.04),rs:(Math.random()-.5)*.6});}
    // 5. 흙덩이: 포물선을 그리며 떨어지는 덩어리(눈·물은 흩어지는 물방울)
    const nd=pfxN(14+10*s);for(let i=0;i<nd;i++){const a=Math.random()*6.283,el=blxR(.6,1.4),sp=blxR(2,5.2)*sq;const sz=blxR(.025,.05)*Math.min(sq,1.4);
      pfx({x,y:y+.06,z,vx:Math.cos(a)*Math.cos(el)*sp,vy:Math.sin(el)*sp,vz:Math.sin(a)*Math.cos(el)*sp,drag:.35,acc:-6,life:blxR(.9,1.7),s0:sz,s1:sz*.9,col:ej(),a:.95,fi:.01,wind:0,rs:(Math.random()-.5)*4});}
    // 6. 먼지 치마: 땅을 따라 빠르게 둥글게 퍼지고 낮게 오래 머문다
    const nr=pfxN(12+8*s);for(let i=0;i<nr;i++){const a=i/nr*6.283+Math.random()*.4,sp=blxR(2.8,5)*s;
      pfx({x:x+Math.cos(a)*.08,y:y+blxR(.03,.1),z:z+Math.sin(a)*.08,vx:Math.cos(a)*sp,vy:blxR(.03,.2),vz:Math.sin(a)*sp,drag:3.2,acc:.02,life:blxR(4,8)*Math.min(sq,1.3),s0:.18*s,s1:blxR(.8,1.3)*cs,col:du(),a:wet?.35:.48,fi:.03,rs:(Math.random()-.5)*.3});}
    if(typeof pfxRing==='function'&&!wet)pfxRing(x,y,z,s*.8);}
  else{// 벽·지붕에 맞음: 콘크리트 가루가 사방으로 터지고 조각이 떨어진다
    const nd=pfxN(8+6*s);for(let i=0;i<nd;i++){const a=Math.random()*6.283,el=blxR(-.8,1),sp=blxR(1,2.6)*s;
      pfx({x,y,z,vx:Math.cos(a)*Math.cos(el)*sp,vy:Math.sin(el)*sp,vz:Math.sin(a)*Math.cos(el)*sp,drag:2.6,acc:-.05,life:blxR(4,8)*sq,s0:.15*s,s1:blxR(.6,1.1)*cs,col:du(),a:.6,fi:.03});}
    const nb=pfxN(10+6*s);for(let i=0;i<nb;i++){const a=Math.random()*6.283,el=blxR(-.3,1.1),sp=blxR(1.5,4)*sq;const sz=blxR(.02,.04);
      pfx({x,y,z,vx:Math.cos(a)*Math.cos(el)*sp,vy:Math.sin(el)*sp,vz:Math.sin(a)*Math.cos(el)*sp,drag:.3,acc:-6,life:blxR(.8,1.5),s0:sz,s1:sz,col:ej(),a:.95,fi:.01,wind:0});}}
  // 7. 남는 구름: 회갈색 먼지와 화약 연기가 천천히 올라가 바람에 흘러간다(처음엔 아래가 불빛으로 물든다)
  const ns=pfxN(5+4*s);for(let i=0;i<ns;i++){const a=Math.random()*6.283,r=blxR(0,.25)*s;
    pfx({x:x+Math.cos(a)*r,y:y+blxR(.1,.4)*s,z:z+Math.sin(a)*r,vx:Math.cos(a)*blxR(.1,.5)*s,vy:blxR(.35,.8)*sq,vz:Math.sin(a)*blxR(.1,.5)*s,drag:.9,acc:.02,
      life:blxR(7,12)*Math.min(sq,1.3),s0:.3*s,s1:blxR(1.1,1.7)*cs,col:wet?du():(Math.random()<.35?'#4a4540':du()),a:wet?.4:.6,fi:.05,em:wet?null:'#ff8030',emI:.7,emK:.025,dl:blxR(.05,.2),rs:(Math.random()-.5)*.4});}
  // 8. 패인 자리에서 한동안 가는 연기
  if(!wet&&typeof pfxEmit==='function')pfxEmit({x,y:y+.04,z,dur:blxR(5,9)*sq,rate:.9,fn:e=>pfx({x:e.x+blxR(-.12,.12)*s,y:e.y,z:e.z+blxR(-.12,.12)*s,vy:blxR(.12,.3),drag:.2,life:blxR(4,6),s0:.1*s,s1:blxR(.45,.8)*s,col:'#615a51',a:.3,fi:.15})});
  if(V3.flash){V3.flash.position.set(x,y+.5,z);V3.flash.intensity=Math.max(V3.flash.intensity,(3+4*s)*(wet?.5:1));V3.flashT=performance.now();}}
{const _pb=pfxBlast;pfxBlast=function(x,y,z,s,o){o=o||{};if(BLX.off||!V3.on||o.fuel||o.cook||(o.fire||1)>=2.4)return _pb.apply(this,arguments);
  if(!PFX.on)pfxInit();if(!PFX.on)return;blxHE(x,y,z,s||1,o);};}

/* 파편: 맞은 곳 재질 색으로, 바닥(지붕)에 떨어져 몇 초 머문 뒤 사라진다 */
{const BM={};const mat=c=>BM[c]||(BM[c]=new V3.T.MeshStandardMaterial({color:c,roughness:1,flatShading:true}));
 v3Debris=function(x,y,z,n,pow){if(!V3.on)return;const T=V3.T;const geo=V3.debG||(V3.debG=new T.BoxGeometry(.07,.02,.05));const sf=blxSurf(x,y,z);const S=BLX_SURF[sf==='water'||sf==='snow'?'pave':sf]||BLX_SURF.soil;
  for(let i=0;i<n;i++){const d=new T.Mesh(geo,mat(blxPick(S.ej)));d.userData.keepGeo=1;d.userData.keepMat=1;const s=.5+Math.random()*1.6;d.scale.set(s,s*blxR(.6,1.4),s);d.castShadow=true;
    const a=Math.random()*6.283,h=blxR(.6,1.6)*pow;const vx=Math.cos(a)*h,vz=Math.sin(a)*h,vy=(1.2+Math.random()*2.2)*pow,rx=blxR(4,12),rz=blxR(4,12);V3.G.fx.add(d);
    let rest=null;const stay=blxR(3500,6500);
    V3.fx.push({o:d,t0:performance.now(),dur:stay+600,upd:(o,k)=>{const ms=k*(stay+600);
      if(!rest){const t=ms/1000;const px=x+vx*t,pz=z+vz*t,yy=y+vy*t-4.9*t*t;const gy=v3TopAt(px,pz)+.01;
        if(yy<=gy&&t>.05){rest={x:px,y:gy,z:pz};o.position.set(px,gy,pz);o.rotation.x=Math.round(o.rotation.x/Math.PI)*Math.PI;o.rotation.z=0;return;}
        o.position.set(px,yy,pz);o.rotation.x=rx*t;o.rotation.z=rz*t;return;}
      if(ms>stay){const q=1-(ms-stay)/600;o.scale.setScalar(Math.max(.01,s*q));}}});}};}

/* 포탄이 불을 내는 곳: 탈 것이 있는 칸(풀·숲·건물)만 */
{const _bm=v3FxBoom;let on=0;v3FxBoom=function(x,z){on=1;try{return _bm.apply(this,arguments);}finally{on=0;}};
 const _df=dsFires;dsFires=function(x,z){if(on&&!BLX.off){const r=Math.floor(z),c=Math.floor(x);const m=inb(r,c)?G.map[r][c]:null;const cl=typeof bmClime==='function'?bmClime():'temp';
    if(!m||m.t==='road'||m.t==='plaza'||m.t==='water'||cl==='winter')return;}return _df.apply(this,arguments);};}
