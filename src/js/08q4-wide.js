/* ===================== 광역 지도 (160·200·240칸): 메뉴·제한 시간·설명서 =====================
   계층 길찾기(04d2-hpa)로 큰 지도에서도 먼 길을 빨리 찾을 수 있게 되어 여는 크기. 01-data SIZES의 w160·w200·w240.
   이동 거리가 길어 제한 시간이 길고(30·36·42분), 시작 부대·부대 상한·사전 표적 수가 많다. 휴대폰·저사양에서는 무겁다. */
const WIDE_MAXR={w160:60,w200:72,w240:84};
Object.assign(M2_MAXR,WIDE_MAXR);
Object.assign(LOOP.trpN,{w160:6,w200:7,w240:8});
function wideMenu(){if(typeof document==='undefined')return;
  const sz=document.getElementById('opt-size');if(!sz)return;
  for(const k of ['w160','w200','w240']){if(sz.querySelector(`option[value="${k}"]`))continue;const S=SIZES[k];
    const o=document.createElement('option');o.value=k;o.textContent=`${S.n} (거점 ${S.obj*4}, 고사양)`;sz.appendChild(o);}}
try{wideMenu();}catch(e){}
/* 설명서: 지도 크기 절에 광역을 덧붙인다 */
if(typeof manualHtml==='function'){const _mh=manualHtml;manualHtml=function(){let h=_mh();try{h+=manSec('wide','광역 지도 (160·200·240칸)',manL([
    '<b>광역 160×160 · 200×200 · 240×240</b>: 약 2~3km 넓이의 작전 지역입니다. 거점 28 · 32 · 36개, 시작 부대가 더 많고(14 · 16 · 18개) 부대 상한도 큽니다(44 · 50 · 56). 제한 시간 30 · 36 · 42분.',
    '먼 길은 <b>두 단계로 찾습니다</b>: 먼저 칸 단위 큰 지도로 대략의 길을 내고, 그 길 둘레 통로 안에서만 장애물·문을 아는 세밀한 길을 찾습니다. 그래서 지도 끝에서 끝까지 보내도 멈칫하지 않고, 길이 막힌 곳은 통로를 넓혀 다시 찾습니다.',
    '판을 만드는 데 몇 초 걸리고, 부대가 많아 휴대폰·저사양 기기에서는 무거울 수 있습니다. 그럴 땐 저사양 모드(L)를 켜세요.']));}catch(e){}return h;};}
