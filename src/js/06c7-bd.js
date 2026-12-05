/* ===================== BD: 2024 보병 교범의 빠진 전투 훈련 (계획 v2 묶음 A) =====================
   근거: ATP 3-21.8 Infantry Rifle Platoon and Squad (2024년 1월판, 2016년판 대체) 부록 E 전투 훈련 15종.
   이미 있던 것: BD1·1A 직사 접적 대응(06c3 소대 접적 정지·05zd·05z-drill), BD2·2A 소대·분대 공격(06c3),
   BD3 접촉 단절(06c3 교대 철수), BD4·4A 매복 대응(05zd), BD5 벙커(05k-fort2), BD6 방 소탕(05k-cqb),
   BD7 참호(06j-siege), BD8 장애물 개척(05i-breach), BD10 항공기·드론 대응(06za-cuas). 14·15(핵·화학)는 게임에 없다.
   여기서 더하는 넷(부대가 명령 없이 알아서 한다):
   BD9  간접 사격 대응(07-PLT-D9504): "포탄!" 외치고 엎드리는 것·멈춘 부대가 자리를 옮기는 것은 05zc-cover에 있다.
        더하는 것: 움직이던 부대도 낙하 지역에 들면 지휘자가 정한 방향·거리로 낙하 지역 밖 엄폐까지 빠지고(적 쪽 제외),
        포격이 그치면 인원을 확인하고 원래 가던 곳으로 다시 간다.
   BD11 정지 시 경계(07-PLT-D9508): 교전 없이 멈춘 부대는 사방 경계 구역을 나눈다. 핵심 화기(기관총·대전차·전차·장갑차)는
        가장 위험한 쪽을, 나머지는 바깥을 향해 고르게 맡는다. 차량 포탑이 자기 구역을 겨누고, 길·맨땅에 선 보병은
        바로 옆 엄폐로 비켜 서며(부관·AI만), 둘레 약 25m(2칸)를 살펴 숨은 적을 찾아낸다(5·25m 점검).
   BD12 급속 공격(07-PLT-D9511): 이동 중 접적했는데 우리가 2배 넘게 강하면 길게 계획하지 않고 바로 친다.
        예비대를 남기지 않고, 화력 기반이 쏘기 시작하면(최대 4초) 측면조가 출발하며, 적이 눌리면 6초 만에 돌격한다.
   BD13 직사 사격 하 하차(07-SQD-D9506): 탄 분대가 적 발견·피격으로 내릴 때 차량이 정면을 적에게 돌리고
        (뒤 램프가 적 반대쪽), 연막탄을 쏘고, 분대는 차체 뒤 엄폐로 붙는다. 차량은 하차하는 몇 초 동안 그 자리에서 엄호한다.
   1칸 ≈ 12m. 엔진 함수는 감싸지 않고 regHook으로 얹는다(02c-hooks). */
const BD={
  ind:{r:1.9,fresh:4,ring:[2.4,3,3.6],quiet:8,cd:10},
  halt:{t:5,clear:8,grp:3,chk:2,step:[.35,.6,.85],stepCd:20,q:1,key:{mg:1,at:1,tank:1,ifv:1,bmp:1,hmv:1}},
  hasty:{k:2,sbf:4,asT:6,win:3},
  dis:{hold:5,cover:[.35,.6,.9]}};
const bdNow=()=>G.time||0;
function bdN(k){if(typeof tacN==='function')tacN('bd_'+k);}
const bdErr=e=>{(G.errs=G.errs||[]).push(String(e&&e.stack||e));};
const bdManual=u=>u.man!=null&&typeof autoManual==='function'&&autoManual(u);
const bdDeg=(x,z)=>Math.atan2(z,x)*180/Math.PI;
/* 이 세력이 아는(기억하는) 가장 가까운 지상 적 자리 */
function bdFoe(n,x,z,maxAge){const M=memOf(n),t=bdNow();let b=null,bd=1e9;
  for(const id in M){const p=M[id];if(t-p.t>(maxAge||20))continue;if(UT[p.ty]&&UT[p.ty].fly)continue;const d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;b=[p.x,p.z,d];}}
  return b;}

/* ---------- BD9 간접 사격 대응: 움직이던 부대도 낙하 지역 밖으로 ---------- */
function bdInd(u,objs){const t=bdNow();const A=G._art;if(!A||!A.length)return;if(u.hold||u.climb||u.cqb||u.job||u.esc||u.post||u.lj||u.towBy!=null)return;
  const tu=UT[u.type];if(tu.cls!=='inf'||tu.fly)return;if(!(u.path&&u.path.length))return;if(t-(u._bd9T??-99)<BD.ind.cd)return;
  if(cell(u.r,u.c).t==='bldg')return;
  const H=A.filter(b=>t-b.t<BD.ind.fresh&&b.n!==u.nat&&Math.hypot(b.x-u.x,b.z-u.z)<BD.ind.r);if(!H.length)return;
  const cx=H.reduce((a,b)=>a+b.x,0)/H.length,cz=H.reduce((a,b)=>a+b.z,0)/H.length;
  const end=u.dest||u.path[u.path.length-1];
  // 가는 길이 낙하 지역에서 멀어지는 중이면(앞으로 1.5칸 가면 더 멀어짐) 그대로 뛰어 빠진다
  {let px=u.x,pz=u.z,left=1.5;for(const q of u.path){const d=Math.hypot(q[0]-px,q[1]-pz);if(d>=left){px+=(q[0]-px)/d*left;pz+=(q[1]-pz)/d*left;left=0;break;}left-=d;px=q[0];pz=q[1];}
    if(Math.hypot(px-cx,pz-cz)>Math.hypot(u.x-cx,u.z-cz)+.9){u._bd9T=t;return;}}
  const foe=bdFoe(u.nat,u.x,u.z);
  const s=cvRing(u,u.x,u.z,BD.ind.ring,(x,z)=>{const dh=Math.hypot(x-cx,z-cz);if(dh<2)return -1e9;const tl=tileAt(x,z);let v=Math.min(dh,4)*.5;
    if(tl.t==='bldg')v+=1.2;else if(typeof trenchAt==='function'&&trenchAt(x,z))v+=1.4;else if(tl.t==='rubble')v+=.4;else v+=coverAt(x,z,'inf',objs)*.8;
    if(foe){const d0=Math.hypot(foe[0]-u.x,foe[1]-u.z),d1=Math.hypot(foe[0]-x,foe[1]-z);if(d1<d0-.5)v-=(d0-d1)*.8;}   // 적 쪽으로 뛰어들지 않는다
    if(end)v-=Math.hypot(end[0]-x,end[1]-z)*.05;   // 같은 값이면 가던 쪽
    return v-Math.hypot(x-u.x,z-u.z)*.15;});
  u._bd9T=t;if(!s||s[2]<-1e8)return;
  const keep=end?[end[0],end[1]]:null;const tk=u.tk&&u.tk.role;
  if(cvGo(u,s[0],s[1],'bd_ind')){u._bd9={dest:keep,t,tk,x:cx,z:cz};
    if(typeof stzSay==='function')try{stzSay(u,'boom');}catch(e){}
    if(!G.fog||!isAI(u.nat))L(`${natName(u.nat)} ${UT[u.type].n} 포격 낙하 지역 이탈`);}}
/* 포격이 그치면 인원 확인 뒤 원래 가던 곳으로 */
function bdIndBack(u){const b=u._bd9;if(!b)return;const t=bdNow();if(u.path&&u.path.length)return;
  const A=G._art||[];if(A.some(s=>t-s.t<BD.ind.quiet&&s.n!==u.nat&&Math.hypot(s.x-b.x,s.z-b.z)<BD.ind.r+1))return;
  u._bd9=null;bdN('indBack');
  if(!G.fog||!isAI(u.nat))L(`${natName(u.nat)} ${UT[u.type].n} 포격 그침, 인원 확인 후 이동 재개`);
  if(b.tk&&u.tk&&u.pl)return;   // 소대 두뇌(06c)가 다음 자리를 정한다
  if(b.dest&&!u.hold&&!u.cqb&&!u.job&&Math.hypot(b.dest[0]-u.x,b.dest[1]-u.z)>.5){const P=pathPts(u,b.dest[0],b.dest[1]);if(P.length){u.path=P;u.dest=b.dest.slice();}}}

/* ---------- BD11 정지 시 경계 ---------- */
const bdGV=u=>{const t=UT[u.type];return !t.fly&&!t.logi&&!t.ind&&(t.cls==='inf'||t.cls==='veh');};
function bdHaltOK(u,t){if(!bdGV(u))return false;if(u.path&&u.path.length||u.climb||u.cqb||u.job||u.esc||u.post||u.lj||u.towBy!=null||u.board)return false;
  if(u.sqd)return false;if(t-(u.firedT??-99)<10||t-(u._hitT??-99)<10||(u.supp||0)>.2)return false;
  if((u._bdS??t)>t-BD.halt.t)return false;
  const f=bdFoe(u.nat,u.x,u.z);return !(f&&f[2]<BD.halt.clear);}
/* 가장 위험한 쪽(라디안): 기억하는 가장 가까운 적, 없으면 적 세력의 집결지 쪽 */
function bdThreat(n,x,z){const f=bdFoe(n,x,z,60);if(f)return Math.atan2(f[1]-z,f[0]-x);
  let b=null,bd=1e9;for(const m of G.order||[]){if(m===n||!G.nats[m]||!G.nats[m].alive||!hostile(m,n))continue;let p;try{p=ccpOf(m);}catch(e){p=null;}
    if(!p)continue;const d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;b=p;}}
  return b?Math.atan2(b.z-z,b.x-x):0;}
function bdHalt(n,objs){const t=bdNow();const U=G.units.filter(u=>u.nat===n&&bdGV(u));
  for(const u of U){if(u.path&&u.path.length||u.climb){u._bdS=null;u._sec=null;u._chk=0;continue;}if(u._bdS==null)u._bdS=t;}
  const Q=U.filter(u=>bdHaltOK(u,t));for(const u of U)if(u._sec&&!Q.includes(u))u._sec=null;
  const done=new Set();
  for(const u of Q){if(done.has(u))continue;const C=[u];done.add(u);
    for(let i=0;i<C.length;i++)for(const o of Q)if(!done.has(o)&&Math.hypot(o.x-C[i].x,o.z-C[i].z)<BD.halt.grp){done.add(o);C.push(o);}
    const cx=C.reduce((a,o)=>a+o.x,0)/C.length,cz=C.reduce((a,o)=>a+o.z,0)/C.length;const th=bdThreat(n,cx,cz);
    // 구역 나누기: 핵심 화기가 위험한 쪽, 나머지는 바깥으로 고르게
    const k=C.length;const S=[];for(let i=0;i<k;i++)S.push(th+i*6.283/k);
    const key=C.filter(o=>BD.halt.key[o.type]),rest=C.filter(o=>!BD.halt.key[o.type]);
    const order=[...key.sort((a,b)=>Math.abs(hDeg(bdDeg(a.x-cx,a.z-cz),th*180/Math.PI))-Math.abs(hDeg(bdDeg(b.x-cx,b.z-cz),th*180/Math.PI))),...rest];
    const free=S.slice();
    for(const o of order){let bi=0,bs=1e9;const oa=k>1&&Math.hypot(o.x-cx,o.z-cz)>.2?Math.atan2(o.z-cz,o.x-cx):th;
      for(let i=0;i<free.length;i++){const d=BD.halt.key[o.type]&&o===order[0]?i:Math.abs(hDeg(free[i]*180/Math.PI,oa*180/Math.PI));if(d<bs){bs=d;bi=i;}}
      const a=free.splice(bi,1)[0];const first=!o._sec;o._sec={a,t};if(first){bdN('sec');bdHaltSet(o,objs,th);}}}}
/* 구역을 처음 맡을 때: 5·25m 점검, 길·맨땅의 보병은 바로 옆 엄폐로 */
function bdHaltSet(u,objs,th){const t=bdNow();
  for(const e of G.units){if(!hostile(e.nat,u.nat)||UT[e.type].fly)continue;if(Math.hypot(e.x-u.x,e.z-u.z)>BD.halt.chk)continue;
    const x=cell(e.r,e.c);if(x.t==='bldg'&&!(u.r===e.r&&u.c===e.c))continue;   // 건물 안까지는 못 뒤진다
    const o=memOf(u.nat)[e.id];if(o&&t-o.t<1)continue;memPut(u.nat,e,e.x,e.z,'chk');bdN('chk');
    if(!G.fog||!isAI(u.nat))L(`${natName(u.nat)} ${UT[u.type].n} 주변 점검 중 숨은 적 발견`);}
  if(UT[u.type].cls!=='inf'||!aiRun(u.nat)||u.hold||bdManual(u)||t-(u._bdStep??-99)<BD.halt.stepCd)return;
  const own=tileAt(u.x,u.z);if(!own||own.t==='bldg')return;if(typeof trenchAt==='function'&&trenchAt(u.x,u.z))return;
  if(u.tk&&(u.tk.role==='cap'||u.tk.role==='hold'))return;   // 거점을 잡거나 지키는 자리는 소대 두뇌가 골랐다
  if(G.objs&&G.objs.some(o=>Math.hypot(o.c+.5-u.x,o.r+.5-u.z)<2.2))return;   // 거점 둘레는 비우지 않는다(점령·장악 판정)
  const ux=Math.cos(u._sec.a),uz=Math.sin(u._sec.a);const cv=(x,z)=>{const tl=tileAt(x,z);if(!tl)return 0;if(tl.t==='bldg')return COVK.bldg.v;
    return Math.max(TT[tl.t].cov||0,dirCoverAt(x,z,ux,uz,'inf',u,objs).cov);};
  const cur=cv(u.x,u.z);if(cur>=.25&&own.t!=='road')return;
  u._bdStep=t;const s=cvRing(u,u.x,u.z,BD.halt.step,(x,z)=>{const tl=tileAt(x,z);return cv(x,z)+(tl&&tl.t!=='road'?.15:0)-Math.hypot(x-u.x,z-u.z)*.2;});
  if(s&&cv(s[0],s[1])+(tileAt(s[0],s[1]).t!=='road'?.15:0)>=cur+(own.t==='road'?.05:.15)&&cvGo(u,s[0],s[1],'bd_step'))bdN('step');}
/* 차량 포탑은 쏠 표적이 없으면 맡은 구역을 겨눈다 */
function bdTurret(){const t=bdNow();for(const u of G.units){if(!u._sec||UT[u.type].cls!=='veh'||u.tgt!=null||t-(u.firedT??-99)<4)continue;if(u._aimT!=null&&t-u._aimT<1&&u._aimBd!==1)continue;
  u._aim=u._sec.a*180/Math.PI;u._aimT=t;u._aimBd=1;}}

/* ---------- BD12 급속 공격 ---------- */
function bdHastyOK(p,M,K,str,est){if(p.human||!aiRun(p.nat)||p.mode==='defend'||p.mode==='support'||p.mode==='recon')return false;
  if(!K.length||est<=0||str<est*BD.hasty.k)return false;
  const veh=K.some(k=>UT[k.ty]&&UT[k.ty].cls==='veh');if(veh&&!M.some(u=>u.type==='at'||u.type==='eng'))return false;   // 차량을 칠 화기가 없으면 서두르지 않는다
  return true;}
regHook('tacContact',6070,'bd12-pre',function(p,M,K,objs,str,est){const t=bdNow();
  if(p.st==='contact'&&t-(p.stT??t)<=BD.hasty.win&&p._bdHc!==p.stT){p._bdHc=p.stT;p._hasty=bdHastyOK(p,M,K,str,est)?t:null;
    if(p._hasty!=null){bdN('hasty');if(!G.fog||!isAI(p.nat))L(`${natName(p.nat)} 소대 급속 공격`);}}
  if(p.st!=='contact'&&p.st!=='assault')p._hasty=null;},'pre');
regHook('tacContact',6070,'bd12',function(p,M,K,objs,str,est){if(p._hasty==null||!p.roles||p.human)return;const t=bdNow();
  const B=M.filter(u=>p.roles[u.id]==='bof');const fired=!B.length||B.some(u=>t-(u.firedT??-99)<4)||t-p.stT>BD.hasty.sbf;
  for(const u of M){const r=p.roles[u.id];if(r==='res'||(r==='wait'&&fired)){p.roles[u.id]='man';if(u.tk&&(u.tk.role==='res'||u.tk.role==='wait'))u.tk.at=-99;bdN('hastyGo');}}
  if(p.st!=='contact'||t-p.stT<BD.hasty.asT||t-(p.asT??-99)<30)return;
  const F=K.find(k=>k.id===p.foc);const fe=F&&F.e;if(!fe||!G.units.includes(fe))return;
  const supd=(typeof pinned==='function'&&pinned(fe))||fe.brk||(fe.mor??80)<35||(fe.supp||0)>=1;
  const man=M.filter(u=>p.roles[u.id]==='man');
  if(supd&&man.length&&man.every(u=>tacIdle(u)||u.tk.role==='flank')){p.st='assault';p.stT=t;p.asT=t;tacN('assault');bdN('hastyAssault');
    for(const u of man)u.tk.at=-99;}});

/* ---------- BD13 직사 사격 하 하차 ---------- */
function bdThreatOf(v){let b=null,bd=1e9;for(const e of G.units){if(!hostile(e.nat,v.nat)||UT[e.type].fly)continue;if(G.fog&&!seen(e,v.nat))continue;
    const d=Math.hypot(e.x-v.x,e.z-v.z);if(d<bd&&d<14){bd=d;b=[e.x,e.z];}}
  if(!b&&v._arcT!=null&&bdNow()-v._arcT<2){const f=bdFoe(v.nat,v.x,v.z,5);if(f)b=[f[0],f[1]];}
  return b;}
regWrap('fleetUnload',6070,'bd13',function(next,v,why){if(!v||(why!=='contact'&&why!=='hit')||!(v.pax&&v.pax.length))return next(v,why);
  const th=bdThreatOf(v);if(!th)return next(v,why);const t=bdNow();
  // 정면을 적에게: 뒤 램프가 적 반대쪽이 된다
  const deg=bdDeg(th[0]-v.x,th[1]-v.z);if(!(v.vd&&v.vd.mob)){v.hd=deg;v.face=deg;v.tf=deg;v._aim=deg;v._aimT=t;}
  // 연막탄: 차량과 적 사이
  if(v.vsm==null)v.vsm=(REAL.vsmk||{})[v.type]||0;
  if(v.vsm>0&&t-(v._smT??-99)>=8){const d=Math.hypot(th[0]-v.x,th[1]-v.z)||1;const ux=(th[0]-v.x)/d,uz=(th[1]-v.z)/d;
    if(popSmoke(v.x+ux*.9,v.z+uz*.9)){popSmoke(v.x+ux*.5,v.z+uz*.5);v.vsm--;v._smT=t;if(typeof FXH.vsmoke==='function')try{FXH.vsmoke(v,ux,uz);}catch(e){}bdN('disSmoke');}}
  const P=v.pax.slice();const r=next(v,why);
  const objs=coverObjs();
  for(const u of P){if(!G.units.includes(u))continue;u._bd13=t;
    const s=cvRing(u,u.x,u.z,BD.dis.cover,(x,z)=>{const d=Math.hypot(th[0]-x,th[1]-z)||1;const c=dirCoverAt(x,z,(th[0]-x)/d,(th[1]-z)/d,'inf',u,objs).cov;
      const tl=tileAt(x,z);const b=tl&&tl.t==='bldg'?COVK.bldg.v:0;const away=Math.hypot(th[0]-x,th[1]-z)-Math.hypot(th[0]-u.x,th[1]-u.z);
      return Math.max(c,b,TT[tl.t].cov||0)*3+Math.min(away,.6)-Math.hypot(x-u.x,z-u.z)*.4;});
    if(s&&Math.hypot(s[0]-u.x,s[1]-u.z)>.1)cvGo(u,s[0],s[1],'bd_disCover');}
  v._bd13={t,x:th[0],z:th[1]};v.path=[];v.dest=null;bdN('dis');
  if(!G.fog||!isAI(v.nat))L(`${natName(v.nat)} ${UT[v.type].n} 정면을 적에게 돌리고 분대 하차 엄호`);
  return r;});
/* 하차하는 동안 차량은 그 자리에서 엄호한다(대전차 피격 연막 후진은 그대로) */
function bdDisHold(){const t=bdNow();for(const v of G.units){const b=v._bd13;if(!b||UT[v.type].cls!=='veh')continue;
  if(t-b.t>BD.dis.hold){v._bd13=null;continue;}if(v.rev&&v.rev>t)continue;if(v.path&&v.path.length){v.path=[];v.dest=null;}}}

/* ---------- 엔진에 얹기 ---------- */
regHook('rtTick',6070,'bd',function(dt){if(!G||G.over||!G.units)return;
  try{bdDisHold();bdTurret();
    const t=bdNow();if((G._bdT||0)>t)return;G._bdT=t+.5;let objs=null;
    for(const u of G.units.slice()){if(u._bd9)bdIndBack(u);if(!(u.path&&u.path.length)||!G._art||!G._art.length)continue;if(!objs)objs=coverObjs();bdInd(u,objs);}
    if((G._bdHT||0)>t)return;G._bdHT=t+BD.halt.q;if(!objs)objs=coverObjs();
    for(const n of G.order||[])if(G.nats[n]&&G.nats[n].alive)bdHalt(n,objs);
  }catch(e){bdErr(e);}});
