/* ===================== 시작 화면 =====================
   "처음에 게임 들어가는 화면도 고쳐주고" · "약간 시작화면이 콜오브듀티 느낌났으면" · "시작화면에 잘 정리해놔".
   현대 밀리터리 슈팅 게임 시작 화면의 분위기(그 게임의 로고·글꼴·배치·그림은 쓰지 않은 이 게임만의 화면):
   - 뒤 배경: 실제로 싸우고 있는 AI 전투(부트 게임)를 낮게 천천히 도는 카메라로. 게임 HUD는 가린다.
   - 왼쪽: 큰 TRIAD 글자, 메뉴(이어하기 · 캠페인 · 훈련·시나리오 · 자유 전투 · AI 관전), 아래 작은 메뉴(설명서·업데이트·기록).
   - 오른쪽: 고른 메뉴 하나의 판만 보인다. 캠페인은 묶음 탭(하령 작전 · 상륙 작전 · 역사 전투, 새 캠페인이 생기면 같은 자리에).
   - 아래: 무전 한 줄(지금 배경 전투에서 일어나는 일)과 현지 시각.
   예전 화면의 요소(캠페인 목록, 시나리오, 자유 전투 설정, 관전 설정, 고참 명부, 버튼)는 지우지 않고 그대로 둔 채
   어느 판에 속하는지 표시만 붙여 보이고 숨긴다. 그래서 다른 모듈이 #setup .card에 넣는 것도 그대로 동작한다.
   새 캠페인 묶음: <h3 class="sec" data-tsec="camp:키" data-tname="탭 이름">를 카드에 넣으면 캠페인 판에 탭이 생긴다. */
const TTL={tab:'camp',sub:null,orbit:0,raf:0,radio:null};
const TTL_MENU=[['camp','캠페인','이야기가 이어지는 임무'],['scn','훈련 · 시나리오','짧은 한 판'],['free','자유 전투','세력·지도를 골라서'],['spec','AI 관전','AI끼리 싸우는 것을 보기']];
/* 카드 안 요소마다 어느 판인지 붙인다(제목 h3를 만나면 바뀐다) */
function ttlTag(){const card=document.querySelector('#setup .card');if(!card)return [];let sec='top';const subs=[];
  for(const el of card.children){
    if(el.id==='spec-box'){el.dataset.tsec='spec';continue;}
    if(el.tagName==='H3'&&el.classList.contains('sec')){const t=el.textContent.trim();
      sec=el.dataset.tsec||(t.startsWith('캠페인')?'camp:main':t.includes('상륙')?'camp:land':t.includes('역사 전투')?'camp:hist':t.startsWith('훈련')?'scn':t.startsWith('자유 전투')?'free':t.startsWith('고참')?'free':sec.startsWith('camp')?'camp:x'+subs.length:sec);
      if(sec.startsWith('camp:')&&!subs.some(s=>s[0]===sec))subs.push([sec,el.dataset.tname||t.replace(/^(역사 )?캠페인\s*·\s*/,'')]);}
    if(el.tagName==='H2'||el.classList.contains('t-intro')){el.dataset.tsec='brand';continue;}
    if(el.id==='vet-box'||el.id==='setup-err'||el.id==='b-start'){el.dataset.tsec='free';continue;}
    if(sec==='top'&&el.tagName==='P'){el.classList.add('t-intro');el.dataset.tsec='brand';continue;}
    el.dataset.tsec=sec;}
  return subs;}
function ttlBuild(){const S=document.getElementById('setup');if(!S||document.getElementById('t-nav'))return;S.classList.add('ttl');
  const nav=document.createElement('nav');nav.id='t-nav';nav.setAttribute('aria-label','시작 메뉴');
  nav.innerHTML=`<div class="t-logo"><b>TRIAD</b><span>시가전 · URBAN WARFARE</span></div>
<div class="t-main" role="tablist" aria-orientation="vertical">${TTL_MENU.map(([k,n,d])=>`<button class="t-it" role="tab" data-ttab="${k}" id="tt-${k}" aria-controls="t-panel"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
<div class="t-sub"></div>`;
  S.prepend(nav);
  // 이어하기는 메뉴 맨 위, 설명서·업데이트·기록은 아래 작은 메뉴로
  const main=nav.querySelector('.t-main'),sub=nav.querySelector('.t-sub');
  const rs=document.getElementById('b-resume');if(rs){rs.classList.add('t-resume');main.prepend(rs);}
  for(const id of ['b-manual','b-updates','b-archive']){const b=document.getElementById(id);if(b){b.classList.add('t-small');sub.appendChild(b);}}
  const m=document.getElementById('b-manual');if(m)m.textContent='게임 설명서';
  const card=S.querySelector('.card');card.id='t-panel';card.setAttribute('role','tabpanel');
  const head=document.createElement('div');head.className='t-head';head.innerHTML='<h2 class="t-h"></h2><div class="t-chips" role="tablist"></div>';card.prepend(head);
  const foot=document.createElement('div');foot.id='t-foot';foot.innerHTML='<span class="t-rdot"></span><span class="t-radio" aria-live="off"></span><span class="t-clock"></span>';S.appendChild(foot);
  nav.addEventListener('click',e=>{const b=e.target.closest('[data-ttab]');if(!b)return;ttlShow(b.dataset.ttab);});
  head.addEventListener('click',e=>{const b=e.target.closest('[data-tsub]');if(!b)return;TTL.sub=b.dataset.tsub;ttlShow('camp');});
  nav.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp'].includes(e.key))return;const its=[...nav.querySelectorAll('.t-main [data-ttab]')];const i=its.indexOf(document.activeElement);if(i<0)return;e.preventDefault();const j=(i+(e.key==='ArrowDown'?1:-1)+its.length)%its.length;its[j].focus();ttlShow(its[j].dataset.ttab);});}
function ttlShow(tab){TTL.tab=tab;const card=document.getElementById('t-panel');if(!card)return;
  if(tab==='spec'&&typeof specSetupBox==='function')specSetupBox();
  const subs=ttlTag();if(!TTL.sub||!subs.some(s=>s[0]===TTL.sub))TTL.sub=subs.length?subs[0][0]:null;
  const want=tab==='camp'?TTL.sub:tab;card.dataset.ttab=tab;
  for(const el of card.children){if(el.classList.contains('t-head'))continue;const s=el.dataset.tsec;el.classList.toggle('t-off',s!==want);}
  card.querySelector('.t-h').textContent=(TTL_MENU.find(m=>m[0]===tab)||[0,''])[1];
  const ch=card.querySelector('.t-chips');ch.hidden=tab!=='camp';
  ch.innerHTML=tab==='camp'?subs.map(([k,n])=>`<button class="t-chip${k===TTL.sub?' on':''}" role="tab" aria-selected="${k===TTL.sub}" data-tsub="${k}">${n}</button>`).join(''):'';
  document.querySelectorAll('#t-nav [data-ttab]').forEach(b=>{const on=b.dataset.ttab===tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on));});
  card.scrollTop=0;try{localStorage.setItem('triad-ttab',tab);}catch(e){}}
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
.t-main{display:flex;flex-direction:column;gap:2px;margin-top:10px}
.t-it,.t-resume{display:flex;flex-direction:column;align-items:flex-start;gap:1px;width:100%;text-align:left;background:none;border:0;border-left:3px solid transparent;color:#cfd5d0;padding:10px 14px;cursor:pointer;border-radius:0;font:inherit;min-height:44px}
.t-it b{font-size:21px;font-weight:800;letter-spacing:.04em}.t-it small{font-size:12px;color:#8d978f}
.t-it:hover,.t-it:focus-visible{background:linear-gradient(90deg,rgba(185,195,106,.16),transparent);color:#fff;outline:none}
.t-it.on{border-left-color:#b9c36a;background:linear-gradient(90deg,rgba(185,195,106,.22),transparent);color:#fff}.t-it.on small{color:#c9d08f}
.t-resume{font-size:15px;font-weight:800;color:#0d1008;background:#b9c36a;border-left:0;margin-bottom:8px;justify-content:center;align-items:center}
.t-resume:hover{background:#cbd57c}.t-resume[hidden]{display:none}
.t-sub{margin-top:auto;display:flex;flex-direction:column;gap:2px}
.t-sub .btn.t-small{background:none;border:0;text-align:left;justify-content:flex-start;color:#a5ada7;font-size:14px;padding:8px 14px;min-height:40px;box-shadow:none;width:auto}
.t-sub .btn.t-small:hover,.t-sub .btn.t-small:focus-visible{color:#fff;background:rgba(255,255,255,.05)}
#setup.ttl>.card#t-panel{grid-row:1;grid-column:2;align-self:stretch;max-width:none;width:100%;margin:0 0 20px;max-height:none;overflow:auto;min-height:0;
  background:rgba(12,15,17,.78);border:1px solid rgba(255,255,255,.08);border-top:2px solid #b9c36a;border-radius:2px;padding:18px 22px 22px;box-shadow:0 20px 60px rgba(0,0,0,.45)}
#t-panel .t-off{display:none!important}
#t-panel .t-head{display:flex;flex-direction:column;gap:10px;margin-bottom:6px}
#t-panel .t-h{margin:0;font-size:24px;letter-spacing:.06em;font-weight:900;color:#eef1ec}
.t-chips{display:flex;flex-wrap:wrap;gap:6px}.t-chips[hidden]{display:none}
.t-chip{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);color:#cfd5d0;padding:7px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;border-radius:2px;min-height:36px}
.t-chip.on{background:#b9c36a;color:#0d1008;border-color:#b9c36a}
#t-panel>h3.sec{display:none}
#t-panel #b-start,#t-panel #b-spec{background:#b9c36a;color:#0d1008;border-color:#b9c36a;font-weight:900;letter-spacing:.08em;font-size:16px;min-height:48px}
#t-panel #b-start:hover,#t-panel #b-spec:hover{background:#cbd57c}
#t-panel[data-ttab="free"] #b-start,#t-panel[data-ttab="spec"] #b-spec{position:sticky;bottom:-22px;margin-top:12px;z-index:1;box-shadow:0 -12px 18px rgba(12,15,17,.9)}
#t-panel .spec-box>h3.sec{display:none}
@media (min-width:821px){#t-panel .slot{grid-template-columns:14px minmax(0,1fr) minmax(90px,130px) minmax(100px,140px)}}
#t-panel .slot>select:only-of-type{grid-column:3/-1;min-width:0}
#t-foot{grid-column:1/-1;grid-row:2;display:flex;align-items:center;gap:10px;padding:10px 0 max(14px,env(safe-area-inset-bottom,0px));font-family:var(--font-m,monospace);font-size:12px;color:#9aa39c;border-top:1px solid rgba(255,255,255,.07)}
.t-rdot{width:8px;height:8px;border-radius:50%;background:#c8202a;box-shadow:0 0 8px #c8202a;flex:none;animation:ttlblink 1.6s steps(2) infinite}
.t-radio{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#d9dfd9}.t-radio.on{animation:ttlin .5s ease-out}
.t-clock{color:#b9c36a;flex:none}
@keyframes ttlblink{50%{opacity:.25}}@keyframes ttlin{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@media (max-width:820px){
  #setup.ttl{grid-template-columns:1fr;grid-template-rows:auto auto 1fr auto;gap:0;padding:max(12px,env(safe-area-inset-top,0px)) 12px 0;background:linear-gradient(180deg,rgba(6,8,10,.6),rgba(6,8,10,.92) 220px)}
  #t-nav{display:contents}
  .t-logo{grid-row:1;flex-direction:row;align-items:baseline;gap:10px;padding:2px 4px 10px}.t-logo b{font-size:38px}.t-logo span{font-size:10px;letter-spacing:.2em}
  .t-main{grid-row:2;flex-direction:row;flex-wrap:nowrap;overflow-x:auto;gap:4px;margin:0 -12px;padding:0 12px 8px;scrollbar-width:none}.t-main::-webkit-scrollbar{display:none}
  .t-it{flex:none;width:auto;border-left:0;border-bottom:3px solid transparent;padding:8px 12px}.t-it.on{border-bottom-color:#b9c36a;background:rgba(185,195,106,.14)}.t-it b{font-size:15px}.t-it small{display:none}
  .t-resume{flex:none;width:auto;margin:0;padding:8px 14px}
  #setup.ttl>.card#t-panel{grid-row:3;grid-column:1;margin:0 -12px;border-left:0;border-right:0;padding:14px 16px 18px}
  .t-sub{grid-row:4;flex-direction:row;flex-wrap:wrap;margin:0;gap:0;justify-content:center}
  .t-sub .btn.t-small{font-size:13px;padding:8px 10px}
  #t-foot{display:none}}
@media (prefers-reduced-motion:reduce){.t-rdot,.t-radio.on{animation:none}}`;document.head.appendChild(st);
  const go=()=>{ttlBuild();let t='camp';try{t=localStorage.getItem('triad-ttab')||'camp';}catch(e){}if(!TTL_MENU.some(m=>m[0]===t))t='camp';ttlShow(t);if(!TTL.raf)TTL.raf=requestAnimationFrame(ttlCam);};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
  // 시작 화면을 다시 열 때마다(새로 붙은 요소까지) 판을 다시 나눈다
  if(typeof showSetup==='function'){const _ss=showSetup;showSetup=function(){const r=_ss.apply(this,arguments);try{ttlBuild();ttlShow(TTL.tab);}catch(e){}return r;};}
})();
