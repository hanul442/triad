/* ===================== AI 목표 고르기 다듬기(06i6) =====================
   "AI 목표 잘못 골라 지는 문제". 06i-plan 작전 계획이 목표를 잘못 고르던 원인:
   1) 적 수비를 목표 둘레(5칸)만 보고 셌다. 가는 길목에 적이 버티고 있어도 '빈 거점'이라 보고, 길목에서 부대가 계속 녹았다.
   2) 한 번 주공으로 정하면(바꾸려면 점수 차 18) 부대를 다 잃어 가면서도 같은 목표를 몇 분씩 붙잡았다.
   3) 밀리는 판에서도 가진 거점은 적이 바로 곁에 보일 때만 지켜, 빈 거점을 차례로 빼앗겼다.
   고친 것:
   1) 길목 위협: 무리 무게중심에서 목표까지 곧은 길 양옆 2.5칸 안의 아는 적(목표 둘레 5칸 밖)을 0.6배로 수비에 더한다.
   2) 피 흘린 공격: 주공(공격 과제)에 맡긴 무리가 잃은 힘을 센다(전투력 = 06c tacCost × 체력). 목표를 못 잡은 채
      잃은 힘이 max(6, 필요의 0.8배)를 넘고 맡은 부대가 목표 3칸 안에 들지 못했으면 '돈좌'로 본다.
      그 목표를 120초 동안 점수를 크게 깎아 다른 목표로 주공을 옮긴다. 목표를 잡거나 120초가 지나면 다시 센다.
   셋 다 자유 전투에만 쓴다. 캠페인·시나리오 임무(PLAN_M)는 목표가 정해져 있어 버리면 시간만 잃고 난이도가 바뀐다
   (재편성 뒤 재공격도 시험했지만 방송국 탈환 성공이 3/3 → 1/3으로 줄었다).
   3) 열세 방어: 우리 전투력이 아는 적의 0.7배 아래면 가진 거점마다 '거점 확보 유지' 방어 과제를 둔다(필요 = 최소 병력의 0.6배).
   무작위를 쓰지 않는다. 캠페인 임무 가중치(PLAN_M)와 사람 지시(부관 목표)는 그대로 따른다. */
const plan2On=()=>!(G.camp||G.scn);   // 자유 전투만
const PLAN2={road:2.5,roadK:.6,objR:5,lossMin:6,lossK:.8,near:3,stall:120,stallPen:80,weak:.7,holdK:.6};
/* 점 p에서 선분 a-b까지 거리와 선분 위 위치(0~1) */
function plan2Seg(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz||1;const k=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/L2));return [Math.hypot(px-(ax+dx*k),pz-(az+dz*k)),k];}
/* 1) 길목 위협: 무리 무게중심 → 목표 */
function plan2Road(n,K,x,z,G0){if(!G0.length)return 0;const S=G0.reduce((a,g)=>a+g.s,0)||1;const cx=G0.reduce((a,g)=>a+g.x*g.s,0)/S,cz=G0.reduce((a,g)=>a+g.z*g.s,0)/S;
  if(Math.hypot(x-cx,z-cz)<PLAN2.objR+1)return 0;let s=0;
  for(const e of K){if(Math.hypot(e.x-x,e.z-z)<=PLAN2.objR)continue;const [d,k]=plan2Seg(e.x,e.z,cx,cz,x,z);if(d>PLAN2.road||k<=.05)continue;s+=tacCost(e.ty)*Math.max(.2,e.e.hp/hpMax(e.e));}
  return s*PLAN2.roadK;}
/* 2) 공격 과제마다 잃은 힘: 맡은 무리마다 전투력이 줄어든 만큼(늘어난 것은 셈하지 않음).
   무리가 통째로 사라지면(전멸·해체) 남았던 힘을 잃은 셈, 다른 과제로 옮겨 가면 셈하지 않는다 */
function plan2Bleed(n,P,G0){const t=G.time||0;const B=P.bleed||(P.bleed={});const gs={};for(const g of G0)gs[g.id]=g;
  // 잃은 힘은 병사·차량마다 센다: 죽거나 다친 만큼만. 무리에서 빠져나간 부대(거점 경계로 남긴 분대, 낙오·재편성으로 옮긴 분대)는 잃은 것이 아니다.
  // 예전엔 무리 전투력이 줄어든 만큼을 셌더니, 빈 거점에 경계 분대를 하나 남기기만 해도 '길목에서 손실이 커 돈좌'가 나서
  // 적을 보지도 못한 채 주공을 바꾸며 오락가락했다(첫 교전이 늦은 원인 하나, 2026-12-18).
  const U=new Map();for(const u of G.units)U.set(u.id,u);
  const mem=g=>g.p?tacMembers(g.p):g.u?[g.u]:[];
  const snap=g=>{const o={};for(const u of mem(g))o[u.id]=planStr(u);return o;};
  for(const id in B){const b=B[id];if(b.stop)continue;for(const gid in b.g){const g=gs[gid];const prev=b.g[gid];
      if(g&&P.a[gid]!==id){delete b.g[gid];continue;}
      for(const uid in prev){const u=U.get(+uid);
        if(!u||u.hp<=0){b.lost+=prev[uid];delete prev[uid];continue;}
        const s=planStr(u);if(s<prev[uid])b.lost+=prev[uid]-s;prev[uid]=s;}
      if(!g){delete b.g[gid];continue;}
      for(const u of mem(g))if(prev[u.id]==null)prev[u.id]=planStr(u);}}
  for(const g of G0){const id=P.a&&P.a[g.id];if(!id||id[0]!=='a')continue;const b=B[id]||(B[id]={lost:0,g:{},near:false});if(b.stop)continue;
    if(b.g[g.id]==null)b.g[g.id]=snap(g);const T=P.T.find(x=>x.id===id);if(T&&Math.hypot(g.x-T.x,g.z-T.z)<PLAN2.near)b.near=true;}
  for(const id in B){const b=B[id];
    if(b.stop){if(t>=b.stop)delete B[id];continue;}
    const T=P.T.find(x=>x.id===id);if(!T){delete B[id];continue;}
    if(!b.near&&b.lost>Math.max(PLAN2.lossMin,(T.need||0)*PLAN2.lossK)){
      b.stop=t+PLAN2.stall;planLog(n,`${planName(T)} 공격 돈좌: 길목에서 손실이 커 다른 목표로`);}}}
const plan2Stalled=(P,id)=>!!(P.bleed&&P.bleed[id]&&P.bleed[id].stop);
{const _tk=planTasks;planTasks=function(n,K){const T=_tk(n,K);const P=planOf(n);const G0=planGroups(n);const M=planMission(n);
  if(!plan2On())return T;
  for(const x of T){if(x.k!=='atk'||x.obj==null)continue;const r=plan2Road(n,K,x.x,x.z,G0);if(r>0){x.est+=r;x.road=r;x.need=Math.max(x.need,x.est*PLAN.ratio);if(x.why==='빈 거점 점령')x.why='길목에 적, 거점 공격';}}
  // 3) 열세 방어
  const mine=G0.reduce((a,g)=>a+g.s,0);let foe=0;for(const e of K)foe+=tacCost(e.ty)*Math.max(.2,e.e.hp/hpMax(e.e));
  if(foe>0&&mine<foe*PLAN2.weak){for(let i=0;i<G.objs.length;i++){const o=G.objs[i];if(G.map[o.r][o.c].owner!==n)continue;if(T.some(x=>x.id==='d'+i))continue;
      const q=M&&M.objs?M.objs.find(m=>m.i===i):null;if(q&&q.def===0)continue;const x=o.c+.5,z=o.r+.5;
      T.push({id:'d'+i,k:'def',obj:i,x,z,r:o.r,c:o.c,v:(q?q.v:10)*.6,est:0,need:PLAN.min*PLAN2.holdK-planHeld(n,x,z,3.5)*.5,why:'열세: 거점 지키기'});}}
  return T;};}
let plan2N=null;
{const _sc=planScore;planScore=function(T0,G0,n0){const r=_sc(T0,G0,n0);const n=plan2N;if(n==null)return r;const P=planOf(n);
  let ch=false;for(const x of r)if(x.k==='atk'&&plan2Stalled(P,x.id)){x.sc-=PLAN2.stallPen;x.stall=true;ch=true;}
  return ch?r.sort((a,b)=>b.sc-a.sc):r;};}
{const _mk=planMake;planMake=function(n){const P=planOf(n);if(plan2On())try{plan2Bleed(n,P,planGroups(n));}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}
  // 돈좌한 주공은 점수 차(hyst)와 상관없이 바꾼다
  if(P.main&&plan2Stalled(P,P.main))P.main=null;
  plan2N=n;let R;try{R=_mk(n);}finally{plan2N=null;}
  // 목표를 잡았으면 잃은 힘을 지운다
  if(P.bleed)for(const id in P.bleed){const i=+id.slice(1);const o=G.objs[i];if(o&&G.map[o.r][o.c].owner===n)delete P.bleed[id];}
  return R;};}
