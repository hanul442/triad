/* ===================== NATO: 나토 군대부호로 부대 보기 =====================
   부대를 글자 이름표 대신 APP-6 / MIL-STD-2525 방식의 부호로 그린다. 모양이 진영, 안의 그림이 병과, 위의 점이 규모다.
   - 진영(테두리): 블루 = 아군 사각형, 레드 = 적 마름모, 앰버 = 불명 네잎, 바이올렛 = 중립 정사각형.
     보는 세력을 바꿔도 모양은 그대로다(판 내내 같은 세력은 같은 모양). 항공은 아래가 열린 테두리.
     색은 게임의 세력 색을 밝게 한 것이다(표준의 하늘·빨강·노랑과 같은 계열, 바이올렛만 다름).
   - 규모: Ø 조, • 분대, ••• 소대. 차량 한 대는 점이 없다.
   - 멀리(NATO.far 이상) 보면 같은 소대(06h-org)를 소대 부호 하나로 묶고 3D 모형은 숨긴다. 가까이 오면 분대·차량마다 부호가 붙고 모형도 보인다.
   - 부호 아래 막대 = 남은 전투력, 짧은 화살표 = 이동 방향, 흰 테두리 = 방금 사격.
   - 표준에 없는 병종(자폭 차량·열압력팀 등)은 글자로 적는다.
   표시 방식 NATO.mode: auto(가까이서만 모형) · only(늘 부호만) · off(예전 이름표). T 키, G는 범례. localStorage triad-nato.
   화면만 바꾼다: 규칙·난수(Math.random)는 건드리지 않는다. */
const NATO={mode:'auto',far:26,key:'triad-nato',modes:{auto:'부호 + 가까이서 모형',only:'부호만',off:'예전 이름표'},cache:new Map(),lead:new Map(),isFar:false};
/* 병종 → [병과 그림들, 규모, 글자] */
const NATO_T={
  rifle:['inf','sq'],alp:['inf mtn','sq'],mg:['inf','tm','MG'],sniper:['inf','tm','S'],at:['at','tm'],atgm:['at msl','tm'],tb:['inf','tm','TB'],eng:['eng','sq'],mortar:['mor','tm'],
  aa:['ad','tm'],ew:['','tm','EW'],dteam:['uav','tm'],
  tank:['arm',''],ifv:['inf arm whl',''],bmp:['inf arm',''],hmv:['inf mot',''],cev:['arm eng',''],avlb:['arm brg',''],mclv:['arm eng','','','MC'],
  spg:['arm art',''],mlrs:['mrl whl',''],mortv:['arm mor',''],spaa:['ad arm',''],zu:['ad whl',''],kmsam:['ad msl whl',''],
  sup:['sup whl',''],fuel:['fuel whl',''],rec:['mnt whl',''],amb:['med whl',''],korando:['hq whl','','LO'],rexton:['hq whl','','HQ'],tasman:['hq whl','','CP'],vbied:['whl','','VB'],
  drone:['uav','' ],fpv:['uav','','','A'],gunship:['rot','','','A'],medh:['rot med',''],cargoh:['rot','','','C']};
const natoOf=t=>NATO_T[t]||(UT[t]&&UT[t].fly?['rot','']:UT[t]&&UT[t].cls==='veh'?['arm','']:['inf','sq']);
/* 진영별 테두리: d=지상, a=항공(아래 열림), x·y=병과 그림이 닿는 테두리 자리, top·bot=위아래 끝 */
const NATO_F=[
  {n:'사각형',fill:'#8fc4ff',d:'M-18-12H18V12H-18Z',a:'M-15 12V0C-15-20 15-20 15 0V12',x:18,y:12,top:-12,bot:12},
  {n:'마름모',fill:'#ff9d94',d:'M0-19L19 0 0 19-19 0Z',a:'M-15 12V-3L0-19 15-3V12',x:9.5,y:9.5,top:-19,bot:19},
  {n:'네잎',fill:'#ffd585',d:'M-9-9C-9-20 9-20 9-9 20-9 20 9 9 9 9 20-9 20-9 9-20 9-20-9-9-9Z',a:'M-13 12C-23 6-20-9-9-8-9-20 9-20 9-8 20-9 23 6 13 12',x:9,y:9,top:-17.3,bot:17.3},
  {n:'정사각형',fill:'#d6bcff',d:'M-15-15H15V15H-15Z',a:'M-15 12V-15H15V12',x:15,y:15,top:-15,bot:15}];
/* 병과 그림(가운데가 0,0). f=테두리 */
const NATO_G={
  inf:f=>`<path d="M${-f.x}${-f.y}L${f.x} ${f.y}M${f.x} ${-f.y}L${-f.x} ${f.y}"/>`,
  arm:()=>'<rect x="-9" y="-5" width="18" height="10" rx="5"/>',
  mot:f=>`<path d="M0 ${f.top}V${f.bot}"/>`,
  at:f=>`<path d="M${-f.x} ${f.y}L0 ${f.top} ${f.x} ${f.y}"/>`,
  msl:()=>'<path d="M-2 7V-3C-2-7 2-7 2-3V7"/>',
  mtn:f=>`<path class="k" d="M-4 ${f.y}L0 ${f.y-6} 4 ${f.y}Z"/>`,
  eng:()=>'<path d="M-7 4V-3H7V4M0-3V4"/>',
  brg:()=>'<path d="M-8-4L-5-2H5L8-4M-8 4L-5 2H5L8 4"/>',
  art:()=>'<circle class="k" r="2.8"/>',
  mrl:()=>'<circle class="k" cy="4" r="2.4"/><path d="M-5-1L0-5 5-1M-5-5L0-9 5-5"/>',
  mor:()=>'<circle cy="5" r="2.2"/><path d="M0 2.8V-7M-3-4L0-7 3-4"/>',
  ad:f=>`<path d="M${-f.x*.8} ${f.y}C${-f.x*.8} ${f.y-11} ${f.x*.8} ${f.y-11} ${f.x*.8} ${f.y}"/>`,
  sup:f=>`<path d="M${-f.x} ${f.y-5}H${f.x}"/>`,
  fuel:()=>'<path d="M-6-6H6L0 1ZM0 1V7"/>',
  mnt:()=>'<path d="M-9-4C-4-4-4 4-9 4M9-4C4-4 4 4 9 4M-5.3 0H5.3"/>',
  med:f=>`<path d="M0 ${f.top}V${f.bot===12?12:f.bot}M${-(f.x===18?18:f.x===15?15:f.x*2)} 0H${f.x===18?18:f.x===15?15:f.x*2}"/>`,
  hq:()=>'',
  uav:()=>'<path class="k" d="M-10-4L0 1 10-4V-1L0 5-10-1Z"/>',
  rot:()=>'<path class="k" d="M-9-5L9 5V-5L-9 5Z"/>',
  whl:f=>`<circle cx="-5" cy="${f.bot===19?7.5:f.y-2.5}" r="1.7"/><circle cx="5" cy="${f.bot===19?7.5:f.y-2.5}" r="1.7"/>`};
/* 지휘 차량 깃대: 왼쪽 아래로 내린 선 */
const natoStaff=f=>f.x===18||f.x===15?`<path d="M${-f.x} ${f.y}V${f.y+9}"/>`:`<path d="M${-f.bot} 0V${f.bot+3}"/>`;
/* 부호 하나의 SVG. ech: ''|tm|sq|pl, unk: 병과를 모르는 적(테두리만) */
function natoSvg(nat,type,ech,unk){const k=nat+type+(ech??'-')+(unk?'?':'');let h=NATO.cache.get(k);if(h)return h;
  const f=NATO_F[nat]||NATO_F[3],[g,e0,txt,mod]=natoOf(type),air=!!(UT[type]&&UT[type].fly),e=ech??e0,ic=g?g.split(' '):[];let p='';
  if(unk)p='<text y="5" class="t b">?</text>';
  else{const af=air?{...f,top:-14,bot:12,y:12,x:13}:f;for(const i of ic)p+=NATO_G[i](af);
    if(txt)p+=ic.includes('inf')?`<text class="t h" y="${f.y-1}">${txt}</text>`:`<text class="t b" y="4">${txt}</text>`;
    if(mod)p+=`<text class="t m" y="${air?11:f.y-1.5}">${mod}</text>`;if(ic.includes('hq'))p+=natoStaff(f);}
  const ty=(air&&nat===0?-15:air&&nat===2?-17:f.top)-4;
  const ec=unk?'':e==='tm'?`<g class="e"><circle cy="${ty-1}" r="2.6" fill="none"/><path d="M-3.4 ${ty+2.4}L3.4 ${ty-4.4}"/></g>`:e==='sq'?`<circle class="k" cy="${ty}" r="2.1"/>`:e==='pl'?`<g class="k"><circle cx="-6" cy="${ty}" r="2.1"/><circle cy="${ty}" r="2.1"/><circle cx="6" cy="${ty}" r="2.1"/></g>`:'';
  h=`<svg class="nsv" viewBox="-24 -28 48 52" aria-hidden="true"><path class="hl" d="${air?f.a:f.d}"/><path class="fr" d="${air?f.a:f.d}" fill="${f.fill}"/>${p}${ec}</svg>`;NATO.cache.set(k,h);return h;}
/* 남은 전투력 0~1 */
function natoStr(u){const c=typeof casSummary==='function'?casSummary(u):null;return Math.max(0,Math.min(1,c?(c.ok+c.lw*.7)/Math.max(1,c.n):u.hp/hpMax(u)));}
const natoBar=s=>`<span class="nb"><s style="width:${Math.round(s*100)}%;background:${s>.6?'#5cd18a':s>.3?'#f0b23a':'#ff5a4e'}"></s></span>`;
const natoHot=u=>(G.time||0)-(u.firedT??-99)<2;
/* 이동 방향: 화면에서 어느 쪽인지 여덟 방향으로 */
function natoDir(u){const p=u.path&&u.path.length?u.path[Math.min(1,u.path.length-1)]:null;const q=p&&(Array.isArray(p)?p:p.x!=null?[p.x,p.z]:null);let dx,dz;
  if(q&&q.length===2&&isFinite(q[0])&&isFinite(q[1])){dx=q[0]-u.x;dz=q[1]-u.z;}else return null;if(Math.hypot(dx,dz)<.05)return null;
  const y=V3.cs?V3.cs.yaw:0,c=Math.cos(y),s=Math.sin(y);return Math.round(Math.atan2(dx*s+dz*c,dx*c-dz*s)/(Math.PI/4))*45;}
const natoUnk=u=>typeof awAll==='function'&&!awAll()&&u.nat!==G.viewer&&!UT[u.type].fly&&typeof identified==='function'&&!identified(u,G.viewer);
const natoArrow=a=>a==null?'':`<svg class="na" viewBox="-40 -40 80 80" aria-hidden="true"><path transform="rotate(${a})" d="M27 0H37M33-4L37 0 33 4"/></svg>`;
function natoTag(u){const unk=natoUnk(u),P=NATO.lead.get(u.id);
  if(P)return `<span class="ns${P.hot?' hot':''}">${natoSvg(u.nat,P.type,'pl')}${natoArrow(natoDir(u))}${natoBar(P.str)}<b class="nd">${P.sh}</b></span>`;
  return `<span class="ns${natoHot(u)?' hot':''}" title="${unk?'식별 안 된 부대':UT[u.type].n}">${natoSvg(u.nat,u.type,undefined,unk)}${natoArrow(natoDir(u))}${unk?'':natoBar(natoStr(u))}</span>`;}
/* 멀리 볼 때 소대 묶기: 화면에 보이는 부대가 둘 이상인 소대마다 대표 하나(가장 앞 번호)에 소대 부호를 단다. 나머지는 숨긴다 */
function natoGroup(vs,vn){const L=NATO.lead;L.clear();NATO.hide=new Set();if(!NATO.isFar||typeof orgPq!=='function')return;const M=new Map();
  for(const u of G.units){if(u.pq==null||UT[u.type].fly||u.id===UI.follow||G.fog&&!seen(u,vn,vs)||natoUnk(u))continue;const k=u.nat+'|'+u.pq;let a=M.get(k);if(!a)M.set(k,a=[]);a.push(u);}
  for(const a of M.values()){if(a.length<2)continue;
    // 흩어진 소대는 한가운데가 빈 땅이 되지 않게, 가운데에서 4칸 안의 부대만 묶는다
    const med=i=>a.map(u=>i?u.z:u.x).sort((x,y)=>x-y)[a.length>>1],mx=med(0),mz=med(1);const g=a.filter(u=>Math.hypot(u.x-mx,u.z-mz)<4);if(g.length<2)continue;
    const n={};for(const u of g)n[u.type]=(n[u.type]||0)+1;const w=t=>n[t]+(UT[t].cls==='veh'?.5:0);const type=Object.keys(n).sort((x,y)=>w(y)-w(x))[0];
    const pq=orgPq(g[0].nat,g[0].pq);L.set(g[0].id,{type,us:g,sh:pq&&pq.sh||'',str:g.reduce((s,u)=>s+natoStr(u),0)/g.length,hot:g.some(natoHot)});for(const u of g.slice(1))NATO.hide.add(u.id);}}
const natoOn=()=>NATO.mode!=='off';
function natoSet(m){if(!NATO.modes[m])return;NATO.mode=m;try{localStorage.setItem(NATO.key,m);}catch(e){}if(typeof G!=='undefined'&&G&&typeof render==='function'){render();if(typeof toast==='function')toast('부대 표시: '+NATO.modes[m]);}}
/* 작은 지도 부호: 테두리 모양만 */
function natoMini(g,px,py,nat,s,line){const f=NATO_F[nat]||NATO_F[3];g.save();g.translate(px,py);g.scale(s,s);const p=f.p2||(f.p2=new Path2D(f.d));g.fillStyle=mapCol(nat);g.fill(p);g.strokeStyle=line||'rgba(0,0,0,.9)';g.lineWidth=1/s;g.stroke(p);g.restore();}
/* 범례 */
const NATO_LEG=[['전투',['rifle','mg','sniper','tb','alp','at','atgm','eng','tank','bmp','ifv','hmv']],['화력·방공',['mortar','mortv','spg','mlrs','aa','zu','spaa','kmsam','ew']],['공병 장비·지원',['cev','avlb','mclv','sup','fuel','rec','amb','rexton','korando','tasman','vbied']],['항공·드론',['gunship','medh','cargoh','drone','fpv','dteam']]];
function natoLegendHtml(){const it=(s,n)=>`<li>${s}<span>${n}</span></li>`;
  return `<h4>진영 (테두리 모양)</h4><ul class="nl">${NATS.map((n,i)=>it(natoSvg(i,'rifle'),`${n.name}<small>${NATO_F[i].n}</small>`)).join('')}</ul><h4>규모 (위쪽 표시)</h4><ul class="nl">${[['tm','조'],['sq','분대'],['pl','소대']].map(([e,n])=>it(natoSvg(0,'rifle',e),n)).join('')}${it(natoSvg(0,'tank'),'차량 한 대')}</ul>`+
    NATO_LEG.map(([h,ts])=>`<h4>${h}</h4><ul class="nl">${ts.filter(t=>UT[t]).map(t=>it(natoSvg(0,t),UT[t].n)).join('')}</ul>`).join('')+
    '<p>아래 막대는 남은 전투력, 화살표는 이동 방향, 흰 테두리는 방금 사격한 부대입니다. 멀리 보면 가까이 모인 소대를 부호 하나로 묶습니다.</p>';}
regWrap('manualHtml',8000,'nato-man',function(next){let h=next();try{h+=manSec('nato','나토 군대부호 읽기',`<div class="nleg">${natoLegendHtml()}</div>`);}catch(e){}return h;});
/* 관전에서는 한 세력에게만 뜻이 있는 꼬리표(사거리 밖·아군 시설·층·주공 화살 글자)를 지운다. 한 세력 시야로 볼 때는 추적·마지막 목격을 남긴다 */
regHook('occLabels',9990,'nato-clean',function(want){if(!natoOn()||!(typeof specOn==='function'&&specOn()))return;const all=awAll();
  for(const k of [...want.keys()])if(/^(unf_|umicro_|ownbase_|plan_|obj_lbl_|occ|kc)/.test(k)||(all&&/^(gh_|aw1|awt|ccp)/.test(k))||(NATO.isFar&&/^cal_/.test(k)))want.delete(k);});
/* 겹친 부호를 서로 밀어낸다. it=[{x,y,w,h}], fix=움직이지 않는 네모 [l,t,r,b]. ox·oy에 옮긴 만큼(최대 max) 적는다 */
function natoSpread(it,fix,max=46){for(const a of it){a.ox=0;a.oy=0;}
  for(let k=0;k<8;k++){let mv=0;for(let i=0;i<it.length;i++){const a=it[i];
      for(let j=i+1;j<it.length;j++){const b=it[j];let dx=b.x+b.ox-a.x-a.ox,dy=b.y+b.oy-a.y-a.oy;const px=(a.w+b.w)/2-Math.abs(dx),py=(a.h+b.h)/2-Math.abs(dy);if(px<=.5||py<=.5)continue;mv=1;
        if(px<py){const s=(dx||j-i)>0?px/2:-px/2;a.ox-=s;b.ox+=s;}else{const s=(dy||j-i)>0?py/2:-py/2;a.oy-=s;b.oy+=s;}}
      for(const f of fix){const cx=(f[0]+f[2])/2,cy=(f[1]+f[3])/2,py=(a.h+f[3]-f[1])/2-Math.abs(a.y+a.oy-cy);if(py<=.5||(a.w+f[2]-f[0])/2-Math.abs(a.x+a.ox-cx)<=.5)continue;mv=1;a.oy+=a.y+a.oy>=cy?py:-py;}
      a.ox=Math.max(-max,Math.min(max,a.ox));a.oy=Math.max(-max,Math.min(max,a.oy));}
    if(!mv)break;}return it;}
regWrap('v3UnitTag',9990,'nato',function(next,u){return natoOn()?natoTag(u):next(u);});

if(typeof document!=='undefined'){
  try{const m=localStorage.getItem(NATO.key);if(NATO.modes[m])NATO.mode=m;}catch(e){}
  {const _s=v3SyncLabels;v3SyncLabels=function(vs,vn){NATO.isFar=natoOn()&&!!V3.cs&&V3.cs.d>NATO.far;natoGroup(vs,vn);const r=_s.apply(this,arguments);const lab=$('#v3d-lab');if(lab){lab.classList.toggle('nato',natoOn());lab.classList.toggle('nfar',NATO.isFar);}document.body.classList.toggle('spec-all',specAll());return r;};}
  /* 소대 부호는 소대 가운데에, 묶인 부대의 부호는 숨긴다 */
  {const _p=v3PlaceLabels;v3PlaceLabels=function(){if(natoOn()&&V3.cs&&(V3.cs.d>NATO.far)!==NATO.isFar&&G){const vn=G.viewer;v3SyncLabels(G.fog?visSet(vn):null,vn);}
    const moved=[],hid=[];if(natoOn()&&NATO.isFar){
      for(const [id,P] of NATO.lead){const o=V3.uo.get(id);if(!o)continue;let x=0,y=0,z=0,n=0;for(const u of P.us){const q=V3.uo.get(u.id);if(!q)continue;x+=q.position.x;y=Math.max(y,q.position.y);z+=q.position.z;n++;}if(!n)continue;moved.push([o,o.userData.lab]);o.userData.lab=[x/n,y+.45,z/n];}
      for(const id of NATO.hide||[]){const l=V3.labels.get('u'+id);if(l){hid.push([l,'uid',l.uid]);l.uid=-1;}}}   // 없는 부대 번호 → 숨김, 겹침 계산에서도 빠진다
    try{return _p.apply(this,arguments);}finally{for(const [o,l] of moved)o.userData.lab=l;for(const [l,k,v] of hid)l[k]=v;}};}
  /* 이름표 겹침 정리: 거점 이름표는 예전대로, 부호는 숨기지 않고 옆으로 민다(조금씩 움직여 떨지 않게) */
  {const _d=lblDeclutter;lblDeclutter=function(){if(!natoOn())return _d();const hud=lblHud(),us=[],fix=[],cs=[];const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
      for(const o of V3.labels.values()){if(o.el.style.display==='none'||o.sx==null)continue;if(o.uid==null){cs.push(o);continue;}
        if(o._tight){o._tight=0;o.el.classList.remove('tight');}
        if(hud.some(b=>o.sx>b[0]&&o.sx<b[2]&&o.sy>b[1]&&o.sy<b[3])){o.el.style.display='none';continue;}us.push(o);}
      cs.sort((a,b)=>lblPri(a)-lblPri(b)||a.sz-b.sz);
      for(const o of cs){const [w,h]=lblSize(o),r=[o.sx-w/2-2,o.sy-h/2-2,o.sx+w/2+2,o.sy+h/2+2];if(hud.some(b=>hit(r,b))||fix.some(b=>hit(r,b))){o.el.style.display='none';continue;}fix.push(r);}
      const it=natoSpread(us.map(o=>({o,x:o.sx,y:o.sy,w:NATO.isFar?38:42,h:NATO.isFar&&!NATO.lead.has(o.uid)?38:46})),fix);
      for(const a of it){const o=a.o,k=o._ox==null?1:.18;o._ox=(o._ox||0)+(a.ox-(o._ox||0))*k;o._oy=(o._oy||0)+(a.oy-(o._oy||0))*k;
        o.el.style.transform=`translate(${(o.sx+o._ox).toFixed(1)}px,${(o.sy+o._oy).toFixed(1)}px) translate(-50%,-50%)`;}};}
  /* 3D 모형 보이기: 부호만 모드이거나 멀리 볼 때는 숨긴다. 기자 카메라·낮은 시점에서는 늘 보인다 */
  {const _f=v3Frame;v3Frame=function(){if(V3.G&&V3.G.units)V3.G.units.visible=!natoOn()||!!V3.press||!!V3.cine||(NATO.mode==='auto'&&!(V3.cs&&V3.cs.d>NATO.far));return _f.apply(this,arguments);};}
  const el=document.createElement('div');el.id='nato-leg';el.className='keyhelp';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','부호 범례');
  const leg=on=>{const o=on==null?el.hidden:on;if(o)el.innerHTML=`<div class="kh-h"><b>부호 범례</b><button class="ib" data-act="nato-leg" id="nl-x" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="kh-b nleg">${natoLegendHtml()}</div>`;el.hidden=!o;if(o){const x=$('#nl-x');if(x)x.focus();}};
  const init=()=>{const a=$('#app');if(a)a.appendChild(el);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  const next=()=>{const k=Object.keys(NATO.modes);natoSet(k[(k.indexOf(NATO.mode)+1)%k.length]);};
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="nato-leg"],[data-act="nato"]');if(!b)return;if(b.dataset.act==='nato')next();else leg();});
  window.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey||!G||G.boot||!$('#setup').hidden||V3.press)return;
    if(e.key==='Escape'&&!el.hidden){e.preventDefault();e.stopImmediatePropagation();leg(false);return;}
    if(e.key==='t'||e.key==='T')next();else if(e.key==='g'||e.key==='G')leg();},true);
  const st=document.createElement('style');st.id='nato-css';st.textContent=`
#v3d-lab.nato .v3u{position:absolute;flex-direction:column;gap:1px}
#v3d-lab.nato .v3u>.ns{display:block!important;position:relative;width:44px}
#v3d-lab.nato.nfar .v3u>:not(.ns),#v3d-lab.nato .v3u.tight>:not(.ns){display:none!important}
#v3d-lab.nato.nfar .nsv{width:36px;height:39px}#v3d-lab.nato.nfar .v3u>.ns{width:36px}#v3d-lab.nato.nfar .na{left:-18px;top:-14px}
#v3d-lab.nato .v3u{z-index:2}
body.spec-all #base-hud,body.spec-all #mm-leg{display:none!important}
#v3d-lab.nato .v3u.fol .ns{filter:drop-shadow(0 0 5px #fff)}
.nsv{display:block;width:44px;height:48px;overflow:visible;fill:none;stroke:#0b0f14;stroke-width:1.7;stroke-linejoin:round}
.nsv .fr{stroke-width:2}.nsv .hl{stroke:rgba(8,11,15,.55);stroke-width:4.5}.ns.hot .hl{stroke:#fff}
.nsv .k,.nsv .k *{fill:#0b0f14;stroke:none}
.nsv .t{fill:#0b0f14;stroke:none;font:800 9px/1 var(--font-d),sans-serif;text-anchor:middle}.nsv .t.b{font-size:12px}.nsv .t.m{font-size:7px}.nsv .t.h{font-size:9px;paint-order:stroke;stroke:rgba(255,255,255,.75);stroke-width:2.2px}
#v3d-lab .nsv .e,#v3d-lab .nsv>.k:last-child,#v3d-lab .nsv>.k:last-child *{filter:none}
#v3d-lab .nsv .e{stroke:#fff;stroke-width:1.5}#v3d-lab .nsv>.k:last-of-type{paint-order:stroke}
.na{position:absolute;left:-14px;top:-10px;width:72px;height:72px;fill:none;stroke:#fff;stroke-width:3;pointer-events:none;filter:drop-shadow(0 0 1.5px #000)}
.nb{display:block;width:28px;height:4px;margin:0 auto;background:rgba(0,0,0,.75);border:1px solid rgba(0,0,0,.7)}.nb s{display:block;height:100%}
.nd{display:block;text-align:center;font:700 10px/1.2 var(--font-m,monospace);color:#fff;text-shadow:0 0 3px #000,0 0 3px #000}
#nato-leg{width:min(640px,calc(100vw - 32px))}
.nleg .nl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:4px 10px}.nleg .nl li{display:flex;align-items:center;gap:8px;margin:0;padding:0;font-size:12.5px;line-height:1.3}
.nleg .nsv{width:42px;height:46px;flex:none;background:#77807a;border-radius:3px}.nleg small{display:block;opacity:.7}`;document.head.appendChild(st);}
