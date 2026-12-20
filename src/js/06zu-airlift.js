/* ===================== 의무후송 헬기·보급 헬기 (2026-12-19) =====================
   한서 "의료헬기나 보급헬기도 추가해줘".
   예전 '항공 의무후송'·'헬기 공중보급'(05zz2)은 헬기 없이 4.8초 뒤 그 자리 부상자가 사라지고 탄약이 차는 숫자 놀음이었다.
   이제 실제 기체가 지도에 나와 날아가고, 내려앉고, 맞으면 떨어진다.

   의무후송 헬기(HH-60M 블랙호크 / Mi-8MTV / 국군 수리온 KUH-1M) — 무장 없음, 적십자 표식
     - 부르면(지원 버튼, 또는 AI·부관이 알아서) 헬기 전진기지(FARP) 넷째 패드에서 시동 5초 → 이륙. FARP가 없으면
       후방 비행장에서 출동 준비(15초) 뒤 우리 지도 가장자리로 들어온다(실제 의무후송 반 출동 기준 15분을 압축).
     - 착륙 지대(LZ): 부른 곳 둘레 3칸 안의 길·광장·풀밭 가운데 건물·나무·차·방어물이 없는 평평한 곳.
       적이 가까이 보이거나(4칸), 방금 쏜 적이 6칸 안에 있거나, 적 대공이 7칸 안에 있으면 '뜨거운 LZ'라 내려앉지 않고
       뒤쪽 상공에서 기다리며 다른 LZ를 찾는다. 40초 안에 식지 않으면 돌아간다.
     - 내려앉으면(3초) 그 자리가 이동 환자집결지가 된다: 후송조가 업고 오고, 둘레 2.2칸의 쓰러진 중상자는
       승무원·분대가 들것으로 싣는다(한 명 2.5초). 들것 6개가 차거나 더 올 부상자가 없으면 뜬다(땅에 6~25초).
     - 실린 부상자는 비행 의무병이 처치해 더는 피를 흘리지 않는다. 우리 종합병원 거점 헬기장이 쓸 수 있으면 거기 내리고,
       아니면 후방 병원으로 날아간다(지도 밖, 복귀 65%·55초 — 걸어서 환자집결지로 가는 것보다 낫다).
     - 땅에 있거나 낮게 떠 있는 동안은 무방비다: 대공뿐 아니라 소총·기관총에도 더 잘 맞는다(×1.6).
       크게 맞으면(05f3 규칙) 임무를 버리고 실은 환자만 데리고 뜬다. 격추되면 실린 환자도 죽는다.
   보급 헬기(CH-47F 치누크 / Mi-26 / 국군 CH-47D) — 슬링으로 매단 탄약 팔레트와 연료 주머니
     - 같은 LZ 규칙으로 가되 내려앉지 않는다: 7초 동안 낮게 제자리 비행하며 짐을 풀어 놓고 바로 뜬다(그동안 취약).
     - 내려놓은 짐(헬기 보급점): 탄약 12번 가득 채울 양과 연료 3,800L(500갤런 주머니 둘).
       둘레 1.4칸의 아군이 탄약·연료를 채우고, 보급 트럭은 짐칸을 다시 싣는다. 다 쓰면 사라진다.
       적이 와서 아군이 없으면 빼앗긴다(노획). 포탄·폭탄이 바로 곁에 떨어지면 연료 주머니가 터져 불탄다.
     - 매단 짐 때문에 느리다(이동 7.5).
   AI(부관 포함)도 알아서 부른다: 의무후송은 의료 시설에서 8칸 넘게 떨어진 곳에 중상자가 둘 넘게 몰렸을 때,
   보급은 보급소·보급 트럭에서 먼 곳에 탄약·연료가 바닥나 가는 부대가 둘 넘게 몰렸을 때. 둘 다 LZ가 식어 있어야 한다.
   한 세력에 의무후송 헬기 한 대·보급 헬기 한 대. 임무 뒤 정비 25초·45초, 격추되면 새 기체가 180초 뒤.
   화면: 07zzg-airlift.js. 끄기 AL.off=1(예전 05zz2 동작으로 돌아감). */
const AL={off:0,
  med:{cost:4,cap:6,hp:12,mv:9.5,turn:25,grMin:6,grMax:25,load:2.5,pickR:2.2,cd:20},
  cargo:{cost:5,hp:18,mv:7.5,turn:45,sling:7,cd:30,ld:12,fu:3800,R:1.4,amRate:.12,fuRate:45,cargoRate:12},
  unl:{t0:2,per:2.4,teams:2},   // 환자집결지에 내려놓기: 문 열고 2초, 들것 조 둘이 한 번에 2.4초(헬기↔천막)
  spool:5,lift:2.2,desc:3,alert:15,lost:180,lzR:3,safeR:4,fireR:6,aaR:7,holdMax:40,holdBack:5,hitK:1.6,
  air:{p:.65,t:55,n:'후방 병원(항공 후송)'},
};
MED.air=AL.air;
Object.assign(UT,{
  medh:{n:'의무후송 헬기',cls:'air',mv:AL.med.mv,vis:5,rng:[0,0],atk:{inf:0,veh:0,air:0},cost:AL.med.cost,fly:1,heli:1,hpMax:AL.med.hp,noBuy:1,sup:1,med:1,
    desc:'지원으로 부름. 적십자 표식, 무장 없음. 식은 착륙 지대에 내려 중상자를 들것 6개에 싣고 병원으로 날아감. 땅에 있는 동안 무방비'},
  cargoh:{n:'보급 헬기',cls:'air',mv:AL.cargo.mv,vis:5,rng:[0,0],atk:{inf:0,veh:0,air:0},cost:AL.cargo.cost,fly:1,heli:1,hpMax:AL.cargo.hp,noBuy:1,sup:1,
    desc:'지원으로 부름. 탄약 팔레트와 연료 주머니를 매달고 와 제자리 비행으로 내려놓음(헬기 보급점). 매단 짐 때문에 느림'},
});
Object.assign(COOL,{medh:1,cargoh:1});
if(typeof VCREW==='object')Object.assign(VCREW,{medh:4,cargoh:3});
if(typeof FLEET_REAL==='object')Object.assign(FLEET_REAL,{medh:['HH-60M 블랙호크 의무후송','Mi-8MTV 의무후송'],cargoh:['CH-47F 치누크','Mi-8MTV 수송헬기']});
if(typeof ROK_REAL==='object')Object.assign(ROK_REAL,{medh:'KUH-1M 수리온 의무후송',cargoh:'CH-47D 치누크'});
const alT=()=>(G&&G.time)||0;
const alOn=()=>!AL.off&&!!G&&!!G.units;
const alLog=(n,s)=>{if(!isAI(n)||!G.fog||n===G.viewer)L(`${natName(n)} ${s}`);};
const alNm=k=>k==='med'?'의무후송 헬기':'보급 헬기';
const alType=k=>k==='med'?'medh':'cargoh';
const alErr=e=>{(G.errs=G.errs||[]).push(String(e&&e.stack||e));};
/* 세력의 헬기 상태: st ready/out/turn/lost, t(정비·교체 끝나는 시각), id(나간 기체) */
function alS(n,k){G.al=G.al||{};const A=G.al[n]||(G.al[n]={med:{st:'ready',t:0},cargo:{st:'ready',t:0}});return A[k];}
function alUnit(n,k){const S=alS(n,k);return S.id!=null?G.units.find(u=>u.id===S.id)||null:null;}

/* ---------- 헬기장: FARP 패드를 다섯으로(넷째 의무후송, 다섯째 보급) ---------- */
{const _fs=farpSlots;farpSlots=function(f){const P=_fs.apply(this,arguments);if(AL.off||!f||f.id<0||f.ohp!=null)return P;   // 거점 헬기장(임시)은 그대로
  const k=f.x+','+f.z+','+(f.ry||0);if(f._sl5&&f._sl5.k===k)return f._sl5.p;
  const Q=P.slice();const b=-(f.ry||0);const ok=(x,z)=>{const r=Math.floor(z),c=Math.floor(x);if(!inb(r,c))return false;const t=G.map[r][c].t;if(t==='bldg'||t==='water'||t==='rubble')return false;
    if((G.forts||[]).some(o=>o!==f&&o.id!==f.id&&FORT[o.k]&&(o.base||FORT[o.k].len>=.5)&&Math.hypot(o.x-x,o.z-z)<(FORT[o.k].len||.5)*.6+.75))return false;
    if((G.objs||[]).some(o=>Math.hypot(o.c+.5-x,o.r+.5-z)<1.5))return false;
    for(let i=0;i<8;i++){const a=i*Math.PI/4,px=x+Math.cos(a)*.62,pz=z+Math.sin(a)*.62,rr=Math.floor(pz),cc=Math.floor(px);if(!inb(rr,cc)||G.map[rr][cc].t==='bldg'||G.map[rr][cc].t==='water')return false;}
    if(typeof elAt==='function'&&Math.abs(elAt(x,z)-elAt(f.x,f.z))>.5)return false;return true;};
  const C=[];for(const R of [1.6,1.9,2.3,2.8,3.3,3.9])for(const a of [Math.PI/2,-Math.PI/2,Math.PI/3,-Math.PI/3,2*Math.PI/3,-2*Math.PI/3,0,Math.PI])C.push([f.x+Math.cos(b+a)*R,f.z+Math.sin(b+a)*R]);
  for(const q of C){if(Q.length>=5)break;if(!ok(q[0],q[1]))continue;if(Q.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.55))continue;Q.push(q);}
  for(const q of C){if(Q.length>=5)break;const r=Math.floor(q[1]),c=Math.floor(q[0]);if(!inb(r,c)||G.map[r][c].t==='bldg'||G.map[r][c].t==='water')continue;if(Q.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.3))continue;Q.push(q);}
  while(Q.length<5){const i=Q.length;Q.push([f.x+Math.cos(b+Math.PI/2)*(i===3?1.7:-1.7),f.z+Math.sin(b+Math.PI/2)*(i===3?1.7:-1.7)]);}
  f._sl5={k,p:Q};return Q;};}
/* 헬기가 뜨는 곳: 진짜 FARP가 떠 있으면 그 패드, 아니면 지도 밖 후방 */
function alHome(n,k,x,z){const F=typeof ohpFarpReal==='function'?ohpFarpReal(n):(typeof farpUp==='function'&&farpUp(n)?farpF(n):null);
  if(F&&F.prog>=1&&!(F.mv>alT())){const p=farpSlots(F)[k==='med'?3:4];return {k:'pad',x:p[0],z:p[1],hd:typeof padHd==='function'?padHd(F):0,f:F.id};}
  const e=airEdge(n,x,z);return {k:'edge',x:e[0],z:e[1]};}

/* ---------- 착륙 지대 ---------- */
const AL_LZT={road:1,plaza:1,park:1};
function alLzOk(r,c){if(!inb(r,c))return false;const x=G.map[r][c];if(!AL_LZT[x.t])return false;if(x.t==='park'&&(x.wild||x.orch)&&!x.mead)return false;
  const cx=c+.5,cz=r+.5;if((G.covers||[]).some(o=>Math.hypot(o.x-cx,o.z-cz)<.4+(o.r||.1)))return false;
  if((G.props||[]).some(p=>(p.k==='lamp'||p.k==='light'||p.k==='pole'||p.k==='tree')&&Math.hypot(p.x-cx,p.z-cz)<.5))return false;
  if((G.forts||[]).some(f=>Math.hypot(f.x-cx,f.z-cz)<.6))return false;
  if(G.units.some(u=>!UT[u.type].fly&&UT[u.type].cls==='veh'&&Math.hypot(u.x-cx,u.z-cz)<.55))return false;
  if(typeof elAt==='function'){const e0=elAt(cx,cz);for(const [a,b] of [[.5,0],[-.5,0],[0,.5],[0,-.5]])if(Math.abs(elAt(cx+a,cz+b)-e0)>.35)return false;}
  return true;}
/* 착륙 지대가 '뜨거운가': 보이는 적(4칸), 방금 쏜 적(6칸), 적 대공(7칸) */
function alHot(n,x,z){if(hotAt(n,x,z,AL.safeR))return true;
  for(const e of G.units){if(e.nat===n||!hostile(e.nat,n)||UT[e.type].fly||e.hp<=0)continue;if(Math.hypot(e.x-x,e.z-z)>AL.fireR)continue;if(!firedRecently(e))continue;if(G.fog&&!seen(e,n))continue;return true;}
  return typeof aaThreatNear==='function'&&aaThreatNear(n,x,z,AL.aaR);}
/* 부른 곳 (x,z) 둘레에서 가장 좋은 LZ. cold=1이면 식은 곳만 */
function alLZ(n,x,z,cold,R){R=R||AL.lzR;let best=null,bs=-1e9;const r0=Math.floor(z),c0=Math.floor(x),Ri=Math.ceil(R);
  for(let r=r0-Ri;r<=r0+Ri;r++)for(let c=c0-Ri;c<=c0+Ri;c++){const d=Math.hypot(c+.5-x,r+.5-z);if(d>R||!alLzOk(r,c))continue;
    const hot=alHot(n,c+.5,r+.5);if(cold&&hot)continue;let open=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(inb(r+a,c+b)&&G.map[r+a][c+b].t!=='bldg')open++;
    const s=-d*.8+open*.5-(hot?20:0)+(G.map[r][c].t==='plaza'?.4:0);if(s>bs){bs=s;best=[c+.5,r+.5];}}
  return best;}

/* ---------- 왜 못 부르나('' = 부를 수 있음) ---------- */
function alWhy(n,k){if(AL.off||n==null||!G)return '';const S=alS(n,k),t=alT();const nm=alNm(k);
  if(S.st==='out')return `${nm} 임무 중`;if(S.st==='turn'&&t<S.t)return `${nm} 정비·급유 중 ${Math.ceil(S.t-t)}초`;if(S.st==='lost'&&t<S.t)return `${nm} 교체 기체 도착까지 ${Math.ceil(S.t-t)}초`;
  if(typeof WX==='object'&&WX[G.wx]&&WX[G.wx].noAir)return '날씨 때문에 헬기가 못 뜸';return '';}
function alTickS(n,k){const S=alS(n,k);if((S.st==='turn'||S.st==='lost')&&alT()>=S.t){S.st='ready';S.id=null;}
  if(S.st==='out'&&!S.q&&!alUnit(n,k)){S.st='turn';S.t=alT()+AL[k].turn;S.id=null;}}

/* ---------- 출동 ---------- */
function alCall(n,k,r,c){const x=c+.5,z=r+.5;const S=alS(n,k);const lz=alLZ(n,x,z,1)||alLZ(n,x,z,0)||[x,z];
  const home=alHome(n,k,x,z);S.st='out';S.call=[x,z];S.lz=lz;S.home=home;S.id=null;
  if(home.k==='pad'){alSpawn(n,k,home,lz,[x,z],'spool');alLog(n,`${alNm(k)} 헬기장에서 시동 — ${k==='med'?'의무후송':'보급'} 출동`);}
  else{S.q={t:alT()+AL.alert};alLog(n,`${alNm(k)} 후방 비행장에서 출동 준비(${AL.alert}초)`);}
  if(n===G.viewer&&typeof sndRadio==='function')try{sndRadio('support');}catch(e){}
  if(typeof pushToast==='function')pushToast(n,`! ${alNm(k)} 출동`,lz[0],lz[1],'ally');
  return true;}
function alSpawn(n,k,home,lz,call,ph){const ty=alType(k);const r=Math.max(0,Math.min(N-1,Math.floor(home.z))),c=Math.max(0,Math.min(N-1,Math.floor(home.x)));
  const u=mkUnit(n,ty,r,c);u.x=Math.min(N-.05,Math.max(.05,home.x));u.z=Math.min(N-.05,Math.max(.05,home.z));u.path=[];u.flares=k==='med'?2:3;
  const t=alT();u.mh={k,ph,T:ph==='spool'?t+AL.spool:t,lz,call,home,load:[],t0:t,hold:null,v:ph==='spool'?0:UT[ty].mv*SPD_K};
  u.air={cx:lz[0],cz:lz[1],until:1e9};u.face=u.hd=ph==='spool'&&home.hd!=null?home.hd:Math.atan2(lz[1]-u.z,lz[0]-u.x)*180/Math.PI;rtCell(u);
  const S=alS(n,k);S.id=u.id;S.q=null;return u;}
function alQTick(){if(!G.al)return;const t=alT();for(const k0 in G.al){const n=+k0;for(const k of ['med','cargo']){const S=G.al[n][k];if(!S.q||S.q.t>t)continue;
  if(!G.nats[n]||!G.nats[n].alive){S.q=null;S.st='ready';continue;}const u=alSpawn(n,k,S.home,S.lz,S.call,'go');alLog(n,`${alNm(k)} 진입`);}}}

/* ---------- 비행 ---------- */
function alFly(u,tx,tz,dt,stop){const M=u.mh,sp=UT[u.type].mv*SPD_K;const dx=tx-u.x,dz=tz-u.z,d=Math.hypot(dx,dz);
  if(d<.05){u.x=tx;u.z=tz;M.v=0;u.air.vx=0;u.air.vz=0;rtCell(u);return 0;}
  let v=Math.min(sp,(M.v||0)+dt*sp*.6);if(stop)v=Math.min(v,Math.max(.25,Math.sqrt(2*1.2*d)));M.v=v;const st=Math.min(d,v*dt);u.x+=dx/d*st;u.z+=dz/d*st;u.air.vx=dx/d*v;u.air.vz=dz/d*v;
  const want=Math.atan2(dz,dx)*180/Math.PI;let dd=want-(u.hd??want);while(dd>180)dd-=360;while(dd<-180)dd+=360;u.hd=(u.hd??want)+Math.max(-80*dt,Math.min(80*dt,dd));u.face=u.hd;
  u.x=Math.min(N+3,Math.max(-3,u.x));u.z=Math.min(N+3,Math.max(-3,u.z));if(u.x>=0&&u.z>=0&&u.x<N&&u.z<N)rtCell(u);return d-st;}
const alOut=u=>u.x<=.02||u.z<=.02||u.x>=N-.02||u.z>=N-.02;
const alGround=u=>{const p=u.mh&&u.mh.ph;return p==='desc'||p==='ground'||p==='sling'||p==='up'||p==='spool'||p==='lift'||p==='land'||p==='desc2'||p==='unload';};
/* 뒤쪽(헬기장 쪽) 대기 지점 */
function alHoldPt(u){const M=u.mh;const hx=M.home.x,hz=M.home.z;const dx=hx-M.lz[0],dz=hz-M.lz[1],d=Math.hypot(dx,dz)||1;
  return [Math.min(N-.5,Math.max(.5,M.lz[0]+dx/d*AL.holdBack)),Math.min(N-.5,Math.max(.5,M.lz[1]+dz/d*AL.holdBack))];}
/* 병원: 우리 종합병원 거점 헬기장(쓸 수 있으면) 가운데 가장 가까운 곳, 없으면 후방 */
function alDest(u){const n=u.nat;let best=null,bd=1e9;
  if(typeof objOn==='function'&&objOn()&&typeof objsOf==='function')for(const o of objsOf(n,'hosp')){const i=G.objs.indexOf(o);
    if(typeof ohpIs==='function'&&ohpIs(o)&&typeof ohpUsable==='function'&&!ohpUsable(n,i))continue;
    let x=o.c+.5,z=o.r+.5;if(typeof ohpIs==='function'&&ohpIs(o)){const g=ohpGeo(i);x=g.x;z=g.z;}const d=Math.hypot(x-u.x,z-u.z);if(d<bd){bd=d;best={k:'hosp',x,z,oi:i};}}
  // 2026-12-20 한서 "의무후송헬기 환자집결지에 사람 내려놓기": 병원 헬기장이 더 가깝지 않으면 우리 환자집결지 곁 착륙 지대에 내린다.
  //   환자집결지 착륙 지대에 적이 붙었으면(뜨거우면) 예전처럼 후방 병원(지도 밖)으로.
  const lz=typeof ccpLzOf==='function'?ccpLzOf(n):null;
  if(lz&&!alHot(n,lz[0],lz[1])){const c=ccpBase(n);const dz=Math.hypot(lz[0]-u.x,lz[1]-u.z);if(!best||bd>dz)return {k:'ccp',x:lz[0],z:lz[1],cx:c.x,cz:c.z};}
  if(best)return best;const e=airEdge(n,u.x,u.z);return {k:'edge',x:e[0],z:e[1]};}
function alAbort(u,why){const M=u.mh;if(why)alLog(u.nat,`${alNm(M.k)} ${why}`);
  if(alGround(u)&&M.ph!=='spool'&&M.ph!=='lift'){M.ph='up';M.T=alT()+AL.lift*.7;M.after=M.k==='med'&&M.load.length?'xfer':'rtb';return;}
  M.ph=M.k==='med'&&M.load.length?'xfer':'rtb';if(M.ph==='xfer')M.dest=alDest(u);}

/* ---------- 의무후송: 싣기 ---------- */
function alLoadOne(u){const M=u.mh,n=u.nat;if(M.load.length>=AL.med.cap)return false;let best=null,bd=AL.med.pickR;
  for(const o of G.alLz||[]){if(o.n!==n)continue;const d=Math.hypot(o.x-u.x,o.z-u.z);if(d<bd+.4){G.alLz=G.alLz.filter(q=>q!==o);M.load.push({u:o.u,i:o.i,w:o.w});return true;}}
  for(const o of G.cas||[]){if(o.nat!==n)continue;const d=Math.hypot(o.x-u.x,o.z-u.z);if(d<bd){bd=d;best={o};}}
  for(const s of G.units){if(s.nat!==n||!s.ws||UT[s.type].cls!=='inf')continue;const Mn=menOf(s);for(const m of Mn){const w=s.ws[m.i];if(!w||w.s!=='hw'||w.y)continue;const d=Math.hypot(m.x-u.x,m.z-u.z);if(d<bd){bd=d;best={s,m,w};}}}
  if(!best)return false;
  if(best.o){G.cas=G.cas.filter(q=>q!==best.o);best.o.a=1;M.load.push({u:null,i:null,w:best.o});}
  else{const {s,m,w}=best;w.s='evac';w.a=1;delete w.y;M.load.push({u:s.id,i:m.i,w});manFlags(s,m);casSync(s,null);s.mor=Math.min(100,(s.mor||70)+6);
    const S=casStats(n);S.evac++;if(typeof wiaDn==='function')wiaDn(S);}
  return true;}
/* 아직 올 부상자가 있나: 이 헬기로 오는 후송조, 둘레 6칸의 쓰러진 중상자 */
function alMore(u){const n=u.nat;if((G.evac||[]).some(p=>p.nat===n&&p.ph==='out'&&Math.hypot(p.x-u.x,p.z-u.z)<6))return true;
  if((G.cas||[]).some(o=>o.nat===n&&Math.hypot(o.x-u.x,o.z-u.z)<AL.med.pickR))return true;
  if((G.alLz||[]).some(o=>o.n===n&&Math.hypot(o.x-u.x,o.z-u.z)<AL.med.pickR+.4))return true;
  return G.units.some(s=>s.nat===n&&s.ws&&Math.hypot(s.x-u.x,s.z-u.z)<6&&s.ws.some(w=>w.s==='hw'&&!w.y));}
/* 후송조가 업고 온 부상자를 받는다(05m medSites/medAdmit에 끼움) */
// 헬기를 부르면 분대는 멀리 환자집결지까지 업고 가지 않고 착륙 지대(LZ)로 데려와 기다린다(의무후송 요청 뒤 LZ 확보).
{const _ms=medSites;medSites=function(n,amb){const out=_ms.apply(this,arguments);if(AL.off||amb===false||!G||!G.units)return out;
  for(const u of G.units)if(u.nat===n&&u.type==='medh'&&u.mh&&u.mh.ph==='ground'&&u.mh.load.length<AL.med.cap)out.push({k:'mh',x:u.x,z:u.z,id:'h'+u.id,u:u.id});
  const S=G.al&&G.al[n]&&G.al[n].med;if(S&&S.st==='out'&&S.lz&&!S.hold&&!out.some(o=>o.k==='mh'))out.push({k:'lz',x:S.lz[0],z:S.lz[1],id:'lz'+n});
  return out;};}
{const _ma=medAdmit;medAdmit=function(c,p,cw){const uid=p.cas&&p.cas.u!=null?p.cas.u:null,ci=p.cas?p.cas.i:null;
  if(c&&c.k==='mh'){const h=G.units.find(z=>z.id===c.u);
    if(h&&h.mh&&h.mh.ph==='ground'){cw.a=1;h.mh.load.push({u:uid,i:ci,w:cw});h.mh.lt=alT();return;}
    c={k:'base',...ccpBase(p.nat)};}
  if(c&&c.k==='lz'){cw.a=1;(G.alLz=G.alLz||[]).push({n:p.nat,u:uid,i:ci,w:cw,x:c.x+(Math.random()-.5)*.5,z:c.z+(Math.random()-.5)*.5});return;}
  return _ma(c,p,cw);};}
// 헬기가 오지 않게 되면 LZ에서 기다리던 부상자는 구급차·트럭으로 환자집결지에 간 것으로
function alLzFlush(){if(!G.alLz||!G.alLz.length)return;G.alLz=G.alLz.filter(o=>{const S=alS(o.n,'med');if(S.st==='out')return true;medQueue(o.n,{k:'base',...ccpBase(o.n)},o.u,o.i);return false;});}
MED.mh={p:.25,t:90,n:'의무후송 헬기'};
function alDeliver(u,dest){const M=u.mh,n=u.nat;if(!M.load.length)return;const c=dest&&dest.k==='hosp'?{k:'hosp',x:dest.x,z:dest.z,oi:dest.oi}:dest&&dest.k==='ccp'?{k:'air',x:dest.cx,z:dest.cz}:{k:'air',...ccpBase(n)};
  // 환자집결지에 내리면 비행 의무병이 처치한 채로 넘긴다(회복 확률·시간은 항공 후송과 같고, 환자는 환자집결지 들것에 눕는다)
  for(const l of M.load)medQueue(n,c,l.u,l.i);alLog(n,`의무후송 헬기 부상자 ${M.load.length}명을 ${c.k==='hosp'?(G.objs[c.oi]?G.objs[c.oi].name:'병원'):dest&&dest.k==='ccp'?'환자집결지':AL.air.n}에 ${dest&&dest.k==='ccp'?'내려놓음':'넘김'}`);
  if(dest&&dest.k==='ccp'){const S=casStats(n);S.ccpAir=(S.ccpAir||0)+M.load.length;}
  const S=casStats(n);S.airEvac=(S.airEvac||0)+M.load.length;M.lastN=M.load.length;M.load=[];if(typeof tacN==='function')tacN('alMedevac');}

/* ---------- 보급: 헬기 보급점 ---------- */
function alDrop(u){const n=u.nat;G.hcache=G.hcache||[];const C=AL.cargo;const o={id:'hc'+(G._hcId=(G._hcId||0)+1),n,x:u.x,z:u.z,ld:C.ld,fu:C.fu,t:alT()};G.hcache.push(o);
  while(G.hcache.filter(q=>q.n===n).length>3){const i=G.hcache.findIndex(q=>q.n===n);G.hcache.splice(i,1);}
  alLog(n,'보급 헬기 짐 내려놓음 — 헬기 보급점(탄약·연료)');if(typeof pushToast==='function')pushToast(n,'! 헬기 보급 도착',u.x,u.z,'ally');if(typeof tacN==='function')tacN('alDrop');bump();return o;}
function alCacheTick(dt){if(!G.hcache||!G.hcache.length)return;const C=AL.cargo;
  for(const o of G.hcache){
    // 노획: 적 지상 부대가 바로 곁에 있고 아군이 2.5칸 안에 없으면
    const foe=G.units.find(e=>e.nat!==o.n&&hostile(e.nat,o.n)&&!UT[e.type].fly&&e.hp>0&&Math.hypot(e.x-o.x,e.z-o.z)<.8);
    if(foe&&!G.units.some(u=>u.nat===o.n&&!UT[u.type].fly&&Math.hypot(u.x-o.x,u.z-o.z)<2.5)){const was=o.n;o.n=foe.nat;
      if(!isAI(was)||!isAI(foe.nat)||!G.fog||G.viewer===was||G.viewer===foe.nat)L(`${natName(foe.nat)} ${natName(was)} 헬기 보급점 노획`);}
    for(const u of G.units){if(u.nat!==o.n||UT[u.type].fly||u.hp<=0)continue;if(Math.hypot(u.x-o.x,u.z-o.z)>C.R)continue;
      const M=amMax(u);if(M&&o.ld>0&&amOf(u)<M){const need=(M-u.am)/M,take=Math.min(need,C.amRate*dt,o.ld);u.am=Math.min(M,u.am+take*M);o.ld-=take;}
      if(typeof fuCap==='function'){const F=fuCap(u);if(F&&o.fu>0&&fuOf(u)<F&&!(u.path&&u.path.length)){const add=Math.min(F-u.fu,C.fuRate*dt,o.fu);u.fu+=add;o.fu-=add;}}
      if(u.type==='sup'&&u.cargo!=null&&u.cargo<CARGO&&o.ld>0){const add=Math.min(CARGO-u.cargo,C.cargoRate*dt,o.ld*8);u.cargo+=add;o.ld-=add/8;}
      if(u.type==='fuel'&&u.fcar!=null&&typeof FUEL==='object'&&u.fcar<FUEL.cargo&&o.fu>0){const add=Math.min(FUEL.cargo-u.fcar,C.fuRate*2*dt,o.fu);u.fcar+=add;o.fu-=add;}}}
  G.hcache=G.hcache.filter(o=>o.ld>.02||o.fu>1);}
// 포탄·폭탄이 바로 곁에 떨어지면 연료 주머니가 터진다
function alCacheBlast(x,z,R){if(!G||!G.hcache||!G.hcache.length)return;const keep=[];
  for(const o of G.hcache){if(Math.hypot(o.x-x,o.z-z)<=Math.max(.5,R||0)){if(o.fu>50&&typeof ignite==='function')try{ignite(Math.floor(o.z),Math.floor(o.x));}catch(e){}
      if(FXH.hcacheBoom)try{FXH.hcacheBoom(o);}catch(e){}alLog(o.n,'헬기 보급점 피격 — 연료 주머니 폭발');continue;}keep.push(o);}
  G.hcache=keep;}
regHook('shellBoom',7110,'airlift-cache',(s,x,z)=>{try{alCacheBlast(x,z,.6);}catch(e){alErr(e);}});
if(typeof jetDrop==='function'){const _jd=jetDrop;jetDrop=function(j){const r=_jd.apply(this,arguments);try{alCacheBlast(j.c+.5,j.r+.5,1.2);}catch(e){alErr(e);}return r;};}

/* ---------- 한 대의 매 틱 ---------- */
function alTick(u,dt){const M=u.mh,t=alT(),n=u.nat,A=u.air;u.path=[];u.tgt=null;
  {const S=alS(n,M.k);S.lz=M.lz;S.hold=M.ph==='hold'||(M.ph!=='go'&&M.ph!=='desc'&&M.ph!=='ground'&&M.ph!=='spool'&&M.ph!=='lift');}
  if(A.leave&&!M.left){M.left=1;if(!['rtb','land','xfer','desc2','unload'].includes(M.ph))alAbort(u,'피격 — 임무 버리고 이탈');}
  switch(M.ph){
  case 'spool':u.face=u.hd=M.home.hd??u.hd;if(t>=M.T){M.ph='lift';M.T=t+AL.lift;}return;
  case 'lift':if(t>=M.T){M.ph=M.after||'go';M.after=null;M.v=0;}return;
  case 'go':{const [lx,lz]=M.lz;const d=Math.hypot(lx-u.x,lz-u.z);
    if(d<4&&(M._ck||0)<=t){M._ck=t+1;if(alHot(n,lx,lz)){const alt=alLZ(n,M.call[0],M.call[1],1);if(alt&&Math.hypot(alt[0]-lx,alt[1]-lz)>.6){M.lz=alt;alLog(n,`${alNm(M.k)} 착륙 지대 변경 — 적 가까움`);}
        else{M.ph='hold';M.hold=t;M.hp=alHoldPt(u);alLog(n,`${alNm(M.k)} 착륙 지대 위험 — 뒤에서 대기`);return;}}}
    A.cx=M.lz[0];A.cz=M.lz[1];const left=alFly(u,M.lz[0],M.lz[1],dt,1);if(left<.03){if(M.k==='med'){M.ph='desc';M.T=t+AL.desc;}else{M.ph='sling';M.T=t+AL.cargo.sling;alLog(n,'보급 헬기 제자리 비행 — 짐 내림');}}return;}
  case 'hold':{alFly(u,M.hp[0],M.hp[1],dt,1);if((M._ck||0)>t)return;M._ck=t+2;
    const alt=alHot(n,M.lz[0],M.lz[1])?alLZ(n,M.call[0],M.call[1],1):M.lz;if(alt){M.lz=alt;M.ph='go';alLog(n,`${alNm(M.k)} 착륙 지대 확보 — 진입`);return;}
    if(t-M.hold>AL.holdMax)alAbort(u,'착륙 지대가 식지 않아 돌아감');return;}
  case 'desc':if(alHot(n,u.x,u.z)&&t<M.T-.5){M.ph='hold';M.hold=M.hold||t;M.hp=alHoldPt(u);alLog(n,'의무후송 헬기 착륙 중 적 사격 — 복행');return;}
    if(t>=M.T){M.ph='ground';M.T=t;M.g0=t;M.lt=t;alLog(n,'의무후송 헬기 착륙 — 부상자 탑승');}return;
  case 'ground':{if(t-(u._hitT??-99)<1.5||hotAt(n,u.x,u.z,2.5)){alAbort(u,'착륙 지대 적 사격 — 긴급 이륙');return;}
    if(t>=M.T&&M.load.length<AL.med.cap){if(alLoadOne(u)){M.T=t+AL.med.load;M.lt=t;}}
    const full=M.load.length>=AL.med.cap,g=t-M.g0;const idle=!alMore(u)&&t-(M.lt||M.g0)>3;
    if(g>=AL.med.grMax||(g>=AL.med.grMin&&(full||idle))){M.ph='up';M.T=t+AL.lift;M.after=M.load.length?'xfer':'rtb';M.dest=alDest(u);
      alLog(n,M.load.length?`의무후송 헬기 이륙 — 부상자 ${M.load.length}명`:'의무후송 헬기 이륙 — 실을 부상자 없음');}
    return;}
  case 'sling':if(t>=M.T){alDrop(u);M.ph='rtb';M.v=0;}return;
  case 'up':if(t>=M.T){M.ph=M.after||'rtb';M.after=null;M.v=0;if(M.ph==='xfer'&&!M.dest)M.dest=alDest(u);}return;
  case 'xfer':{const D=M.dest||(M.dest=alDest(u));const stop=D.k!=='edge';const left=alFly(u,D.k==='edge'?D.x+(D.x<1?-6:D.x>N-1?6:0):D.x,D.k==='edge'?D.z+(D.z<1?-6:D.z>N-1?6:0):D.z,dt,stop);
    if(D.k!=='edge'&&left<.03){M.ph='desc2';M.T=t+AL.desc;return;}
    if(D.k==='ccp'&&left<4&&(M._ck||0)<=t){M._ck=t+1;if(alHot(n,D.x,D.z)){M.dest=alDest(u);if(M.dest.k==='ccp'){const e=airEdge(n,u.x,u.z);M.dest={k:'edge',x:e[0],z:e[1]};}alLog(n,'의무후송 헬기 환자집결지에 적 — 후방 병원으로');}}
    if(D.k==='edge'&&alOut(u)){alDeliver(u,D);alGone(u);}return;}
  case 'desc2':if(t>=M.T){M.ph='unload';const k=M.load.length;M.T=t+(M.dest&&M.dest.k==='ccp'?AL.unl.t0+Math.ceil(k/AL.unl.teams)*AL.unl.per:4);M.u0=t;}return;
  case 'unload':if(t>=M.T){alDeliver(u,M.dest);M.ph='up';M.T=t+AL.lift;M.after='rtb';}return;
  case 'rtb':{const H=M.home;if(H.k==='pad'&&!alPadOk(u))H.k='edge';
    if(H.k==='pad'){const left=alFly(u,H.x,H.z,dt,1);if(left<.03){const want=H.hd??u.hd;let dd=want-u.hd;while(dd>180)dd-=360;while(dd<-180)dd+=360;const st=Math.max(-60*dt,Math.min(60*dt,dd));u.hd+=st;u.face=u.hd;if(Math.abs(dd-st)<1){M.ph='land';M.T=t+AL.desc;}}return;}
    const e=airEdge(n,u.x,u.z);alFly(u,e[0]+(e[0]<1?-6:e[0]>N-1?6:0),e[1]+(e[1]<1?-6:e[1]>N-1?6:0),dt,0);if(alOut(u)){if(M.load.length)alDeliver(u,{k:'edge'});alGone(u);}return;}
  case 'land':if(t>=M.T){alLog(n,`${alNm(M.k)} 헬기장 착륙 — 정비·급유`);alGone(u);}return;}}
function alPadOk(u){const F=typeof ohpFarpReal==='function'?ohpFarpReal(u.nat):(typeof farpUp==='function'&&farpUp(u.nat)?farpF(u.nat):null);return !!F&&F.id===u.mh.home.f;}
/* 임무 끝: 기체를 지도에서 치운다(격추가 아님) */
function alGone(u){const M=u.mh,S=alS(u.nat,M.k);S.st='turn';S.id=null;S.t=alT()+AL[M.k].turn+(M.home.k==='edge'?12:0);S.last=M.home.k;airRemove(u);}
// 부서지면: 실린 환자도 죽고, 교체 기체는 늦게 온다
{const _k=kill;kill=function(u,by){if(u&&u.mh&&(u.mh.k==='med'||u.mh.k==='cargo')&&G.units.includes(u)){   // u.mh는 쥐구멍 파기(05n-under)도 쓴다: 후송·보급 헬기만
const M=u.mh;const S=alS(u.nat,M.k);S.st='lost';S.id=null;S.t=alT()+AL.lost;
    if(M.load.length){const C=casStats(u.nat);for(const l of M.load){C.dow++;C.kia++;if(typeof wiaDn==='function')wiaDn(C);const s=l.u!=null?G.units.find(z=>z.id===l.u):null;
        if(s&&s.ws&&s.ws[l.i]&&s.ws[l.i].s==='evac'){s.ws[l.i].s='kia';const m=s._men&&s._men[l.i];if(m){m.x=u.x;m.z=u.z;manFlags(s,m);}}}
      L(`${natName(u.nat)} 의무후송 헬기 격추 — 실린 부상자 ${M.load.length}명 사망`);M.load=[];}
    else L(`${natName(u.nat)} ${alNm(M.k)} 격추`);}
  return _k.apply(this,arguments);};}
// 날아다니는 것 처리(05f airTick → gunshipTick)에 끼운다
{const _g=gunshipTick;gunshipTick=function(u,dt){if(u&&u.mh){try{alTick(u,dt);}catch(e){alErr(e);}return;}return _g.apply(this,arguments);};}
// 땅에 있거나 낮게 떠 있으면 더 잘 맞는다
{const _a=airAcc;airAcc=function(a,d,dd){const k=_a.apply(this,arguments);if(d&&d.mh&&alGround(d))return Math.min(.9,k*AL.hitK);return k;};}
// 사람이 옮기라고 해도 임무를 한다(경로는 매 틱 비운다). 맞으면 기억
{const _h=harm;harm=function(u,amt){if(u&&u.mh)u._hitT=alT();return _h.apply(this,arguments);};}

/* ---------- 지원 버튼 ---------- */
if(typeof OHP_K==='object'){OHP_K.delete('airdrop');OHP_K.delete('medevac');}
const AL_SUP={medevac:'med',airdrop:'cargo'};
SUP.medevac=Object.assign(SUP.medevac||{},{n:'의무후송 헬기',cost:AL.med.cost,rad:0,air:1,cdK:'alMedT',cd:AL.med.cd,off:null,fn:(n,r,c)=>AL.off?siloQueueHeli(n,'medevac',r,c):alCall(n,'med',r,c)});
SUP.airdrop=Object.assign(SUP.airdrop||{},{n:'보급 헬기',cost:AL.cargo.cost,rad:0,air:1,cdK:'alCarT',cd:AL.cargo.cd,off:null,fn:(n,r,c)=>AL.off?siloQueueHeli(n,'airdrop',r,c):alCall(n,'cargo',r,c)});
const AL_DESC={medevac:'적십자 의무후송 헬기가 둘레의 식은 착륙 지대에 내려 중상자를 싣고(들것 6) 병원으로 날아감. 적이 가까우면 뒤에서 기다림. 땅에 있는 동안 무방비',
  airdrop:'보급 헬기(치누크)가 탄약 팔레트·연료 주머니를 매달고 와 제자리 비행으로 내려놓음. 둘레 1.4칸 아군이 탄약·연료를 채움'};
for(const k in AL_DESC){const S=SUP[k];Object.defineProperty(S,'desc',{configurable:true,enumerable:true,get(){try{if(G&&G.viewer!=null){const w=alWhy(G.viewer,AL_SUP[k]);if(w)return w;}}catch(e){}return AL_DESC[k];},set(v){}});}
{const _hw=heliWhy;heliWhy=function(){if(AL._by)return '';return _hw.apply(this,arguments);};}
{const _gw=gearWhy;gearWhy=function(n,k){if(!AL.off&&AL_SUP[k])return alWhy(n,AL_SUP[k]);return _gw.apply(this,arguments);};}
regWrap('canSupport',7010,'airlift',(next,n,kind,r,c)=>{const k=AL_SUP[kind];if(AL.off||!k)return next(n,kind,r,c);
  AL._by=1;let ok;try{ok=next(n,kind,r,c);}finally{AL._by=0;}if(!ok)return false;if(alWhy(n,k))return false;
  return !!alLZ(n,c+.5,r+.5,0);});

/* ---------- AI·부관: 알아서 부른다 ---------- */
function alMedNeed(n){const pts=[];
  for(const s of G.units){if(s.nat!==n||!s.ws||UT[s.type].cls!=='inf')continue;for(const m of menOf(s)){const w=s.ws[m.i];if(w&&w.s==='hw'&&!w.y)pts.push([m.x,m.z]);}}
  for(const o of G.cas||[])if(o.nat===n)pts.push([o.x,o.z]);
  for(const p of G.evac||[])if(p.nat===n&&p.ph==='out')pts.push([p.x,p.z]);
  let best=null,bs=0;for(const p of pts){let k=0;for(const q of pts)if(Math.hypot(q[0]-p[0],q[1]-p[1])<2.5)k++;
    const f=ccpOf(n,p[0],p[1],false);const far=Math.hypot(f.x-p[0],f.z-p[1]);if(far<8)continue;if(k<2&&far<20)continue;
    if(G.units.some(a=>a.type==='amb'&&a.nat===n&&Math.hypot(a.x-p[0],a.z-p[1])<4))continue;
    const s=k+far*.05;if(s>bs){bs=s;best=p;}}
  return best;}
function alCargoNeed(n){const pts=[];const dp=depotOf(n);
  for(const u of G.units){if(u.nat!==n||UT[u.type].fly||u.hp<=0)continue;const low=(amMax(u)&&amFrac(u)<.3)||(typeof fuFrac==='function'&&fuCap(u)&&fuFrac(u)<.25);if(!low)continue;
    if(Math.hypot(u.x-dp.x,u.z-dp.z)<12)continue;if(G.units.some(s=>s.nat===n&&(s.type==='sup'||s.type==='fuel')&&Math.hypot(s.x-u.x,s.z-u.z)<6))continue;
    if((G.hcache||[]).some(o=>o.n===n&&Math.hypot(o.x-u.x,o.z-u.z)<4))continue;pts.push([u.x,u.z]);}
  let best=null,bs=1;for(const p of pts){let k=0;for(const q of pts)if(Math.hypot(q[0]-p[0],q[1]-p[1])<3)k++;if(k>bs){bs=k;best=p;}}
  return best;}
function alAI(n){if(AL.off||G._supOnly)return;const N2=G.nats[n];if(!N2||!N2.alive)return;if(!isAI(n)&&N2.autoBuy===false)return;const t=alT();
  if((N2._alT||0)>t)return;N2._alT=t+3;if(typeof WX==='object'&&WX[G.wx]&&WX[G.wx].noAir)return;
  for(const [kind,k,need] of [['medevac','med',alMedNeed],['airdrop','cargo',alCargoNeed]]){if(alWhy(n,k))continue;if(N2.cp<SUP[kind].cost+(k==='med'?1:3))continue;
    const p=need(n);if(!p)continue;const lz=alLZ(n,p[0],p[1],1);if(!lz)continue;const r=Math.floor(lz[1]),c=Math.floor(lz[0]);
    if(support(n,kind,r,c))return;}}
regWrap('aiThink',125,'support:06zu-airlift',function(_ai,n){if(!G.over)try{alAI(n);}catch(e){alErr(e);}return _ai(n);});

/* ---------- 매 틱 ---------- */
regHook('rtTick',7010,'airlift',dt=>{if(!alOn()||G.over)return;try{alQTick();alCacheTick(dt);alLzFlush();if(G.al)for(const k in G.al)for(const kk of ['med','cargo'])alTickS(+k,kk);}catch(e){alErr(e);}});
