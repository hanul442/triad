/* ===================== KILL CHAIN: 표적 처리 흐름 (계획 v2 묶음 K-2, 명세 M4-1) =====================
   묶음 K-1(06ze-base)로 지휘소·탄약 보급소·포병 화력진지·헬기 전진기지가 실제 시설이 됐지만, 누구도 그것을 찾아 치지 않았다.
   AI 화력 지원(06b aiSupport)은 '지금 보이는 적 부대'만 쏘았고, 시설은 부대가 아니라 목록에 들어가지도 않았다.
   이제 세력마다 표적 목록(G.kc[n])을 두고, 표적 하나하나가 교범의 표적 처리 단계를 밟는다(ATP 3-60 F2T2EA·D3A 결심-탐지-타격-평가):
     탐지(det)   무언가 있다. 전자전팀이 적 지휘소의 무전 전파 방향을 잡거나(오차 1~2칸), 멀리서 시설 모양만 보인다.
     식별(id)    무슨 시설·장비인지 안다. 가까이(6칸) 보거나 드론·항공기로 보거나, 대포병 레이더가 날아온 포탄 궤적으로 포병 진지를 잡는다.
     지정(nom)   고가치 표적 목록(HPTL) 순서로 칠 표적을 고른다: 포병 진지 > 지휘소 > 탄약 보급소 > 헬기 기지 > 다연장·자주포 > …
     요청·사격    가까운 사수부터: 사거리 안의 우리 곡사 화기(박격포 차량·다연장 등, 지휘점수 없음) → 전투기 → 포병 사격 → 순항·탄도미사일.
                 식별한 고정 시설은 지금 안 보여도 알고 있는 좌표로 화력 지원을 부를 수 있다(사람도 같음). 움직이는 부대는 방금 본 것만.
     평가(BDA)   탄착 뒤 관측자가 그 자리를 보고 있으면 파괴·피해·빗나감·표적 없음(옮겨 감)을 안다. 피해·빗나감이면 다시 친다(최대 2번 더).
                 아무도 못 보면 '평가 불가': 드론을 보내 확인하고, 45초 뒤에도 모르면 한 번 더 칠 수 있다.
   알아서 하는 일(조작 없음):
     - 쉬고 있는 정찰드론은 탐지만 된 시설·평가 못 한 표적을 보러 간다(사람 세력도). AI는 적 출발 지역의 시설이 있을 만한 곳(NAI)을 차례로 정찰한다.
     - 쉬고 있는 곡사 화기는 사거리 안의 식별된 시설·고가치 표적을 스스로 쏜다(사람이 직접 명령한 부대는 빼고).
     - AI(와 부관)는 지휘점수로 전투기·포병·미사일을 불러 시설을 친다. 연막·조명·헬기 투입은 이 흐름에 안 들어간다.
   쏘고 옮기는 포병 진지(06ze 진지 변환)는 옮긴 뒤에는 옛 좌표로 쏜 포탄이 빗나간다 — 실제 대포병전처럼.
   끄기: KC.off=1 (tools/tac.mjs K_OFF=kc). 화면(작은 지도 표적, 안개 속 적 시설 숨김, AAR)은 08y8-kill-ui.js. */
const KC={off:0,dt:.5,
  hpt:{mlrs:9,spg:8,spaa:7,mortv:6,fbat:6,cpost:5,toc:5,asp:5,farp:4,tasman:5,rexton:4,mortar:4},   // 고가치 표적 목록(높을수록 먼저)
  nm:{fbat:'포병 화력진지',toc:'지휘소',asp:'탄약 보급소',farp:'헬기 전진기지',cpost:'야전 지휘소'},
  forts:{toc:1,asp:1,fbat:1,farp:1,cpost:1},
  idR:6,idAir:10,           // 시설을 식별하는 거리(칸): 맨눈·조준경 / 드론·항공기
  staleU:6,                 // 움직이는 표적은 마지막으로 본 뒤 이만큼만 그 자리를 쏜다(초)
  forgetF:420,              // 시설 표적을 이만큼 못 보면 목록에서 지운다(초)
  bdaT:{org:8,arty:11,air:14,cruise:9,tbm:13},bdaWait:45,reatk:2,
  df:{R:14,every:15,err:[.8,1.8]},          // 전자전팀 방향 탐지
  cbr:{near:6,err:[.3,.8],delay:4},         // 대포병 레이더: 포병 진지 포탄
  own:{org:1.6,arty:2.2,air:1.3,cruise:1.8,tbm:3.2},   // 우리 편이 이 안에 있으면 그 수단으로 치지 않는다
  org:{rounds:3,every:2},supEvery:2.2,
  deep:{every:35,stand:3.2,near:4},
  uav:{every:75,loiter:14,maxT:110},   // 지휘소의 무인기 정찰 소티(여단 무인기 소대): 75초마다 한 대, 시설이 있을 만한 곳을 보고 돌아온다
};
const kcNow=()=>(G&&G.time)||0;
function kcOf(n){const S=G.kc||(G.kc={});return S[n]||(S[n]={list:new Map(),st:{det:0,id:0,fire:0,kill:0,dmg:0,miss:0,moved:0,unk:0,s2s:0,s2sN:0,org:0,sup:0},nai:0,naiT:0,dfT:0,orgT:0});}
function kcList(n){return G&&G.kc&&G.kc[n]?[...G.kc[n].list.values()]:[];}
function kcName(T){return T.k==='fort'?KC.nm[T.ty]||(FORT[T.ty]&&FORT[T.ty].n)||'시설':(typeof awReal==='function'&&T.real)||(UT[T.ty]&&UT[T.ty].n)||'표적';}
const kcLabel=T=>T.lv>=3?kcName(T):T.k==='fort'?(T.lv===1?'전파 발신원':'미상 시설'):'미상 표적';
const kcTell=n=>!G.fog||n===G.viewer||!isAI(n);
function kcSay(n,m){if(kcTell(n))L(`${natName(n)} ${m}`);}
function kcFort(id){return (G.forts||[]).find(f=>f.id===id)||null;}
/* 알고 있는 표적이 (r,c) 칸에 있나: 지금 안 보여도 칠 수 있는 표적(식별된 시설, 방금 본 고가치 부대) */
function kcAt(n,r,c){if(KC.off||!G||!G.kc||!G.kc[n])return null;const t=kcNow();
  for(const T of G.kc[n].list.values()){if(T.lv<3||Math.floor(T.z)!==r||Math.floor(T.x)!==c)continue;if(T.k==='unit'&&t-T.lt>KC.staleU)continue;return T;}return null;}
/* 시설 하나를 세력 n의 누가 보나: 식별 단계와 감지 수단 */
function kcFortSeer(n,f){let lv=0,src='eye';
  for(const u of G.units){if(u.nat!==n)continue;const d=Math.hypot(u.x-f.x,u.z-f.z);const fly=!!UT[u.type].fly;
    if(d<=(fly?KC.idAir:KC.idR)){lv=3;src=u.type==='drone'||u.type==='uav'?'drone':fly?'air':'eye';break;}}
  return {lv:lv||2,src};}
function kcSee(n,K,key,o,lv,src){const t=kcNow();let T=K.list.get(key);
  if(!T){T=Object.assign({key,lv,det:t,idt:lv>=3?t:null,lt:t,src,ph:lv>=3?'nom':'det',shots:0},o);K.list.set(key,T);K.st.det++;
    if(lv>=3){K.st.id++;if(T.k==='fort')kcSay(n,`표적 식별: 적 ${kcName(T)} (${KC_SRC[src]||src})`);}
    else if(T.k==='fort')kcSay(n,`표적 탐지: ${kcLabel(T)} (${KC_SRC[src]||src}) — 식별 필요`);
    if(typeof tacN==='function')tacN('kc_det');return T;}
  T.x=o.x;T.z=o.z;T.lt=t;if(o.real)T.real=o.real;if(o.ty&&lv>=3)T.ty=o.ty;T.gone=0;
  if(lv>T.lv){T.lv=lv;T.src=src;if(lv>=3){T.idt=t;K.st.id++;if(T.ph==='det')T.ph='nom';if(T.k==='fort')kcSay(n,`표적 식별: 적 ${kcName(T)} (${KC_SRC[src]||src})`);if(typeof tacN==='function')tacN('kc_id');}}
  return T;}
const KC_SRC={eye:'관측',drone:'드론',air:'항공 관측',cbr:'대포병 레이더',ew:'전파 방향 탐지'};
/* ---------- 0.5초마다: 탐지·식별 고치기, 평가 ---------- */
/* 킬체인이 묻는 칸만 본다(성능): 예전엔 세력 시야 전체(visSet)를 0.5~0.75초 묵혀 다시 썼는데, 그 계산이 틱의 11%였다.
   이제는 물어본 칸 근처 아군 부대의 시야(unitFov, 부대마다 캐시)만 따진다. 답은 지금 만든 visSet(n).has(칸)과 같다
   (부대가 선 칸 + 시야 점 + 06j 관측소 점). 시야가 닿을 수 없는 먼 부대는 건너뛴다. */
function kcFovTiles(u){const p=unitFov(u);const c=u._kcFv;if(c&&c.p===p)return c.s;const M=N*FOW_R,s=new Set();
  for(const q of p){const i=q%M,j=(q-i)/M;s.add(Math.floor(j/FOW_R)*N+Math.floor(i/FOW_R));}
  Object.defineProperty(u,'_kcFv',{value:{p,s},writable:true,configurable:true,enumerable:false});return s;}
function kcVis(n){const U=[];for(const u of G.units){if(u.nat!==n)continue;const [x,z]=posOf(u);
    const v=Math.max(visRange(u),typeof visDay==='function'?visDay(u):0)+.3;U.push({u,x,z,v});}
  const memo=new Map();let ops=null;
  return {at(r,c){if(r<0||c<0||r>=N||c>=N)return false;const k=r*N+c;let a=memo.get(k);if(a!==undefined)return a;a=false;
    for(const o of U){if(o.u.r===r&&o.u.c===c){a=true;break;}}
    if(!a)for(const o of U){const dx=o.x<c?c-o.x:o.x>c+1?o.x-c-1:0,dz=o.z<r?r-o.z:o.z>r+1?o.z-r-1:0;if(dx*dx+dz*dz>o.v*o.v)continue;
      if(kcFovTiles(o.u).has(k)){a=true;break;}}
    if(!a&&typeof sgOpList==='function'&&G.map[r][c].t!=='bldg'){if(!ops)try{ops=sgOpList(n);}catch(e){ops=[];}
      const R=FOW_R,rr=typeof SG!=='undefined'?SG.opR:0;
      for(const f of ops){for(let j=r*R;j<r*R+R&&!a;j++)for(let i=c*R;i<c*R+R;i++){if(Math.hypot((i+.5)/R-f.x,(j+.5)/R-f.z)<=rr){a=true;break;}}if(a)break;}}
    memo.set(k,a);return a;}};}
function kcTick(){const t=kcNow();
  for(const n of G.order){const N2=G.nats[n];if(!N2||!N2.alive)continue;const K=kcOf(n);const V=kcVis(n);
    // 1) 시설
    for(const f of G.forts||[]){if(!KC.forts[f.k]||f.nat===n||!hostile(n,f.nat)||f.prog<1)continue;
      if(!V.at(Math.floor(f.z),Math.floor(f.x)))continue;const s=kcFortSeer(n,f);
      kcSee(n,K,'f'+f.id,{k:'fort',id:f.id,ty:f.k,nat:f.nat,x:f.x,z:f.z},s.lv,s.src);}
    // 2) 고가치 부대: 보이고 식별된 것만
    for(const e of G.units){if(e.nat===n||!KC.hpt[e.type]||!hostile(n,e.nat)||e.pax||e.inV)continue;
      if(!V.at(e.r,e.c)||!seen(e,n)||!identified(e,n))continue;
      kcSee(n,K,'u'+e.id,{k:'unit',id:e.id,ty:e.type,nat:e.nat,x:e.x,z:e.z,real:typeof awReal==='function'?awReal(e):''},3,'eye');}
    // 3) 목록 정리·평가
    for(const T of [...K.list.values()]){const tile=V.at(Math.floor(T.z),Math.floor(T.x));
      if(T.ph==='fire'){if(t>=T.fire.due)kcBda(n,K,T,tile);continue;}
      if(T.ph==='bda'){if(tile)kcBda(n,K,T,true);else if(t-T.bdaW>KC.bdaWait){T.ph='nom';T.res='?';}continue;}
      // 알던 자리를 보는데 표적이 없다(옮겼거나 부서졌는데 몰랐다)
      if(tile&&t-T.lt>1.5){const here=T.k==='fort'?(()=>{const f=kcFort(T.id);return f&&Math.hypot(f.x-T.x,f.z-T.z)<.6;})():false;
        if(!here){K.list.delete(T.key);continue;}}
      if(T.k==='unit'&&t-T.lt>Math.max(KC.staleU*3,20)){K.list.delete(T.key);continue;}
      if(T.k==='fort'&&t-T.lt>KC.forgetF){K.list.delete(T.key);continue;}}
    // 4) 전자전팀 방향 탐지: 적 지휘소의 무전 전파
    if(t>=K.dfT){K.dfT=t+KC.df.every;kcDF(n,K);}}}
function kcDF(n,K){const ew=G.units.filter(u=>u.nat===n&&u.type==='ew'&&!u.pax&&!u.inV);if(!ew.length)return;
  for(const f of G.forts||[]){if(f.k!=='toc'&&f.k!=='cpost')continue;if(f.nat===n||!hostile(n,f.nat)||f.prog<1)continue;
    if(!ew.some(u=>Math.hypot(u.x-f.x,u.z-f.z)<=KC.df.R))continue;const T=K.list.get('f'+f.id);if(T&&T.lv>=2)continue;
    const er=KC.df.err[0]+Math.random()*(KC.df.err[1]-KC.df.err[0]);let a=Math.random()*6.283;
    for(let i=0;i<8;i++){const qx=f.x+Math.cos(a)*er,qz=f.z+Math.sin(a)*er;if(qx>.1&&qx<N-.1&&qz>.1&&qz<N-.1)break;a+=.785;}   // 지도 끝에 잘려 오차가 사라지지 않게
    const x=Math.min(N-.1,Math.max(.1,f.x+Math.cos(a)*er)),z=Math.min(N-.1,Math.max(.1,f.z+Math.sin(a)*er));
    const R=kcSee(n,K,'f'+f.id,{k:'fort',id:f.id,ty:'?',nat:f.nat,x,z,err:er},1,'ew');R.err=er;if(typeof tacN==='function')tacN('kc_df');}}
/* 대포병 레이더: 적 포병 화력진지에서 날아온 포탄이 우리 곁(6칸)에 떨어지면 몇 초 뒤 진지를 식별한다 */
function kcCbr(n0,f,shells){const t=kcNow();if(!f||!shells.length)return;
  for(const n of G.order){if(n===n0||!G.nats[n]||!G.nats[n].alive||!hostile(n,n0))continue;
    if(!shells.some(s=>G.units.some(u=>u.nat===n&&!UT[u.type].fly&&Math.hypot(u.x-s.x1,u.z-s.z1)<KC.cbr.near)))continue;
    const er=KC.cbr.err[0]+Math.random()*(KC.cbr.err[1]-KC.cbr.err[0]),a=Math.random()*6.283;
    (G._kcq=G._kcq||[]).push({n,id:f.id,ty:f.k,nat:f.nat,x:Math.min(N-.1,Math.max(.1,f.x+Math.cos(a)*er)),z:Math.min(N-.1,Math.max(.1,f.z+Math.sin(a)*er)),t:t+KC.cbr.delay});}}
function kcCbrTick(){if(!G._kcq||!G._kcq.length)return;const t=kcNow(),keep=[];
  for(const q of G._kcq){if(q.t>t){keep.push(q);continue;}const K=kcOf(q.n);
    // 레이더 좌표는 칸 가운데로 맞춘다(사격 제원은 칸 단위)
    const x=Math.floor(q.x)+.5,z=Math.floor(q.z)+.5;const T=kcSee(q.n,K,'f'+q.id,{k:'fort',id:q.id,ty:q.ty,nat:q.nat,x,z},3,'cbr');
    if(T.ph==='det')T.ph='nom';if(typeof tacN==='function')tacN('kc_cbr');}
  G._kcq=keep;}
/* ---------- 피해 평가 ---------- */
function kcBda(n,K,T,see){const t=kcNow();const F0=T.fire;
  if(!see){if(T.ph!=='bda'){T.ph='bda';T.bdaW=t;T.res='?';K.st.unk++;if(T.k==='fort')kcSay(n,`피해 평가 불가: 적 ${kcName(T)} — 관측자 없음, 확인 중`);}return;}
  let res;
  if(T.k==='fort'){const f=kcFort(T.id);if(!f)res='kill';else if(Math.hypot(f.x-F0.x,f.z-F0.z)>.6)res='moved';else res=f.hp<F0.hp0-.5?'dmg':'miss';}
  else{const e=G.units.find(u=>u.id===T.id);if(!e)res='kill';else res=e.hp<F0.hp0-.01?'dmg':'miss';}
  T.res=res;K.st[res]++;if(typeof tacN==='function')tacN('kc_'+res);
  const nm=kcName(T);
  if(res==='kill'||res==='moved'){K.list.delete(T.key);kcSay(n,res==='kill'?`피해 평가: 적 ${nm} 파괴 확인`:`피해 평가: 적 ${nm} 없음 — 이미 옮겨 감`);return;}
  T.ph=T.shots>KC.reatk?'done':'nom';if(T.k==='fort')kcSay(n,`피해 평가: 적 ${nm} ${res==='dmg'?'피해 — 다시 사격':'빗나감'}${T.ph==='done'?'(사격 중지)':''}`);}
/* ---------- 사격 ---------- */
function kcOwnNear(n,x,z,R){return G.units.some(u=>u.nat===n&&!UT[u.type].fly&&Math.hypot(u.x-x,u.z-z)<R);}
function kcHp0(T){if(T.k==='fort'){const f=kcFort(T.id);return f?f.hp:0;}const e=G.units.find(u=>u.id===T.id);return e?e.hp:0;}
function kcFired(n,K,T,how,kind){const t=kcNow();if(!T.shots){K.st.s2s+=t-(T.idt??T.det);K.st.s2sN++;}T.shots++;K.st.fire++;K.st[how]++;
  T.ph='fire';T.fire={t,kind,how,x:T.x,z:T.z,hp0:kcHp0(T),due:t+(KC.bdaT[kind]||KC.bdaT.org)};T.res=null;if(typeof tacN==='function'){tacN('kc_fire');tacN('kc_'+how+'_'+kind);}}
// 나갈 표적: 식별했고 지정 단계. 움직이는 부대는 방금 본 것만
function kcReady(n){const t=kcNow();return kcList(n).filter(T=>T.lv>=3&&T.ph==='nom'&&T.shots<=KC.reatk&&(T.k==='fort'||t-T.lt<=KC.staleU))
  .map(T=>({T,v:(KC.hpt[T.ty]||3)*(T.res==='dmg'?1.25:1)*(T.res==='?'?.7:1)})).sort((a,b)=>b.v-a.v);}
// 1) 우리 곡사 화기(지휘점수 없음). 사람 세력도 쉬고 있는 부대는 스스로 쏜다
function kcOrganic(n){const K=kcOf(n);const R=kcReady(n);if(!R.length)return 0;let fired=0;const used=new Set();
  for(const {T} of R){if(kcOwnNear(n,T.x,T.z,KC.own.org))continue;let best=null,bd=1e9;
    for(const a of G.units){if(a.nat!==n||used.has(a.id))continue;const ut=UT[a.type];if(!ut.ind||!ut.rng)continue;
      if(a.path&&a.path.length||a.tgt!=null||a.cd>0||a.job||a.rearm||a.towBy!=null||a.pax||a.inV||a.hold)continue;
      if(!aiRun(n)&&a.man!=null)continue;   // 사람이 직접 지휘하는 부대는 건드리지 않는다
      const sal=!!ut.salvo;if(a.am!=null&&a.am<(sal?1:KC.org.rounds))continue;
      const d=Math.hypot(a.x-T.x,a.z-T.z);if(d<ut.rng[0]||d>ut.rng[1])continue;if(d<bd){bd=d;best=a;}}
    if(!best)continue;used.add(best.id);const d={x:T.x,z:T.z,r:Math.floor(T.z),c:Math.floor(T.x),id:T.k==='unit'?T.id:null,nat:T.nat,type:T.k==='unit'?T.ty:'fort'};
    if(UT[best.type].salvo){rtShoot(best,d);}else{for(let i=0;i<KC.org.rounds;i++)shellShoot(best,d);if(best.am!=null)best.am=Math.max(0,best.am-KC.org.rounds);}
    best.cd=(typeof COOL!=='undefined'&&COOL[best.type]||4.6)*1.5;kcFired(n,K,T,'org','org');fired++;
    kcSay(n,`표적 사격: ${UT[best.type].n} → 적 ${kcName(T)}`);}
  return fired;}
// 2) 지휘점수 화력 지원(AI·부관): 수단 고르기
function kcSupKinds(n,T){const N2=G.nats[n];const noAir=WX[G.wx]&&WX[G.wx].noAir;const o=[];const aaNear=G.units.some(e=>e.nat!==n&&AA_T[e.type]&&Math.hypot(e.x-T.x,e.z-T.z)<7&&seen(e,n));
  const fort=T.k==='fort',v=KC.hpt[T.ty]||3;
  if(fort&&(T.lv<3||(kcNow()-(T.seenT||0))>20))return [];
  if(!noAir&&SUP.air&&!aaNear&&(!fort?v>=6:v>=6))o.push('air');
  if(SUP.arty)o.push('arty');
  if(fort&&SUP.cruise&&v>=8&&N2.cp>=SUP.cruise.cost+6)o.push('cruise');
  if(fort&&SUP.tbm&&v>=9&&N2.cp>=SUP.tbm.cost+8)o.push('tbm');
  return o.filter(k=>N2.cp>=SUP[k].cost+3&&!kcOwnNear(n,T.x,T.z,KC.own[k]||2));}
function kcSupport(n){const N2=G.nats[n];if(!N2||(N2.supT||0)>kcNow())return false;const K=kcOf(n);
  for(const {T} of kcReady(n).slice(0,3)){const r=Math.floor(T.z),c=Math.floor(T.x);
    for(const kind of kcSupKinds(n,T)){if(!support(n,kind,r,c))continue;kcFired(n,K,T,'sup',kind);N2.supN=N2.supN||{};N2.supN['kc_'+kind]=(N2.supN['kc_'+kind]||0)+1;
      kcSay(n,`표적 사격 요청: ${SUP[kind].n} → 적 ${kcName(T)}`);return true;}}
  return false;}
/* 알고 있는 표적 칸이면, 지금 안 보여도 화력 지원을 부를 수 있다(알고 있는 좌표로 사격) */
regWrap('canSupport',6999,'kc-known',function(next,n,kind,r,c){if(KC.off||kind==='heli'||kind==='smoke'||kind==='flare'||!G||!G.kc||!G.kc[n])return next(n,kind,r,c);
  if(!kcAt(n,r,c))return next(n,kind,r,c);const k=key(r,c);const vs=visSet;
  visSet=function(m){const s=vs(m);if(m!==n||s.has(k))return s;const o=new Set(s);o.add(k);o.fine=s.fine;o.R=s.R;return o;};
  try{return next(n,kind,r,c);}finally{visSet=vs;}});
/* ---------- 드론: 확인·평가·깊은 정찰 ---------- */
function kcDroneFree(d,t){if(d.kcUav||d.sqd||d.hold||d.jam||d.pax)return false;if(d.path&&d.path.length||d.tgt!=null||d._awInv)return false;
  if(!isAI(d.nat)&&!G.nats[d.nat].auto){if(d.man!=null)return false;if(d.ord!=null&&typeof ordById==='function'){const o=ordById(d.ord);if(o&&t-(o.t||0)<20)return false;}}
  if(d._kcT&&t-d._kcT.t<25)return false;return true;}
function kcFly(d,x,z,why,t){const L0=Math.hypot(x-d.x,z-d.z);const k=Math.max(0,(L0-1.2)/Math.max(.01,L0));const tx=d.x+(x-d.x)*k,tz=d.z+(z-d.z)*k;
  if(Math.hypot(tx-d.x,tz-d.z)<.5)return false;try{orderMoveTo(d,tx,tz);}catch(e){return false;}d._kcT={why,t};if(typeof tacN==='function')tacN('kc_drone_'+why);return true;}
function kcDrones(n){const t=kcNow();const D=G.units.filter(d=>d.nat===n&&d.type==='drone'&&kcDroneFree(d,t));if(!D.length)return;
  // 확인할 것: 탐지만 된 시설, 평가 못 한 표적
  const need=kcList(n).filter(T=>T.k==='fort'&&(T.lv<3||T.ph==='bda')&&!G.units.some(d=>d.nat===n&&d._kcT&&d._kcT.key===T.key&&t-d._kcT.t<25));
  for(const T of need){if(!D.length)break;D.sort((a,b)=>Math.hypot(a.x-T.x,a.z-T.z)-Math.hypot(b.x-T.x,b.z-T.z));const d=D[0];
    if(kcFly(d,T.x,T.z,T.lv<3?'id':'bda',t)){d._kcT.key=T.key;D.shift();}}
  // 깊은 정찰(AI·부관만): 적 시설을 아직 모르면 시설이 있을 만한 곳(NAI)을 차례로 본다
  if(!D.length||!aiRun(n))return;const K=kcOf(n);if(t<K.naiT)return;
  const foes=G.order.filter(m=>m!==n&&G.nats[m]&&G.nats[m].alive&&hostile(n,m));if(!foes.length)return;
  const known=kcList(n).filter(T=>T.k==='fort'&&T.lv>=2&&G.base&&G.base[T.nat]).length;const want=foes.reduce((a,m)=>a+(G.base&&G.base[m]?Object.keys(G.base[m]).length:0),0);
  if(!want||known>=want)return;
  const P=kcNai(n,foes);if(!P.length)return;const p=P[K.nai%P.length];K.nai++;K.naiT=t+KC.deep.every;
  // 출발 지역 쪽으로 조금 물러선 자리에서 본다(드론 시야 7칸)
  const cx=N/2,cz=N/2,L0=Math.hypot(cx-p.x,cz-p.z)||1;const x=p.x+(cx-p.x)/L0*KC.deep.stand,z=p.z+(cz-p.z)/L0*KC.deep.stand;
  D.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));kcFly(D[0],x,z,'nai',t);}
// 시설이 있을 만한 곳: 적 출발 지역 띠의 앞·가운데·뒤(시설 배치 교리를 아는 정보 판단)
function kcNai(n,foes){const o=[];for(const m of foes){for(const a of [.2,.5,.72]){const s=a*(N-1)+.5;const P=[[1.5,s],[N-1.5,s],[s,1.5],[s,N-1.5]][m];if(!P)continue;
    const [x,z]=P;if(kcList(n).some(T=>T.k==='fort'&&T.nat===m&&Math.hypot(T.x-x,T.z-z)<KC.deep.near))continue;o.push({x,z,m});}}return o;}
/* 지휘소 무인기: 안개 낀 판에서 적 시설을 다 알기 전에는 75초마다 한 대가 지휘소에서 떠서 NAI를 보고 돌아온다(지휘소가 돌아야 뜬다).
   사람 세력도 같다(지휘소의 일). 대공에 맞으면 떨어진다. 돌아오면 사라진다(회수) */
function kcUav(n,K,t){const live=K.uavId!=null?G.units.find(u=>u.id===K.uavId):null;
  if(live){const M=live.kcUav;const d=Math.hypot(live.x-M.to.x,live.z-M.to.z);
    if(t-M.t0>KC.uav.maxT){airRemove(live);K.uavId=null;return;}
    if(M.ph==='out'&&d<.9){M.ph='loiter';M.until=t+KC.uav.loiter;live.path=[];}
    else if(M.ph==='loiter'){if(t>=M.until){M.ph='back';M.to=M.home;}}
    else if(M.ph==='back'&&d<.9){airRemove(live);K.uavId=null;if(typeof tacN==='function')tacN('kc_uav_home');return;}
    if(M.ph!=='loiter'){const P=live.path,e=P&&P.length?P[P.length-1]:null;if(!e||Math.hypot(e[0]-M.to.x,e[1]-M.to.z)>.6)try{orderMoveTo(live,M.to.x,M.to.z);}catch(err){}}
    return;}
  K.uavId=null;if(!G.fog||t<(K.uavT??30))return;   // 안개가 없으면 찾을 것도 없다
K.uavT=t+KC.uav.every;
  if(G.base&&G.base[n]&&G.base[n].toc&&typeof baseUp==='function'&&!baseUp(n,'toc'))return;
  const foes=G.order.filter(m=>m!==n&&G.nats[m]&&G.nats[m].alive&&hostile(n,m)&&G.base&&G.base[m]);if(!foes.length)return;
  if(kcList(n).filter(T=>T.k==='fort'&&T.lv>=3&&G.base[T.nat]).length>=foes.reduce((a,m)=>a+Object.keys(G.base[m]).length,0))return;
  const P=kcNai(n,foes);if(!P.length)return;const p=P[K.nai%P.length];K.nai++;
  const cx=N/2,cz=N/2,L0=Math.hypot(cx-p.x,cz-p.z)||1;const to={x:p.x+(cx-p.x)/L0*KC.deep.stand,z:p.z+(cz-p.z)/L0*KC.deep.stand};
  const toc=typeof baseF==='function'?baseF(n,'toc'):null;if(!toc)return;const home={x:toc.x,z:toc.z};
  const u=mkUnit(n,'drone',Math.floor(home.z),Math.floor(home.x));u.x=home.x;u.z=home.z;u.done=true;u.hold=true;u.kcUav={ph:'out',to,home,t0:t};K.uavId=u.id;
  try{orderMoveTo(u,to.x,to.z);}catch(e){}if(typeof tacN==='function')tacN('kc_uav');
  if(n===G.viewer&&!isAI(n))kcSay(n,'지휘소 무인기 정찰 출격 — 적 시설 탐색');}
/* ---------- 매 틱·AI ---------- */
regHook('rtTick',6999,'kc',function(dt){if(KC.off||!G||!G.units||G.over||G.scn==='tut')return;
  try{kcCbrTick();}catch(e){hookErr('rtTick','kc',e);}
  G._kcT=(G._kcT||0)-dt;if(G._kcT>0)return;G._kcT=KC.dt;kcTick();
  const t=kcNow();for(const n of G.order){const K=G.kc&&G.kc[n];if(!K||!G.nats[n]||!G.nats[n].alive)continue;
    if(t>=K.orgT){K.orgT=t+KC.org.every;kcOrganic(n);kcDrones(n);}
    kcUav(n,K,t);
    // AI·부관의 화력 지원 결심: 지휘소를 잃으면 느려진다(06ze)
    if(aiRun(n)&&t>=(K.supT||0)){const slow=typeof baseUp==='function'&&G.base&&G.base[n]&&G.base[n].toc&&!baseUp(n,'toc')?(baseAlt(n)?BASE.aiSlow.alt:BASE.aiSlow.none):0;
      K.supT=t+KC.supEvery+slow;kcSupport(n);}}});
// 포병 화력진지 사격 → 맞은 쪽 대포병 레이더
regHook('shellBarrage',6999,'kc-cbr',function(n){if(KC.off||!G.base||!G.base[n])return;const f=typeof baseF==='function'?baseF(n,'fbat'):null;if(!f)return;
  const S=(G.shells||[]).filter(s=>s.fb===f.id&&!s._kcS);for(const s of S)s._kcS=1;kcCbr(n,f,S);});
