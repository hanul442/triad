/* ===================== MSL: AI 종심 타격(순항·탄도미사일) (2026-12-18) =====================
   한서 "순항미사일은 애들이 하나도 안 쏘네, 한 판에 한 번은 나왔으면".
   원인(tools/msl.mjs, AI 대 AI 4판 미사일 0발):
     1) AI 화력 지원(06b aiSupport)은 포병·전투기·공격헬기만 고르고, 미사일(05j aiAirSup)은 그게 아무것도 못 고른 때만 물어본다.
        포병이 거의 늘 무언가를 고르고, 지원 대기(supT)를 같이 써서 미사일 차례가 오지 않았다.
     2) 킬체인(06zf kcSupKinds)의 미사일 조건이 '시설이면서 표적 가치 8 이상'인데 시설 가치는 최고 6(포병 진지) — 절대 안 맞는다.
     3) 지휘점수: 미사일(12·16점)을 모으기 전에 증원이 다 써 버린다.
   고침: 미사일은 포병과 다른 수단(지대지 미사일 부대)이니 따로 판단한다.
     - 표적: 킬체인이 식별한(3단계) 적 고정 시설 — 지휘소(TOC)·포병 화력진지·탄약 보급소·헬기 전진기지·지휘소(소). 고정 표적만
       노린다(발사 차량이 나가서 세우고 날아가기까지 30초 넘게 걸려 움직이는 부대는 못 맞힌다. 실제 순항·탄도미사일도 고정·종심 표적용).
       시설이 없으면, 방렬해 멈춰 있는 식별된 적 다연장·자주포.
     - 수단: 적 대공(대공포·대공 미사일·천궁)이 표적 곁을 지키면 요격 못 하는 탄도미사일, 아니면 순항미사일(싸고 건물을 무너뜨림).
       포병 진지·탄약 보급소처럼 넓은 표적은 탄도미사일을 먼저 본다(점수가 되면).
     - 때: 작전 시작 180초 뒤부터. 한 세력이 한 번 쏘면 300초 쉼, 한 판에 세력마다 시설 표적은 최대 2발(남발 금지). 발사 차량이 준비돼 있어야 한다.
     - 점수: 쏠 표적이 있는데 점수가 모자라면 최대 90초 동안 증원을 아껴 모은다(aiSupReserve).
     - 지원 대기: 미사일은 포병 지원 대기(supT)와 따로 msT(20초)를 쓴다. 사람도 같다(포병과 미사일은 다른 부대).
     - 아군이 가까우면(순항 2.8칸·탄도 4.2칸) 쏘지 않는다.
   캠페인 난이도 적(10f)은 원래 포병·연막만 주므로 건드리지 않는다.
   집결 표적(2026-12-20, 한서 "미사일이 적병력 집중 구역도 치게"):
     - 식별된(3단계) 적 지상 부대가 한곳(순항 반경 1.6칸·탄도 2.2칸 안)에 몰려 있고, 25초 넘게 거의 안 움직였으면(거점 수비·집결지·
       재편성·참호) 그 무리의 가운데를 친다. 발사 차량이 나가 세우고 날아가기까지 20~30초 걸리니 멈춘 무리만 노린다(움직이는 대열은 못 맞힘).
     - 무리 가치 = 그 반경 안 멈춘 적 부대 값의 합(보병 분대 3·전차 8…). 순항 7점·탄도 9점 넘어야(분대 둘과 팀 하나쯤 — 소대 진지 하나) 쏜다. 부대 하나뿐이면(전차 한 대) 집결지가 아니다.
       멈춤은 내가 본 것으로만 잰다: 마지막으로 본 지 40초 안이고 그때까지 20초 넘게 반경 1.5칸 안에 있었거나,
       본 지 20초 안이고 본 순간 멈춰 있었다(자리 잡고 쏘는 중·거점 수비). 안 보이는 사이 떠났으면 빗나간다.
       표적 가치는 합 ÷ 2.5(최대 9) — 지휘소(10)보다는 낮고, 큰 무리는 포병 진지(9)만큼.
     - 건물 안 병력은 덜 다친다(지붕·벽이 막음) → 건물 안 부대는 값 60%만 센다. 넓게 퍼진 무리는 탄도미사일(반경 2.2칸)을 먼저 본다.
     - 집결지 미사일 한 발 값(12점)은 늘 아껴 둔다: 멈춘 무리는 잠깐이라 그때 모으면 늦다.
     - 아군이 가까우면 안 쏘는 것, 대공 곁이면 탄도, 시설 표적은 쏜 뒤 300초, 집결지는 마지막 발사 120초 뒤부터.
       한 판에 세력마다 시설 2발·집결지 2발까지. 멈춘 무리는 곧 흩어지는 잠깐의 기회라 보이면 시설보다 먼저 친다.
   끄기: MSL.off=1 (측정용), 집결 표적만 끄기: MSL.massOff=1 */
const MSL={off:0,t0:180,gap:300,gapM:120,max:4,maxF:2,maxM:2,save:90,every:3,
  val:{toc:10,fbat:9,asp:8,farp:8,cpost:7,mlrs:6,spg:5},   // 미사일 표적 가치
  wide:{fbat:1,asp:1},                                        // 넓은 시설: 탄도미사일이 낫다
  own:{cruise:2.8,tbm:4.2},aaR:7,bda:60,
  massOff:0,massR:{cruise:1.6,tbm:2.2},massMin:{cruise:7,tbm:9},massN:2,lostT:40,holdT:20,stillT:20,stillD:1.5,massDiv:2.5,massMax:9,inBldg:.6};
for(const k of ['cruise','tbm'])if(SUP[k]){SUP[k].cdK='msT';}
function mslOf(n){const S=G.msl||(G.msl={});return S[n]||(S[n]={n:0,nt:MSL.t0,save:0,ck:0});}
function mslOwnNear(n,x,z,R){return G.units.some(u=>u.nat===n&&!UT[u.type].fly&&Math.hypot(u.x-x,u.z-z)<R);}
function mslAA(n,x,z){return G.units.some(e=>e.nat!==n&&hostile(n,e.nat)&&(AA_T[e.type]||e.type==='kmsam')&&(e.type==='kmsam'||Math.hypot(e.x-x,e.z-z)<MSL.aaR)&&seen(e,n));}
/* 쏠 만한 표적 고르기: [{T,v,kind}] 가치 순 */
function mslTargets(n){if(typeof kcList!=='function')return [];const t=G.time||0,o=[];
  for(const T of kcList(n)){if(T.lv<3||!G.nats[T.nat]||!hostile(n,T.nat))continue;let v=MSL.val[T.ty];if(!v)continue;
    if(T.ph==='fire')continue;                                     // 이미 무언가 날아가는 중
    if(T.k==='unit'){const e=G.units.find(u=>u.id===T.id);if(!e||t-T.lt>KC.staleU||(e.path&&e.path.length)||(typeof empReady==='function'&&e._emp===0))continue;v*=.8;}
    else{const f=typeof kcFort==='function'?kcFort(T.id):null;if(!f||f.prog<1)continue;}
    const aa=mslAA(n,T.x,T.z);
    let kinds=aa||MSL.wide[T.ty]?['tbm','cruise']:['cruise','tbm'];
    kinds=kinds.filter(k=>SUP[k]&&!mslOwnNear(n,T.x,T.z,MSL.own[k])&&!(k==='cruise'&&aa&&kinds.includes('tbm')&&G.nats[n].cp>=SUP.tbm.cost));
    if(!kinds.length)continue;o.push({T,v,kinds});}
  const M=mslOf(n),t0=G.time||0;if((M.nF||0)>=MSL.maxF||t0<M.nt)o.length=0;
  // 멈춘 무리는 곧 흩어진다(잠깐의 기회) → 시설보다 먼저 친다. 시설은 다음 차례에도 그 자리에 있다.
  // 집결지는 시설 쉬는 시간(300초)과 따로 마지막 발사 120초 뒤부터 본다(발사 차량은 두 발을 싣고 다닌다)
  const ms=(M.nM||0)<MSL.maxM&&t0>=(M.ntM||MSL.t0)?mslMass(n):[];
  return ms.concat(o.sort((a,b)=>b.v-a.v));}
/* 본 적이 멈춰 있던 시간 재기: 세력마다 '내가 본 자리'로만 잰다(안 보이는 동안 움직였는지는 모른다 → 비면 빗나감).
   G.msl._st[n]: Map id → {x,z,t 기준 시각, lt 마지막으로 본 시각, lx,lz 마지막으로 본 자리} */
function mslStill(n){const S=G.msl||(G.msl={});const A=S._st||(S._st={});const M=A[n]||(A[n]=new Map());const t=G.time||0;
  const live=new Set();for(const u of G.units){if(u.nat===n||UT[u.type].fly||!hostile(n,u.nat))continue;live.add(u.id);
    if(!seen(u,n))continue;const p=M.get(u.id);
    const hold=!(u.path&&u.path.length);   // 본 순간 멈춰 있었나(자리 잡고 쏘는 중·거점 수비·참호·건물 안)
    if(!p||Math.hypot(u.x-p.x,u.z-p.z)>MSL.stillD)M.set(u.id,{x:u.x,z:u.z,t,lt:t,lx:u.x,lz:u.z,hold,id3:(typeof awLv!=='function'||awLv(u,n)>=3)||(p&&p.id3)});
    else{p.lt=t;p.lx=u.x;p.lz=u.z;p.hold=hold;if(!p.id3&&(typeof awLv!=='function'||awLv(u,n)>=3))p.id3=true;}}
  for(const id of [...M.keys()])if(!live.has(id))M.delete(id);return M;}
/* 적 병력이 몰려 멈춘 곳: [{T,v,kinds,mass}] */
function mslMass(n){if(MSL.massOff)return [];const M=mslStill(n),t=G.time||0;
  const still=[];for(const e of G.units){const p=M.get(e.id);if(!p||!p.id3)continue;
    const ok=t-p.lt<=MSL.lostT&&p.lt-p.t>=MSL.stillT||t-p.lt<=MSL.holdT&&p.hold;if(ok)still.push({e,x:p.lx,z:p.lz});}
  if(still.length<2)return [];
  const out=[];
  for(const k of ['cruise','tbm']){if(!SUP[k])continue;const R=MSL.massR[k];let best=null;
    for(const c of still){// 이 부대 둘레 무리의 가운데로 한 번 옮겨 다시 센다
      let sx=0,sz=0,w=0;for(const o of still){if(Math.hypot(o.x-c.x,o.z-c.z)>R)continue;const v=UT[o.e.type].cost||3;sx+=o.x*v;sz+=o.z*v;w+=v;}
      const cx=sx/w,cz=sz/w;let v=0,ids=[];for(const o of still){const d=Math.hypot(o.x-cx,o.z-cz);if(d>R*.9)continue;
        const X=tileAt(o.x,o.z);const inB=X&&X.t==='bldg';v+=(UT[o.e.type].cost||3)*(inB?MSL.inBldg:1)*(d<R*.5?1:.75);ids.push(o.e.id);}
      if(ids.length>=MSL.massN&&(!best||v>best.v))best={v,x:cx,z:cz,ids};}
    if(!best||best.v<MSL.massMin[k])continue;
    if(mslOwnNear(n,best.x,best.z,MSL.own[k]))continue;
    const r=Math.floor(best.z),c=Math.floor(best.x);if(!inb(r,c))continue;
    out.push({k,v:best.v,x:best.x,z:best.z,ids:best.ids,r,c});}
  if(!out.length)return [];
  // 한 무리에 한 표적: 둘 다 되면 넓은 탄도를 먼저(무리가 넓을 때), 대공 곁이면 탄도
  const aa=mslAA(n,out[0].x,out[0].z);out.sort((a,b)=>(aa?(b.k==='tbm')-(a.k==='tbm'):b.v-a.v));const m=out[0];
  let kinds=out.map(o=>o.k);if(aa&&kinds.includes('tbm')&&G.nats[n].cp>=SUP.tbm.cost)kinds=['tbm'];
  const T={k:'mass',ty:'mass',x:m.x,z:m.z,nat:null,lv:3,mass:m.ids.length,id:'mass'};
  return [{T,v:Math.min(MSL.massMax,m.v/MSL.massDiv),kinds,mass:m}];}
/* 본 무리 자리는 지금 안 보여도(최근 본 좌표로) 부를 수 있다 — 06zf kc-known과 같은 방식 */
function mslKnown(n,r,c,fn){const k=key(r,c);const vs=visSet;
  visSet=function(m){const s=vs(m);if(m!==n||s.has(k))return s;const o=new Set(s);o.add(k);o.fine=s.fine;o.R=s.R;return o;};
  try{return fn();}finally{visSet=vs;}}
/* 발사 차량이 지금 부를 수 있나 */
function mslTelOk(n){return typeof telWhy!=='function'||!telWhy(n);}
function mslOn(n){if(MSL.off||!G||G.over||!G.nats[n]||!G.nats[n].alive)return false;if(typeof aiRun==='function'&&!aiRun(n))return false;
  if(typeof cdiffOf==='function'&&cdiffOf()&&n!==0)return false;if(!SUP.cruise&&!SUP.tbm)return false;return true;}
function mslThink(n){if(!mslOn(n))return false;const M=mslOf(n),t=G.time||0;
  if(t<M.ck)return false;M.ck=t+MSL.every;M.save=0;if(!MSL.massOff)mslStill(n);
  if(M.n>=MSL.max||t<Math.min(M.nt,M.ntM||MSL.t0)||!mslTelOk(n))return false;const N2=G.nats[n];if((N2.msT||0)>t)return false;
  const C=mslTargets(n);
  // 집결지를 칠 미사일 한 발 값은 늘 남겨 둔다(멈춘 무리는 잠깐이라 그때 모으면 늦다)
  if(!C.length){if(!MSL.massOff&&(M.nM||0)<MSL.maxM&&SUP.cruise&&t>=MSL.t0)M.save=SUP.cruise.cost;return false;}
  for(const {T,kinds,mass} of C.slice(0,3))for(const k of kinds){const r=Math.floor(T.z),c=Math.floor(T.x);
    if(N2.cp<SUP[k].cost)continue;
    if(!(mass?mslKnown(n,r,c,()=>support(n,k,r,c)):support(n,k,r,c)))continue;
    M.n++;M.nt=Math.max(M.nt,t+(mass?MSL.gapM:MSL.gap));M.ntM=t+MSL.gapM;M.since=0;if(mass)M.nM=(M.nM||0)+1;else M.nF=(M.nF||0)+1;
    if(mass){(G.msl.log=G.msl.log||[]).push({n,k,t,mass:T.mass,v:Math.round(mass.v),x:Math.round(T.x*10)/10,z:Math.round(T.z*10)/10,ids:mass.ids.slice()});
      N2.supN=N2.supN||{};N2.supN.msl_mass=(N2.supN.msl_mass||0)+1;if(typeof tacN==='function')tacN('msl_mass');
      if(typeof kcSay==='function')kcSay(n,`종심 타격: ${SUP[k].n} → 적 병력 집결지(${T.mass}개 부대)`);return true;}
    if(typeof kcFired==='function')try{kcFired(n,kcOf(n),T,'sup',k);if(T.fire)T.fire.due=t+MSL.bda;}catch(e){}   // 발사 차량이 나가 쏘고 날아갈 때까지 평가를 미룬다
    N2.supN=N2.supN||{};N2.supN['msl_'+k]=(N2.supN['msl_'+k]||0)+1;
    if(typeof kcSay==='function')kcSay(n,`종심 타격: ${SUP[k].n} → 적 ${kcName(T)}`);
    if(typeof tacN==='function')tacN('msl_'+k);
    return true;}
  // 표적은 있는데 점수가 모자라다: 잠깐 모은다(너무 오래는 아니고)
  M.since=M.since||t;if(t-M.since<=MSL.save){const k=C[0].kinds.includes('cruise')?'cruise':C[0].kinds[0];M.save=SUP[k].cost;}
  else if(t-M.since>MSL.save*2)M.since=0;   // 한참 쉬었다 다시 모아 본다
  return false;}
regWrap('aiThink',95,'support:06zh-msl',function(_ai,n){try{mslThink(n);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return _ai(n);});
if(typeof aiSupReserve==='function'){const _r=aiSupReserve;aiSupReserve=function(n,E){const v=_r(n,E);const M=G.msl&&G.msl[n];return M&&M.save?Math.max(v,M.save):v;};}
