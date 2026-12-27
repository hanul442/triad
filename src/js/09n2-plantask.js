/* ===================== 2D 계획 화면 2부: 과제·신호·단계 (2026-12-27, 2단계 5) =====================
   계획 화면(09n-plan2d)에서 소대마다 과제 동사를 준다. 과제는 기존 명령으로 나간다(issueOrder → radioSend):
     점령   그 자리(거점)를 공격 임무로(06d 'mis' attack: 점령하면 방어로 바뀐다)
     소탕   건물이면 건물 소탕(05k 'clear'), 아니면 공격 임무
     고착   누른 곳(적)을 사거리 끝에서 지원 사격 임무로 묶어 둔다(소대에서 표적 쪽으로, 사거리 -0.5칸 자리)
     화력 지원  누른 자리로 가서 지원 사격 임무
     차장   누른 자리에서 정찰 임무(엄폐를 타고 보고, 적이 오면 알림)
   G.plan[n](planOf)에 과제 목록(tasks)·통제선(ctl, 1부)·단계(phase 0 정찰 → 1 고립 → 2 돌파 → 3 재편성)를 둔다.
     과제는 만든 때의 단계를 갖고, 그 단계가 되어야 시작한다(앞 단계 과제는 바로).
   행동 개시 신호: 과제에 'A'·'B' 신호를 걸면 명령을 02c-order의 syncAt(=먼 미래)로 적어만 두고, 신호를 보내면(계획 화면 버튼·F8 A·F9 B)
     그 신호의 명령들 syncAt을 지금으로 바꿔 02c-order 'order-sync'가 다음 틱에 함께 보낸다.
   한 소대에 과제를 여럿 주면 차례로 한다. 과제가 끝나거나 막히면 소대가 계획 층에 '다음 과제 요청'을 올리고(P.req, 무전 기록),
     다음 과제가 있으면 그걸 시작한다. 끝: 목표 2.5칸 안에서 멈춘 채 5초(점령은 거점이 우리 것이어야). 막힘: 40초 동안 1칸도 못 가까워짐, 또는 소대 절반 넘게 잃음.
   쓰지 않으면 아무것도 바뀌지 않는다. */
const PTK={near:2.5,settle:5,stuck:40,lost:.5,tick:1,far:1e9,
  verbs:[['seize','점령'],['clear','소탕'],['fix','고착'],['sbf','화력 지원'],['screen','차장']],
  phases:['정찰','고립','돌파','재편성'],sigs:['A','B']};
const ptkName=k=>(PTK.verbs.find(v=>v[0]===k)||[k,k])[1];
function ptkPlan(n){const P=p2dPlan(n);P.tasks=P.tasks||[];P.req=P.req||[];if(P.phase==null)P.phase=0;return P;}
function ptkUnits(n,T){return G.units.filter(u=>u.nat===n&&T.us.includes(u.id)&&!u.inV);}
/* 과제 → 명령(k, a) */
function ptkCmd(n,T,us){const t0=UT[us[0].type];const x=T.x,z=T.z;const r=Math.floor(z),c=Math.floor(x);
  if(T.v==='seize')return ['mis',['attack',x,z]];
  if(T.v==='clear')return inb(r,c)&&G.map[r][c].t==='bldg'?['clear',[r,c]]:['mis',['attack',x,z]];
  if(T.v==='fix'){const R=Math.max(1.5,Math.min(...us.map(u=>UT[u.type].rng[1]||3))-.5);const C=p2dCtr(us);const d=Math.hypot(C[0]-x,C[1]-z)||1;
    const k=Math.max(0,(d-R)/d);return ['mis',['support',C[0]+(x-C[0])*k,C[1]+(z-C[1])*k]];}
  if(T.v==='sbf')return ['mis',['support',x,z]];
  return ['mis',['recon',x,z]];}
/* 과제 시작: 신호가 걸렸으면 적어만 둔다 */
function ptkStart(n,T){const us=ptkUnits(n,T);if(!us.length){T.st='blocked';return;}const [k,a]=ptkCmd(n,T,us);
  const P=ptkPlan(n);const fired=T.sig&&P.sigT&&P.sigT[T.sig]!=null&&P.sigT[T.sig]>=T.t0;
  const o=mkOrder(n,us,k,a,{syncAt:T.sig&&!fired?PTK.far:null});o.sig=T.sig||null;o.task=T.id;
  G._ptkIn=1;try{issueOrder(o);}finally{G._ptkIn=0;}T.ord=o.id;T.sent=!(T.sig&&!fired);T.st=T.sig&&!fired?'wait':'go';T.go=T.st==='go'?G.time||0:null;T.best=1e9;T.bestT=G.time||0;T.n0=us.length;T.calm=null;
  for(const u of us)u._ptk=T.id;}
/* 과제 주기 */
function ptkAdd(n,pq,us,v,x,z,opt){opt=opt||{};const P=ptkPlan(n);if(!us.length)return null;
  const T={id:(P.taskI=(P.taskI||0)+1),pq,us:us.map(u=>u.id),v,x:+x.toFixed(2),z:+z.toFixed(2),sig:opt.sig||null,ph:opt.ph??P.phase,st:'queued',t0:G.time||0};
  if(!opt.after)for(const q of P.tasks)if(q.pq===pq&&(q.st==='queued'||q.st==='wait'||q.st==='go')){q.st='dropped';ptkUnplan(n,q);}
  P.tasks.push(T);ptkNext(n,pq);P.ctlV=(P.ctlV||0)+1;return T;}
function ptkUnplan(n,T){if(T.ord==null)return;const o=ordById(T.ord);if(o&&o.status==='planned')o.status='done';}
/* 이 소대의 다음 과제(지금 하는 것이 없고, 단계가 되었으면) */
function ptkNext(n,pq){const P=ptkPlan(n);if(P.tasks.some(q=>q.pq===pq&&(q.st==='go'||q.st==='wait')))return null;
  const T=P.tasks.find(q=>q.pq===pq&&q.st==='queued'&&q.ph<=P.phase);if(T)ptkStart(n,T);return T||null;}
/* 단계 바꾸기 */
function ptkPhase(n,ph){const P=ptkPlan(n);P.phase=Math.max(0,Math.min(PTK.phases.length-1,ph));const pqs=new Set(P.tasks.map(q=>q.pq));for(const pq of pqs)ptkNext(n,pq);
  if(n===G.viewer)L(`작전 단계: ${PTK.phases[P.phase]}`);P.ctlV=(P.ctlV||0)+1;return P.phase;}
/* 행동 개시 신호 */
function ptkSignal(n,s){const P=ptkPlan(n);const t=G.time||0;P.sigT=P.sigT||{};P.sigT[s]=t;let k=0;
  for(const T of P.tasks){if(T.sig!==s||T.st!=='wait')continue;const o=ordById(T.ord);if(o&&o.status==='planned'){o.syncAt=t;k++;}T.st='go';T.go=t;T.bestT=t;}
  if(n===G.viewer){L(k?`${s} 신호 — ${k}개 과제 행동 개시`:`${s} 신호 — 기다리는 과제 없음`);if(typeof sfx==='function')sfx('radio',.5);}
  P.ctlV=(P.ctlV||0)+1;return k;}
/* 다음 과제 요청: 계획 층(P.req)에 올리고, 다음 과제가 있으면 시작 */
function ptkReq(n,T,why){const P=ptkPlan(n);T.st=why;T.end=G.time||0;const us=ptkUnits(n,T);for(const u of us)if(u._ptk===T.id)u._ptk=null;
  P.req.push({t:G.time||0,pq:T.pq,task:T.id,why});if(P.req.length>20)P.req.shift();
  const nm=typeof p2dGroupName==='function'?p2dGroupName(n,T.pq):'소대';
  if(n===G.viewer)L(`${nm}: ${ptkName(T.v)} ${why==='done'?'완료':'막힘'} — 다음 과제 요청`);
  const nx=ptkNext(n,T.pq);if(nx&&n===G.viewer)L(`${nm}: 다음 과제 ${ptkName(nx.v)}${nx.st==='wait'?` (${nx.sig} 신호 대기)`:''}`);P.ctlV=(P.ctlV||0)+1;}
regHook('rtTick',991,'plan2d-task',function(){if(!G||G.over||!G.plan)return;const t=G.time||0;if((G._ptkT||0)>t)return;G._ptkT=t+PTK.tick;
  for(const n in G.plan){const P=G.plan[n];if(!P||!P.tasks||!P.tasks.length)continue;const nn=+n;
    for(const T of P.tasks){if(T.st!=='go')continue;if(t<T.go)continue;const us=ptkUnits(nn,T);
      if(!us.length||us.length<T.n0*(1-PTK.lost)){ptkReq(nn,T,'blocked');continue;}
      if(typeof radioPend==='function'&&us.some(u=>radioPend(u)))continue;
      const o=ordById(T.ord);if(o&&o.status==='planned')continue;
      if(!us.some(u=>u._ptk===T.id)){T.st='dropped';continue;}   // 다른 명령을 받아 과제에서 빠짐
      const C=p2dCtr(us);const goal=T.v==='fix'&&o&&o.pos?o.pos:[T.x,T.z];const d=Math.hypot(C[0]-goal[0],C[1]-goal[1]);
      if(d<T.best-1){T.best=d;T.bestT=t;}
      const still=!us.some(u=>u.path&&u.path.length||u.cqb);
      let ok=d<=PTK.near&&still;
      if(ok&&T.v==='seize'){const ob=(G.objs||[]).find(q=>Math.hypot(q.c+.5-T.x,q.r+.5-T.z)<1.6);if(ob&&G.map[ob.r][ob.c].owner!==nn)ok=false;}
      if(ok){if(T.calm==null)T.calm=t;if(t-T.calm>=PTK.settle)ptkReq(nn,T,'done');continue;}T.calm=null;
      if(t-T.bestT>=PTK.stuck)ptkReq(nn,T,'blocked');}}});
/* 과제 밖 명령을 받은 부대는 과제에서 빠진다. 신호로 나가는 예약 명령(02c 'order-sync')은 과제 것 */
regWrap('radioSend',400,'plan2d-task',function(next,n,us,k,a){if(G&&G.plan&&!G._ptkIn&&us&&us.length){const P=G.plan[n];
    const T=P&&P.tasks&&P.tasks.find(q=>q.st==='go'&&!q.sent&&us.some(u=>u&&u._ptk===q.id));
    if(T)T.sent=true;else for(const u of us)if(u&&u._ptk!=null)u._ptk=null;}
  return next(n,us,k,a);});
/* 사람 세력만 F8/F9 */
if(typeof window!=='undefined')window.addEventListener('keydown',e=>{if(e.target&&e.target.closest&&e.target.closest('input,select,textarea'))return;
  const s=e.key==='F8'?'A':e.key==='F9'?'B':null;if(!s||!G||G.boot||G.over||G.viewer==null)return;e.preventDefault();ptkSignal(G.viewer,s);if(typeof p2dSync==='function'&&P2D.on){p2dSync();p2dDraw();}},true);

/* ---------- 계획 화면에 붙이기 ---------- */
const ptkTool=k=>PTK.verbs.some(v=>v[0]===k);
const PTKUI={sig:'',after:false};
function ptkGName(n,pq){const x=p2dPqs(n).find(q=>q.p.id===pq);if(x)return p2dPqName(n,x.p);const p=typeof orgPq==='function'?orgPq(n,pq):null;return p?p2dPqName(n,p):'소대';}
function p2dGroupName(n,pq){return ptkGName(n,pq);}
function ptkHint(){return {seize:'누른 곳(거점)을 점령합니다. 점령하면 그 자리를 지킵니다.',clear:'누른 건물을 소탕합니다(건물이 아니면 그 자리 공격).',fix:'누른 곳의 적을 사거리 끝에서 사격으로 묶어 둡니다.',sbf:'누른 자리로 가서 화력 지원(보이는 적 제압).',screen:'누른 자리에서 경계하며 적이 오면 알립니다.'}[P2D.tool]+(PTKUI.sig?` · ${PTKUI.sig} 신호를 기다림`:'');}
function ptkClick(p){const n=G.viewer;const L=p2dPqs(n).filter(x=>P2D.sel.has(x.p.id));if(!L.length){toast('고른 소대가 없습니다');return;}
  const P=ptkPlan(n);for(const x of L)ptkAdd(n,x.p.id,x.us,P2D.tool,p[0],p[1],{sig:PTKUI.sig||null,after:PTKUI.after});
  toast(`${L.length}개 소대에 ${ptkName(P2D.tool)}${PTKUI.sig?` (${PTKUI.sig} 신호 대기)`:''}`);}
const PTK_ST={queued:'대기',wait:'신호 대기',go:'수행 중',done:'완료',blocked:'막힘',dropped:'취소'};
function ptkSide(){const box=$('#p2d-x');if(!box)return;const n=G.viewer;const P=ptkPlan(n);
  const live=P.tasks.filter(T=>T.st!=='dropped').slice(-8);const req=P.req.slice(-4).reverse();
  box.innerHTML=`<h3>작전 단계</h3><div class="p2d-tools" role="group" aria-label="작전 단계" style="flex-direction:row;flex-wrap:wrap">${PTK.phases.map((ph,i)=>`<button class="btn sm" data-ptph="${i}" aria-pressed="${P.phase===i}">${i+1}. ${ph}</button>`).join('')}</div>
  <h3>과제 (지도를 눌러 고른 소대에게)</h3><div class="p2d-tools" role="group" aria-label="과제" style="flex-direction:row;flex-wrap:wrap">${PTK.verbs.map(([k,l])=>`<button class="btn sm" data-p2t="${k}" aria-pressed="${P2D.tool===k}">${l}</button>`).join('')}</div>
  <label>행동 개시 <select id="ptk-sig"><option value="">바로</option>${PTK.sigs.map(s=>`<option value="${s}" ${PTKUI.sig===s?'selected':''}>${s} 신호 기다림</option>`).join('')}</select></label>
  <label><input type="checkbox" id="ptk-after" ${PTKUI.after?'checked':''}>지금 과제 다음에 이어서</label>
  <div style="display:flex;gap:6px">${PTK.sigs.map((s,i)=>`<button class="btn sm" data-ptsig="${s}">${s} 신호 보내기 <small>F${8+i}</small></button>`).join('')}</div>
  ${live.length?`<h3>과제 목록</h3><ol style="margin:0;padding-left:18px">${live.map(T=>`<li>${rcEscP(ptkGName(n,T.pq))} · ${ptkName(T.v)}${T.sig?` · ${T.sig}`:''}${T.ph>P.phase?` · ${PTK.phases[T.ph]} 단계에`:''} <small>${PTK_ST[T.st]||T.st}</small></li>`).join('')}</ol>`:''}
  ${req.length?`<h3>다음 과제 요청</h3><ul style="margin:0;padding-left:18px">${req.map(r=>`<li>${fmtT(r.t)} ${rcEscP(ptkGName(n,r.pq))} <small>${r.why==='done'?'완료':'막힘'}</small></li>`).join('')}</ul>`:''}`;}
function ptkDraw(g,s){const P=G.plan&&G.plan[G.viewer];if(!P||!P.tasks)return;g.font='600 11px system-ui';g.textAlign='center';
  for(const T of P.tasks){if(T.st==='dropped'||T.st==='done')continue;const x=T.x*s,y=T.z*s;const c=T.st==='go'?'#38d9ff':T.st==='blocked'?'#ff6b5a':'#fbbf24';
    g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.arc(x,y,7,0,6.283);g.stroke();g.beginPath();g.moveTo(x-4,y);g.lineTo(x+4,y);g.moveTo(x,y-4);g.lineTo(x,y+4);g.stroke();
    g.fillStyle=c;g.fillText(`${ptkName(T.v)}${T.sig?' '+T.sig:''}`,x,y-11);}}
if(typeof document!=='undefined'){
  document.addEventListener('click',e=>{if(!P2D.on)return;const ph=e.target.closest('[data-ptph]');if(ph){ptkPhase(G.viewer,+ph.dataset.ptph);p2dSync();p2dDraw();return;}
    const sg=e.target.closest('[data-ptsig]');if(sg){ptkSignal(G.viewer,sg.dataset.ptsig);p2dSync();p2dDraw();return;}});
  document.addEventListener('change',e=>{if(!P2D.on)return;if(e.target.id==='ptk-sig'){PTKUI.sig=e.target.value;p2dSync();}else if(e.target.id==='ptk-after')PTKUI.after=e.target.checked;});}
/* 전장 이름표: 과제 자리 */
regHook('occLabels',8877,'plan2d-task',function(want){if(!G||typeof V3==='undefined'||V3.press)return;const n=G.viewer;const P=n!=null&&G.plan&&G.plan[n];if(!P||!P.tasks)return;
  for(const T of P.tasks){if(T.st!=='go'&&T.st!=='wait'&&T.st!=='queued')continue;const y=(typeof v3TopAt==='function'?v3TopAt(T.x,T.z):0)+.7;
    want.set('ptk_'+T.id,{html:`<span>${rcEscP(ptkGName(n,T.pq))} ${ptkName(T.v)}${T.st==='wait'?` · ${T.sig} 신호 대기`:''}</span>`,cls:'v3c v3aw',col:T.st==='go'?'#38d9ff':'#fbbf24',p:[T.x,y,T.z]});}});
