/* ===================== 전선을 아는 부대, 영역 점수 =====================
   05p-front의 영역(세력마다 자기가 아는 영역)을 AI와 규칙이 쓴다.
   1) 지원 부대는 전선 뒤에: 박격포·자주포·다연장·지휘차·보급·구급·구난 차량이 쉬고 있는데 그 자리가 적 땅이나 교전 지역이면
      제 땅 안쪽으로 물러난다(사람 세력도 스스로 움직이는 지원 부대는 같다). 보급 트럭은 적 땅 깊은(제 땅에서 2칸 넘게) 만남 지점에는
      가지 않고, 구급차 대기 자리도 제 땅에서 고른다.
   2) 고립 부대: AI 부대가 제 땅에서 3칸 넘게 적 땅 안에 혼자(2.5칸 안에 아군 전투 부대 없음) 있고 아는 적이 6칸 안이면
      제 땅 쪽으로 물러나 합류한다. 공격 개시한 과제의 목표 6칸 안(돌격 중)이면 그대로 간다.
   3) 전선 빈틈: 자유 전투에서 AI 무리가 셋 이상이면, 제 땅 전선 칸 가운데 우리 부대가 5칸 안에 없고 적이 다가온 곳을
      '전선 빈틈 메우기' 방어 과제로 하나 더 낸다(작은 무리 하나만 보낸다).
   4) 영역 점수(자유 전투, 작전 목표 방식): 16분이 끝나 승점으로 가릴 때 실제 영역 비율 × 거점 수 × 16점을 승점에 더한다.
      지도를 다 쥐면 거점 절반을 판 내내 쥔 만큼. 결정적 승리(장악·붕괴·전멸)는 그대로. */
const FRA={isoD:3,isoFr:2.5,isoFoe:6,isoGo:6,isoT:15,dt:3,supT:12,supTypes:{mortar:1,mortv:1,spg:1,mlrs:1,sup:1,amb:1,rec:1,korando:1,rexton:1,tasman:1},
  logiD:2,gapR:5,gapFoe:6,gapMin:3,scoreK:16};
/* ---------- 4) 영역 점수 ---------- */
function frScore(n){if(typeof frOf!=='function'||!G||!G.objs)return 0;const F=frOf(null);if(!F)return 0;return Math.round((F.share[n]||0)*G.objs.length*FRA.scoreK);}
{const _c=checkOver;checkOver=function(){const was=G&&G.over;const o=_c.apply(this,arguments);
   if(!o||was||typeof winOn!=='function'||!winOn()||!/종료, 승점 우세$/.test(o.why||''))return o;
   try{const al=G.order.filter(i=>G.nats[i].alive);
     const sc=n=>(G.nats[n].vp+frScore(n))*1000+objCount(n)*100+G.units.filter(u=>u.nat===n).length;al.sort((a,b)=>sc(b)-sc(a));
     G.over={win:al[0],why:`${fmtT(G.maxR*ROUND_S)} 종료, 승점+영역 우세`,fr:Object.fromEntries(al.map(n=>[n,frScore(n)]))};return G.over;}catch(e){return o;}};}
if(typeof winLine==='function'){const _w=winLine;winLine=function(){const s=_w.apply(this,arguments);try{const al=G.order.filter(i=>G.nats[i].alive);
   return s+` · 영역 ${al.map(n=>`<span style="color:${mapCol(n)}">+${frScore(n)}</span>`).join(' ')}`;}catch(e){return s;}};}
/* ---------- 1) 지원 부대는 제 땅 안쪽 ---------- */
const frBad=(n,x,z)=>{const o=frOwn(n,x,z);return o===-2||o>=0&&o!==n&&frFoe(o,n);};
function frGo(u,x,z){const P=pathPts(u,x,z);if(P&&P.length){u.path=P;u.dest=[x,z];u.tgt=null;u.tgtTile=null;return true;}return false;}
function frSupBack(n){const t=G.time||0;
  for(const u of G.units){if(u.nat!==n||!FRA.supTypes[u.type]||u.dead)continue;if(!selfRun(u)||u.hold||u.job||u.post||u.cqb||u.rearm)continue;
    if(u.path&&u.path.length||(u._frSb||0)>t)continue;if(u.lj&&u.lj.k==='serve'||u.mj&&u.mj.k&&u.mj.k!=='wait')continue;
    if(!frBad(n,u.x,u.z))continue;u._frSb=t+FRA.supT;
    const h=frHome(n,n,u.x,u.z);if(!h)continue;const dp=typeof depotOf==='function'?depotOf(n):{x:h[0],z:h[1]};
    // 제 땅 첫 칸에서 보급소 쪽으로 1.5칸 더 들어간다
    const dx=dp.x-h[0],dz=dp.z-h[1],d=Math.hypot(dx,dz)||1,k=Math.min(1.5,d)/d;let x=h[0]+dx*k,z=h[1]+dz*k;if(!walkable(u,x,z)){x=h[0];z=h[1];}
    if(frGo(u,x,z)&&typeof tacN==='function')tacN('frSupBack');}}
if(typeof logiDanger==='function'){const _ld=logiDanger;logiDanger=function(n,x,z){if(_ld.apply(this,arguments))return true;
   try{const o=frOwn(n,x,z);if(o>=0&&o!==n&&frFoe(o,n)&&frDistAt(n,n,x,z)>FRA.logiD)return true;}catch(e){}return false;};}
if(typeof ambSpot==='function'){const _as=ambSpot;ambSpot=function(a,o){const p=_as.apply(this,arguments);if(!p)return p;
   try{if(!frBad(a.nat,p[0],p[1]))return p;const b=ccpBase(a.nat);const dx=b.x-p[0],dz=b.z-p[1],d=Math.hypot(dx,dz)||1;
     for(const k of [1.5,3,4.5]){if(k>d)break;const x=p[0]+dx/d*k,z=p[1]+dz/d*k;const tl=tileAt(x,z);if(!tl||tl.t==='bldg'||tl.t==='water')continue;if(frBad(a.nat,x,z))continue;if(typeof navOk==='function'&&!navOk(a,x,z))continue;return [x,z];}}catch(e){}
   return p;};}
/* ---------- 2) 고립 부대 ---------- */
const frFighter=u=>{const t=UT[u.type];return t&&!t.fly&&!t.logi&&u.type!=='amb'&&!t.ind&&!u.dead;};
function frIso(n){const t=G.time||0;const F=frOf(n);if(!F)return;const mine=G.units.filter(u=>u.nat===n&&frFighter(u));
  for(const u of mine){if(u.job&&u.job!==PLAN_JOB||u.post||u.hold||u.cqb||u.man!=null||(u._frBk||0)>t)continue;
    if(frDistAt(n,n,u.x,u.z)<FRA.isoD)continue;
    if(mine.some(o=>o!==u&&Math.hypot(o.x-u.x,o.z-u.z)<FRA.isoFr))continue;
    if(typeof rearKnown==='function'&&!rearKnown(n,u.x,u.z,FRA.isoFoe))continue;
    const x0=typeof planTaskOf==='function'?(planTaskOf(n,u.pl!=null?'p'+u.pl:'u'+u.id)||planTaskOf(n,'u'+u.id)):null;
    if(x0&&x0.k==='atk'&&x0.go&&Math.hypot(u.x-x0.x,u.z-x0.z)<FRA.isoGo)continue;   // 돌격 중
    u._frBk=t+FRA.isoT;const h=frHome(n,n,u.x,u.z);if(!h)continue;
    if(frGo(u,h[0],h[1])){u._frIso=t;if(typeof tacN==='function')tacN('frIsolated');}}}
{const _ai=aiThink;aiThink=function(n){const r=_ai.apply(this,arguments);
   try{if(G&&!G.over&&typeof frOf==='function'){const t=G.time||0;G._frAi=G._frAi||{};if(t-(G._frAi[n]??-99)>=FRA.dt||t<(G._frAi[n]??0)){G._frAi[n]=t;
       if(aiRun(n)&&G._supOnly!==n)frIso(n);frSupBack(n);}}}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return r;};}
/* ---------- 3) 전선 빈틈 메우기 ---------- */
function frGap(n,K){const F=frOf(n);if(!F||!K||!K.length)return null;const mine=G.units.filter(u=>u.nat===n&&frFighter(u));
  const P=planOf(n);let best=null;const front=frFront(n).filter(p=>p[2]===n);
  for(const [x,z] of front){if(mine.some(u=>Math.hypot(u.x-x,u.z-z)<FRA.gapR))continue;
    const est=planEst(n,K,x,z,FRA.gapFoe,n);if(est<=0)continue;const keep=P._gap&&Math.hypot(P._gap[0]-x,P._gap[1]-z)<3?6:0;
    const s=est+keep;if(!best||s>best.s)best={x,z,est,s};}
  if(!best){P._gap=null;return null;}P._gap=[best.x,best.z];return best;}
if(typeof planTasks==='function'){const _pt=planTasks;planTasks=function(n,K){const T=_pt.apply(this,arguments);
   try{if(G.camp||G.scn||typeof planMission==='function'&&planMission(n))return T;if(planGroups(n).length<FRA.gapMin)return T;
     const g=frGap(n,K);if(g){const r=Math.floor(g.z),c=Math.floor(g.x);T.push({id:'gap',k:'def',x:g.x,z:g.z,r,c,v:3,est:g.est,need:Math.min(PLAN.min,g.est*1.1),why:'전선 빈틈 메우기',name:'전선 빈틈'});}}
   catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return T;};}
