/* ===================== 접적 전진(06i8) =====================
   "첫 교전이 늦다(약 2분)". 측정(tools/first.mjs, m 지도 16판): 첫 사격까지 평균 132초.
   원인: 적을 아직 하나도 못 본 판 초반에도 작전 계획(06i-plan 점수: 가장 가까운 무리 거리 ×2.1)과
   대대 작전(06i7 '주공 중대에서 가장 가까운 거점')이 둘 다 '가장 가까운 빈 거점'을 골라,
   주공이 자기 진영 가장자리의 빈 거점을 하나씩 잡으며(걸어가기 + 점령 시간) 옆으로 돌았다. 양쪽이 같은 식으로 자기 쪽 가장자리를 훑으니
   지도 가운데에서 마주칠 때까지 2분쯤 걸렸다.
   교범(FM 3-90 접적 전진, ATP 3-21.10): 적 위치를 모를 때 본대는 적이 있을 쪽(전진축)으로 나아가며 접촉을 찾고,
   뒤에 남는 빈 목표는 건너뛰어(bypass) 뒤따르는 부대가 맡는다. 그래서:
   - 이 세력이 아직 적 지상 부대를 하나도 알지 못하는 동안(접적 전)만 쓴다. 한 번이라도 알게 되면 그 판은 끝(예전 규칙 그대로).
   - 빈 거점 공격 과제 점수에 '전진 점수'를 더한다: 우리 기지 → 적 기지 축 위에서 무리 무게중심보다 앞선 만큼 × MTC.k,
     다만 기지 사이 가운데에서 MTC.over칸 넘어선 곳까지만 쳐준다(적 진영 깊숙이 뛰어들지 않게). 뒤쪽 거점은 같은 비율로 깎는다.
   - 접적 전에는 대대 작전의 '주공 중대에서 가장 가까운 거점으로 바꾸기'를 쓰지 않는다(06i7에서 mtcOn을 본다).
   - 자유 전투만. 캠페인·시나리오 임무는 목표가 정해져 있다(06i6과 같은 이유). 무작위 없음. */
const MTC={k:3,over:3,est0:4};
const MTC_OFF={off:0};   // 측정용: OFF=MTC_OFF 로 끔
/* 이 세력이 아직 적을 모르는가(접적 전). 한 번 알면 그 판은 다시 켜지지 않는다 */
function mtcOn(n){if(MTC_OFF.off||!G||G.camp||G.scn||!planOn(n))return false;const P=planOf(n);if(P.mtcT!=null)return false;
  if(tacKnown(n).length){P.mtcT=G.time||0;planLog(n,'적 발견: 접적 전진 끝, 거점 차례 점령으로');return false;}
  return true;}
/* 전진축: 우리 기지 → 가장 가까운 적 기지 */
function mtcAxis(n){const d=depotOf(n);let b=null,bd=1e9;
  for(let m=0;m<G.nats.length;m++){if(m===n||!G.nats[m]||G.nats[m].alive===false||!hostile(m,n))continue;const e=depotOf(m);const L=Math.hypot(e.x-d.x,e.z-d.z);if(L<bd){bd=L;b=e;}}
  if(!b||bd<1)return null;return {x:d.x,z:d.z,ux:(b.x-d.x)/bd,uz:(b.z-d.z)/bd,L:bd};}
let mtcN=null;
{const _sc=planScore;planScore=function(T0,G0,n0){const n=mtcN;if(n==null||!G0.length||!mtcOn(n))return _sc(T0,G0,n0);
  const r=_sc(T0,G0);const A=mtcAxis(n);if(!A)return r;
  const S=G0.reduce((a,g)=>a+g.s,0)||1;const cx=G0.reduce((a,g)=>a+g.x*g.s,0)/S,cz=G0.reduce((a,g)=>a+g.z*g.s,0)/S;
  const pr=(x,z)=>(x-A.x)*A.ux+(z-A.z)*A.uz;const me=pr(cx,cz),cap=A.L/2+MTC.over;
  for(const x of r){if(x.k!=='atk'||!x.unk||x.obj==null)continue;const o=G.objs[x.obj];if(!o||G.map[o.r][o.c].owner!=null)continue;
    const f=Math.min(pr(x.x,x.z),cap)-Math.min(me,cap);x.fwd=f;x.sc+=f*MTC.k;}
  return r.sort((a,b)=>b.sc-a.sc);};}
{const _mk=planMake;planMake=function(n){mtcN=n;try{return _mk(n);}finally{mtcN=null;}};}
/* 접적 전진 중 전투 차량은 보병보다 앞서지 않는다: 적 기지 쪽으로 가장 앞선 우리 보병보다 MTC.lead칸 넘게 앞서 있으면 그 자리에서 기다리며 지켜본다(감시).
   빠른 차량이 혼자 먼저 가운데로 달려가 보병 없이 적과 마주치는 일이 늘었다(첫 6분 '보병 없이 앞선 차량' 전투 차량 169 → 279, 16판). */
MTC.lead=2;
function mtcFront(n,A){let b=-1e9;for(const o of G.units){if(o.nat!==n)continue;const t=UT[o.type];if(t.cls!=='inf'||t.fly||t.ind||o.type==='sniper'||o.in!=null||o.load!=null)continue;const p=(o.x-A.x)*A.ux+(o.z-A.z)*A.uz;if(p>b)b=p;}return b;}
{const _g=aiGoal;aiGoal=function(n,u,vis){const g=_g(n,u,vis);if(!u||u.id==null||!g||!mtcOn(n))return g;const t=UT[u.type];if(t.cls!=='veh'||t.fly||t.ind||t.logi||u.pl)return g;
  const A=mtcAxis(n);if(!A)return g;const f=mtcFront(n,A);if(f<-1e8)return g;const pr=(x,z)=>(x-A.x)*A.ux+(z-A.z)*A.uz;
  const me=pr(u.x,u.z),to=pr(g[1]+.5,g[0]+.5);if(to<=f+MTC.lead||to<=me)return g;
  if(me>=f+MTC.lead)return [u.r,u.c];
  // 목표 쪽으로 가되 보병 앞 MTC.lead칸 선에서 멈춘다
  const k=(f+MTC.lead-me)/(to-me);const x=u.x+(g[1]+.5-u.x)*k,z=u.z+(g[0]+.5-u.z)*k;return [Math.max(0,Math.min(N-1,Math.floor(z))),Math.max(0,Math.min(N-1,Math.floor(x)))];};}
