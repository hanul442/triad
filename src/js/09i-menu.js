/* ===================== 작전 메뉴(일시정지) (2026-11-30 "인게임 메뉴개편") =====================
   - Esc(다른 창·선택이 없을 때)나 왼쪽 위 ☰ 버튼 → 화면 가운데 작전 메뉴. 여는 동안 전투가 멈추고, 닫으면 원래대로.
   - 왼쪽: 계속하기 · 작전 현황 · 설정 · 설명서 · 업데이트 소식 · 조작 안내 · 다시 시작 · (포기하기 자리) · 시작 화면으로.
     다시 시작·시작 화면으로처럼 되돌릴 수 없는 것은 한 번 더 묻는다.
   - 설정 한 곳: 그래픽(저사양·화면 질감·격자·전체화면) · 소리(전에 따로 뜨던 소리 창) · 게임(속도·증원 메뉴 멈춤·사용법 글) · 조작(조작 안내).
     그래서 지도 버튼은 자주 쓰는 것(범위 선택·회전·확대·축소·집결지·낮은 시점·기자 카메라)만 남기고, 휴대폰 [⋯]은 없앴다.
   - 오른쪽 패널은 [증원·지원](B) 전용이 된다(전황·설명서 탭은 이 메뉴로 옮김).
   - 휴대폰: 메뉴가 화면을 다 덮고, 항목을 누르면 한 단계 들어간 화면(‹ 메뉴로 돌아가기).
   - 다른 기능이 메뉴 항목을 붙이려면 pmAdd({k,n,sub,danger,show,ask,run}) — '포기하기'가 이 자리를 쓴다. */
const PM={on:false,page:'sit',set:'gfx',ask:null,was:false,extra:[],cfg:null,cfgG:null};
function pmAdd(it){if(it&&it.k&&!PM.extra.some(x=>x.k===it.k))PM.extra.push(it);if(PM.on)pmRender();}
const pmSpec=()=>typeof specOn==='function'&&specOn();
const pmFine=()=>typeof window!=='undefined'&&!!(window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches);
const pmPh=()=>typeof window!=='undefined'&&!!(window.matchMedia&&window.matchMedia('(max-width:760px)').matches);
function pmStore(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;}

/* 무슨 판인가: 메뉴 머리글 */
function pmMode(){if(!G)return '';if(pmSpec())return 'AI 관전';
  if(G.camp&&typeof CAMP!=='undefined'&&CAMP[G.camp.id]){const M=CAMP[G.camp.id];const op=typeof campOpOf==='function'?campOpOf(G.camp.id):null;return `${op&&op.n?op.n+' · ':''}임무 ${M.no} ${M.n}`;}
  if(G.scn&&typeof SCN!=='undefined'&&SCN[G.scn])return SCN[G.scn].n;return '자유 전투';}
/* 다시 시작할 수 있나: 캠페인·시나리오는 그 임무를 처음부터, 자유 전투는 같은 지도·같은 설정으로 */
function pmCanRestart(){if(!G||G.boot||pmSpec())return false;if(G.camp)return typeof campGo==='function';if(G.scn)return typeof startScn==='function';return !!PM.cfg&&PM.cfgG===G;}
function pmRestart(){pmClose(true);
  if(G.camp){campGo(G.camp.id);return;}
  if(G.scn){startScn(G.scn);return;}
  const cfg=Object.assign({},PM.cfg);newGame(cfg);$('#setup').hidden=true;clearSel();UI.sheet=false;UI.pane=null;render();rtStart();if(typeof v3HomeCam==='function')v3HomeCam(false);toast('같은 지도에서 다시 시작합니다');}
function pmQuit(){const keep=G&&!G.over&&!G.boot&&G.scn!=='tut'&&!pmSpec();if(keep)save();pmClose(true);
  showSetup();newGame({slots:['ai','ai','none','none'],size:'m',fog:false,speed:0});G.boot=true;clearSel();UI.sheet=false;UI.pane=null;render();rtStart();
  if(keep)toast('저장했습니다 · 시작 화면의 [이어하기]로 돌아올 수 있습니다');}
/* 자유 전투 설정 기억(다시 시작용): 사람이 끼는 판만 */
if(typeof newGame==='function'){const _ng=newGame;newGame=function(cfg){const r=_ng.apply(this,arguments);
  try{if(cfg&&!cfg.scn&&(cfg.slots||[]).includes('human')&&G){PM.cfg=Object.assign({},cfg,{seed:G.seed});PM.cfgG=G;}}catch(e){}return r;};}

/* ---------- 열고 닫기 ---------- */
function pmCan(){return typeof document!=='undefined'&&!!G&&!!$('#setup')&&$('#setup').hidden&&!(typeof PR!=='undefined'&&PR.on);}
function pmOpen(page){if(!pmCan())return;const el=pmEl();if(!PM.on){PM.was=!!G.paused;G.paused=true;}PM.on=true;
  PM.page=page||(pmPh()?'':'sit');PM.ask=null;UI.sheet=false;const sp=$('#sndpop');if(sp)sp.hidden=true;
  el.hidden=false;document.body.classList.add('pm-on');pmRender();render();const f=el.querySelector('.pm-it');if(f&&pmFine())f.focus();}
function pmClose(keep){const el=typeof document!=='undefined'&&$('#pmenu');if(!PM.on)return;if(el)pmVoxBack();PM.on=false;PM.ask=null;if(el)el.hidden=true;
  if(typeof document!=='undefined')document.body.classList.remove('pm-on');
  if(!keep&&G)G.paused=PM.was;if(G)render();const b=$('#b-menu');if(b&&!keep)b.focus();}
function pmEl(){let el=$('#pmenu');if(el)return el;el=document.createElement('div');el.id='pmenu';el.className='pm';el.hidden=true;
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','작전 메뉴');
  el.innerHTML='<div class="pm-card"><nav class="pm-nav" aria-label="작전 메뉴"></nav><section class="pm-body" aria-live="polite"></section></div>';
  ($('#app')||document.body).appendChild(el);return el;}

/* ---------- 그리기 ---------- */
const PM_IC={go:'<path d="M8 5v14l11-7z"/>',sit:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  man:'<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-5a3 3 0 0 0-3 3"/>',upd:'<path d="M12 3v4M5 12H3M21 12h-2M12 21v-2"/><circle cx="12" cy="12" r="5"/>',
  key:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h1M10 10h1M14 10h1M18 10h0M7 14h10"/>',re:'<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  quit:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/>',flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'};
const pmI=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${PM_IC[k]||PM_IC.flag}</svg>`;
function pmItems(){const it=[];const over=G&&G.over;
  it.push({k:'go',n:over?'전장 둘러보기':'계속하기',sub:pmFine()?'Esc':'',ic:'go'});
  it.push({k:'sit',n:'작전 현황',sub:'목표 · 전황 · 거점',ic:'sit',page:1});
  it.push({k:'set',n:'설정',sub:'그래픽 · 소리 · 게임 · 조작',ic:'set',page:1});
  it.push({gap:1});
  it.push({k:'man',n:'설명서',ic:'man'});
  it.push({k:'upd',n:'업데이트 소식',ic:'upd',badge:typeof updNew==='function'&&updNew()});
  it.push({k:'key',n:'조작 안내',sub:pmFine()?'?':'',ic:'key'});
  it.push({gap:1});
  if(pmCanRestart())it.push({k:'re',n:'다시 시작',sub:G.camp||G.scn?'이 임무를 처음부터':'같은 지도 · 같은 설정',ic:'re',danger:1});
  for(const x of PM.extra){try{if(!x.show||x.show())it.push(Object.assign({ic:'flag'},x,{ext:1}));}catch(e){}}
  it.push({k:'quit',n:'시작 화면으로',sub:G&&!G.over&&!G.boot&&G.scn!=='tut'&&!pmSpec()?'저장하고 나감':'',ic:'quit',danger:1});
  return it;}
const PM_ASK={re:{t:'처음부터 다시 할까요?',m:'지금 판의 진행은 사라집니다.',ok:'다시 시작'},
  quit:{t:'시작 화면으로 나갈까요?',m:'',ok:'나가기'}};
function pmAskOf(k){const x=PM.extra.find(e=>e.k===k);if(x)return x.ask||null;const a=PM_ASK[k];if(!a)return null;
  if(k==='quit')return Object.assign({},a,{m:G&&!G.over&&!G.boot&&G.scn!=='tut'&&!pmSpec()?'지금 판은 저장되고, 시작 화면의 [이어하기]로 돌아올 수 있습니다.':'이 판은 저장되지 않습니다.'});return a;}
/* 무전 말·자막 같은 소리 창의 다른 칸(07z-vox 등이 #sndpop에 붙임)은 소리 탭에 잠시 옮겨 보여 주고, 다시 그리기 전에 돌려놓는다 */
function pmVoxBack(){const pop=$('#sndpop'),box=$('#pmenu .pm-vox');if(!pop||!box)return;while(box.firstChild)pop.appendChild(box.firstChild);}
function pmVoxIn(){const pop=$('#sndpop'),box=$('#pmenu .pm-vox');if(!pop||!box)return;for(const c of [...pop.children])if(!c.matches('.sp-h,.sp-r'))box.appendChild(c);if(typeof voxSync==='function')try{voxSync();}catch(e){}}
function pmRender(){const el=$('#pmenu');if(!el||!G)return;const nav=el.querySelector('.pm-nav'),body=el.querySelector('.pm-body');
  pmVoxBack();el.dataset.page=PM.page||'';el.classList.toggle('pm-sub',!!(PM.page||PM.ask));   // 휴대폰: 확인 창도 한 단계 들어간 화면으로 보여야 한다
  const t=typeof fmtT==='function'?fmtT(G.time||0):'';
  nav.innerHTML=`<div class="pm-hd"><small>${G.over?'작전 종료':'작전 일시정지'}</small><b>${pmMode()}</b><span>${t}${G.over?` · ${G.over.win==null?'무승부':NATS[G.over.win].name+' 승리'}`:''}</span></div><div class="pm-list">`+
    pmItems().map(x=>x.gap?'<i class="pm-gap"></i>':`<button class="pm-it${x.danger?' dg':''}${PM.page===x.k?' on':''}" data-pm="${x.k}"${x.page?` aria-current="${PM.page===x.k?'page':'false'}"`:''}>${pmI(x.ic)}<span><b>${x.n}</b>${x.sub?`<small>${x.sub}</small>`:''}</span>${x.badge?'<em class="pm-new">새 소식</em>':''}${x.page?'<i class="pm-chev" aria-hidden="true"></i>':''}</button>`).join('')+`</div>`;
  let h='';
  if(PM.ask){const a=PM.ask;h=`<div class="pm-ask" role="alertdialog" aria-label="${a.t}"><h3>${a.t}</h3>${a.m?`<p>${a.m}</p>`:''}<div class="pm-row"><button class="btn primary dg" data-pm="ok:${a.k}">${a.ok}</button><button class="btn" data-pm="no">취소</button></div></div>`;}
  else if(PM.page==='sit')h=pmSit();else if(PM.page==='set')h=pmSet();
  body.innerHTML=(PM.page||PM.ask?`<button class="pm-back" data-pm="back">‹ 메뉴</button>`:'')+h;
  if(PM.page==='set'&&PM.set==='snd'&&!PM.ask)pmVoxIn();
  if(PM.ask){const b=body.querySelector('[data-pm^="ok:"]');if(b)b.focus();}}
/* 작전 현황 */
function pmSit(){let h='<h2 class="pm-h">작전 현황</h2>';
  const m=typeof scnObjective==='function'?scnObjective():null;if(m)h+=`<div class="pm-obj"><b>${m.t}</b> ${m.html||m.m||''}</div>`;
  h+=`<div class="pm-sit">${panelWorldHtml()}${typeof vetPanel==='function'?vetPanel()||'':''}</div>`;
  const lg=(G.log||[]).slice(0,12);if(lg.length)h+=`<h3>최근 기록</h3><div class="log">${lg.map(l=>`<div>${l}</div>`).join('')}</div>`;
  return h;}
/* 설정 */
const PM_SET=[['gfx','그래픽'],['snd','소리'],['game','게임'],['ctl','조작']];
const pmSeg=(lab,k,opts,cur,note)=>`<div class="pm-f"><span class="pm-l">${lab}${note?`<small>${note}</small>`:''}</span><div class="pm-seg" role="group" aria-label="${lab}">${opts.map(([v,n])=>`<button data-pm="set:${k}:${v}" aria-pressed="${String(v)===String(cur)}">${n}</button>`).join('')}</div></div>`;
function pmSet(){let h=`<h2 class="pm-h">설정</h2><div class="pm-tabs" role="tablist">${PM_SET.map(([k,n])=>`<button role="tab" data-pm="tab:${k}" aria-selected="${PM.set===k}">${n}</button>`).join('')}</div><div class="pm-set">`;
  if(PM.set==='gfx'){
    if(typeof LITE==='object')h+=pmSeg('저사양 모드','lite',[['auto','자동'],['on','켬'],['off','끔']],LITE.mode,`지금 ${LITE.on?'켜짐':'꺼짐'} · 느린 기기에서 해상도·그림자·후처리를 줄입니다 (L)`);
    if(typeof GRADE==='object')h+=pmSeg('화면 질감','look',GRADE.levels.map((l,i)=>[i,l.n]),GRADE.lv,'픽셀 크기와 색보정 (P)');
    h+=pmSeg('격자','grid',[[1,'보임'],[0,'숨김']],UI.grid?1:0,'지도 위 칸 표시');
    if(typeof document!=='undefined'&&document.fullscreenEnabled)h+=pmSeg('전체화면','fs',[[1,'켬'],[0,'끔']],document.fullscreenElement?1:0);}
  else if(PM.set==='snd'){const V=SFX.vol;
    h+=pmSeg('소리','snd',[[1,'켬'],[0,'끔']],SFX.on?1:0,'M 키로도 끄고 켭니다');
    h+=[['master','전체'],['fx','전투'],['radio','무전'],['amb','환경음'],['mus','음악']].map(([k,n])=>`<label class="pm-f pm-sl"><span class="pm-l">${n}</span><input type="range" min="0" max="100" step="1" data-snd="${k}" value="${Math.round((V[k]??0)*100)}"><output>${Math.round((V[k]??0)*100)}</output></label>`).join('')+'<div class="pm-vox"></div>';}
  else if(PM.set==='game'){
    if(!G.over&&!pmSpec())h+=pmSeg('전투 속도','spd',[[.5,'0.5×'],[1,'1×'],[2,'2×']],G.spd,'하단 바 [1×] 버튼과 같음');
    if(typeof qbHoldNeed==='function'&&qbHoldNeed())h+=pmSeg('증원 메뉴 볼 때 멈춤','hold',[[1,'켬'],[0,'끔']],qbHoldOn()?1:0,'[증원·지원] 패널이 떠 있는 동안 전투를 멈춥니다');
    h+=`<div class="pm-f"><span class="pm-l">사용법 글<small>하단 바의 '탭: 이동 · 적 탭: 공격' 같은 안내를 다시 보이게 합니다</small></span><button class="btn sm" data-pm="set:tips:1">다시 보기</button></div>`;}
  else if(PM.set==='ctl'){let k=typeof ctlHelpHtml==='function'?ctlHelpHtml():'';k=k.replace(/^<div class="kh-h">[\s\S]*?<\/div>/,'');h+=`<div class="pm-keys">${k}</div>`;}
  return h+'</div>';}
function pmSetDo(k,v){
  if(k==='lite'&&typeof liteSet==='function')liteSet(v,null,v==='auto'?null:'ui');
  else if(k==='look'&&typeof grSet==='function')grSet(+v);
  else if(k==='grid'){UI.grid=v==='1';render();}
  else if(k==='fs'){const el=document.documentElement;if(v==='1'&&!document.fullscreenElement&&el.requestFullscreen)el.requestFullscreen().then(()=>pmRender()).catch(()=>{});else if(v==='0'&&document.fullscreenElement)document.exitFullscreen().then(()=>pmRender()).catch(()=>{});}
  else if(k==='snd'){if((v==='1')!==SFX.on)toggleSound();}
  else if(k==='spd'){G.spd=+v;render();}
  else if(k==='hold'){UI.menuHold=v==='1';pmStore('triad-menuhold',v);}
  else if(k==='tips'){pmStore('triad-ordn','0');toast('사용법 글을 다시 보여 줍니다');}
  pmRender();}
function pmDo(a){
  if(a==='go'){pmClose();return;}
  if(a==='back'){PM.ask=null;PM.page=pmPh()?'':PM.page||'sit';pmRender();const f=$('#pmenu .pm-it');if(f&&pmPh())f.focus();return;}
  if(a==='sit'||a==='set'){PM.page=a;PM.ask=null;pmRender();return;}
  if(a.startsWith('tab:')){PM.set=a.slice(4);pmRender();const t=$(`#pmenu [data-pm="${a}"]`);if(t&&pmFine())t.focus();return;}
  if(a.startsWith('set:')){const [,k,v]=a.split(':');pmSetDo(k,v);const b=$(`#pmenu [data-pm="${a}"]`);if(b&&pmFine())b.focus();return;}
  if(a==='man'){if(typeof manOpen==='function')manOpen(true);return;}
  if(a==='upd'){if(typeof updOpen==='function')updOpen(true);return;}
  if(a==='key'){if(typeof ctlHelp==='function')ctlHelp(true);return;}
  if(a==='no'){PM.ask=null;pmRender();return;}
  if(a.startsWith('ok:')){const k=a.slice(3);PM.ask=null;pmRun(k);return;}
  const ask=pmAskOf(a);if(ask){PM.ask=Object.assign({k:a},ask);pmRender();return;}
  pmRun(a);}
function pmRun(k){if(k==='re'){pmRestart();return;}if(k==='quit'){pmQuit();return;}
  const x=PM.extra.find(e=>e.k===k);if(x&&x.run){pmClose(true);x.run();}}

/* ---------- 입력 ---------- */
/* 다른 창이 위에 떠 있으면 Esc는 그 창 몫 */
function pmOverlayUp(){const up=id=>{const e=document.getElementById(id);return !!(e&&!e.hidden);};
  return ['manual','updates','keyhelp','recap','sndpop','press-gal','brief','debrief'].some(up)||(typeof PR!=='undefined'&&PR.on);}
if(typeof document!=='undefined'){
  window.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;
    const p=t.closest('#pmenu [data-pm]');if(p){e.preventDefault();e.stopImmediatePropagation();if(typeof sfx==='function')sfx('click',.4);pmDo(p.dataset.pm);return;}
    if(PM.on&&t.closest('#pmenu')&&!t.closest('.pm-card')){e.stopImmediatePropagation();pmClose();return;}   // 바깥 어두운 곳 = 계속하기
    const b=t.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act;
    if(a==='menu'&&pmCan()){e.stopImmediatePropagation();if(typeof sfx==='function')sfx('click',.4);PM.on?pmClose():pmOpen();return;}
    if(a==='report'&&pmCan()){e.stopImmediatePropagation();pmOpen('sit');return;}},true);
  window.addEventListener('keydown',e=>{if(!G)return;
    if(e.key==='Escape'){if(pmOverlayUp())return;
      if(PM.on){e.preventDefault();e.stopImmediatePropagation();if(PM.ask){PM.ask=null;pmRender();}else if(pmPh()&&PM.page)pmDo('back');else pmClose();return;}
      if(!pmCan()||UI.sheet||UI.sel||UI.phase||UI.pane||pmSpec()&&(UI.follow!=null||UI.specAuto))return;   // 먼저 선택·패널을 닫는다(전처럼)
      e.preventDefault();e.stopImmediatePropagation();pmOpen();return;}
    if(!PM.on||pmOverlayUp())return;
    // 메뉴가 떠 있는 동안 게임 단축키는 막는다 (Tab·Enter·Space는 메뉴 안 버튼 조작)
    if(e.key==='Tab'||e.key==='Enter'||e.key===' '){if(e.key===' '&&!(e.target.closest&&e.target.closest('#pmenu button')))e.preventDefault();e.stopImmediatePropagation();return;}
    if(e.target.closest&&e.target.closest('#pmenu input'))return;
    e.stopImmediatePropagation();},true);
  // 소리 막대 옆 숫자
  document.addEventListener('input',e=>{const i=e.target.closest&&e.target.closest('#pmenu [data-snd]');if(!i)return;const o=i.parentNode.querySelector('output');if(o)o.textContent=i.value;});
  // 게임이 끝나면(승패) 메뉴를 닫지 않고 머리글만 고친다. 판이 바뀌면 닫는다
  {const _r=typeof render==='function'?render:null;if(_r){render=function(){const r=_r.apply(this,arguments);try{if(PM.on&&(!G||G.boot||!$('#setup').hidden))pmClose(true);}catch(e){}return r;};}}
  // 오른쪽 패널은 증원·지원 전용
  const t=document.getElementById('t-cmd');if(t)t.textContent='증원·지원';
  for(const id of ['t-world','t-rules']){const x=document.getElementById(id);if(x)x.hidden=true;}
  const mb=document.getElementById('b-menu');if(mb){mb.setAttribute('aria-label','작전 메뉴 (Esc)');mb.title='작전 메뉴 · 일시정지 (Esc)';mb.setAttribute('aria-haspopup','dialog');}
  const st=document.createElement('style');st.textContent=`
/* 지도 버튼: 자주 쓰는 것만 (나머지는 작전 메뉴 → 설정) */
#mapctl #b-grid,#mapctl #b-look,#mapctl #b-lite,#mapctl #b-snd,#mapctl #b-fs,#mapctl #b-keys,#mapctl #b-more{display:none!important}
@media (max-width:760px){#mapctl .x{display:grid}#mapctl{display:grid;grid-template-columns:repeat(2,44px);gap:6px}}
#tabs .tab[hidden]{display:none}
.pm{position:fixed;inset:0;z-index:18;display:flex;align-items:center;justify-content:center;padding:max(24px,env(safe-area-inset-top,0px)) max(24px,env(safe-area-inset-right,0px)) max(24px,env(safe-area-inset-bottom,0px)) max(24px,env(safe-area-inset-left,0px));
  background:linear-gradient(90deg,rgba(6,8,10,.9),rgba(6,8,10,.62) 60%,rgba(6,8,10,.45));animation:pmin .16s ease-out}
.pm[hidden]{display:none}
body.pm-on .app>.top,body.pm-on .app>.dock,body.pm-on .app>.mapctl,body.pm-on #mm,body.pm-on .toast,body.pm-on #coach,body.pm-on .coach-hl{visibility:hidden}
.pm-card{display:grid;grid-template-columns:300px minmax(0,1fr);width:min(980px,100%);height:min(640px,100%);background:rgba(12,15,17,.94);border:1px solid rgba(255,255,255,.08);border-top:2px solid #b9c36a;border-radius:2px;box-shadow:0 24px 70px rgba(0,0,0,.55);overflow:hidden}
.pm-nav{display:flex;flex-direction:column;min-height:0;border-right:1px solid rgba(255,255,255,.07);background:rgba(0,0,0,.18)}
.pm-hd{display:flex;flex-direction:column;gap:2px;padding:18px 20px 14px;border-bottom:1px solid rgba(255,255,255,.07)}
.pm-hd small{font-size:11px;letter-spacing:.28em;color:#b9c36a;font-weight:800}
.pm-hd b{font-size:19px;font-weight:900;color:#eef1ec;letter-spacing:.02em;line-height:1.3}
.pm-hd span{font-family:var(--font-m,monospace);font-size:12px;color:#9aa39c}
.pm-list{display:flex;flex-direction:column;padding:8px 0;overflow:auto;min-height:0;flex:1}
.pm-gap{display:block;height:1px;background:rgba(255,255,255,.07);margin:6px 20px}
.pm-it{display:flex;align-items:center;gap:12px;width:100%;min-height:46px;padding:7px 20px 7px 17px;background:none;border:0;border-left:3px solid transparent;color:#cfd5d0;font:inherit;text-align:left;cursor:pointer}
.pm-it svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;opacity:.8}
.pm-it span{display:flex;flex-direction:column;min-width:0;flex:1}
.pm-it b{font-size:16px;font-weight:800;letter-spacing:.02em}
.pm-it small{font-size:11.5px;color:#8d978f;font-family:var(--font-m,monospace)}
.pm-it:hover,.pm-it:focus-visible{background:linear-gradient(90deg,rgba(185,195,106,.15),transparent);color:#fff;outline:none}
.pm-it.on{border-left-color:#b9c36a;background:linear-gradient(90deg,rgba(185,195,106,.22),transparent);color:#fff}
.pm-it[data-pm="go"]{color:#0d1008;background:#b9c36a;margin:4px 16px 8px;width:auto;border-left:0;padding-left:14px}
.pm-it[data-pm="go"] small{color:#3c4220}.pm-it[data-pm="go"]:hover,.pm-it[data-pm="go"]:focus-visible{background:#cbd57c;color:#0d1008}
.pm-it.dg:hover,.pm-it.dg:focus-visible{background:linear-gradient(90deg,rgba(214,84,60,.18),transparent)}
.pm-it.dg svg{color:#e0846f}
.pm-new{font-style:normal;font-size:10.5px;font-weight:800;color:#0d1008;background:#b9c36a;border-radius:2px;padding:1px 6px}
.pm-chev{display:none;width:8px;height:8px;border-right:2px solid #8d978f;border-bottom:2px solid #8d978f;transform:rotate(-45deg);flex:none}
.pm-body{min-height:0;overflow:auto;padding:20px 26px 26px;display:flex;flex-direction:column;gap:12px}
.pm-body h3{margin:6px 0 0;font-size:15px}
.pm-h{margin:0;font-size:22px;font-weight:900;letter-spacing:.05em;color:#eef1ec}
.pm-back{display:none}
.pm-obj{border:1px solid rgba(185,195,106,.4);background:rgba(185,195,106,.07);padding:10px 12px;border-radius:2px;font-size:13.5px}
.pm-obj b{color:#d6dd96;margin-right:6px}
.pm-sit{display:flex;flex-direction:column;gap:10px}
.pm-sit .tbl{overflow:auto}
.pm-tabs{display:flex;gap:4px;border-bottom:1px solid rgba(255,255,255,.08)}
.pm-tabs button{font:inherit;font-weight:700;font-size:14px;background:none;border:0;border-bottom:2px solid transparent;color:#9aa39c;padding:10px 14px;min-height:44px;cursor:pointer}
.pm-tabs button[aria-selected="true"]{color:#fff;border-bottom-color:#b9c36a}
.pm-tabs button:focus-visible,.pm-seg button:focus-visible,.pm-back:focus-visible{outline:2px solid #b9c36a;outline-offset:-2px}
.pm-set{display:flex;flex-direction:column}
.pm-f{display:flex;align-items:center;gap:16px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.06)}
.pm-l{flex:1;min-width:0;display:flex;flex-direction:column;font-weight:700;font-size:14.5px}
.pm-l small{font-weight:400;font-size:12px;color:#8d978f;line-height:1.45}
.pm-seg{display:flex;flex:none;border:1px solid rgba(255,255,255,.14);border-radius:2px;overflow:hidden}
.pm-seg button{font:inherit;font-size:13px;font-weight:700;background:none;border:0;border-left:1px solid rgba(255,255,255,.1);color:#cfd5d0;padding:0 14px;min-height:40px;min-width:56px;cursor:pointer}
.pm-seg button:first-child{border-left:0}
.pm-seg button[aria-pressed="true"]{background:#b9c36a;color:#0d1008}
.pm-sl input{flex:0 1 240px;accent-color:#b9c36a;min-height:32px}
.pm-sl output{font-family:var(--font-m,monospace);font-size:12px;color:#9aa39c;width:3ch;text-align:right}
.pm-vox .sp-v{display:flex;align-items:center;gap:16px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.06);margin:0;font-weight:700;font-size:14.5px}.pm-vox .sp-v span{flex:1}
.pm-vox .sp-v select{min-height:40px;min-width:120px}.pm-vox .sp-n{margin:8px 0 0;color:#8d978f;font-size:12px}
.pm-keys h4{margin:12px 0 4px;font-size:14px}
.pm-keys table{width:100%;border-collapse:collapse;font-size:13px}
.pm-keys th,.pm-keys td{text-align:left;white-space:normal;padding:6px 8px;border-bottom:1px solid rgba(255,255,255,.06);vertical-align:top}
.pm-keys th{color:#d6dd96;font-weight:700;width:36%;font-family:var(--font-m,monospace);font-size:12.5px}
.pm-keys p{color:#8d978f;font-size:12.5px}
.pm-ask{margin:auto 0;display:flex;flex-direction:column;gap:10px;max-width:440px;align-self:center;text-align:left;padding:20px;border:1px solid rgba(214,84,60,.45);background:rgba(214,84,60,.06)}
.pm-ask h3{margin:0;font-size:19px}.pm-ask p{margin:0;color:#aab3ac}
.pm-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}
.pm-row .btn{min-height:44px;min-width:120px}
.pm-row .btn.dg{background:#c8553f;border-color:#c8553f;color:#fff}
@keyframes pmin{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.pm{animation:none}}
@media (max-width:760px){
  .pm{padding:0;background:rgba(6,8,10,.96)}
  .pm-card{grid-template-columns:1fr;width:100%;height:100%;border:0;border-radius:0;box-shadow:none;background:transparent}
  .pm-nav{border-right:0;background:none;padding-top:env(safe-area-inset-top,0px)}
  .pm-body{display:none;padding:max(12px,env(safe-area-inset-top,0px)) 16px calc(20px + env(safe-area-inset-bottom,0px))}
  .pm.pm-sub .pm-nav{display:none}.pm.pm-sub .pm-body{display:flex}
  .pm-it{min-height:54px}.pm-it b{font-size:17px}.pm-chev{display:block}
  .pm-it.on{background:none;border-left-color:transparent}
  .pm-back{display:inline-flex;align-items:center;align-self:flex-start;min-height:44px;padding:0 12px 0 4px;background:none;border:0;color:#d6dd96;font:inherit;font-weight:700;font-size:15px;cursor:pointer}
  .pm-f{flex-wrap:wrap;gap:8px}.pm-seg{width:100%}.pm-seg button{flex:1}
  .pm-sl{flex-wrap:nowrap}.pm-sl .pm-l{flex:0 0 64px}.pm-sl input{flex:1}
  .pm-tabs{overflow-x:auto}
}
@media (max-width:760px) and (orientation:landscape){.pm-card{grid-template-columns:1fr}}
`;document.head.appendChild(st);}
/* 메뉴가 떠 있으면 하단 바 단축키(X·Z·T…)도 쉬게 한다 (09h는 이 파일보다 먼저 키를 받는다) */
if(typeof ctlCan==='function'){const _cc=ctlCan;ctlCan=function(){return !PM.on&&_cc.apply(this,arguments);};}
