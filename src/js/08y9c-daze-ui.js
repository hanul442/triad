/* ===================== DAZE UI: 폭발 충격 설명서와 이름표 (06zx2-daze) ===================== */
if(typeof manualHtml==='function'&&typeof DAZE==='object'){const _mh=manualHtml;manualHtml=function(){let h=_mh.apply(this,arguments);try{h+=manSec('daze','폭발 충격',manL([
  `<b>멍해짐</b>: 포탄·수류탄·유탄이 가까이 터지면 다치지 않은 병사도 귀가 먹고 머리가 울려 ${DAZE.min}~${DAZE.max}초 동안 쏘지 못하고 분대를 늦게 따라갑니다. 가까울수록 깁니다.`,
  '<b>막는 법</b>: 엎드려 있으면 조금 짧고, 바깥에서 터진 폭발은 건물 벽이 막아 줍니다. 이름표에 \'멍함\'이 뜨면 그 분대는 잠깐 화력이 줄어 있습니다.']));}catch(e){}return h;};}
regHook('occLabels',8877,'daze',function(want){if(!G||typeof V3==='undefined'||V3.press||G.viewer==null)return;let n=0;
  for(const u of G.units||[]){if(n>=6)break;if(u.nat!==G.viewer||u.dead||!u._men)continue;const k=dazeN(u);if(!k||want.has('umicro_'+u.id))continue;
    const y=(typeof v3TopAt==='function'?v3TopAt(u.x,u.z):0)+.48;
    want.set('umicro_'+u.id,{html:`<span>멍함 ${k}</span>`,cls:'v3c v3aw',col:'#ffd27a',p:[u.x,y,u.z]});n++;}});
