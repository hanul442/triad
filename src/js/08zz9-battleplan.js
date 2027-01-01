/* ===================== 시작 전 작전 계획: 2D 지도 → 3D 자동 연출 =====================
   2026-12-31 "시작전에 AI가 전투 계획을 2d에서 세우고 3d 카메라 자동연출로 넘어가는 식으로 해줘".
   관전을 시작하면 게임을 멈춘 채 위에서 본 작전 지도를 펴고, 두 AI가 실제로 세운 첫 계획(06i-plan의 G.plan)을 차례로 그린다:
   부대 배치 → 후보 거점 견주기 → 주공 → 조공·방어 → 작전 개시. 그다음 지도가 주공 자리로 파고들며 같은 자리·같은 방향의 3D 카메라로 이어지고, 자동 연출이 넘겨받는다.
   계획은 꾸며 낸 것이 아니다: AI가 계획을 세우는 처음 1초 남짓을 먼저 돌려(평소와 똑같은 틱) 그 결과를 읽기만 한다. 규칙·난수는 건드리지 않는다.
   건너뛰기: 단추, Space·Enter·Esc. 움직임 줄이기 설정이면 다 그린 지도를 잠깐 보여 주고 바로 넘어간다. */
const BP={on:false,off:false,ticks:15,T:{unit:[.9,1.4],a:[2.3,6.4],go:10.5,dive:11.6,end:14.2}};
const BP_C=['#6fa8ff','#ff7a6e'];
const bpEase=k=>{k=Math.max(0,Math.min(1,k));return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;};
const bpOut=k=>1-Math.pow(1-Math.max(0,Math.min(1,k)),3);
/* AI 계획을 화면에 그릴 모양으로 읽는다(순수 함수: 시험이 이것을 본다) */
function bpRead(n){const P=G.plan&&G.plan[n],us=G.units.filter(u=>u.nat===n&&!u.dead);const cen=a=>a.length?[a.reduce((s,q)=>s+q.x,0)/a.length,a.reduce((s,q)=>s+q.z,0)/a.length]:null;
  const cls=k=>us.filter(k).length,fly=u=>!!UT[u.type].fly,ind=u=>!!UT[u.type].ind;
  const sea=()=>{if(n||!landOn())return null;const d=depotOf(0);return [d.x,d.z];};   // 상륙 전에는 해변에서 출발
  const R={n,c:cen(us.filter(u=>!fly(u)))||sea()||[N/2,N/2],cand:[],arrows:[],holds:[],next:null,lines:[]};
  R.force=[['보병',cls(u=>UT[u.type].cls==='inf'&&!ind(u))],['기갑·차량',cls(u=>UT[u.type].cls==='veh'&&!fly(u)&&!ind(u))],['화력 지원',cls(ind)],['항공',cls(fly)]].filter(x=>x[1]);
  const T=P&&P.T||[],want=P&&P.want||[];const gs=P&&typeof planGroups==='function'?planGroups(n):[];
  const main=T.find(x=>x.id===P.main)||T.find(x=>want.includes(x.id))||null;
  R.cand=T.filter(x=>x.k!=='res').map(x=>({x:x.x,z:x.z}));
  const by=new Map();for(const g of gs){const id=P.a&&P.a[g.id],x=T.find(q=>q.id===id)||main;if(!x)continue;if(!by.has(x.id))by.set(x.id,[]);by.get(x.id).push(g);}
  const use=T.filter(x=>x===main||want.includes(x.id)||P.a&&Object.values(P.a).includes(x.id));if(main){use.splice(use.indexOf(main),1);use.unshift(main);}
  for(const x of use.slice(0,5)){const g=by.get(x.id),from=g&&g.length?cen(g):R.c,mn=x===main;
    if(x.k==='def'){R.holds.push({x:x.x,z:x.z,name:planName(x)});if(R.lines.length<4)R.lines.push([mn?'중점 방어':'방어',planName(x),x.why||'']);continue;}
    R.arrows.push({main:mn,from,to:[x.x,x.z],asm:x.asm&&!x.go?x.asm:null,name:planName(x)});R.lines.push([mn?'주공':x.flank?'조공(측면)':'조공',planName(x),x.why||'']);}
  // 다음에 노릴 곳: 계획 점수가 그다음으로 높은 공격 목표
  if(main&&main.k==='atk'){const nx=T.filter(x=>x.k==='atk'&&!use.includes(x)&&x.sc!=null).sort((a,b)=>b.sc-a.sc)[0];if(nx){R.next={from:[main.x,main.z],to:[nx.x,nx.z],name:planName(nx)};R.lines.push(['다음 후보',planName(nx),'점수가 두 번째로 높은 거점']);}}
  if(!main){for(const o of G.objs)if(G.map[o.r][o.c].owner===n)R.holds.push({x:o.c+.5,z:o.r+.5,name:o.name});
    R.lines.push(R.holds.length?['방어',`거점 ${R.holds.length}곳`,'현 위치에서 거점 확보']:['정찰',NATS[n].edge||'','목표를 찾으며 전진']);}
  R.focus=R.arrows.length?R.arrows[0].from:R.c;R.go=main&&main.k==='atk'&&main.asm&&!main.go?'집결지에 모인 뒤 공격':main&&main.k==='atk'?'즉시 전진':'방어 준비';
  return R;}
/* 첫 계획이 나올 때까지 평소 틱을 돌린다 */
function bpCompute(){for(let i=0;i<BP.ticks;i++){if(G.over)break;if(G.order.every(n=>G.plan&&G.plan[n]&&G.plan[n].t>-90))break;rtTick(.1);}return G.order.slice(0,2).map(bpRead);}
/* 화살표 등뼈: 출발 → (집결지) → 목표, 살짝 휜 곡선 위의 점들 */
function bpSpine(a){const [x0,z0]=a.from,[x1,z1]=a.to,dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz)||1,b=(a.bend||0)*L,mx=(a.asm?a.asm[0]:(x0+x1)/2)-dz/L*b,mz=(a.asm?a.asm[1]:(z0+z1)/2)+dx/L*b;const P=[],n=36;
  const e=Math.max(.5,1-1.1/L);for(let i=0;i<=n;i++){const t=i/n*e,u=1-t;P.push([u*u*x0+2*u*t*mx+t*t*x1,u*u*z0+2*u*t*mz+t*t*z1]);}return P;}
{const h=(typeof document!=='undefined');if(h){const st=document.createElement('style');st.textContent=`#bp{position:fixed;inset:0;z-index:18;background:#0e1417;color:#e8ecef;overflow:hidden;font-family:var(--font-d);user-select:none;-webkit-user-select:none}
#bp[hidden]{display:none}
#bp-sheet{position:absolute;transform-origin:0 0;will-change:transform}
#bp-sheet canvas{position:absolute;inset:0;width:100%;height:100%}
#bp-sheet .bu{position:absolute;transform:translate(-50%,-50%) scale(var(--u,.6));opacity:0;transition:opacity .3s}
#bp-sheet .bu.on{opacity:1}
#bp-sheet .bl{position:absolute;transform:translate(-50%,10px);font-size:11.5px;font-weight:600;white-space:nowrap;color:#eef2f3;text-shadow:0 0 3px #0b1012,0 0 3px #0b1012,0 1px 2px #0b1012;opacity:0;transition:opacity .35s}
#bp-sheet .bl.on{opacity:1}
#bp-hd{position:absolute;left:24px;top:calc(18px + env(safe-area-inset-top,0px));max-width:min(270px,60vw)}
#bp-hd b{display:block;font-size:21px;line-height:1.25;letter-spacing:-.01em}
#bp-hd span{display:block;margin-top:4px;font-size:12.5px;color:#a8b4ba}
.bp-p{position:absolute;width:250px;opacity:0;transition:opacity .45s}
.bp-p.on{opacity:1}
.bp-p h3{margin:0 0 2px;font-size:16px;color:var(--c)}
.bp-p .f{font-size:12.5px;color:#a8b4ba;margin:0 0 10px;padding-bottom:9px;border-bottom:1px solid color-mix(in srgb,var(--c) 45%,transparent)}
.bp-p ol{list-style:none;margin:0;padding:0}
.bp-p li{padding:0 0 9px;font-size:14px;line-height:1.4;opacity:0;transform:translateY(5px);transition:opacity .35s,transform .35s}
.bp-p li.on{opacity:1;transform:none}
.bp-p li em{font-style:normal;color:var(--c);font-weight:600;margin-right:7px}
.bp-p li small{display:block;font-size:12px;color:#a8b4ba}
#bp-l{left:24px;top:50%;transform:translateY(-50%)}#bp-r{right:24px;top:50%;transform:translateY(-50%)}
#bp-go{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:clamp(30px,6vw,56px);font-weight:700;letter-spacing:-.02em;opacity:0;text-shadow:0 2px 24px #000,0 0 6px #000;pointer-events:none}
#bp-skip{position:absolute;right:20px;bottom:calc(18px + env(safe-area-inset-bottom,0px));min-height:44px;padding:0 18px}
#bp.dive #bp-hd,#bp.dive .bp-p,#bp.dive #bp-skip{opacity:0;transition:opacity .3s;pointer-events:none}
@media (max-width:899px){#bp-hd{left:16px}#bp-hd b{font-size:18px}.bp-p{width:calc(50% - 24px)}.bp-p li{font-size:13px;padding-bottom:6px}.bp-p li small{display:none}#bp-l{left:16px;top:auto;transform:none}#bp-r{right:16px;top:auto;transform:none}#bp-l,#bp-r{top:var(--pt)}}
@media (max-width:899px) and (max-height:520px){.bp-p{width:26vw}#bp-l,#bp-r{top:74px}#bp-l{max-width:200px}}
@media (prefers-reduced-motion:reduce){#bp *{transition:none!important}}`;document.head.appendChild(st);}}
/* 지형 바탕: 옅은 야전 지도 */
function bpBase(c,S){const dpr=Math.min(2,window.devicePixelRatio||1);c.width=c.height=Math.round(S*dpr);const g=c.getContext('2d'),P=S*dpr/N;g.fillStyle='#29332f';g.fillRect(0,0,c.width,c.width);
  const col={road:'#56605f',plaza:'#3d4745',park:'#2f4034',rubble:'#4b463b',water:'#234657',rail:'#3a3f3e'};
  for(let r=0;r<N;r++)for(let q=0;q<N;q++){const x=G.map[r][q];let k=x.t==='bldg'?null:x.br?'#6a706c':x.dirt||x.crop||x.wild||x.mead?'#354234':col[x.t]||'#33403a';
    if(k){if(G.elv&&typeof v3TY==='function'&&x.t!=='water'&&x.t!=='road'){g.fillStyle=k;g.fillRect(q*P,r*P,P+.6,P+.6);const a=v3TY(q+.2,r+.2),b=v3TY(q+.8,r+.8),s=Math.max(-.3,Math.min(.3,(b-a)*.9));k=s>0?`rgba(0,0,0,${s.toFixed(2)})`:`rgba(255,255,240,${(-s*.6).toFixed(2)})`;}
      g.fillStyle=k;g.fillRect(q*P,r*P,P+.6,P+.6);}}
  // 건물: 그림자 한 번, 몸통 한 번(이웃한 칸은 한 덩어리로 보인다)
  g.fillStyle='rgba(0,0,0,.38)';for(let r=0;r<N;r++)for(let q=0;q<N;q++){const x=G.map[r][q];if(x.t==='bldg'){const h=Math.min(.55,.12+(x.f||1)*.05);g.fillRect((q+.08+h)*P,(r+.08+h)*P,P*.86,P*.86);}}
  for(let r=0;r<N;r++)for(let q=0;q<N;q++){const x=G.map[r][q];if(x.t!=='bldg')continue;const l=108+Math.min(8,x.f||1)*9;g.fillStyle=`rgb(${l},${l+3},${l-3})`;const m=(a,b)=>inb(a,b)&&G.map[a][b].t==='bldg'?0:.07;const a=m(r,q-1),b=m(r-1,q);g.fillRect((q+a)*P,(r+b)*P,P*(1-a-m(r,q+1))+.5,P*(1-b-m(r+1,q))+.5);}
  // 좌표 격자
  const st=N>70?10:5;g.strokeStyle='rgba(205,220,215,.13)';g.lineWidth=dpr;g.beginPath();for(let i=0;i<=N;i+=st){g.moveTo(i*P,0);g.lineTo(i*P,N*P);g.moveTo(0,i*P);g.lineTo(N*P,i*P);}g.stroke();
  g.fillStyle='rgba(215,226,222,.5)';g.font=`${10*dpr}px "IBM Plex Mono",monospace`;for(let i=st;i<N;i+=st){g.fillText(String(i).padStart(2,'0'),i*P+3*dpr,11*dpr);g.fillText(String(i).padStart(2,'0'),3*dpr,i*P-3*dpr);}}
/* 두 줄 화살표(공격 축선). k = 자란 정도 */
function bpArrow(g,P,w,c,k,fill,dash){const n=P.length,m=Math.max(1,(n-1)*k),e=Math.floor(m),pts=P.slice(0,e+1);if(e<n-1){const a=P[e],b=P[e+1],f=m-e;pts.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);}if(pts.length<2)return;
  let L=0;const len=[0];for(let i=1;i<pts.length;i++)len.push(L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const hd=Math.min(L*.6,w*2.1),A=[],B=[];let hx=0,hz=0;
  for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;hx=(b[0]-a[0])/d;hz=(b[1]-a[1])/d;if(len[i]>L-hd)continue;const t=w*(.55+.45*len[i]/L);A.push([pts[i][0]-hz*t,pts[i][1]+hx*t]);B.push([pts[i][0]+hz*t,pts[i][1]-hx*t]);}
  const q=pts[pts.length-1],bx=q[0]-hx*hd,bz=q[1]-hz*hd,ww=w*1.95;g.beginPath();g.moveTo(A.length?A[0][0]:bx,A.length?A[0][1]:bz);for(const p of A)g.lineTo(p[0],p[1]);g.lineTo(bx-hz*w,bz+hx*w);g.lineTo(bx-hz*ww,bz+hx*ww);g.lineTo(q[0],q[1]);g.lineTo(bx+hz*ww,bz-hx*ww);g.lineTo(bx+hz*w,bz-hx*w);for(const p of B.reverse())g.lineTo(p[0],p[1]);g.closePath();
  if(fill){g.globalAlpha=fill;g.fillStyle=c;g.fill();g.globalAlpha=1;}g.setLineDash(dash||[]);g.lineJoin='round';g.strokeStyle='rgba(8,12,14,.7)';g.lineWidth+=2;g.stroke();g.lineWidth-=2;g.strokeStyle=c;g.stroke();g.setLineDash([]);}
/* 매 화면: t초의 그림 */
function bpDraw(t){const c=BP.cv,g=c.getContext('2d'),dpr=c.width/BP.S,p=BP.S/N;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,BP.S,BP.S);const at=q=>[q[0]*p,q[1]*p],w=Math.max(4,BP.S/95);
  // 거점
  const o1=bpOut((t-.5)/.6);g.globalAlpha=o1;for(const o of G.objs){const [x,z]=at([o.c+.5,o.r+.5]),q=G.map[o.r][o.c].owner,s=5.5;g.fillStyle=q!=null?BP_C[q]:'#dfe4e2';g.strokeStyle='#0c1113';g.lineWidth=1.5;g.beginPath();g.moveTo(x,z-s);g.lineTo(x+s,z);g.lineTo(x,z+s);g.lineTo(x-s,z);g.closePath();g.fill();g.stroke();}g.globalAlpha=1;
  BP.R.forEach((R,i)=>{const s=t-BP.T.a[i],col=BP_C[R.n];if(s<0)return;
    // 후보 견주기: 후보마다 테가 차례로 좁혀 든다
    if(s<1.9)R.cand.forEach((q,j)=>{const k=(s-j*.09)/.7;if(k<=0||k>=1.6)return;const [x,z]=at([q.x,q.z]);g.globalAlpha=Math.min(1,k*3)*(k>1?Math.max(0,1-(k-1)/.6):1)*.9;g.strokeStyle=col;g.lineWidth=1.6;g.beginPath();g.arc(x,z,10+14*(1-bpOut(k)),0,7);g.stroke();
      const [a,b]=at(R.c);g.globalAlpha*=.28;g.beginPath();g.moveTo(a,b);g.lineTo(x,z);g.stroke();g.globalAlpha=1;});
    R.arrows.forEach((a,j)=>{const k=bpEase((s-(a.main?1.5:2.5+j*.15))/1.3);if(k<=0)return;const S=a.sp||(a.sp=bpSpine(a)),glow=t>BP.T.go?.18*Math.max(0,1-(t-BP.T.go)/.8):0;g.lineWidth=a.main?2.4:1.8;bpArrow(g,S.map(at),a.main?w:w*.58,col,k,(a.main?.3:.12)+glow);
      if(a.asm){const [x,z]=at(a.asm);g.globalAlpha=k;g.strokeStyle=col;g.setLineDash([5,4]);g.lineWidth=1.6;g.beginPath();g.ellipse(x,z,w*2.2,w*1.5,0,0,7);g.stroke();g.setLineDash([]);g.globalAlpha=1;}
      if(k>.8){const [x,z]=at(a.to),r=bpOut((k-.8)/.2);g.globalAlpha=r;g.strokeStyle=col;g.lineWidth=2.2;g.beginPath();g.arc(x,z,12+(1-r)*16,0,7);g.stroke();g.globalAlpha=1;}});
    for(const h of R.holds){const k=bpOut((s-1.6)/.7);if(k<=0)continue;const [x,z]=at([h.x,h.z]);g.globalAlpha=k;g.strokeStyle=col;g.lineWidth=2.4;g.beginPath();g.arc(x,z,14,0,7);g.stroke();for(let a=0;a<12;a++){const b=a*Math.PI/6;g.beginPath();g.moveTo(x+Math.cos(b)*14,z+Math.sin(b)*14);g.lineTo(x+Math.cos(b)*18,z+Math.sin(b)*18);g.stroke();}g.globalAlpha=1;}
    if(R.next){const k=bpEase((s-3)/.8);if(k>0){const a=at(R.next.from),b=at(R.next.to);g.strokeStyle=col;g.globalAlpha=.75;g.lineWidth=1.6;g.setLineDash([6,5]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k);g.stroke();if(k>=1){g.beginPath();g.arc(b[0],b[1],9,0,7);g.stroke();}g.setLineDash([]);g.globalAlpha=1;}}});}
function bpLayout(){const W=innerWidth,H=innerHeight,el=BP.el,wide=W>=900,land=!wide&&H<=520;const S=BP.S=Math.round(wide?Math.min(H*.94,W-580):land?H-24:Math.min(W-32,H-330));BP.x=Math.round((W-S)/2);BP.y=wide||land?Math.round((H-S)/2):Math.min(92,H-S-240);
  const sh=BP.sh;sh.style.width=sh.style.height=S+'px';BP.tf(1,BP.x,BP.y);el.style.setProperty('--pt',BP.y+S+14+'px');sh.style.setProperty('--u',Math.max(.42,Math.min(.8,S/1000)).toFixed(2));bpBase(BP.bc,S);const d=Math.min(2,window.devicePixelRatio||1);BP.cv.width=BP.cv.height=Math.round(S*d);}
/* 부대 부호: 가까이 겹치면 서로 조금 밀어 놓는다 */
function bpUnits(){const L=G.units.filter(u=>!u.dead&&u.nat<2).map(u=>({u,x:u.x,z:u.z})),D=N*.056,cl=v=>Math.max(N*.025,Math.min(N*.975,v));for(let k=0;k<30;k++)for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>=D)continue;if(d<.01){dx=Math.cos(i+j);dz=Math.sin(i+j);d=1;}const m=(D-Math.hypot(b.x-a.x,b.z-a.z))/2;a.x-=dx/d*m;a.z-=dz/d*m;b.x+=dx/d*m;b.z+=dz/d*m;a.x=cl(a.x);a.z=cl(a.z);b.x=cl(b.x);b.z=cl(b.z);}
  return L.map(q=>`<div class="bu" data-n="${q.u.nat}" style="left:${(cl(q.x)/N*100).toFixed(2)}%;top:${(cl(q.z)/N*100).toFixed(2)}%">${natoSvg(q.u.nat,q.u.type)}</div>`).join('');}
function bpStart(){if(BP.off||typeof document==='undefined'||!G||G.over||!specOn())return false;bpEnd();
  let R;try{R=bpCompute();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));return false;}if(G.over)return false;
  R.forEach((r,i)=>r.arrows.forEach((a,j)=>{a.bend=(a.main?.12:j%2?-.2:.24)*(i?-1:1);}));
  let el=document.getElementById('bp');if(!el){el=document.createElement('div');el.id='bp';el.setAttribute('role','dialog');el.setAttribute('aria-label','작전 계획');(document.getElementById('app')||document.body).appendChild(el);el.addEventListener('click',e=>{if(e.target.id==='bp-skip')bpSkip();});}
  const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const pan=(r,i)=>`<section class="bp-p" id="bp-${i?'r':'l'}" style="--c:${BP_C[r.n]}"><h3>${esc(NATS[r.n].full)}</h3><p class="f">${r.force.map(f=>f[0]+' '+f[1]).join(', ')}</p><ol>${r.cand.length>1?`<li>거점 ${r.cand.length}곳을 견줍니다</li>`:''}${r.lines.map(l=>`<li><em>${esc(l[0])}</em>${esc(l[1])}<small>${esc(l[2])}</small></li>`).join('')}<li><em>개시</em>${esc(r.go)}</li></ol></section>`;
  const names=new Map();for(const r of R){for(const a of r.arrows)names.set(a.name,[a.to[0],a.to[1],r.n]);for(const h of r.holds)names.set(h.name,[h.x,h.z,r.n]);if(r.next&&!names.has(r.next.name))names.set(r.next.name,[...r.next.to,r.n]);}
  el.innerHTML=`<div id="bp-sheet"><canvas></canvas><canvas></canvas>${bpUnits()}${[...names].map(([k,v])=>`<div class="bl" data-n="${v[2]}" style="left:${(v[0]/N*100).toFixed(2)}%;top:${(v[1]/N*100).toFixed(2)}%">${esc(k)}</div>`).join('')}</div><div id="bp-hd"><b>작전 계획</b><span>${esc(specMapName())}</span></div>${R.map(pan).join('')}<div id="bp-go">작전 개시</div><button class="btn" id="bp-skip" type="button">건너뛰기</button>`;
  const cs=el.querySelectorAll('canvas');Object.assign(BP,{on:true,dive:false,el,sh:el.querySelector('#bp-sheet'),bc:cs[0],cv:cs[1],R,t:0,last:0,raf:0,G,still:typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches});
  BP.tf=(k,x,y)=>{BP.sh.style.transform=`translate(${x}px,${y}px) scale(${k})`;};el.className='';el.hidden=false;el.style.opacity='0';G.paused=true;UI.specAuto=true;UI.follow=null;bpLayout();requestAnimationFrame(bpTick);const b=el.querySelector('#bp-skip');b.focus({preventScroll:true});return true;}
const bpShow=(q,on)=>{for(const e of BP.el.querySelectorAll(q))e.classList.toggle('on',on);};
/* 3D 카메라: 지도와 같은 자리를 곧장 내려다보다가 비스듬히 내려앉는다 */
function bpCam(k){const s=V3.cs;if(!s)return;const e=bpEase(k),f=BP.R[0].focus,fov=(V3.cam&&V3.cam.fov||42)*Math.PI/180,cl=v=>Math.max(N*.1,Math.min(N*.9,v)),x=cl(f[0]),z=cl(f[1]);BP.fx=x;BP.fz=z;
  const d0=innerHeight/(BP.S*BP.z1/N)/(2*Math.tan(fov/2));s.x=s.gx=x;s.z=s.gz=z;s.d=s.gd=d0+(11-d0)*e;s.pitch=1.55+(.42-1.55)*e;s.yaw=s.gyaw=-.5*e*e;s.ly=0;}
function bpTick(now){if(!BP.on)return;if(G!==BP.G){bpEnd();return;}requestAnimationFrame(bpTick);const dt=BP.last?Math.min(.05,(now-BP.last)/1000):0;BP.last=now;const T=BP.T;
  if(BP.still){BP.t+=dt;bpDraw(T.go);bpShow('.bu,.bl,.bp-p,.bp-p li',true);BP.el.style.opacity='1';if(BP.t>7)bpSkip();return;}
  const t=BP.t+=dt;if(!BP.dive){BP.el.style.opacity=String(Math.min(1,t/.5));bpDraw(t);
    BP.R.forEach((R,i)=>{const s=t-T.a[i];bpShow(`.bu[data-n="${R.n}"]`,t>T.unit[i]);bpShow('#bp-'+(i?'r':'l'),t>T.unit[i]+.3);bpShow(`.bl[data-n="${R.n}"]`,s>2.4);const li=BP.el.querySelectorAll(`#bp-${i?'r':'l'} li`);li.forEach((e,j)=>e.classList.toggle('on',s>(R.cand.length>1&&j===0?.1:1.6+(j-1)*.55)));});
    const go=(t-T.go)/(T.dive-T.go+.2);const ge=BP.el.querySelector('#bp-go');ge.style.opacity=String(go<=0?0:Math.min(1,go*4)*(go>.75?Math.max(0,1-(go-.75)*4):1));ge.style.transform=`translate(-50%,-50%) scale(${(1.12-.12*bpOut(go*2)).toFixed(3)})`;
    if(t>=T.dive){BP.dive=true;BP.z1=Math.max(3,N/20);BP.el.classList.add('dive');if(V3.on)bpCam(0);}return;}
  {const ge=BP.el.querySelector('#bp-go');ge.style.opacity=String(Math.max(0,1-(t-T.dive)/.35));}
  const k=(t-T.dive)/(T.end-T.dive),z=bpEase(k/.42),K=Math.pow(BP.z1,z),p=BP.S/N,fx=(BP.fx??N/2)*p,fz=(BP.fz??N/2)*p,cx=BP.x+fx+(innerWidth/2-BP.x-fx)*z,cy=BP.y+fz+(innerHeight/2-BP.y-fz)*z;
  BP.tf(K,cx-fx*K,cy-fz*K);BP.el.style.opacity=String(1-bpEase((k-.24)/.24));if(V3.on)bpCam((k-.34)/.66);if(k>.4&&G.paused)G.paused=false;if(k>=1)bpEnd();}
/* 끝: 화면을 걷고 게임을 돌린다. 자동 연출이 카메라를 넘겨받는다 */
function bpEnd(){if(!BP.on)return;const g=BP.G;BP.on=BP.dive=false;if(BP.el){BP.el.hidden=true;BP.el.innerHTML='';}if(G===g){G.paused=false;UI.specAuto=true;UI.specHotT=0;}
  if(typeof FAST==='object'&&FAST.m)FAST.m.warm=0;if(typeof renderActbar==='function')renderActbar();}
function bpSkip(){if(!BP.on)return;const s=V3.cs;if(s&&V3.on){const f=BP.R[0].focus;s.x=s.gx=f[0];s.z=s.gz=f[1];s.d=s.gd=11;s.pitch=.42;}bpEnd();}
if(typeof specBegin==='function'){const _b=specBegin;specBegin=function(){const r=_b.apply(this,arguments);bpStart();return r;};}
{const _c=specCam;specCam=function(){if(BP.on)return;return _c.apply(this,arguments);};}
/* 지도가 화면을 덮은 동안 3D는 처음(셰이더 준비)과 끝에만 그린다: 느린 컴퓨터에서도 지도 그림이 끊기지 않게 */
if(typeof v3Frame==='function'){const _f=v3Frame;v3Frame=function(now){if(BP.on&&!BP.dive&&BP.t>.25&&BP.t<BP.T.dive-.25&&V3.on){V3.last=now;requestAnimationFrame(typeof fastRaf==='function'?fastRaf:v3Frame);return;}return _f.apply(this,arguments);};}
if(typeof document!=='undefined'){document.addEventListener('keydown',e=>{if(!BP.on||e.ctrlKey||e.metaKey||e.altKey||e.key==='Tab'||e.key==='Shift')return;e.stopImmediatePropagation();if(e.key===' '||e.key==='Enter'||e.key==='Escape'){e.preventDefault();bpSkip();}},true);
  if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('resize',()=>{if(BP.on&&!BP.dive)bpLayout();});}
