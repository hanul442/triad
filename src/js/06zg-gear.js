/* ===================== GEAR: 화력 지원을 실제 장비로 (2026-12-17) =====================
   한서 요청 "순항미사일 같은 걸 바꿔줘, 포병 사격도 포가 실제로 설치돼야 하고, 헬기도 헬기장에 세워 뒀다 이륙하고".
   지휘점수로 부르는 지원 가운데 지도 안에 있어야 할 장비를 실제로 지도에 두고, 그 장비가 움직이고 자리를 잡아야 쏘게 한다.
     미사일(순항·탄도)  출발 지역 은신처에 미사일 발사 차량(TEL) 한 대. 부르면 은신처에서 나와 미리 봐 둔 발사 지점으로 달려가
                         멈추고, 미사일을 세워 올린 뒤(탄도 14초·순항 9초) 쏜다. 미사일은 발사 차량에서 날아오른다(비행 시간은 거리만큼).
                         쏜 뒤 내리고 은신처로 돌아간다(쏘고 숨기, shoot and scoot). 두 발을 쏘면 탄약 보급소에서 다시 싣는다(75초).
                         발사 차량은 부술 수 있고(포격·폭격·적 공병), 잃으면 90초 뒤 새 차량이 온다.
     곡사 화기(박격포·자주포·다연장) 멈춘 뒤 방렬해야 쏜다(박격포 8초·자주포 6초·다연장 7초). 움직이려면 먼저 방렬을 푼다(5·3·4초).
     포병 화력진지      진지 변환(쏘고 빠지기)이 순간 이동이 아니라: 방렬 해제 8초 → 트럭이 포를 끌고 길을 따라 새 자리로 → 방렬 8초.
     헬기               헬기 전진기지(FARP)에 공격헬기 두 대와 수송헬기 한 대가 세워져 있다. 부르면 시동(5초)·수직 이륙 뒤 날아가고,
                         임무가 끝나면 헬기장으로 돌아와 내려앉아 재무장·급유한다(공격헬기 60초, 수송헬기 30초). 잃으면 교체 기체가 늦게 온다.
     연막               지도 밖에서 그냥 생기지 않는다. 포병 화력진지나 우리 박격포·자주포·다연장(방렬된 것, 사거리 안)이 연막탄을 쏜다.
   지도 밖 비행장에서 오는 전투기·공중보급 수송기와 병사가 손으로 쏘는 조명탄은 그대로 둔다(실제로도 지도 밖·개인 장비).
   끄기: GEAR.off=1 (측정용) */
const GEAR={off:0,
  tel:{spd:.55,erect:{tbm:14,cruise:9},lower:6,reload:75,ammo:2,launchR:[1.4,3.8]},
  fly:{tbm:[6,.05],cruise:[3.5,.1]},          // 미사일 비행 시간 = 기본 + 칸당
  heli:{spool:5,lift:2.2,land:3,gsRearm:60,gsLost:150,trnTurn:30,trnLost:120,trnV:5},
  emp:{mortar:[8,5],spg:[6,3],mlrs:[7,4]},   // [방렬, 방렬 해제] 초
  fbat:{pack:8,emp:8},
  smoke:{n:5,spread:2.2},
  _ln:null,
};
FORT.tel={n:'미사일 발사 차량(TEL)',len:.95,w:.34,cov:0,h:.12,hp:45,bt:25,cost:0,base:1,desc:'순항·탄도미사일을 세워 쏘는 발사 차량. 은신처에 있다가 부르면 발사 지점으로 나가 미사일을 세우고 쏜 뒤 돌아옴. 부서지면 새 차량이 올 때까지 미사일을 못 부름'};
NAV_RULE.tel={inf:0,eng:0,veh:0,trk:0};
if(!BASE.kinds.includes('tel'))BASE.kinds.push('tel');
BASE.down.tel=90;SITE.flat.tel=.6;SITE.maskW.tel=5;SITE.bad.tel=['rubble'];
const gearOn=n=>!GEAR.off&&!BASE.off&&G&&G.base&&G.base[n];
const gearT=()=>(G&&G.time)||0;
const gearLog=(n,s)=>{if(!isAI(n)||!G.fog||n===G.viewer)L(`${natName(n)} ${s}`);};
function gearS(n){G.gear=G.gear||{};return G.gear[n]||(G.gear[n]={atk:{st:'park',t:0},trn:{st:'park',t:0}});}

/* ---------- 길 따라 움직이기(시설을 끌고 가는 트럭·발사 차량) ---------- */
function gearRoute(x0,z0,x1,z1){let p=null;try{p=navPath({type:'sup',x:x0,z:z0,r:Math.floor(z0),c:Math.floor(x0)},x1,z1);}catch(e){p=null;}
  const pts=(p&&p.length?p.slice():[]);const last=pts[pts.length-1];if(!last||Math.hypot(last[0]-x1,last[1]-z1)>.05)pts.push([x1,z1]);
  let len=0,px=x0,pz=z0;for(const q of pts){len+=Math.hypot(q[0]-px,q[1]-pz);px=q[0];pz=q[1];}
  return {p:pts,x0,z0,len};}
/* 경로 위 거리 s(칸)의 자리와 방향 */
function gearAt(R,s){let px=R.x0,pz=R.z0,hd=null;for(const q of R.p){const d=Math.hypot(q[0]-px,q[1]-pz);if(d>1e-6)hd=Math.atan2(q[1]-pz,q[0]-px);if(s<=d&&d>0){const k=s/d;return [px+(q[0]-px)*k,pz+(q[1]-pz)*k,hd];}s-=d;px=q[0];pz=q[1];}return [px,pz,hd];}

/* ===================== 1) 미사일 발사 차량(TEL) ===================== */
const telF=n=>typeof baseF==='function'?baseF(n,'tel'):null;
function telInit(f){if(!f.tl)f.tl={st:'hide',hx:f.x,hz:f.z,am:GEAR.tel.ammo,rl:0,ang:0};return f.tl;}
/* 왜 못 부르나('' = 부를 수 있음) */
function telWhy(n){if(!gearOn(n))return '';const B=G.base[n];if(!B.tel)return '';const f=telF(n),t=gearT();
  if(!f)return `미사일 발사 차량 파괴됨 · ${Math.max(0,Math.ceil((B.tel.at||t)-t))}초 뒤 새 차량`;
  if(f.prog<1)return `미사일 발사 차량 도착 중 ${Math.round(f.prog*100)}%`;
  const S=telInit(f);if(S.st!=='hide')return S.job?`발사 차량 ${S.st==='move'?'발사 지점으로 이동':S.st==='erect'?'미사일 세우는 중':S.st==='lower'?'발사대 내리는 중':'은신처로 복귀'} 중`:'발사 차량 은신처로 복귀 중';
  if(S.am<=0)return baseUp(n,'asp')?`미사일 재장전 중 ${Math.max(0,Math.ceil(S.rl-t))}초`:'탄약 보급소가 없어 미사일을 못 실음';
  return '';}
/* 발사 지점: 은신처 둘레의 빈 평지(하늘이 열린 곳). 미리 봐 둔 자리 몇 곳 가운데 하나 */
function telSpot(n,f){const S=f.tl;const C=siteCands(S.hx,S.hz,GEAR.tel.launchR[0],GEAR.tel.launchR[1]);let p=null;
  try{p=sitePick(n,'tel',C,baseOthers(n,'tel'),1,null,4)||sitePick(n,'tel',C,baseOthers(n,'tel'),2,null,4);}catch(e){p=null;}
  return p?[p.x,p.z]:[f.x,f.z];}
function gearMs(n,r,c,kind){const f=gearOn(n)?telF(n):null;if(!f||f.prog<1)return msStrike(n,r,c,kind);
  const S=telInit(f);S.job={kind,r,c,t0:gearT()};const [x,z]=telSpot(n,f);S.R=gearRoute(f.x,f.z,x,z);S.s=0;S.st='move';
  gearLog(n,`미사일 발사 차량 은신처에서 출발 — ${kind==='tbm'?'탄도':'순항'}미사일 발사 준비`);
  if(n===G.viewer&&typeof sndRadio==='function')try{sndRadio('support');}catch(e){}
  return S.job;}
for(const k of ['cruise','tbm'])if(SUP[k]){SUP[k].fn=(n,r,c)=>gearMs(n,r,c,k);}
/* 미사일 비행 시간은 거리만큼: 발사 지점을 GEAR._ln으로 넘긴다(화면도 이것을 본다) */
{const _m=msStrike;msStrike=function(n,r,c,kind){const ln=GEAR._ln;const j=_m.apply(this,arguments);
  if(ln&&j){j.t=j.t0+ln.T;j.lx=ln.x;j.lz=ln.z;j.lhd=ln.hd;}return j;};}
function telLaunch(n,f){const S=f.tl,J=S.job;const d=Math.hypot(J.c+.5-f.x,J.r+.5-f.z);const F=GEAR.fly[J.kind]||GEAR.fly.cruise;
  GEAR._ln={x:f.x,z:f.z,T:Math.round((F[0]+d*F[1])*10)/10,hd:S.hd??0};try{msStrike(n,J.r,J.c,J.kind);}finally{GEAR._ln=null;}
  if(typeof sfx==='function')sfx('launch',1.2,f.x,f.z);S.am--;S.fired=gearT();f.shotT=gearT();if(typeof tacN==='function')tacN('telLaunch');}
function telTick(n,f,dt){const S=telInit(f),t=gearT(),T=GEAR.tel;
  if(f.prog<1){S.st='hide';S.job=null;S.hx=f.x;S.hz=f.z;S.ang=0;return;}
  if(S.st==='hide'){S.ang=Math.max(0,S.ang-dt/T.lower);if(S.am<=0){if(!S.rl)S.rl=t+T.reload;if(!baseUp(n,'asp'))S.rl+=dt;else if(t>=S.rl){S.am=T.ammo;S.rl=0;gearLog(n,'미사일 발사 차량 재장전 끝');}}return;}
  if(S.st==='move'||S.st==='back'){S.s+=T.spd*dt;const [x,z,hd]=gearAt(S.R,S.s);f.x=x;f.z=z;if(hd!=null){S.hd=hd;f.ry=-hd;}
    if(S.s>=S.R.len){if(S.st==='move'){S.st='erect';S.t=t+(T.erect[S.job.kind]||10);gearLog(n,`미사일 발사 차량 정지·발사대 세움 (${T.erect[S.job.kind]}초)`);}
      else{S.st='hide';S.job=null;f.x=S.hx;f.z=S.hz;}}
    return;}
  if(S.st==='erect'){const tot=T.erect[S.job.kind]||10;S.ang=Math.min(1,1-(S.t-t)/tot);if(t>=S.t){S.ang=1;telLaunch(n,f);S.st='lower';S.t=t+T.lower;}return;}
  if(S.st==='lower'){S.ang=Math.max(0,(S.t-t)/T.lower);if(t>=S.t){S.ang=0;S.st='back';S.R=gearRoute(f.x,f.z,S.hx,S.hz);S.s=0;}return;}}

/* ===================== 2) 곡사 화기: 방렬해야 쏜다 ===================== */
// u._emp: 1 = 방렬됨. 처음부터 서 있던 부대는 방렬된 것으로 본다(_emp가 없음 = 한 번도 안 움직임)
function empNeed(u){return !GEAR.off&&GEAR.emp[u.type]&&UT[u.type].ind;}
function empReady(u){return !empNeed(u)||u._emp===undefined||u._emp===1;}
function empWhy(u){if(empReady(u))return '';const t=gearT();if(u._pk>t)return `방렬 해제 중 ${Math.ceil(u._pk-t)}초`;if(u._empAt!=null)return `방렬 중 ${Math.max(0,Math.ceil(u._empAt-t))}초`;return '이동 중(방렬 안 됨)';}
regWrap('rtMove',6990,'gear-emp',(next,u,dt)=>{if(!empNeed(u))return next(u,dt);const t=gearT(),E=GEAR.emp[u.type];const moving=!!(u.path&&u.path.length);
  if(moving){if(u._emp===1||u._emp===undefined){if(u._pk==null){u._pk=t+E[1];u._emp=1;}if(t<u._pk)return;u._emp=0;u._pk=null;u._empAt=null;}
    else if(u._pk!=null&&t<u._pk)return;
    u._empAt=null;return next(u,dt);}
  empStill(u,t);});
// 멈춰 있으면 방렬이 진행된다(rtMove는 길이 없으면 안 불릴 수 있어 매 틱 따로 본다)
function empStill(u,t){if(u.path&&u.path.length)return;const E=GEAR.emp[u.type];if(u._pk!=null)u._pk=null;
  if(u._emp===0){if(u._empAt==null)u._empAt=t+E[0];if(t>=u._empAt){u._emp=1;u._empAt=null;if(typeof tacN==='function')tacN('gearEmp');}}}
regWrap('rtFight',6990,'gear-emp',(next,u)=>{if(empNeed(u)&&!empReady(u)){nfSet(u,'setup');return;}if(u.air&&u.air.ph&&u.air.ph!=='fly'){nfSet(u,'move');return;}return next(u);});

/* ===================== 3) 포병 화력진지: 진지 변환을 실제로 끌고 간다 ===================== */
function fbatMarch(n,f,t){if(!(f.mv>t)||!f.mvTo){if(f._mv0){f._mv0=null;f.gp=null;}return;}
  if(!f._mv0||f._mv0.to!==f.mvTo){const tot=f.mv-t;f._mv0={to:f.mvTo,x:f.x,z:f.z,t0:t,T:tot,R:gearRoute(f.x,f.z,f.mvTo.x,f.mvTo.z),ry:f.ry};}
  const M=f._mv0,P=GEAR.fbat,k=t-M.t0,mT=Math.max(1,M.T-P.pack-P.emp);
  if(k<P.pack){f.gp='pack';f.gk=k/P.pack;return;}
  if(k<P.pack+mT){f.gp='march';f.gk=(k-P.pack)/mT;const [x,z,hd]=gearAt(M.R,M.R.len*f.gk);f.x=x;f.z=z;if(hd!=null)f.hd=hd;return;}
  f.gp='emp';f.gk=(k-P.pack-mT)/P.emp;f.x=f.mvTo.x;f.z=f.mvTo.z;}

/* ===================== 4) 헬기: 헬기장에 세워 두고 뜨고 내린다 ===================== */
const farpF=n=>gearOn(n)?baseF(n,'farp'):null;
const farpUp=n=>{const f=farpF(n);return !!(f&&baseUp(n,'farp'));};
/* 헬기장 셋: [공격헬기 1, 공격헬기 2, 수송헬기]. 가운데 헬기장(시설 터) + 그 양옆으로 한 줄(헬기장 축 ±x)에 패드 둘.
   패드 사이는 회전날개가 닿지 않게 1.55칸(약 19m) 넘게, 패드 둘레 .62칸(약 7m)까지 건물·물이 없고 땅이 평평한 곳.
   세 헬기는 모두 같은 방향(헬기장 축, padHd)으로 내려앉아 서 있다. */
function farpSlots(f){if(f._slots&&f._slots.k===f.x+','+f.z+','+(f.ry||0))return f._slots.p;const ok1=(x,z)=>{const r=Math.floor(z),c=Math.floor(x);if(!inb(r,c))return false;const t=G.map[r][c].t;return t!=='bldg'&&t!=='water';};
  const e0=typeof elAt==='function'?elAt(f.x,f.z):0;
  const oth=(G.forts||[]).filter(o=>o!==f&&o.id!==f.id&&FORT[o.k]&&(o.base||FORT[o.k].len>=.5));
  const ok=(x,z)=>{if(!ok1(x,z))return false;if(oth.some(o=>Math.hypot(o.x-x,o.z-z)<(FORT[o.k].len||.5)*.6+.75))return false;if((G.objs||[]).some(o=>Math.hypot(o.c+.5-x,o.r+.5-z)<1.5))return false;   // 거점 표지물(탑·깃대)과도   // 다른 시설(포병진지·지휘소 등) 터와 겹치지 않게
if(typeof elAt==='function'&&Math.abs(elAt(x,z)-e0)>.5)return false;for(let i=0;i<8;i++){const a=i*Math.PI/4;const px=x+Math.cos(a)*.62,pz=z+Math.sin(a)*.62;if(!ok1(px,pz))return false;if(typeof elAt==='function'&&Math.abs(elAt(px,pz)-e0)>.6)return false;}return true;};   // 회전날개 둘레(약 7m)까지 건물이 없어야
  const P=[[f.x,f.z]];const b=-(f.ry||0);   // 헬기장 축(앞 = 세계 각 b)
  const A=[0,Math.PI,Math.PI/6,-Math.PI/6,Math.PI+Math.PI/6,Math.PI-Math.PI/6,Math.PI/3,-Math.PI/3,Math.PI+Math.PI/3,Math.PI-Math.PI/3];   // 한 줄(옆) 먼저, 연료 쪽(+z)·바람자루 쪽은 마지막
  const C=[];for(const R of [1.6,1.9,2.3,2.8,3.3])for(const a of A)C.push([f.x+Math.cos(b+a)*R,f.z+Math.sin(b+a)*R]);
  for(const R of [1.9,2.6,3.3])for(const a of [Math.PI/2,-Math.PI/2])C.push([f.x+Math.cos(b+a)*R,f.z+Math.sin(b+a)*R]);
  for(const q of C){if(P.length>=3)break;if(!ok(q[0],q[1]))continue;if(P.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.55))continue;P.push(q);}
  for(const q of C){if(P.length>=3)break;if(!ok1(q[0],q[1]))continue;if(P.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.3))continue;P.push(q);}   // 빈터가 모자라면 덜 넓은 곳이라도
  while(P.length<3){const i=P.length;P.push([f.x+Math.cos(b)*(i===1?1.6:-1.6),f.z+Math.sin(b)*(i===1?1.6:-1.6)]);}
  f._slots={k:f.x+','+f.z+','+(f.ry||0),p:P};return P;}
/* 헬기장에 내려앉은 헬기가 보는 방향(도, u.hd 단위): 헬기장 축. 화면의 주기 헬기와 같다 */
function padHd(f){return -(f.ry||0)*180/Math.PI;}
/* 패드 자리 정리: 둘레 차·나무를 치운다(가운데 헬기장은 터 닦기가 이미 함) */
function farpPadClear(f){const k=f.x+','+f.z+','+(f.ry||0);if(f._padClr===k)return;f._padClr=k;const sl=farpSlots(f);
  for(let i=1;i<sl.length;i++){const [x,z]=sl[i];try{if(typeof baseClear==='function')baseClear(x,z,1.1);G.fellZ=G.fellZ||[];G.fellZ.push({x:Math.round(x*100)/100,z:Math.round(z*100)/100,r:.8,cut:1});G.wrkV=(G.wrkV||0)+1;}catch(e){}}}
function heliWhy(n,w){if(!gearOn(n)||!G.base[n].farp)return '';const S=gearS(n)[w],t=gearT();const nm=w==='atk'?'공격헬기':'수송헬기';
  if(S.st==='out')return `${nm} 임무 중`;if(S.st==='rearm'&&t<S.t)return `${nm} 재무장·급유 중 ${Math.ceil(S.t-t)}초`;if(S.st==='lost'&&t<S.t)return `${nm} 교체 기체 도착까지 ${Math.ceil(S.t-t)}초`;return '';}
/* 헬기장에서 착륙지(r,c)까지: 수송헬기가 날아가는 시간 */
function trnTransit(f,r,c){const D=Math.hypot(c+.5-f.x,r+.5-f.z);const F=typeof HUEY_FLY==='object'?HUEY_FLY:{v0:5,t1:1,Ta:3.6};const Dd=F.v0*(F.Ta-F.t1)/2,D0=F.v0*F.t1+Dd;return {D,D0,cr:Math.max(0,(D-D0)/F.v0)};}
// 수송헬기 투입: 헬기장에서 시동·이륙·이동한 뒤에 원래 투입(착륙·하차)이 시작된다
{const _hi=heliInsert;heliInsert=function(n,r,c){if(GEAR._go||!farpUp(n))return _hi.apply(this,arguments);
  const f=farpF(n),H=GEAR.heli,t=gearT();const tr=trnTransit(f,r,c);const s0=farpSlots(f)[2];
  const q={n,r,c,t0:t,t:t+H.spool+H.lift+tr.cr,fx:s0[0],fz:s0[1]};(G.gearQ=G.gearQ||[]).push(q);
  const S=gearS(n).trn;S.st='out';S.q=q;S.back=q.t+HELI_T+1.6+(typeof HUEY_FLY==='object'?HUEY_FLY.lift:1.2)+tr.D/H.trnV+1+H.land;
  gearLog(n,'수송헬기 시동 — 헬기장에서 이륙 준비');};}
function gearQTick(){if(!G.gearQ||!G.gearQ.length)return;const t=gearT(),keep=[];
  for(const q of G.gearQ){if(q.t>t){keep.push(q);continue;}const n0=(G.trh||[]).length;GEAR._go=1;try{heliInsert(q.n,q.r,q.c);}finally{GEAR._go=0;}
    const h=(G.trh||[])[n0];if(h){const d=Math.hypot(q.fx-h.x,q.fz-h.z)||1,D0=Math.min(d,trnTransit({x:q.fx,z:q.fz},q.r,q.c).D0);h.sx=h.x+(q.fx-h.x)/d*D0;h.sz=h.z+(q.fz-h.z)/d*D0;h.home=[q.fx,q.fz];}}
  G.gearQ=keep;}
// 수송헬기 이탈: 헬기장 쪽으로
if(typeof trhPos==='function'){const _tp=trhPos;trhPos=function(h,now){if(!h.home)return _tp(h,now);const t=now-h.t0,stay=HELI_T-TRH.fly-TRH.desc+1.2;const t3=TRH.fly+TRH.desc+stay+TRH.lift;
  if(t<t3)return _tp(h,now);const k=Math.min(1,(t-t3)/TRH.out),e=k*k;const dx=h.home[0]-h.x,dz=h.home[1]-h.z,d=Math.hypot(dx,dz)||1,m=Math.min(d,TRH.out*GEAR.heli.trnV)*e;return [h.x+dx/d*m,h.z+dz/d*m,3+e*.5];};}
// 공중보급·항공 의무후송도 그 수송헬기가 간다
for(const k of ['airdrop','medevac'])if(SUP[k]&&SUP[k].fn){const _f=SUP[k].fn;SUP[k].fn=function(n,r,c){const o=_f.apply(this,arguments);
  if(farpUp(n)){const S=gearS(n).trn,f=farpF(n);S.st='out';S.q=null;S.back=gearT()+((typeof SILO==='object'&&SILO.heliDelay)||6)+Math.hypot(c+.5-f.x,r+.5-f.z)/GEAR.heli.trnV*2+GEAR.heli.spool+GEAR.heli.land;}return o;};}
function trnTick(n){const S=gearS(n).trn,t=gearT();
  if(S.st==='out'){const h=S.q?(G.trh||[]).find(x=>x.n===n&&x.r===S.q.r&&x.c===S.q.c&&x.home):null;
    if(h&&h.down){S.st='lost';S.t=t+GEAR.heli.trnLost;S.q=null;return;}
    if(t>=S.back){S.st='rearm';S.t=t+GEAR.heli.trnTurn;S.q=null;gearLog(n,'수송헬기 헬기장 착륙 — 급유');}}
  else if((S.st==='rearm'||S.st==='lost')&&t>=S.t)S.st='park';}
/* 공격헬기 두 대: 헬기장 주기 자리에서 시동·이륙, 임무 뒤 돌아와 내려앉는다 */
regWrap('support',6999,'gear',(next,n,kind,r,c)=>{
  if(kind==='smoke'&&!GEAR.off&&smokeSrc(n,r,c)){const keep=supArea(r,c,1).map(([a,b])=>[a,b,G.map[a][b].smoke]);const ok=next(n,kind,r,c);
    if(ok){for(const [a,b,s] of keep)G.map[a][b].smoke=s;smokeFire(n,r,c);}return ok;}
  const ids=kind==='gunship'?new Set(G.units.map(u=>u.id)):null;const ok=next(n,kind,r,c);if(!ok||kind!=='gunship'||!farpUp(n))return ok;
  try{const f=farpF(n),sl=farpSlots(f),t=gearT(),H=GEAR.heli;const gs=G.units.filter(u=>!ids.has(u.id)&&u.nat===n&&u.type==='gunship'&&u.air);
    gs.sort((a,b)=>(a.wing!=null)-(b.wing!=null));const S=gearS(n).atk;S.st='out';S.ids=gs.map(u=>u.id);S.home=[];S.lost=0;
    const ph=padHd(f);S.slot={};gs.forEach((u,i)=>{const p=sl[Math.min(i,1)];S.slot[u.id]=Math.min(i,1);u.x=p[0];u.z=p[1];rtCell(u);const A=u.air;A.home=[p[0],p[1]];A.phd=ph;A.ph='spool';A.phT=t+H.spool;A.vx=null;A.vz=null;
      const tr=Math.hypot(A.cx-p[0],A.cz-p[1])/(UT.gunship.mv*SPD_K);A.until=(A.until||t)+H.spool+H.lift+tr;u.face=u.hd=ph;});
    if(gs.length)gearLog(n,`공격헬기 ${gs.length}대 헬기장에서 시동`);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}
  return ok;});
{const _g=gunshipTick;gunshipTick=function(u,dt){const A=u.air;if(!A||!A.home)return _g(u,dt);const t=gearT(),H=GEAR.heli;
  // 지상·이륙·착륙 중엔 헬기장 축을 본 채로(주기한 모습 그대로) 있는다
  if(A.ph==='spool'){u.path=[];if(A.phd!=null)u.face=u.hd=A.phd;if(t>=A.phT){A.ph='lift';A.phT=t+H.lift;}return;}
  if(A.ph==='lift'){u.path=[];if(A.phd!=null)u.face=u.hd=A.phd;if(t>=A.phT){A.ph='fly';A.vx=0;A.vz=0;}return;}
  if(A.ph==='land'){u.path=[];if(A.phd!=null)u.face=u.hd=A.phd;A.vx=null;A.vz=null;if(t>=A.phT)gsHome(u);return;}
  // 편대장이 돌아가면 윙맨도
  if(!A.leave&&u.wing!=null){const Lu=G.units.find(o=>o.id===u.wing&&o.air);if(Lu&&Lu.air.leave)A.leave=1;}
  if(!A.leave&&t>=A.until){A.leave=1;L(`${natName(u.nat)} 공격헬기 복귀`);}
  if(!A.leave)return _g(u,dt);
  if(!farpUp(u.nat)){A.home=null;return _g(u,dt);}          // 헬기장을 잃었으면 지도 밖 후방으로
  const [hx,hz]=A.home,dx=hx-u.x,dz=hz-u.z,d=Math.hypot(dx,dz),sp=UT.gunship.mv*SPD_K;
  // 패드 위에 오면 제자리 비행으로 기수를 헬기장 축에 맞춘 뒤 내려앉는다(내려앉은 뒤 모습이 바뀌지 않게)
  const turnTo=(want,rate)=>{let dd=want-(u.hd??want);while(dd>180)dd-=360;while(dd<-180)dd+=360;const st=Math.max(-rate*dt,Math.min(rate*dt,dd));u.hd=(u.hd??want)+st;u.face=u.hd;return Math.abs(dd-st);};
  if(d<.12){u.x=hx;u.z=hz;A.vx=0;A.vz=0;u.path=[];rtCell(u);const left=A.phd!=null?turnTo(A.phd,60):0;if(left<1){if(A.phd!=null)u.face=u.hd=A.phd;A.vx=null;A.vz=null;A.ph='land';A.phT=t+H.land;}return;}
  const v=Math.min(sp,Math.max(.3,Math.sqrt(2*1.3*d)));A.vx=dx/d*v;A.vz=dz/d*v;const st=Math.min(d,v*dt);u.x+=dx/d*st;u.z+=dz/d*st;
  const want=d<.9&&A.phd!=null?A.phd:Math.atan2(dz,dx)*180/Math.PI;turnTo(want,50);u.path=[];rtCell(u);};}
function gsHome(u){const S=gearS(u.nat).atk;(S.home=S.home||[]).push(u.id);airRemove(u);gearLog(u.nat,'공격헬기 헬기장 착륙 — 재무장·급유');}
function atkTick(n){const S=gearS(n).atk,t=gearT();
  if(S.st==='out'){const live=(S.ids||[]).filter(id=>G.units.some(u=>u.id===id));if(live.length)return;
    const lost=(S.ids||[]).filter(id=>!(S.home||[]).includes(id)).length;S.st=lost?'lost':'rearm';S.t=t+(lost?GEAR.heli.gsLost:GEAR.heli.gsRearm);}
  else if((S.st==='rearm'||S.st==='lost')&&t>=S.t)S.st='park';}

/* ===================== 5) 연막: 실제 포·박격포가 연막탄을 쏜다 ===================== */
// 쏠 수 있는 것: 우리 포병 화력진지(지도 어디나 닿음), 아니면 방렬된 우리 곡사 화기 가운데 사거리 안에서 가장 가까운 것
function smokeSrc(n,r,c){if(GEAR.off)return {off:1};const x=c+.5,z=r+.5;
  if(gearOn(n)&&G.base[n].fbat&&baseUp(n,'fbat')){const f=baseF(n,'fbat');if(f)return {f,x:f.x,z:f.z};}
  let best=null,bd=1e9;for(const u of G.units){if(u.nat!==n||!UT[u.type].ind||u.hp<=0||(u.path&&u.path.length)||!empReady(u))continue;const d=Math.hypot(u.x-x,u.z-z);const rg=UT[u.type].rng;if(d>rg[1]+.5||d<(rg[0]||0)*.5)continue;if(d<bd){bd=d;best=u;}}
  return best?{u:best,x:best.x,z:best.z}:null;}
function smokeFire(n,r,c){const s=smokeSrc(n,r,c);if(!s||s.off){for(const [a,b] of supArea(r,c,1))G.map[a][b].smoke=3;return;}
  const tx=c+.5,tz=r+.5,d=Math.hypot(tx-s.x,tz-s.z);
  if(s.u){const u=s.u;u.firedT=gearT();u.face=Math.atan2(tz-u.z,tx-u.x)*180/Math.PI;u.cd=Math.max(u.cd||0,(COOL[u.type]||4)*.8);if(FXH.launch)try{FXH.launch(u);}catch(e){}}
  else s.f.shotT=gearT();
  for(let i=0;i<GEAR.smoke.n;i++){const a=i/GEAR.smoke.n*6.283,rr=i?GEAR.smoke.spread*.45:0;
    const sh=shellLaunch({x0:s.x,z0:s.z,h0:s.f?.3:.6,tx:tx+Math.cos(a)*rr,tz:tz+Math.sin(a)*rr,n,src:s.u?s.u.id:null,type:s.u?s.u.type:'spg',pw:0,spread:.25,delay:.2+i*.35,T:1.3+d*.09,ap:2.4+d*.4});sh.smk={r,c};}
  gearLog(n,`연막탄 사격 (${s.u?UT[s.u.type].n:'포병 화력진지'})`);}
regWrap('shellBoom',6990,'gear-smoke',(next,s,x,z,h,r,c)=>{if(!s||!s.smk)return next(s,x,z,h,r,c);
  const A=s.smk,r0=Math.floor(z),c0=Math.floor(x);for(let a=r0-1;a<=r0+1;a++)for(let b=c0-1;b<=c0+1;b++){if(!inb(a,b)||Math.abs(a-A.r)>1||Math.abs(b-A.c)>1)continue;if(Math.hypot(b+.5-x,a+.5-z)>1.2)continue;G.map[a][b].smoke=Math.max(G.map[a][b].smoke||0,3);}
  if(inb(A.r,A.c)&&Math.hypot(A.c+.5-x,A.r+.5-z)<1.6)G.map[A.r][A.c].smoke=Math.max(G.map[A.r][A.c].smoke||0,3);
  if(typeof sfx==='function')sfx('pop',.5,x,z);bump();});
regWrap('canSupport',6999,'gear',(next,n,kind,r,c)=>{if(!next(n,kind,r,c))return false;if(GEAR.off)return true;
  if(kind==='smoke')return !!smokeSrc(n,r,c);
  if(kind==='cruise'||kind==='tbm')return !telWhy(n);
  if(kind==='gunship')return !heliWhy(n,'atk');
  if(kind==='heli'||kind==='airdrop'||kind==='medevac')return !heliWhy(n,'trn');
  return true;});
/* 지원 단추 설명: 장비 상태 */
function gearWhy(n,k){if(GEAR.off||n==null||!G)return '';if(k==='cruise'||k==='tbm')return telWhy(n);if(k==='gunship')return heliWhy(n,'atk');if(k==='heli'||k==='airdrop'||k==='medevac')return heliWhy(n,'trn');
  if(k==='smoke'){const s=smokeSrc(n,0,0);if(gearOn(n)&&G.base[n].fbat&&baseUp(n,'fbat'))return '';return G.units.some(u=>u.nat===n&&UT[u.type].ind)?'':'연막탄을 쏠 박격포·포병 없음';}return '';}
for(const k of ['cruise','tbm','gunship','heli','airdrop','medevac','smoke'])if(SUP[k]){const S=SUP[k];const dsc=Object.getOwnPropertyDescriptor(S,'desc');const g0=dsc&&dsc.get?dsc.get:null;let d0=dsc&&!dsc.get?dsc.value:null;
  Object.defineProperty(S,'desc',{configurable:true,enumerable:true,get(){const base=g0?g0.call(S):d0;try{if(typeof G!=='undefined'&&G&&G.viewer!=null){const w=gearWhy(G.viewer,k);if(w)return w;}}catch(e){}return base;},set(v){if(dsc&&dsc.set)dsc.set.call(S,v);else d0=v;}});}
Object.assign(SUP.cruise,{desc:'은신처의 미사일 발사 차량이 발사 지점으로 나가 미사일을 세워(9초) 쏨. 낮게 날아와 큰 폭발, 건물을 무너뜨림. 적 대공이 요격할 수 있음'});
Object.assign(SUP.tbm,{desc:'미사일 발사 차량이 발사 지점에서 미사일을 세워(14초) 쏨. 거의 수직으로 떨어져 요격 불가, 반경 2칸 초토화. 떨어질 곳은 적에게도 보임'});
if(SUP.gunship)SUP.gunship.desc='헬기장에 세워 둔 공격헬기 두 대가 시동·이륙해 보이는 곳 위에서 45초 동안 사격하고 돌아와 재무장. 대공에 격추될 수 있음';
if(SUP.heli)SUP.heli.desc='헬기장의 수송헬기가 시동·이륙해 보이는 빈 도로·광장·공원에 소총분대를 내려놓고 돌아옴';
if(SUP.smoke)SUP.smoke.desc='포병 화력진지나 우리 박격포·자주포(방렬, 사거리 안)가 연막탄을 쏴 3×3을 가림';

/* ---------- 매 틱 ---------- */
regHook('rtTick',6999,'gear',dt=>{if(!G||!G.units||G.over||GEAR.off)return;const t=gearT();gearQTick();
  for(const u of G.units)if(u._emp===0&&empNeed(u))empStill(u,t);
  if(!G.base)return;
  for(const k in G.base){const n=+k,B=G.base[n];if(!G.nats[n]||!G.nats[n].alive)continue;
    if(!B.tel){let p=null;try{p=baseSpot(n,'tel',baseOthers(n,'tel'));}catch(e){}if(p){const f=baseMake(n,'tel',p,1);f.ry=Math.round((f.ry||0)/(Math.PI/2))*(Math.PI/2);B.tel={id:f.id,n:0,at:0,needObj:0,_last:{x:f.x,z:f.z}};telInit(f);}else B.tel={id:null,n:0,at:t+10,needObj:0};}
    const tf=telF(n);if(tf)telTick(n,tf,dt);
    const fb=baseF(n,'fbat');if(fb)fbatMarch(n,fb,t);
    const fp=baseF(n,'farp');if(fp&&fp.prog>=1&&!(fp.mv>t))farpPadClear(fp);
    trnTick(n);atkTick(n);}});
