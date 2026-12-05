/* ===================== CONTACT: 사격을 받았을 때 소대의 판단 (접촉 대응 다양화) =====================
   예전에는 접적하면 거의 늘 같은 순서였다: 화력 기반 + 측면 + 돌격. 물러나는 건 전력이 적의 42% 밑이고 막 피를 흘릴 때뿐이라
   (측정 2026-12-05, AI 대전 8판) 접촉의 39%가 소대가 끝까지 버티다 사라지는 것으로 끝났고, 같은 소대가 바로 앞 접촉과
   똑같은 대응을 고른 게 58%였다. 후퇴하는 분대의 19%는 집결지 쪽으로 곧장 가다 아는 적에게 오히려 다가갔고,
   멀리서 맞는데(13%) 쏜 적을 몰라 하던 걸음을 계속했다.
   교범(ATP 3-21.8 2024 BD2 접적 대응·BD3 접촉 단절·BD4 매복 대응, FM 3-21.10 중대의 예비·인접 소대 지원)에서
   소대장은 접촉하면 '보고 → 엄폐·응사 → 상황 판단'을 하고, 판단에 따라 다른 길을 간다. 여기서는 그 판단을 넣는다.

   판단 재료: 우리 전력 대 아는 적(체력·사기 반영), 대전차 화기 없이 적 장갑차를 만났는가, 탄약, 사기·긴장, 접촉 뒤 잃은 분대,
   지금 자리의 엄폐, 적이 건물에 있는가, 화력 지원을 부를 수 있는가, 도와줄 옆 소대가 있는가, 소대장 성향(소대마다 다름).
   - 돌격(assault): 우세하거나 적이 눌려 있으면 예전처럼 화력 기반 + 측면 + 돌격.
   - 근거리 매복 돌파(near): 행군 중 2칸(약 25m) 안에서 기습당하면 머뭇거리지 않고 바로 쏘며 돌파한다(BD4 근거리 매복).
   - 고착·지원 요청(fix): 비슷하거나 적이 건물·진지에 있으면 모두 엄폐에서 제압 사격으로 적을 묶고,
     포병을 부르고(아군 2칸 안이면 안 부름), 근처에서 행군 중인 옆 소대 하나를 적 옆구리로 보낸다(중대 증원).
     포탄이 떨어졌거나 옆 소대가 붙었거나 적이 눌리면 그때 돌격으로 넘어간다(고착 후 기동).
   - 접촉 단절(break): 크게 밀리거나, 대전차 화기 없이 전차·장갑차를 만났거나, 탄이 바닥이거나, 접촉 뒤 절반을 잃었거나,
     사기가 무너지면 연막(손 연막이 없으면 연막 사격 요청)을 치고 교대로 물러난다(06c3의 교대 철수).
     물러나는 길은 집결지 쪽을 가운데 두고 좌우 갈래를 함께 봐서 아는 적에게서 멀어지고 엄폐가 좋은 쪽으로 고른다.
   - 방어 소대는 끝까지 버티는 게 일이라 아주 나쁠 때(전력 30% 밑 등)만 물러나고, 대신 화력 지원과 증원을 부른다.
   - 안 보이는 적에게 맞으면: 총소리·탄 지나가는 소리로 대강 어디서 쐈는지 안다(오차 큼). 그 자리를 세력 기억에 넣어
     소대가 그쪽으로 접촉 판단을 하고 엄폐·제압 사격(정찰 사격)을 하게 한다.
   한 번 고른 대응은 최소 12초 유지하고, 다시 볼 때는 확실히 나을 때만 바꾼다(단절은 바로).
   AI·부관(자동) 세력만. 사람이 직접 지휘하는 소대(p.human)는 건드리지 않는다. 1칸 ≈ 12m. */
const CR={every:4,keep:12,hyst:1.4,near:2.2,help:{r:14,life:60,cd:45,side:3.4},fixAssault:25,fireCd:30,dc:2.2,noise:.9,
  brk:{ratio:.6,dire:.3,loss:.5},blind:{win:.6,err:[.6,.12]},leg:3.5,angs:[0,.6,-.6,1.2,-1.2]};
const crNow=()=>G.time||0;
/* 판단 흔들림은 모듈 자체 난수로(게임 난수 순서를 바꾸지 않는다: 다른 시험의 주사위가 그대로) */
let CR_SEED=0x9e3779b9;function crRnd(){CR_SEED=(CR_SEED+0x6D2B79F5)|0;let t=Math.imul(CR_SEED^(CR_SEED>>>15),1|CR_SEED);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;}
function crN(k){if(typeof tacN==='function')tacN('cr_'+k);}
function crOn(p){return !p.human&&aiRun(p.nat)&&p.mode!=='recon';}
if(typeof STZ_SAY==='object')Object.assign(STZ_SAY,{
  crFix:['묶어 놔! 계속 쏴!','지원 요청한다, 버텨!','고개 못 들게 해!'],
  crBrk:['연막! 빠진다!','엄호해, 물러난다!','교대로 빠져!'],
  crNear:['매복이다! 돌파해!','쏘면서 밀어붙여!','멈추지 마! 돌격!'],
  crAsl:['측면으로 돌아!','지금이야, 들어간다!'],
  crBlind:['어디서 쏘는 거야!','저쪽이다, 갈겨!','총소리 저쪽!']});
function crSay(p,M,k){if(typeof stzSay!=='function')return;const u=M[0];if(u)try{stzSay(u,k);}catch(e){}}
/* ---------- 판단 재료 ---------- */
const CR_AT={at:1,eng:1,atgm:1};
function crArmor(K,c){return K.some(k=>{const t=UT[k.ty];return t&&t.cls==='veh'&&!t.logi&&!t.fly&&(t.atk&&(t.atk.inf||0)>0)&&Math.hypot(k.x-c[0],k.z-c[1])<6;});}
function crAssess(p,M,K,c){const t=crNow();
  const hasAT=M.some(u=>CR_AT[u.type]||u.rk>0);
  const str=M.reduce((a,u)=>a+tacCost(u.type)*u.hp/hpMax(u)*((u.mor??80)<30?.5:1),0);
  const est=K.filter(k=>Math.hypot(k.x-c[0],k.z-c[1])<7).reduce((a,k)=>a+tacCost(k.ty)*(k.e.hp/hpMax(k.e))*(UT[k.ty].cls==='veh'&&!hasAT?1.5:1),0);
  const ratio=est>0?str/est:9;
  const mor=M.reduce((a,u)=>a+(u.mor??80),0)/M.length,stz=M.reduce((a,u)=>a+(u.stz||0),0)/M.length;
  const dry=typeof planDry==='function'&&planDry(M);
  const n0=p._crN0||M.length,hp0=p._crH0||str;const loss=Math.max(1-M.length/n0,1-str/Math.max(1e-6,hp0));
  let dmin=1e9,F=null;for(const k of K){const d=Math.hypot(k.x-c[0],k.z-c[1]);if(d<dmin){dmin=d;F=k;}}
  const foc=K.find(k=>k.id===p.foc)||F;
  const ft=foc&&tileAt(foc.x,foc.z);const bldg=!!(ft&&ft.t==='bldg')||!!(foc&&typeof trenchAt==='function'&&trenchAt(foc.x,foc.z));
  const objs=coverObjs();const cov=foc?M.reduce((a,u)=>a+tacCov(u.x,u.z,foc.x,foc.z,objs),0)/M.length:0;
  const fe=foc&&foc.e;const supd=!!(fe&&G.units.includes(fe)&&((typeof pinned==='function'&&pinned(fe))||fe.brk||(fe.mor??80)<35));
  const armor=crArmor(K,c)&&!hasAT;
  return {str,est,ratio,mor,stz,dry,loss,dmin,foc,bldg,cov,supd,armor,hasAT,t};}
/* ---------- 고르기 ---------- */
function crScore(p,A){const agg=p._agg??(p._agg=.35+crRnd()*.65);const def=p.mode==='defend'||p.mode==='support';
  const S={};const rk=Math.max(-2,Math.min(3,A.ratio-1));
  S.assault=rk*2.2+(A.supd?2:0)+agg*1.6-(A.bldg?1.2:0)-(A.dry?3:0)-(A.stz>60?1.5:0)-(A.armor?4:0)-(def?2.5:0);
  S.fix=1+(A.ratio>.65&&A.ratio<1.8?1.6:0)+(A.bldg?1.3:0)+(crFireOK(p,A)?1.2:0)+(crHelper(p,A,true)?1:0)+(A.cov>.4?.8:0)+(def?2:0)-(A.dry?1.5:0)+(1-agg)*.8;
  let b=0;if(A.ratio<CR.brk.ratio)b+=(CR.brk.ratio-A.ratio)*9;if(A.armor)b+=3.5;if(A.dry)b+=2.5;if(A.loss>=CR.brk.loss)b+=3;if(A.mor<35)b+=2;if(A.stz>75)b+=1;
  if(A.cov>.5)b-=1;if(def)b=A.ratio<CR.brk.dire||A.loss>=.6||A.armor&&A.ratio<.6?b:b-4;b-=agg*.8;S.break=b;
  return S;}
function crDecide(p,M,K,c){const t=crNow();const A=crAssess(p,M,K,c);p._crA=A;
  const cur=p._cr;const S=crScore(p,A);
  // 행군 중 기습(근거리 매복): 바로 돌파
  if((!cur||t-cur.t<1)&&p._crFrom==='move'&&A.dmin<CR.near&&A.ratio>.45&&!A.armor&&p.mode!=='defend'&&p.mode!=='support'){return crSet(p,M,'near',A);}
  if(cur&&cur.k==='near'&&t-cur.t<CR.keep)return cur;
  for(const k in S)S[k]+=crRnd()*CR.noise;
  if(S.break>3.2&&(!cur||cur.k!=='break'))return crSet(p,M,'break',A);
  let best='assault';for(const k in S)if(S[k]>S[best])best=k;
  if(best==='break'&&S.break<1.5)best=S.fix>S.assault?'fix':'assault';
  if(cur&&cur.k!==best&&cur.k!=='break'){if(t-cur.t<CR.keep||S[best]<S[cur.k]+CR.hyst)return cur;}
  // 고착 뒤 기동: 화력이 떨어졌거나 옆 소대가 붙었거나 적이 눌렸으면 돌격으로
  if(cur&&cur.k==='fix'&&best==='fix'&&t-cur.t>8&&A.ratio>.8&&(A.supd||cur.fire&&t-cur.fire<15||crHelpNear(p,A)||t-cur.t>CR.fixAssault&&A.ratio>1.1)){crN('fixToAssault');return crSet(p,M,'assault',A);}
  if(cur&&cur.k===best)return cur;
  return crSet(p,M,best,A);}
function crSet(p,M,k,A){const t=crNow();const prev=p._cr&&p._cr.k;p._cr={k,t,fire:null};p.roles=null;crN(k);
  if(k!==prev){const nm={assault:'측면 공격',near:'매복 돌파',fix:'적 고착·지원 요청',break:'접촉 단절'}[k];
    if(typeof planLog==='function')planLog(p.nat,`소대 접적: ${nm} (전력비 ${A.ratio>8?'적 미상':A.ratio.toFixed(1)})`);
    crSay(p,M,{assault:'crAsl',near:'crNear',fix:'crFix',break:'crBrk'}[k]);}
  return p._cr;}
/* ---------- 화력 지원·증원 ---------- */
function crFireOK(p,A){const F=A.foc;if(!F)return false;const r=Math.floor(F.z),c=Math.floor(F.x);if(!inb(r,c)||!canSupport(p.nat,'arty',r,c))return false;
  const N2=G.nats[p.nat];if(N2.cp<SUP.arty.cost+2)return false;
  return !G.units.some(o=>o.nat===p.nat&&!UT[o.type].fly&&Math.hypot(o.x-F.x,o.z-F.z)<CR.dc);}
function crCallFire(p,A){const t=crNow();if(t-(p._crFT??-99)<CR.fireCd||!crFireOK(p,A))return false;const F=A.foc;
  if(!support(p.nat,'arty',Math.floor(F.z),Math.floor(F.x)))return false;p._crFT=t;if(p._cr)p._cr.fire=t;
  const N2=G.nats[p.nat];N2.supN=N2.supN||{};N2.supN.crFire=(N2.supN.crFire||0)+1;crN('fire');return true;}
function crHelper(p,A,dry){const c=tacCtr(p);if(!c||!A.foc)return null;if(!dry&&crNow()-(p._crHT??-99)<CR.help.cd)return null;
  if(tacPl().some(q=>q._crHelp&&q._crHelp.p===p.id))return dry?{}:null;
  let best=null,bd=CR.help.r;for(const q of tacPl()){if(q===p||q.nat!==p.nat||q.human||q._crHelp||q.mode!=='attack'||q.st!=='move'||q._stallT&&crNow()<q._stallT)continue;
    const qc=tacCtr(q);if(!qc)continue;const d=Math.hypot(qc[0]-A.foc.x,qc[1]-A.foc.z);if(d<bd){bd=d;best=q;}}
  return best;}
function crHelpNear(p,A){return tacPl().some(q=>q._crHelp&&q._crHelp.p===p.id&&(q.st==='contact'||q.st==='assault'||(()=>{const c=tacCtr(q);return c&&A.foc&&Math.hypot(c[0]-A.foc.x,c[1]-A.foc.z)<4.5;})()));}
function crSendHelp(p,A){const q=crHelper(p,A,false);if(!q)return false;const c=tacCtr(p),qc=tacCtr(q),F=A.foc;
  // 적 옆구리: 우리 소대-적 축에서 90° 돈 자리 중 도와줄 소대 쪽
  const ax=Math.atan2(c[1]-F.z,c[0]-F.x);let best=null,bd=1e9;
  for(const s of [1,-1]){const a=ax+s*1.5708;const x=F.x+Math.cos(a)*CR.help.side,z=F.z+Math.sin(a)*CR.help.side;const d=Math.hypot(x-qc[0],z-qc[1]);if(d<bd){bd=d;best=[x,z];}}
  q._crHelp={p:p.id,t:crNow(),x:best[0],z:best[1],f:F.id};p._crHT=crNow();crN('help');
  if(typeof planLog==='function')planLog(p.nat,'옆 소대에 측면 지원 요청');return true;}
/* 도와주러 가는 소대: 적 옆구리 자리로 번갈아 이동 */
function crHelpMove(q,M,objs){const h=q._crHelp,t=crNow();const c=tacCtr(q);if(!c)return;const d=Math.hypot(h.x-c[0],h.z-c[1]);
  if(d<1.2){q._crHelp=null;return;}
  const A=M.filter((u,i)=>i%2===(q._crPh||0)),B=M.filter((u,i)=>i%2!==(q._crPh||0));
  if(A.every(tacIdle)&&t-(q._crPhT??-99)>2||t-(q._crPhT??-99)>12){q._crPh=1-(q._crPh||0);q._crPhT=t;
    for(const u of (M.length<2?M:B)){const g=tacAlong(u,h.x,h.z,Math.min(3.4,d));if(!g)continue;
      const s=tacSpot(u,g[0],g[1],[0,.3,.6],(x,z)=>coverAt(x,z,'inf',objs)*3-Math.hypot(x-g[0],z-g[1])*.5)||g;tacGo(u,s[0],s[1],'bound');}}}
/* ---------- 물러나는 길: 아는 적에게서 멀어지는 갈래 ---------- */
function crRetLeg(u,K,objs){if(!K.length)return false;const home=ccpOf(u.nat);const dx=home.x-u.x,dz=home.z-u.z,dh=Math.hypot(dx,dz);if(dh<1.2)return false;
  const near=(x,z)=>{let m=1e9;for(const k of K)m=Math.min(m,Math.hypot(k.x-x,k.z-z));return m;};const n0=near(u.x,u.z);const base=Math.atan2(dz,dx);
  let best=null,bs=-1e9;const cur=u.dest;
  for(const a of CR.angs){const L=Math.min(CR.leg,dh);const x=u.x+Math.cos(base+a)*L,z=u.z+Math.sin(base+a)*L;if(x<.3||z<.3||x>N-.3||z>N-.3||!walkable(u,x,z))continue;
    const ne=near(x,z),mid=near((u.x+x)/2,(u.z+z)/2);let f=null,fd=1e9;for(const k of K){const d=Math.hypot(k.x-x,k.z-z);if(d<fd){fd=d;f=k;}}
    let s=Math.min(ne,10)*1.1-Math.abs(a)*.5+(f?tacCov(x,z,f.x,f.z,objs)*3:0)-tacExpo(x,z,K,objs,null)*.6;if(ne<n0-.2)s-=8;if(mid<2.2)s-=6;
    if(s>bs){bs=s;best=[x,z];}}
  if(!best)return false;
  if(cur){const ce=near(cur[0],cur[1]);if(ce>=n0-.2&&near((u.x+cur[0])/2,(u.z+cur[1])/2)>=2.2)return false;}   // 지금 길이 괜찮으면 둔다
  const P=pathPts(u,best[0],best[1]);if(!P.length)return false;u.path=P;u.dest=best;crN('retSafe');return true;}
/* ---------- 안 보이는 적: 총소리로 대강의 자리 ---------- */
function crBlind(){const t=crNow();if(!G.fog)return;for(const u of G.units){if(!u._thr||t-(u._hitT??-99)>CR.blind.win||u._crBl===u._hitT)continue;if(UT[u.type].cls!=='inf'||!u.pl||!aiRun(u.nat))continue;
    u._crBl=u._hitT;const [x,z]=u._thr;let e=null,ed=.6;for(const o of G.units){if(o.nat===u.nat||UT[o.type].fly||UT[o.type].ind)continue;const d=Math.hypot(o.x-x,o.z-z);if(d<ed){ed=d;e=o;}}
    if(!e)continue;const M=memOf(u.nat);const o=M[e.id];if(o&&t-o.t<4)continue;
    const d=Math.hypot(e.x-u.x,e.z-u.z);const er=CR.blind.err[0]+d*CR.blind.err[1],a=crRnd()*6.283,r=er*crRnd();
    memPut(u.nat,e,e.x+Math.cos(a)*r,e.z+Math.sin(a)*r,'hear');crN('blind');
    if(t-(u._crBlS??-99)>15){u._crBlS=t;try{stzSay(u,'crBlind');}catch(_){}}}}
/* ---------- 혼자 다니는 분대: 가까운 소대에 합류 ----------
   증원은 한 분대씩 와서 앞 소대와 7칸 넘게 떨어져 있으면 분대 하나짜리 '소대'가 된다(측정: 접촉한 소대의 80%가 한 분대).
   혼자서는 엄호 이동도, 화력 기반과 측면조도 나눌 수 없다. 적이 없을 때 18칸 안에 자리가 있는 공격 소대가 있으면
   그쪽으로 가서 4칸 안이 되면 합류한다. */
function crLink(p,M){if(M.length!==1||p.mode!=='attack'||p.st!=='move'||p._crHelp)return false;const t=crNow();const u=M[0];
  let q=p._crJoin!=null&&tacPl().find(o=>o.id===p._crJoin);
  if(q&&(q.mode!=='attack'||q.human||q.nat!==p.nat||q.mem.length>=TAC.size+1))q=null;
  if(!q){if(t-(p._crJT??-99)<6)return false;p._crJT=t;let bd=18;for(const o of tacPl()){if(o===p||o.nat!==p.nat||o.human||o.mode!=='attack'||o.mem.length>=TAC.size+1||o.mem.length<1)continue;
      if(o.mem.length===1&&o.id<p.id)continue;   // 둘 다 혼자면 번호가 작은 쪽이 기다린다
      const c=tacCtr(o);if(!c)continue;const d=Math.hypot(c[0]-u.x,c[1]-u.z);if(d<bd){bd=d;q=o;}}
    if(!q){p._crJoin=null;return false;}p._crJoin=q.id;}
  const c=tacCtr(q);if(!c)return false;const d=Math.hypot(c[0]-u.x,c[1]-u.z);
  if(d<4){p.mem=p.mem.filter(id=>id!==u.id);q.mem.push(u.id);u.pl=q.id;q.roles=null;p._crJoin=null;crN('link');return true;}
  if(tacIdle(u)||t-(u.tk.at||0)>8){const g=tacAlong(u,c[0],c[1],Math.min(6,d-2));if(g)tacGo(u,g[0],g[1],'move');}
  return true;}
/* ---------- 소대 두뇌에 끼우기 ---------- */
function crPlatoon(next,p,K0,objs){const t=crNow();
  if(!crOn(p)||p._stallT&&t<p._stallT)return next(p,K0,objs);
  const M=tacMembers(p);if(!M.length)return next(p,K0,objs);
  // 도와주러 가는 중: 적을 만나면 그만, 60초 지나면 그만
  if(p._crHelp){const K=K0.filter(k=>M.some(u=>Math.hypot(k.x-u.x,k.z-u.z)<TAC.near));
    if(K.length||t-p._crHelp.t>CR.help.life||p.st!=='move'){p._crHelp=null;}else{crHelpMove(p,M,objs);return;}}
  const K=K0.filter(k=>M.some(u=>Math.hypot(k.x-u.x,k.z-u.z)<TAC.near));
  if(!K.length&&crLink(p,M))return;
  if(!K.length||p.st==='retreat'||p.st==='regroup'){
    if(!K.length&&p._cr&&t-(p._crLastK??-99)>15){p._crLast=p._cr.k;p._cr=null;p._crN0=null;p._crH0=null;}
    if(p.st!=='contact'&&p.st!=='assault')p._crFrom=p.st;
    const r=next(p,K0,objs);if(p.st==='retreat')for(const u of M)if(u.tk&&u.tk.role==='ret'&&u.tk.at===t)crRetLeg(u,K,objs);return r;}
  p._crLastK=t;
  if(!p._crN0){p._crN0=M.length;p._crH0=M.reduce((a,u)=>a+tacCost(u.type)*u.hp/hpMax(u),0);crN('contact');}
  const c=tacCtr(p);let cr=p._cr;
  if(!cr||t-(p._crT??-99)>=CR.every){p._crT=t;cr=crDecide(p,M,K,c);}
  const A=p._crA||crAssess(p,M,K,c);
  if(cr.k==='break'){p.retT=t;p._crBrkT=t;p._cr=null;p._crLast='break';tacRetreat(p,M,K,objs);
    if(p._bk&&!p._bk.smk)crSmoke(p,M,K);for(const u of M)if(u.tk&&u.tk.role==='ret'&&u.tk.at===t)crRetLeg(u,K,objs);return;}
  if(cr.k==='near'&&p.st!=='assault'){p.st='assault';p.stT=t;p.asT=t;tacN('assault');for(const u of M)if(u.tk)u.tk.at=-99;}
  if(cr.k==='fix'){crCallFire(p,A);if(t-cr.t>3)crSendHelp(p,A);
    if(p.mode==='defend'||p.mode==='support')return next(p,K0,objs);   // 방어 소대는 이미 전원 제자리 사격(진지 둘레를 벗어나지 않음)
    const m0=p.mode;p.mode='support';try{return next(p,K0,objs);}finally{p.mode=m0;if(p.st==='assault'){p.st='contact';}}}
  if(p.mode==='defend'&&A.ratio<1.2){crCallFire(p,A);if(A.ratio<.9)crSendHelp(p,A);}
  return next(p,K0,objs);}
/* 접촉 단절 연막: 손 연막이 없으면 연막 사격을 부른다 */
function crSmoke(p,M,K){const c=tacCtr(p);if(!c||!K.length)return;if(M.some(u=>(u.ssm==null?((REAL.ssmk||{})[u.type]||0):u.ssm)>0))return;
  let f=null,fd=1e9;for(const k of K){const d=Math.hypot(k.x-c[0],k.z-c[1]);if(d<fd){fd=d;f=k;}}if(!f)return;
  const x=c[0]+(f.x-c[0])*.45,z=c[1]+(f.z-c[1])*.45;if(support(p.nat,'smoke',Math.floor(z),Math.floor(x))){p._bk.smk=1;crN('smokeCall');}}
regWrap('tacPlatoon',697,'contact-judge',crPlatoon);
regHook('rtTick',697,'contact-blind',()=>{if(G&&!G.over&&G.units)crBlind();});
