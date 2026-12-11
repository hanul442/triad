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
      #def-top-hud{position:fixed;top:46px;left:50%;transform:translateX(-50%);z-index:26;display:flex;align-items:center;gap:8px;padding:4px 10px;border-radius:999px;background:rgba(10,15,24,.82);border:1px solid rgba(148,163,184,.28);backdrop-filter:blur(6px);font:600 11px/1.2 system-ui,sans-serif;color:#e2e8f0;pointer-events:auto;box-shadow:0 4px 16px rgba(0,0,0,.35)}
      #def-top-hud .d-bar{width:68px;height:7px;background:rgba(255,255,255,.12);border-radius:4px;overflow:hidden}
      #def-top-hud .d-fill-b{height:100%;background:linear-gradient(90deg,#2563eb,#38bdf8);transition:width .3s}
      #def-top-hud .d-fill-r{height:100%;background:linear-gradient(90deg,#f97316,#ef4444);transition:width .3s}
      #def-top-hud .d-objs{display:flex;gap:4px;align-items:center}
      #def-top-hud .d-obj{width:19px;height:19px;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;cursor:pointer;border:1px solid rgba(255,255,255,.35);background:#334155;color:#fff}
      #def-top-hud .d-obj.ally{background:#1d4ed8;border-color:#60a5fa}
      #def-top-hud .d-obj.enemy{background:#b91c1c;border-color:#fca5a5}
      #def-top-hud .d-tm{font-variant-numeric:tabular-nums;color:#cbd5e1;min-width:34px;text-align:center}
      #def-tac-bar{position:fixed;bottom:62px;left:50%;transform:translateX(-50%);z-index:27;display:none;align-items:center;gap:5px;padding:5px 8px;border-radius:10px;background:rgba(12,18,28,.9);border:1px solid rgba(148,163,184,.3);backdrop-filter:blur(6px);font:600 11px/1 system-ui,sans-serif;color:#e2e8f0;max-width:96vw;overflow-x:auto;white-space:nowrap}
      #def-tac-bar button{background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:5px 8px;font:600 11px/1 system-ui,sans-serif;cursor:pointer;flex-shrink:0}
      #def-tac-bar button.on{background:#0284c7;border-color:#38bdf8;color:#fff}
      #def-tac-bar button:disabled{opacity:.4;cursor:default}
      #def-tac-bar .sep{width:1px;height:16px;background:rgba(148,163,184,.28);flex-shrink:0}
      #def-toasts{position:fixed;bottom:112px;left:50%;transform:translateX(-50%);z-index:28;display:flex;flex-direction:column;gap:4px;align-items:center;pointer-events:none}
      #def-toasts .d-toast{pointer-events:auto;cursor:pointer;padding:4px 12px;border-radius:999px;background:rgba(15,23,42,.88);border:1px solid rgba(56,189,248,.45);color:#f8fafc;font:600 11px/1.3 system-ui,sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.35)}
      @media(max-width:760px){#def-top-hud{top:42px;gap:5px;padding:3px 7px;font-size:10px}#def-top-hud .d-bar{width:42px}#def-tac-bar{bottom:54px}}
    `;
    document.head.appendChild(st);
  }

  function defEnsureDom(){
    defInjectCss();
    let top=document.getElementById('def-top-hud');
    if(!top){top=document.createElement('div');top.id='def-top-hud';document.body.appendChild(top);}
    let bar=document.getElementById('def-tac-bar');
    if(!bar){bar=document.createElement('div');bar.id='def-tac-bar';document.body.appendChild(bar);}
    let tst=document.getElementById('def-toasts');
    if(!tst){tst=document.createElement('div');tst.id='def-toasts';document.body.appendChild(tst);}
    return {top,bar,tst};
  }

  function defFocus(x,z){
    if(typeof v3PanTo==='function'){v3PanTo(x,z);return;}
    if(typeof V3==='object'&&V3.tgt){V3.tgt.x=x;V3.tgt.z=z;}
  }

  function defHudRender(){
    if(!G||!G.nats||!G.units)return;
    const {top,bar,tst}=defEnsureDom();
    // 시작 화면(뒤에서 도는 시연 판 G.boot)·설정 창이 떠 있으면 숨긴다: 예전엔 시작 메뉴 위에 이 바가 겹쳐 보였다
    const setup=typeof document!=='undefined'&&document.getElementById('setup');
    const off=G.boot||G.over||(setup&&!setup.hidden);
    top.style.display=off?'none':'';
    if(off){bar.style.display='none';tst.innerHTML='';return;}
    const v=G.viewer??0;
    // 안개 속이면 적 전력을 모른다(예전엔 적 체력 합계를 그대로 보여 줬다). 관전·안개 없음일 때만 보인다
    const foeKnown=typeof frViewer!=='function'||frViewer()==null;
    const allyP=G.units.filter(u=>u.nat===v&&u.hp>0).reduce((a,u)=>a+u.hp,0);
    const foeP=G.units.filter(u=>u.nat!==v&&hostile(v,u.nat)&&u.hp>0).reduce((a,u)=>a+u.hp,0);
    const sumP=Math.max(1,allyP+foeP);
    const aPct=foeKnown?Math.round(allyP/sumP*100):100, fPct=foeKnown?100-aPct:0;
    const sec=Math.floor(G.time||0), mm=String(Math.floor(sec/60)).padStart(2,'0'), ss=String(sec%60).padStart(2,'0');
    const objs=(G.objs||[]).map((o,i)=>{
      const ow=G.map[o.r]&&G.map[o.r][o.c]?G.map[o.r][o.c].owner:null;
      const cls=ow===v?'ally':(ow!=null?'enemy':'');
      const ch=String.fromCharCode(65+i);
      return `<span class="d-obj ${cls}" data-x="${o.c+.5}" data-z="${o.r+.5}" title="${o.name||ch}">${ch}</span>`;
    }).join('');
    top.innerHTML=`
      <span style="color:#60a5fa">${Math.round(allyP)}</span>
      <div class="d-bar"><div class="d-fill-b" style="width:${aPct}%"></div></div>
      <div class="d-objs">${objs}</div>
      <span class="d-tm">${mm}:${ss}</span>
      <div class="d-bar"><div class="d-fill-r" style="width:${fPct}%"></div></div>
      <span style="color:#fca5a5">${foeKnown?Math.round(foeP):'?'}</span>
    `;
    top.querySelectorAll('.d-obj').forEach(el=>{
      el.onclick=()=>defFocus(+el.dataset.x,+el.dataset.z);
    });

    // 하단 분대 전술 단축 바
    const sel=(typeof UI==='object'&&UI.sel&&G.units.includes(UI.sel)&&UI.sel.nat===v)?UI.sel:null;
    if(!sel||UT[sel.type].fly){
      bar.style.display='none';
    }else{
      if(typeof defInitUnit==='function')defInitUnit(sel);
      bar.style.display='flex';
      const isInf=UT[sel.type].cls==='inf';
      const st=sel._stance||'stand', sp=sel._spread||'wide';
      bar.innerHTML=`
        <button id="db-smk" ${(sel._smk||0)<=0?'disabled':''}>연막 [Y] (${sel._smk||0})</button>
        ${isInf?`<button id="db-grn" ${(sel._grn||0)<=0?'disabled':''}>수류탄 [I] (${sel._grn||0})</button>`:''}
        ${isInf?`
          <span class="sep"></span>
          <button id="db-st0" class="${st==='stand'?'on':''}">기립</button>
          <button id="db-st1" class="${st==='crouch'?'on':''}">웅크림</button>
          <button id="db-st2" class="${st==='prone'?'on':''}">포복</button>
          <span class="sep"></span>
          <button id="db-sp0" class="${sp==='tight'?'on':''}">밀집</button>
          <button id="db-sp1" class="${sp==='wide'?'on':''}">산개</button>
        `:''}
        <span class="sep"></span>
        <button id="db-hold" class="${sel.hold?'on':''}">${sel.hold?'사격금지 ON':'은신/사격중지'}</button>
      `;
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

    // 클릭형 토스트 알림 (최근 4.5초)
    const now=G.time||0;
    const live=(G.toasts||[]).filter(o=>now-o.t<4.5).slice(-3);
    tst.innerHTML=live.map(o=>`<div class="d-toast" data-x="${o.x}" data-z="${o.z}">${o.txt}</div>`).join('');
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
