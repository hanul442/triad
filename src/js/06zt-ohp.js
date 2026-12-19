/* ===================== 거점 헬기장 쓰기 (2026-12-19) =====================
   한서 "거점에 헬리장 있으면 쓸 수 있게 해 주면 안 됨?".
   헬기장이 그려진 거점(헬기장·산악 헬기장·병원 옥상/마당 헬기장·산악 구조대·비행장 계류장)을 가진 세력은 그 패드를 '전진 헬기장'으로 쓴다.
   - 공격헬기: 임무가 끝나면 헬기 전진기지(FARP)와 우리 거점 헬기장 가운데 가까운 곳에 내려앉아 재무장·급유하고, 다음 출격도 거기서 뜬다.
     거점 헬기장엔 탄약이 쌓여 있지 않으므로 보급 트럭이 곁(2.5칸)에 없으면 재무장이 1.5배 걸린다.
     세워 둔 거점을 적에게 빼앗기면 거기 서 있던 헬기를 잃는다.
   - 수송헬기(헬기 투입·공중 보급·의무 후송): 목표에 더 가까운 쪽(FARP 또는 거점 헬기장)에서 뜨고 거기로 돌아온다.
   - FARP가 아직 없거나 부서졌어도 거점 헬기장이 있으면 헬기 지원을 부를 수 있다.
   - 헬기 증원: 보병 증원을 거점 헬기장 둘레 빈 땅(길·광장·공원)에 내릴 수 있다. 수송헬기가 FARP(또는 다른 거점 헬기장)에서 실어 나르며,
     오는 길에 격추되면 분대도 잃는다. 수송헬기가 다른 임무 중이면 못 한다.
   - 쓸 수 없는 때: 거점이 고립됐거나, 패드 4칸 안에 보이는 적 지상 부대가 있거나, 잔해가 됐을 때.
   AI도 같은 규칙으로 자동으로 쓴다(지원 부를 때·증원 자리 고를 때). 거점을 고를 때 헬기장 거점에 점수를 더 준다.
   구현: 06zg-gear의 헬기장 기계(farpF·farpSlots·padHd)를 그대로 쓰려고, 거점 헬기장 쪽을 고른 동안만 baseF/baseUp이
   거점 패드로 만든 '임시 헬기장'을 돌려준다(OHP_FAKE). 끄기: OHP.off=1. */
const OHP={off:0,arch:new Set(['helipad','hospital','rescue','apron']),safe:4,lzR:2,rearmK:1.5,supR:2.5,aiw:3};
let OHP_FAKE=null;
const ohpNm=o=>/헬기장/.test(o.name)?o.name:o.name+' 헬기장';
/* 거점이 헬기장 거점인가(화면 원형과 같은 표: 07l2 lmkOf) */
function ohpIs(o){if(!o)return false;const a=typeof lmkOf==='function'?lmkOf(o):null;if(!a||!OHP.arch.has(a))return false;
  const x=G.map[o.r]&&G.map[o.r][o.c];if((a==='rescue'||a==='apron')&&x&&x.t==='bldg')return false;   // 산악 구조대·계류장이 건물 칸이면 패드가 없다
  return true;}
/* 패드 자리: 화면 모형(07l2)과 같은 곳. 옥상 패드면 roof=1 */
function ohpGeo(i){G._ohpG=G._ohpG||{};const o=G.objs[i];const x=G.map[o.r][o.c];const k=o.r+','+o.c+','+(o.fp?o.fp.r0+'.'+o.fp.c0+'.'+o.fp.r1+'.'+o.fp.c1:'')+','+x.t;
  const c0=G._ohpG[i];if(c0&&c0.k===k)return c0;
  const fp=o.fp||{r0:o.r,r1:o.r,c0:o.c,c1:o.c};const W=fp.c1-fp.c0+1,D=fp.r1-fp.r0+1;const [fr,fc]=typeof v3LmFront==='function'?v3LmFront(o.r,o.c,fp):[1,0];const fa=Math.atan2(fr,fc);
  const LX=(fr?D:W)/2,LZ=(fr?W:D)/2;const bl=x.t==='bldg';const a=lmkOf(o);let lx=0,lz=0;
  if(a==='helipad')lx=bl?0:.15;else if(a==='hospital'){lx=bl?0:Math.max(.1,LX-.45);}else if(a==='rescue'){lx=LX-.32;lz=LZ-.32;}
  const th=-fa,cs=Math.cos(th),sn=Math.sin(th);const cx=(fp.c0+fp.c1+1)/2,cz=(fp.r0+fp.r1+1)/2;
  const px=cx+lx*cs+lz*sn,pz=cz-lx*sn+lz*cs;const roof=bl;
  // 헬기 세 대 자리: 패드 + 둘레 빈 땅(회전날개 약 1.2칸이 닿지 않게 1.3칸 넘게 떨어뜨림)
  const pr=Math.floor(pz),pc=Math.floor(px);const blk=bl?x.blk:null;
  const ok=(X,Z)=>{const r=Math.floor(Z),c=Math.floor(X);if(!inb(r,c))return false;const y=G.map[r][c];if(y.t==='water'||y.t==='rubble')return false;
    if(roof)return y.t==='bldg'&&y.blk!=null&&y.blk===blk&&Math.abs((y.f||1)-(x.f||1))<1;return y.t!=='bldg';};
  const P=[[px,pz]];const C=[];for(const R of [1.35,1.7,2.1,2.6])for(let j=0;j<12;j++){const t=j/12*6.283+fa;C.push([px+Math.cos(t)*R,pz+Math.sin(t)*R]);}
  for(const q of C){if(P.length>=3)break;if(!ok(q[0],q[1]))continue;if(P.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.3))continue;P.push(q);}
  if(roof)for(const q of C){if(P.length>=3)break;const r=Math.floor(q[1]),c=Math.floor(q[0]);if(!inb(r,c)||G.map[r][c].t==='bldg'||G.map[r][c].t==='water')continue;if(P.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.3))continue;P.push(q);}   // 옥상이 좁으면 곁 빈 땅
  while(P.length<3)P.push([px+(P.length===1?.6:-.6),pz]);
  return G._ohpG[i]={k,i,x:px,z:pz,roof,ry:fa,slots:P,pr,pc};}
/* 보이는 적 지상 부대가 패드 가까이 있나 */
function ohpThreat(n,x,z){const V=G.fog&&typeof visSet==='function'?visSet(n):null;
  for(const e of G.units){if(e.nat===n||e.hp<=0||UT[e.type].fly)continue;if(Math.hypot(e.x-x,e.z-z)>=OHP.safe)continue;if(V&&!V.has(key(e.r,e.c)))continue;if(typeof allied==='function'&&allied(n,e.nat))continue;return true;}return false;}
/* 세력 n이 지금 쓸 수 있는 거점 헬기장들 */
function ohpOwn(o,n){const x=G.map[o.r][o.c];return x.owner===n&&x.t!=='rubble'&&!o.ruin;}   // 시설이 다 부서지면(05o5 o.ruin) 헬기장도 못 씀
function ohpUsable(n,i){const o=G.objs[i];if(!o||!ohpIs(o)||!ohpOwn(o,n))return false;if(typeof objIso==='function'&&objIso(o))return false;const g=ohpGeo(i);return !ohpThreat(n,g.x,g.z);}
function ohpPads(n){if(OHP.off||!G||!G.objs)return [];const out=[];G.objs.forEach((o,i)=>{if(ohpIs(o)&&ohpUsable(n,i))out.push(ohpGeo(i));});return out;}
/* 거점 패드로 만든 임시 헬기장(06zg가 FARP처럼 다룬다) */
function ohpFake(n,i){const g=ohpGeo(i);const ry=-g.ry;const f={id:-1000-i,k:'farp',nat:n,x:g.x,z:g.z,ry,prog:1,base:1,ohp:i,len:.5};
  const kk=f.x+','+f.z+','+(f.ry||0);f._slots={k:kk,p:g.slots};f._padClr=kk;return f;}
function ohpWith(f,fn){const keep=OHP_FAKE;OHP_FAKE=f;try{return fn();}finally{OHP_FAKE=keep;}}
{const _bf=baseF;baseF=function(n,k){if(OHP_FAKE&&k==='farp'&&n===OHP_FAKE.nat)return OHP_FAKE;return _bf.apply(this,arguments);};}
{const _bu=baseUp;baseUp=function(n,k){if(OHP_FAKE&&k==='farp'&&n===OHP_FAKE.nat)return true;return _bu.apply(this,arguments);};}
/* 진짜 FARP가 떠 있나(임시 헬기장 말고) */
function ohpFarpReal(n){if(OHP_FAKE)return ohpWith(null,()=>ohpFarpReal(n));return typeof farpUp==='function'&&farpUp(n)?farpF(n):null;}
/* (x,z)에 가장 가까운 헬기장: FARP면 null, 거점 패드면 임시 헬기장, 아무것도 없으면 null(원래대로) */
function ohpPick(n,x,z,skip){if(OHP.off||!G||!G.base||!G.base[n])return null;const F=ohpFarpReal(n);const dF=F?Math.hypot(F.x-x,F.z-z):1e9;
  let best=null,bd=dF-1;for(const g of ohpPads(n)){if(skip!=null&&g.i===skip)continue;const d=Math.hypot(g.x-x,g.z-z);if(d<bd){bd=d;best=g;}}
  return best?ohpFake(n,best.i):null;}
/* 공격헬기가 세워져 있는 거점 패드(있으면 거기서 뜬다) */
function ohpAtkAt(n){const S=gearS(n).atk;const at=S.at||{};for(const id in at){const i=at[id].i;if(i!=null&&G.objs[i]&&ohpOwn(G.objs[i],n))return i;}return null;}
function ohpSrc(n,kind,r,c){if(OHP.off||typeof gearS!=='function'||!G.base||!G.base[n])return null;
  if(kind==='gunship'){const i=ohpAtkAt(n);if(i!=null)return ohpFake(n,i);}
  return ohpPick(n,c+.5,r+.5);}
const OHP_K=new Set(['gunship','heli','airdrop','medevac']);
regWrap('canSupport',7005,'ohp',(next,n,kind,r,c)=>{if(OHP.off||!OHP_K.has(kind))return next(n,kind,r,c);const f=ohpSrc(n,kind,r,c);return f?ohpWith(f,()=>next(n,kind,r,c)):next(n,kind,r,c);});
regWrap('support',7005,'ohp',(next,n,kind,r,c)=>{if(OHP.off||!OHP_K.has(kind))return next(n,kind,r,c);const f=ohpSrc(n,kind,r,c);
  const S=typeof gearS==='function'&&G.base&&G.base[n]?gearS(n):null;const ids=kind==='gunship'?new Set(G.units.map(u=>u.id)):null;
  const ok=f?ohpWith(f,()=>next(n,kind,r,c)):next(n,kind,r,c);if(!ok||!S)return ok;
  try{if(kind==='gunship'){const gs=G.units.filter(u=>!ids.has(u.id)&&u.nat===n&&u.type==='gunship'&&u.air);for(const u of gs){u.air.ohp=f?f.ohp:null;}S.atk.at={};S.atk.ret=null;
      if(f&&gs.length)gearLog(n,`공격헬기 ${gs.length}대 거점 헬기장(${G.objs[f.ohp].name})에서 시동`);}
    else{S.trn.at=f?{i:f.ohp,x:f._slots.p[2][0],z:f._slots.p[2][1]}:null;if(f)gearLog(n,`수송헬기 거점 헬기장(${G.objs[f.ohp].name})에서 이륙 준비`);}}
  catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return ok;});
/* 공격헬기 복귀: 편대가 함께 가장 가까운 헬기장(FARP 또는 거점 헬기장)으로. 고른 곳을 못 쓰게 되면 다시 고른다 */
function ohpHome(u){const A=u.air,n=u.nat,S=gearS(n).atk,t=G.time||0;
  const valid=R=>!!R&&(R.i==null?!!ohpFarpReal(n):ohpUsable(n,R.i));
  if(!valid(S.ret)){const lead=u.wing!=null?G.units.find(o=>o.id===u.wing&&o.air)||u:u;const F=ohpFarpReal(n);let best=F?{i:null,d:Math.hypot(F.x-lead.x,F.z-lead.z)-1}:null;
    for(const g of ohpPads(n)){const d=Math.hypot(g.x-lead.x,g.z-lead.z);if(!best||d<best.d)best={i:g.i,d};}
    S.ret=best?{i:best.i,t}:null;if(best&&best.i!=null&&A.ohp!==best.i)gearLog(n,`공격헬기 거점 헬기장(${G.objs[best.i].name})으로 복귀`);}
  const R=S.ret;if(!R){A.ohp=null;return;}
  if(!A._ohpSet||A.ohp!==R.i){const f=R.i==null?ohpFarpReal(n):ohpFake(n,R.i);if(!f){A.ohp=null;return;}const sl=farpSlots(f);const si=Math.min(1,(S.slot&&S.slot[u.id])??0);
    A.home=[sl[si][0],sl[si][1]];A.phd=padHd(f);A.ohp=R.i;A._ohpSet=1;}}
{const _g=gunshipTick;gunshipTick=function(u,dt){const A=u.air;if(OHP.off||!A||!A.home||typeof gearS!=='function'||!G.base||!G.base[u.nat])return _g(u,dt);
  if(A.leave&&A.ph!=='land'&&A.ph!=='spool'&&A.ph!=='lift'){if(A.ohp!=null&&!ohpUsable(u.nat,A.ohp)){A._ohpSet=0;gearS(u.nat).atk.ret=null;}ohpHome(u);}
  const f=A.ohp!=null&&G.objs[A.ohp]&&ohpOwn(G.objs[A.ohp],u.nat)?ohpFake(u.nat,A.ohp):null;return f?ohpWith(f,()=>_g(u,dt)):_g(u,dt);};}
{const _h=gsHome;gsHome=function(u){const S=gearS(u.nat).atk;S.at=S.at||{};if(u.air&&u.air.ohp!=null)S.at[u.id]={i:u.air.ohp,slot:(S.slot&&S.slot[u.id])??0};else delete S.at[u.id];return _h.apply(this,arguments);};}
/* 재무장: 거점 헬기장엔 쌓인 탄약이 없다 → 보급 트럭이 곁에 없으면 오래 걸린다 */
function ohpTruck(n,i){const g=ohpGeo(i);return G.units.some(u=>u.nat===n&&u.hp>0&&(u.type==='sup'||u.type==='fuel')&&Math.hypot(u.x-g.x,u.z-g.z)<=OHP.supR);}
{const _a=atkTick;atkTick=function(n){const S=gearS(n).atk,st0=S.st;const r=_a.apply(this,arguments);
  if(!OHP.off&&st0==='out'&&S.st==='rearm'){const i=ohpAtkAt(n);if(i!=null){const tk=ohpTruck(n,i);const t=G.time||0;if(!tk)S.t=t+(S.t-t)*OHP.rearmK;
      gearLog(n,`공격헬기 거점 헬기장(${G.objs[i].name})에서 재무장${tk?' — 보급 트럭 곁':' — 보급 트럭이 없어 느림'}`);}}
  return r;};}
{const _t=trnTick;trnTick=function(n){const S=gearS(n).trn,st0=S.st;const r=_t.apply(this,arguments);
  if(!OHP.off&&st0==='out'&&S.st==='rearm'&&S.at&&S.at.i!=null){const t=G.time||0;if(!ohpTruck(n,S.at.i))S.t=t+(S.t-t)*OHP.rearmK;}return r;};}
/* 세워 둔 거점 헬기장을 빼앗기면 거기 서 있던 헬기를 잃는다 */
function ohpOverrun(n){const S=gearS(n),t=G.time||0;
  const at=S.atk.at||{};const lostA=Object.keys(at).filter(id=>{const i=at[id].i;return i!=null&&G.objs[i]&&!ohpOwn(G.objs[i],n);});
  if(lostA.length&&S.atk.st!=='out'){for(const id of lostA)delete at[id];S.atk.st='lost';S.atk.t=t+GEAR.heli.gsLost;G.nats[n].losses=(G.nats[n].losses||0)+lostA.length;
    L(`${natName(n)} 거점 헬기장을 빼앗겨 세워 둔 공격헬기 ${lostA.length}대를 잃음`);}
  const T=S.trn.at;if(T&&T.i!=null&&G.objs[T.i]&&!ohpOwn(G.objs[T.i],n)&&S.trn.st!=='out'){S.trn.at=null;S.trn.st='lost';S.trn.t=t+GEAR.heli.trnLost;G.nats[n].losses=(G.nats[n].losses||0)+1;
    L(`${natName(n)} 거점 헬기장을 빼앗겨 세워 둔 수송헬기를 잃음`);}}

/* ---------- 헬기 증원: 보병을 거점 헬기장 둘레에 내린다 ---------- */
function ohpLiftOk(n,type){if(OHP.off||!G||!G.base||!G.base[n]||typeof gearS!=='function'||!UT[type]||UT[type].fly||UT[type].cls!=='inf')return false;
  if(G.wx&&typeof WX==='object'&&WX[G.wx]&&WX[G.wx].noAir)return false;if(G.camp&&!G.base[n].farp)return false;
  const S=gearS(n).trn,t=G.time||0;if(S.st==='out'||(S.st==='rearm'||S.st==='lost')&&t<S.t)return false;return true;}
/* 증원을 내릴 거점 패드 i까지 실어 올 곳: FARP, 없으면 다른 거점 헬기장 */
function ohpOrigin(n,i){const g=ohpGeo(i);const F=ohpFarpReal(n);if(F)return {f:null};const f=ohpPick(n,g.x,g.z,i);return f?{f}:null;}
function ohpLZ(n,type){const out=[];for(const g of ohpPads(n)){if(!ohpOrigin(n,g.i))continue;const o=G.objs[g.i];
    for(let r=g.pr-OHP.lzR;r<=g.pr+OHP.lzR;r++)for(let c=g.pc-OHP.lzR;c<=g.pc+OHP.lzR;c++){if(!inb(r,c))continue;if(typeof heliCanLand==='function'&&!heliCanLand(n,r,c))continue;
      if(typeof mcost==='function'&&mcost(type,G.map[r][c])===Infinity)continue;if((G.ohpL||[]).some(l=>l.r===r&&l.c===c))continue;out.push([key(r,c),g.i]);}}
  return out;}
{const _ds=deploySpots;deploySpots=function(n,type){const out=_ds.apply(this,arguments);if(OHP.off||!G||G._ohpNo||!ohpLiftOk(n,type))return out;
  try{const have=new Set(out);for(const [k] of ohpLZ(n,type))if(!have.has(k)){have.add(k);out.push(k);}}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return out;};}
function ohpLift(n,u,r,c,i){const o=G.objs[i];const O=ohpOrigin(n,i);G.units=G.units.filter(x=>x!==u);u.r=r;u.c=c;u.path=[];
  (G.ohpL=G.ohpL||[]).push({u,n,r,c,i,t0:G.time||0});
  const go=()=>{heliInsert(n,r,c);if(FXH.ohpLift)try{FXH.ohpLift(r,c,n);}catch(e){}};
  if(O&&O.f)ohpWith(O.f,go);else go();
  const S=gearS(n).trn;S.at=O&&O.f?{i:O.f.ohp,x:O.f._slots.p[2][0],z:O.f._slots.p[2][1]}:null;
  if(!isAI(n)||!G.fog||n===G.viewer)L(`${natName(n)} ${UT[u.type].n} 헬기 증원 — ${ohpNm(o)}으로 수송 중`);bump();}
{const _b=buy;buy=function(n,type,r,c){if(OHP.off||!G||!ohpLiftOk(n,type))return _b.apply(this,arguments);
  let lz=null;try{G._ohpNo=1;const base=deploySpots(n,type);G._ohpNo=0;if(!base.includes(key(r,c))){const hit=ohpLZ(n,type).find(([k])=>k===key(r,c));if(hit)lz=hit[1];}}catch(e){G._ohpNo=0;}
  if(lz==null)return _b.apply(this,arguments);
  // 원래 buy는 deploySpots에 든 칸만 받으니 그대로 부르고, 생긴 부대를 헬기에 태운다
  const u=_b.apply(this,arguments);if(u)try{ohpLift(n,u,r,c,lz);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return u;};}
/* 헬기가 내려앉으면(05d 예약이 때가 되면) 태워 온 그 부대를 내린다 */
function ohpArrive(l){const u=l.u;u.r=l.r;u.c=l.c;u.x=l.c+.5+(Math.random()-.5)*.3;u.z=l.r+.5+(Math.random()-.5)*.3;u.path=[];u.done=true;u.face=Math.random()*360;
  if(!G.units.includes(u))G.units.push(u);if(typeof FXH.land==='function')try{FXH.land(u);}catch(e){}
  if(!isAI(l.n)||!G.fog||l.n===G.viewer)L(`${natName(l.n)} ${UT[u.type].n} 헬기 증원 — ${ohpNm(G.objs[l.i])}에 내림`);bump();}
{const _ht=heliTick;heliTick=function(){if(G&&G.ohpL&&G.ohpL.length&&G.pending&&G.pending.length){const t=G.time||0;
    for(const p of G.pending.slice()){if(p.t>t)continue;const j=G.ohpL.findIndex(l=>l.n===p.n&&l.r===p.r&&l.c===p.c);if(j<0)continue;const l=G.ohpL[j];G.ohpL.splice(j,1);G.pending=G.pending.filter(q=>q!==p);ohpArrive(l);}}
  return _ht.apply(this,arguments);};}
/* 오는 길에 격추되면(예약이 지워지면) 탄 분대도 잃는다 */
function ohpLiftLost(){if(!G.ohpL||!G.ohpL.length)return;const t=G.time||0;
  G.ohpL=G.ohpL.filter(l=>{if(t-l.t0<1)return true;const waitQ=(G.gearQ||[]).some(q=>q.n===l.n&&q.r===l.r&&q.c===l.c);const waitP=(G.pending||[]).some(p=>p.n===l.n&&p.r===l.r&&p.c===l.c);
    if(waitQ||waitP)return true;G.nats[l.n].losses=(G.nats[l.n].losses||0)+1;L(`${natName(l.n)} 헬기 증원 실패 — 수송헬기와 함께 ${UT[l.u.type].n}을(를) 잃음`);return false;});}
/* 헬기가 내려앉을 자리(패드 곁 빈 땅) 둘레의 차·나무를 치운다: 그 거점 헬기장을 처음 쓸 때 한 번 */
function ohpClear(i){G._ohpClr=G._ohpClr||{};if(G._ohpClr[i])return;G._ohpClr[i]=1;const g=ohpGeo(i);
  g.slots.forEach((p,j)=>{const r=Math.floor(p[1]),c=Math.floor(p[0]);if(!inb(r,c)||G.map[r][c].t==='bldg')return;try{if(typeof baseClear==='function')baseClear(p[0],p[1],j?.75:.5);G.fellZ=G.fellZ||[];G.fellZ.push({x:Math.round(p[0]*100)/100,z:Math.round(p[1]*100)/100,r:j?.7:.5,cut:1});G.wrkV=(G.wrkV||0)+1;}catch(e){}});}
regHook('rtTick',7005,'ohp',dt=>{if(OHP.off||!G||G.over||!G.base)return;ohpLiftLost();if(typeof gearS!=='function')return;for(const k in G.base){const n=+k;if(!(G.nats[n]&&G.nats[n].alive&&G.gear&&G.gear[n]))continue;ohpOverrun(n);
  const S=G.gear[n];for(const id in S.atk.at||{}){const i=S.atk.at[id].i;if(i!=null)ohpClear(i);}if(S.trn.at&&S.trn.at.i!=null)ohpClear(S.trn.at.i);
  for(const u of G.units)if(u.nat===n&&u.type==='gunship'&&u.air&&u.air.ohp!=null)ohpClear(u.air.ohp);}});
/* AI: 헬기장 거점을 더 노린다(FARP가 없으면 더) */
{const _ps=aiPosScore;aiPosScore=function(u,r,c,goal,vis,n){let s=_ps.apply(this,arguments);if(OHP.off||!G||!G.objs)return s;try{const x=G.map[r][c];
  if(x.obj!=null&&x.owner!==n&&UT[u.type].cap&&ohpIs(G.objs[x.obj]))s+=OHP.aiw*(ohpFarpReal(n)?.6:1);}catch(e){}return s;};}
/* 거점 설명 */
if(typeof objFnText==='function'){const _f=objFnText;objFnText=function(o){const s=_f.apply(this,arguments);try{if(!OHP.off&&ohpIs(o))return (s?s+' · ':'')+'🚁 헬기장: 가지면 공격헬기 재무장·수송헬기 이착륙·보병 헬기 증원';}catch(e){}return s;};}
/* 설명서 */
if(typeof regWrap==='function')regWrap('manualHtml',8877,'ohp-man',function(next){let h=next.apply(this,arguments);try{if(typeof manSec==='function'&&typeof manL==='function')h+=manSec('ohp','거점 헬기장 쓰기',manL([
  '헬기장이 있는 거점(헬기장·산악 헬기장·병원 옥상/마당 헬기장·산악 구조대·비행장 계류장)을 가지면 그 패드를 전진 헬기장으로 씁니다. 거점 설명에 🚁 표시가 붙습니다.',
  '<b>공격헬기</b>: 임무를 마치면 헬기 전진기지(FARP)와 거점 헬기장 가운데 가까운 곳에 내려앉아 재무장·급유하고, 다음 출격도 거기서 뜹니다. 거점 헬기장엔 쌓인 탄약이 없어 보급 트럭(또는 유조차)이 '+OHP.supR+'칸 안에 없으면 재무장이 '+OHP.rearmK+'배 걸립니다.',
  '<b>수송헬기</b>: 헬기 투입·공중 보급·의무 후송은 목표에 더 가까운 헬기장에서 뜨고 그리로 돌아옵니다. FARP가 아직 없거나 부서졌어도 거점 헬기장이 있으면 헬기 지원을 부를 수 있습니다.',
  '<b>헬기 증원</b>: 보병 증원을 고를 때 거점 헬기장 둘레 '+OHP.lzR+'칸의 길·광장·공원도 초록 칸이 됩니다. 수송헬기가 FARP(없으면 다른 거점 헬기장)에서 실어 나르고, 오는 길에 격추되면 분대도 잃습니다. 수송헬기가 다른 임무 중이거나 날씨가 나쁘면 안 됩니다.',
  '<b>못 쓰는 때</b>: 거점이 고립됐거나, 패드 '+OHP.safe+'칸 안에 보이는 적 지상 부대가 있거나, 잔해가 됐을 때. 헬기가 세워져 있는 거점을 빼앗기면 그 헬기를 잃습니다.',
  'AI도 같은 규칙으로 자동으로 씁니다.']));}catch(e){}return h;});
