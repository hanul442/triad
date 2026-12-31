/* 설명서: 물리 기지(06ze-base) */
regWrap('manualHtml',8870,'base-man',function(next){let h=next.apply(this,arguments);try{h+=manSec('base','물리 기지 · 지휘소 · 보급소 · 포병 진지 · 헬기 기지',manL([
  '출발 지역에는 탄약 보급소(ASP)만 먼저 서 있고, 거점을 1·2·3곳 점령할 때마다 그 거점 곁의 평평한 빈 땅(마당·공터·광장·공원)에 포병 진지·지휘소·헬기장이 차례로 해금됩니다. 자리는 시설 터 전체가 건물·물·잔해와 겹치지 않고, 적 쪽에서 건물·언덕·숲에 가려 보이지 않는 곳을 스스로 고르며(지휘소는 건물 그늘, 헬기장은 둘레에 높은 건물이 없는 곳), 터 안 나무와 주차 차는 치웁니다. 거점 곁에 마땅한 땅이 없으면(성곽·산악·부두처럼 빽빽하거나 가파른 지도) 범위를 넓히고, 그래도 없으면 우리 출발 지역(후방)에 짓습니다.',
  '지휘소·구호소·탄약 집적소·벙커·차량 진지는 건물 벽에 붙여 놓을 수 없습니다(터 네 귀퉁이가 빈 땅이어야 함). AI는 이런 시설을 계획한 자리 둘레에서 적에게 가장 덜 보이는 곳으로 옮겨 짓습니다.',
  `<b>지휘소(TOC)</b>: 화력 지원을 협조합니다. 잃으면 화력 지원 재정비가 ${BASE.supCd.none}배 길어지고 AI의 결심이 느려집니다. 야전 지휘소나 지휘 차량(렉스턴·타스만)이 있으면 그쪽이 지휘를 이어받아 ${BASE.supCd.alt}배로 덜합니다(연막·조명탄은 그대로).`,
  `<b>탄약 보급소(ASP)</b>: 보급소 곁에 있습니다. 잃으면 출발 지역 탄약 보충, 보급 트럭 재적재, 보급소 정비가 멈추고 쌓인 탄약이 몇 초에 걸쳐 연쇄로 터집니다(반경 약 ${Math.round(BASE.aspBoom[0]*12)}m). 앞쪽 탄약 집적소와 이미 실린 트럭 탄약은 그대로 씁니다.`,
  `<b>포병 화력진지</b>: 곡사포 두 문. '포병 사격'이 지도 밖이 아니라 이 진지에서 날아가고, 멀수록 오래 날아갑니다. ${Math.round(BASE.scootT)}초 안에 ${BASE.scootN}번 쏘면 대포병 사격을 피해 ${BASE.scootMove}초 동안 자리를 옮기며 그동안은 부를 수 없습니다.`,
  '<b>헬기 전진기지(FARP)</b>: 헬기 투입과 공격헬기가 여기서 뜹니다. 잃으면 헬기를 부를 수 없고 연료가 불탑니다.',
  `<b>전투기</b>는 지도 밖 비행장에서 옵니다. 세력당 ${BASE.jets}대이고, 한 번 출격하면 재무장·급유에 ${BASE.jetTurn}초 걸립니다.`,
  `<b>재건</b>: 부서진 시설은 지휘소 ${BASE.down.toc}초·보급소 ${BASE.down.asp}초·포병 진지 ${BASE.down.fbat}초·헬기 기지 ${BASE.down.farp}초 뒤 출발 지역의 다른 자리에 다시 짓기 시작합니다. 우리 공병이 곁에 있으면 두 배 빠릅니다.`,
  `<b>습격</b>: 적 보병·차량이 시설에 붙고 ${BASE.guardR}칸 안에 지키는 우리 부대가 없으면 폭약으로 부숩니다(공병이 가장 빠름). 포격·폭격에도 부서집니다.`,
  '화력 지원 버튼에 시설 상태(파괴됨·다시 세우는 중·진지 변환 중·전투기 재무장)가 나옵니다.']));}catch(e){}return h;});

/* ---------- 우리 진지 3D 라벨 + 미니맵 진지·공격개시선(LD)·통제선(PL) 표시 ---------- */
const BASE_GL={toc:'지',asp:'탄',fbat:'포',farp:'헬'};
const BASE_NM={toc:'지휘소',asp:'탄약보급소',fbat:'포병진지',farp:'헬기장'};

regHook('occLabels',8870,'own-base',function(want){
  if(typeof BASE==='undefined'||BASE.off||!G||!G.base||typeof V3==='undefined'||V3.press)return;
  const n=G.viewer;if(n==null||!G.base[n])return;
  for(const k of BASE.kinds){
    const f=typeof baseF==='function'?baseF(n,k):null;
    if(!f)continue;
    const pct=f.prog<1?` (${Math.round(f.prog*100)}%)`:'';
    const top=(typeof v3TopAt==='function'?v3TopAt(f.x,f.z):0)+0.55;
    want.set('ownbase_'+k,{html:`<span>아군 ${BASE_NM[k]||k}${pct}</span>`,cls:'v3c v3aw',col:'#6be6ff',p:[f.x,top,f.z]});
  }
});

regHook('mmOverlay',8870,'own-base-ld',function(g){
  if(specAll())return;   // 모든 세력을 볼 때는 한 세력의 시설·통제선만 그리지 않는다
  if(!G||typeof mmTo!=='function')return;
  const n=G.viewer;if(n==null)return;
  g.save();
  // 1) 공격개시선(LD) & 통제선(PL1, PL2)
  const horiz=(n===0||n===1);
  const ldPos=n===0?N*0.2:n===1?N*0.8:n===2?N*0.2:N*0.8;
  const pl1Pos=n===0?N*0.45:n===1?N*0.55:n===2?N*0.45:N*0.55;
  const pl2Pos=n===0?N*0.7:n===1?N*0.3:n===2?N*0.7:N*0.3;
  const drawLine=(pos,col,dash,label)=>{
    const [x0,y0]=horiz?mmTo(pos,0.4):mmTo(0.4,pos);
    const [x1,y1]=horiz?mmTo(pos,N-0.4):mmTo(N-0.4,pos);
    g.strokeStyle=col;g.lineWidth=1.15;g.setLineDash(dash);
    g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
    g.setLineDash([]);
    g.font='bold 7.5px monospace';g.textAlign='left';g.textBaseline='top';
    g.lineWidth=2.2;g.strokeStyle='rgba(6,9,12,.92)';
    const lx=Math.min(x0,x1)+3,ly=Math.min(y0,y1)+3;
    g.strokeText(label,lx,ly);g.fillStyle=col;g.fillText(label,lx,ly);
  };
  drawLine(ldPos,'rgba(110,231,255,.78)',[4,3],'LD');
  drawLine(pl1Pos,'rgba(255,214,122,.58)',[3,4],'PL1');
  drawLine(pl2Pos,'rgba(255,155,122,.52)',[2,4],'PL2');

  // 2) 우리 기지(지휘소·보급소·포병진지·헬기장)
  if(G.base&&G.base[n]){
    g.font='bold 8.5px sans-serif';g.textAlign='center';g.textBaseline='middle';
    for(const k of BASE.kinds){
      const f=typeof baseF==='function'?baseF(n,k):null;
      if(!f)continue;
      const [x,y]=mmTo(f.x,f.z);
      const ready=f.prog>=1;
      g.fillStyle=ready?'rgba(12,48,68,.92)':'rgba(40,44,48,.85)';
      g.fillRect(x-6,y-6,12,12);
      g.strokeStyle=ready?'#5eead4':'#fcd34d';
      g.lineWidth=1.6;
      if(!ready)g.setLineDash([2,2]);
      g.strokeRect(x-6,y-6,12,12);
      g.setLineDash([]);
      g.fillStyle=ready?'#e0faff':'#fde68a';
      g.fillText(BASE_GL[k]||'기',x,y+0.5);
    }
  }
  g.restore();
});

/* ---------- 3D 거점 라벨 + 미니맵 포격 낙하 경보 + 미니맵 범례 ---------- */
regHook('occLabels',8872,'own-obj-labels',function(want){
  if(!G||!G.objs||typeof V3==='undefined'||V3.press)return;
  const vn=G.viewer;
  G.objs.forEach((o,i)=>{
    const cell=G.map[o.r]&&G.map[o.r][o.c];if(!cell)return;
    const cd=typeof objCode==='function'?objCode(o):String.fromCharCode(65+i);
    const short=cd?cd[0]:String.fromCharCode(65+i);
    const spec=typeof specOn==='function'&&specOn();   // 관전 중엔 아군/적군이 뜻이 없다 → 세력 이름
    const own=cell.owner==null?'중립':spec?(NATS[cell.owner]?NATS[cell.owner].name:'점령'):cell.owner===vn?'아군':'적군';
    const col=cell.owner==null?'#e5e1d2':spec?mapCol(cell.owner):cell.owner===vn?'#6ee7b7':'#fda4af';
    // 09k-hud: 예전엔 'OBJ ALPHA · 이름' 이름표 바로 밑에 '거점 A · 중립' 이름표를 하나 더 띄워 두 글자가 겹쳤다 → 한 이름표에 주인 표시를 붙인다
    const ow=want.get('o'+cell.obj);
    if(ow&&!/class="own"/.test(ow.html))ow.html+=`<em class="own" style="color:${col}">${own}</em>`;
    else if(!ow){const top=(typeof v3Top==='function'?v3Top(o.r,o.c):0)+0.7;want.set('obj_lbl_'+i,{html:`<span>거점 ${short} · ${own}</span>`,cls:'v3c v3aw',col,p:[o.c+.5,top,o.r+.5]});}
  });
});

regHook('mmOverlay',8875,'shell-danger',function(g){
  if(!G||!G.shells||!G.shells.length||typeof mmTo!=='function')return;
  const t=G.time||0;
  g.save();
  for(const s of G.shells){
    if(s.t0>t+0.5)continue;
    const [x,y]=mmTo(s.x1,s.z1);
    g.strokeStyle='rgba(255,95,75,.85)';g.lineWidth=1.2;g.setLineDash([2,2]);
    g.beginPath();g.arc(x,y,5,0,6.283);g.stroke();
  }
  g.setLineDash([]);g.restore();
  // 미니맵 하단 1줄 범례 자동 부착(최초 1회)
  if(typeof document!=='undefined'&&typeof MM==='object'&&MM.el&&!document.getElementById('mm-leg')){
    const d=document.createElement('div');
    d.id='mm-leg';
    d.style.cssText='font:600 9px/1.3 var(--font-m,monospace);color:#cbd5e1;background:rgba(9,13,18,.84);border:1px solid rgba(255,255,255,.12);border-radius:5px;padding:3px 6px;max-width:176px;pointer-events:none;white-space:normal';
    d.textContent='지·탄·포·헬 아군기지 | ◇거점 | ▲표적 | ⋯LD/PL';
    MM.el.appendChild(d);
  }
});

/* ---------- 아군 기지 해금·가동 1줄 상태 바 (#base-hud) ---------- */
function baseHudUpd(){
  if(typeof document==='undefined'||!G||!G.base||G.viewer==null)return;
  const B=G.base[G.viewer];if(!B)return;
  let el=document.getElementById('base-hud');
  if(!el){
    const mm=document.getElementById('mm-leg')||document.getElementById('minimap')||document.getElementById('fr-bar');
    if(!mm||!mm.parentNode)return;
    el=document.createElement('div');el.id='base-hud';
    el.style.cssText='display:flex;flex-wrap:wrap;gap:4px;font:10px/1.2 monospace;color:#d6dce2;margin-top:3px;';
    mm.parentNode.insertBefore(el,mm);
  }
  const owned=typeof baseOwnedObjs==='function'?baseOwnedObjs(G.viewer).length:0;
  const items=[['asp','탄약'],['fbat','포병'],['toc','지휘'],['farp','헬기']].map(([k,nm])=>{
    const S=B[k],f=typeof baseF==='function'?baseF(G.viewer,k):null;
    if(f&&f.prog>=1&&!(f.mv>(G.time||0)))return `<span data-bk="${k}" style="cursor:pointer;padding:1px 4px;border-radius:3px;background:rgba(40,140,180,.28);border:1px solid #59d5ff;color:#9cf0ff">${nm} ✓</span>`;
    if(f&&f.mv>(G.time||0))return `<span style="padding:1px 4px;border-radius:3px;background:rgba(190,130,30,.25);border:1px solid #f0b84c;color:#ffd985">${nm} 이동</span>`;
    if(f)return `<span data-bk="${k}" style="cursor:pointer;padding:1px 4px;border-radius:3px;background:rgba(190,130,30,.25);border:1px solid #f0b84c;color:#ffd985">${nm} ${Math.round(f.prog*100)}%</span>`;
    if(S&&S.needObj)return `<span style="padding:1px 4px;border-radius:3px;background:rgba(40,46,54,.65);border:1px solid #525d6b;color:#95a0ad">${nm} ${owned}/${S.needObj}거점</span>`;
    return `<span style="padding:1px 4px;border-radius:3px;background:rgba(170,40,40,.28);border:1px solid #ff6b6b;color:#ffa3a3">${nm} 파괴</span>`;
  });
  const html=items.join('');
  if(el._last!==html){el._last=html;el.innerHTML=html;}
  if(!el._bound){el._bound=1;el.addEventListener('click',ev=>{const sp=ev.target.closest('[data-bk]');if(!sp)return;const f=baseF(G.viewer,sp.dataset.bk);if(f&&typeof v3Focus==='function'){UI.follow=null;v3Focus(f.z-.5,f.x-.5);}});}
}
regHook('rtTick',985,'base-hud',()=>{if(!G||typeof document==='undefined')return;const s=Math.floor((G.time||0)*2);if(G._bhT===s)return;G._bhT=s;try{baseHudUpd();}catch(e){}});

/* ---------- 미니맵 주공(실선)·조공(점선) NATO 작전 화살표 + 모바일 하단 명령바 1줄 최적화 ---------- */
regHook('mmOverlay',8875,'plan-arrows-mm',function(g){
  if(specAll())return;
  if(!G||typeof mmTo!=='function')return;
  const n=G.viewer;if(n==null||!G.plan||!G.plan[n])return;
  const P=G.plan[n];
  const mainT=P.main?(P.T||[]).find(x=>x.id===P.main):null;
  const supT=P.sup?(P.T||[]).find(x=>x.id===P.sup):((P.T||[]).find(x=>x.k==='atk'&&x!==mainT&&P.want&&P.want.includes(x.id))||null);
  if(!mainT&&!supT)return;
  const originFor=(task)=>{
    const us=(G.units||[]).filter(u=>u.nat===n&&!UT[u.type].fly&&!UT[u.type].logi&&!SELF_RUN[u.type]);
    const as=us.filter(u=>P.a&&(P.a['p'+u.pl]===task.id||P.a['u'+u.id]===task.id));
    const src=as.length?as:us;
    if(src.length)return [src.reduce((a,u)=>a+u.x,0)/src.length,src.reduce((a,u)=>a+u.z,0)/src.length];
    const dp=typeof depotOf==='function'?depotOf(n):null;
    return dp?[dp.x,dp.z]:[N/2,N/2];
  };
  const drawArrow=(task,col,dashed,label)=>{
    const o=originFor(task);
    const [x0,y0]=mmTo(o[0],o[1]);
    const [x1,y1]=mmTo(task.x,task.z);
    const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);if(L<4)return;
    g.save();
    g.strokeStyle=col;g.fillStyle=col;g.lineWidth=dashed?1.7:2.4;
    if(dashed)g.setLineDash([4,3]);
    g.beginPath();g.moveTo(x0,y0);
    if(task.asm&&!task.go){const [ax,ay]=mmTo(task.asm[0],task.asm[1]);g.lineTo(ax,ay);}
    g.lineTo(x1,y1);g.stroke();g.setLineDash([]);
    // 화살촉
    const ang=Math.atan2(dy,dx),hl=dashed?6:7.5;
    g.beginPath();g.moveTo(x1,y1);
    g.lineTo(x1-hl*Math.cos(ang-.45),y1-hl*Math.sin(ang-.45));
    g.lineTo(x1-hl*Math.cos(ang+.45),y1-hl*Math.sin(ang+.45));
    g.closePath();g.fill();
    // 라벨
    g.font='bold 8px monospace';g.textAlign='center';g.textBaseline='bottom';
    g.lineWidth=2.4;g.strokeStyle='rgba(6,9,12,.92)';
    const mx=(x0+x1)/2,my=(y0+y1)/2-3;
    g.strokeText(label,mx,my);g.fillText(label,mx,my);
    g.restore();
  };
  if(supT)drawArrow(supT,'#fbbf24',true,'조공');
  if(mainT)drawArrow(mainT,'#38d9ff',false,'주공');
});
(function(){
  if(typeof document==='undefined'||document.getElementById('triad-v6-mob-css'))return;
  const st=document.createElement('style');st.id='triad-v6-mob-css';
  st.textContent='@media(max-width:760px){#actbar .ab,.ab{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch;gap:4px;padding-bottom:2px;}#actbar .ab .btn,.ab .btn{flex:0 0 auto;white-space:nowrap;}}';
  document.head.appendChild(st);
})();
