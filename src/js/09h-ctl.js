/* ===================== 조작 안내 =====================
   지도 버튼에 마우스를 올리면 이름과 단축키가 뜨고, ? 키로 조작 안내판을 연다(보기 전용이라 명령 키는 없다). */
const ctlFine=()=>typeof window!=='undefined'&&!!(window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches);
const CTL_ROWS={mouse:[['끌기','화면 이동'],['휠','확대·축소'],['오른쪽 끌기','시점 회전·기울기'],['부대 클릭','그 부대 따라가기'],['작은 지도 클릭','그 자리로 이동']],
  key:[['Space','일시정지·재개'],['1 · 2 · 3 · 4','배속 1× · 2× · 4× · 8×'],['B','작전 지도(양측 진지와 계획)'],['T','부대 표시 바꾸기'],['G','부호 범례'],['W A S D · Q E · R F','이동 · 회전 · 기울기'],['K · J','작은 지도 · 전선'],['V · C','기자 카메라 · 낮은 시점'],['그 밖','N 야간투시경 · P 화면 질감 · L 저사양 · M 소리'],['Esc','따라가기 해제 · 메뉴']],
  touch:[['한 손가락 끌기','화면 이동'],['두 손가락','확대·회전·기울기'],['부대 탭','그 부대 따라가기'],['작은 지도 탭','그 자리로 이동']]};
function ctlHelpHtml(){const tb=(n,k)=>`<h4>${n}</h4><table>${CTL_ROWS[k].map(([a,b])=>`<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</table>`;
  return `<div class="kh-h"><b>조작 안내</b><button class="ib" data-act="keys" id="kh-x" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="kh-b">${ctlFine()?tb('마우스','mouse')+tb('키보드','key'):''}${tb('손가락','touch')}</div>`;}
function ctlHelp(on){const el=$('#keyhelp');if(!el)return;const o=on==null?el.hidden:on;if(o)el.innerHTML=ctlHelpHtml();el.hidden=!o;const b=$('#b-keys');if(b)b.setAttribute('aria-pressed',String(o));if(o){const x=$('#kh-x');if(x)x.focus();}}
/* 지도 버튼 설명 + [?] 버튼 */
const CTL_TT={'b-rot':'시점 회전 (Q/E · 오른쪽 끌기)','z-in':'확대 (휠)','z-out':'축소 (휠)','b-home':'전체 보기','b-grid':'격자 표시','b-fs':'전체화면'};
function ctlTitles(){const m=$('#mapctl');if(!m)return;
  if(!$('#b-keys')){const b=document.createElement('button');b.className='ib x';b.id='b-keys';b.dataset.act='keys';b.setAttribute('aria-label','조작 안내 (?)');b.setAttribute('aria-pressed','false');b.setAttribute('aria-keyshortcuts','?');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9a3 3 0 1 1 4 2.8c-.7.3-1 .9-1 1.6V15"/><circle cx="12" cy="18.5" r=".6"/></svg>';
    const more=$('#b-more');if(more)m.insertBefore(b,more);else m.appendChild(b);}
  for(const b of m.querySelectorAll('button')){const t=CTL_TT[b.id]||b.getAttribute('aria-label');if(t&&!b.title)b.title=t;}
  const a=$('#app');if(a&&!$('#keyhelp')){const d=document.createElement('div');d.id='keyhelp';d.className='keyhelp';d.setAttribute('role','dialog');d.setAttribute('aria-label','조작 안내');d.hidden=true;a.appendChild(d);}}
if(typeof document!=='undefined'){
  if(!document.getElementById('ctl-css')){const st=document.createElement('style');st.id='ctl-css';
    st.textContent=`.keyhelp{position:absolute;z-index:28;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,calc(100vw - 32px));max-height:min(80vh,calc(100vh - 32px));display:flex;flex-direction:column;background:rgba(13,18,24,.97);border:1px solid rgba(255,255,255,.18);border-radius:10px;color:#e8ecef;box-shadow:0 10px 32px rgba(0,0,0,.5)}
.keyhelp[hidden]{display:none}
.keyhelp .kh-h{display:flex;align-items:center;justify-content:space-between;padding:8px 8px 8px 16px;border-bottom:1px solid rgba(255,255,255,.1)}
.keyhelp .kh-h b{font-size:15px}
.keyhelp .kh-b{overflow:auto;padding:4px 16px 14px;overscroll-behavior:contain}
.keyhelp h4{margin:12px 0 4px;font-size:12px;font-weight:600;color:#ffd27a}
.keyhelp table{width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.45;border:0;table-layout:fixed}
.keyhelp th{width:38%;padding:4px 10px 4px 0;text-align:left;white-space:normal;border:0;background:none;font:600 12px/1.45 var(--font-m,monospace);color:#cfd6dc;vertical-align:top}
.keyhelp td{padding:4px 0;color:#e8ecef;text-align:left;white-space:normal;border:0;border-top:1px solid rgba(255,255,255,.06);background:none;font:inherit}
.keyhelp tr:first-child td{border-top:0}
.keyhelp th{border-top:1px solid rgba(255,255,255,.06)}.keyhelp tr:first-child th{border-top:0}
.keyhelp p{margin:12px 0 0;font-size:12px;color:#aab4bd;line-height:1.5}
@media (max-width:760px){.toast{white-space:normal;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.4;text-align:center;width:max-content}
  .toast[hidden]{display:none}
  .keyhelp th{width:42%}}`;
    document.head.appendChild(st);}
  const init=()=>ctlTitles();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  document.addEventListener('click',e=>{const b=e.target.closest('[data-act="keys"]');if(!b)return;ctlHelp(b.id==='kh-x'?false:null);});
  window.addEventListener('keydown',e=>{if(e.target&&e.target.closest&&e.target.closest('input,select,textarea'))return;const kh=$('#keyhelp');
    if(kh&&!kh.hidden&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();ctlHelp(false);return;}
    if(e.key==='?'||e.key==='F1'){if(!G||!$('#setup')||!$('#setup').hidden)return;e.preventDefault();e.stopImmediatePropagation();ctlHelp(null);}},true);}
