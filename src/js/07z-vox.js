/* ===================== 무전 음성: 부대들이 주고받는 무전을 귀로 듣는다 =====================
   - 본부의 명령, 부대의 수신 응답, 적 발견, 사상자, 격파, 거점 확보·상실, 화력 지원 요청, 재밍 두절·전령을 국군 무전 말투로 만든다(2026-11-30 한국어만).
     문장표는 07z-vox2. 호출부호는 세력마다 부대 이름(백호·화랑·충무·을지): 지휘관 "백호 6", 소총 분대 "백호 1-1", 차량 "전차 3호차", 항공 "헬기 1호기".
   - 기기의 한국어 목소리로 읽는다(남자 목소리를 먼저). 세력마다 다른 목소리·높이. 앞뒤로 무전기 "치익", 말하는 중엔 드문드문 "지직".
     한국어 목소리가 없거나 설정이 '잡음'이면 알아들을 수 없는 무전 소리(02b sndRadio)에 자막만 붙인다.
   - 무전망은 한 번에 한 교신만 싣는다. 급한 교신(부상자, 적 발견)이 먼저고, 오래 기다린 교신은 버린다.
   - 들리는 세력: 내 편. 관전 중 전 세력 시야면 모든 세력(세력마다 목소리 높이가 다르다), 한 세력 시야면 그 세력.
   - AI의 기동 명령은 너무 많아 카메라 가까이 있거나 따라가는 부대 것만 골라 듣는다.
   - 설정: 소리 창의 '무전 말'(목소리/잡음/끔)과 '무전 자막'(켬/끔). 이 기기에만 저장. */
const VOX={cas:{},tm:[],mode:'voice',sub:'ko',voices:null,male:false,q:[],busy:false,t:{},wait:new Set(),voice:null,lines:[]};
const VOX_K='triad-vox-v2';
/* 세력마다 부대 이름(호출부호 앞말) */
const VOX_HQ=['백호','화랑','충무','을지'];
/* 병종마다 호출부호 꼴: sq = 소대-분대(백호 1-1), 나머지는 '이름 N' + 꼬리 */
const VOX_CS={rifle:['sq'],eng:['공병','분대'],mg:['기관총','조'],at:['대전차','조'],atgm:['미사일','조'],sniper:['저격','조'],mortar:['박격포','반'],
  aa:['대공','조'],ew:['전자전','조'],dteam:['드론','조'],ifv:['장갑차','호차'],tank:['전차','호차'],hmv:['전술차','호차'],spg:['자주포','호차'],mlrs:['다연장','호차'],
  zu:['대공포','호차'],sup:['보급','호차'],rec:['구난','호차'],amb:['구급','호차'],vbied:['차량','호'],kmsam:['천궁','호차'],drone:['드론','호기'],fpv:['자폭드론','호기'],gunship:['헬기','호기']};
/* 적·아군 병종을 무전에서 부르는 말 */
const VOX_TN={rifle:'보병',mg:'기관총',at:'대전차조',sniper:'저격수',eng:'공병',mortar:'박격포',ifv:'장갑차',tank:'전차',drone:'드론',hmv:'전술차량',spg:'자주포',
  fpv:'자폭드론',aa:'대공조',ew:'전자전팀',zu:'대공포',gunship:'공격헬기',dteam:'드론팀',atgm:'대전차 미사일조',mlrs:'다연장',sup:'보급차',rec:'구난차',amb:'구급차',vbied:'자폭 차량',kmsam:'지대공 미사일'};
const VOX_P={cas:2,contact:3,cap:3,lost:3,kill:2,gone:2,sup:2,jam:2,order:1,ack:1,arr:1,test:5,pin:3,fall:3,spot:3,air:3,breach:2,clear:2,ammo:2,splash:1,inpos:1,rounds:1,rally:2};
/* 호출부호: 세력·병종마다 들어온 순서대로 1, 2, 3…(소총은 셋씩 한 소대) */
const voxPS=n=>[Math.floor((n-1)/3)+1,(n-1)%3+1];
function voxCsKo(u){if(!u)return '';
  // 4계층 편제(06h orgEch): 분대 '백호 2-1-3', 화기조 '기관총 2-1-4조', 차량 '전차 241호차'(중대·소대·차 번호)
  const e=typeof orgEch==='function'?orgEch(u):null;if(e&&e.co){const f0=VOX_CS[u.type];
    if(!f0||f0[0]==='sq')return `${voxHqName(u.nat)} ${e.co}-${e.pl}-${e.sq}`;if(e.kind==='호차')return `${f0[0]} ${e.co}${e.pl}${e.sq}호차`;return `${f0[0]} ${e.co}-${e.pl}-${e.sq}${f0[1]}`;}
  if(u._cs==null){const n=G._csN=G._csN||{};const k=u.nat+'|'+u.type;u._cs=n[k]=(n[k]||0)+1;}
  const f=VOX_CS[u.type];if(f&&f[0]==='sq'){const [p,s]=voxPS(u._cs);return `${voxHqName(u.nat)} ${p}-${s}`;}
  if(f)return `${f[0]} ${u._cs}${f[1]}`;const T=UT[u.type]||{};return `${T.n||'부대'} ${u._cs}${T.fly?'호기':T.cls==='veh'?'호차':'조'}`;}
const voxHqName=n=>VOX_HQ[n]||'본부';
/* 지휘관(본부)은 '6' */
let voxHqKo=n=>VOX_HQ[n]?VOX_HQ[n]+' 6':'본부';
/* 예전 이름(영어 무전 시절): 같은 한국어 호출부호를 준다 */
const voxCs=u=>voxCsKo(u),voxHq=n=>voxHqKo(n);
/* 자리 말하기: 가까운 거점 이름, 없으면 '다 4 구역' */
const VOX_COL='가나다라마바사아자차카타파하';
function voxPlaceKo(x,z){let best=null,bd=1e9;for(const o of G.objs||[]){const d=Math.hypot(o.c+.5-x,o.r+.5-z);if(d<bd){bd=d;best=o;}}
  if(best&&bd<4)return best.name;return `${VOX_COL[Math.floor(x/4)%VOX_COL.length]} ${Math.floor(z/4)+1} 구역`;}
/* 방향(+z가 남쪽)과 거리(1칸 ≈ 12m) */
function voxDirKo(dx,dz){const i=((Math.round(Math.atan2(dz,dx)/(Math.PI/4))%8)+8)%8;return ['동','남동','남','남서','서','북서','북','북동'][i];}
/* 시계 방향: 바라보던 쪽(f, 도)이 12시, 오른쪽이 3시 */
function voxClock(f,dx,dz){if(f==null||!isFinite(f))return null;const b=Math.atan2(dz,dx)*180/Math.PI;let r=((b-f)%360+360)%360;const h=Math.round(r/30)%12;return `${h||12}시`;}
const voxM=d=>Math.max(10,Math.round(d*12/10)*10);
const voxTn=t=>VOX_TN[t]||(UT[t]?UT[t].n:'부대').replace(/분대|팀$/,'').replace('FPV ','')||'부대';
/* 교신 한 줄: {nat, who(말하는 쪽), txt}. 문장표(07z-vox2)가 덮어쓴다. whoKo·ko는 txt와 같다(예전 자막 언어 고르기의 자리) */
let voxLine=function(k,o){const n=o.nat??(o.u?o.u.nat:0);if(k!=='test')return null;const t='무전 점검. 감도 양호, 이상.';return {nat:n,who:voxHqKo(n),whoKo:voxHqKo(n),txt:t,ko:t};};
/* 이 세력의 무전이 들리나 */
function voxHears(n){if(typeof G==='undefined'||!G||G.boot||G.over)return false;if(typeof radioShows==='function')return radioShows(n);return n===G.viewer;}
/* 카메라(귀) 가까이 있거나 따라가는 부대인가: AI 명령은 이런 부대 것만 */
function voxNear(u){if(!u)return false;if(UI.follow===u.id||(typeof PR!=='undefined'&&PR.on&&PR.sub===u)||UI.sel===u)return true;
  if(typeof V3==='undefined'||!V3.cs)return false;return Math.hypot(u.x-V3.cs.x,u.z-V3.cs.z)<Math.max(8,Math.min(16,V3.cs.d*.45));}
/* 같은 종류 교신은 세력마다 잠깐 쉬었다가(실제 시간 초) */
function voxGap(key,s){const now=Date.now();if(now-(VOX.t[key]||0)<s*1000)return false;VOX.t[key]=now;return true;}
function voxEv(k,o){if(VOX.mode==='off'||typeof document==='undefined')return null;const n=o.nat??(o.u?o.u.nat:null);if(n==null||!voxHears(n))return null;
  const L2=voxLine(k,o);if(!L2)return null;const own=!isAI(n);const it={...L2,g:G,k,p:(VOX_P[k]||1)+(own&&(k==='order'||k==='ack')?2:0),at:Date.now(),ttl:k==='order'?4000:k==='ack'?6000:7000,id:o.u?o.u.id:null};
  // 같은 부대의 같은 종류 교신이 이미 줄에 있으면 새 것으로 바꾼다
  VOX.q=VOX.q.filter(x=>!(x.k===k&&x.id!=null&&x.id===it.id));VOX.q.push(it);
  if(VOX.q.length>4){VOX.q.sort((a,b)=>b.p-a.p||a.at-b.at);VOX.q.length=4;}return it;}

/* ---------- 듣기: 한국어 목소리 고르기, 무전기 소리, 자막 ---------- */
// 이름으로 남녀를 가린다(브라우저가 성별을 알려 주지 않는다)
const VOX_MALE=/male|man|injoon|minsu|hyunsu|bongjin|gookmin|jiho|남/i,VOX_FEMALE=/female|woman|yuna|sora|heami|seoyeon|sunhi|jimin|sun-?hi|여/i;
function voxVoices(){if(typeof speechSynthesis==='undefined')return [];if(VOX.voices)return VOX.voices;const ko=speechSynthesis.getVoices().filter(v=>/^ko/i.test(v.lang));
  const male=ko.filter(v=>VOX_MALE.test(v.name)&&!VOX_FEMALE.test(v.name));VOX.male=male.length>0;const pref=v=>v.localService?0:1;
  // 남자 목소리가 없으면 남녀를 모르는 목소리 먼저, 여자로 알려진 목소리는 마지막(높이를 낮춰 읽는다)
  const rest=ko.filter(v=>!VOX_FEMALE.test(v.name)).sort((a,b)=>pref(a)-pref(b)).concat(ko.filter(v=>VOX_FEMALE.test(v.name)));
  return VOX.voices=male.length?male.sort((a,b)=>pref(a)-pref(b)):rest;}
function voxVoice(n){const vs=voxVoices();if(!vs.length)return null;return vs[(n||0)%vs.length];}
let voxSpeaks=()=>VOX.mode==='voice'&&!!voxVoice(0);
/* 무전기 "치익"(누를 때·뗄 때)과 말하는 동안 깔리는 잡음 */
function voxSquelch(end,jam){const a=SFX.ctx;if(!a||!SFX.on)return;const t=a.currentTime+.01;const V={a,mix:SFX.bus.radio};
  sndNz(V,t,end?.18:.08,'bandpass',end?2400:2600,.5,end?.5:.45,.003);sndCrackle(V,t+(end?.02:.06),end?.08:.05,.28);if(!end)sndTn(V,t+.02,.05,1250,0,.15,'square');if(jam&&!end)sndNz(V,t,.5,'bandpass',1500,.4,.5,.01);}
// 말하는 동안 깔리는 잡음은 없다. 실제 무전처럼 드문드문 "지직"(재밍 중이면 자주, 길게 끊긴다)
function voxBed(on,jam){clearTimeout(VOX.bedT);const a=SFX.ctx;if(!on||!a||!SFX.on)return;
  const tick=()=>{if(!VOX.busy||!SFX.on)return;sndCrackle({a,mix:SFX.bus.radio},a.currentTime+.01,jam?.12+Math.random()*.35:.03+Math.random()*.08,jam?.45:.2);
    VOX.bedT=setTimeout(tick,(jam?.2+Math.random()*.5:.7+Math.random()*1.8)*1000);};
  VOX.bedT=setTimeout(tick,(jam?.1:.3+Math.random()*.6)*1000);}
function voxSub(it){if(VOX.sub==='off'||typeof document==='undefined')return;let el=document.getElementById('rvox');
  if(!el){el=document.createElement('div');el.id='rvox';el.className='rvox';el.setAttribute('aria-hidden','true');(document.getElementById('app')||document.body).appendChild(el);}
  VOX.lines.push({it,t:Date.now()});if(VOX.lines.length>3)VOX.lines.shift();voxSubDraw();}
function voxSubDraw(){const el=typeof document!=='undefined'&&document.getElementById('rvox');if(!el)return;const now=Date.now();VOX.lines=VOX.lines.filter(l=>now-l.t<7000);
  el.innerHTML=VOX.lines.map(l=>`<p class="${l.it.jam?'jm':''}${now-l.t>5500?' old':''}"><b style="color:${mapCol(l.it.nat)}">${l.it.who}</b> ${String(l.it.txt).replace(/</g,'&lt;')}</p>`).join('');el.hidden=!VOX.lines.length||VOX.sub==='off';
  // 하단 바 바로 위에 붙인다(휴대폰에선 하단 바가 높다). 좁은 화면은 두 줄만
  if(!el.hidden){const ab=document.getElementById(typeof PR!=='undefined'&&PR.on?'press':'actbar');const r=ab&&!ab.hidden?ab.getBoundingClientRect():null;
    let top=r&&r.height&&!(typeof PR!=='undefined'&&PR.on)?r.top:innerHeight-56;const ob=document.getElementById('obj');if(ob&&!ob.hidden){const q=ob.getBoundingClientRect();if(q.height&&q.top<top)top=q.top;}el.style.bottom=Math.max(12,innerHeight-top+8)+'px';
    if(innerWidth<560){const ps=el.querySelectorAll('p');for(let i=0;i<ps.length-2;i++)ps[i].remove();}}}
/* 줄에서 하나 꺼내 들려준다 */
function voxPump(){if(VOX.busy||!VOX.q.length||!SFX.on||VOX.mode==='off')return;const test=VOX.q.some(x=>x.k==='test');if(!test&&(typeof G==='undefined'||!G||G.paused||G.boot))return;
  const now=Date.now();VOX.q=VOX.q.filter(x=>now-x.at<x.ttl&&(x.k==='test'||x.g===G&&voxHears(x.nat)));if(!VOX.q.length)return;VOX.q.sort((a,b)=>b.p-a.p||a.at-b.at);const it=VOX.q.shift();
  VOX.busy=true;voxSub(it);const done=()=>{if(!VOX.busy)return;clearTimeout(VOX.to);voxBed(false);voxSquelch(true,it.jam);setTimeout(()=>{VOX.busy=false;},260);};
  if(voxSpeaks()){try{audio();voxSquelch(false,it.jam);voxBed(true,it.jam);const txt=typeof voxSayKo==='function'?voxSayKo(it.txt):it.txt;const s=new SpeechSynthesisUtterance(txt);s.voice=voxVoice(it.nat);s.lang=s.voice.lang;
      // 세력마다, 말하는 사람마다 목소리 높이를 조금씩 다르게(남자 목소리가 없으면 전체를 낮게). 배속이 빠르면 빨리 말한다
      let h=0;for(const ch of it.who)h=(h*31+ch.charCodeAt(0))%997;const base=VOX.male?[.95,.82,1.05,.88]:[.62,.55,.7,.58];
      s.pitch=Math.max(.3,Math.min(1.4,base[it.nat%4]+(h%7-3)*.025+(it.p>=3?.06:0)));
      s.rate=Math.min(1.7,(it.p>=3?1.3:1.17)*(G&&G.spd>=4?1.2:1));s.volume=Math.min(1,SFX.vol.master*SFX.vol.radio*1.3);
      s.onend=s.onerror=done;VOX.to=setTimeout(done,1500+txt.length*170);speechSynthesis.speak(s);return;}catch(e){}}
  // 목소리가 없으면: 알아들을 수 없는 무전 소리 + 자막
  VOX.inner=true;try{_voxRadio(VOX_R[it.k]||'ack');}finally{VOX.inner=false;}const d=SFX.ctx?Math.max(.6,(SFX.radioEnd||0)-SFX.ctx.currentTime):1.2;VOX.to=setTimeout(done,d*1000);}
const VOX_R={order:'hq',ack:'ack',jam:'lost',run:'lost',contact:'contact',cas:'casualty',kill:'capture',gone:'lost',cap:'capture',lost:'lost',sup:'support',arr:'reinforce',test:'ack'};
let _voxRadio=typeof sndRadio==='function'?sndRadio:()=>false;
function voxLoad(){try{const o=JSON.parse(localStorage.getItem(VOX_K)||'null');if(o){if(['voice','beep','off'].includes(o.mode))VOX.mode=o.mode;if(o.sub==='off')VOX.sub='off';}}catch(e){}}
function voxSave(){try{localStorage.setItem(VOX_K,JSON.stringify({mode:VOX.mode,sub:VOX.sub}));}catch(e){}}
function voxSet(mode,sub){if(mode)VOX.mode=mode;if(sub!=null)VOX.sub=sub;voxSave();VOX.q=[];if(VOX.mode!=='voice'&&typeof speechSynthesis!=='undefined')speechSynthesis.cancel();voxSync();voxSubDraw();}
function voxSync(){if(typeof document==='undefined')return;const s=document.getElementById('snd-vox');if(s)s.value=VOX.mode;const c=document.getElementById('snd-sub');if(c)c.value=VOX.sub;
  const h=document.getElementById('snd-voxh');if(h)h.hidden=!(VOX.mode==='voice'&&!voxVoice(0));}

/* 1초마다 상태를 보고 교신거리를 찾는다 */
function voxScan(){const t=G.time||0;if(G._vT!==G){G._vT=G;VOX.cas={};VOX.tm=[];G._vSeen={};}
  for(const [n,A] of Object.entries(VOX.cas)){if(t-A.t<3)continue;delete VOX.cas[n];if(A.u&&G.units.includes(A.u)&&voxGap('cas'+n,20))voxEv('cas',{u:A.u,hw:A.hw,kia:A.kia});}
  VOX.tm=VOX.tm.filter(x=>{if(x.g!==G)return false;if(x.at>t)return true;voxEv(x.k,x.o);return false;});
  for(const u of G.units){if(!voxHears(u.nat))continue;const T=UT[u.type];if(T.fly)continue;const near=!isAI(u.nat)||voxNear(u);
    // 제압·후퇴
    if((u.supp||0)>=PINNED){if(!u._vPin){u._vPin=1;if(near&&voxGap('pin'+u.nat,10)){const e=voxFoe(u);voxEv('pin',{u,e});}}}else if((u.supp||0)<.4)u._vPin=0;
    if(u.brk&&!u._vBrk){u._vBrk=1;if(voxGap('fall'+u.nat,10))voxEv('fall',{u});}else if(!u.brk&&u._vBrk){u._vBrk=0;if(near&&voxGap('rally'+u.nat,15))voxEv('rally',{u});}
    // 탄약
    if(typeof amOf==='function'&&typeof amMax==='function'){const M=amMax(u);if(M){const a=amOf(u)/M;if(a<.25&&!u._vAm){u._vAm=1;if(voxGap('am'+u.nat,15))voxEv('ammo',{u});}else if(a>.6)u._vAm=0;}}
    // 돌입 시작
    const st=u.cqb?u.cqb.st:null;if(st==='entry'&&u._vCq==='stack'&&voxGap('br'+u.nat,8))voxEv('breach',{u});u._vCq=st;
    // 도착: 가던 부대가 멈췄고 교전 중이 아니다
    const mv=!!(u.path&&u.path.length);if(u._vMv&&!mv&&u.tgt==null&&t-(u.firedT??-99)>6&&(!isAI(u.nat)||UI.follow===u.id||UI.sel===u)&&voxGap('pos'+u.nat,15))voxEv('inpos',{u});u._vMv=mv;}
  // 적 차량·항공을 처음 볼 때: 가장 가까운 아군이 부른다
  for(const n of G.order){if(!G.nats[n].alive||!voxHears(n))continue;const S=G._vSeen[n]=G._vSeen[n]||new Set();
    for(const e of G.units){if(e.nat===n||S.has(e.id))continue;const T=UT[e.type];if(T.cls!=='veh'&&!T.fly)continue;if(!seen(e,n))continue;S.add(e.id);
      let sp=null,bd=1e9;for(const o of G.units){if(o.nat!==n||UT[o.type].fly)continue;const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<bd){bd=d;sp=o;}}
      if(sp&&voxGap('spot'+n,6))voxEv('spot',{u:sp,e});}}}
function voxFoe(u){let b=null,bd=1e9;for(const e of G.units){if(e.nat===u.nat||!seen(e,u.nat))continue;const d=Math.hypot(e.x-u.x,e.z-u.z);if(d<bd){bd=d;b=e;}}return bd<12?b:null;}
/* ---------- 사건 연결 ---------- */
(function(){
  // 사람이 내린 명령: 본부가 부르고, 닿으면 부대가 답한다
  const _rs=radioSend;radioSend=function(n,us,k,a){const r=_rs.apply(this,arguments);try{const g=(us||[]).filter(u=>u&&G.units.includes(u));
      if(g.length&&k!=='floor'){const u=g[0];const tgt=k==='atk'?G.units.find(o=>o.id===(a||[])[0]):null;
        const pt=k==='move'?{x:a[0],z:a[1]}:k==='bldg'?{x:a[1]+.5,z:a[0]+.5}:{};
        if(voxEv('order',{u,nat:n,kind:k,tgt,...pt,more:g.length-1}))for(const x of g)VOX.wait.add(x.id);}}catch(e){}return r;};
  // AI 명령: 카메라 가까이 있거나 따라가는 부대 것만, 세력마다 4초에 한 번
  const _as=aiRadioSend;aiRadioSend=function(n,list){try{if(VOX.mode!=='off'&&voxHears(n)){const pick=list.find(([u])=>voxNear(u));
      if(pick&&voxGap('ai'+n,7)){const [u,s]=pick;const tgt=s.tgt!=null?G.units.find(o=>o.id===s.tgt):null;const kind=tgt?'atk':s.end?'move':'hold';
        if(voxEv('order',{u,nat:n,kind,tgt,...(s.end?{x:s.end[0],z:s.end[1]}:{})})&&Math.random()<.6)VOX.wait.add(u.id);}}}catch(e){}return _as.apply(this,arguments);};
  const _rx=radioExec;radioExec=function(k,a,us){const r=_rx.apply(this,arguments);try{const u=(us||[]).find(x=>VOX.wait.has(x.id));
      if(u){for(const x of us)VOX.wait.delete(x.id);let kind=k;if(k==='ai'){const s=a.st&&a.st[u.id];kind=s&&s.tgt!=null?'atk':s&&s.end?'move':'hold';}voxEv('ack',{u,kind});}}catch(e){}return r;};
  // 재밍: 처음 끊길 때와 전령을 보낼 때
  const _rt=radioTick;radioTick=function(){const r=_rt.apply(this,arguments);try{for(const e of G.rq||[]){const id=e.us[0];if(!VOX.wait.has(id))continue;
      if(e.run&&!e._vr){e._vr=1;const u=G.units.find(o=>o.id===id);if(u)voxEv('run',{u});}else if(e.jam&&!e._vj){e._vj=1;const u=G.units.find(o=>o.id===id);if(u)voxEv('jam',{u});}}}catch(e){}return r;};
  // 적 발견: 한동안 조용하던 부대가 처음 쏠 때
  const _sh=rtShoot;rtShoot=function(a,d){const quiet=(G.time||0)-(a.firedT??-99)>15,f0=a.face;const r=_sh.apply(this,arguments);
    try{if(UT[a.type].ind&&voxNear(a)&&voxHears(a.nat)&&voxGap('rd'+a.nat,15))voxEv('rounds',{u:a});
      if(quiet&&d&&!UT[a.type].ind&&(G.time||0)-(a._vcT??-99)>25&&voxHears(a.nat)&&voxGap('ct'+a.nat,5)){a._vcT=G.time||0;voxEv('contact',{u:a,e:d,f0});}}catch(e){}return r;};
  // 사상자
  // 사상자: 바로 부르지 않고 몇 초 모아 한 번에(경상은 부르지 않는다). 세력마다 20초에 한 번
  const _cas=FXH.cas;FXH.cas=function(u,m,out){try{if(u&&G.units.includes(u)&&(out==='hw'||out==='kia')&&voxHears(u.nat)){const A=VOX.cas[u.nat]=VOX.cas[u.nat]||{hw:0,kia:0,t:G.time||0};
      A.u=u;A[out]++;}}catch(e){}return _cas&&_cas.apply(this,arguments);};
  // 격파·부대 상실
  const _k=kill;kill=function(u,by){try{if(by&&by.nat!==u.nat){if(voxGap('kill'+by.nat,6))voxEv('kill',{u:by,e:u});}else if(!UT[u.type].fly&&voxGap('gone'+u.nat,10))voxEv('gone',{u});}catch(e){}return _k.apply(this,arguments);};
  // 거점 확보·상실
  const _am=afterMove;afterMove=function(u){const x=cell(u.r,u.c),was=x.owner;const r=_am.apply(this,arguments);
    try{if(x.obj!=null&&was!==x.owner&&x.owner===u.nat){const obj=G.objs[x.obj].name;if(was!=null||voxGap('cap'+u.nat,5))voxEv('cap',{u,obj});if(was!=null)voxEv('lost',{nat:was,obj});}}catch(e){}return r;};
  // 화력 지원 요청, 증원 도착
  const _sp=support;support=function(n,k,r,c){const ok=_sp.apply(this,arguments);try{if(ok&&voxGap('sup'+n,5)){const pt={nat:n,kind:k,x:c+.5,z:r+.5};
      if(k==='arty'||k==='smoke'){voxEv('sup',pt);VOX.tm.push({at:(G.time||0)+5,k:'splash',o:{nat:n},g:G});}else voxEv('air',pt);}}catch(e){}return ok;};
  // 돌입·소탕
  if(typeof cqbEnd==='function'){const _ce=cqbEnd;cqbEnd=function(u,done){const r=_ce.apply(this,arguments);try{if(done&&voxGap('clr'+u.nat,8))voxEv('clear',{u});}catch(e){}return r;};}
  // 매 틱(1초마다): 사상자 묶음, 제압·후퇴·탄약·도착, 적 차량·항공 발견, 예약 교신
  const _tk=rtTick;rtTick=function(dt){const r=_tk.apply(this,arguments);try{if(VOX.mode!=='off'&&typeof document!=='undefined'&&G&&!G.over&&(G.time||0)-(VOX.scanT??-9)>=1){VOX.scanT=G.time;voxScan();}}catch(e){}return r;};
  const _b=buy;buy=function(n,t,r,c){const u=_b.apply(this,arguments);try{if(u&&!isAI(n)&&!UT[t].fly)voxEv('arr',{u});}catch(e){}return u;};
  // 무전 음성을 쓰는 동안 예전 무전 소리 연결(07z-sound)은 쉰다. 음량 시험은 점검 교신으로.
  if(typeof sndRadio==='function'){_voxRadio=sndRadio;sndRadio=function(kind){if(VOX.mode==='off'||VOX.inner)return _voxRadio.apply(this,arguments);
    if(kind==='ack'&&typeof G!=='undefined'&&G){VOX.q=[];const it={...voxLine('test',{nat:G.viewer||0}),g:G,k:'test',p:5,at:Date.now(),ttl:3000,id:null};VOX.q.push(it);voxPump();}return false;};}
  if(typeof document==='undefined')return;
  voxLoad();
  const st=document.createElement('style');st.textContent=`.rvox{position:fixed;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 108px);z-index:4;max-width:min(440px,calc(100vw - 24px));pointer-events:none;display:flex;flex-direction:column;gap:3px}
.rvox p{margin:0;padding:4px 8px;background:rgba(9,13,18,.78);border-left:2px solid rgba(240,196,90,.8);border-radius:3px;font-family:var(--font-m);font-size:12px;line-height:1.4;color:#e8ecef;transition:opacity .4s}
.rvox p.jm{border-left-color:#ff8a3d;color:#d9c2b0}.rvox p.old{opacity:.45}.rvox b{font-weight:600;margin-right:4px}
#app.press .rvox{bottom:calc(env(safe-area-inset-bottom,0px) + 64px)}
.sndpop .sp-v{display:flex;align-items:center;gap:8px;margin-top:6px}.sndpop .sp-v span{flex:1}
.sndpop select{background:var(--raise);color:#e8ecef;border:1px solid rgba(255,255,255,.18);border-radius:4px;font:inherit;height:32px;padding:0 6px}
.sndpop .sp-c{display:flex;align-items:center;gap:8px;margin-top:6px;min-height:32px}.sndpop .sp-c input{width:18px;height:18px;margin:0}
.sndpop .sp-n{margin:4px 0 0;color:#8e99a3;font-size:10.5px;line-height:1.4}`;document.head.appendChild(st);
  // 소리 창에 '무전 말'과 '자막'
  const pop=document.getElementById('sndpop');
  if(pop&&!document.getElementById('snd-vox')){const box=document.createElement('div');
    box.innerHTML=`<label class="sp-v"><span>무전 말</span><select id="snd-vox"><option value="voice">목소리</option><option value="beep">잡음</option><option value="off">끔</option></select></label>
<label class="sp-v"><span>무전 자막</span><select id="snd-sub"><option value="ko">켬</option><option value="off">끔</option></select></label><p class="sp-n" id="snd-voxh" hidden>이 기기에 한국어 음성이 없어 잡음과 자막으로 들려줍니다.</p>`;
    pop.appendChild(box);
    box.querySelector('#snd-vox').addEventListener('change',e=>{voxSet(e.target.value);if(VOX.mode!=='off')sndRadio('ack');});
    box.querySelector('#snd-sub').addEventListener('change',e=>voxSet(null,e.target.value));}
  if(typeof speechSynthesis!=='undefined'){speechSynthesis.addEventListener?.('voiceschanged',()=>{VOX.voices=null;voxSync();});voxVoices();}
  // 휴대폰은 첫 터치 전엔 말을 막는다: 첫 조작에서 빈 말로 깨운다
  const unlock=()=>{if(VOX.unl||typeof speechSynthesis==='undefined')return;VOX.unl=1;try{const s=new SpeechSynthesisUtterance(' ');s.volume=0;speechSynthesis.speak(s);}catch(e){}};
  document.addEventListener('pointerdown',unlock,{passive:true});document.addEventListener('keydown',unlock);
  // 일시정지하면 말을 끊는다
  setInterval(()=>{try{if(typeof G!=='undefined'&&G&&(G.paused||G.boot)&&VOX.busy&&typeof speechSynthesis!=='undefined'&&speechSynthesis.speaking){speechSynthesis.cancel();}voxPump();voxSubDraw();}catch(e){}},150);
  voxSync();
})();
