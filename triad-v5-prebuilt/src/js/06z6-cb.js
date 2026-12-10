/* ===================== CB: 대포병 탐지·사격, 포격 전과 기록 =====================
   점검(2026-11-30)에서 본 것:
   - 포 소리(06y2 hearPut)로 대강의 자리는 기억했지만 곡사 화기가 그 기억을 쏘지 않았다. 뒤에 숨은 자주포·박격포는 판 내내 안전했고
     박격포 차량의 '쏘고 옮기기'(09e)는 쓸 일이 없었다(판당 0.1번).
   - 지원 포격·폭격·불탄 차 유폭으로 죽은 부대는 쏜 쪽(by)이 없어 전과에 들어가지 않았다(손실의 8% '원인 모름').
   실제: 대포병 레이더(AN/TPQ-50·아서급)는 날아오는 포탄 궤적으로 몇 초 안에 포 위치를 수십 m 오차로 잡고, 곧바로 반격 사격(대포병 사격)을 한다.
   그래서 포병은 쏘고 바로 자리를 옮긴다(shoot and scoot).
   여기서 바꾸는 것:
   1) 지도 위 곡사 화기(박격포·박격포 차량·자주포·다연장)가 쏜 포탄이 어느 세력 부대 6칸 안에 떨어지면, 그 세력은 4초 뒤 쏜 자리를
      오차 약 0.6~1.5칸으로 안다(기억 'cbr', 지도에 적으로 표시).
   2) 그 세력의 멈춰 있는 곡사 화기(할 일 없음, 사거리 안)가 그 자리에 두 발을 쏜다. 아군이 1.6칸 안이면 쏘지 않는다. 사람 부대도 직접 명령이 없으면 스스로 한다.
   3) AI 박격포반·자주포는 1분 안에 세 번 넘게 쏘면 1.5~2.5칸 자리를 옮긴다(박격포 차량은 09e가 이미 한다).
   4) 쏜 부대가 없는 포격·폭격·유폭으로 죽은 부대도 그 포격을 부른 세력의 전과로 센다(G.nats[n].kills, supKills[종류]). */
const CB={near:6,delay:4,err:[.6,1.5],rounds:2,gap:1.2,own:1.6,scootN:3,scootT:60,scootD:[1.5,2.5],types:{mortar:1,mortv:1,spg:1,mlrs:1}};
function cbHostile(a,b){return a!==b&&(typeof hostile!=='function'||hostile(a,b));}
/* 1) 탐지 */
{const _sl=shellLaunch;shellLaunch=function(o){const s=_sl(o);try{if(s&&o.src!=null&&CB.types[o.type]){const a=G.units.find(u=>u.id===o.src);if(a)cbSeen(a,s);}}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return s;};}
function cbSeen(a,s){const t=G.time||0;G._cbq=G._cbq||[];
  for(const n of G.order){if(!G.nats[n]||!G.nats[n].alive||!cbHostile(a.nat,n))continue;
    if(!G.units.some(u=>u.nat===n&&!UT[u.type].fly&&Math.hypot(u.x-s.x1,u.z-s.z1)<CB.near))continue;
    if(G._cbq.some(q=>q.n===n&&q.id===a.id&&t-q.t0<6))continue;
    const er=CB.err[0]+Math.random()*(CB.err[1]-CB.err[0]),ang=Math.random()*6.283;
    G._cbq.push({n,id:a.id,x:Math.min(N-.1,Math.max(.1,s.x0+Math.cos(ang)*er)),z:Math.min(N-.1,Math.max(.1,s.z0+Math.sin(ang)*er)),t:t+CB.delay,t0:t});}}
function cbTick(){const t=G.time||0;if(!G._cbq||!G._cbq.length)return;const keep=[];
  for(const q of G._cbq){if(q.t>t){keep.push(q);continue;}const e=G.units.find(u=>u.id===q.id);if(!e)continue;
    if(typeof memPut==='function')memPut(q.n,e,q.x,q.z,'cbr');
    G.nats[q.n].cbN=(G.nats[q.n].cbN||0)+1;cbFire(q.n,q,e);}
  G._cbq=keep;}
/* 2) 반격 사격 */
function cbFire(n,q,e){if(G.units.some(u=>u.nat===n&&!UT[u.type].fly&&Math.hypot(u.x-q.x,u.z-q.z)<CB.own))return;
  let best=null,bd=1e9;for(const a of G.units){if(a.nat!==n||!CB.types[a.type])continue;const t=UT[a.type];if(a.path&&a.path.length||a.tgt||a.cd>0||a.job||a.rearm||a.towBy!=null)continue;
    if(a.am!=null&&a.am<CB.rounds)continue;const d=Math.hypot(a.x-q.x,a.z-q.z);if(d<t.rng[0]||d>t.rng[1])continue;if(d<bd){bd=d;best=a;}}
  if(!best)return;const d={x:q.x,z:q.z,r:Math.floor(q.z),c:Math.floor(q.x),id:e.id,nat:e.nat,type:e.type};
  for(let i=0;i<CB.rounds;i++)shellShoot(best,d);
  if(best.am!=null)best.am=Math.max(0,best.am-CB.rounds);best.cd=(COOL[best.type]||4.6)*CB.gap;
  G.nats[n].cbFire=(G.nats[n].cbFire||0)+1;if(typeof tacN==='function')tacN('cbFire');
  if(!aiRun(n)||!G.fog||n===G.viewer)L(`${natName(n)} 대포병 사격: ${UT[best.type].n}이 적 ${UT[e.type].n} 추정 위치를 침`);}
/* 3) 쏘고 옮기기(AI 박격포반·자주포) */
{const _ss=shellShoot;shellShoot=function(a,d){const r=_ss(a,d);try{if(a.type==='mortar'||a.type==='spg'){const t=G.time||0;a._cbS=(a._cbS||[]).filter(x=>t-x<CB.scootT);a._cbS.push(t);}}catch(e){}return r;};}
function cbScoot(n){const t=G.time||0;
  for(const a of G.units){if(a.nat!==n||(a.type!=='mortar'&&a.type!=='spg')||!a._cbS||a._cbS.length<CB.scootN||a.path&&a.path.length||a.post||a.hold||a.job)continue;
    if(t-a._cbS[a._cbS.length-1]>4)continue;
    for(let k=0;k<6;k++){const ang=Math.random()*6.283,L=CB.scootD[0]+Math.random()*(CB.scootD[1]-CB.scootD[0]);const x=a.x+Math.cos(ang)*L,z=a.z+Math.sin(ang)*L;
      const tl=tileAt(x,z);if(!tl||tl.t==='bldg'||tl.t==='water'||!navOk(a,x,z))continue;if(typeof hotAt==='function'&&hotAt(n,x,z,3))continue;
      const P=pathPts(a,x,z);if(P&&P.length){a.path=P;a.tgt=null;a._cbS=[];if(typeof tacN==='function')tacN('scoot');break;}}}}
regWrap('aiThink',280,'micro:06z6-cb',function(_ai,n){const r=_ai(n);try{if(G&&!G.over&&aiRun(n))cbScoot(n);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return r;});
regHook('rtTick',102,'tick:06z6-cb',function(dt){if(!G||!G.units||G.over)return;try{cbTick();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});

/* ---------- 4) 쏜 부대 없는 포격·폭격·유폭의 전과 ---------- */
let CB_SRC=null;   // 지금 터지는 포탄·폭탄을 부른 세력과 종류
{const _sb=shellBoom;shellBoom=function(s,x,z,h,r,c){const keep=CB_SRC;CB_SRC=s&&s.src==null&&s.n!=null?{n:s.n,k:s.rk?'missile':s.off?'arty':s.type||'arty'}:null;try{return _sb.apply(this,arguments);}finally{CB_SRC=keep;}};}
{const _bh=bombHit;bombHit=function(b){const keep=CB_SRC;CB_SRC=b&&b.n!=null?{n:b.n,k:'air'}:null;try{return _bh.apply(this,arguments);}finally{CB_SRC=keep;}};}
// 유폭: 불탄 차를 부순 세력을 기억해 둔다
{const _cc=casCook;casCook=function(u,p){const L0=(G.cook||[]).length;_cc(u,p);if(G.cook&&G.cook.length>L0){const c=G.cook[G.cook.length-1];c.by=u._cbBy??null;}};}
{const _hm=harm;harm=function(u,amt,by,o){if(u&&by&&by.nat!==u.nat)u._cbBy=by.nat;else if(u&&!by&&CB_SRC&&CB_SRC.n!==u.nat)u._cbBy=CB_SRC.n;
   if(u&&!by&&(CB_SRC||o&&o.kind==='blast'))u._cbL={n:CB_SRC?CB_SRC.n:u._cbCk??null,k:CB_SRC?CB_SRC.k:'cook',t:G.time||0};return _hm(u,amt,by,o);};}
cookTick=function(){if(!G.cook||!G.cook.length)return;const keep=[];
  for(const c of G.cook){if(c.t>G.time){keep.push(c);continue;}FXH.cook(c.x,c.z,c.big);
    for(const u of G.units.slice()){if(UT[u.type].fly)continue;const d=Math.hypot(u.x-c.x,u.z-c.z);if(d<(c.big?.9:.6)){u._cbCk=c.by;harm(u,(c.big?5:3)*(1-d),null,{kind:'blast',x:c.x,z:c.z,rad:.6});if(G.units.includes(u))u._cbCk=undefined;}}}
  G.cook=keep;};
{const _k=kill;kill=function(u,by){if(!by&&u&&u._cbL&&(G.time||0)-u._cbL.t<1&&u._cbL.n!=null&&u._cbL.n!==u.nat&&G.nats[u._cbL.n]&&G.units.includes(u)){
     const N2=G.nats[u._cbL.n];N2.kills++;N2.supKills=N2.supKills||{};N2.supKills[u._cbL.k]=(N2.supKills[u._cbL.k]||0)+1;u._killK=u._cbL;}
   return _k(u,by);};}
