/* ===================== 이동 명령 중재기 want() =====================
   u.path(부대가 갈 길)를 직접 쓰는 곳이 230곳 넘어서, 한 틱 안에서 여러 두뇌가 서로의 길을 덮어썼다
   (포탄 피하던 부대가 소대 전술에 끌려가고, 사람이 내린 명령이 AI 미세 기동에 잘리고…).
   이제 길을 쓰고 싶은 곳은 want(u, 우선순위, 출처, 목표)를 부른다.

   우선순위(높은 것이 이긴다):
     reflex 5  생존 반사: 포탄 회피·붕괴/화재 건물 탈출
     human  4  사람 명령
     tac    3  소대 전술·분대 미세 기동(엄폐·측면·교차로 살피기…)
     task   2  작전 과제(AI 목표·점령·보급…)
     base   1  기본 목표
   목표: 점 목록 [[x,z],…](빈 배열 = 멈춤) 또는 {x,z}(그 자리까지 pathPts로 길을 찾는다).

   한 틱 동안:
   - 이번 틱에 이미 더 높은 want가 있으면 거절하고 false(길은 그대로).
   - 같거나 높으면 곧바로 u.path에 쓰고 true. 곧바로 쓰니 겹치지 않는 경우는 예전과 한 틱도 다르지 않다(simhash 같음).
   - 틱 끝(wantCommit)에 이긴 want가 사람 명령 이상(reflex·human)인데 아직 want로 옮기지 않은 곳이 그 길을 덮어썼으면
     이긴 길로 되돌린다. tac·task를 덮은 옛 코드는 우선순위를 모르니 그대로 둔다(옮긴 뒤에는 want끼리 겨룬다).
   틱 밖(사람 입력 등)에서 부른 want는 다음 틱 몫으로 센다.
   u._wantSrc: 지금 길을 마지막으로 정한 출처(화면·디버그용). WANT.stat: 출처별 받음/거절/되돌림 수. */
const WANT={P:{reflex:5,human:4,tac:3,task:2,base:1},stat:{}};
function wantStat(src,k){const s=WANT.stat[src]||(WANT.stat[src]={ok:0,no:0,back:0});s[k]++;}
function wantPri(p){return typeof p==='number'?p:(WANT.P[p]||0);}
function want(u,pri,src,goal){if(!u||!G)return false;const p=wantPri(pri);const tk=(G._wantTk||0)+(G._wantIn?0:1);
  const w=u._want;if(w&&w.tk===tk&&w.p>p){wantStat(src,'no');return false;}
  let path=goal;
  if(goal&&!Array.isArray(goal)){path=typeof pathPts==='function'?pathPts(u,goal.x,goal.z):null;if(!path||!path.length){wantStat(src,'no');return false;}}
  u.path=path||[];u._want={tk,p,src,path:u.path};u._wantSrc=src;wantStat(src,'ok');return true;}
/* 이번 틱에 이 부대 길을 잡은 want(없으면 null) */
function wantNow(u){const w=u&&u._want;return w&&G&&w.tk===(G._wantTk||0)+(G._wantIn?0:1)?w:null;}
function wantCommit(){if(!G||!G.units)return;const tk=G._wantTk||0;
  for(const u of G.units){const w=u._want;if(!w||w.tk!==tk)continue;
    if(w.p>=WANT.P.human&&u.path!==w.path){u.path=w.path;u._wantSrc=w.src;wantStat(w.src,'back');}}}
// 틱 시작(가장 바깥 앞 훅)에 틱 번호를 올리고, 틱 끝(가장 바깥 뒤 훅)에 이긴 것을 확정한다
regHook('rtTick',1e9,'want-open',function(){if(!G)return;G._wantTk=(G._wantTk||0)+1;G._wantIn=1;},'pre');
regHook('rtTick',1e9,'want-commit',function(){if(!G)return;try{wantCommit();}finally{G._wantIn=0;}});
