/* ===================== 뉴스 중계 확장: 헬기 생중계 · 종군기자 현장 연결 =====================
   [뉴스 중계]를 켜면 방송사가 두 가지 방식으로 번갈아 전장을 보여 준다(송출 버튼으로 하나만 고를 수도 있다).
   ① 헬기 생중계(SKY): 뉴스 헬기가 높이 떠서 장망원으로 당겨 찍는다.
      - 대공팀·자주대공포·대공포 사거리 밖(사거리+여유)에서만 돈다. 가까이 대공 화기가 있으면 그 반대쪽으로 자리를 옮긴다.
      - 헬기 진동처럼 잘게 떨리고(짐벌이 잡아 주는 큰 흔들림은 적다), 화면에 고도·방위·위협권 표시가 뜬다.
   ② 종군기자 현장 연결: 교전 중인 보병 곁에 붙은 기자의 눈높이 카메라(07r 기자 카메라)로 넘어간다.
      - 기자는 한 세력 부대와 계속 동행한다. 가까운 총탄·폭발에 움찔 몸을 낮추고 화면이 튄다. 걸을 때 흔들리고, 숨소리만큼 떨린다.
      - 왼쪽 위에 REC·기자 이름·타임코드, 아래 자막에 '현장 연결'. 교전이 잦아들거나 시간이 되면 스튜디오(감독 샷)로 돌아간다.
   ③ 쏘는 쪽과 맞는 쪽을 둘 다 담는다: 뉴스 샷은 사격하는 부대와 그 표적을 한 화면에 넣는다(옆에서 보는 구도, 화각에 맞춰 거리 확보).
      건물·언덕·나무가 둘 중 하나를 가리면 가림 검사가 각도를 바꾼다(08v2의 격자 검사와 실제 장면 광선 둘 다 두 부대에 쓴다).
   송출: 자동(헬기·종군기자·망원 섞기) · 헬기 · 종군기자 · 망원(전에 쓰던 것). UI.newsMode. */
const LIVE={corr:false,nat:null,end:0,t0:0,next:0,calm:0,name:'',zk:1.8,wasOn:false,fl:0,sky:null,lastSky:-1e9,hudT:0,aa:99};
const LIVE_MODES=[['mix','자동'],['sky','헬기'],['field','종군기자'],['tele','망원']];
const LV_ZK={tele:1.8,sky:2.6};
DIR_SHOT.nheli={min:10000,max:17000,p:.42,d:13};
/* 대공 위협권(칸): 사거리 + 여유. 휴대용 대공미사일 8칸, 기관포 차량·대공포 20~24칸(05f3-aa 기준) */
const LV_AA={aa:11,zu:22,spaa:26};
const LV_NAMES=['김서진','박도윤','이하린','최민재','정유나','한지후','오세아','윤태오','강하준','송아영'];
const lvMode=()=>UI.newsMode||'mix';

/* ---------- 대공 위협권 ---------- */
/* 카메라(헬기) 자리 C에서 가장 가까운 대공 화기까지의 여유(음수면 사거리 안). 높이도 비스듬한 거리에 넣는다 */
function lvAaMargin(C){if(!G)return 99;let m=99;for(const u of G.units){const r=LV_AA[u.type];if(!r||!(u.hp>0))continue;
    const d=Math.hypot(u.x-C.x,u.z-C.z,C.y);if(d-r<m)m=d-r;}return m;}
/* 같은 중심·거리에서 방향·거리를 바꿔 위협권 밖인 자리를 찾는다(원하는 방향에 가까운 순) */
function lvAaPlace(P){let best=P,bm=lvAaMargin(dirCamAt(P));if(bm>=0)return {...P,am:bm};
  for(const k of [1,1.25,1.6])for(const o of DIR_YO){const R={...P,yaw:P.yaw+o,d:P.d*k};const m=lvAaMargin(dirCamAt(R));if(m>=0)return {...R,am:m};if(m>bm){bm=m;best=R;}}
  return {...best,am:bm};}

/* ---------- 쏘는 쪽과 맞는 쪽을 한 화면에 ---------- */
/* 두 점이 가로로 한 화면에 들어오는 거리(감독의 기본 화각 기준; 뉴스 망원은 거리와 화각을 같이 곱하므로 구도는 같다) */
function lvFit(dd){const v=(NEWS.fov0||38)*Math.PI/180,asp=typeof V3!=='undefined'&&V3.cam&&V3.cam.aspect||1.6;
  const th=Math.tan(v/2)*Math.min(asp,2.2);return Math.min(46,(dd*1.25+1.8)/(2*th));}
/* 두 부대를 잇는 선에 수직인 방향(옆에서 보는 구도). 지금 방향과 가까운 쪽을 고른다 */
function lvSide(sh,U,T){const dx=T.x-U.x,dz=T.z-U.z;const a=Math.atan2(-dz,dx),b=a+Math.PI;
  const df=(p,q)=>Math.abs(Math.atan2(Math.sin(p-q),Math.cos(p-q)));return df(a,sh.yaw)<=df(b,sh.yaw)?a:b;}
/* 쏘는 부대의 표적이 바뀌면(또는 놓치면) 따라 바꾼다. 같은 표적을 계속 쏘는 동안은 그대로 둔다 */
function lvRefoe(sh,now){if(sh.uid==null||now-(sh.rt||0)<1500)return;sh.rt=now;const u=G.units.find(o=>o.id===sh.uid);if(!u)return;
  const t=sh.tid!=null&&G.units.find(o=>o.id===sh.tid);const nt=dirFoe(u);
  if(nt&&nt.id!==sh.tid&&(!t||!specVisible(t)||u.tgt===nt.id&&u.tgt!==sh.tid)){sh.tid=nt.id;sh.py=null;}}
function lvNheli(sh,now,u,t){const D=DIR_SHOT.nheli,age=(now-sh.t0)/1000;const U=u?dirPos(u):null,T=t?dirPos(t):null;
  let x,z;if(U&&T){x=(U.x+T.x)/2;z=(U.z+T.z)/2;}else if(U){x=U.x*.7+sh.x*.3;z=U.z*.7+sh.z*.3;}
  else{const o=sh.oi!=null&&G.objs[sh.oi];x=o?o.c+.5:sh.x;z=o?o.r+.5:sh.z;}
  const ly=(typeof v3TY==='function'?v3TY(x,z):0)+.05;let yaw=sh.yaw,need=0;
  if(U&&T){if(sh.py==null)sh.py=lvSide(sh,U,T);yaw=sh.py;need=lvFit(Math.hypot(U.x-T.x,U.z-T.z));}
  const P={x,z,ly,yaw:yaw+age*.02*sh.dir,pitch:D.p,d:Math.max(D.d,need)*LV_ZK.sky,aa:1};if(U&&T)P.pair=[U,T];
  return lvAaPlace(P);}
(function(){
  const _pose=dirPose;dirPose=function(sh,now){
    if(!sh||!newsOn()||sh.k==='front'||sh.k==='ext')return _pose.apply(this,arguments);
    lvRefoe(sh,now);const u=sh.uid!=null&&G.units.find(o=>o.id===sh.uid),t=sh.tid!=null&&G.units.find(o=>o.id===sh.tid);
    if(sh.k==='nheli')return lvNheli(sh,now,u,t);
    const P=_pose.apply(this,arguments);if(!P||!u||!t||sh.k==='obj')return P;
    const U=dirPos(u),T=dirPos(t);P.pair=[U,T];
    if(sh.k==='est'||sh.k==='heli'){   // 가운데에 두 부대를 놓고 옆에서 본다
      const x=(U.x+T.x)/2,z=(U.z+T.z)/2;if(sh.py==null)sh.py=lvSide(sh,U,T);const age=(now-sh.t0)/1000;
      return {...P,x,z,ly:(typeof v3TY==='function'?v3TY(x,z):0)+.05,yaw:sh.py+(sh.k==='heli'?age*.03*sh.dir:0),d:Math.max(P.d,lvFit(Math.hypot(U.x-T.x,U.z-T.z))*LV_ZK.tele),pair:P.pair};}
    return P;};
  // 가림 검사: 구도에 두 부대(pair)가 있으면 둘 다 본다
  const _db=dirBlock;dirBlock=function(P){let b=_db.apply(this,arguments);
    if(P&&P.pair){const C=dirCamAt(P);for(const e of P.pair){const n=14;for(let i=1;i<n;i++){const k=i/n,x=C.x+(e.x-C.x)*k,z=C.z+(e.z-C.z)*k;if(Math.hypot(x-e.x,z-e.z)<.6)break;if(dirTop(x,z)>C.y+(e.y+.08-C.y)*k-.03)b++;}}}return b;};
  const _dr=dirRay;dirRay=function(P,near,cam){let r=_dr.apply(this,arguments);
    if(P&&P.pair){const C=cam||dirCamAt(P);for(const e of P.pair){if(r>=4)break;r+=_dr({x:e.x,z:e.z,ly:e.y+.08},.6,C);}}return r;};
  // 가림을 피해 방향을 돌려도 헬기는 대공 사거리 안으로 들어가지 않는다
  const _dc=dirClear;dirClear=function(P,near){const Q=_dc.apply(this,arguments);if(!P||!P.aa||lvAaMargin(dirCamAt(Q))>=0)return Q;
    for(const o of DIR_YO)for(const k of [1,1.25]){const R={...P,yaw:P.yaw+o,d:P.d*k};if(lvAaMargin(dirCamAt(R))>=0&&dirBlock(R)===0)return R;}return lvAaPlace(P);};
  // 샷 고르기: 차량 추격도 표적이 있으면 둘 다 보이는 어깨 너머로, 헬기 샷은 뉴스 헬기로
  const _pl=dirPlan;dirPlan=function(st,u,t,fresh){let k=_pl.apply(this,arguments);if(!newsOn())return k;
    if(k==='follow'&&t)k='over';
    const m=lvMode();if(m==='mix'){if(k==='heli')k='nheli';}
    else if(m==='sky'){if(k!=='front')k='nheli';}
    return k;};
  // 새 샷이 시작되면 화각(망원 배율)을 맞춘다
  const _ds=dirShot;dirShot=function(){const sh=_ds.apply(this,arguments);if(sh&&newsOn()){LIVE.zk=sh.k==='nheli'?LV_ZK.sky:LV_ZK.tele;
      if(sh.k==='nheli'&&dirNow()-LIVE.lastSky>45000){LIVE.lastSky=dirNow();newsPush('[SKY 7] 뉴스 헬기 상공 생중계');}}return sh;};
  // 헬기 샷: 화각을 더 당기고 헬기 진동을 얹는다
  const _ap=dirApply;dirApply=function(c){
    const sky=newsOn()&&DIR.shot&&DIR.shot.k==='nheli';
    if(sky){const C=dirCamAt(c);LIVE.aa=lvAaMargin(C);if(LIVE.aa<0)c.d=Math.min(c.d*1.015,60);}   // 마지막 안전장치: 위협권에 들면 물러난다
    _ap.apply(this,arguments);
    if(typeof V3==='undefined'||!V3.cam||!newsOn())return;const cam=V3.cam;
    const tk=sky?LV_ZK.sky:LV_ZK.tele;LIVE.zk+=(tk-LIVE.zk)*.08;
    const f=2*Math.atan(Math.tan((NEWS.fov0||38)*Math.PI/360)/LIVE.zk)*180/Math.PI;if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix();}
    if(sky){const s=V3.cs,t=dirNow()/1000;   // 기체 진동(빠르고 잘게) + 바람에 천천히 밀림
      s.yaw+=.0016*(Math.sin(t*41)+.6*Math.sin(t*27.3+1))+.004*Math.sin(t*.55);s.gyaw=s.yaw;s.pitch+=.0014*Math.sin(t*33+.5)+.002*Math.sin(t*.7+2);}};
})();

/* ---------- 종군기자 현장 연결 ---------- */
/* 기자 카메라가 따라갈 수 있는 부대는 같은 세력 부대로 한정한다(한 부대와 동행) */
if(typeof prUnits==='function'){const _pu=prUnits;prUnits=function(){const a=_pu.apply(this,arguments);if(!LIVE.corr||LIVE.nat==null)return a;const b=a.filter(u=>u.nat===LIVE.nat);return b.length?b:a;};}
/* 지금 동행할 만한 보병: 무기를 들고 교전 중(표적이 보임·방금 쏨·곁에서 사건)인 부대 */
function lvPick(){if(!G)return null;let best=null,bs=0;const t=G.time||0,now=dirNow();
  for(const u of G.units){const T=UT[u.type];if(!T||T.fly||T.cls!=='inf'||!dirArmed(u)||!specVisible(u))continue;if(typeof V3!=='undefined'&&V3.uo&&!V3.uo.has(u.id))continue;
    let s=dirInB(u)?-.5:0;if(t-(u.firedT??-99)<5)s+=2;
    if(u.tgt!=null){const e=G.units.find(o=>o.id===u.tgt);if(e&&specVisible(e)&&Math.hypot(e.x-u.x,e.z-u.z)<14)s+=3;}
    for(const e of DIR.ev)if(now-e.t<6000&&Math.hypot(e.x-u.x,e.z-u.z)<4)s+=e.w*.25;
    if(LIVE.nat!=null&&u.nat===LIVE.nat)s+=.8;   // 같은 세력 쪽에 계속 있는다
    if(s>bs){bs=s;best=u;}}
  return bs>=3.5?best:null;}
function lvCorrBegin(u,now){LIVE.corr=true;NEWS.corr=true;LIVE.nat=u.nat;LIVE.t0=now;LIVE.end=now+16000+Math.random()*8000;LIVE.calm=0;
  LIVE.name=LV_NAMES[Math.floor(Math.random()*LV_NAMES.length)];UI.follow=u.id;UI.specHotT=now;
  if(typeof prToggle==='function')prToggle(true);
  if(!PR.on){LIVE.corr=false;NEWS.corr=false;LIVE.next=now+8000;return;}
  PR.sub=u;PR.mm=28;PR.film='color';if(typeof prLens==='function')prLens(0);
  if(typeof document!=='undefined')document.body.classList.add('newscorr');
  if(typeof dirDip==='function')dirDip();
  newsLower(`${dirNat(u.nat)}군 종군기자 ${LIVE.name}`,`${UT[u.type].n}와 동행 · 현장 연결`,false);newsPush(`[현장 연결] ${dirNat(u.nat)}군 ${UT[u.type].n}와 동행 중 — ${LIVE.name} 기자`);}
function lvCorrEnd(now){if(!LIVE.corr)return;LIVE.corr=false;NEWS.corr=false;
  if(typeof PR!=='undefined'&&PR.on&&typeof prToggle==='function')prToggle(false);
  if(typeof document!=='undefined')document.body.classList.remove('newscorr');
  UI.follow=null;UI.specHotT=0;LIVE.next=now+(lvMode()==='field'?2500:25000+Math.random()*15000);
  if(typeof dirDip==='function'&&UI.specNews)dirDip();if(UI.specNews)newsLower('스튜디오 복귀','현장 연결을 마칩니다',false);}
function lvCtl(now){
  if(!specOn()){if(LIVE.corr){LIVE.corr=false;NEWS.corr=false;if(typeof PR!=='undefined'&&PR.on)prToggle(false);if(typeof document!=='undefined')document.body.classList.remove('newscorr');}LIVE.wasOn=false;return;}
  if(!UI.specNews){if(LIVE.corr)lvCorrEnd(now);LIVE.wasOn=false;if(typeof document!=='undefined')document.body.classList.remove('newssky');return;}
  const mode=lvMode();
  if(!LIVE.wasOn){LIVE.wasOn=true;LIVE.next=now+(mode==='field'?500:18000);}
  if(!LIVE.corr)lvHud(false);
  if(LIVE.corr){
    if(!PR.on){LIVE.corr=false;NEWS.corr=false;LIVE.next=now+30000;if(typeof document!=='undefined')document.body.classList.remove('newscorr');return;}   // 손으로 기자 카메라를 껐다
    UI.specHotT=now;   // 기자가 알아서 다른 부대로 옮기지 않게(07r이 죽은 대상은 알아서 바꾼다)
    const u=PR.sub,hot=u&&G.units.includes(u)&&(u.tgt!=null||(G.time||0)-(u.firedT??-99)<6);
    LIVE.calm=hot?0:(LIVE.calm||now);
    if(now>LIVE.end||now-LIVE.t0>7000&&lvMode()!=='field'&&dirBigEv(now,{x:PR.rx,z:PR.rz})||(LIVE.calm&&now-LIVE.calm>6000&&now-LIVE.t0>8000)||G.over)lvCorrEnd(now);
    else lvHud(true);
    return;}
  if(mode==='tele'||mode==='sky'||G.paused||G.over||now<LIVE.next||!dirOn())return;
  const u=lvPick();if(u)lvCorrBegin(u,now);else LIVE.next=now+4000;}
(function(){const _sc=specCam;specCam=function(now){const r=_sc.apply(this,arguments);try{lvCtl(now);}catch(e){}return r;};})();

/* 기자 카메라 위에 현장 연출: 걸음 흔들림, 총탄·폭발에 움찔 */
if(typeof prFrame==='function'){const _pf=prFrame;prFrame=function(now,rdt){const r=_pf.apply(this,arguments);
  if(LIVE.corr&&PR.on&&V3.cam){const cam=V3.cam,t=now/1000,u=PR.sub;const mv=u&&G.units.includes(u)&&u.path&&u.path.length?1:.25;
    cam.rotateX((Math.sin(t*7.4)*.002+Math.sin(t*3.7)*.002)*mv);cam.rotateZ(Math.sin(t*3.1)*.002*mv);
    const fl=Math.max(0,1-(performance.now()-LIVE.fl)/700);if(fl>0){cam.rotateX(-.018*fl*fl+prSh(t,7)*.008*fl);cam.rotateZ(prSh(t,8)*.01*fl);}}   // 움찔
  return r;};}
if(typeof v3FxFire==='function'){const _ff=v3FxFire;v3FxFire=function(a,r,c,d){try{if(LIVE.corr&&PR.on&&a&&r!=null&&PR.sub){
    const sn=PR.sub.nat,now=performance.now();
    if(a.nat!==sn&&Math.hypot(c+.5-PR.rx,r+.5-PR.rz)<1.3){PR.duck=Math.max(PR.duck||0,now+1400);LIVE.fl=now;V3.shake=Math.max(V3.shake||0,.035);}   // 총탄이 곁을 스친다
    else if(Math.hypot(a.x-PR.rx,a.z-PR.rz)<1.1&&now-LIVE.fl>500){LIVE.fl=now-450;}}}catch(e){}   // 가까운 아군 총성에 살짝 움찔
  return _ff.apply(this,arguments);};}

/* ---------- 화면: 송출 버튼, 헬기·현장 표시 ---------- */
function lvHud(corr){if(typeof document==='undefined')return;const now=dirNow();if(now-LIVE.hudT<400)return;LIVE.hudT=now;
  const news=document.getElementById('news');if(!news||news.hidden)return;
  let el=document.getElementById('news-cam');if(!el){el=document.createElement('div');el.id='news-cam';news.appendChild(el);}
  const sky=!corr&&DIR.shot&&DIR.shot.k==='nheli';document.body.classList.toggle('newssky',!!sky);
  let h='';
  if(corr){const tc=fmtT(Math.max(0,Math.round((now-LIVE.t0)/1000)));h=`<b class="rec">REC</b><span>현장 · ${LIVE.name} 기자</span><i>${tc}</i>`;}
  else if(sky&&typeof V3!=='undefined'&&V3.cam){const p=V3.cam.position,alt=Math.round(Math.max(0,p.y)*12/10)*10;
    const brg=Math.round(((Math.atan2(V3.cs.x-p.x,-(V3.cs.z-p.z))*180/Math.PI)+360)%360);
    h=`<b>SKY 7</b><span>고도 ${alt}m · 방위 ${String(brg).padStart(3,'0')}°</span><i class="${LIVE.aa<0?'warn':''}">${LIVE.aa<0?'대공 위협 회피 중':'대공 위협권 밖'}</i>`;}
  if(el.innerHTML!==h)el.innerHTML=h;el.hidden=!h;}
(function(){
  const _ra=renderActbar;renderActbar=function(){const r=_ra.apply(this,arguments);if(typeof document==='undefined'||!specOn()||G.over)return r;
    const n=document.getElementById('sp-news');let b=document.getElementById('sp-newsm');
    if(n&&UI.specNews&&!b){b=document.createElement('button');b.id='sp-newsm';b.dataset.act='spec-newsm';b.className='btn sm';n.after(b);}
    if(b&&!UI.specNews){b.remove();b=null;}
    if(b){const m=LIVE_MODES.find(x=>x[0]===lvMode())||LIVE_MODES[0];b.textContent='송출: '+m[1];b.title='뉴스 송출 방식 바꾸기: 자동(헬기·종군기자·망원 섞기) · 헬기 · 종군기자 · 망원';}
    return r;};
  if(typeof document==='undefined')return;
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="spec-newsm"]');if(!b)return;e.stopPropagation();e.preventDefault();
    const i=LIVE_MODES.findIndex(x=>x[0]===lvMode());UI.newsMode=LIVE_MODES[(i+1)%LIVE_MODES.length][0];const m=UI.newsMode;
    if(LIVE.corr&&(m==='sky'||m==='tele'))lvCorrEnd(dirNow());
    if(m==='field')LIVE.next=0;
    if(typeof toast==='function')toast('뉴스 송출: '+LIVE_MODES.find(x=>x[0]===m)[1]);renderActbar();},true);
  const st=document.createElement('style');st.textContent=`#news-cam{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 50px);white-space:nowrap;display:flex;align-items:center;gap:8px;color:#fff;font-size:12px;text-shadow:0 1px 2px #000;font-family:var(--font-m,monospace)}
#news-cam b{background:#1d4f9a;padding:2px 7px;border-radius:2px;font-size:11px;letter-spacing:.08em}#news-cam b.rec{background:#c8202a;display:flex;align-items:center;gap:5px}
#news-cam b.rec::before{content:'';width:7px;height:7px;border-radius:50%;background:#fff;animation:newsblink 1s steps(2) infinite}
#news-cam[hidden]{display:none}#news-cam i{font-style:normal;color:#ffd24a}#news-cam i.warn{color:#ff8a7a}
body.newssky #news::before{content:'';position:absolute;inset:44px 24px 100px;pointer-events:none;background:
 linear-gradient(#fff,#fff) 0 0/18px 1.5px no-repeat,linear-gradient(#fff,#fff) 0 0/1.5px 18px no-repeat,
 linear-gradient(#fff,#fff) 100% 0/18px 1.5px no-repeat,linear-gradient(#fff,#fff) 100% 0/1.5px 18px no-repeat,
 linear-gradient(#fff,#fff) 0 100%/18px 1.5px no-repeat,linear-gradient(#fff,#fff) 0 100%/1.5px 18px no-repeat,
 linear-gradient(#fff,#fff) 100% 100%/18px 1.5px no-repeat,linear-gradient(#fff,#fff) 100% 100%/1.5px 18px no-repeat;opacity:.55}
body.newscorr #press,body.newscorr #press-still{display:none!important}
body.newscorr .app.press .dock{display:flex}
body.newscorr #news::after{background:radial-gradient(ellipse at center,transparent 50%,rgba(0,0,0,.45))}
@media (max-width:600px){#news-cam{top:calc(env(safe-area-inset-top,0px) + 46px);font-size:10.5px}}
@media (prefers-reduced-motion:reduce){#news-cam b.rec::before{animation:none}}`;document.head.appendChild(st);
})();
