/* ===================== 드론 상시 관측·대드론 (계획 v2 묶음 C) =====================
   근거(2026-12 확인): FM 3-0(2025.03) "끊임없는 관측에 대비하라", "센서·무인체계·가장 작은 단위로 먼저 접촉하라".
   ATP 3-20.15 전차 소대(2025.07): 차량마다 공중 감시병(대개 탄약수)이 360도 하늘을 보고, 엔진을 끄고 헬멧을 벗어 드론 소리를 듣는다.
   "적 정찰·표적 체계가 늘 보고 있다고 가정"하고 아군 방공이 지켜 준다고 믿지 않는다. 전차는 120mm 캔니스터(M1028, 텅스텐 알 1,000여 개)로
   드론을 쏜다. ATP 3-21.8(2024) 전투 훈련: 항공기·드론이 오면 흩어져 엄폐하고 지정 사수가 쏜다. ATP 3-90.51(2026.06) 분대·소대 소형 드론.
   ATP 3-01.81(대드론, 개정 중)은 단계(탐지→식별→대응→보고)만 쓴다.
   우크라이나 실전 보도: 산탄총은 50m 안에서 드론을 잘 떨어뜨리고(특수탄 시험 80% 넘게), 소총탄은 맞아도 못 떨어뜨리는 일이 많다.
   드론 소리는 100m쯤 넘으면 배경 소음과 구별이 어렵다. 광섬유 FPV는 전파 방해를 받지 않지만 줄 감개를 싣느라 느리고 시끄럽고,
   줄이 나무·건물에 걸려 끊긴다.
   지도 거리는 1칸 ≈ 12m(06y-range).

   이 파일이 하는 일(모두 명령 없이 저절로):
   1) 공중 감시병: 멈춘 부대는 8칸(≈100m) 안의 드론 소리를 듣는다. 달리는 차량은 엔진 소리에 묻혀 2.5칸, 걷는 보병 5칸, 건물 안 3칸.
      보이거나 들린 적 드론은 세력에 보고된다(전투 기록·무전).
   2) 상시 관측: 적 정찰 드론이 6초 넘게 내려다보는 멈춘 부대는 2~3.5칸 옆 숲·건물·잔해로 자리를 옮긴다(교전 중·거점 위·자리 고수 제외).
      드론이 본 적은 곡사 화기가 곧 쏘기 때문이다(05k-optics).
   3) 위장망: 25초 넘게 움직이지도 쏘지도 않은 차량은 위장망을 덮는다. 덮은 차량은 숨은 보병처럼 더 가까이 와야 보인다. 움직이거나 쏘면 걷힌다.
   4) 전투 훈련 10(항공기·드론 대응): FPV가 5칸 안에 들어오면 맨땅의 분대는 흩어져 엎드린다. 미리 흩어진 분대가 맞으면 피해가 35% 준다.
   5) 대드론 사격: 드론을 알아챈 지 0.6초 뒤부터 분대 지정 사수(산탄총·소총)·기관총·험비 원격 사격체계·장갑차 기관포·전차 캔니스터가 쏜다.
      작은 드론은 대부분 빗나간다. 높이 뜬 정찰 드론은 사거리 0.6배·명중 0.6배. 밤에는 열상 없는 사수가 덜 맞힌다.
   6) 광섬유 FPV: 드론팀이 근처에 적 재머가 있다고 알거나 최근 FPV를 전파 방해로 잃었으면 광섬유 FPV(팀마다 2대)를 띄운다.
      재밍에 걸리지 않지만 20% 느리고, 숲·건물 위를 지나면 줄이 걸려 끊길 수 있으며, 소리가 커서 2칸 더 멀리서 들린다.
   7) 분대 드론: 소총·공병 분대는 적과 맞닥뜨릴 곳(전방 구역·아는 적 8칸 안)으로 4칸 넘게 이동할 때 손바닥만 한 정찰 드론(블랙호넷급)을 앞 5칸으로 띄워 먼저 본다(45초, 120초마다,
      세력당 동시에 둘). 그 드론이 본 적은 곡사 관측에도 쓰인다. 조용해서 1.5칸 안에서만 들린다. */
const CUAS={q:.25,react:.6,
  hear:{still:8,inf:5,veh:2.5,bldg:3},foLoud:2,sqdHear:1.5,
  watch:6,moveCd:25,ring:[2,2.8,3.5],
  net:{t:25},
  bd10:{r:5,k:.65,keep:3},
  // 대드론 사격 [사거리(칸), 한 번 쏠 때 떨어뜨릴 확률]. 대공팀·대공포·자주대공포는 원래 사격 규칙(05f-air·05f3-aa)으로 쏜다.
  gun:{rifle:[4,.22],eng:[4,.22],mg:[6,.18],hmv:[8,.2],ifv:[10,.3],bmp:[9,.25],tank:[6,.45]},
  gunCd:{tank:8},high:.6,close:[1.5,1.4],therm:{tank:1,ifv:1,bmp:1},
  fo:{stock:2,spd:.8,snag:.05,known:6,lossT:60},
  sqd:{types:{rifle:1,eng:1},life:45,cd:120,max:2,ahead:5,minPath:4}};

const cuNow=()=>G.time||0;
const cuDrone=u=>{const t=UT[u.type];return !!(t&&t.fly&&!t.heli);};
function cuHearR(u){const t=UT[u.type];if(t.fly)return 0;const moving=!!(u.path&&u.path.length);
  if(cell(u.r,u.c).t==='bldg')return CUAS.hear.bldg;if(!moving)return CUAS.hear.still;return t.cls==='veh'?CUAS.hear.veh:CUAS.hear.inf;}
function cuHearWx(){try{return (typeof SEE==='object'&&SEE.hearWx&&typeof wxKind==='function')?(SEE.hearWx[wxKind()]??1):1;}catch(e){return 1;}}
/* 드론 d를 u가 알아채는가(소리 또는 눈) */
function cuNotices(u,d,W){const dd=Math.hypot(d.x-u.x,d.z-u.z);let R=cuHearR(u)*W;if(d.fo)R+=CUAS.foLoud;if(d.sqd)R=Math.min(R,CUAS.sqdHear);
  if(dd<=R)return true;if(dd>visRange(u)+2)return false;return spots(u,d);}

/* ---------- 1) 공중 감시병: 탐지·보고 ---------- */
function cuDetect(){const t=cuNow();const D=G.units.filter(u=>cuDrone(u));const W=cuHearWx();
  for(const u of G.units){if(UT[u.type].fly)continue;let hit=null;
    for(const d of D){if(d.nat===u.nat)continue;if(Math.abs(d.x-u.x)>12||Math.abs(d.z-u.z)>12)continue;if(cuNotices(u,d,W)){if(!hit||(UT[d.type].kami&&!UT[hit.type].kami))hit=d;}}
    if(hit){if(u._uasT==null||t-(u._uasL??-99)>3)u._uasT=t;u._uasL=t;u._uasD=hit.id;cuReport(u,hit);}
    else if(u._uasT!=null&&t-(u._uasL??-99)>3){u._uasT=null;u._uasD=null;}}}
function cuReport(u,d){const n=u.nat,t=cuNow();const R=(G._uasN=G._uasN||{})[n]||(G._uasN[n]={});if(R[d.id]!=null)return;R[d.id]=t;
  if(typeof memPut==='function'&&G.fog)try{memPut(n,d,d.x,d.z,'see');}catch(e){}
  if(FXH.uasSpot)try{FXH.uasSpot(u,d);}catch(e){}
  const k='_uasLog'+n;if(!isAI(n)&&t-(G[k]??-99)>6){G[k]=t;L(`${natName(n)} 공중 감시: 적 ${d.sqd?'소형 정찰드론':d.fo?'광섬유 FPV':UT[d.type].n} 발견 (${UT[u.type].n})`);}}
const cuAlert=(u,t)=>u._uasT!=null&&t-u._uasT>=CUAS.react;

/* ---------- 2) 상시 관측: 드론이 내려다보면 자리를 옮긴다 ---------- */
function cuWatchedBy(u){for(const d of G.units){if(d.nat===u.nat||d.type!=='drone'||d.sqd)continue;   // 분대 드론(손바닥만 한 것)은 잘 안 보여 들킨 줄 모른다
    if(Math.abs(d.x-u.x)>15||Math.abs(d.z-u.z)>15)continue;if(spots(d,u))return d;}return null;}
function cuHidden(u){const x=cell(u.r,u.c);if(UT[u.type].cls==='inf')return x.t==='bldg'||(x.t==='park'&&!x.yard)||(typeof trenchAt==='function'&&trenchAt(u.x,u.z));
  return (x.t==='park'&&!x.yard)||x.t==='rubble';}
function cuFighting(u,t){const ls=u.lastShot,tg=ls&&G.units.find(z=>z.id===ls.tgt);const air=(u._cuShot&&t-u._cuShot.t<8)||(tg&&UT[tg.type].fly);
  return (!air&&t-(u.firedT??-99)<8)||t-(u._hitT??-99)<8||(u.supp||0)>.3;}
function cuRelocate(u,t,objs){if(u.hold||!cvIdle(u)||u.sqd)return;const x=cell(u.r,u.c);if(x.obj)return;
  if(t-(u._uasMv??-99)<CUAS.moveCd||cuFighting(u,t)||cuHidden(u)){u._wch=null;return;}
  const d=cuWatchedBy(u);if(!d||u._uasT==null){u._wch=null;return;}
  if(u._wch==null){u._wch=t;return;}if(t-u._wch<CUAS.watch)return;
  const inf=UT[u.type].cls==='inf';const foe=typeof cvFoe==='function'?cvFoe(u):null;
  const s=cvRing(u,u.x,u.z,CUAS.ring,(px,pz)=>{const tl=tileAt(px,pz);if(!tl)return -1e9;let v=0;
    if(tl.t==='park'&&!tl.yard)v+=1.5;else if(tl.t==='rubble')v+=.7;else if(tl.t==='bldg')v+=inf?1.6:-1e9;
    else if(inf&&typeof trenchAt==='function'&&trenchAt(px,pz))v+=1.3;else v+=coverAt(px,pz,inf?'inf':'veh',objs)*.6;
    if(foe){const d0=Math.hypot(foe[0]-u.x,foe[1]-u.z),d1=Math.hypot(foe[0]-px,foe[1]-pz);if(d1<d0-.5)v-=(d0-d1)*.7;}
    const pd=Math.hypot(px-d.x,pz-d.z);v+=Math.min(pd,6)*.08;return v-Math.hypot(px-u.x,pz-u.z)*.12;});
  u._uasMv=t;u._wch=null;if(!s||s[2]<.4)return;
  if(cvGo(u,s[0],s[1],'uasMove')&&!isAI(u.nat))L(`${natName(u.nat)} ${UT[u.type].n} 적 드론에 노출, 자리 옮김`);}

/* ---------- 3) 위장망 ---------- */
const cuNetType=u=>{const t=UT[u.type];return t.cls==='veh'&&!t.fly&&u.type!=='vbied';};
function cuNetTick(u,t){if(!cuNetType(u))return;const still=t-(u._movT??t)>=CUAS.net.t,quiet=t-(u.firedT??-99)>=CUAS.net.t;
  const on=still&&quiet&&!(u.path&&u.path.length)&&u.towBy==null&&u.tow==null;if(on&&!u.net){u.net=1;u._netT=t;}else if(!on&&u.net)u.net=0;}

/* ---------- 4) 전투 훈련 10: FPV가 오면 흩어져 엎드린다 ---------- */
function cuBd10(u,t){if(UT[u.type].cls!=='inf'||!u._men||cell(u.r,u.c).t==='bldg')return;if(u._uasT==null)return;
  const d=G.units.find(z=>z.id===u._uasD);if(!d||!UT[d.type].kami||Math.hypot(d.x-u.x,d.z-u.z)>CUAS.bd10.r)return;
  if(u._bd10==null||t-u._bd10>CUAS.bd10.keep)L2bd(u);u._bd10=t;
  for(const m of u._men){if(m.dead||m.gone||m.down||m.task)continue;m.pr=Math.max(m.pr||0,2.2);}}
if(typeof STZ_SAY==='object')STZ_SAY.drone=['드론! 드론!','FPV 온다! 흩어져!','머리 위! 엎드려!'];
function L2bd(u){if(!isAI(u.nat)&&typeof L==='function')L(`${natName(u.nat)} ${UT[u.type].n} 드론 접근! 흩어져 엎드림`);if(typeof stzSay==='function')stzSay(u,'drone');if(FXH.bd10)try{FXH.bd10(u);}catch(e){}}
// FPV 폭발: 미리 흩어진 분대는 덜 다친다
regWrap('fpvBoom',6995,'bd10',function(next,u,e){const k=e&&UT[e.type].cls==='inf'&&e._bd10!=null&&cuNow()-e._bd10<=CUAS.bd10.keep&&cell(e.r,e.c).t!=='bldg';
  const old=G._fpvK;G._fpvK=k?CUAS.bd10.k:1;try{return next(u,e);}finally{G._fpvK=old;}});
regWrap('harm',6995,'bd10',function(next,u,amt,by,o){if(G&&G._fpvK!=null&&G._fpvK!==1&&u&&UT[u.type].cls==='inf'&&o&&(o.kind==='blast'||o.kind==='frag'))amt*=G._fpvK;return next(u,amt,by,o);});

/* ---------- 5) 대드론 사격 ---------- */
function cuSky(s){const x=cell(s.r,s.c);return !(x.t==='bldg'&&eye(s)<bldgH(x));}   // 건물 안쪽 방에서는 하늘이 안 보인다
function cuFire(t){const nk=typeof nightK==='function'?nightK():0;const wk=G.wx==='rain'?.85:G.wx==='storm'?.6:G.wx==='fog'?.8:1;
  for(const s of G.units){const g=CUAS.gun[s.type];if(!g||!cuAlert(s,t)||(s.cd||0)>0||(s.supp||0)>1||s.climb||s.hp<=0)continue;
    if(typeof amOf==='function'&&amOf(s)!=null&&amOf(s)<1)continue;if(!cuSky(s))continue;
    let best=null,bs=-1;
    for(const d of G.units){if(d.nat===s.nat||!cuDrone(d))continue;const hi=!UT[d.type].kami;const R=g[0]*(hi?CUAS.high:1);const dd=Math.hypot(d.x-s.x,d.z-s.z);if(dd>R)continue;
      const [sx,sz]=posOf(s);if(!losPt(sx,sz,eye(s),d.x,d.z,hi?3:(d.air&&d.air.dive?.9:1.8)))continue;
      const sc=(UT[d.type].kami?2:1)/(1+dd)+(d.tgt===s.id?2:0);if(sc>bs){bs=sc;best=d;}}
    if(!best)continue;const d=best,dd=Math.hypot(d.x-s.x,d.z-s.z),hi=!UT[d.type].kami;
    let p=g[1]*(1-.4*dd/g[0])*(hi?CUAS.high:1);if(dd<CUAS.close[0])p*=CUAS.close[1];if(d.fo)p*=1.15;if(d.air&&d.air.dive)p*=.8;
    if(!CUAS.therm[s.type])p*=1-.45*nk;p*=wk;if((s.supp||0)>0)p*=.7;p=Math.min(.75,p);
    s.cd=CUAS.gunCd[s.type]??(COOL[s.type]||1.5);s.firedT=t;s.face=Math.atan2(d.z-s.z,d.x-s.x)*180/Math.PI;s._cuShot={t,id:d.id};
    if(s.am!=null&&s.type!=='tank')s.am=Math.max(0,s.am-.25);
    try{FXH.fire(s,Math.floor(d.z),Math.floor(d.x));}catch(e){}
    if(Math.random()>=p)continue;
    if(hi&&(d.hp||1)>1){d.hp-=2;if(d.hp>0)continue;}
    if(!isAI(s.nat)||!isAI(d.nat))L(`${natName(s.nat)} ${UT[s.type].n} 대드론 사격, 적 ${d.sqd?'소형 드론':d.fo?'광섬유 FPV':UT[d.type].n} 격추`);
    d.hp=0;kill(d,s);}}

/* ---------- 6) 광섬유 FPV ---------- */
// 이 세력이 아는 적 재머(보이거나 기억하는) 가 p 근처에 있나
function cuJamKnown(n,x,z,R){for(const e of G.units){if(e.nat===n||!UT[e.type].jam)continue;if(Math.hypot(e.x-x,e.z-z)>R+UT[e.type].jam)continue;
    if(!G.fog||seen(e,n))return true;const m=G.mem&&G.mem[n]&&G.mem[n][e.id];if(m)return true;}return false;}
regWrap('launchFpv',6995,'fiber',function(next,u,e){const f=next(u,e);if(!f)return f;if(u.fo==null)u.fo=CUAS.fo.stock;
  const lost=cuNow()-(u._jamLoss??-1e9)<CUAS.fo.lossT;const near=e?cuJamKnown(u.nat,e.x,e.z,CUAS.fo.known*.5):cuJamKnown(u.nat,u.x,u.z,CUAS.fo.known);
  if(u.fo>0&&(lost||near)){u.fo--;f.fo=1;if(!isAI(u.nat))L(`${natName(u.nat)} 드론팀 광섬유 FPV 이륙 (전파 방해 회피, 남은 ${u.fo}대)`);}
  return f;});
regWrap('jammedBy',6995,'fiber',function(next,u){if(u&&u.fo)return null;return next(u);});
regHook('airDown',6995,'fiber-loss',function(u,why){if(why!=='jam'||u.op==null)return;const op=G.units.find(z=>z.id===u.op);if(op)op._jamLoss=cuNow();});
regHook('droneTick',6995,'fiber-pre',function(u,dt){if(u.fo){u._fpx=u.x;u._fpz=u.z;}},'pre');
regHook('droneTick',6995,'fiber-post',function(u,dt){if(!u.fo||!G.units.includes(u)||u._fpx==null)return;
  u.x=u._fpx+(u.x-u._fpx)*CUAS.fo.spd;u.z=u._fpz+(u.z-u._fpz)*CUAS.fo.spd;u._fpx=null;
  const tl=tileAt(u.x,u.z);if(tl&&((tl.t==='park'&&!tl.yard)||tl.t==='bldg')&&!(u.air&&u.air.dive)&&Math.random()<CUAS.fo.snag*dt){
    L(`${natName(u.nat)} 광섬유 FPV 줄 걸려 끊김`);airDown(u);FXH.kill(u);airRemove(u);}});

/* ---------- 7) 분대 드론 ---------- */
function cuPathLen(u){const P=u.path;if(!P||!P.length)return 0;let L0=0,px=u.x,pz=u.z;for(const p of P){L0+=Math.hypot(p[0]-px,p[1]-pz);px=p[0];pz=p[1];}return L0;}
function cuAhead(u,D){const P=u.path;let px=u.x,pz=u.z,left=D;if(P&&P.length)for(const p of P){const s=Math.hypot(p[0]-px,p[1]-pz);if(s>=left){const k=left/(s||1);return [px+(p[0]-px)*k,pz+(p[1]-pz)*k];}left-=s;px=p[0];pz=p[1];}
  if(left>=D){const f=(u.face||0)*Math.PI/180;return [u.x+Math.cos(f)*D*.6,u.z+Math.sin(f)*D*.6];}return [px,pz];}
/* 적과 맞닥뜨릴 곳으로 가는가: 가는 곳이 전방 구역이거나, 아는 적(30초 안에 보거나 들은)이 그 둘레 8칸 안에 있다 */
function cuToContact(u,t){const P=u.path;const e=P[P.length-1];if(!e)return false;
  if(typeof zoneAt==='function'&&G.units.some(o=>o.nat!==u.nat))try{if(zoneAt(u.nat,e[0],e[1])==='front')return true;}catch(er){}
  const M=typeof memOf==='function'?memOf(u.nat):{};for(const id in M){const m=M[id];if(t-m.t>30)continue;if(Math.hypot(m.x-e[0],m.z-e[1])<8)return true;}
  for(const o of G.units){if(o.nat===u.nat||UT[o.type].fly)continue;if(Math.hypot(o.x-e[0],o.z-e[1])<8&&(!G.fog||seen(o,u.nat)))return true;}
  return false;}
function cuSqdLaunch(t){if(typeof airGrounded==='function'&&airGrounded('drone'))return;const per={};
  for(const d of G.units)if(d.sqd)per[d.nat]=(per[d.nat]||0)+1;
  for(const u of G.units){if(!CUAS.sqd.types[u.type]||u.hp<=0||u.climb||u.cqb)continue;if((per[u.nat]||0)>=CUAS.sqd.max)continue;
    if(t-(u._sqdT??-1e9)<CUAS.sqd.cd||cell(u.r,u.c).t==='bldg'||u.tun||u.tunPlan||u.under)continue;if(cuPathLen(u)<CUAS.sqd.minPath)continue;
    if(G.units.filter(o=>o.nat===u.nat).length>=(typeof unitCap==='function'?unitCap()-2:999))continue;   // 증원 자리를 막지 않는다
    if(!cuToContact(u,t))continue;
    const d=mkUnit(u.nat,'drone',u.r,u.c);d.x=u.x;d.z=u.z;d.hp=1;d.sqd=u.id;d.job='sqd';d.done=true;d.path=[];d._sqdEnd=t+CUAS.sqd.life;d.air={born:t};
    u._sqdT=t;per[u.nat]=(per[u.nat]||0)+1;if(FXH.fpvLaunch)try{FXH.fpvLaunch(u,d);}catch(e){}
    if(!isAI(u.nat)&&t-(G['_sqL'+u.nat]??-99)>20){G['_sqL'+u.nat]=t;L(`${natName(u.nat)} ${UT[u.type].n} 분대 드론으로 앞길 정찰`);}}}
function cuSqdFly(dt,t){for(const d of G.units.slice()){if(!d.sqd)continue;const o=G.units.find(z=>z.id===d.sqd);
    if(!o||t>=d._sqdEnd||(typeof airGrounded==='function'&&airGrounded('drone'))){airRemove(d);continue;}   // 배터리·회수: 손실로 세지 않는다
    d.path=[];d.tgt=null;const [tx,tz]=cuAhead(o,CUAS.sqd.ahead);const dx=tx-d.x,dz=tz-d.z,L0=Math.hypot(dx,dz);const sp=UT.drone.mv*SPD_K;
    if(L0>.05){const st=Math.min(L0,sp*dt);d.x=Math.min(N-.01,Math.max(.01,d.x+dx/L0*st));d.z=Math.min(N-.01,Math.max(.01,d.z+dz/L0*st));d.face=Math.atan2(dz,dx)*180/Math.PI;}
    rtCell(d);}}

/* ---------- 엔진에 끼우기 ---------- */
regHook('rtTick',6995,'cuas',function(dt){if(!G||!G.units||G.over)return;try{const t=cuNow();
    cuSqdFly(dt,t);
    if((G._cuT||0)>t)return;G._cuT=t+CUAS.q;
    cuDetect();cuFire(t);
    let objs=null;const slow=(G._cuS||0)<=t;if(slow)G._cuS=t+.5;
    for(const u of G.units.slice()){if(UT[u.type].fly)continue;cuNetTick(u,t);cuBd10(u,t);
      if(slow&&(UT[u.type].cls==='inf'||UT[u.type].cls==='veh')&&!UT[u.type].logi){if(!objs)objs=coverObjs();cuRelocate(u,t,objs);}}
    if(slow)cuSqdLaunch(t);
  }catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
// 위장망을 덮은 차량은 숨은 보병처럼 더 가까이 와야 보인다
regWrap('concealed',6995,'net',function(next,e){if(e&&e.net&&!firedRecently(e))return true;return next(e);});
// 분대 드론은 AI·부관이 따로 움직이지 않는다(u.job), 대공팀이 쫓는 대상에서도 빼지 않는다
if(typeof UT==='object'&&UT.drone)UT.drone.desc+='. 소총·공병 분대도 이동할 때 손바닥만 한 분대 드론을 잠깐 띄워 앞을 본다';
if(UT.dteam)UT.dteam.desc+='. 적 재머가 있으면 전파 방해를 받지 않는 광섬유 FPV(2대)를 먼저 씀';
