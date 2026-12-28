/* ===================== 교범 교리 3차(06c4): 방어 사격 통제·저격 대응·근접 수류탄·전차 보호·사격 중 처치 =====================
   "교범교리대로 또또 크게 손봐죠". 06c3(소대 전투 훈련 9가지)과 05zd(전투 습관 9가지)에 아직 없던 교범 행동.
   근거(2026-12 최신판 기준): ATP 3-21.8(2024.01: 방어의 교전 기준·사격 개시 통제, 최후 저지 사격(FPF), 예비·보조 진지,
   분대 사격 통제·표적 지정 — 예전 FM 3-21.8 5장 내용), TC 3-22.10 저격수(대저격: 엄폐·연막·집중 응사), FM 3-23.30(수류탄: 엄폐 뒤·창 안 적),
   ATP 3-21.71(2024.10)/ATP 3-20.15(2025.07)(전차와 보병: 보병은 전차를 노리는 대전차 화기를 먼저 잡는다),
   CoTCCC TCCC 지침 2026.05.01(사격 중 처치: 먼저 응사·엄폐, 지혈대만, 본 처치는 사격이 잦아든 뒤 — 06c6-tccc가 바깥에서 덮어씀).
   1) 사격 개시 통제: 아직 들키지 않고 자리 잡은 AI 보병(이동 없음, 최근 맞거나 쏜 적 없음)은 다가오는 적 보병이 사거리
      85%(교전 기준선, D3.init.k) 안에 들 때까지 쏘지 않고 기다린다. 옆 아군이 쏘기 시작했거나 3초(D3.init.max)가 지나면 바로 쏜다.
      (기다렸다 쏘는 첫 사격은 05zd 매복 보너스를 그대로 받는다.)
   2) 최후 저지 사격: 적 보병이 우리 멈춰 선 부대 2.5칸(약 30m) 안으로 뛰어들면, 근처(7칸) 기관총은 그 적을 먼저 쏜다.
   3) 예비 진지: 한자리에서 15초 넘게 싸우다 그 자리에서 힘의 25% 넘게 잃은 AI 기관총·보병 분대는 위협 쪽을 가리는
      0.8~1.6칸 옆 엄폐로 옮긴다(30초에 한 번, 건물·고수 명령 부대는 그대로).
   4) 저격 대응: 저격을 맞은 세력은 그 저격수 자리를 30초 동안 안다. 10칸 안에서 저격수를 쏠 수 있는 부대는 그를 먼저 쏘고,
      맞은 분대는 연막을 쳐 시야를 끊고, 걷던 AI 분대는 그 자리 엄폐로 멈춘다.
   5) 근접 수류탄: AI 소총·공병·산악 분대는 2.4칸(약 30m) 안 엄폐(건물·벽·참호) 뒤 적 보병에게 수류탄을 던진다(분대당
      3발, 12초 간격). 엄폐를 넘어 터지니 엄폐 효과를 무시하고 고개를 숙이게 한다. 같은 칸 아군 곁이면 던지지 않는다.
   6) 전차 보호: AI 아군 전차·장갑차 4칸 안 보병은 아는 적 대전차 화기(대전차·대전차 미사일·공병)를 먼저 쏜다.
   7) 소대 표적 지정: 접적한 AI 소대의 화력 기반(기관총·bof 역할)은 소대장이 정한 초점 적을 먼저 쏜다(코앞 적은 예외).
   8) 사격 중 처치: 분대가 심한 사격을 받는 동안(제압 1.2 이상 또는 2초 안에 맞음)에는 응급처치가 지혈대만큼(속도 30%)
      나아가고, 사격이 잦아들면 제대로 처치한다.
   AI와 부관(자동) 세력만. 사람이 직접 찍은 명령·고수·건물 소탕·호송 중인 부대는 건드리지 않는다. 1칸 ≈ 12m. */
const D3={init:{k:.85,max:3,quiet:10,nb:3,nbT:3},fpf:{r:2.5,mg:7},alt:{t:15,loss:.25,cd:30,r:[.8,1.2,1.6]},
  snp:{mem:30,r:10},gren:{r:2.4,n:3,cd:12,amt:.6,rad:.45,pk:.5,cov:.35},tank:{r:4},cuf:{supp:1.2,hit:2,k:.3}};
const D3_GREN={rifle:1,eng:1,alp:1};
const d3Now=()=>G.time||0;
function d3N(k){if(typeof tacN==='function')tacN('d3_'+k);}
const d3Inf=u=>UT[u.type]&&UT[u.type].cls==='inf'&&!UT[u.type].fly;
const d3Free=u=>typeof drFree==='function'?drFree(u):!u.hold&&!u.cqb&&!u.post&&!u.esc;
const d3Still=u=>!(u.path&&u.path.length);
/* 고른 적 X를 이 부대가 쏠 수 있으면 X, 아니면 null (안쪽 고르기 규칙 그대로: 사거리·시야·명중 가능) */
function d3Only(_p,u,X){if(!X||!G.units.includes(X))return null;return typeof docPickOnly==='function'?docPickOnly(_p,u,z=>z===X||z.nat===u.nat):null;}
/* ---------- 4) 저격수 기억 (판마다 따로; G에 두지 않아 저장 파일이 커지지 않는다) ---------- */
let D3_SN={g:null,m:{}};
function d3Snp(n){if(D3_SN.g!==G)D3_SN={g:G,m:{}};const s=D3_SN.m[n];if(!s)return null;if(d3Now()-s.t>D3.snp.mem){delete D3_SN.m[n];return null;}return s;}
{const _s=rtShoot;rtShoot=function(a,d){const r=_s(a,d);try{if(a.type==='sniper'&&d&&d.nat!==a.nat&&aiRun(d.nat)){if(D3_SN.g!==G)D3_SN={g:G,m:{}};
      const s0=D3_SN.m[d.nat];D3_SN.m[d.nat]={id:a.id,x:a.x,z:a.z,t:d3Now()};if(!s0||s0.id!==a.id)d3N('snpSeen');d3SnpReact(d,a);}}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return r;};}
function d3SnpReact(d,a){if(!G.units.includes(d)||!d3Inf(d))return;const t=d3Now();if(t-(d._d3s??-99)<8)return;d._d3s=t;
  // 연막으로 시야 끊기
  if(typeof popSmoke==='function'){if(d.ssm==null)d.ssm=(typeof REAL==='object'&&REAL.ssmk||{})[d.type]||0;
    if(d.ssm>0){const L0=Math.hypot(a.x-d.x,a.z-d.z)||1;const sx=d.x+(a.x-d.x)/L0*.8,sz=d.z+(a.z-d.z)/L0*.8;const st=tileAt(sx,sz);
      if(st&&st.t!=='bldg'&&popSmoke(sx,sz,18)){d.ssm--;d._smT=t;if(typeof FXH==='object'&&typeof FXH.ssmoke==='function')try{FXH.ssmoke(d,sx,sz);}catch(e){}d3N('snpSmoke');}}}
  // 걷던 AI 분대는 엄폐로 멈춘다(소대 공격·돌격 중이면 계속)
  if(d.path&&d.path.length&&d3Free(d)&&!d.job&&!(d.tk&&d.tk.role==='assault')&&cell(d.r,d.c).t!=='bldg'&&typeof tacSpot==='function'){
    const objs=coverObjs(d);const s=tacSpot(d,d.x,d.z,[0,.3,.6],(x,z)=>tacCov(x,z,a.x,a.z,objs)*4-Math.hypot(x-d.x,z-d.z)*1.5);
    d.path=s&&Math.hypot(s[0]-d.x,s[1]-d.z)>.08?pathPts(d,s[0],s[1]):[];d.dest=null;if(d.tk){d.tk.role='react';d.tk.at=t;}d3N('snpHalt');}}
/* ---------- 고르기: 1) 2) 4) 6) 7) ---------- */
let D3_ST={t:-1,g:null,m:{}};
function d3StillOf(n){const t=d3Now();if(D3_ST.t!==t||D3_ST.g!==G)D3_ST={t,g:G,m:{}};return D3_ST.m[n]||(D3_ST.m[n]=G.units.filter(o=>o.nat===n&&!UT[o.type].fly&&d3Still(o)));}
function d3Fpf(u){if(u.type!=='mg')return null;let best=null,bd=1e9;
  for(const e of G.units){if(e.nat===u.nat||!d3Inf(e)||!hostile(u.nat,e.nat)||!(e.path&&e.path.length))continue;if(Math.hypot(e.x-u.x,e.z-u.z)>D3.fpf.mg)continue;
    for(const o of d3StillOf(u.nat)){const d=Math.hypot(e.x-o.x,e.z-o.z);if(d<D3.fpf.r&&d<bd){bd=d;best=e;}}}
  return best;}
function d3NearArmor(u){for(const v of G.units)if(v.nat===u.nat&&(v.type==='tank'||v.type==='ifv')&&Math.hypot(v.x-u.x,v.z-u.z)<D3.tank.r)return true;return false;}
const D3_AT={at:1,atgm:1,eng:1};
function d3AtThreat(u){let best=null,bd=1e9;const R=(UT[u.type].rng[1]||5)+.6;
  for(const e of G.units){if(!D3_AT[e.type]||e.nat===u.nat||!hostile(u.nat,e.nat))continue;if(G.fog&&!seen(e,u.nat))continue;const d=Math.hypot(e.x-u.x,e.z-u.z);if(d<R&&d<bd){bd=d;best=e;}}return best;}
function d3Hold(u,b){const t=d3Now();if(!d3Inf(u)||!d3Inf(b)||u.type==='sniper'||u.type==='mortar')return false;
  if(!d3Still(u)||!d3Free(u)||u.job||u.tk&&(u.tk.role==='assault'||u.tk.role==='move'))return false;
  if(t-(u._hitT??-99)<D3.init.quiet||t-(u.firedT??-99)<D3.init.quiet||u._thr&&t-u._thr[2]<D3.init.quiet)return false;
  const R=UT[u.type].rng[1]||5;if(Math.hypot(b.x-u.x,b.z-u.z)<=R*D3.init.k)return false;
  // 옆 아군이 이미 쏘고 있으면 같이 연다
  for(const o of G.units)if(o!==u&&o.nat===u.nat&&t-(o.firedT??-99)<D3.init.nbT&&Math.hypot(o.x-u.x,o.z-u.z)<D3.init.nb)return false;
  const h=u._d3h;if(!h||h.id!==b.id||t-h.last>3){u._d3h={id:b.id,t0:t,last:t};d3N('holdFire');return true;}
  h.last=t;return t-h.t0<D3.init.max;}
{const _p=rtPick;rtPick=function(u){if(!aiRun(u.nat)||UT[u.type].fly||!G.units)return _p(u);
  // 2) 최후 저지 사격
  if(u.type==='mg'){const X=d3Only(_p,u,d3Fpf(u));if(X){d3N('fpf');return X;}}
  // 4) 저격 대응
  const S=d3Snp(u.nat);if(S){const a=G.units.find(z=>z.id===S.id);if(a&&Math.hypot(a.x-u.x,a.z-u.z)<D3.snp.r){const X=d3Only(_p,u,a);if(X){d3N('snpFire');return X;}}}
  const b=_p(u);if(!b)return b;const near=Math.hypot(b.x-u.x,b.z-u.z)<2;
  // 6) 전차 보호
  if(!near&&d3Inf(u)&&u.type!=='at'&&u.type!=='atgm'&&b.type!=='at'&&b.type!=='atgm'&&d3NearArmor(u)){const X=d3Only(_p,u,d3AtThreat(u));if(X){d3N('tankGuard');return X;}}
  // 7) 소대 표적 지정
  if(!near&&u.pl!=null&&typeof tacPl==='function'&&(u.type==='mg'||u.tk&&u.tk.role==='bof')){const p=tacPl().find(q=>q.id===u.pl);
    if(p&&!p.human&&p.foc!=null&&p.foc!==b.id&&(p.st==='contact'||p.st==='assault')){const F=G.units.find(z=>z.id===p.foc);const X=d3Only(_p,u,F);if(X){d3N('focus');return X;}}}
  // 1) 사격 개시 통제
  if(d3Hold(u,b))return null;
  return b;};}
/* ---------- 3) 예비 진지 ---------- */
function d3Alt(u){const t=d3Now();if(!aiRun(u.nat)||!d3Inf(u)||u.type==='sniper'||u.type==='mortar'||!d3Free(u)||u.job||u.tk&&u.tk.role==='assault')return;
  if(u.path&&u.path.length){u._d3p=null;return;}
  const k=Math.round(u.x*4)+','+Math.round(u.z*4);if(!u._d3p||u._d3p.k!==k){u._d3p={k,t,hp:u.hp};return;}
  const P=u._d3p;if(t-P.t<D3.alt.t||t-(u._d3a??-99)<D3.alt.cd||t-(u._hitT??-99)>3||!u._thr)return;
  if(u.hp>P.hp*(1-D3.alt.loss))return;if(cell(u.r,u.c).t==='bldg')return;
  const tx=u._thr[0],tz=u._thr[1];const objs=coverObjs(u);
  const s=tacSpot(u,u.x,u.z,D3.alt.r,(x,z)=>{const d=Math.hypot(x-u.x,z-u.z);if(d<.6)return -1e9;return tacCov(x,z,tx,tz,objs)*5-d*.6+(Math.hypot(x-tx,z-tz)>=Math.hypot(u.x-tx,u.z-tz)-.2?.4:0);});
  u._d3a=t;if(!s)return;const Pp=pathPts(u,s[0],s[1]);if(!Pp.length)return;u.path=Pp;u.dest=[s[0],s[1]];u._d3p=null;if(u.tk)u.tk.at=t;d3N('altPos');}
/* ---------- 5) 근접 수류탄 ---------- */
function d3Gren(u){const t=d3Now();if(!D3_GREN[u.type]||!aiRun(u.nat)||u.cqb||u.tun||u.nocas||(u.supp||0)>=2.5)return;
  if((u._d3g??0)>=D3.gren.n||t-(u._d3gT??-99)<D3.gren.cd)return;if(cell(u.r,u.c).t==='bldg'&&typeof flOf==='function'&&flOf(u)>0)return;
  let best=null,bs=0;
  for(const e of G.units){if(e.nat===u.nat||!d3Inf(e)||!hostile(u.nat,e.nat)||e.tun)continue;const d=Math.hypot(e.x-u.x,e.z-u.z);if(d>D3.gren.r||d<.4)continue;
    if(G.fog&&!seen(e,u.nat))continue;const cv=coverAt(e.x,e.z,'inf',coverObjs(e));if(cv<D3.gren.cov)continue;
    // 아군이 터질 자리 곁이면 던지지 않는다
    if(G.units.some(o=>o.nat===u.nat&&!UT[o.type].fly&&Math.hypot(o.x-e.x,o.z-e.z)<.7))continue;
    const s=cv+(2.4-d)*.2;if(s>bs){bs=s;best=e;}}
  if(!best)return;u._d3g=(u._d3g||0)+1;u._d3gT=t;u.firedT=t;
  const e=best;const ang=Math.random()*6.283,rr=Math.random()*.3,x=e.x+Math.cos(ang)*rr,z=e.z+Math.sin(ang)*rr;
  d3N('gren');
  if(typeof grnThrow==='function'&&grnThrow(u,e,x,z))return;   // 06zx3-grenade: 신관이 타는 몇 초 동안 적이 보고 피한다
  d3GrenBoom(u,e,x,z);}
function d3GrenBoom(u,e,x,z){const t=d3Now();
  if(typeof FXH==='object'&&typeof FXH.boom==='function')try{FXH.boom(x,z,0,false,{pw:.4,gl:1});}catch(er){}
  e.supp=Math.min(3,(e.supp||0)+1);e._thr=[u.x,u.z,t];e._hitT=t;
  harm(e,D3.gren.amt,u,{kind:'frag',x,z,rad:D3.gren.rad,pk:D3.gren.pk});if(e.hp<=0&&G.units.includes(e))kill(e,u);}
regHook('rtTick',70,'tick:06c4-drills3',function(dt){if(!G||G.over||!G.units)return;
  for(const u of G.units.slice()){if(!G.units.includes(u))continue;try{d3Alt(u);d3Gren(u);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}}});
/* ---------- 8) 사격 중 처치 ---------- */
if(typeof casTick==='function'){const _ct=casTick;casTick=function(u,dt){const M=u._men;const t=d3Now();
  const fire=aiRun(u.nat)&&((u.supp||0)>=D3.cuf.supp||t-(u._hitT??-99)<D3.cuf.hit);
  const before=fire&&M?M.map(m=>m.task&&m.task.k==='aid'?[m.task,m.task.tm]:null):null;
  const r=_ct(u,dt);
  if(before){let n=0;for(const b of before)if(b&&b[0].tm>b[1]){b[0].tm=b[1]+(b[0].tm-b[1])*D3.cuf.k;n++;}if(n&&t-(u._d3c??-99)>5){u._d3c=t;d3N('cuf');}}
  return r;};}
