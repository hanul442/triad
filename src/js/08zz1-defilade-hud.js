/* ===================== V7-4: Defilade형 전술 HUD · 하단 단축바 · 클릭 토스트 (08zz1-defilade-hud) =====================
   1) 상단 중앙 Defilade형 컴팩트 전술 바(#def-top-hud): 아군 전력 바 | A·B·C 거점 다이아몬드 + 타이머 | 적 전력 바
   2) 하단 분대 전술 단축 바(#def-tac-bar): 연막[Y] · 수류탄[I] | 기립/웅크림/포복 | 밀집/산개 | 은신(Hold)
   3) 하단 클릭형 토스트 알림(#def-toasts): 클릭 시 해당 좌표로 카메라 즉시 이동
   4) 키보드 단축키(Y: 연막, I: 수류탄) 연동 */

(function(){
  if(typeof document==='undefined')return;

  function defInjectCss(){
    if(document.getElementById('def-hud-css'))return;
    const st=document.createElement('style');
    st.id='def-hud-css';
    st.textContent=`
      #def-tac-bar{order:0;pointer-events:auto;display:none;align-items:center;gap:6px;width:100%;max-width:760px;margin:0 0 6px;padding:5px 6px;border-radius:7px;background:rgba(9,13,18,.9);border:1px solid rgba(255,255,255,.14);color:#e8ecef;font:600 12px/1 var(--font-d),sans-serif;overflow-x:auto;white-space:nowrap;scrollbar-width:none}
      #def-tac-bar::-webkit-scrollbar{display:none}
      #def-tac-bar .grp{display:inline-flex;gap:2px;flex:none}
      #def-tac-bar button{display:inline-flex;align-items:center;gap:5px;min-height:32px;background:rgba(255,255,255,.05);color:#e8ecef;border:1px solid rgba(255,255,255,.14);border-radius:5px;padding:0 9px;font:inherit;cursor:pointer;flex:none}
      #def-tac-bar button:hover:not(:disabled){background:rgba(255,255,255,.1)}
      #def-tac-bar button small{color:#8e99a3;font:600 11px/1 var(--font-m,monospace)}
      #def-tac-bar button.on{background:#e8ecef;border-color:#e8ecef;color:#0d1218}
      #def-tac-bar button.on small{color:#3a444e}
      #def-tac-bar button.warn{background:#ffb04a;border-color:#ffb04a;color:#1a1206}
      #def-tac-bar button:disabled{opacity:.4;cursor:default}
      #def-tac-bar .hk{font:600 10px/1 var(--font-m,monospace);color:#8e99a3;border:1px solid rgba(255,255,255,.2);border-radius:3px;padding:2px 3px}
      #def-tac-bar .sep{width:1px;height:20px;background:rgba(255,255,255,.16);flex-shrink:0}
      #def-toasts{position:absolute;bottom:calc(var(--dock-h,200px) + 10px);left:50%;transform:translateX(-50%);z-index:4;display:flex;flex-direction:column;gap:4px;align-items:center;pointer-events:none;max-width:calc(100vw - 140px)}
      #def-toasts .d-toast{pointer-events:auto;cursor:pointer;padding:5px 12px;border-radius:6px;background:rgba(9,13,18,.9);border:1px solid rgba(255,255,255,.16);border-left:3px solid #59d5ff;color:#e8ecef;font:600 12px/1.35 var(--font-d),sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.35)}
      @media (hover:none),(pointer:coarse){#def-tac-bar .hk{display:none}#def-tac-bar button{min-height:40px}}
    `;
    document.head.appendChild(st);
  }

  function defEnsureDom(){
    defInjectCss();
    // 09k-hud: 위쪽 전술 바(#def-top-hud)는 시계·거점 표시와 겹쳐서 없앴다 → 거점 칩은 위 가운데 #hud-obj 하나로.
    // 단축 바는 하단 패널(.dock) 안 명령 줄 바로 위에, 알림은 하단 패널 위에 둔다(예전엔 화면에 고정돼 명령 줄·메뉴를 덮었다).
    const top=null;
    const dock=document.querySelector('.dock'),ab=document.getElementById('actbar'),app=document.getElementById('app')||document.body;
    let bar=document.getElementById('def-tac-bar');
    if(!bar){bar=document.createElement('div');bar.id='def-tac-bar';}
    if(dock&&ab&&bar.parentNode!==dock)dock.insertBefore(bar,ab);else if(!bar.parentNode)document.body.appendChild(bar);
    let tst=document.getElementById('def-toasts');
    if(!tst){tst=document.createElement('div');tst.id='def-toasts';app.appendChild(tst);}
    return {top,bar,tst};
  }

  function defFocus(x,z){
    if(typeof hudLook==='function'){hudLook(x,z);return;}
    if(typeof v3Focus==='function'){v3Focus(z-.5,x-.5);}
  }

  function defHudRender(){
    if(!G||!G.nats||!G.units)return;
    const {top,bar,tst}=defEnsureDom();
    // 시작 화면(뒤에서 도는 시연 판 G.boot)·설정 창이 떠 있으면 숨긴다: 예전엔 시작 메뉴 위에 이 바가 겹쳐 보였다
    const setup=typeof document!=='undefined'&&document.getElementById('setup');
    const off=G.boot||G.over||(setup&&!setup.hidden);
    if(off){bar.style.display='none';tst.innerHTML='';return;}
    const v=G.viewer??0;

    // 하단 분대 전술 단축 바
    const sel=(typeof UI==='object'&&UI.sel&&G.units.includes(UI.sel)&&UI.sel.nat===v)?UI.sel:null;
    if(!sel||UT[sel.type].fly){
      bar.style.display='none';
    }else{
      if(typeof defInitUnit==='function')defInitUnit(sel);
      bar.style.display='flex';
      const isInf=UT[sel.type].cls==='inf';
      const st=sel._stance||'stand', sp=sel._spread||'wide';
      const K=k=>`<kbd class="hk">${k}</kbd>`;
      const html=`
        <button id="db-smk" ${(sel._smk||0)<=0?'disabled':''} title="연막탄 던지기 (Y)">연막 <small>${sel._smk||0}</small>${K('Y')}</button>
        ${isInf?`<button id="db-grn" ${(sel._grn||0)<=0?'disabled':''} title="가까운 적(3칸 안)에 수류탄 (I)">수류탄 <small>${sel._grn||0}</small>${K('I')}</button>`:''}
        ${isInf?`
          <span class="sep"></span>
          <span class="grp" role="group" aria-label="자세">
          <button id="db-st0" class="${st==='stand'?'on':''}" aria-pressed="${st==='stand'}">서기</button>
          <button id="db-st1" class="${st==='crouch'?'on':''}" aria-pressed="${st==='crouch'}">앉기</button>
          <button id="db-st2" class="${st==='prone'?'on':''}" aria-pressed="${st==='prone'}">엎드리기</button>
          </span>
          <span class="sep"></span>
          <span class="grp" role="group" aria-label="간격">
          <button id="db-sp0" class="${sp==='tight'?'on':''}" aria-pressed="${sp==='tight'}">밀집</button>
          <button id="db-sp1" class="${sp==='wide'?'on':''}" aria-pressed="${sp==='wide'}">산개</button>
          </span>
        `:''}
        <span class="sep"></span>
        <button id="db-hold" class="${sel.hold?'on warn':''}" aria-pressed="${!!sel.hold}" title="숨어서 먼저 쏘지 않기">${sel.hold?'사격 중지 중':'사격 중지'}</button>
      `;
      if(bar._h===html&&bar._u===sel.id){/* 그대로면 다시 그리지 않는다: 누르는 도중 버튼이 바뀌지 않게 */}
      else{bar._h=html;bar._u=sel.id;bar.innerHTML=html;
      const bSmk=bar.querySelector('#db-smk');
      if(bSmk)bSmk.onclick=()=>{if(typeof defThrowSmoke==='function')defThrowSmoke(sel,sel.x,sel.z);defHudRender();};
      const bGrn=bar.querySelector('#db-grn');
      if(bGrn)bGrn.onclick=()=>{
        const e=G.units.find(o=>hostile(sel.nat,o.nat)&&o.hp>0&&Math.hypot(o.x-sel.x,o.z-sel.z)<=3&&(!G.fog||seen(o,sel.nat)));
        if(e&&typeof defThrowGrenade==='function')defThrowGrenade(sel,e.x,e.z);
        defHudRender();
      };
      [['#db-st0','stand'],['#db-st1','crouch'],['#db-st2','prone']].forEach(([q,val])=>{
        const b=bar.querySelector(q);
        if(b)b.onclick=()=>{sel._stanceLock=val;sel._stance=val;defHudRender();};
      });
      [['#db-sp0','tight'],['#db-sp1','wide']].forEach(([q,val])=>{
        const b=bar.querySelector(q);
        if(b)b.onclick=()=>{sel._spread=val;defHudRender();};
      });
      const bH=bar.querySelector('#db-hold');
      if(bH)bH.onclick=()=>{sel.hold=!sel.hold;defHudRender();};
      }
    }

    // 클릭형 토스트 알림 (최근 4.5초)
    const now=G.time||0;
    const live=(G.toasts||[]).filter(o=>now-o.t<4.5).slice(-3);
    const th=live.map(o=>`<div class="d-toast" data-x="${o.x}" data-z="${o.z}">${o.txt}</div>`).join('');
    if(tst._h===th)return;tst._h=th;tst.innerHTML=th;
    tst.querySelectorAll('.d-toast').forEach(el=>{
      el.onclick=()=>defFocus(+el.dataset.x,+el.dataset.z);
    });
  }

  // 단축키 Y(연막), I(수류탄) 바인딩
  document.addEventListener('keydown',ev=>{
    if(ev.target&&(ev.target.tagName==='INPUT'||ev.target.tagName==='TEXTAREA'))return;
    const sel=(typeof UI==='object'&&UI.sel&&G&&G.units&&G.units.includes(UI.sel)&&UI.sel.nat===(G.viewer??0))?UI.sel:null;
    if(!sel)return;
    if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
    const k=(ev.key||'').toLowerCase();
    // Z는 고수(09h-ctl), C는 낮은 시점(09-input)이 이미 쓴다: 예전엔 한 번 누르면 둘 다 일어났다 → Y·I
    if(k==='y'&&typeof defThrowSmoke==='function'){defThrowSmoke(sel,sel.x,sel.z);defHudRender();}
    else if(k==='i'&&typeof defThrowGrenade==='function'){
      const e=G.units.find(o=>hostile(sel.nat,o.nat)&&o.hp>0&&Math.hypot(o.x-sel.x,o.z-sel.z)<=3&&(!G.fog||seen(o,sel.nat)));
      if(e){defThrowGrenade(sel,e.x,e.z);defHudRender();}
    }
  });

  if(typeof renderActbar==='function'){
    const _ra=renderActbar;
    renderActbar=function(){const r=_ra.apply(this,arguments);try{defHudRender();}catch(e){}return r;};
  }
  setInterval(()=>{try{if(typeof G==='object'&&G&&!G.over)defHudRender();}catch(e){}},600);
})();
