/* ===================== PHONE: 휴대폰 화면 배치 =====================
   지도 버튼은 엄지가 닿는 오른쪽 아래, 하단 패널 바로 위. 무전 자막과 지도 버튼은 하단 패널 높이(--dock-h)를 따라 뜬다. */
const PH_Q='(max-width:760px),(pointer:coarse)';
const phOn=()=>typeof window!=='undefined'&&!!(window.matchMedia&&window.matchMedia(PH_Q).matches);
if(typeof document!=='undefined'&&!document.getElementById('ph-css')){const st=document.createElement('style');st.id='ph-css';
  st.textContent=`@media ${PH_Q}{
  .top .tl>.ib{flex:none}
  #actbar .btn.sm{min-width:44px}
  #mm-t{height:36px;padding:0 10px}
  .rvox{bottom:calc(var(--dock-h,108px) + 8px)!important;max-width:min(440px,calc(100vw - 76px))!important}
  .rvox p{font-size:11px;padding:3px 7px}
  .rvox p.old{display:none}
  .mapctl{top:auto!important;bottom:calc(var(--dock-h,120px) + 10px);transform:none}
}
@media (max-width:760px){
  .top{grid-template-columns:minmax(0,1fr) auto}
  .top .tl{min-width:0}
  #hud-clock{min-width:0;overflow:hidden;flex:0 1 auto}
  #hud-clock small{min-width:0;overflow:hidden;text-overflow:ellipsis}
}
@media (max-height:500px) and (orientation:landscape){
  .mapctl{bottom:max(10px,env(safe-area-inset-bottom,0px))}
  .actbar>span{min-width:0!important;flex:1 1 0!important}
  .actbar>.ab{flex:0 1 auto;min-width:0}
}`;
  document.head.appendChild(st);}
/* 하단 패널 높이를 CSS 변수로 */
function phDock(){if(typeof document==='undefined')return;const d=document.querySelector('.dock'),app=$('#app');if(!d||!app)return;
  const set=()=>{const h=Math.round(d.getBoundingClientRect().height);if(app._dh!==h){app._dh=h;app.style.setProperty('--dock-h',h+'px');}};set();
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(set).observe(d);else window.addEventListener('resize',set);}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',phDock);else phDock();}
