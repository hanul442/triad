/* ===================== COOP: 협동·호위·전선·헬기 착륙장·제공권 (06m) =====================
   한서: "애들이 협동하고 보호하고 엄호하고 보급차량 파괴 막고… 우르르 몰려다니고 뭉치고 전선을 형성해야 되는데…
   헬기가 갑자기 공수부대처럼 적진 한가운데에 보충인원 들어갈 때도 있고… 제공권 장악이 안 되면 헬기나 전투기가 못 뜨지 않나".
   tools/coop.mjs(AI끼리 6판, 기준선)로 먼저 쟀다: 지원·지휘 차량 65%가 부서졌고 그중 호위가 붙어 있던 것은 1%,
   지휘 연락차(코란도·렉스턴·타스만)가 절반 가까이였다. 전투 부대의 58%가 2.5칸 안에 아군 없이 홀로 서 있었고,
   헬기 투입의 45%가 적 5칸 안에 내렸다. 항공 지원은 적 대공 위로 15%가 들어갔다.
   1) 호위: 05·06g2의 호위가 연락·지휘 차량도 돌보고, 적이 11칸 안이면 호위를 붙인다(예전 7칸). 서 있는 지원 차량도 호위를 받는다.
   2) 뭉치기: 적이 멀리 있고 할 일 없이 홀로 선 전투 부대는 가장 가까운 아군 무리 곁으로 붙는다(AI·부관). 전선은 이 무리들이 만든다.
   3) 헬기 착륙장: 교범(FM 3-04 육군 항공)대로 착륙장은 아군이 확보한 곳이어야 한다. AI는 아군 전투 부대가 6칸 안에 둘 이상 있고 적이 7칸 안에 없고
      아군 전선보다 3칸 넘게 앞이 아닌 곳에만 내린다. 사람도 적이 4칸 안에 보이는 곳에는 내릴 수 없다.
   4) 제공권: 아는 적 대공(대공팀 10칸, 대공포 차량 14칸, 자주대공포 18칸) 그물 안 목표에는 전투기·공격헬기·헬기 투입이 뜨지 않는다.
      AI는 그 대공을 먼저 포병으로 때려 길을 연다(제공권 확보). 대공을 모르면 그대로 뜬다(모르는 위험은 모른다). */
const COOP={on:1,upd:2,
  escFront:11,escPick:11,
  loneR:3.2,loneQuiet:9,loneSeek:14,loneCd:6,loneMin:1.4,loneWait:15,
  lzHot:7,lzHotHuman:4,lzSec:6,lzSecN:2,lzAhead:3,
  aau:{aa:10,zu:14,spaa:18},aaMem:30,seadCp:12,seadCd:8};

/* ---------- 1) 호위 넓히기 ---------- */
if(typeof ESC==='object'){ESC.front=COOP.escFront;ESC.pick=COOP.escPick;}
if(typeof ESC_SUP==='object')for(const t of ['korando','rexton','tasman'])ESC_SUP[t]=1;
if(typeof ESC_PREF==='object'){ESC_PREF.bmp=2;ESC_PREF.tb=2;}
/* 지원 차량이 앞으로 가는 중이거나 전선 가까이 서 있는지: 가는 곳 [x,z]. 서 있는 차는 보급소 반대편(전선 쪽) 1.6칸 앞 */
{const _f=escFwd;escFwd=function(s){const r=_f(s);if(r)return r;
  const c2=s.type==='korando'||s.type==='rexton'||s.type==='tasman';
  if(c2&&s.path&&s.path.length)return s.path[s.path.length-1];
  if(!c2&&!(s.type==='sup'&&s.lj&&s.lj.k==='stage'))return null;
  const d=depotOf(s.nat),dx=s.x-d.x,dz=s.z-d.z,m=Math.hypot(dx,dz);if(m<3)return null;return [s.x+dx/m*1.6,s.z+dz/m*1.6];};}

/* 위험 거리 넓히기: 전차·장갑차의 주포는 10칸 넘게 닿고 공격헬기는 더 멀리서 덮친다(관전 기록: 부서질 때 적이 2~12칸). 지원·지휘 차량은 더 일찍 물러난다 */
if(typeof LOGI==='object'){LOGI.air=10;}
if(typeof C2==='object'){if(C2.korando){C2.korando.flee=8;C2.korando.safe=11;}if(C2.rexton){C2.rexton.flee=9;C2.rexton.back=6;}if(C2.tasman){C2.tasman.flee=9;C2.tasman.back=7;}}
const COOP_HV={tank:1,bmp:1,ifv:1,spg:1,tb:1,hmv:1,atgm:1,at:1};
function coopHeavy(n,x,z,R){for(const e of G.units){if(e.nat===n||!COOP_HV[e.type]||e.hp<=0)continue;if(G.fog&&!seen(e,n))continue;if(Math.hypot(e.x-x,e.z-z)<R)return true;}return false;}
{const _d=logiDanger;logiDanger=function(n,x,z){return _d(n,x,z)||(COOP.on&&aiRun(n)&&coopHeavy(n,x,z,8));};}

/* ---------- 2) 뭉치기 ---------- */
const COOP_T={rifle:1,mg:1,at:1,eng:1,ifv:1,bmp:1,tank:1,hmv:1,tb:1};
const coopCombat=u=>COOP_T[u.type]&&u.hp>0;
function coopIdle(u){return !(u.path&&u.path.length)&&u.tgt==null&&!u.hold&&!u.post&&!u.cqb&&!u.climb&&!u.fol&&!u.esc&&u.tow==null&&u.towBy==null&&!u.pax&&!u.ferry&&!u.job&&!u.msn&&!inside(u)&&u.pl==null&&!(u.vd&&u.vd.mob);}
function coopTick(){if(!COOP.on)return;const t=G.time||0;if((G._coopT||0)>t)return;G._coopT=t+COOP.upd;
  for(const n of G.order){if(!G.nats[n].alive||!aiRun(n))continue;
    const C=G.units.filter(u=>u.nat===n&&coopCombat(u));if(C.length<3)continue;
    for(const u of C){if(!coopIdle(u)){u._cpI=null;continue;}if(u._cpI==null)u._cpI=t;if((u._cpT||0)>t||t-u._cpI<COOP.loneWait)continue;   // 진지를 파거나 자리를 잡는 동안은 기다린다
      if(C.some(o=>o!==u&&Math.hypot(o.x-u.x,o.z-u.z)<COOP.loneR))continue;   // 이미 아군 곁
      if((G.forts||[]).some(f=>f.nat===n&&Math.hypot(f.x-u.x,f.z-u.z)<1.5)||G.objs.some(o=>Math.hypot(o.c+.5-u.x,o.r+.5-u.z)<2.5))continue;   // 진지를 파는·지키는 자리, 거점을 지키는 부대는 그대로
      if(hotAt(n,u.x,u.z,COOP.loneQuiet)||(typeof logiDanger==='function'&&logiDanger(n,u.x,u.z)))continue;   // 싸움이 가까우면 그 자리에서 싸운다
      u._cpT=t+COOP.loneCd;
      // 가장 가까운 무리: 3칸 안에 아군이 둘 이상 모인 부대
      let best=null,bd=COOP.loneSeek;
      for(const o of C){if(o===u)continue;const d=Math.hypot(o.x-u.x,o.z-u.z);if(d>=bd)continue;
        let k=0;for(const q of C)if(q!==o&&Math.hypot(q.x-o.x,q.z-o.z)<COOP.loneR)k++;if(k<1)continue;best=o;bd=d;}
      if(!best)continue;
      const dx=u.x-best.x,dz=u.z-best.z,m=Math.hypot(dx,dz)||1;let tx=null,tz=null;
      for(const k of [COOP.loneMin+.4,COOP.loneMin+1,COOP.loneMin+1.8]){const x=best.x+dx/m*k,z=best.z+dz/m*k;
        if(x<.3||z<.3||x>N-.3||z>N-.3||!walkable(u,x,z))continue;tx=x;tz=z;break;}
      if(tx==null)continue;const P=pathPts(u,tx,tz);if(P.length){u.path=P;u.dest=[tx,tz];if(typeof tacN==='function')tacN('coopJoin');}}}}
regHook('rtTick',96,'tick:06m-coop',function(dt){if(!G||G.over||!G.units)return;try{coopTick();coopSead();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});

/* ---------- 3) 헬기 착륙장 ---------- */
/* 세력 n이 아는 적 지상 위치(보이는 것 + 8초 안 기억) */
function coopFoes(n){const t=G.time||0,out=[];
  for(const e of G.units){if(e.nat===n||e.hp<=0||UT[e.type].fly||!hostile(e.nat,n))continue;if(G.fog&&!seen(e,n))continue;out.push([e.x,e.z]);}
  if(typeof memOf==='function'){const M=memOf(n);for(const id in M){const p=M[id];if(t-p.t>8)continue;const T=UT[p.ty];if(T&&T.fly)continue;out.push([p.x,p.z]);}}
  return out;}
function coopLzOk(n,r,c){const x=c+.5,z=r+.5,ai=aiRun(n);const F=coopFoes(n);
  if(F.some(p=>Math.hypot(p[0]-x,p[1]-z)<(ai?COOP.lzHot:COOP.lzHotHuman)))return false;
  if(!ai)return true;
  const mine=G.units.filter(u=>u.nat===n&&coopCombat(u)&&Math.hypot(u.x-x,u.z-z)<COOP.lzSec);if(mine.length<COOP.lzSecN)return false;
  // 아군 전선(적 쪽 끝이 아니라 무리의 75% 지점)보다 너무 앞이면 적진 한가운데다
  if(F.length){let cx=0,cz=0;for(const u of G.units)if(u.nat===n&&coopCombat(u)){cx+=u.x;cz+=u.z;}const k=G.units.filter(u=>u.nat===n&&coopCombat(u)).length||1;cx/=k;cz/=k;
    let ex=0,ez=0;for(const p of F){ex+=p[0];ez+=p[1];}ex/=F.length;ez/=F.length;const L=Math.hypot(ex-cx,ez-cz)||1;
    const ahead=((x-cx)*(ex-cx)+(z-cz)*(ez-cz))/L;if(ahead>COOP.lzAhead+Math.min(6,L*.3))return false;}
  return true;}

/* ---------- 4) 제공권 ---------- */
/* 세력 n이 아는 적 대공 [x,z,반경] */
function coopAA(n){const t=G.time||0,out=[],seenId=new Set();
  for(const e of G.units){if(e.nat===n||e.hp<=0||!hostile(e.nat,n))continue;const R=COOP.aau[e.type];if(!R)continue;if(G.fog&&!seen(e,n))continue;out.push([e.x,e.z,R,e]);seenId.add(e.id);}
  if(typeof memOf==='function'){const M=memOf(n);for(const id in M){const p=M[id];if(seenId.has(+id)||t-p.t>COOP.aaMem)continue;const R=COOP.aau[p.ty];if(!R)continue;const e=uById(+id);if(!e||e.hp<=0)continue;out.push([p.x,p.z,R,e]);}}
  return out;}
function coopUmbrella(n,x,z){for(const a of coopAA(n))if(Math.hypot(a[0]-x,a[1]-z)<a[2])return a;return null;}
const COOP_AIRK={air:1,gunship:1,heli:1};
{const _cs=canSupport;canSupport=function(n,kind,r,c){if(!_cs.apply(this,arguments))return false;
  if(!COOP.on||!COOP_AIRK[kind]||!inb(r,c))return true;
  if(coopUmbrella(n,c+.5,r+.5))return false;   // 적 대공 그물 안: 제공권이 없다
  if(kind==='heli'&&!coopLzOk(n,r,c))return false;
  return true;};}
/* 사람이 누르면 이유를 한 줄 알려 준다 */
{const _s=support;support=function(n,kind,r,c){const ok=_s.apply(this,arguments);
  if(!ok&&COOP.on&&COOP_AIRK[kind]&&inb(r,c)&&!aiRun(n)&&n===G.viewer&&(G._coopMsg||0)<(G.time||0)){
    const a=coopUmbrella(n,c+.5,r+.5);
    if(a){G._coopMsg=(G.time||0)+4;L(`${SUP[kind].n} 불가: 적 대공(${UT[a[3].type].n}) 그물 안, 제공권이 없다. 먼저 대공을 제압하라`);}
    else if(kind==='heli'&&SUP.heli&&G.nats[n].cp>=SUP.heli.cost&&!coopLzOk(n,r,c)){G._coopMsg=(G.time||0)+4;L('헬기 투입 불가: 착륙장 근처에 적이 보인다');}}
  return ok;};}
/* AI: 대공이 길을 막으면 포병으로 먼저 때린다 */
function coopSead(){const t=G.time||0;if((G._seadT||0)>t)return;G._seadT=t+COOP.seadCd;
  for(const n of G.order){if(!G.nats[n].alive||!aiRun(n)||!SUP.arty)continue;const N2=G.nats[n];if(N2.cp<COOP.seadCp)continue;
    const A=coopAA(n).filter(a=>G.units.includes(a[3])&&(!G.fog||seen(a[3],n)));if(!A.length)continue;
    // 제공권이 아쉬운 판(아군이 항공 지원을 쓸 만한 점수가 있다)일 때만
    let b=null,bd=1e9;for(const a of A){const e=a[3];const d=G.units.filter(u=>u.nat===n&&coopCombat(u)).reduce((m,u)=>Math.min(m,Math.hypot(u.x-e.x,u.z-e.z)),99);if(d<bd){bd=d;b=e;}}
    if(!b||bd>22)continue;if(support(n,'arty',b.r,b.c)){N2.supN=N2.supN||{};N2.supN.sead=(N2.supN.sead||0)+1;if(typeof tacN==='function')tacN('sead');}}}
