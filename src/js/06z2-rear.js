/* ===================== REAR: 후방 부대는 뒤에 =====================
   점검(2026-11-30, AI 대전 m 지도)에서 본 것:
   - 구급차가 다친 분대 바로 15~36m 뒤에 서서, 시간의 21~25%를 적 84m 안에서 보냈고 판마다 1.4대가 부서졌다(실린 부상자도 사망).
     실제로는 들것조가 부상자를 뒤쪽 구급차 교대점까지 나르고, 구급차는 적 직사 화기가 닿지 않는 곳에서 기다린다.
   - 새로 산 보급 트럭이 방금 불탄 차 옆(보급소 같은 칸)에 나타나 유폭에 휘말리거나, 막 포탄이 떨어지는 자리에 나왔다.
   - 박격포·저격수의 AI 자리 점수는 사거리를 두 배로 늘리기(06y-range) 전 값이라 적 50~60m 앞까지 들어갔다(06-ai·06b-arms·06e-polish 값도 고침).
   여기서 바꾸는 것:
   1) 구급차는 분대 뒤 4~6칸(약 50~70m), 아는 적에서 7칸 넘게 떨어진 곳에 선다. 들것조가 오는 중이면 기다린다.
      쓰러진 부상자를 데리러 갈 때도 아는 적이 7칸 안이면 가지 않는다(보병이 먼저 데려온다).
   2) 지원 차량(보급·구급·구난·지휘)을 들일 때 불타는 차(유폭 대기) 둘레 1.6칸, 30초 안에 포탄이 떨어진 둘레 2칸,
      다른 지원 차량 0.8칸 안의 자리는 피한다. 피할 자리가 없으면 원래 자리.
   3) 불타는 차 곁(1.3칸)에 멈춰 선 부대는 탄약이 터지기 전에 2칸쯤 물러난다(사람 부대도: 승무원·병사가 스스로 하는 일).
   4) AI 박격포·박격포 차량·저격수는 아는 적이 6칸(저격수는 건물 안이면 4칸) 안에 들어오면 보급소 쪽으로 5칸 물러난다. */
const REAR={ambBack:[5,4,6,4.5,5.5],ambClr:7,ambWaitR:9,orphClr:7,cookR:1.6,shellR:2,shellT:30,logiGap:.8,fleeCook:1.3,
  backR:{mortar:6,mortv:6,sniper:6},backIn:4,backD:5,memAge:20};
const REAR_LOGI=t=>{const u=UT[t];return !!(u&&(u.logi||u.c2||t==='amb'));};
// 세력 n이 아는(보이거나 20초 안에 기억한) 적 지상 부대가 (x,z)에서 R칸 안에 있나
function rearKnown(n,x,z,R){for(const e of G.units){if(e.nat===n||UT[e.type].fly)continue;if(typeof hostile==='function'&&!hostile(e.nat,n))continue;
    if(G.fog&&!seen(e,n))continue;if(Math.hypot(e.x-x,e.z-z)<R)return true;}
  if(typeof memOf==='function'){const M=memOf(n),t=G.time||0;for(const id in M){const p=M[id];if(t-p.t>REAR.memAge)continue;if(Math.hypot(p.x-x,p.z-z)<R)return true;}}
  return false;}

/* ---------- 1) 구급차 ---------- */
ambSpot=function(a,o){const b=ccpBase(a.nat);const dx=b.x-o.x,dz=b.z-o.z,d=Math.hypot(dx,dz)||1;
  for(const k of REAR.ambBack){const kk=Math.min(k,Math.max(1.2,d-.5));const x=o.x+dx/d*kk,z=o.z+dz/d*kk;const t=tileAt(x,z);if(!t||t.t==='bldg'||t.t==='water')continue;
    if(ambDanger(a.nat,x,z))continue;if(rearKnown(a.nat,x,z,REAR.ambClr))continue;if(!navOk(a,x,z))continue;return [x,z];}
  return null;};
{const _at=ambTick;ambTick=function(a,dt,t){const j=a.mj;
   // 들것조가 이 구급차 쪽으로 오는 중이면 기다리는 시간을 늘린다
   if(j&&j.k==='wait'&&(G.evac||[]).some(p=>p.nat===a.nat&&(p.ph==='out'||p.ph==='get')&&Math.hypot(p.x-a.x,p.z-a.z)<REAR.ambWaitR))a._wt=t;
   // 기다리는 자리 둘레에 적이 다가오면 물러난다
   if(j&&j.k==='wait'&&!a.hold&&(a._rkT||0)<t){a._rkT=t+1;if(rearKnown(a.nat,a.x,a.z,REAR.ambClr-2)){ambFlee(a,t);return;}}
   // 쓰러진 부상자에게 가는 길: 그 둘레에 아는 적이 있으면 그만둔다
   if(j&&j.k==='orph'&&(a._roT||0)<t){a._roT=t+1;const o=(G.cas||[]).find(q=>q.id===j.id);if(o&&rearKnown(a.nat,o.x,o.z,REAR.orphClr)){ambFlee(a,t);return;}}
   return _at(a,dt,t);};}

/* ---------- 2) 지원 차량 들일 자리 ---------- */
function rearImp(x,z){G._rrImp=G._rrImp||[];const t=G.time||0;G._rrImp=G._rrImp.filter(p=>t-p[2]<REAR.shellT);G._rrImp.push([x,z,t]);}
{const _sl=shellLaunch;shellLaunch=function(o){const s=_sl(o);try{if(s)rearImp(s.x1,s.z1);}catch(e){}return s;};}
function rearBadSpot(n,x,z){const t=G.time||0;
  for(const c of G.cook||[])if(Math.hypot(c.x-x,c.z-z)<REAR.cookR)return true;
  for(const p of G._rrImp||[])if(t-p[2]<REAR.shellT&&Math.hypot(p[0]-x,p[1]-z)<REAR.shellR)return true;
  for(const u of G.units)if(u.nat===n&&REAR_LOGI(u.type)&&Math.hypot(u.x-x,u.z-z)<REAR.logiGap)return true;
  return false;}
{const _b=buy;buy=function(n,type,r,c){if(!G||!REAR_LOGI(type)||!rearBadSpot(n,c+.5,r+.5))return _b(n,type,r,c);
   let sp=[];try{sp=deploySpots(n,type).filter(k=>!rearBadSpot(n,kc(k)+.5,kr(k)+.5));}catch(e){sp=[];}
   if(!sp.length)return _b(n,type,r,c);
   sp.sort((a,b)=>Math.hypot(kr(a)-r,kc(a)-c)-Math.hypot(kr(b)-r,kc(b)-c));return _b(n,type,kr(sp[0]),kc(sp[0]));};}

/* ---------- 3) 불타는 차 곁에서 물러나기 ---------- */
function rearCookFlee(){if(!G.cook||!G.cook.length)return;const t=G.time||0;
  for(const u of G.units){const ty=UT[u.type];if(ty.fly||u.path&&u.path.length||u.towBy!=null||u.pax&&u.pax.length||u.cqb||inside(u))continue;if((u._ckT||0)>t)continue;
    let c=null;for(const q of G.cook){if(q.t>t&&Math.hypot(q.x-u.x,q.z-u.z)<REAR.fleeCook*(q.big?1.4:1)){c=q;break;}}if(!c)continue;
    u._ckT=t+3;const dx=u.x-c.x,dz=u.z-c.z,d=Math.hypot(dx,dz)||1;const want=(c.big?2.4:2)-d;if(want<=.2)continue;
    for(const a of [0,.6,-.6,1.2,-1.2]){const ca=Math.cos(a),sa=Math.sin(a);const vx=(dx*ca-dz*sa)/d,vz=(dx*sa+dz*ca)/d;const x=u.x+vx*want,z=u.z+vz*want;
      const tl=tileAt(x,z);if(!tl||tl.t==='bldg'||tl.t==='water'||!navOk(u,x,z))continue;const P=pathPts(u,x,z);if(P&&P.length){u.path=P;if(typeof tacN==='function')tacN('cookFlee');break;}}}}

/* ---------- 4) AI 박격포·저격수 물러나기 ---------- */
function rearBack(n){const t=G.time||0;const dp=depotOf(n);
  for(const u of G.units){if(u.nat!==n)continue;const R0=REAR.backR[u.type];if(!R0||u.job||u.post||u.hold||u.cqb||u.rearm||(u._rbT||0)>t)continue;
    const R=u.type==='sniper'&&inside(u)?REAR.backIn:R0;if(!rearKnown(n,u.x,u.z,R))continue;
    const dx=dp.x-u.x,dz=dp.z-u.z,d=Math.hypot(dx,dz);if(d<2)continue;u._rbT=t+8;
    const k=Math.min(REAR.backD,d)/d;const x=u.x+dx*k,z=u.z+dz*k;const P=pathPts(u,x,z);if(P&&P.length){u.path=P;u.tgt=null;u.tgtTile=null;u.dest=[x,z];if(typeof tacN==='function')tacN('rearBack');}}}
regWrap('aiThink',250,'micro:06z2-rear',function(_ai,n){const r=_ai(n);try{if(G&&!G.over&&aiRun(n))rearBack(n);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return r;});
regHook('rtTick',100,'tick:06z2-rear',function(dt){if(!G||!G.units||G.over)return;try{rearCookFlee();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
