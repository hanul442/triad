/* ===================== 꺼짐 대비: 그래픽 끊김 복구 · 오류 기록 · 다음 실행 때 저사양 =====================
   2026-12-25 한서 "웹에서 플레이하는데 충돌해서 자꾸 꺼짐".
   브라우저 탭은 (1) 메모리를 너무 쓰면 브라우저가 탭을 죽이고(휴대폰은 '문제가 있어 다시 불러옴'),
   (2) 그래픽 카드가 WebGL을 잠시 빼앗으면(다른 앱·화면 끄기·메모리 부족) 화면이 까맣게 멈춘다.
   예전엔 (2)를 전혀 다루지 않아 게임이 그대로 굳었고, (1)은 무엇 때문인지 남는 기록이 없었다.
   - WebGL 끊김(webglcontextlost): 게임을 멈추고 '그래픽 복구 중' 막을 띄운다. three.js가 되살리면(restored)
     지도·건물·부대 모형을 다시 그리게 표시를 지우고 이어 한다. 10초 안에 안 돌아오면 [다시 불러오기] 버튼.
   - 오류 기록: 잡히지 않은 오류와 끊김을 localStorage(triad-crash)에 마지막 12개까지 남긴다(설명서·점검 때 볼 수 있게).
   - 갑자기 꺼짐 감지: 판이 도는 동안 몇 초마다 '살아 있음'을 적고, 정상으로 닫히면(pagehide) 지운다.
     다음 실행 때 표시가 남아 있으면 탭이 강제로 꺼진 것 → 그래픽 설정이 '자동'이면 저사양 모드를 켜고 알려 준다.
   - 메모리 경보: JS 메모리가 한도의 70%를 넘으면(크롬 계열만 잴 수 있음) 저사양 모드로 바꾸고 소리 조각 캐시를 비운다.
   게임 규칙은 건드리지 않는다(노드 시험엔 window가 없어 아무것도 하지 않는다). */
const CRASH={key:'triad-crash',alive:'triad-alive',max:12,lost:false,lostT:0,pausedByUs:false,warned:false,memT:0};
function crashLog(kind,msg){try{const a=JSON.parse(localStorage.getItem(CRASH.key)||'[]');
    const m=typeof performance!=='undefined'&&performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):null;
    a.push({k:kind,m:String(msg||'').slice(0,400),at:new Date().toISOString(),t:typeof G!=='undefined'&&G?Math.round(G.time||0):null,sz:typeof G!=='undefined'&&G?G.size:null,mb:m,lite:typeof LITE!=='undefined'?!!LITE.on:null});
    while(a.length>CRASH.max)a.shift();localStorage.setItem(CRASH.key,JSON.stringify(a));}catch(e){}}
function crashList(){try{return JSON.parse(localStorage.getItem(CRASH.key)||'[]');}catch(e){return [];}}
function crashVeil(on,txt,btn){let el=document.getElementById('gl-veil');
  if(!el){el=document.createElement('div');el.id='gl-veil';el.setAttribute('role','alert');
    el.style.cssText='position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(10,12,14,.82);color:#e8e4da;font:15px/1.5 system-ui,sans-serif;text-align:center;padding:24px';
    document.body.appendChild(el);}
  el.hidden=!on;el.style.display=on?'flex':'none';if(!on)return;
  el.innerHTML='';const p=document.createElement('div');p.textContent=txt;el.appendChild(p);
  if(btn){const b=document.createElement('button');b.type='button';b.textContent='다시 불러오기';b.style.cssText='font:inherit;padding:10px 18px;border-radius:8px;border:1px solid #8a8576;background:#2a2b27;color:#f2eee4;cursor:pointer';b.onclick=()=>location.reload();el.appendChild(b);}}
/* 되살아난 뒤: 다시 그려야 할 것들의 표시를 지운다(v3Sync가 다음 프레임에 다시 짓는다) */
function crashRestore(){CRASH.lost=false;crashVeil(false);
  if(typeof V3!=='undefined'){V3.tag=null;V3.ctag=null;V3.stag=null;V3.smk=null;}
  if(typeof G!=='undefined'&&G&&CRASH.pausedByUs){G.paused=false;}CRASH.pausedByUs=false;
  if(typeof toast==='function')toast('그래픽이 다시 연결되었습니다');}
function crashHookGL(){if(typeof V3==='undefined'||!V3.ren||V3.ren.domElement.__crashHook)return;const cv=V3.ren.domElement;cv.__crashHook=1;
  cv.addEventListener('webglcontextlost',()=>{   // three.js가 preventDefault를 불러 되살릴 수 있게 해 둔다
    CRASH.lost=true;CRASH.lostT=performance.now();crashLog('gl-lost','webglcontextlost');
    if(typeof G!=='undefined'&&G&&!G.over&&!G.paused){G.paused=true;CRASH.pausedByUs=true;}
    crashVeil(true,'그래픽 연결이 잠시 끊겼습니다. 복구하는 중…');
    setTimeout(()=>{if(CRASH.lost)crashVeil(true,'그래픽이 돌아오지 않습니다. 다시 불러오면 이어서 새 판을 할 수 있습니다.',true);},10000);},false);
  cv.addEventListener('webglcontextrestored',()=>{crashLog('gl-back','restored after '+Math.round(performance.now()-CRASH.lostT)+'ms');crashRestore();},false);}
/* 메모리 경보: 한도 가까이면 무거운 것부터 줄인다 */
function crashMem(){if(!performance.memory)return;const m=performance.memory,r=m.usedJSHeapSize/m.jsHeapSizeLimit;if(r<.7)return;
  if(!CRASH.warned){CRASH.warned=true;crashLog('mem',Math.round(m.usedJSHeapSize/1e6)+'MB / '+Math.round(m.jsHeapSizeLimit/1e6)+'MB');
    if(typeof LITE!=='undefined'&&!LITE.on&&LITE.mode!=='off'&&typeof liteSet==='function')liteSet('auto',true,'auto');}
  if(typeof VOX4!=='undefined'&&VOX4.buf){VOX4.buf.clear();VOX4.lru.length=0;}}
if(typeof window!=='undefined'&&typeof document!=='undefined'){
  window.addEventListener('error',e=>{crashLog('error',(e.message||'')+' @'+(e.filename?String(e.filename).split('/').pop():'')+':'+(e.lineno||0)+(e.error&&e.error.stack?' | '+String(e.error.stack).split('\n').slice(1,3).join(' | '):''));});
  window.addEventListener('unhandledrejection',e=>{const r=e.reason;crashLog('promise',r&&r.stack?String(r.stack).split('\n').slice(0,3).join(' | '):String(r));});
  // 지난 실행이 판 도중 갑자기 꺼졌나
  let prev=null;try{prev=JSON.parse(localStorage.getItem(CRASH.alive)||'null');localStorage.removeItem(CRASH.alive);}catch(e){}
  if(prev&&prev.inGame){crashLog('killed','지난 판이 도중에 꺼짐 (게임 '+(prev.t||0)+'초, '+(prev.sz||'?')+', 메모리 '+(prev.mb??'?')+'MB)');
    CRASH.prevKilled=prev;
    setTimeout(()=>{if(typeof LITE!=='undefined'&&LITE.mode==='auto'&&!LITE.on&&typeof liteSet==='function'){liteSet('auto',true,null);try{localStorage.setItem(LITE.autoKey,'1');}catch(e){}if(typeof toast==='function')toast('지난번에 게임이 갑자기 꺼져서 저사양 모드를 켰습니다 · 메뉴(☰) → 설정 → 그래픽에서 바꿀 수 있어요');}},1500);}
  // 주소 끝에 ?crash 를 붙여 열면 남은 기록을 보여 준다(복사해 알려 주기 쉽게)
  if(/[?&]crash\b/.test(location.search))setTimeout(()=>{const L=crashList();let el=document.getElementById('crash-log');if(!el){el=document.createElement('div');el.id='crash-log';
    el.style.cssText='position:fixed;inset:5%;z-index:10000;background:#16171a;color:#e8e4da;border:1px solid #555;border-radius:10px;padding:14px;overflow:auto;font:12px/1.5 ui-monospace,monospace;white-space:pre-wrap;user-select:text';document.body.appendChild(el);}
    el.textContent='꺼짐·오류 기록 ('+L.length+'개, 최근이 아래)\n'+navigator.userAgent+'\n\n'+(L.map(x=>`${x.at} [${x.k}] 게임 ${x.t??'-'}초 · ${x.sz??'-'} · 메모리 ${x.mb??'?'}MB · 저사양 ${x.lite?'켬':'끔'}\n  ${x.m}`).join('\n')||'기록 없음')+'\n\n(이 칸을 누르면 닫힙니다)';el.onclick=()=>el.remove();},800);
  window.addEventListener('pagehide',()=>{try{localStorage.removeItem(CRASH.alive);}catch(e){}});
  // 몇 초마다: WebGL 훅 걸기, 살아 있음 적기, 메모리 보기
  setInterval(()=>{crashHookGL();const inGame=typeof G!=='undefined'&&!!G&&!G.over&&typeof V3!=='undefined'&&V3.on&&document.visibilityState!=='hidden';
    try{if(inGame)localStorage.setItem(CRASH.alive,JSON.stringify({inGame:true,t:Math.round(G.time||0),sz:G.size,mb:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):null}));else localStorage.removeItem(CRASH.alive);}catch(e){}
    crashMem();},4000);
  // 화면을 내렸다 올리면 정상 종료처럼(휴대폰이 뒤에서 탭을 지우는 건 '꺼짐'으로 세지 않는다)
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){try{localStorage.removeItem(CRASH.alive);}catch(e){}}});}
