/* ===================== 연료와 유조차 (2026-12-17) =====================
   제원 표는 05j2-fuel.js, 화면은 07zv6-fuel.js.
   - 차량은 연료 u.fu(리터)를 가진다. 달린 거리(1칸 12m)와 시동 시간(공회전)만큼 줄어든다.
     실제 연료 소모로는 16분짜리 전투에서 탱크의 몇 %도 안 쓰므로, 수리 시간처럼 작전 시간을 압축한다(FUEL.tempo배).
     같은 배수를 모든 차량에 쓰니 차종 사이의 비율(전차는 리터로 험비의 열 배 넘게 먹지만 탱크도 크다)은 실제 그대로다.
   - 연료가 바닥나면 움직이지 못한다(포탑과 무전은 축전지로 돈다: 쏘기는 한다). 끌려가는 것은 된다.
   - 급유: 보급소(유류 보급점) 곁에 멈추면 빨리 찬다. 유조차는 노즐 둘로 멈춰 선 차량 두 대에 동시에 넣는다.
   - 유조차: 연료가 반 아래인 아군 차량을 찾아 그 차의 뒤(보급소 쪽) 1.1칸에 가서 넣는다(교범의 전술 급유: 전선 뒤에서 만난다).
     보급 트럭과 같은 위험 판단(06g-logi logiDanger)으로 적이 가까우면 가지 않고 물러난다. 짐 탱크가 10% 아래면 보급소에 가서 채운다.
   - AI 차량: 연료가 25% 아래면, 갈 수 있는 유조차가 있으면 그 자리에 서서(쏘기는 계속) 기다리고, 없거나 위험하면 보급소로 물러난다.
     90%까지 차면 다시 싸우러 간다. AI는 연료가 모자란 차량이 생기면 유조차를 산다.
   - 사람 세력 차량은 마음대로 움직이지 않는다. 유조차가 알아서 찾아오고, 25%·바닥일 때 알려 준다. [연료 요청]으로 부를 수 있다. */
const FUEL={tempo:120,km:.012,low:.25,need:.5,full:.9,noz:2,rate:45,depot:90,cargo:9460,serveR:1.6,wait:25,pick:2,R:12};
const fuSpec=u=>FUELT[u.type]||FUEL_DEF;
const fuCap=u=>UT[u.type]&&UT[u.type].cls==='veh'&&!UT[u.type].fly?fuSpec(u)[0]:0;
function fuOf(u){const C=fuCap(u);if(!C)return null;if(u.fu==null)u.fu=C;return u.fu;}
const fuFrac=u=>{const C=fuCap(u);return C?fuOf(u)/C:1;};
const fuIdle=u=>!(u.path&&u.path.length);
function fuMsg(u,m){if(G.viewer===u.nat&&!isAI(u.nat)&&typeof toast==='function')toast(`${UT[u.type].n} ${m}`);if(typeof lgLog==='function')lgLog(u,m);}

/* ---------- 매 틱 ---------- */
function fuelTick(dt){const t=G.time||0;
  for(const u of G.units){const C=fuCap(u);if(!C)continue;fuOf(u);
    // 소모: 움직인 거리 + 시동 시간. 끌려가거나 순간 이동(2칸 넘게)은 세지 않는다
    const dx=u._fpx==null?0:u.x-u._fpx,dz=u._fpz==null?0:u.z-u._fpz;u._fpx=u.x;u._fpz=u.z;let d=Math.hypot(dx,dz);if(d>2||u.towBy!=null)d=0;
    if(u.fu>0){const S=fuSpec(u),f0=u.fu/C;u.fu=Math.max(0,u.fu-(d*FUEL.km*S[1]+dt/3600*S[2])*FUEL.tempo);const f1=u.fu/C;
      if(f0>=FUEL.low&&f1<FUEL.low)fuMsg(u,'연료 부족(25%): 유조차를 보내거나 보급소로 보내세요');
      if(u.fu<=0)fuMsg(u,'연료 바닥: 움직이지 못함');}
    // 보급소(유류 보급점) 곁에 멈추면 넣는다
    if(u.fu<C&&fuIdle(u)&&typeof atDepot==='function'&&atDepot(u))u.fu=Math.min(C,u.fu+FUEL.depot*dt);
    if(u.type==='fuel')fuelTruckTick(u,dt,t);}
  for(const n of G.order)if(aiRun(n)&&G.nats[n].alive)fuelAI(n,t);}

/* ---------- 유조차 ---------- */
function fuelTruckTick(u,dt,t){if(u.fcar==null)u.fcar=FUEL.cargo;u._srv=null;
  if(typeof atDepot==='function'&&atDepot(u))u.fcar=Math.min(FUEL.cargo,u.fcar+FUEL.depot*2*dt);
  // 자기 탱크는 짐 탱크에서 채운다
  const C=fuCap(u);if(u.fu<C*.6&&u.fcar>C){const m=Math.min(C-u.fu,FUEL.rate*dt);u.fu+=m;u.fcar-=m;}
  // 멈춰 있으면 곁의 멈춘 아군 차량 둘에게 넣는다(노즐 둘)
  if(fuIdle(u)&&u.fcar>1){const near=[];for(const o of G.units){if(o===u||o.nat!==u.nat)continue;const Co=fuCap(o);if(!Co||fuOf(o)>Co-1||!fuIdle(o))continue;
      if(Math.hypot(o.x-u.x,o.z-u.z)<FUEL.serveR)near.push(o);}
    if(near.length){near.sort((a,b)=>fuFrac(a)-fuFrac(b));near.length=Math.min(near.length,FUEL.noz);u._srv=near.map(o=>o.id);
      for(const o of near){const m=Math.min(fuCap(o)-o.fu,FUEL.rate*dt,u.fcar);o.fu+=m;u.fcar-=m;if(o.fu>=fuCap(o)-1&&o._fuMsg!==t){o._fuMsg=t;if(typeof lgLog==='function')lgLog(o,'급유 완료');}}}}
  if(u.hold||!fuIdle(u))return fuelFlee(u,t);
  if(u.lj&&u.lj.k==='fuel'){const e=uById(u.lj.id);if(!e||!G.units.includes(e)||fuFrac(e)>.97||u.fcar<1){u.lj=null;}
    else{const dd=Math.hypot(e.x-u.x,e.z-u.z);if(dd>FUEL.serveR*.85){if((u._rp2||0)<t){u._rp2=t+3;
          // 먼저 만남 지점으로, 거기 닿았는데도 멀면(만남 지점이 다른 차에 막힘 등) 받을 차 곁으로 바로 간다
          const m=u._mtI===e.id?[e.x,e.z]:fuelMeet(u,e);u._mtI=e.id;u.path=pathPts(u,m[0],m[1]);if(!u.path.length)u.path=pathPts(u,e.x,e.z);
          if(!u.path.length&&dd>FUEL.serveR){(u.nog=u.nog||{})[e.id]=t+40;u.lj=null;}}return fuelFlee(u,t);}
      return;}}
  if(u.lj&&u.lj.k==='home'){if(atDepot(u)&&u.fcar<FUEL.cargo-1)return;u.lj=null;}
  if(u._srv)return;
  if(u.fcar<FUEL.cargo*.1){if(!atDepot(u))fuelHome(u);return;}
  if((u._auT||0)>t)return;u._auT=t+FUEL.pick;
  const best=fuelPick(u,selfRun(u)?99:FUEL.R);if(best)fuelSend(u,best);}
function fuelPick(u,R){const t=G.time||0;let best=null,bs=0;
  for(const o of G.units){if(o.nat!==u.nat||o===u||!fuCap(o))continue;const f=fuFrac(o);if(f>FUEL.need)continue;if(atDepot(o))continue;
    if(o.refuel===2&&!fuIdle(o))continue;                 // 보급소로 가는 차는 거기서 넣는다
    if(u.nog&&(u.nog[o.id]||0)>t)continue;if(G.units.some(s=>s!==u&&s.type==='fuel'&&s.nat===u.nat&&s.lj&&s.lj.id===o.id))continue;
    const d=Math.hypot(o.x-u.x,o.z-u.z);if(d>R)continue;
    const s=(fuCap(o)-o.fu)/(1+d*.25)*(f<.1?2:1)*(fuIdle(o)?1:.5);if(s>bs){bs=s;best=o;}}
  return best;}
/* 받을 차량 뒤(보급소 쪽) 1.1칸: 보급 트럭과 같은 만남 지점 */
function fuelMeet(u,e){return typeof logiMeet==='function'?logiMeet(u,e):[e.x,e.z];}
function fuelSend(u,e){const t=G.time||0;
  if(typeof logiDanger==='function'&&logiDanger(u.nat,e.x,e.z)){(u.nog=u.nog||{})[e.id]=t+20;return false;}
  const m=fuelMeet(u,e);u.lj={k:'fuel',id:e.id};u._mtI=null;u.path=pathPts(u,m[0],m[1]);u._rp2=t+3;u.hold=false;return true;}
function fuelHome(u){const d=depotOf(u.nat);u.lj={k:'home'};u.path=pathPts(u,d.x,d.z);}
/* 가는 길이나 받을 차 둘레가 위험하면 물러난다(보급 트럭과 같은 판단) */
function fuelFlee(u,t){if(!selfRun(u)||typeof logiDanger!=='function')return;if(typeof atDepot==='function'&&atDepot(u))return;if(u.lj&&u.lj.k==='home')return;
  if((u._lgT||0)>t)return;u._lgT=t+.5;
  let bad=logiDanger(u.nat,u.x,u.z);if(!bad&&u.lj&&u.lj.k==='fuel'){const e=uById(u.lj.id);if(e&&logiDanger(u.nat,e.x,e.z))bad=true;}
  if(bad){if(u.lj&&u.lj.id!=null)(u.nog=u.nog||{})[u.lj.id]=t+20;fuelHome(u);}}

/* ---------- AI 차량: 기다리거나 보급소로 ---------- */
function fuelAI(n,t){const S=G.fuAI||(G.fuAI={});if((S[n]||0)>t)return;S[n]=t+1;
  const tanks=G.units.filter(s=>s.nat===n&&s.type==='fuel'&&(s.fcar??FUEL.cargo)>300);
  for(const u of G.units){if(u.nat!==n||!fuCap(u)||UT[u.type].logi||u.towBy!=null)continue;const f=fuFrac(u);
    if(u.refuel){
      if(f>=FUEL.full||(u.refuel===2&&atDepot(u)&&f>=FUEL.full-.05)){u.refuel=0;u._rfT=null;continue;}
      const come=tanks.find(s=>s.lj&&s.lj.k==='fuel'&&s.lj.id===u.id);
      if(u.refuel===1){if(u.path&&u.path.length&&u.fu>0)u.path=[];
        if(come)u._rfT=t;else if(t-(u._rfT??t)>FUEL.wait||(typeof logiDanger==='function'&&logiDanger(n,u.x,u.z))){u.refuel=2;u._rfT=null;}}
      if(u.refuel===2){const near=tanks.find(s=>Math.hypot(s.x-u.x,s.z-u.z)<2.2);if(near){u.path=[];u.refuel=1;u._rfT=t;continue;}
        if(fuIdle(u)&&!atDepot(u)&&u.fu>0){const d=depotOf(n);u.path=pathPts(u,d.x,d.z);}}
      continue;}
    if(f>=FUEL.low||u.brk||(u.vd&&u.vd.mob))continue;
    const safe=!(typeof logiDanger==='function'&&logiDanger(n,u.x,u.z));
    if(safe&&tanks.some(s=>Math.hypot(s.x-u.x,s.z-u.z)<30)){u.refuel=1;u._rfT=t;if(u.fu>0)u.path=[];}
    else{u.refuel=2;if(u.fu>0){const d=depotOf(n);u.path=pathPts(u,d.x,d.z);}}}}
/* AI가 유조차 사기: 연료가 반 아래인 차량이 둘 넘거나 바닥난 차가 있으면 하나(차량이 많으면 둘) */
function fuelBuy(n){const N2=G.nats[n];if(!N2||N2.cp<UT.fuel.cost)return;const mine=G.units.filter(u=>u.nat===n);
  const veh=mine.filter(u=>fuCap(u)&&u.type!=='fuel');if(veh.length<2)return;
  const low=veh.filter(u=>fuFrac(u)<.45).length,dry=veh.some(u=>fuFrac(u)<.1);const have=mine.filter(u=>u.type==='fuel').length;
  if(have>=(veh.length>=10?2:1)||!(low>=2||dry))return;
  const d=depotOf(n);const sp=deploySpots(n,'fuel');if(!sp.length)return;
  sp.sort((a,b)=>Math.hypot(kc(a)+.5-d.x,kr(a)+.5-d.z)-Math.hypot(kc(b)+.5-d.x,kr(b)+.5-d.z));buy(n,'fuel',kr(sp[0]),kc(sp[0]));}

/* ---------- 엔진에 끼우기 ---------- */
regHook('rtTick',26,'tick:06zz3-fuel',function(dt){if(!G||!G.units||G.over||FUEL.off)return;try{fuelTick(dt);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
// 연료가 바닥나면 움직이지 못한다(끌려가는 것은 towTick이 따로 옮긴다)
regWrap('rtMove',26,'fuel-dry',function(next,u,dt){if(!FUEL.off&&u.fu!=null&&u.fu<=0&&u.towBy==null&&fuCap(u)){u.path=[];return;}return next(u,dt);});
// 연료를 기다리거나 보급소로 가는 AI 차량은 일반 AI가 움직이지 않게 가린다. 유조차 사기는 일반 AI가 지휘점수를 쓰기 전에
regWrap('aiThink',101,'fuel:06zz3',function(next,n){if(FUEL.off)return next(n);if(!G.over)fuelBuy(n);
  const hid=G.units.filter(u=>u.nat===n&&!u.job&&u.refuel);for(const u of hid)u.job=LJ_HIDE;
  try{return next(n);}finally{for(const u of hid)if(u.job===LJ_HIDE)u.job=null;}});
/* 사람이 직접 이동 명령을 내리면 유조차는 맡은 급유를 내려놓고, 차량은 급유 대기를 푼다 */
{const man=f=>function(u){if(u&&u.type==='fuel'){u.lj=null;}if(u&&u.refuel)u.refuel=0;return f.apply(null,arguments);};
 orderMoveTo=man(orderMoveTo);orderStop=man(orderStop);}
/* 플레이어 [연료 요청]: 가장 가까운, 짐이 있는 유조차를 부른다 */
function fuelRequest(u){let best=null,bd=1e9;for(const s of G.units){if(s.type!=='fuel'||s.nat!==u.nat||(s.fcar??FUEL.cargo)<50)continue;const d=Math.hypot(s.x-u.x,s.z-u.z);if(d<bd){bd=d;best=s;}}
  if(!best)return '유조차가 없습니다. 증원 → 지원에서 유조차를 부르세요';if(!fuelSend(best,u))return '그 차량 둘레가 위험해서 유조차가 갈 수 없습니다';return best;}
/* 다른 모듈의 군수 차량 목록에 유조차를 넣는다(호위·후방 동선·대포병 대상·성적표) */
for(const o of [typeof ESC_SUP==='object'?ESC_SUP:null,typeof LANE==='object'?LANE.types:null,typeof FRA==='object'?FRA.supTypes:null,typeof AAR==='object'?AAR.logi:null])if(o)o.fuel=1;
