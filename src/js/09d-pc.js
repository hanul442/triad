/* ===================== PC: 화면 가장자리 스크롤 ===================== */
/* 화면 가장자리 스크롤 (마우스만) */
const EDGE={x:-1,y:-1,in:false,raf:0,t:0};
function pcEdgeOk(){return typeof V3!=='undefined'&&V3.on&&V3.cs&&G&&!G.boot&&!UI.sheet&&!(typeof PR!=='undefined'&&PR.on)&&$('#setup')&&$('#setup').hidden&&(typeof document.hasFocus!=='function'||document.hasFocus());}
function pcEdgeTick(now){EDGE.raf=0;if(!EDGE.in)return;const dt=Math.min(50,now-(EDGE.t||now));EDGE.t=now;const W=innerWidth,H=innerHeight,M=8;
  let dx=0,dy=0;if(EDGE.x<=M)dx=1;else if(EDGE.x>=W-1-M)dx=-1;if(EDGE.y<=M)dy=1;else if(EDGE.y>=H-1-M)dy=-1;
  if(!dx&&!dy){EDGE.t=0;return;}
  if(pcEdgeOk()){const sp=.9*dt;v3Pan(dx*sp,dy*sp);}
  EDGE.raf=requestAnimationFrame(pcEdgeTick);}
if(typeof document!=='undefined'){
  document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;EDGE.x=e.clientX;EDGE.y=e.clientY;EDGE.in=true;if(!EDGE.raf){EDGE.t=0;EDGE.raf=requestAnimationFrame(pcEdgeTick);}},{passive:true});
  document.addEventListener('mouseout',e=>{if(!e.relatedTarget)EDGE.in=false;});
  window.addEventListener('blur',()=>{EDGE.in=false;});}
