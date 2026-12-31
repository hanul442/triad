/* ===================== 시작 화면 =====================
   이 게임은 보는 시뮬레이터다: 전장을 고르고 [시뮬레이션 시작]을 누르면 모든 세력을 AI가 지휘한다.
   - 뒤 배경: 실제로 싸우고 있는 AI 전투(부트 게임)를 낮게 천천히 도는 카메라로. HUD는 가린다.
   - 왼쪽: TRIAD 글자와 작은 메뉴(설명서·업데이트·기록). 오른쪽: 전장·세력·환경 설정 한 장(08v-spec).
   - 아래: 무전 한 줄(배경 전투에서 일어나는 일)과 현지 시각. */
const TTL={orbit:0,raf:0,radio:null};
function ttlBuild(){const S=document.getElementById('setup');if(!S||document.getElementById('t-nav'))return;S.classList.add('ttl');
  const nav=document.createElement('nav');nav.id='t-nav';nav.setAttribute('aria-label','시작 메뉴');
  nav.innerHTML='<div class="t-logo"><b>TRIAD</b><span>시가전 시뮬레이터</span></div><p class="t-intro">두 세력을 모두 AI가 지휘합니다. 전장을 고르고 지켜보세요.</p><div class="t-sub"></div>';S.prepend(nav);
  const sub=nav.querySelector('.t-sub');for(const id of ['b-manual','b-updates','b-archive']){const b=document.getElementById(id);if(b){b.classList.add('t-small');sub.appendChild(b);}}
  const m=document.getElementById('b-manual');if(m)m.textContent='설명서';
  const card=S.querySelector('.card');card.id='t-panel';const head=document.createElement('div');head.className='t-head';head.innerHTML='<h2 class="t-h">시뮬레이션 설정</h2>';card.prepend(head);
  const foot=document.createElement('div');foot.id='t-foot';foot.innerHTML='<span class="t-rdot"></span><span class="t-radio" aria-live="off"></span><span class="t-clock"></span>';S.appendChild(foot);}
/* ---------- 배경: 부트 전투를 낮게 도는 카메라 ---------- */
function ttlOn(){const S=document.getElementById('setup');return !!S&&!S.hidden&&S.classList.contains('ttl');}
function ttlCam(now){TTL.raf=requestAnimationFrame(ttlCam);const on=ttlOn();document.body.classList.toggle('titling',on);
  if(!on||typeof V3==='undefined'||!V3.cs||!G||!G.boot)return;const s=V3.cs;
  // 교전이 뜨거운 곳(없으면 지도 가운데)을 천천히 옮겨 가며 비춘다
  if(!TTL.at||now-TTL.at>14000){TTL.at=now;const h=typeof specHot==='function'?specHot(null):null;const u=h&&h.u;TTL.fx=u?u.x:N/2;TTL.fz=u?u.z:N/2;}
  const dt=Math.min(.05,(now-(TTL.lt||now))/1000);TTL.lt=now;TTL.orbit+=dt*.045;
  s.gx+=(TTL.fx-s.gx)*Math.min(1,dt*.25);s.gz+=(TTL.fz-s.gz)*Math.min(1,dt*.25);s.gd=Math.max(9,Math.min(16,N*.28));s.gyaw=TTL.orbit;s.pitch=.42;
  if(now-(TTL.ft||0)>1000){TTL.ft=now;ttlFoot();}}
/* 아래 무전 한 줄: 배경 전투의 마지막 일(격파·점령·교전) */
function ttlFoot(){const r=document.querySelector('#t-foot .t-radio'),c=document.querySelector('#t-foot .t-clock');if(!r||!G)return;
  const h=typeof dayH==='function'?dayH():7;c.textContent=`현지 ${String(Math.floor(h)).padStart(2,'0')}:${String(Math.floor((h%1)*60)).padStart(2,'0')}`;
  const own=(G.objs||[]).map(o=>G.map[o.r][o.c].owner);const prev=TTL.own||own;TTL.own=own;let msg=null;
  own.forEach((o,i)=>{if(o!=null&&o!==prev[i]&&NATS[o])msg=`${NATS[o].name}, ${G.objs[i].name} 확보.`;});
  if(!msg&&typeof specHot==='function'){const h2=specHot(null);if(h2&&h2.s>1&&NATS[h2.u.nat])msg=`${NATS[h2.u.nat].name} ${UT[h2.u.type].n}, 교전 중. 지원 바람.`;}
  if(msg&&msg!==TTL.radio){TTL.radio=msg;r.textContent=msg;r.classList.remove('on');void r.offsetWidth;r.classList.add('on');}
  else if(!TTL.radio){TTL.radio='전 부대, 하령시 전선. 무전 대기.';r.textContent=TTL.radio;}}

(function(){if(typeof document==='undefined')return;
  const st=document.createElement('style');st.textContent=`
#setup.ttl{display:grid;grid-template-columns:minmax(260px,340px) minmax(0,640px);grid-template-rows:1fr auto;gap:0 40px;align-items:stretch;justify-content:start;
  padding:max(28px,env(safe-area-inset-top,0px)) 40px 0 max(40px,env(safe-area-inset-left,0px));
  background:linear-gradient(90deg,rgba(6,8,10,.94) 0,rgba(6,8,10,.82) 380px,rgba(6,8,10,.45) 900px,rgba(6,8,10,.15) 100%),linear-gradient(0deg,rgba(6,8,10,.85),transparent 26%);backdrop-filter:none}
#setup.ttl[hidden]{display:none}
body.titling #app>*:not(canvas):not(.v3d-grain):not(.v3d-vig){visibility:hidden!important}
#t-nav{grid-row:1;display:flex;flex-direction:column;gap:22px;min-height:0;padding-bottom:20px}
.t-logo{display:flex;flex-direction:column;gap:4px;padding-top:8px}
.t-logo b{font-size:64px;line-height:.9;font-weight:900;letter-spacing:.12em;color:#eef1ec;font-stretch:condensed;text-shadow:0 2px 18px rgba(0,0,0,.6)}
.t-logo span{font-size:12px;letter-spacing:.32em;color:#b9c36a;font-weight:700}
.t-sub{margin-top:auto;display:flex;flex-direction:column;gap:2px}
.t-sub .btn.t-small{background:none;border:0;text-align:left;justify-content:flex-start;color:#a5ada7;font-size:14px;padding:8px 14px;min-height:40px;box-shadow:none;width:auto}
.t-sub .btn.t-small:hover,.t-sub .btn.t-small:focus-visible{color:#fff;background:rgba(255,255,255,.05)}
#setup.ttl>.card#t-panel{grid-row:1;grid-column:2;align-self:stretch;max-width:none;width:100%;margin:0 0 20px;max-height:none;overflow:auto;min-height:0;
  background:rgba(12,15,17,.78);border:1px solid rgba(255,255,255,.08);border-top:2px solid #b9c36a;border-radius:2px;padding:18px 22px 22px;box-shadow:0 20px 60px rgba(0,0,0,.45)}
#t-panel .t-head{display:flex;flex-direction:column;gap:10px;margin-bottom:6px}
#t-panel .t-h{margin:0;font-size:24px;letter-spacing:.06em;font-weight:900;color:#eef1ec}
#t-panel>h3.sec{margin:16px 0 8px;font-size:14px}
.t-intro{margin:0;color:#a5ada7;font-size:14px;line-height:1.6}
#t-panel .slot[hidden]{display:none}
#t-panel #b-spec{background:#b9c36a;color:#0d1008;border-color:#b9c36a;font-weight:900;letter-spacing:.08em;font-size:16px;min-height:48px}
#t-panel #b-spec:hover{background:#cbd57c}
#t-panel #b-spec{width:100%;position:sticky;bottom:-22px;margin-top:12px;z-index:1;box-shadow:0 -12px 18px rgba(12,15,17,.9)}
@media (min-width:821px){#t-panel .slot{grid-template-columns:14px minmax(0,1fr) minmax(90px,130px) minmax(100px,140px)}}
#t-panel .slot>select:only-of-type{grid-column:3/-1;min-width:0}
#t-foot{grid-column:1/-1;grid-row:2;display:flex;align-items:center;gap:10px;padding:10px 0 max(14px,env(safe-area-inset-bottom,0px));font-family:var(--font-m,monospace);font-size:12px;color:#9aa39c;border-top:1px solid rgba(255,255,255,.07)}
.t-rdot{width:8px;height:8px;border-radius:50%;background:#c8202a;box-shadow:0 0 8px #c8202a;flex:none;animation:ttlblink 1.6s steps(2) infinite}
.t-radio{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#d9dfd9}.t-radio.on{animation:ttlin .5s ease-out}
.t-clock{color:#b9c36a;flex:none}
@keyframes ttlblink{50%{opacity:.25}}@keyframes ttlin{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (max-width:820px){
  #setup.ttl{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);gap:0;padding:max(12px,env(safe-area-inset-top,0px)) 12px 0;background:linear-gradient(180deg,rgba(6,8,10,.6),rgba(6,8,10,.92) 220px)}
  #t-nav{grid-row:1;gap:6px;padding:0 4px 10px}
  .t-logo{flex-direction:row;align-items:baseline;gap:10px;padding:2px 4px 10px}.t-logo b{font-size:38px}.t-logo span{font-size:10px;letter-spacing:.2em}
  #setup.ttl>.card#t-panel{grid-row:2;grid-column:1;margin:0 -12px;width:auto;border-left:0;border-right:0;padding:14px 16px 18px}
  .t-sub{flex-direction:row;flex-wrap:wrap;margin:0;gap:0}
  .t-sub .btn.t-small{font-size:13px;padding:8px 10px}
  #t-foot{display:none}}
@media (prefers-reduced-motion:reduce){.t-rdot,.t-radio.on{animation:none}}`;document.head.appendChild(st);
  const go=()=>{ttlBuild();if(!TTL.raf)TTL.raf=requestAnimationFrame(ttlCam);};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
  // 시작 화면을 다시 열 때마다(새로 붙은 요소까지) 판을 다시 나눈다
  if(typeof showSetup==='function'){const _ss=showSetup;showSetup=function(){const r=_ss.apply(this,arguments);try{ttlBuild();}catch(e){}return r;};}
})();
