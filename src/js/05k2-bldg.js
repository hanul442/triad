/* ===================== 건물 안 다듬기 (2026-11-30) =====================
   건물에 들어가고 안에서 움직일 때 어색해 보이던 것들을 고친다. 기존 파일은 그대로 두고 감싸기만 한다.
   - 자리 잡고 오르기: 멈춘 뒤 BLD.settle초 동안은 계단으로 가지 않는다. 그 사이 새 명령을 받으면 계단 없이 바로 간다
     (멈추자마자 오르다가 곧 이동 명령을 받아 반쯤 오른 계단을 도로 내려오던 것).
   - 내 층 지키기: 한 층에 자리 잡은 분대는 앞 분대가 떠나 위층이 비어도 그대로 있는다(괜히 오르내리지 않게).
   - 벽 안에 서기: 건물 칸 안 병사는 외벽 안쪽(bldgBox)에 선다. 외벽과 칸 경계 사이 틈(BLD_IN)은 문 앞만 지난다
     (분대는 안에 있는데 병사가 벽 바깥 보도에 서 있거나, 위층이면 공중에 떠 보이던 것).
   - 창가에서 쏘기: 건물 안 분대가 쏠 때는 바깥 외벽(창) 가까이 선 병사부터 쏜다(방 한가운데서 쏘던 것).
   - 돌입 다시 해 보기: 문 앞에서 막혀(헛걸음·문을 못 찾음·진입 실패) 돌입을 그만두기 전에 한 번 더 길을 찾는다. */
const BLD={settle:2,dwell:15,win:.2,door:.25,pad:.03};
/* 마지막으로 걷던 때: 멈춘 지 얼마나 됐는지 잰다(05k2·06c9) */
regHook('rtTick',34,'tick:05k2-bldg',function(dt){if(!G||!G.units||G.over)return;const t=G.time||0;
  for(const u of G.units){if(UT[u.type].cls!=='inf'||UT[u.type].fly)continue;if(u.path&&u.path.length)u._mvT=t;}
  try{bldMenFix();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
/* 같은 칸에서 이 층을 이미 차지한 다른 아군 분대가 있는가 */
function bldFlTaken(u,f){for(const v of G.units){if(v===u||v.nat!==u.nat||v.r!==u.r||v.c!==u.c||UT[v.type].cls!=='inf'||v.climb)continue;if(v.path&&v.path.length)continue;if(flOf(v)===f)return true;}return false;}
{const _fw0=flWant;flWant=function(u,x){const f=_fw0(u,x);if(u.cqb||u.demo||u.flT!=null||u.fol)return f;   // 차량을 따라 걷는 동행 보병은 예전대로(06i5 무리 이동)
  const k=key(u.r,u.c);if(u.fl==null||u.flK!==k||u.climb)return f;const cur=Math.round(u.fl);if(Math.abs(u.fl-cur)>1e-6)return f;
  const t=G.time||0;
  if(f===cur){if(t-(u.firedT??-99)>=4)u._flH={k,fl:cur};return f;}                   // 교전 중이라 층을 지킨 것은 '자리 잡음'으로 치지 않는다
  if(t-(u._mvT??-99)<BLD.settle){u._flC=cur;return cur;}                                             // 막 멈췄다: 자리부터 잡는다
  if(f>cur&&u._flH&&u._flH.k===k&&u._flH.fl===cur&&!bldFlTaken(u,cur)){u._flC=cur;return cur;}   // _flC: 다른 분대가 보는 '이 분대가 잡은 층'도 실제 층으로      // 자리 잡은 층: 위가 비어도 그대로
  return f;};}
/* 병사 m이 선 칸의 바깥 외벽까지 거리(바깥 외벽이 없으면 Infinity) */
function bldWallD(m){const r=Math.floor(m.z),c=Math.floor(m.x);if(!inb(r,c)||G.map[r][c].t!=='bldg')return Infinity;const b=bldgBox(r,c),e=1e-6;let d=Infinity;
  if(b[0]>c+e)d=Math.min(d,Math.abs(m.x-b[0]));if(b[1]<c+1-e)d=Math.min(d,Math.abs(m.x-b[1]));if(b[2]>r+e)d=Math.min(d,Math.abs(m.z-b[2]));if(b[3]<r+1-e)d=Math.min(d,Math.abs(m.z-b[3]));return d;}
/* 문 앞(문 자리에서 BLD.door칸 안)인가 */
function bldAtDoor(r,c,x,z){const ds=doorSides(r,c);if(!ds)return false;for(let s=0;s<4;s++)if(ds[s]){const p=doorPos(r,c,s);if(Math.hypot(p[0]-x,p[1]-z)<BLD.door)return true;}return false;}
/* 건물 칸 안 병사를 외벽 안쪽으로 (문 앞은 그대로 지난다) */
function bldMenFix(){const t=G.time||0;for(const u of G.units){const M=u._men;if(!M||UT[u.type].cls!=='inf'||UT[u.type].fly)continue;
  const X=cell(u.r,u.c),inX=X.t==='bldg'&&!(u.path&&u.path.length)&&t-(u._mvT??-99)>3;
  for(const m of M){if(inX&&!m.dead&&!m.gone&&!m.down&&!m.task&&m.sp)bldMenIn(u,m,X,t);}
  for(const m of M){if(m.dead||m.gone)continue;const r=Math.floor(m.z),c=Math.floor(m.x);if(!inb(r,c)||G.map[r][c].t!=='bldg')continue;
    const b=bldgBox(r,c);const p=BLD.pad;if(m.x>=b[0]&&m.x<=b[1]&&m.z>=b[2]&&m.z<=b[3])continue;if(bldAtDoor(r,c,m.x,m.z))continue;
    m.x=Math.max(b[0]+p,Math.min(b[1]-p,m.x));m.z=Math.max(b[2]+p,Math.min(b[3]-p,m.z));if(m.sp){const q=m.sp;const rr=Math.floor(q[1]),cc=Math.floor(q[0]);
      if(rr===r&&cc===c&&!bldAtDoor(r,c,q[0],q[1]))m.sp=[Math.max(b[0]+p,Math.min(b[1]-p,q[0])),Math.max(b[2]+p,Math.min(b[3]-p,q[1]))];}}}}
/* 분대는 건물 안에 멈췄는데 병사 한 명이 3초 넘게 밖(다른 칸)에서 맴돌면(문 앞 나무·덤불, 발자국 사이 오가기):
   덤불을 헤치고 지나가게 하고, 문을 아는 길찾기로 제 자리까지 길을 낸다 */
function bldMenIn(u,m,X,t){const T=tileAt(m.x,m.z);if(T&&(T===X||sameBlk(T,X))){m._bo=null;return;}
  if(m._bo==null){m._bo=t;return;}if(t-m._bo<3||typeof navPath!=='function')return;
  m.vfree=Math.max(m.vfree||0,t+.5);   // 문 앞 화단·덤불에 걸려 맴돌지 않게 헤치고 지나간다(05f4-veg)
  // 가까운(1.2칸 안) 그 건물 문이 있으면 문 안쪽 한 걸음 자리로 곧장(분대장 발자국이 나무 줄기 속을 지나 거기 걸려 맴돌던 것)
  {const W=bldDoorIn(m,X);if(W){m.wp=W;m.wpT=t;return;}}
  if(!m._bnp||t-m._bnpT>1.5){m._bnpT=t;const me={type:u.type,x:m.x,z:m.z,r:Math.floor(m.z),c:Math.floor(m.x)};m._bnp=navPath(me,m.sp[0],m.sp[1])||[];}
  while(m._bnp.length&&Math.hypot(m._bnp[0][0]-m.x,m._bnp[0][1]-m.z)<.03)m._bnp.shift();
  if(m._bnp.length&&menClear(u,m.x,m.z,m._bnp[0][0],m._bnp[0][1])){m.wp=m._bnp[0];m.wpT=t;}}
/* 병사 m에서 곧게 갈 수 있는, 건물 X(같은 블록)의 가장 가까운 문 안쪽 자리 */
function bldDoorIn(m,X){let best=null,bd=1.2;const r0=Math.floor(m.z),c0=Math.floor(m.x);
  for(let r=r0-2;r<=r0+2;r++)for(let c=c0-2;c<=c0+2;c++){if(!inb(r,c))continue;const Y=G.map[r][c];if(!(Y===X||sameBlk(Y,X)))continue;const ds=doorSides(r,c);if(!ds)continue;
    for(let s=0;s<4;s++){if(!ds[s])continue;const p=doorPos(r,c,s);const [a,b]=SIDES[s];const q=[p[0]-b*.16,p[1]-a*.16];const d=Math.hypot(q[0]-m.x,q[1]-m.z);
      if(d<bd&&!wallCross({type:'rifle'},m.x,m.z,q[0],q[1])){bd=d;best=q;}}}
  return best;}
/* 창가에서 쏘기: 건물 안 분대는 바깥 외벽 가까이 선 병사부터 */
{const _ms0=menShooters;menShooters=function(u,k,see){if(!u._men||cell(u.r,u.c).t!=='bldg')return _ms0.apply(this,arguments);
  const win=m=>bldWallD(m)<BLD.win&&(!see||see(m));
  if(u._men.some(m=>menAct(m)&&m.rl<=0&&m.lag<=0&&win(m)))return _ms0(u,k,win);
  // 창가에 쏠 수 있는 병사가 없으면 이번에는 아무나 쏘고, 한 명을 표적 쪽 창가로 보낸다
  const d=u.tgt!=null&&G.units.find(o=>o.id===u.tgt);if(d&&typeof menToLos==='function')menToLos(u,d);
  return _ms0.apply(this,arguments);};}
/* 돌입: 막혀 그만두기 전에 한 번 더 */
{const _ce0=cqbEnd;cqbEnd=function(u,done,why){const C=u&&u.cqb;
  if(C&&!done&&(why==='stall'||why==='nodoor'||why==='noentry')&&!C.re&&G.units.includes(u)){C.re=1;C.n=0;C.sx=null;C.st='move';G.cqbRe=(G.cqbRe||0)+1;
    try{cqbPlan(u);}catch(e){}if(C.st==='entry'||u.path&&u.path.length)return;}
  return _ce0.apply(this,arguments);};}
