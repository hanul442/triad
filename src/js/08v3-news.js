/* ===================== 관전 '뉴스 중계' 카메라 =====================
   관전 막대의 [뉴스 중계]를 켜면 자동 연출 감독(08v2-direct)이 방송 뉴스처럼 찍는다.
   - 망원: 멀리서(거리 ×1.8) 좁은 화각으로 당겨 찍는다. 거리가 늘어난 구도로 가림 검사도 같이 한다.
   - 손떨림: 어깨에 멘 카메라처럼 천천히 흔들린다(망원일수록 크게). 큰 폭발이 가까우면 잠깐 크게 흔들린다.
   - 헬기 중계: 넓은 샷·거점 샷 대신 하늘에서 천천히 도는 헬기 샷을 더 자주 쓴다.
   - 화면: 왼쪽 위 방송사 표시·LIVE, 오른쪽 위 장소·격자·현지 시각, 아래 자막 띠(이야기 제목·속보), 맨 아래 흐르는 속보 띠.
   감독이 꺼져 있으면(자유 카메라·기자 카메라) 아무것도 하지 않는다. 켜면 자동 연출도 같이 켠다. */
const NEWS={on:false,fov0:38,K:1.8,tick:[],t0:0,kick:0,last:null,el:null,corr:false};
/* 켜져 있다: 감독이 찍는 중이거나, 종군기자 현장 연결(08v4-live)로 기자 카메라가 잡는 중 */
const newsOn=()=>!!(UI.specNews&&typeof specOn==='function'&&specOn()&&(typeof dirOn==='function'&&dirOn()||NEWS.corr&&typeof PR!=='undefined'&&PR.on));
const NEWS_CH='TRIAD 24';
/* 격자 이름: 가로는 알파벳, 세로는 숫자(4칸 한 묶음) */
function newsGrid(x,z){const c=Math.max(0,Math.floor(x/4)),r=Math.max(0,Math.floor(z/4));return String.fromCharCode(65+Math.min(25,c))+'-'+(r+1);}
function newsClock(){const h=typeof dayH==='function'?dayH():7;const hh=Math.floor(h),mm=Math.floor((h-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');}
/* 흐르는 속보 띠에 한 줄 넣기(같은 말 되풀이는 뺀다) */
function newsPush(s){if(!s)return;if(NEWS.tick.length&&NEWS.tick[NEWS.tick.length-1].s===s)return;NEWS.tick.push({s,t:G?G.time||0:0});if(NEWS.tick.length>8)NEWS.tick.shift();NEWS.dirty=true;}

/* ---------- 감독 감싸기 ---------- */
(function(){
  // 망원: 넓은 전선 샷·공습 샷 말고는 거리를 늘린다(가림 검사도 늘린 거리로 한다)
  const _pose=dirPose;dirPose=function(sh){const P=_pose.apply(this,arguments);if(!P||!newsOn()||sh.k==='front')return P;return {...P,d:P.d*NEWS.K};};
  // 헬기 중계를 더 자주: 넓은 샷이나 거점 선회를 헬기 샷으로 바꾼다(같은 샷을 잇달아 쓰지 않게 지난 샷은 본다)
  const _plan=dirPlan;dirPlan=function(st,u,t,fresh){let k=_plan.apply(this,arguments);if(!newsOn())return k;
    const last=DIR.hist[DIR.hist.length-1];if((k==='est'||k==='obj'&&st.k!=='cap')&&last!=='heli'&&Math.random()<.6)k='heli';return k;};
  // 손떨림·좁은 화각
  const _ap=dirApply;dirApply=function(c){_ap.apply(this,arguments);newsCam();};
  // 자막: 감독의 중계 자막을 뉴스 아래 자막으로 돌리고 속보 띠에도 넣는다
  const _cap=dirCaption;dirCaption=function(st,u,t){const r=_cap.apply(this,arguments);if(UI.specNews&&DIR.cap){const tx=DIR.cap.tx;const big=st&&(st.k==='cap'||st.k==='killV'||st.k==='duel'||st.k==='out'||st.k==='air');
      newsLower(tx[0],tx[1],big);newsPush((big?'[속보] ':'')+tx[0]+(tx[1]?' — '+tx[1]:''));}return r;};
  // 차량 격파는 속보 띠에
  if(typeof v3FxKill==='function'){const _k=v3FxKill;v3FxKill=function(u){try{if(UI.specNews&&u&&UT[u.type]&&UT[u.type].cls==='veh')newsPush(`${NATS[u.nat]?NATS[u.nat].name:''} ${UT[u.type].n} 격파 · ${newsGrid(u.x,u.z)}`);}catch(e){}return _k.apply(this,arguments);};}
  // 감독이 손을 떼면(자유 카메라·기자 카메라·관전 끝) 화각을 돌려놓고 방송 화면을 내린다
  const _sc=specCam;specCam=function(){const r=_sc.apply(this,arguments);if(!newsOn())newsOff();return r;};
  // 큰 폭발이 화면 가까이면 흔들림
  if(typeof v3FxBoom==='function'){const _b=v3FxBoom;v3FxBoom=function(x,z){try{if(newsOn()&&typeof V3!=='undefined'&&V3.cs&&Math.hypot(x-V3.cs.x,z-V3.cs.z)<5)NEWS.kick=dirNow();}catch(e){}return _b.apply(this,arguments);};}
})();

/* 매 프레임(감독이 카메라를 넣은 뒤): 화각과 손떨림 */
function newsCam(){if(typeof V3==='undefined'||!V3.cam)return;const cam=V3.cam;
  if(!newsOn()){newsOff();return;}
  if(!NEWS.on){NEWS.on=true;NEWS.fov0=cam.fov||38;NEWS.t0=dirNow();}
  const f=2*Math.atan(Math.tan(NEWS.fov0*Math.PI/360)/NEWS.K)*180/Math.PI;if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix();}
  // 손떨림: 서로 맞지 않는 느린 사인 몇 개(매 프레임 새로 더하므로 쌓이지 않는다)
  const t=(dirNow()-NEWS.t0)/1000,s=V3.cs,kick=Math.max(0,1-(dirNow()-NEWS.kick)/900);
  const a=.0045+kick*.02;s.yaw+=a*(Math.sin(t*1.3)+.6*Math.sin(t*2.9+1.7)+.3*Math.sin(t*7.1));s.gyaw=s.yaw;
  s.pitch+=a*.8*(Math.sin(t*1.1+.4)+.5*Math.sin(t*3.7+2.2)+.25*Math.sin(t*8.3));
  newsHud(false);}
function newsOff(){if(!NEWS.on)return;NEWS.on=false;if(typeof V3!=='undefined'&&V3.cam&&!(typeof PR!=='undefined'&&PR.on)){V3.cam.fov=NEWS.fov0||38;V3.cam.updateProjectionMatrix();}newsHud(true);}

/* ---------- 방송 화면 ---------- */
function newsLower(head,sub,big){if(typeof document==='undefined')return;const el=document.getElementById('news-low');if(!el)return;
  el.innerHTML=`<b class="${big?'brk':''}">${big?'속보':'현장'}</b><div><strong>${head||''}</strong><span>${sub||''}</span></div>`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
  clearTimeout(NEWS.lowTo);NEWS.lowTo=setTimeout(()=>el.classList.remove('on'),7000);}
function newsHud(hide){if(typeof document==='undefined')return;const el=document.getElementById('news');if(!el)return;
  if(hide||!newsOn()){if(!el.hidden){el.hidden=true;document.body.classList.remove('newsing');}return;}
  if(el.hidden){el.hidden=false;document.body.classList.add('newsing');NEWS.dirty=true;}
  const now=dirNow();if(NEWS.ht&&now-NEWS.ht<500)return;NEWS.ht=now;
  // 속보 띠는 아래 패널(목표·관전 막대) 바로 위에
  const app=document.getElementById('app'),dk=document.querySelector('.dock');if(app&&dk){const A=app.getBoundingClientRect();let top=A.bottom;for(const c of dk.children){if(c.hidden)continue;const R=c.getBoundingClientRect();if(R.height>0&&R.width>A.width*.25)top=Math.min(top,R.top);}
    el.style.setProperty('--news-b',Math.max(8,A.bottom-top)+'px');}
  const s=V3.cs;const place=(typeof specMapName==='function'?specMapName():'')+' · 격자 '+newsGrid(s.x,s.z);
  const loc=el.querySelector('.n-loc');const txt=`${place}<i>현지 ${newsClock()}</i>`;if(loc.innerHTML!==txt)loc.innerHTML=txt;
  if(NEWS.dirty){NEWS.dirty=false;const tk=el.querySelector('.n-tk span');const list=NEWS.tick.length?NEWS.tick.slice().reverse().map(o=>o.s):['양측 부대가 전선으로 이동하고 있습니다'];
    tk.textContent=list.join('   ◆   ');tk.style.animationDuration=Math.max(18,tk.textContent.length*.28)+'s';}}

(function(){
  // 관전 막대에 [뉴스 중계] 버튼
  const _ra=renderActbar;renderActbar=function(){const r=_ra.apply(this,arguments);if(typeof document==='undefined'||!specOn()||G.over)return r;
    const a=document.getElementById('sp-auto');let b=document.getElementById('sp-news');if(a&&!b){b=document.createElement('button');b.id='sp-news';b.dataset.act='spec-news';
      b.title='방송 뉴스처럼: 망원·손떨림·헬기 중계·자막';b.textContent='뉴스 중계';a.after(b);}
    if(b){b.className='btn sm'+(UI.specNews?' primary':'');b.setAttribute('aria-pressed',String(!!UI.specNews));}
    return r;};
  if(typeof document==='undefined')return;
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="spec-news"]');if(!b)return;e.stopPropagation();e.preventDefault();
    UI.specNews=!UI.specNews;if(UI.specNews){UI.specAuto=true;UI.specHotT=0;if(typeof PR!=='undefined'&&PR.on&&typeof prToggle==='function')prToggle(false);if(!NEWS.tick.length)newsPush(`${specMapName()} 전투 생중계`);}
    if(typeof toast==='function')toast(UI.specNews?'뉴스 중계: 망원·손떨림·헬기 중계·자막':'뉴스 중계 끔');renderActbar();},true);
  const st=document.createElement('style');st.textContent=`#news{position:absolute;inset:0;pointer-events:none;z-index:5;font-family:var(--font,system-ui)}
#news::after{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 60%,rgba(0,0,0,.28));}
#news .n-bug{position:absolute;right:64px;top:calc(env(safe-area-inset-top,0px) + 62px);display:flex;align-items:center;gap:8px;color:#fff;font-weight:700;font-size:13px;letter-spacing:.06em;text-shadow:0 1px 2px #000}
#news .n-bug em{font-style:normal;background:#c8202a;padding:2px 7px 2px 6px;border-radius:2px;font-size:11px;display:flex;align-items:center;gap:5px}
#news .n-bug em::before{content:'';width:7px;height:7px;border-radius:50%;background:#fff;animation:newsblink 1.2s steps(2) infinite}
#news .n-loc{position:absolute;right:64px;top:calc(env(safe-area-inset-top,0px) + 86px);text-align:right;color:#f2f4f5;font-size:12px;text-shadow:0 1px 2px #000;max-width:46vw;display:flex;flex-direction:column;gap:1px}
#news .n-loc i{font-style:normal;font-family:var(--font-m,monospace);color:#ffd24a}
#news-low{position:absolute;left:16px;bottom:calc(var(--news-b,150px) + 34px);display:flex;align-items:stretch;max-width:min(86vw,520px);opacity:0;transform:translateX(-14px);transition:opacity .35s,transform .35s,bottom .25s}
#news-low.on{opacity:1;transform:none}
#news-low b{background:#1d4f9a;color:#fff;font-size:12px;padding:0 10px;display:flex;align-items:center;letter-spacing:.08em}#news-low b.brk{background:#c8202a}
#news-low div{background:rgba(250,250,248,.95);color:#111;padding:6px 12px;display:flex;flex-direction:column;gap:1px;min-width:0}
#news-low strong{font-size:15px}#news-low span{font-size:12px;color:#3b4148;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#news-low span:empty{display:none}
#news .n-tk{position:absolute;left:0;right:0;bottom:calc(var(--news-b,150px) + 6px);height:24px;background:rgba(10,14,20,.88);border-top:2px solid #c8202a;display:flex;overflow:hidden;color:#eef1f3;font-size:12.5px;line-height:22px}
#news .n-tk b{flex:none;background:#c8202a;color:#fff;padding:0 10px;font-size:11.5px;letter-spacing:.08em;z-index:1}
#news .n-tk div{flex:1;overflow:hidden;white-space:nowrap}#news .n-tk span{display:inline-block;padding-left:100%;animation:newstk 30s linear infinite}
body.newsing #dir-cap{display:none}
@keyframes newstk{to{transform:translateX(-100%)}}@keyframes newsblink{50%{opacity:0}}
@media (max-width:600px){#news .n-bug{right:58px;top:calc(env(safe-area-inset-top,0px) + 54px);font-size:11.5px}#news .n-loc{right:58px;top:calc(env(safe-area-inset-top,0px) + 76px);font-size:10.5px}#news-low strong{font-size:13.5px}}
@media (prefers-reduced-motion:reduce){#news .n-tk span{animation:none;padding-left:8px}#news-low{transition:none;transform:none}#news .n-bug em::before{animation:none}}`;document.head.appendChild(st);
  const mk=()=>{const app=document.getElementById('app')||document.body;if(document.getElementById('news'))return;const d=document.createElement('div');d.id='news';d.hidden=true;d.setAttribute('aria-hidden','true');
    d.innerHTML=`<div class="n-bug">${NEWS_CH}<em>LIVE</em></div><div class="n-loc"></div><div id="news-low" aria-live="polite"></div><div class="n-tk"><b>속보</b><div><span></span></div></div>`;app.appendChild(d);};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mk);else mk();
})();
