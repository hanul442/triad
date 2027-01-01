/* ===================== 화면: 폭발에 날아가는 병사, 관전 HUD의 인력 (06zz5-war) ===================== */
const WRV2={air:.55,h:.11};
{const _a=v3MenAnim;v3MenAnim=function(o,uu,dt,now,fa){const S=o.userData.sold,M=uu._men;
  for(const s of S)if(s.bw){s.m.rotation.x=s.m.rotation.z=0;s.bw=0;}
  _a.apply(this,arguments);if(!M)return;const t=G.time||0;
  for(let i=0;i<S.length;i++){const m=M[i],s=S[i];if(!m||!m._blw||!s.m.visible)continue;const k=(t-m._blw.t)/WRV2.air;if(k>=1||k<0){m._blw=null;continue;}
    const f=m._blw.f;s.m.position.y+=4*k*(1-k)*WRV2.h*(.35+f);s.m.rotation.z=Math.sin(k*Math.PI)*(.7+f)*(m.i%2?1:-1);s.m.rotation.x=Math.sin(k*Math.PI)*.6*f;s.bw=1;}};}
if(typeof specHUD==='function'){const _h=specHUD;specHUD=function(){const r=_h.apply(this,arguments);const el=typeof document!=='undefined'&&$('#hud-res');if(el&&G)embHud(el);
  if(el&&G&&G.order.some(n=>mpOn(n))&&!el.querySelector('#sp-mp')){el.insertAdjacentHTML('beforeend',`<span class="rv" id="sp-mp" title="인력: 증원 분대의 머릿수만큼 줄고, 거점을 먹으면 늘어납니다"><b>${G.order.map(n=>`<span style="color:${mapCol(n)}">${Math.round(mpOf(n))}</span>`).join(' ')}</b><small class="lbl">인력</small></span>`);}return r;};}
