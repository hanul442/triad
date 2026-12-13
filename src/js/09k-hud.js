/* ===================== 게임 안 화면 정리 1단계 (09k-hud) =====================
   "인터페이스가 좀 이상해". 화면을 직접 열어 보고 겹치고 잘리던 것을 정리한다.
   - 위 가운데: 거점 칩 줄 하나(#hud-obj). 예전엔 ■ 개수 판 밑에 A~L 칩·시계·전력 막대 바(#def-top-hud)가 또 떠서
     시계가 두 개, 거점 표시가 두 개였고 휴대폰에선 화면 밖으로 잘렸다. 칩 색 = 주인, 깜빡임 = 점령 중, 누르면 그 거점으로.
   - 3D 거점 이름표 하나에 주인(아군·적군·중립)과 [주공]/[조공] 딱지를 붙인다(07-view3d·08y7·07zz7). 이름표가 겹치면 덜 중요한 것을 숨기고(07z-read).
   - 분대 단축 바(연막·수류탄·자세·간격·사격 중지)는 하단 패널 안 명령 줄 위로(08zz1). 알림은 하단 패널 위로.
   - 작은 지도 글자 줄임(LD·PL1·PL2, 표적 번호만), 기지 상태 칩 줄임.
   - 휴대폰: 시계 줄 두 줄, 무전 자막이 지도 버튼을 덮지 않게. */
function hudLook(x,z){if(typeof UI==='object')UI.follow=null;if(typeof V3!=='undefined'&&V3.on&&typeof v3Focus==='function')v3Focus(z-.5,x-.5);}
function hudObjHtml(vn){if(!G||!G.objs)return '';
  const chips=G.objs.map((o,i)=>{const x=G.map[o.r]&&G.map[o.r][o.c];if(!x)return '';const cd=typeof objCode==='function'?objCode(o):'';const ch=cd?cd[0]+(cd.length>1&&/\d$/.test(cd)?cd.slice(-1):''):String.fromCharCode(65+i%26);
    const ow=x.owner;const mine=ow===vn,foe=ow!=null&&!mine;const st=ow!=null?`--oc:${mapCol(ow)}`:'';
    const who=mine?'아군':foe?(G.nats[ow]?G.nats[ow].full||G.nats[ow].name||'적':'적'):'중립';
    return `<button type="button" class="oc${mine?' me':foe?' foe':''}${x.cap?' cap':''}" style="${st}" data-ox="${o.c+.5}" data-oz="${o.r+.5}" title="${cd||ch} ${o.name||''} · ${who}${x.cap?' · 점령 중':''}" aria-label="거점 ${ch} ${who}">${ch}</button>`;}).join('');
  return `<span class="ocs">${chips}</span>`;}
if(typeof document!=='undefined'){
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#hud-obj .oc');if(!b)return;hudLook(+b.dataset.ox,+b.dataset.oz);});
  if(!document.getElementById('hud9k-css')){const st=document.createElement('style');st.id='hud9k-css';st.textContent=`
.top .plate{pointer-events:auto;clip-path:none;margin-top:0;padding:4px 5px;border:1px solid rgba(255,255,255,.14);border-radius:6px;letter-spacing:0;background:rgba(9,13,18,.84);min-height:40px;display:flex;align-items:center;max-width:100%;overflow:visible}
.plate .ocs{display:flex;flex-wrap:wrap;justify-content:center;gap:3px}
.plate .oc{width:22px;height:22px;padding:0;display:grid;place-items:center;font:700 11px/1 var(--font-m);color:#c7cfd6;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.22);border-radius:4px;cursor:pointer}
.plate .oc:hover{border-color:#e8ecef}
.plate .oc.me,.plate .oc.foe{background:var(--oc);border-color:var(--oc);color:#0b0f14}
.plate .oc.foe{box-shadow:inset 0 0 0 1.5px #0b0f14}
.plate .oc.cap{animation:ocCap 1s steps(2) infinite}
@keyframes ocCap{50%{background:transparent;color:#e8ecef}}
@media (prefers-reduced-motion:reduce){.plate .oc.cap{animation:none;outline:2px dashed #ffd27a;outline-offset:1px}}
.v3obj .pt{display:inline-block;font:700 9px/1 var(--font-d);padding:2px 4px;margin-right:5px;border-radius:2px;color:#0b0f14}
.v3obj .pt.m{background:#38d9ff}.v3obj .pt.s{background:#fbbf24}
.v3obj .own{font-style:normal;font-size:.92em;margin-left:6px;opacity:.95}
#base-hud{gap:3px!important;margin-top:4px!important}
#base-hud>span{font:600 10px/1.3 var(--font-m)!important}
@media (max-width:760px){
  .plate .oc{width:20px;height:20px;font-size:10px}
  .top .plate{min-height:0;padding:3px 4px}
  #hud-clock{align-items:center}
  #hud-clock small{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.2;font-size:9.5px}
  #def-toasts{max-width:calc(100vw - 120px)}
}
@media (max-width:760px),(pointer:coarse){
  .rvox{max-width:calc(100vw - 124px)!important}
}
@media (max-height:500px) and (orientation:landscape){
  #def-tac-bar{max-width:calc(100% - 64px);align-self:flex-start}
}`;document.head.appendChild(st);}}
