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
     - 때: 작전 시작 180초 뒤부터. 한 세력이 한 번 쏘면 300초 쉼, 한 판에 세력마다 최대 2발(남발 금지). 발사 차량이 준비돼 있어야 한다.
     - 점수: 쏠 표적이 있는데 점수가 모자라면 최대 90초 동안 증원을 아껴 모은다(aiSupReserve).
     - 지원 대기: 미사일은 포병 지원 대기(supT)와 따로 msT(20초)를 쓴다. 사람도 같다(포병과 미사일은 다른 부대).
     - 아군이 가까우면(순항 2.8칸·탄도 4.2칸) 쏘지 않는다.
   캠페인 난이도 적(10f)은 원래 포병·연막만 주므로 건드리지 않는다.
   끄기: MSL.off=1 (측정용) */
const MSL={off:0,t0:180,gap:300,max:2,save:90,every:3,
  val:{toc:10,fbat:9,asp:8,farp:8,cpost:7,mlrs:6,spg:5},   // 미사일 표적 가치
  wide:{fbat:1,asp:1},                                        // 넓은 시설: 탄도미사일이 낫다
  own:{cruise:2.8,tbm:4.2},aaR:7,bda:60};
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
  return o.sort((a,b)=>b.v-a.v);}
/* 발사 차량이 지금 부를 수 있나 */
function mslTelOk(n){return typeof telWhy!=='function'||!telWhy(n);}
function mslOn(n){if(MSL.off||!G||G.over||!G.nats[n]||!G.nats[n].alive)return false;if(typeof aiRun==='function'&&!aiRun(n))return false;
  if(typeof cdiffOf==='function'&&cdiffOf()&&n!==0)return false;if(!SUP.cruise&&!SUP.tbm)return false;return true;}
function mslThink(n){if(!mslOn(n))return false;const M=mslOf(n),t=G.time||0;
  if(t<M.ck)return false;M.ck=t+MSL.every;M.save=0;
  if(M.n>=MSL.max||t<M.nt||!mslTelOk(n))return false;const N2=G.nats[n];if((N2.msT||0)>t)return false;
  const C=mslTargets(n);if(!C.length)return false;
  for(const {T,kinds} of C.slice(0,3))for(const k of kinds){const r=Math.floor(T.z),c=Math.floor(T.x);
    if(N2.cp<SUP[k].cost)continue;
    if(!support(n,k,r,c))continue;
    M.n++;M.nt=t+MSL.gap;M.since=0;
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
