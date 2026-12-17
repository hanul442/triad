/* ===================== 게임 화면 정리 2단계 (09k2-hud2) =====================
   1단계(09k-hud) 뒤 남은 어지러움을 정리한다.
   - 하단 부대 정보: 한 덩어리 글(가용·사기·탄약·위치·상태·소속·성격·사용법)을 두 줄로 나눈다.
     윗줄 = 지금 상태(가용·사기·탄약·위치·상태), 아랫줄(흐리게) = 소속·호출부호·성격·사용법.
   - 기지 칩: '포병 0/1거점'처럼 뜻이 흐린 잠긴 칩 셋 대신, 다음에 열릴 시설 하나만 '다음 포병 · 거점 1곳 더'로 보인다.
     열린 시설(✓·%·이동·파괴)은 그대로. 잠긴 칩에 마우스를 올리면 무엇을 해야 열리는지 나온다.
   - 첫 판 안내(coach): 휴대폰에서 오른쪽 지도 버튼(＋/－/집)을 가리지 않게 왼쪽으로 붙이고 좁힌다.
   - 버튼 줄이 화면보다 길면(휴대폰 관전 줄·부대 칩 줄) 오른쪽 끝을 흐리게 해 옆으로 밀 수 있다는 걸 보인다.
   - 휴대폰 가로: 왼쪽 작은 지도 아래 기지 칩·영역 막대를 숨기고(위 줄과 작은 지도에 같은 정보가 있음),
     하단 패널을 작은 지도 오른쪽으로 비켜 겹치지 않게 한다. 세로 휴대폰은 작전 목표 줄을 한 줄로 줄인다. */
const HUD2={org:/(대대|중대|소대|분대|백호|독수리|호출부호|^성격|^숙련|^\(|\d-\d\))/,tip:/(탭: 이동|적 탭|직접 명령하면|탭하세요$)/};
/* 부대 정보 글을 상태/부가 정보 두 줄로 */
function hud2Split(html){const parts=String(html).split(' · ');const main=[],sub=[];
  for(const p of parts){const t=p.replace(/<[^>]+>/g,'').trim();if(!t)continue;(HUD2.org.test(t)||HUD2.tip.test(t)?sub:main).push(p);}
  return {main,sub};}
function hud2Actbar(){if(typeof document==='undefined'||!G||G.over)return;const el=document.getElementById('actbar');if(!el)return;
  const s=UI.sel&&G.units.includes(UI.sel)?UI.sel:null;if(!s||UI.phase==='buy'||UI.phase==='sup')return;
  const sp=el.querySelector(':scope>span');if(!sp||sp.querySelector('.u2m'))return;
  const {main,sub}=hud2Split(sp.innerHTML);if(!sub.length||!main.length)return;
  sp.classList.add('u2');sp.innerHTML=`<em class="u2m">${main.join(' · ')}</em><small class="u2s">${sub.join(' · ')}</small>`;}
{const _ra=typeof renderActbar==='function'?renderActbar:null;if(_ra)renderActbar=function(){const r=_ra.apply(this,arguments);try{hud2Actbar();hud2Ovf();}catch(e){}return r;};}
/* 기지 칩: 잠긴 것 중 다음 하나만, 뜻이 보이게 */
function hud2Base(){if(typeof document==='undefined')return;const el=document.getElementById('base-hud');if(!el)return;
  const locked=[];for(const sp of el.children){const m=/^(\S+) (\d+)\/(\d+)거점$/.exec(sp.textContent.trim());if(m)locked.push([sp,m[1],+m[2],+m[3]]);}
  if(!locked.length)return;locked.sort((a,b)=>a[3]-b[3]);
  locked.forEach(([sp,nm,have,need],i)=>{const more=Math.max(1,need-have);
    sp.title=`거점을 ${more}곳 더 점령하면 ${nm} 시설이 열립니다 (지금 ${have}곳 · 필요 ${need}곳)`;
    if(i===0){sp.textContent=`다음 ${nm} · 거점 ${more}곳 더`;sp.classList.add('bh-next');}else sp.hidden=true;});}
{const _bh=typeof baseHudUpd==='function'?baseHudUpd:null;if(_bh)baseHudUpd=function(){const r=_bh.apply(this,arguments);try{hud2Base();}catch(e){}return r;};}
/* 옆으로 넘치는 버튼 줄: 오른쪽 끝 흐림 */
function hud2Ovf(){if(typeof document==='undefined')return;
  for(const b of document.querySelectorAll('#actbar .ab,#roster,#def-tac-bar')){const o=b.scrollWidth>b.clientWidth+4&&b.scrollLeft+b.clientWidth<b.scrollWidth-4;b.classList.toggle('h2-ovf',o);
    if(!b._h2){b._h2=1;b.addEventListener('scroll',()=>{const e=b.scrollLeft+b.clientWidth>=b.scrollWidth-4;b.classList.toggle('h2-ovf',!e&&b.scrollWidth>b.clientWidth+4);},{passive:true});}}}
if(typeof regHook==='function')regHook('rtTick',986,'hud2-ovf',()=>{if(!G||typeof document==='undefined')return;const s=Math.floor((G.time||0)*2);if(G._h2T===s)return;G._h2T=s;try{hud2Ovf();}catch(e){}});
if(typeof document!=='undefined'&&!document.getElementById('hud2-css')){const st=document.createElement('style');st.id='hud2-css';st.textContent=`
.actbar>span.u2{display:flex!important;flex-direction:column;gap:2px;-webkit-line-clamp:unset!important}
.actbar>span.u2 .u2m{font-style:normal;color:#d6dde3;line-height:1.35}
.actbar>span.u2 .u2s{font-size:10.5px;color:#7f8b96;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#base-hud>span.bh-next{border-style:dashed!important}
.h2-ovf{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 36px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 36px),transparent)}
@media (max-width:760px){
  .actbar>span.u2 .u2m{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .coach{left:max(10px,env(safe-area-inset-left,0px))!important;transform:none!important;width:calc(100vw - 124px)!important;padding:10px 12px!important}
  .coach b{font-size:13px!important}.coach p{font-size:12px!important;margin:4px 0 8px!important}
  .obj{display:block!important;font-size:11.5px!important;line-height:1.4;padding:5px 9px!important}
  .obj b{margin-right:6px}
}
@media (max-height:500px) and (orientation:landscape){
  #base-hud,#fr-bar,.fr-bar{display:none!important}
  .dock{padding-left:calc(max(10px,env(safe-area-inset-left,0px)) + 122px)}
  .rvox{left:calc(max(10px,env(safe-area-inset-left,0px)) + 126px)!important;max-width:calc(100vw - 260px)!important}
  .coach{left:calc(max(10px,env(safe-area-inset-left,0px)) + 126px)!important;width:min(420px,calc(100vw - 260px))!important}
  .actbar>span.u2 .u2s{display:none}
  #def-tac-bar{max-width:calc(100vw - 122px - 84px)!important}
}`;document.head.appendChild(st);}
