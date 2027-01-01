/* ===================== 관전 작전 지도: 양측의 진지와 전략을 실시간으로 =====================
   2026-12-31 "관전으로 바뀌었는데 양측의 진지와 전략이 어떻게 되는지 지도에 표시가 되었으면 좋겠어".
   - 작은 지도: 두 세력의 주공·조공 화살표와 지휘소·포병·보급 자리, 방어선을 함께 그린다(색 = 세력).
   - 작전 지도(B 키·관전 막대의 '작전 지도'): 전투가 돌아가는 채로 큰 지도를 편다. 부대 부호, 진지, 전선, 화살표와 양쪽 계획을 글로 보인다.
   - 땅 위 화살표(07zz7)는 양쪽 모두 볼 때 두 세력 것을 세력 색으로 그린다.
   계획은 AI가 실제로 세워 둔 것(G.plan)을 읽기만 한다. 규칙·난수는 건드리지 않는다. 한 세력 시야로 보면 그 세력 것만 보인다. */
const SM={on:false,R:[],t:-99,g:null,el:null,every:1.5,bt:-99,S:0,geo:null};
const smNats=()=>{const a=G.order.slice(0,2);return specOn()&&!specAll()?a.filter(n=>n===G.viewer):a;};
/* 진지: 부서지지 않은 시설과 방어 진지(가까운 것끼리 한 덩어리) */
const SM_FAC={toc:'지휘소',fbat:'포병',asp:'보급',farp:'헬기장',tel:'미사일'},SM_LINE={trench:1,sandbag:1,nest:1,wire:1,jersey:1,hedgehog:1};
function smSites(n){const F=(G.forts||[]).filter(f=>f.nat===n&&f.hp>0&&f.prog>=1),fac=F.filter(f=>SM_FAC[f.k]).map(f=>({k:f.k,x:f.x,z:f.z,mv:f.mv>(G.time||0)}));
  const L=F.filter(f=>SM_LINE[f.k]),pos=[];for(const f of L){let c=pos.find(p=>Math.hypot(p.x-f.x,p.z-f.z)<3);if(!c)pos.push(c={x:f.x,z:f.z,m:0,vx:0,vz:0});c.x=(c.x*c.m+f.x)/(c.m+1);c.z=(c.z*c.m+f.z)/(c.m+1);c.m++;c.vx+=Math.sin(f.ry||0);c.vz+=Math.cos(f.ry||0);}
  return {fac,pos:pos.filter(p=>p.m>=2)};}
/* 두 세력의 지금 계획과 진지. 1.5초에 한 번만 새로 읽는다 */
function smRead(force){const t=G.time||0;if(!force&&SM.g===G&&t>=SM.t&&t-SM.t<SM.every&&SM.vis===UI.specVis)return SM.R;SM.g=G;SM.t=t;SM.vis=UI.specVis;
  SM.R=smNats().filter(n=>G.nats[n]&&G.nats[n].alive!==false).map(n=>{const r=bpRead(n);r.arrows.forEach((a,j)=>{a.bend=(a.main?.1:j%2?-.16:.18)*(n?-1:1);a.sp=bpSpine(a);a.show=Math.hypot(a.to[0]-a.from[0],a.to[1]-a.from[1])>1.6;});r.site=smSites(n);r.pow=G.units.filter(u=>u.nat===n&&!u.dead).length;return r;});return SM.R;}
/* 시설 기호: 흰 테 사각형 안에 그림(깃발·포·상자·H) */
function smFac(g,x,y,k,c,s,mv){g.save();g.translate(x,y);g.globalAlpha=mv?.5:1;g.fillStyle='rgba(10,14,16,.86)';g.strokeStyle=c;g.lineWidth=Math.max(1,s*.16);g.beginPath();g.rect(-s,-s,s*2,s*2);g.fill();g.stroke();g.strokeStyle=g.fillStyle=c;g.lineWidth=Math.max(1,s*.2);g.beginPath();
  if(k==='toc'){g.moveTo(-s*.4,s*.65);g.lineTo(-s*.4,-s*.6);g.stroke();g.beginPath();g.moveTo(-s*.4,-s*.65);g.lineTo(s*.6,-s*.3);g.lineTo(-s*.4,s*.08);g.fill();}
  else if(k==='fbat'){g.arc(0,0,s*.42,0,7);g.fill();}
  else if(k==='asp'){g.rect(-s*.5,-s*.45,s,s*.9);g.moveTo(-s*.5,0);g.lineTo(s*.5,0);g.stroke();}
  else if(k==='farp'){g.moveTo(-s*.4,-s*.55);g.lineTo(-s*.4,s*.55);g.moveTo(s*.4,-s*.55);g.lineTo(s*.4,s*.55);g.moveTo(-s*.4,0);g.lineTo(s*.4,0);g.stroke();}
  else{g.moveTo(0,s*.6);g.lineTo(0,-s*.6);g.moveTo(-s*.4,-s*.15);g.lineTo(0,-s*.6);g.lineTo(s*.4,-s*.15);g.stroke();}
  g.restore();}
/* 방어 진지: 적 쪽을 향한 톱니 활(전술 부호의 진지선) */
function smPos(g,x,y,a,c,s){g.save();g.translate(x,y);g.rotate(a);g.strokeStyle='rgba(8,12,14,.75)';for(const w of [s*.42,s*.2]){g.lineWidth=Math.max(1,w);g.beginPath();g.arc(0,s*.55,s*1.25,-Math.PI*.82,-Math.PI*.18);for(let i=0;i<5;i++){const b=-Math.PI*(.78-i*.14);g.moveTo(Math.cos(b)*s*1.25,s*.55+Math.sin(b)*s*1.25);g.lineTo(Math.cos(b)*s*1.62,s*.55+Math.sin(b)*s*1.62);}g.stroke();g.strokeStyle=c;}g.restore();}
/* 한 장: to(x,z)→픽셀, w 화살표 두께, s 기호 크기, yaw 지도 돌림 */
function smPaint(g,R,to,w,s,yaw,S){const cl=q=>[Math.max(s*1.4,Math.min(S-s*1.4,q[0])),Math.max(s*1.4,Math.min(S-s*1.4,q[1]))];for(const r of R){const c=BP_C[r.n],foe=R.find(q=>q!==r)||{c:[N/2,N/2]};
    for(const a of r.arrows){if(!a.show)continue;g.lineWidth=Math.max(1,a.main?s*.26:s*.18);bpArrow(g,a.sp.map(p=>to(p[0],p[1])),a.main?w:w*.58,c,1,a.main?.34:.14,a.main?null:[s*.7,s*.45]);
      if(a.asm){const [x,y]=to(a.asm[0],a.asm[1]);g.strokeStyle=c;g.setLineDash([s*.6,s*.4]);g.beginPath();g.ellipse(x,y,w*1.7,w*1.2,0,0,7);g.stroke();g.setLineDash([]);}}
    const at=(x,z)=>Math.atan2(foe.c[0]-x,-(foe.c[1]-z))+yaw;
    for(const h of r.holds){const [x,y]=to(h.x,h.z);smPos(g,x,y,at(h.x,h.z),c,s*2.3);}
    for(const p of r.site.pos){const [x,y]=to(p.x,p.z);smPos(g,x,y,at(p.x,p.z),c,s*.95);}
    for(const f of r.site.fac){const [x,y]=cl(to(f.x,f.z));smFac(g,x,y,f.k,c,s,f.mv);}}}
{const _o=mmOverlay;mmOverlay=function(g){_o.apply(this,arguments);if(!specOn()||SM.on)return;const s=MM.px/176*4.2;g.save();smPaint(g,smRead(),mmTo,s*1.05,s,MM.yaw,MM.px);g.restore();};}
/* ---------- 큰 작전 지도 ---------- */
if(typeof document!=='undefined'){const st=document.createElement('style');st.textContent=`#sm{position:absolute;inset:0;z-index:4;background:rgba(9,13,15,.9);color:#e8ecef;font-family:var(--font-d);display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:22px;align-items:center;padding:calc(58px + env(safe-area-inset-top,0px)) 24px calc(76px + env(safe-area-inset-bottom,0px))}
#sm[hidden]{display:none}
#app.smon #actbar{z-index:6}#app.smon .mm,#app.smon #cam{visibility:hidden!important}
#sm-w{position:relative;cursor:crosshair}#sm-w canvas{position:absolute;inset:0;width:100%;height:100%}
#sm .u{position:absolute;left:0;top:0;pointer-events:none;will-change:transform}
#sm .u svg{display:block;transform:translate(-50%,-50%) scale(var(--u,.5))}
#sm .o{position:absolute;transform:translate(-50%,9px);pointer-events:none;font-size:11.5px;font-weight:600;white-space:nowrap;text-shadow:0 0 3px #0b1012,0 0 3px #0b1012,0 1px 2px #0b1012}
.sm-p{max-width:270px;max-height:100%;overflow:auto}#sm-l{justify-self:end}
.sm-p h3{margin:0;font-size:17px;color:var(--c)}
.sm-p p{margin:2px 0 10px;padding-bottom:9px;font-size:12.5px;color:#a8b4ba;border-bottom:1px solid color-mix(in srgb,var(--c) 45%,transparent)}
.sm-p ol{list-style:none;margin:0;padding:0}.sm-p li{font-size:14px;line-height:1.4;padding-bottom:8px}
.sm-p li em{font-style:normal;font-weight:600;color:var(--c);margin-right:7px}.sm-p li small{display:block;font-size:12px;color:#a8b4ba}
#sm-x{position:absolute;right:20px;top:calc(58px + env(safe-area-inset-top,0px));min-height:44px;padding:0 16px}
#sm-k{position:absolute;left:0;right:0;top:100%;margin-top:7px;display:flex;flex-wrap:wrap;gap:3px 13px;justify-content:center;font-size:11.5px;color:#a8b4ba}
#sm-k span{display:inline-flex;align-items:center;gap:4px}#sm-k canvas{position:static;width:18px;height:18px}
@media (max-width:899px){#sm{grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr;gap:60px 14px;padding-left:14px;padding-right:14px;align-items:start}#sm-w{grid-column:1/3;grid-row:1;justify-self:center}#sm-l{justify-self:start}.sm-p h3{font-size:15px}.sm-p li{font-size:12.5px;padding-bottom:5px}.sm-p li small{display:none}#sm-x{top:calc(8px + env(safe-area-inset-top,0px));right:14px}}
@media (max-width:899px) and (max-height:520px){#sm{grid-template-columns:auto 1fr 1fr;grid-template-rows:1fr;padding-top:50px;padding-bottom:60px}#sm-w{grid-column:1;grid-row:1}#sm-k{display:none}}`;document.head.appendChild(st);}
const smEsc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
function smLayout(){const W=innerWidth,H=innerHeight,wide=W>=900,land=!wide&&H<=520;const S=SM.S=Math.max(160,Math.round(wide?Math.min(H-216,W-560):land?H-120:Math.min(W-28,H*.5)));SM.w.style.width=SM.w.style.height=S+'px';SM.w.style.setProperty('--u',Math.max(.34,Math.min(.62,S/1250)).toFixed(2));bpBase(SM.bc,S);SM.bt=G.time||0;const d=Math.min(2,window.devicePixelRatio||1);SM.cv.width=SM.cv.height=Math.round(S*d);}
function smPanel(r,i){const f=r.site,ln=[];const cnt=k=>f.fac.filter(q=>q.k===k).length;const fac=Object.keys(SM_FAC).filter(cnt).map(k=>SM_FAC[k]+(cnt(k)>1?' '+cnt(k):''));
  ln.push(['진지',(fac.join(', ')||'시설 없음'),f.pos.length?`방어 진지 ${f.pos.length}곳`:'']);
  return `<h3>${smEsc(NATS[r.n].full)}</h3><p>${r.force.map(q=>q[0]+' '+q[1]).join(', ')||'남은 부대 없음'}</p><ol>${r.lines.concat(ln).map(l=>`<li><em>${smEsc(l[0])}</em>${smEsc(l[1])}<small>${smEsc(l[2])}</small></li>`).join('')}<li><em>지금</em>${smEsc(r.go)}</li></ol>`;}
function smDraw(){if(!SM.on)return;if(!G||!specOn()||BP.on){smOpen(false);return;}const S=SM.S,p=S/N,R=smRead(),g=SM.cv.getContext('2d'),d=SM.cv.width/S;if((G.time||0)-SM.bt>8||(G.time||0)<SM.bt){bpBase(SM.bc,S);SM.bt=G.time||0;}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,S,S);const to=(x,z)=>[x*p,z*p];
  const F=typeof frView==='function'?frView():null;if(F){g.imageSmoothingEnabled=false;g.globalAlpha=.9;g.drawImage(mmFrCanvas(F),0,0,S,S);g.globalAlpha=1;}
  smPaint(g,R,to,Math.max(4,S/105),Math.max(5,S/105),0,S);
  for(const o of G.objs){const [x,z]=to(o.c+.5,o.r+.5),q=G.map[o.r][o.c].owner,s=6;g.fillStyle=q!=null?BP_C[q]:'#dfe4e2';g.strokeStyle='#0c1113';g.lineWidth=1.5;g.beginPath();g.moveTo(x,z-s);g.lineTo(x+s,z);g.lineTo(x,z+s);g.lineTo(x-s,z);g.closePath();g.fill();g.stroke();}
  if(V3.cs){const s=V3.cs,[x,z]=to(s.x,s.z);g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.arc(x,z,7,0,7);g.moveTo(x,z);g.lineTo(x-Math.sin(s.yaw)*15,z-Math.cos(s.yaw)*15);g.stroke();}   // 지금 카메라가 보는 곳
  // 부대 부호
  const vis=smNats(),seenU=new Set();for(const u of G.units){if(u.dead||u.nat>1||!vis.includes(u.nat)&&!seen(u,G.viewer))continue;seenU.add(u.id);let e=SM.U.get(u.id);if(!e){e=document.createElement('div');e.className='u';e.innerHTML=natoSvg(u.nat,u.type);SM.w.appendChild(e);SM.U.set(u.id,e);}e.style.transform=`translate(${(u.x*p).toFixed(1)}px,${(u.z*p).toFixed(1)}px)`;}
  for(const [id,e] of SM.U)if(!seenU.has(id)){e.remove();SM.U.delete(id);}
  const h=R.map(smPanel);['l','r'].forEach((k,i)=>{const e=SM.el.querySelector('#sm-'+k),r=R[i];if(e._h===(h[i]||''))return;e._h=h[i]||'';e.innerHTML=e._h;if(r)e.style.setProperty('--c',BP_C[r.n]);});}
function smOpen(v){if(typeof document==='undefined')return;v=v==null?!SM.on:v;if(v===SM.on)return;if(v&&(!G||!specOn()||BP.on||G.boot&&!G.spec))return;SM.on=v;const ap=document.getElementById('app');if(ap)ap.classList.toggle('smon',v);
  if(!v){SM.el.hidden=true;clearInterval(SM.iv);if(typeof renderActbar==='function')renderActbar();return;}
  let el=SM.el;if(!el){el=SM.el=document.createElement('div');el.id='sm';el.setAttribute('role','region');el.setAttribute('aria-label','작전 지도');const host=MM.el&&MM.el.parentNode||document.body;host.appendChild(el);}
  el.innerHTML=`<section class="sm-p" id="sm-l"></section><div id="sm-w"><canvas></canvas><canvas></canvas><div id="sm-k">${[...Object.keys(SM_FAC),'pos'].map(k=>`<span><canvas width="36" height="36" data-k="${k}"></canvas>${SM_FAC[k]||'방어 진지'}</span>`).join('')}<span>굵은 화살표 주공</span><span>점선 화살표 조공</span></div></div><section class="sm-p" id="sm-r"></section><button class="btn" id="sm-x" type="button">3D로 돌아가기</button>`;
  for(const c of el.querySelectorAll('#sm-k canvas')){const g=c.getContext('2d');if(c.dataset.k==='pos')smPos(g,18,18,0,'#dfe4e2',9);else smFac(g,18,18,c.dataset.k,'#dfe4e2',13);}
  SM.w=el.querySelector('#sm-w');[SM.bc,SM.cv]=SM.w.querySelectorAll(':scope>canvas');SM.U=new Map();el.hidden=false;
  for(const o of G.objs){const e=document.createElement('div');e.className='o';e.textContent=o.name;e.style.left=((o.c+.5)/N*100)+'%';e.style.top=((o.r+.5)/N*100)+'%';SM.w.appendChild(e);}
  el.querySelector('#sm-x').addEventListener('click',()=>smOpen(false));
  // 지도를 누르면 그 자리의 3D로 간다
  SM.w.addEventListener('click',e=>{const b=SM.w.getBoundingClientRect();mmPick((e.clientX-b.left)/b.width*N,(e.clientY-b.top)/b.height*N,true);UI.specAuto=false;UI.follow=null;smOpen(false);});
  smLayout();smRead(true);smDraw();SM.iv=setInterval(smDraw,200);if(typeof renderActbar==='function')renderActbar();}
if(typeof document!=='undefined'){document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-act="stratmap"]'))smOpen();});
  document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest&&e.target.closest('input,select,textarea')||!G||!specOn())return;if(e.key==='b'||e.key==='B')smOpen();else if(e.key==='Escape'&&SM.on){e.preventDefault();e.stopImmediatePropagation();smOpen(false);}},true);
  if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('resize',()=>{if(SM.on)smLayout();});}
/* ---------- 땅 위 화살표: 양쪽을 다 볼 때는 두 세력 것을 세력 색으로 ---------- */
/* 가까이 내려가면 화살표와 발밑 고리는 옅어진다(장면을 가리지 않게) */
function smFade(){const d=V3.cs?V3.cs.d:20,k=Math.max(0,Math.min(1,(d-5)/9));if(V3.planG)V3.planG.traverse(m=>{const t=m.material;if(t){if(t.userData.o0==null)t.userData.o0=t.opacity;t.opacity=t.userData.o0*k;m.visible=k>.02;}});
  const r=.3+.65*Math.max(0,Math.min(1,(d-2)/7));if(SM.ro!==r){SM.ro=r;for(const [q,m] of V3.matc)if(/^rg\d+[vi]$/.test(q)&&m.isMaterial)m.opacity=r;}}
{const _s=v3PlanSync;v3PlanSync=function(){if(!G||!V3||!V3.on||!V3.T||!V3.scene)return;if(!specOn()||!specAll()){if(V3._planBoth){V3._planBoth='';V3._planSig='';}return _s.apply(this,arguments);}
  const R=smRead(),L=[];for(const r of R)for(const a of r.arrows)if(a.show&&L.length<8)L.push([r.n,a]);
  const sig='B'+L.map(([n,a])=>n+(a.main?'m':'s')+a.to.map(v=>v.toFixed(0))+a.from.map(v=>(v/2).toFixed(0))).join('|');if(V3._planBoth===sig)return;V3._planBoth=sig;V3._planSig=sig;
  if(V3.planG){V3.scene.remove(V3.planG);V3.planG.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});V3.planG=null;}
  if(!L.length)return;const g=new V3.T.Group();g.name='planArrows';V3.planG=g;V3.scene.add(g);for(const [n,a] of L)g.add(smRibbon(a.sp,BP_C[n],a.main));};}
/* 땅을 따라가는 띠 하나(그림 한 번): 끝이 화살촉 */
function smRibbon(P,col,main){const T=V3.T,w=main?.2:.11,pos=[],idx=[],n=P.length,y=(x,z)=>(typeof v3TopAt==='function'?v3TopAt(x,z):0)+.075;const Q=[];for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;Q.push([P[i][0],P[i][1],-(b[1]-a[1])/d,(b[0]-a[0])/d]);}
  const h=Math.max(2,n-3);for(let i=0;i<=h;i++){const [x,z,nx,nz]=Q[i],k=w*(.6+.4*i/h);for(const s of [-1,1]){const X=x+nx*k*s,Z=z+nz*k*s;pos.push(X,y(X,Z),Z);}if(i<h&&(main||i%3!==2)){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}}
  {const [x,z,nx,nz]=Q[h],e=Q[n-1],b=pos.length/3;for(const [X,Z] of [[x+nx*w*2.3,z+nz*w*2.3],[x-nx*w*2.3,z-nz*w*2.3],[e[0],e[1]]])pos.push(X,y(X,Z)+.004,Z);idx.push(b,b+1,b+2);}
  const G3=new T.BufferGeometry();G3.setAttribute('position',new T.Float32BufferAttribute(pos,3));G3.setIndex(idx);const m=new T.Mesh(G3,new T.MeshBasicMaterial({color:col,transparent:true,opacity:main?.42:.3,depthWrite:false,side:T.DoubleSide}));m.renderOrder=2;return m;}
if(typeof v3AnimUnits==='function'){const _a=v3AnimUnits;v3AnimUnits=function(){const r=_a.apply(this,arguments);if(specOn())smFade();return r;};}
