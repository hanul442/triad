/* ===================== 3D: 휴대폰 큰 지도 메모리 절약 =====================
   2026-12-29 한서 "대형맵으로 하면 핸드폰 웹페이지로 지속해서 꺼지는중".
   휴대폰 화면 흉내(412×915, 배율 2.6)로 재 보니 휴대폰은 저사양 모드가 자동으로 켜지지 않았고(요즘 휴대폰은 메모리·코어가 넉넉하게 잡힌다),
   지도가 커질수록 그래픽 부담이 크게 늘었다:
   - 땅 그림 한 장: 중형 2496² → 대형 3072² → 초대형 4032² → 광역 4080² (밉맵까지 GPU 최대 ~88MB, 같은 크기 캔버스가 또 하나)
     포탄 자국·핏자국·바퀴 자국이 생길 때마다 이 그림 전체를 GPU로 다시 보냈다 → 교전 중 1초에 수십 번(07b-destruct에서 묶음)
   - 숲 나무: 광역 240칸 7만 그루 넘게, 한 화면 삼각형 1600만~3000만 개(07g3-nature에서 상한)
   - 그림자 지도 2048², 색보정용 전체 화면 반정밀 렌더 타깃
   그래서 휴대폰이면:
   - 대형(64칸) 이상 지도는 그래픽 설정이 '자동'일 때 판을 지을 때 저사양 모드를 켠다(그림자·후처리 끔, 해상도·나무·입자 줄임).
     작은 지도로 돌아가면 원래대로. 설정에서 '보통'을 고르면 그대로 둔다(저장된 값은 바꾸지 않는다).
   - 땅 그림은 2048² 안으로(모든 크기)
   - 그림자를 켜 둔 경우에도 그림자 지도는 1024²
   게임 규칙·판정은 하나도 바꾸지 않는다(그리기만). */
const LITE2={toast:false,big:64,ground:2048,shadow:1024};
function litePhoneHw(){if(typeof navigator==='undefined'||typeof matchMedia!=='function')return false;
  const coarse=matchMedia('(pointer:coarse)').matches,ua=navigator.userAgent||'';
  const mob=/Mobi|Android|iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);   // 아이패드는 맥처럼 보인다
  const small=typeof screen!=='undefined'&&Math.min(screen.width||9999,screen.height||9999)<=900;
  return coarse&&(mob||small);}
LITE.phone=litePhoneHw();
/* 07-view3d v3GroundTex가 묻는다: 땅 그림 한 변의 최대 픽셀 */
function v3GroundCap(){return LITE.phone?LITE2.ground:4096;}
/* 판을 지을 때: 휴대폰 + 큰 지도 + 그래픽 '자동'이면 저사양을 켠다. bigOn은 이렇게 켠 것만 표시(작은 지도에선 되돌린다) */
function liteBigAuto(){if(!LITE.phone||LITE.mode!=='auto'||typeof N!=='number')return;
  const big=N>=LITE2.big;
  if(big&&!LITE.on){LITE.on=true;LITE.bigOn=true;liteApply();
    if(!LITE2.toast&&typeof toast==='function'){LITE2.toast=true;setTimeout(()=>toast('큰 지도라 휴대폰이 꺼지지 않게 저사양 그래픽으로 합니다 · 메뉴(☰) → 설정 → 그래픽에서 바꿀 수 있어요'),1200);}}
  else if(!big&&LITE.bigOn){LITE.bigOn=false;let a=liteSlowHw();try{a=a||localStorage.getItem(LITE.autoKey)==='1';}catch(e){}LITE.on=a;liteApply();}}
if(typeof liteSet==='function'){const f=liteSet;liteSet=function(){LITE.bigOn=false;return f.apply(this,arguments);};}
/* 저사양이 바뀌면 그림자 지도 크기도 맞춘다(휴대폰은 켜져 있어도 1024) */
function liteShadowFit(){if(typeof V3!=='object'||!V3.sun||!LITE.phone)return;const s=V3.sun.shadow;
  if(s.mapSize.x!==LITE2.shadow){s.mapSize.set(LITE2.shadow,LITE2.shadow);if(s.map){s.map.dispose();s.map=null;}}}
if(typeof v3BuildWorld==='function'){const f=v3BuildWorld;v3BuildWorld=function(){try{liteBigAuto();}catch(e){console.warn('lite2',e);}return f.apply(this,arguments);};}
if(typeof startView==='function'){const f=startView;startView=async function(){const r=await f.apply(this,arguments);try{liteShadowFit();}catch(e){}return r;};}
