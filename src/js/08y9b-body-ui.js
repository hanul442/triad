/* ===================== BODY UI: 숨·피로 설명서와 이름표 (06zx-body) ===================== */
if(typeof manualHtml==='function'&&typeof BODY==='object'){const _mh=manualHtml;manualHtml=function(){let h=_mh.apply(this,arguments);try{h+=manSec('body','병사의 숨 · 피로 · 짐 무게',manL([
  '<b>숨</b>: 병사는 움직이면 숨이 찹니다. 멈추면 돌아오고, 총알이 날아오는 중이면 절반만 돌아옵니다.',
  `<b>짐 무게</b>: 기관총 사수·대전차 사수·박격포 요원처럼 무거운 짐을 진 병사는 더 빨리 지칩니다. 잔해·눈밭·진흙·오르막에서도 더 빨리 지칩니다. 산악 보병은 덜 지칩니다.`,
  `<b>숨참</b>: 분대에서 가장 지친 두 사람의 숨이 ${BODY.walk} 밑으로 떨어지면 분대 전체가 느려집니다(가장 느릴 때 ${Math.round(BODY.slow*100)}%). 이름표에 '숨참'이 뜹니다.`,
  `<b>흔들리는 조준</b>: 숨이 찬 병사는 덜 맞힙니다(가장 크게 ${Math.round(BODY.aim*100)}%). 먼 거리를 뛰어 온 분대는 잠깐 숨을 고른 뒤 쏘는 편이 낫습니다.`,
  `<b>지침</b>: 오래 싸운 분대는 숨이 끝까지 차지 않습니다(가장 크게 ${BODY.lfCap}만큼 덜 참). 조용한 곳에서 쉬면 천천히 풀리니, 예비대와 교대해 주세요.`]));}catch(e){}return h;};}
/* 이름표 자리: 아군 보병이 숨차거나 지쳤으면 짧게 띄운다(제압·탄약부족 표시가 이미 있으면 그쪽이 먼저) */
regHook('occLabels',8876,'body',function(want){if(!G||typeof V3==='undefined'||V3.press||G.viewer==null)return;let n=0;
  for(const u of G.units||[]){if(n>=6)break;if(u.nat!==G.viewer||u.dead)continue;const w=bodyWord(u);if(!w||want.has('umicro_'+u.id))continue;
    const y=(typeof v3TopAt==='function'?v3TopAt(u.x,u.z):0)+.48;
    want.set('umicro_'+u.id,{html:`<span>${w}</span>`,cls:'v3c v3aw',col:w==='숨참'?'#9ad0ff':'#c3b6ff',p:[u.x,y,u.z]});n++;}});
