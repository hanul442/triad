/* ===================== 응급처치 순서: TCCC 지침 2026(2026.05.01) (06c6) =====================
   계획 v2 묶음 B. 05g-casualty의 '끌기 → 지혈 → 업고 후송' 위에 공개 TCCC(전술 전투 사상자 처치) 지침의 단계를 얹는다.
   1) 사격 하 처치(CUF): 맞은 병사가 정신이 있으면 스스로 엄폐로 기어가고, 팔다리 출혈이면 지혈대를 스스로 감는다.
      분대가 심한 사격을 받는 동안(제압 1.2 이상이거나 2초 안에 맞음) 구하러 나가지 않는다. 먼저 화력 우세를 얻거나
      적 쪽에 연막을 친 뒤에만 끌러 간다. 사격 중에 하는 처치는 팔다리 지혈대뿐이고 몸통·머리 처치는 기다린다.
   2) 전술 야전 처치(TFC, MARCH 순서): 사격이 잦아들면 위생병(없으면 전우)이 상처에 맞는 순서로 처치한다.
      M 대량 출혈: 팔다리는 지혈대(이미 감았으면 다시 보고 압박붕대로 바꿈 — 2026 개정 '재평가·전환'), 몸통은 지혈제 충전.
      A 기도: 의식 없는 부상자는 회복 자세(2024 개정: 성문상 기도기 빼고 회복 자세가 먼저).
      R 호흡: 몸통 관통상의 긴장성 기흉은 위생병이 바늘 감압, 전우는 흉부 밀봉만(덜 낫다).
      C 순환: 위생병은 트라넥삼산(TXA, 다친 지 3시간 안)을 줘 출혈을 더 늦춘다.
      처치 시간은 할 일만큼 길다(위생병이 빠르다).
   3) 전술 후송(TACEVAC): 상처로 분류한다. 긴급(몸통·머리, 기흉, 막지 못한 출혈) · 우선(지혈대 감은 팔다리) · 일반(전환 끝).
      분대는 긴급 환자부터 데려가고, 걸을 수 없는 긴급 환자는 사람이 넉넉하면(싸울 수 있는 병사 4명 이상) 두 명이 들것으로 나른다
      (한 명이 업을 때보다 빠르지만 분대에서 두 명이 빠진다).
   피 흐르는 빠르기(05g 기준 1 = 지혈 안 한 중상): 팔다리 지혈 안 함 1.15, 지혈대 .12, 전환 .08 / 몸통·머리 1, 처치 .5, TXA .4,
   의식 없고 기도 안 잡음 +.35, 기흉 +.4(흉부 밀봉 +.15). 업혀 가는 동안은 팔다리(지혈) .1, 몸통 .4~.6.
   출처: CoTCCC TCCC Guidelines 01 May 2026(지혈대 재평가·전환 Change 25-2), 기도 Change 24-1(JSOM 2024 겨울), ATP 3-21.8(2024) 부상자 처치.
   엔진 함수는 감싸지 않고 훅(casTick·evTick)으로 얹는다. */
const TC={fire:{supp:1.2,hit:2},self:[2.5,5],selfP:{arm:.8,leg:.9},crawl:.12,smokeT:20,litter:4,litSp:.3,
  uc:{head:.6,torso:.12},ptx:.35,
  bleed:{limb:1.15,tq:.12,conv:.08,core:1,coreAid:.5,txa:.4,uc:.35,ptx:.4,seal:.15,carryLimb:.1,carryCore:.6,carryCoreAid:.4},
  need:{tq:[3,5],limb:[5,8],core:[9,13],ptx:3,air:2,txa:2},
  PRI:{U:'긴급',P:'우선',R:'일반'}};
const tcNow=()=>G.time||0;
const tcLimb=w=>w.w==='arm'||w.w==='leg';
function tcN(k){if(typeof tacN==='function')tacN('tc_'+k);}
const tcFire=u=>(u.supp||0)>=TC.fire.supp||tcNow()-(u._hitT??-99)<TC.fire.hit;
/* 처음 쓰러진 중상자: 의식·기흉·스스로 지혈대를 감을 때를 정한다 */
function tcInit(w){w.tc=1;const loc=w.w;
  w.uc=Math.random()<(TC.uc[loc]||0)?1:0;
  w.ptx=loc==='torso'&&Math.random()<TC.ptx?1:0;
  if(tcLimb(w)&&!w.uc&&!w.a&&Math.random()<(TC.selfP[loc]||0))w.st=tcNow()+TC.self[0]+Math.random()*(TC.self[1]-TC.self[0]);}
/* 분류: 긴급·우선·일반 */
function tcPri(w){if(tcLimb(w))return w.cv?'R':w.tq||w.a?'P':'U';return 'U';}
/* 지금 피가 흐르는 빠르기 */
function tcRate(w,carry){if(tcLimb(w)){if(carry)return w.tq||w.a?TC.bleed.carryLimb:TC.bleed.carryCore;return w.cv?TC.bleed.conv:w.tq||w.a?TC.bleed.tq:TC.bleed.limb;}
  let r=carry?(w.a?TC.bleed.carryCoreAid:TC.bleed.carryCore):(w.a?(w.txa?TC.bleed.txa:TC.bleed.coreAid):TC.bleed.core);
  if(w.uc&&!w.rp)r+=TC.bleed.uc;if(w.ptx)r+=w.seal?TC.bleed.seal:TC.bleed.ptx;return r;}
/* MARCH 처치 시간(위생병 j=0, 전우 j=1) */
function tcNeed(w,medic){const j=medic?0:1,N=TC.need;
  if(tcLimb(w))return w.tq?N.limb[j]:N.tq[j];
  return N.core[j]+(w.uc&&!w.rp?N.air:0)+(w.ptx&&medic?N.ptx:0)+(medic?N.txa:0);}
/* 처치가 끝났다: MARCH 한 바퀴 */
function tcDone(u,w,medic,fire){w.ma=1;
  if(tcLimb(w)){if(!w.tq)w.tq=2;else if(!fire){w.cv=1;tcN('conv');}}   // 감은 지혈대는 다시 보고 압박붕대로 바꾼다
  if(w.uc)w.rp=1;
  if(w.ptx){if(medic){w.ptx=0;tcN('needle');}else w.seal=1;}
  if(medic&&!tcLimb(w)){w.txa=1;tcN('txa');}}
/* 사격 중 구하러 가기 전에 적 쪽에 연막 */
function tcSmoke(u,c){const t=tcNow();if(t-(u._smT??-99)<TC.smokeT)return true;if(typeof popSmoke!=='function')return false;
  if(u.ssm==null)u.ssm=(typeof REAL==='object'&&REAL.ssmk||{})[u.type]||0;if(u.ssm<=0)return false;
  const th=menThreatDir(u);const sx=c.x+Math.cos(th)*.7,sz=c.z+Math.sin(th)*.7;const st=tileAt(sx,sz);
  if(!st||st.t==='bldg'||!popSmoke(sx,sz,18))return false;
  u.ssm--;u._smT=t;if(typeof FXH==='object'&&typeof FXH.ssmoke==='function')try{FXH.ssmoke(u,sx,sz);}catch(e){}
  if(typeof stzSay==='function')stzSay(u,'medic');tcN('smoke');return true;}
/* 사격 중: 아직 부상자에게 가는 중인 구조자는 연막을 칠 수 없으면 엄폐에 남는다 */
function tcHold(u,m){const k=m.task;if(!k||k.k!=='drag'||k.ph!=='go')return false;const c=u._men[k.t];if(c&&tcSmoke(u,c))return false;
  m.task=null;tcN('hold');return true;}
regWrap('casTick',6060,'tccc',function(next,u,dt){const M=u._men;if(!M||!u.ws)return next(u,dt);const t=tcNow();
  const fire=tcFire(u);let ch=false;
  // 새 중상자, 스스로 지혈대, 피 흐르는 빠르기(05g는 지혈 안 했으면 1, 했으면 .35로 줄인다 → 그 차이를 앞에서 메운다)
  for(const m of M){const w=u.ws[m.i];if(w.s!=='hw'||w.y)continue;if(!w.tc)tcInit(w);
    if(w.st&&!w.tq&&t>=w.st){w.tq=1;w.st=0;tcN('selfTq');}
    w.b+=dt*((w.a?.35:1)-tcRate(w,false));w.pri=tcPri(w);}
  if(fire)for(const m of M)if(m.task)tcHold(u,m);
  const pre=M.map(m=>m.task?[m.task,m.task.tm]:null);
  const r=next(u,dt);
  // 처치 진행: 사격 중엔 팔다리 지혈대만, 몸통·머리는 멈춤
  for(const m of M){const k=m.task,b=pre[m.i];
    if(b&&b[0]!==k){const c=b[0];if(c.k==='aid'){const w=u.ws[c.t];if(w&&w.a&&!w.ma){tcDone(u,w,c.med!=null?!!c.med:roleOf(u,m.i)==='위생병',fire);ch=true;}}}
    if(!k)continue;const w=u.ws[k.t];if(!w)continue;
    if(k.k==='aid'){if(!k.tc){k.tc=1;k.med=roleOf(u,m.i)==='위생병'?1:0;k.need=tcNeed(w,k.med);}
      if(fire){if(tcLimb(w)&&!w.tq)k.tm=(b&&b[0]===k?b[1]:0)+dt;          // 사격 중에도 지혈대는 감는다
        else k.tm=b&&b[0]===k?b[1]:0;u._tcHold=t;}}
    else if(fire)ch=tcHold(u,m)||ch;}
  // 정신 있는 부상자는 스스로 엄폐로 기어간다(아무도 끌러 오지 않을 때)
  const inB=cell(u.r,u.c).t==='bldg';
  if(!inB&&!u.brk){const busy=new Set(M.filter(m=>m.task).map(m=>m.task.t));
    for(const c of M){const w=u.ws[c.i];if(w.s!=='hw'||w.y||w.dr||w.uc||busy.has(c.i))continue;const ct=tileAt(c.x,c.z);if(!ct||ct.t==='bldg'){w.dr=1;continue;}
      if(!w.cs){const sp=casCoverSpot(u,c.x,c.z);w.cs=sp?[sp[0],sp[1]]:[c.x,c.z];}
      if(casStep(u,c,w.cs[0],w.cs[1],CAS_SP()*TC.crawl,dt)){w.dr=1;delete w.cs;tcN('crawl');}c.spd=0;}}
  // 후송: 긴급 환자 먼저, 걸을 수 없는 긴급 환자는 두 명이 들것으로
  if(G.evac&&G.evac.length)for(const p of G.evac){if(p.u!==u.id||p.tc||p.ph!=='get'||!p.cas||p.cas.u==null)continue;p.tc=1;
    let w=u.ws[p.cas.i];
    if(w&&w.pri!=='U'){const urg=M.find(c=>{const v=u.ws[c.i];return v.s==='hw'&&!v.y&&v.pri==='U'&&!G.evac.some(q=>q!==p&&q.cas&&q.cas.u===u.id&&q.cas.i===c.i);});
      if(urg){p.cas.i=urg.i;p.cas.x=urg.x;p.cas.z=urg.z;w=u.ws[urg.i];tcN('urgFirst');}}
    if(w&&w.pri==='U'&&casAble(u).length>=TC.litter){const c=M[p.cas.i];
      const F=M.filter(m=>m.i!==0&&m.i!==p.ci&&menAct(m)&&!m.task&&m.lag<=0&&!u.ws[m.i].y&&roleOf(u,m.i)!=='위생병');
      if(F.length){F.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));const h=F[0];
        p.c2=h.i;u.ws[h.i].y=p.id;manFlags(u,h);ch=true;tcN('litter');
        if(u.nat===G.viewer)casLog(`${natName(u.nat)} ${UT[u.type].n} 긴급 환자 들것 후송`);}}}
  if(ch&&G.units.includes(u))casSync(u,null);
  return r;});
regWrap('evTick',6060,'tccc',function(next,dt){const E=G.evac||[];
  for(const p of E){if(p.ph!=='out')continue;const cw=p.cas&&(p.cas.w||(typeof evCas==='function'?evCas(p):null));
    if(cw&&cw.s==='hw'&&cw.w)cw.b+=dt*((cw.a?.35:.5)-tcRate(cw,true));}
  const lit=E.filter(p=>p.c2!=null);
  const r=next(dt);
  const now=G.evac||[];
  for(const p of lit){if(now.includes(p)){
      // 두 명이 들면 더 빨리 간다
      if(p.ph==='out'&&p.path&&p.path.length){let left=CAS_SP()*TC.litSp*dt;
        while(left>0&&p.path.length){const [tx,tz]=p.path[0];const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);if(d<=left){p.x=tx;p.z=tz;left-=d;p.path.shift();}else{p.x+=dx/d*left;p.z+=dz/d*left;left=0;}}}
      continue;}
    // 후송조가 분대로 돌아왔다: 들것 짝도 돌려보낸다
    // (그사이 낙오·합류로 다른 분대에 옮겨졌을 수도 있다)
    for(const u of G.units){if(u.nat!==p.nat||!u.ws)continue;let hit=false;
      u.ws.forEach((w,i)=>{if(w.y!==p.id)return;w.y=0;hit=true;const m=u._men&&u._men[i];if(m){m.x=p.x;m.z=p.z;m.lag=0;manFlags(u,m);}});
      if(hit)casSync(u,null);}}
  return r;});
/* 화면·설명서용: 분대의 부상자 분류 수 */
function tcCount(u){const c={U:0,P:0,R:0};if(!u.ws)return c;for(const w of u.ws)if(w.s==='hw'&&w.pri)c[w.pri]++;return c;}
