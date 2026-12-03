/* ===================== 건물에 머물기 (2026-11-30, 05k2-bldg와 짝) =====================
   소대 전술(06c-tactics)이 건물에 막 들어가 멈춘 분대를 몇 초 만에 다시 밖으로 내보내던 것을 막는다.
   들어온 분대는 아직 1층이라 창 밖 적이 안 보이고, 그래서 '시야 트인 자리'를 찾아 나가곤 했다(계단을 오를 틈도 없이).
   - 건물 안에 멈춘 지 BLD.dwell초가 안 됐으면 그 건물 밖으로 가는 전술 이동(화력 기반·경계·측면·번갈아 이동·행군·예비)은 받지 않는다.
   - 계단을 오르는 중이면 건물 밖으로 가는 전술 이동을 받지 않는다(반쯤 오르다 도로 내려오지 않게).
   - 예외: 후퇴·돌격·거점 점령, 심하게 눌림(제압 1.5 이상), 사기 꺾임, 탄약 받으러 감. 같은 건물 안으로 옮기는 것은 늘 된다. */
const BLD_STAY={bof:1,hold:1,flank:1,bound:1,move:1,res:1};
function bldStay(u,x,z,role){if(!u||UT[u.type].cls!=='inf'||UT[u.type].fly||!role||!BLD_STAY[role])return false;
  const X=cell(u.r,u.c);if(X.t!=='bldg')return false;const T=tileAt(x,z);if(T&&(T===X||sameBlk(T,X)))return false;
  if(u.brk||u.rearm||(u.supp||0)>=1.5)return false;
  if(u.climb&&(u.flDir||0)>0)return true;
  if(u.path&&u.path.length)return false;
  return (G.time||0)-(u._mvT??-99)<BLD.dwell;}
{const _go=tacGo;tacGo=function(u,x,z,role){if(bldStay(u,x,z,role||(u&&u.tk&&u.tk.role))){G.bldStay=(G.bldStay||0)+1;return false;}return _go.apply(this,arguments);};}
/* 공성 진지 공사(06j-siege)도 건물에 막 자리 잡은 분대를 밖으로 불러내 개인호를 파게 하지 않는다(BLD.dwell*3초 동안) */
if(typeof sgWho==='function'){const _sw=sgWho;sgWho=function(n,x,z,k,R,need){const t=G.time||0,T=tileAt(x,z);const hid=[];
  for(const u of G.units){if(u.nat!==n||u.job||UT[u.type].cls!=='inf')continue;const X=cell(u.r,u.c);if(X.t!=='bldg'||T&&(T===X||sameBlk(T,X)))continue;
    if(t-(u._mvT??-99)<BLD.dwell*3){u.job='bldstay';hid.push(u);}}
  try{return _sw.apply(this,arguments);}finally{for(const u of hid)if(u.job==='bldstay')u.job=null;}};}
