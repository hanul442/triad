/* ===================== 작전 3단계 화면: 작전 준비 판 · 막 표시 · 사전 표적 · 사후 평가(AAR) =====================
   로직은 06zc-loop.js(준비·4막·사전 표적)와 06zd-aar.js(사후 평가 자료). 여기는 화면만.
   - 작전 준비: 사람이 하는 자유 전투가 열리면 전투 시계가 멈춘 채 20초 동안 준비 판이 뜬다. 자동으로 잡힌 사전 표적·보급소·환자집결지를
     지도에 짚어 주고, 지도를 누르면 표적을 더하거나(최대 개수) 이미 있는 표적 둘레를 누르면 뺀다. [작전 개시]·Space·시간 끝이면 시작.
     '다음부터 바로 시작'을 고르면 준비 판 없이 시작한다(표적은 똑같이 자동으로 잡힌다).
   - 화면 위 시계에 지금 몇 막인지(1막 정찰·상황 발전 …).
   - 작은 지도에 우리 사전 표적(주황 세모 + 번호).
   - 전투 후 기록: '사후 평가' 절(4막 시간표, 전술 성적표, AAR 네 질문: 무엇을 계획했나·무슨 일이 있었나·왜·다음엔),
     리플레이에 [보고 vs 실제] 겹쳐 보기(흰 고리 = 보고 있던 적, 점선 고리 = 안 보이는데 짐작한 자리 → 실제 자리, 회색 ✕ = 몰랐던 적). */
const PREP={sec:20,key:'triad-prep',left:0,iv:0};
const loopEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function prepWanted(){try{return typeof localStorage==='undefined'||localStorage.getItem(PREP.key)!=='0';}catch(e){return true;}}
function prepCan(){return typeof document!=='undefined'&&G&&!G.boot&&!G.camp&&!G.scn&&!G.over&&G.loop&&G.loop.ph==='prep'&&!(G.time>0)&&G.viewer!=null&&!isAI(G.viewer)&&!(typeof specOn==='function'&&specOn())&&$('#setup')&&$('#setup').hidden;}
/* 표적 근처의 알아볼 이름 */
function rptWhere(p){let b=null,bd=3.2;for(const o of G.objs||[]){const d=Math.hypot(o.c+.5-p.x,o.r+.5-p.z);if(d<bd){bd=d;b=o;}}if(b)return b.name+(bd>1?' 둘레':'');
  const x=tileAt(p.x,p.z);return x?({road:'교차로·길목',plaza:'광장',park:'공원·숲',bldg:'건물 블록',rubble:'잔해 지대'}[x.t]||'길목'):'길목';}
function prepEl(){let el=$('#prep');if(!el){el=document.createElement('div');el.id='prep';el.className='prep';el.setAttribute('role','dialog');el.setAttribute('aria-label','작전 준비');el.setAttribute('aria-live','polite');document.getElementById('app').appendChild(el);}return el;}
function prepDraw(){const el=$('#prep');if(!el||el.hidden||!G)return;const n=G.viewer;const L=rptList(n);
  const dep=typeof depotOf==='function'?depotOf(n):null,ccp=typeof ccpBase==='function'?ccpBase(n):null;
  el.innerHTML=`<header><b>작전 준비</b><span class="prep-t" id="prep-t">${Math.ceil(PREP.left)}초 뒤 자동 개시</span></header>
  <p>전투 시계가 멈춰 있습니다. 포병이 미리 사격 제원을 잡아 둔 <b>사전 표적</b>입니다. 이 둘레를 포격하면 조정 사격 없이 바로 떨어집니다. 지도를 누르면 표적을 더하고, 표적 둘레를 누르면 뺍니다(최대 ${rptCap()}곳).</p>
  <ol class="prep-l">${L.map(p=>`<li><b>${p.no}</b><span>${loopEsc(rptWhere(p))}</span><small>${p.src==='user'?'직접':'자동'}</small><button class="btn sm" data-prep="del:${p.id}" aria-label="${p.no} 빼기">빼기</button></li>`).join('')||'<li><span>등록된 표적이 없습니다</span></li>'}</ol>
  <p class="prep-s">${dep?'보급소(탄약)':''}${dep&&ccp?' · ':''}${ccp?'환자집결지':''}는 출발 지역 뒤쪽에 섭니다. 부대는 알아서 정찰부터 시작합니다.</p>
  <div class="prep-b"><label><input type="checkbox" id="prep-skip"${prepWanted()?'':' checked'}> 다음부터 바로 시작</label><button class="btn primary" data-prep="go" id="prep-go">작전 개시 <kbd>Space</kbd></button></div>`;}
function prepPing(){if(typeof v3Ping!=='function'||!G)return;for(const p of rptList(G.viewer))v3Ping(p.x,p.z,'#ffb347');}
function prepOpen(){if(!prepCan()||!prepWanted())return;G.paused=true;PREP.left=PREP.sec;UI.phase='trp';const el=prepEl();el.hidden=false;prepDraw();prepPing();
  clearInterval(PREP.iv);PREP.iv=setInterval(()=>{if(!G||!prepOn()){prepClose();return;}if(PREP.hold)return;PREP.left-=.25;const t=$('#prep-t');if(t)t.textContent=`${Math.ceil(PREP.left)}초 뒤 자동 개시`;if(PREP.left<=0)prepGo();},250);
  const b=$('#prep-go');if(b)b.focus();if(typeof render==='function')render();}
const prepOn=()=>{const el=typeof document!=='undefined'&&$('#prep');return !!(el&&!el.hidden);};
function prepClose(){clearInterval(PREP.iv);PREP.iv=0;const el=typeof document!=='undefined'&&$('#prep');if(el)el.hidden=true;if(typeof UI!=='undefined'&&UI.phase==='trp')UI.phase=null;}
function prepGo(){const was=prepOn();prepClose();if(!G||!was)return;G._prepW=0;G.paused=false;if(typeof render==='function')render();}
/* 준비 중 지도 누르기: 표적 더하기·빼기 */
if(typeof tap==='function'){const _tp=tap;tap=function(k){if(!(G&&UI.phase==='trp'&&prepOn()))return _tp.apply(this,arguments);
  const pt=(typeof V3!=='undefined'&&V3.pickPt)||[kc(k)+.5,kr(k)+.5];const n=G.viewer;const p=rptNear(n,pt[0],pt[1],1.6);
  if(p){rptDel(n,p);toast(`사전 표적 ${p.no} 뺌`);}
  else if(rptList(n).length>=rptCap())toast(`사전 표적은 ${rptCap()}곳까지입니다. 먼저 하나를 빼세요`);
  else{const q=rptAdd(n,pt[0],pt[1],'user');toast(`사전 표적 ${q.no} 등록`);if(typeof v3Ping==='function')v3Ping(q.x,q.z,'#ffb347');}
  PREP.left=Math.max(PREP.left,8);prepDraw();};}
/* 새 판: 사람이 보는 판이면 바로 시계를 멈춰 둔다(시작 버튼이 곧바로 시계를 돌리므로). 판이 그려진 뒤 준비 판을 연다.
   열 수 없는 판(캠페인·시나리오·관전·첫 화면 구경)으로 밝혀지면 멈춤을 푼다 */
regHook('newGame',10080,'prep-ui',function(cfg){if(typeof document==='undefined'||!G)return;prepClose();
  const hu=G.viewer!=null&&!isAI(G.viewer)&&!(cfg&&(cfg.scn||cfg.camp))&&prepWanted();if(hu){G.paused=true;G._prepW=1;}
  const me=G;setTimeout(()=>{try{if(G!==me)return;if(prepCan()&&prepWanted())prepOpen();else if(G._prepW&&!prepOn()){G._prepW=0;G.paused=false;if(typeof render==='function')render();}}catch(e){}},150);});
if(typeof document!=='undefined'){
  document.addEventListener('click',e=>{const b=e.target.closest('[data-prep]');if(!b||!G)return;const a=b.dataset.prep;
    if(a==='go'){prepGo();return;}
    if(a.startsWith('del:')){const L=rptList(G.viewer);const p=L.find(q=>q.id===+a.slice(4));if(p){rptDel(G.viewer,p);prepDraw();}}});
  document.addEventListener('change',e=>{if(e.target&&e.target.id==='prep-skip'){try{localStorage.setItem(PREP.key,e.target.checked?'0':'1');}catch(_){}}});
  // Space는 원래 일시정지를 푼다. 그러면 준비 판도 닫는다(render 쪽에서)
  document.addEventListener('pointerenter',e=>{if(e.target&&e.target.id==='prep')PREP.hold=true;},true);
  document.addEventListener('pointerleave',e=>{if(e.target&&e.target.id==='prep')PREP.hold=false;},true);}

/* ---------- 화면 위 시계 옆: 지금 몇 막 ---------- */
if(typeof render==='function'){const _r=render;render=function(){const r=_r.apply(this,arguments);try{
  if(prepOn()&&G&&(!G.paused||G.over||G.loop&&G.loop.ph!=='prep'))prepClose();
  const el=typeof document!=='undefined'&&$('#hud-clock');if(el&&G&&G.loop&&!G.boot){const s=el.querySelector('small');
    if(s&&!s.querySelector('.act')){const a=G.loop.ph==='prep'?0:loopAct(G.viewer??G.order[0]);const sp=document.createElement('span');sp.className='act';sp.title='작전 단계(전투 4막)';sp.textContent=` · ${a?a+'막 ':''}${LOOP.names[a]}`;s.appendChild(sp);}}}catch(e){}return r;};}

/* ---------- 작은 지도: 우리 사전 표적 ---------- */
regHook('mmOverlay',7995,'trp',function(g){if(!G||!G.trp||typeof mmTo!=='function')return;const n=G.viewer;if(n==null)return;
  g.save();g.font='bold 8px monospace';g.textAlign='left';g.textBaseline='middle';
  for(const p of rptList(n)){const [x,y]=mmTo(p.x,p.z);g.globalAlpha=.95;g.fillStyle='#ffb347';g.strokeStyle='rgba(6,9,12,.9)';g.lineWidth=1.5;
    g.beginPath();g.moveTo(x,y-4);g.lineTo(x+3.5,y+2.5);g.lineTo(x-3.5,y+2.5);g.closePath();g.stroke();g.fill();
    if(prepOn()){g.lineWidth=2.5;g.strokeText(p.no.slice(-2),x+5,y);g.fillText(p.no.slice(-2),x+5,y);}}
  g.restore();});

/* ===================== 사후 평가(AAR) 화면 ===================== */
const AARV={intel:false};
const aarPct=(a,b)=>b?Math.round(a/b*100):null;
const aarSum=a=>a.reduce((x,y)=>x+y,0);
const AAR_BIN=['25m 안','25~60m','60~125m','125~250m','250m 넘게'];
function aarTop(D){const t=aarSum(D);if(!t)return null;let i=0;for(let k=1;k<D.length;k++)if(D[k]>D[i])i=k;return {i,p:Math.round(D[i]/t*100),close:Math.round(D[0]/t*100)};}
/* 막 시간표(세력마다 한 줄) */
function aarActs(rec){const A=rec.aar;if(!A||!A.hist||!rec.time)return '';const W=320,H=12,T=rec.time;const cols=['#4a5560','#6f8fae','#c9a25a','#d0603c','#5cae7a'];
  const rows=rec.order.map((n,j)=>{const H2=A.hist.filter(h=>h.n===n);let seg='',a=1,t0=0;for(const h of H2.concat([{a:0,t:T}])){const x0=t0/T*W,x1=Math.max(x0+.5,Math.min(W,h.t/T*W));
      seg+=`<rect x="${x0.toFixed(1)}" y="${j*(H+4)}" width="${(x1-x0).toFixed(1)}" height="${H}" fill="${cols[a]}"><title>${a}막 ${LOOP.names[a]} ${fmtT(t0)}~${fmtT(h.t)}</title></rect>`;a=h.a;t0=h.t;}
    return seg+`<rect x="-6" y="${j*(H+4)}" width="4" height="${H}" fill="${rcCol(n)}"/>`;}).join('');
  const hh=rec.order.length*(H+4);
  return `<svg viewBox="-8 -2 ${W+10} ${hh+4}" class="rc-chart aar-acts" role="img" aria-label="세력별 전투 4막 시간표">${rows}</svg>
  <div class="aar-leg">${[1,2,3,4].map(a=>`<span><i style="background:${cols[a]}"></i>${a}막 ${LOOP.names[a]}</span>`).join('')}</div>`;}
/* 성적표 */
function aarCard(rec){const A=rec.aar;if(!A)return '';const S=rec.stats||{};const ns=rec.order.filter(n=>A.nat[n]);
  const st=n=>(S.nats||[]).find(x=>x.n===n)||{};
  const row=(lab,f,tip)=>`<tr><th scope="row"${tip?` title="${tip}"`:''}>${lab}</th>${ns.map(n=>`<td>${f(A.nat[n],st(n),n)}</td>`).join('')}</tr>`;
  const P=v=>v==null?'—':v+'%';
  return `<div class="tbl"><table class="aar-t"><tr><th></th>${ns.map(n=>`<th style="color:${rcCol(n)}">${NATS[n].name}${n===rec.viewer?' <small>(나)</small>':''}</th>`).join('')}</tr>
   ${row('전차 호위율',x=>P(x.esc),'후방이 아닌 곳의 전차 곁 30m 안에 우리 보병이 있던 시간 비율')}
   ${row('보급·후송 차량 생존',x=>x.logi?`${x.logi-x.logiLost}<small>/${x.logi}</small>`:'—','보급 트럭·구급차·구난차 중 살아남은 수')}
   ${row('보병 교전 거리',x=>{const t=aarTop(x.dInf);return t?`${AAR_BIN[t.i]} <small>${t.p}%</small>`:'—';},'보병이 가장 자주 쏜 거리 구간')}
   ${row('아군 오사',x=>x.ff?`<span class="bad">${x.ff}건</span>`:'0','같은 편이 준 피해')}
   ${row('사전 표적 사격',x=>`${x.trpFire}<small>회 · 표적 ${x.trp.length}</small>`,'조정 없이 바로 효력사한 포격')}
   ${typeof kcvAarRow==='function'?row('킬체인',x=>kcvAarRow(x),'적 시설·고가치 장비를 탐지·식별해 치고 피해를 평가한 결과'):''}
   ${row('예비대 투입',x=>x.res.length?x.res.map(fmtT).slice(0,3).join(', '):'—','AI 예비 중대가 전투에 들어간 때')}
   ${row('거점 강화·재편성',x=>x.cons?`${x.cons}회`:'—','거점을 차지한 뒤 탄약 나눠 맞추기·LACE 보고')}
   ${row('중상자 후송',x=>x.hw?`${P(x.evR)} <small>${x.hw}명</small>`:'—','중상자 중 구급차로 후송된 비율(경상자는 제자리 처치)')}
   ${row('제네바 위반',x=>x.gen?`<span class="bad">${x.gen}</span>`:'0','의료 부대·시설을 일부러 공격')}
  </table></div>${A.know!=null?`<p class="aar-n">안개 속 적 인지율 <b>${A.know}%</b>${A.err!=null?` · 안 보이던 적 짐작 오차 평균 <b>${A.err}m</b>`:''} <small>(${NATS[A.viewer]?NATS[A.viewer].name:''} 기준, 리플레이의 [보고 vs 실제])</small></p>`:''}`;}
/* AAR 네 질문(보는 세력 기준) */
function aarQs(rec){const A=rec.aar;if(!A)return '';const n=rec.viewer!=null&&A.nat[rec.viewer]?rec.viewer:rec.order[0];const x=A.nat[n];if(!x)return '';const S=rec.stats||{};const me=(S.nats||[]).find(q=>q.n===n)||{};
  const foes=(S.nats||[]).filter(q=>q.n!==n);const fl=foes.reduce((a,q)=>a+(q.losses||0),0);
  // 1) 무엇을 계획했나
  const q1=[`사전 표적 ${x.trp.length}곳 등록${x.trp.length?': '+x.trp.slice(0,5).map(p=>`${p.no}(${p.src==='user'?'직접':p.src==='rat'?'사격 후 기록':'자동'})`).join(', '):''}.`,
    '보급소·환자집결지는 출발 지역 뒤, 비전투 차량은 전방 구역 밖(5대 동선).'];
  // 2) 무슨 일이 있었나
  const H=A.hist.filter(h=>h.n===n&&h.why).slice(0,7).map(h=>`${fmtT(h.t)} ${h.a}막 ${LOOP.names[h.a]}${h.why?` (${h.why})`:''}`);
  const q2=H.length?H:['적과 뚜렷하게 접촉하지 못하고 끝났습니다.'];
  q2.push(`결과: ${rec.win==null?'무승부':rec.win===n?'승리':rcNat(rec.win)+' 승리'} · 우리 손실 ${me.losses||0} · 적 손실 ${fl}.`);
  // 3) 왜 · 4) 다음엔(유지/개선)
  const why=[],keep=[],fix=[];
  if(x.esc!=null&&x.escN>=10){if(x.esc<50){why.push(`전차가 보병 없이 앞선 시간이 길었습니다(호위율 ${x.esc}%).`);fix.push('시가지에서는 보병이 전차 곁 30m 안에서 대전차 매복을 먼저 찾게 하세요(묶어 이동·호위).');}
    else if(x.esc>=70)keep.push(`보병과 전차가 붙어 다녔습니다(호위율 ${x.esc}%).`);}
  if(x.logi>=2){const lr=x.logiLost/x.logi;if(lr>=.34){why.push(`보급·후송 차량 ${x.logi}대 중 ${x.logiLost}대를 잃었습니다.`);fix.push('비전투 차량이 전선 가까이 몰리지 않게, 탄약은 보급점(LRP)에서 교대로 받게 하세요.');}else if(lr<=.15)keep.push('보급·후송 차량을 거의 잃지 않았습니다.');}
  const ti=aarTop(x.dInf);if(ti){if(ti.close>=35){why.push(`보병 사격의 ${ti.close}%가 25m 안 근접전이었습니다.`);fix.push('건물에 붙기 전에 화력 기반(기관총·전차)으로 창문을 누르고 연막 뒤로 들어가세요.');}else if(ti.i>=2)keep.push(`대부분 ${AAR_BIN[ti.i]}에서 교전했습니다(먼 거리에서 먼저 쏨).`);}
  if(x.ff){why.push(`아군 오사 ${x.ff}건.`);fix.push('포격·폭격 지점과 아군 거리(위험 근접 거리)를 확인하고, 건물 안 아군 위치를 표시하세요.');}
  if(x.trpFire)keep.push(`사전 표적 사격 ${x.trpFire}회: 조정 사격 없이 바로 효력사가 떨어졌습니다.`);else if(x.trp.length)fix.push('사전 표적 둘레에서 포격을 불러 보세요. 탄이 더 모이고 빨리 떨어집니다.');
  if(x.cons)keep.push(`거점을 잡은 뒤 ${x.cons}번 강화·재편성(탄약 나눠 맞추기·LACE 보고)했습니다.`);
  if((x.hw||0)>=3){const ev=x.evR;if(ev!=null&&ev<40){why.push(`중상자 ${x.hw}명 중 ${ev}%만 후송했습니다.`);fix.push('구급차·위생병 곁에 환자집결지를 두고, 들것조가 다닐 길을 비워 두세요.');}else if(ev>=70)keep.push(`중상자 ${ev}%를 후송했습니다.`);}
  if(x.gen){why.push(`제네바 협약 위반 ${x.gen}건(승점·사기 감점).`);fix.push('구급차·구호소는 겨누지 마세요.');}
  if(A.know!=null&&n===A.viewer){if(A.know<35){why.push(`적의 ${A.know}%만 알고 싸웠습니다.`);fix.push('정찰드론·저격조·연락차를 앞에 두고 1막(정찰)을 길게 가져가세요.');}else if(A.know>=60)keep.push(`적의 ${A.know}%를 알고 싸웠습니다(정찰·식별).`);}
  if(x.res.length)keep.push(`예비대를 ${fmtT(x.res[0])}에 투입했습니다.`);
  if(!why.length)why.push(me.losses>fl?'손실이 적보다 많았습니다. 접촉 지점의 엄폐와 지원 사격 순서를 리플레이로 확인하세요.':'큰 실수 없이 계획대로 흘렀습니다.');
  if(!keep.length)keep.push('—');if(!fix.length)fix.push('—');
  const li=a=>a.map(s=>`<li>${loopEsc(s)}</li>`).join('');
  return `<ol class="aar-q"><li><b>무엇을 계획했나</b><ul>${li(q1)}</ul></li><li><b>무슨 일이 있었나</b><ul>${li(q2)}</ul></li><li><b>왜 그렇게 됐나</b><ul>${li(why)}</ul></li>
   <li><b>다음엔</b><div class="aar-sk"><div><i>유지할 점</i><ul>${li(keep)}</ul></div><div><i>고칠 점</i><ul>${li(fix)}</ul></div></div></li></ol>`;}
function aarHTML(rec){if(!rec||!rec.aar)return '';return `<section class="aar"><h3>사후 평가 <span class="stats">계획 · 실제 · 원인 · 다음엔</span></h3>${aarActs(rec)}${aarCard(rec)}${aarQs(rec)}</section>`;}
const aarHasIntel=rec=>!!(rec&&rec.fr&&rec.fr.some(f=>f.p!=null));
if(typeof rcHTML==='function'){const _h=rcHTML;rcHTML=function(rec){let s=_h.apply(this,arguments);try{AARV.intel=false;
  const a=aarHTML(rec);if(a)s=s.replace('<h3>세력별 전과</h3>',a+'<h3>세력별 전과</h3>');
  if(aarHasIntel(rec))s=s.replace('<span class="rc-tt" id="rc-tt"></span>','<span class="rc-tt" id="rc-tt"></span><button class="btn sm" data-aar="intel" id="rc-intel" aria-pressed="false" title="안개 속에서 알고 있던 적 자리와 실제 자리">보고 vs 실제</button>');}catch(e){}return s;};}
/* 리플레이 위에 '보고 vs 실제' 겹치기 */
function aarIntelAt(rec,t){let f=null;for(const x of rec.fr){if(x.t>t)break;if(x.p!=null)f=x;}return f;}
function aarIntelDraw(){const rec=RC.rec;const cv=$('#rc-map');if(!rec||!cv||RC.mode!=='replay'||!AARV.intel)return;const f=aarIntelAt(rec,RC.t);if(!f)return;const g=cv.getContext('2d');const cs=RC_S/rec.N;const v=rec.aar?rec.aar.viewer:rec.viewer;
  const P=f.p;const known=[];const rd=(i)=>parseInt(P.slice(i,i+2),36)/8;
  g.save();
  for(let i=0;i<P.length;){const k=P[i];if(k==='S'){const x=rd(i+1),z=rd(i+3);known.push([x,z]);g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.4;g.beginPath();g.arc(x*cs,z*cs,cs*.42,0,6.29);g.stroke();i+=5;continue;}
    const px=rd(i+1),pz=rd(i+3),ax=rd(i+5),az=rd(i+7);known.push([ax,az]);i+=9;
    g.strokeStyle=k==='1'?'rgba(232,220,176,.85)':'rgba(255,214,120,.95)';g.setLineDash([3,3]);g.lineWidth=1.3;g.beginPath();g.arc(px*cs,pz*cs,cs*(k==='1'?.7:.45),0,6.29);g.stroke();
    g.beginPath();g.moveTo(px*cs,pz*cs);g.lineTo(ax*cs,az*cs);g.strokeStyle='rgba(255,110,80,.8)';g.stroke();g.setLineDash([]);
    if(k==='1'){g.fillStyle='rgba(232,220,176,.95)';g.font=`bold ${Math.max(9,cs*.7)|0}px monospace`;g.textAlign='center';g.textBaseline='middle';g.fillText('?',px*cs,pz*cs);}}
  // 몰랐던 적: 그 장면의 실제 자리 중 아는 자리에 없는 것
  const fr=rcFrame(rec,RC.t);if(fr)for(const u of rcUnits(fr)){if(u.n===v||UT[u.ty]&&UT[u.ty].fly)continue;if(known.some(([x,z])=>Math.abs(x-u.x)<.2&&Math.abs(z-u.z)<.2))continue;
    const x=u.x*cs,y=u.z*cs,s=cs*.28;g.strokeStyle='rgba(20,20,20,.85)';g.lineWidth=2.4;g.beginPath();g.moveTo(x-s,y-s);g.lineTo(x+s,y+s);g.moveTo(x+s,y-s);g.lineTo(x-s,y+s);g.stroke();
    g.strokeStyle='rgba(190,190,190,.9)';g.lineWidth=1.2;g.stroke();}
  // 우리 사전 표적
  const T=rec.aar&&rec.aar.nat[v]?rec.aar.nat[v].trp:[];for(const p of T){const x=p.x*cs,y=p.z*cs;g.fillStyle='#ffb347';g.strokeStyle='rgba(0,0,0,.8)';g.lineWidth=1;g.beginPath();g.moveTo(x,y-cs*.4);g.lineTo(x+cs*.35,y+cs*.25);g.lineTo(x-cs*.35,y+cs*.25);g.closePath();g.fill();g.stroke();}
  g.restore();}
if(typeof rcDraw==='function'){const _d=rcDraw;rcDraw=function(){const r=_d.apply(this,arguments);try{aarIntelDraw();}catch(e){}return r;};}
if(typeof rcCtl==='function'){const _c=rcCtl;rcCtl=function(){const r=_c.apply(this,arguments);try{const b=$('#rc-intel');if(b)b.setAttribute('aria-pressed',AARV.intel?'true':'false');
  if(AARV.intel&&RC.mode==='replay'){const c=$('#rc-cap');if(c)c.textContent='보고 vs 실제 · 흰 고리 보고 있던 적 · 점선 고리 짐작한 자리 → 붉은 선 실제 자리 · ? 소리로만 안 적 · 회색 ✕ 몰랐던 적 · 주황 세모 사전 표적';}}catch(e){}return r;};}
if(typeof document!=='undefined'){document.addEventListener('click',e=>{const b=e.target.closest('[data-aar]');if(!b||!RC.rec)return;if(b.dataset.aar==='intel'){AARV.intel=!AARV.intel;if(RC.mode!=='replay'){RC.mode='replay';}rcCtl();rcDraw();rcKick();}});}
if(typeof document!=='undefined'&&!document.getElementById('loop-css')){const st=document.createElement('style');st.id='loop-css';
  st.textContent=`.prep{position:absolute;right:64px;top:64px;z-index:26;width:min(360px,calc(100vw - 24px));max-height:calc(100vh - 200px);overflow:auto;padding:12px 14px;border-radius:10px;background:rgba(13,18,24,.95);border:1px solid #ffb347;color:#e8ecef;box-shadow:0 6px 24px rgba(0,0,0,.45);font-size:13px}
.prep header{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}.prep header b{font-size:15px}.prep-t{font-size:12px;color:#ffb347;font-variant-numeric:tabular-nums}
.prep p{margin:0 0 8px;line-height:1.45;color:var(--muted)}.prep p b{color:#ffb347;font-weight:600}
.prep-l{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:4px}.prep-l li{display:grid;grid-template-columns:62px 1fr auto auto;gap:6px;align-items:center;padding:4px 6px;border:1px solid var(--line);border-radius:6px;background:var(--raise)}
.prep-l b{font-family:var(--font-m,monospace);color:#ffb347;font-size:12px}.prep-l small{color:var(--muted);font-size:11px}
.prep-s{font-size:12px}.prep-b{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.prep-b label{font-size:12px;color:var(--muted);display:flex;gap:6px;align-items:center;min-height:32px}
.prep-b kbd{font-size:10px;opacity:.7;margin-left:4px}
#hud-clock .act{color:#ffd27a}
.aar{margin:0 0 6px}.aar-leg{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:11px;color:var(--muted);margin:2px 0 8px}.aar-leg i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px;vertical-align:-1px}
.aar-t th[scope=row]{text-align:left;font-weight:500;color:var(--muted);white-space:nowrap}.aar-t td{font-variant-numeric:tabular-nums}.aar-t .bad{color:#ff8a6a}
.aar-n{font-size:12px;color:var(--muted);margin:6px 0}.aar-n b{color:var(--ink)}
.aar-q{margin:8px 0 0;padding-left:18px;font-size:12.5px;line-height:1.5}.aar-q>li{margin-bottom:6px}.aar-q ul{margin:2px 0 0;padding-left:16px;color:var(--muted)}
.aar-sk{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:2px}.aar-sk i{font-style:normal;font-size:11.5px;color:var(--ink)}
@media (max-width:760px){.aar-sk{grid-template-columns:1fr}.prep{top:auto;bottom:calc(var(--dock-h,120px) + 12px);left:50%;transform:translateX(-50%)}}`;
  document.head.appendChild(st);}
