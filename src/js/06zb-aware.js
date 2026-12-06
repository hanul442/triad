/* ===================== 적 인지 3단계(06zb-aware): 탐지 → 식별 → 추적 =====================
   계획 v2 묶음 F (마스터 할 일 D-7, OODA 정보 파이프라인). 시야(04b·06y2)·세력 기억(05k-combat)·드론 관측(06za-cuas) 위에 훅으로 얹는다.
   예전에는 시야에 들어오는 순간 무슨 부대인지 다 보였다. 이제 세력마다 적 하나하나를 단계로 안다.
   1단계 탐지: 소리(엔진·궤도·총포)·총구 섬광으로 '무언가 있다'만 안다. 대강의 자리, 소리로 차량인지 화기인지 정도.
   2단계 미상 접촉: 눈에 보인다. 보병인지 차량인지, 몇인지는 알지만 무슨 장비인지는 모른다("미상 차량 1대").
   3단계 식별: 무슨 장비인지 안다("적 T-90 전차 확인"). 가까이, 또는 광학 장비로, 또는 오래 지켜보면 식별한다.
     - 관측자마다 식별 배율이 다르다(시야 거리 × 배율). 맨눈·쌍안경 분대 0.5, 전차 조준경 0.65, 대전차미사일 조준기 0.75,
       저격조 망원 조준경 0.8, 정찰드론 카메라 0.9 (실제 장비의 탐지·인식·식별 거리 비율을 놀이 거리에 맞춰 줄임).
     - 같은 적을 계속 지켜보면 3초에 +0.1, 6초에 +0.2 (쌍안경으로 오래 보고 특징을 맞춰 본다).
     - 열상 장비 없이 밤에 보면 윤곽만 보여서 배율 ×0.75.
     - 한 번 식별한 적은 보이는 동안 계속 식별된 채 따라간다. 무전으로 세력 전체가 공유한다.
   추적: 식별한 적이 시야에서 사라져도 15초 동안은 마지막 속도로 움직였다고 보고 예상 위치를 그린다.
     차량은 6초까지 예상 위치를 세력 기억에 넣어 AI가 그 자리로 제압 사격·우회 판단을 할 수 있다. 40초 못 보면 기록을 지운다.
   알아서 하는 일(조작 없음):
     - 쉬고 있는 정찰드론은 16칸(약 200m) 안의 탐지·미상 접촉으로 날아가 식별한다(사람이 명령한 드론은 명령 뒤 20초 동안 건드리지 않는다).
     - 대전차미사일조는 식별 못 한 차량에 미사일을 쏘지 않는다(교전 전 표적 식별, PID). 사람이 표적을 찍어 준 경우는 쏜다.
   화면·무전은 07zy-aware.js. */
const AW={dt:.5,base:.5,
  idK:{atgm:.75,sniper:.8,tank:.65,bmp:.6,ifv:.6,korando:.7,drone:.9,gunship:.8,spaa:.6,aa:.55},   // 관측자 식별 배율(없으면 base)
  dwell:[[3,.1],[6,.2]],nightK:.75,
  hearT:15,trackT:15,drT:6,lostT:40,
  inv:{R:16,stand:1.2,T:25,man:20,idle:3},
  pid:{atgm:1}};
const awNow=()=>(G&&G.time)||0;
function awOf(n){const S=G._aw||(G._aw={});return S[n]||(S[n]=new Map());}
function awRec(e,n){return G&&G._aw&&G._aw[n]?G._aw[n].get(e.id)||null:null;}
function awNight(u){return !G._day&&typeof nightK==='function'&&nightK()>=.3&&!(typeof hasTherm==='function'&&hasTherm(u));}
/* 관측자 u가 e를 식별할 수 있는 거리(칸) */
function awIdR(u,e,dw){let k=AW.idK[u.type]??AW.base;for(const [s,b] of AW.dwell)if(dw>=s)k=(AW.idK[u.type]??AW.base)+b;
  if(awNight(u))k*=AW.nightK;return Math.max(1.5,visRange(u)*k+(UT[e.type].cls==='veh'?1:0));}
/* 지금 세력 n의 누군가가 e를 식별할 만큼 가까이·잘 보는가 */
function awSees(e,n,dw){for(const u of G.units){if(u.nat!==n)continue;const d=udist(u,e);if(d>30)continue;if(d<=awIdR(u,e,dw||0)&&spots(u,e))return true;}return false;}
/* 세력 n이 e가 무슨 부대인지 아는가 (06y2의 identified를 바꾼다: 기록이 있으면 그대로, 없으면 지금 보는 것으로) */
identified=function(e,n){if(!G.fog||e.nat===n)return true;if(UT[e.type].fly)return seen(e,n);
  const r=awRec(e,n);if(r&&r.lv>=3)return true;
  const tq=Math.floor(awNow()*2);let C=G._idc;if(!C||C.tq!==tq||C.ver!==G.ver)C=G._idc={tq,ver:G.ver,m:new Map()};
  const ck=n+':'+e.id;if(C.m.has(ck))return C.m.get(ck);
  const dw=r&&r.st0!=null&&r.lt!=null&&awNow()-r.lt<1?r.lt-r.st0:0;const ok=awSees(e,n,dw);C.m.set(ck,ok);return ok;};
/* 단계: 0 모름, 1 탐지(소리·섬광), 2 미상 접촉(보임), 3 식별. 안 보이는 식별 기록은 추적 중이면 3 */
function awLv(e,n){if(!G.fog||e.nat===n)return 3;const s=seen(e,n);if(s)return identified(e,n)?3:2;const r=awRec(e,n);if(!r)return 0;
  if(r.lv>=3&&awNow()-(r.lt??-99)<=AW.trackT)return 3;return r.lv===1?1:0;}
/* 추적 중인 적의 예상 자리(마지막 속도로 최대 trackT초) */
function awPred(r,t){const dt=Math.min(AW.trackT,Math.max(0,t-(r.lt??t)));const p=[(r.x||0)+(r.vx||0)*dt,(r.z||0)+(r.vz||0)*dt];
  return [Math.max(0,Math.min(N-.01,p[0])),Math.max(0,Math.min(N-.01,p[1]))];}
const awTracking=(r,t)=>!!r&&r.lv>=3&&!r.seen&&t-(r.lt??-99)<=AW.trackT;
/* 실제 장비 이름(식별했을 때 부르는 이름): 서방 'K2·M1A2' → 부대마다 하나 */
function awReal(e){const s=typeof fleetReal==='function'?fleetReal(e.type,e.nat):'';if(!s)return '';const p=s.split('·');return p[Math.abs(e.id|0)%p.length].trim();}
/* 소리로 아는 것 */
function awHeardKind(e,how){const t=UT[e.type];if(how==='flash')return 'flash';if(t.cls==='veh')return (e.type==='tank'||e.type==='bmp'||e.type==='spg'||e.type==='cev'||e.type==='rec'||e.type==='spaa')?'track':'engine';
  return (e.type==='mortar'||e.type==='spg'||e.type==='mlrs')?'gun':'shot';}

/* ---------- 0.5초마다 단계 고치기 ---------- */
function awTick(){const t=awNow();if(!G.fog||!G.order)return;
  for(const n of G.order){if(!G.nats[n]||!G.nats[n].alive)continue;const A=awOf(n);const M=typeof memOf==='function'?memOf(n):{};
    for(const e of G.units){if(e.nat===n)continue;const fly=!!UT[e.type].fly;let r=A.get(e.id);
      if(seen(e,n)){
        if(!r||r.lv<2){r={lv:2,st0:t,t0:t,lt:null,x:e.x,z:e.z,vx:0,vz:0,cls:UT[e.type].cls,was:r?r.lv:0};A.set(e.id,r);}
        else if(r.lt==null||t-r.lt>AW.dt*2.5)r.st0=t;   // 다시 보이기 시작
        if(r.lt!=null&&t>r.lt){const dt=t-r.lt,k=Math.min(1,dt/1.5);r.vx+=((e.x-r.x)/dt-r.vx)*k;r.vz+=((e.z-r.z)/dt-r.vz)*k;}
        r.x=e.x;r.z=e.z;r.lt=t;r.seen=1;
        if(r.lv<3&&(fly||awSees(e,n,t-r.st0))){r.lv=3;r.it=t;r.ty=e.type;if(t-r.t0>=1)r.say3=1;}
        continue;}
      if(r&&r.lv>=2){r.seen=0;const gone=t-(r.lt??t);
        if(gone>AW.lostT){A.delete(e.id);r=null;}
        else if(r.lv>=3&&UT[e.type].cls==='veh'&&!fly&&gone>0&&gone<=AW.drT&&typeof memPut==='function'){const [px,pz]=awPred(r,t);memPut(n,e,px,pz,'track');}
        if(r)continue;}
      // 1단계: 소리·섬광 기억
      const m=M[e.id];
      if(m&&(m.how==='hear'||m.how==='flash')&&t-m.t<AW.hearT){if(!r){r={lv:1,t0:t,x:m.x,z:m.z,how:m.how,ht:m.t,say1:1,hk:awHeardKind(e,m.how)};A.set(e.id,r);}
        else{r.x=m.x;r.z=m.z;r.ht=m.t;r.how=m.how;}}
      else if(r&&r.lv===1&&t-(r.ht??r.t0)>=AW.hearT)A.delete(e.id);}
    if(A.size>G.units.length*2||(t|0)%10===0){const ids=new Set(G.units.map(u=>u.id));for(const id of A.keys())if(!ids.has(id))A.delete(id);}
    awInvestigate(n,A,t);}}

/* ---------- 정찰드론: 쉬고 있으면 모르는 접촉을 보러 간다 ---------- */
function awInvestigate(n,A,t){if(!A.size)return;
  for(const d of G.units){if(d.nat!==n||d.type!=='drone'||d.sqd||d.hold||d.man!=null||d.jam)continue;
    const mv=!!(d.path&&d.path.length);
    if(d._awInv){const r=A.get(d._awInv.id);if(!r||r.lv>=3||t-d._awInv.t>AW.inv.T){d._awInv=null;}else continue;}
    if(mv||d.tgt!=null){d._awIdle=null;continue;}
    if(d._awIdle==null){d._awIdle=t;continue;}if(t-d._awIdle<AW.inv.idle)continue;
    // 사람이 내린 명령 뒤 잠시는 그 자리를 지킨다
    if(!isAI(n)&&d.ord!=null&&typeof ordById==='function'){const o=ordById(d.ord);if(o&&t-(o.t||0)<AW.inv.man)continue;}
    let best=null,bd=AW.inv.R;
    for(const [id,r] of A){if(r.lv>=3||r.inv&&r.inv!==d.id&&G.units.some(z=>z.id===r.inv&&z._awInv&&z._awInv.id===id))continue;
      const dd=Math.hypot(r.x-d.x,r.z-d.z);if(dd<bd){bd=dd;best=[id,r];}}
    if(!best)continue;const [id,r]=best;const L=Math.max(.01,bd);const k=Math.max(0,(bd-AW.inv.stand)/L);
    const x=d.x+(r.x-d.x)*k,z=d.z+(r.z-d.z)*k;if(Math.hypot(x-d.x,z-d.z)<.5)continue;
    try{orderMoveTo(d,x,z);}catch(err){continue;}r.inv=d.id;d._awInv={id,t};d._awIdle=null;}}

/* ---------- 대전차미사일: 식별 못 한 차량에는 쏘지 않는다 ---------- */
function awPidHold(u,b){if(!G.fog||!b||!AW.pid[u.type])return false;if(UT[b.type].cls!=='veh')return false;
  if(!isAI(u.nat)&&u.tgt===b.id)return false;   // 사람이 찍어 준 표적
  return !identified(b,u.nat);}

if(typeof regHook==='function'){
  regHook('rtTick',6996,'aware',function(dt){if(!G||!G.units||G.over||!G.fog)return;G._awT=(G._awT||0)-dt;if(G._awT>0)return;G._awT=AW.dt;awTick();});
  regWrap('rtPick',6996,'aware-pid',function(next,u){const b=next(u);return awPidHold(u,b)?null:b;});}
