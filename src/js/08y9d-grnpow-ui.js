/* ===================== 수류탄 피하기·포로 심문 설명서 (06zx3-grenade, 06zx4-pow) ===================== */
if(typeof manualHtml==='function'&&typeof GRN==='object'){const _mh=manualHtml;manualHtml=function(){let h=_mh.apply(this,arguments);try{h+=manSec('grenade','날아온 수류탄 · 포로 심문',manL([
  `<b>수류탄 신관</b>: 던진 수류탄은 떨어지고 약 ${GRN.fuze}초 뒤에 터집니다. 그 사이 둘레 병사가 보면 "수류탄!"을 외치고 엎드리거나 반대쪽으로 몸을 날립니다. 한 명이 외치면 분대 모두가 더 잘 알아챕니다.`,
  '<b>알아채기</b>: 계급이 높을수록 잘 보고, 긴장했거나 얼어붙은 병사는 못 봅니다. 벽 너머(건물 안과 밖)에 떨어진 것은 보지 못합니다.',
  `<b>되던지기</b>: 숙련 이상 병사가 바로 곁에 떨어진 수류탄을 가끔(${Math.round(GRN.backP*100)}%) 주워 던진 쪽으로 되던집니다.`,
  typeof POW==='object'?`<b>포로 심문</b>: 적 부상자나 환자집결지를 덮쳐 잡은 포로는 ${POW.wait}초 뒤 심문을 받고, 포로 ${Math.round(POW.p*100)}%가 입을 엽니다. 포로가 아는 적 지휘소·포병 진지·탄약 보급소·헬기 기지 위치가 표적 목록에 '탐지'로 올라 드론이 확인하러 갑니다(한 번에 최대 ${POW.max}곳).`:'']));}catch(e){}return h;};}
