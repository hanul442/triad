/* ===================== 공병 장비 2: 교량 전차·지뢰 개척 차량이 하는 일 (자동) =====================
   수치·이름은 05c5-engr. 표 채우기(09e-fleet가 FLEET_BASE로 공병전차 값을 빌려 줌) 뒤라 09번대에 둔다.
   두 차량 모두 '배치만 하면 제 할 일을 알아서' 한다(사람이 다른 명령을 주면 그 일을 그만둔다).

   1) 교량 전차(avlb)
      할 일 찾기(2초마다): 우리 편이 건너야 하는 틈을 고른다.
        - 끊긴 다리 경간(05o2 brFall이 남긴 물 칸, x.brX) — 아군이 그 둘레(8칸)에 있으면
        - 좁은 물길: 뭍 칸 사이에 물 한 칸(≈12 m, 교량 전차 다리 18~20 m 안). 강 건너편으로 가려는 아군 지상 부대가 있거나
          건너편 12칸 안에 우리 것이 아닌 거점이 있을 때. 4칸 안에 멀쩡한 다리가 있으면 놓지 않는다.
        - 적 대전차호(06j-siege ditch) — 아군 지상 부대가 6칸 안에 있으면
        다리 둘레 4칸 안에 우리가 보는 적 대전차 화기(대전차·유도탄·전차·열압력)가 있으면 가지 않는다(교범: 제압·차장 뒤에 축소).
      놓기: 강가(틈 앞 칸)에 서서 AVLB.lay초. 제압당하면(supp≥1) 절반 속도, 2.5칸 안에 적이 보이면 멈춘다.
        물길은 그 칸이 다리(road br:2, rep:1, avlb:1)가 되어 차량·보병이 건넌다. 다리는 AVLB.hp kg 폭발까지 견딤(무너지면 05o2 규칙 그대로).
        대전차호는 그 위에 다리가 걸려 호가 더는 차량을 막지 않는다(G.avBr에 그림).
      다리를 놓은 뒤에는 보급소로 돌아가 AVLB.reload초 머물러 다음 다리를 받는다.
   2) 지뢰 개척 차량(mclv)
      할 일 찾기: 우리가 아는 적 지뢰·철조망 중 아군 지상 부대 6칸 안에 있는 것. 그 앞 MCLV.back칸에 서서 장애물 쪽으로 장약을 쏜다.
      쏘기: 로켓이 호스를 끌고 날아가 MCLV.fuse초 뒤 길이 MCLV.len칸·폭 2×MCLV.half칸 통로를 따라 터진다.
        통로 안 모든 지뢰(누구 것이든)·철조망이 사라지고, 통로 둘레 보병은 크게 다치고 제압, 차량은 조금 다치고,
        통로에 닿은 건물은 MCLV.bldg씩 부서진다. 아군이 통로 둘레(반 칸 더)에 있으면 비킬 때까지 쏘지 않는다.
      쏜 뒤에는 롤러로 통로 끝까지 굴러가며 남은 지뢰를 확인한다(롤러: 밟기 전 0.42칸 안 적 지뢰를 터뜨려 없앰, 차는 안 다침).
      장약 2발을 다 쓰면 보급소에서 MCLV.reload초마다 한 발씩 채운다.
   3) AI도 같은 규칙으로 산다: 끊긴 다리·물길·대전차호가 길을 막으면 교량 전차, 적 지뢰·철조망이 셋 넘게 보이면 지뢰 개척 차량. */
const AVLB={lay:15,reload:40,hp:70,danger:4,near:8,want:12,brNear:4,ditchFront:6,cancel:90};
const MCLV={n:2,len:8,half:.34,start:.7,back:2.4,fuse:3.5,front:6,reload:35,bldg:14,cancel:45};

/* ---------- 표 채우기: 실제 제원 ---------- */
{const set=(tb,o)=>{if(tb&&typeof tb==='object')Object.assign(tb,o);};
 // 장갑(균질압연강판 환산 mm: 정면·측면·후면·상부). 교량 전차는 전차 차체(다리를 내린 뒤 차체 위는 얇다), 지뢰 개척 차량은 경장갑(UR-77=2S1 차체)
 set(typeof ARM==='object'&&ARM,{avlb:[400,80,45,30],mclv:[20,14,10,8]});
 set(typeof PEN==='object'&&PEN,{avlb:12,mclv:12});
 set(typeof VEH==='object'&&VEH,{avlb:{hl:.4,hw:.16,trav:60,tol:12,trk:1},mclv:{hl:.3,hw:.14,trav:60,tol:10,trk:1}});
 set(typeof AIR_ACC==='object'&&AIR_ACC,{avlb:.1,mclv:.1});
 set(typeof VCREW==='object'&&VCREW,{avlb:2,mclv:2});
 set(typeof AMMO==='object'&&AMMO,{avlb:30,mclv:30});set(typeof LOAD==='object'&&LOAD,{avlb:6,mclv:6});
 set(typeof VOLLEY==='object'&&VOLLEY,{avlb:3,mclv:3});
 set(typeof RANGE==='object'&&RANGE.d50,{avlb:5,mclv:6});
 if(typeof OPT==='object')set(OPT.vis,{avlb:9,mclv:9});
 if(typeof SEC==='object'){SEC.avlb=[];SEC.mclv=[];}
 if(typeof GFXW==='object'&&GFXW.hmv){GFXW.avlb={...GFXW.hmv};GFXW.mclv={...GFXW.hmv};}
 if(typeof WPN==='object'&&WPN.hmv){WPN.avlb={...WPN.hmv};WPN.mclv={...WPN.hmv};}
 if(typeof READ==='object'&&READ.ty)Object.assign(READ.ty,{avlb:'교량전차',mclv:'개척차'});
 if(typeof VOX_CS==='object')Object.assign(VOX_CS,{avlb:['교량','호차'],mclv:['개척','호차']});
 if(typeof VOX_TN==='object')Object.assign(VOX_TN,{avlb:'교량 전차',mclv:'지뢰 개척 차량'});
 if(typeof ESC_PREF==='object'){delete ESC_PREF.avlb;delete ESC_PREF.mclv;}
 if(typeof FORM_VEH==='object'){delete FORM_VEH.avlb;delete FORM_VEH.mclv;}
 if(typeof VX_CAT==='object')Object.assign(VX_CAT,{avlb:'tank',mclv:'trk'});
 if(typeof SUPH==='object'&&SUPH.cal)Object.assign(SUPH.cal,{avlb:'r762',mclv:'r762'});
 if(typeof AW_HEAVY==='object'&&AW_HEAVY.add){AW_HEAVY.add('avlb');AW_HEAVY.add('mclv');}
 if(typeof ALP_TRK==='object')Object.assign(ALP_TRK,{avlb:1,mclv:1});
 if(typeof TRP==='object'&&TRP.cap)Object.assign(TRP.cap,{avlb:40,mclv:25});
 if(typeof MAN_AUTO==='object')Object.assign(MAN_AUTO,{
   avlb:`끊긴 다리 경간·좁은 물길(한 칸)·적 대전차호가 아군 앞을 막으면 알아서 강가로 가서 ${AVLB.lay}초 만에 다리를 펼쳐 놓습니다. 다리 둘레에 적 대전차 화기가 보이면 기다립니다. 다리를 놓으면 보급소로 돌아가 ${AVLB.reload}초 뒤 다음 다리를 싣습니다.`,
   mclv:`아군 앞(${MCLV.front}칸 안)에 적 지뢰·철조망이 보이면 그 앞에 서서 선형 장약을 쏩니다. ${MCLV.fuse}초 뒤 ${MCLV.len}칸 길이 통로의 지뢰·철조망이 한꺼번에 터지고, 롤러로 그 통로를 굴러가며 남은 지뢰를 걷습니다. 아군이 통로 가까이 있으면 쏘지 않습니다. 장약 ${MCLV.n}발, 보급소에서 다시 채웁니다.`});
}
if(typeof ARMS_MIX==='object'){ARMS_MIX.avlb=.01;ARMS_MIX.mclv=.01;}

/* ---------- 공통 ---------- */
const engBusy=u=>!!(u._av||u._mc);
/* 보급소 둘레(조금 넉넉히: 보급소 자리는 붐벼서 비켜 서기 쉽다) */
const engAtDepot=u=>{const d=typeof depotOf==='function'?depotOf(u.nat):null;return !!d&&Math.hypot(u.x-d.x,u.z-d.z)<(typeof DEPOT_R==='number'?DEPOT_R:1.8)+1.2;};
const engMine=n=>G.units.filter(o=>o.nat===n&&!UT[o.type].fly&&!SELF_RUN[o.type]);
const engAtThreat=(n,x,z,R)=>G.units.some(e=>hostile(e.nat,n)&&(e.type==='at'||e.type==='atgm'||e.type==='tank'||e.type==='tb')&&Math.hypot(e.x-x,e.z-z)<R&&(!G.fog||seen(e,n)));
const engFoeNear=(n,x,z,R)=>G.units.some(e=>hostile(e.nat,n)&&!UT[e.type].fly&&Math.hypot(e.x-x,e.z-z)<R&&(!G.fog||seen(e,n)));
function engCache(k,v,f){const C=G._engC||Object.defineProperty(G,'_engC',{value:{},writable:true,configurable:true,enumerable:false})._engC;
  if(C[k]&&C[k].v===v&&C[k].N===N)return C[k].d;const d=f();C[k]={v,N,d};return d;}

/* ---------- 1) 교량 전차 ---------- */
const avWater=x=>!!x&&x.t==='water'&&!x.br&&!x.pier&&(!!x.rv||!!x.cnw||!!x.brX||!x.sea);
const avLand=x=>!!x&&x.t!=='water'&&x.t!=='bldg';
/* 다리까지 이어 센 땅 덩어리(다리 칸도 땅). 아무 다리로도 못 가는 건너편이면 번호가 다르다 */
function avSides(){return engCache('side',G.navV||0,()=>{const id=new Int32Array(N*N).fill(-1);let k=0;const ok=x=>x.t!=='water'&&x.t!=='bldg'||(typeof brOn==='function'&&brOn(x));
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(id[r*N+c]>=0||!ok(G.map[r][c]))continue;const q=[[r,c]];id[r*N+c]=k;
    while(q.length){const [a,b]=q.pop();for(const [p,s] of [[-1,0],[1,0],[0,-1],[0,1]]){const A=a+p,B=b+s;if(!inb(A,B)||id[A*N+B]>=0||!ok(G.map[A][B]))continue;id[A*N+B]=k;q.push([A,B]);}}k++;}
  return id;});}
/* 한 칸 물길 틈: [{r,c,fr:[r,c],to:[r,c],ro}] (양쪽 강가에서 하나씩) */
function avGaps(){return engCache('gap',G.navV||0,()=>{const out=[];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=G.map[r][c];if(!avLand(x))continue;
    for(const [p,s] of [[-1,0],[1,0],[0,-1],[0,1]]){const a=r+p,b=c+s,a2=r+2*p,b2=c+2*s;if(!inb(a2,b2))continue;
      if(!avWater(G.map[a][b])||!avLand(G.map[a2][b2]))continue;out.push({r:a,c:b,fr:[r,c],to:[a2,b2],ro:p?'v':'h'});}}
  return out;});}
function avBridgeTiles(){return engCache('brt',G.navV||0,()=>{const L=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=G.map[r][c];if(x.br&&x.t!=='water')L.push([r,c]);}return L;});}
/* 할 일 목록(이 세력 n, 이 교량 전차 u 쪽 강가에서 놓을 수 있는 것) */
function avJobs(u){const n=u.nat,J=[];const S=avSides(),side=(r,c)=>S[r*N+c];const su=side(Math.floor(u.z),Math.floor(u.x));
  const mine=engMine(n);const BS=typeof brSides==='function'?brSides():null;const bs=(x,z)=>BS?BS[Math.floor(z)*N+Math.floor(x)]:-1;
  const taken=new Set(G.units.filter(o=>o!==u&&o._av).map(o=>o._av.key));
  const brT=avBridgeTiles();
  for(const g of avGaps()){if(side(g.fr[0],g.fr[1])!==su)continue;const key='g'+g.r+','+g.c;if(taken.has(key))continue;
    const gx=g.c+.5,gz=g.r+.5;const x=G.map[g.r][g.c];
    if(!x.brX&&brT.some(([a,b])=>Math.hypot(a-g.r,b-g.c)<=AVLB.brNear))continue;
    let need=0;const far=bs(g.to[1]+.5,g.to[0]+.5),near=bs(g.fr[1]+.5,g.fr[0]+.5);
    if(x.brX&&mine.some(o=>Math.hypot(o.x-gx,o.z-gz)<AVLB.near))need+=2;
    if(far>=0&&near>=0&&far!==near){
      for(const o of mine){if(!o.dest||bs(o.x,o.z)!==near||bs(o.dest[0],o.dest[1])!==far)continue;need++;}
      for(const ob of G.objs||[]){if(ob.owner===n)continue;const [ox,oz]=[ob.c+.5,ob.r+.5];if(Math.hypot(ox-gx,oz-gz)<AVLB.want&&bs(ox,oz)===far){need++;break;}}
      if(side(g.to[0],g.to[1])!==su)need+=2;}   // 아무 다리로도 못 건너는 건너편
    if(need<=0)continue;if(engAtThreat(n,gx,gz,AVLB.danger))continue;
    const sx=g.fr[1]+.5+(g.c-g.fr[1])*.18,sz=g.fr[0]+.5+(g.r-g.fr[0])*.18;
    J.push({k:'gap',key,g,sx,sz,tx:gx,tz:gz,need});}
  for(const f of G.forts||[]){if(f.k!=='ditch'||f.prog<1||f.nat===n)continue;const key='d'+f.id;if(taken.has(key))continue;
    if(G.fog&&!(typeof sgSeesFort==='function'?sgSeesFort(f,n):seenPt(n,f.x,f.z)))continue;
    if(!mine.some(o=>Math.hypot(o.x-f.x,o.z-f.z)<AVLB.ditchFront))continue;if(engAtThreat(n,f.x,f.z,AVLB.danger))continue;
    const d=Math.hypot(u.x-f.x,u.z-f.z)||1;const sx=f.x+(u.x-f.x)/d*.6,sz=f.z+(u.z-f.z)/d*.6;
    if(!inb(Math.floor(sz),Math.floor(sx))||side(Math.floor(sz),Math.floor(sx))!==su)continue;
    J.push({k:'ditch',key,f,sx,sz,tx:f.x,tz:f.z,need:2});}
  return J;}
function avPick(u){let best=null,bs=-1e9;for(const j of avJobs(u)){const s=j.need*3-Math.hypot(j.sx-u.x,j.sz-u.z)*.5;if(s>bs){bs=s;best=j;}}return best;}
function avStart(u,j){const d=Math.hypot(u.x-j.sx,u.z-j.sz);const p=d>.45?pathPts(u,j.sx,j.sz):[];if(d>.45&&!(p&&p.length)&&d>1.1)return false;
  u._av={...j,t:0,t0:G.time||0};if(p&&p.length){u.path=p;u.dest=[j.sx,j.sz];}else u._av.here=1;return true;}
/* 다리를 놓는다 */
function avLay(u){const A=u._av;const n=u.nat;
  if(A.k==='gap'){const {r,c}=A.g;const x=G.map[r][c];if(!avWater(x))return false;
    const ro=x.brX&&x.brX.ro||A.g.ro;const y={...x,t:'road',ro,rw:1,br:2,rep:1,avlb:1,brHp:AVLB.hp,smoke:0};delete y.brX;G.map[r][c]=y;
    G.navV=(G.navV||0)+1;G.wrkV=(G.wrkV||0)+1;G.brV=(G.brV||0)+1;if(typeof wrkReroute==='function')wrkReroute(c+.5,r+.5,4);
    if(FXH.brFix)try{FXH.brFix(r,c);}catch(e){}}
  else{const f=(G.forts||[]).find(o=>o.id===A.f.id);if(!f)return false;
    (G.avBr=G.avBr||[]).push({x:f.x,z:f.z,ry:Math.atan2(f.z-u.z,f.x-u.x),nat:n});G.avBrV=(G.avBrV||0)+1;fortRemove(f,'bridge');
    G.navV=(G.navV||0)+1;if(typeof wrkReroute==='function')wrkReroute(f.x,f.z,4);}
  u.brg=0;L(`${natName(n)} 교량 전차 ${A.k==='gap'?'물길에':'대전차호 위에'} 다리를 놓음`);try{sfx('build');}catch(e){}bump();return true;}
function avTick(dt){const now=G.time||0;
  for(const u of G.units){if(u.type!=='avlb')continue;if(u.brg==null)u.brg=1;const A=u._av;
    if(A){if(now-A.t0>AVLB.cancel){u._av=null;continue;}
      if(A.k==='gap'?!avWater(G.map[A.g.r][A.g.c]):!(G.forts||[]).some(f=>f.id===A.f.id)){u._av=null;continue;}
      if(u.path&&u.path.length)continue;
      if(Math.hypot(u.x-A.sx,u.z-A.sz)>.45&&!A.here){const p=pathPts(u,A.sx,A.sz);if(p&&p.length){u.path=p;u.dest=[A.sx,A.sz];}else if(Math.hypot(u.x-A.sx,u.z-A.sz)<1.1)A.here=1;else u._av=null;continue;}
      u.face=u.hd=Math.atan2(A.tz-u.z,A.tx-u.x)*180/Math.PI;u.tf=u.hd;
      if(engFoeNear(u.nat,u.x,u.z,2.5))continue;
      A.t+=dt*((u.supp||0)>=1?.5:1);if(A.t<AVLB.lay)continue;
      avLay(u);u._av=null;continue;}
    if(!selfRun(u)||u.hold)continue;
    if(u.brg===0){const d=typeof depotOf==='function'?depotOf(u.nat):null;if(!d)continue;
      if(engAtDepot(u)){u._avR=(u._avR||0)+dt;if(u._avR>=AVLB.reload){u.brg=1;u._avR=0;if(!aiRun(u.nat)||!G.fog)L(`${natName(u.nat)} 교량 전차 다음 다리 실음`);}continue;}
      if(!(u.path&&u.path.length)&&(u._avT||0)<=now){u._avT=now+5;const k=Math.hypot(N/2-d.x,N/2-d.z)||1,tx=d.x+(N/2-d.x)/k,tz=d.z+(N/2-d.z)/k;u.path=pathPts(u,tx,tz);u.dest=[tx,tz];}continue;}
    if((u.path&&u.path.length)||(u._avT||0)>now)continue;u._avT=now+2;
    const j=avPick(u);if(j)avStart(u,j);}}

/* ---------- 2) 지뢰 개척 차량 ---------- */
/* 점 (px,pz)에서 선분까지 거리 */
const segD=(px,pz,x0,z0,x1,z1)=>{const dx=x1-x0,dz=z1-z0,L2=dx*dx+dz*dz||1e-9;const t=Math.max(0,Math.min(1,((px-x0)*dx+(pz-z0)*dz)/L2));return Math.hypot(px-x0-dx*t,pz-z0-dz*t);};
function mcLane(u,tx,tz){const d=Math.hypot(tx-u.x,tz-u.z)||1;const ux=(tx-u.x)/d,uz=(tz-u.z)/d;
  const x0=u.x+ux*MCLV.start,z0=u.z+uz*MCLV.start;const x1=Math.min(N-.05,Math.max(.05,x0+ux*MCLV.len)),z1=Math.min(N-.05,Math.max(.05,z0+uz*MCLV.len));return {x0,z0,x1,z1};}
function mcJobs(u){const n=u.nat,J=[];const mine=engMine(n);const taken=new Set(G.units.filter(o=>o!==u&&o._mc).map(o=>o._mc.id));
  for(const f of G.forts||[]){if(f.prog<1||f.nat===n||(f.k!=='mine'&&f.k!=='wire'))continue;if(taken.has(f.id))continue;
    if(f.k==='mine'?!(typeof mineSeen==='function'&&mineSeen(f,n)):G.fog&&!seenPt(n,f.x,f.z))continue;
    if(!mine.some(o=>Math.hypot(o.x-f.x,o.z-f.z)<MCLV.front))continue;if(engAtThreat(n,f.x,f.z,AVLB.danger))continue;
    // 둘레 3칸 장애물의 가운데를 겨눈다
    let sx=0,sz=0,k=0;for(const o of G.forts){if(o.prog<1||o.nat===n||(o.k!=='mine'&&o.k!=='wire'))continue;if(Math.hypot(o.x-f.x,o.z-f.z)<3){sx+=o.x;sz+=o.z;k++;}}
    J.push({id:f.id,tx:sx/k,tz:sz/k,k});}
  return J;}
function mcPick(u){let best=null,bs=-1e9;for(const j of mcJobs(u)){const d=Math.hypot(j.tx-u.x,j.tz-u.z);const s=j.k*2-d*.5;if(s>bs){bs=s;best=j;}}if(!best)return null;
  const d=Math.hypot(best.tx-u.x,best.tz-u.z)||1;let sx=best.tx+(u.x-best.tx)/d*MCLV.back,sz=best.tz+(u.z-best.tz)/d*MCLV.back;
  if(d<MCLV.back+.3){sx=u.x;sz=u.z;}return {...best,sx,sz};}
function mcFire(u,A){const L0=mcLane(u,A.tx,A.tz);const now=G.time||0;u.lc--;u.firedT=now;
  (G.mcl=G.mcl||[]).push({...L0,nat:u.nat,t:now+MCLV.fuse,by:u.id});G.mclV=(G.mclV||0)+1;
  if(FXH.mclFire)try{FXH.mclFire(u,L0);}catch(e){}try{sfx('launch',1,u.x,u.z);}catch(e){}
  L(`${natName(u.nat)} 지뢰 개척 차량 선형 장약 발사`);bump();
  // 터진 뒤 롤러로 통로 끝까지 확인
  u._mcP={x:L0.x1,z:L0.z1,t:now+MCLV.fuse+.3};}
function mcBoom(m){const {x0,z0,x1,z1}=m;const H=MCLV.half;
  for(const f of (G.forts||[]).slice()){if((f.k==='mine'||f.k==='wire')&&segD(f.x,f.z,x0,z0,x1,z1)<H+(f.k==='wire'?(FORT.wire?FORT.wire.len/2:.3):0))fortRemove(f,'blast');}
  const Ln=Math.hypot(x1-x0,z1-z0);const steps=Math.max(1,Math.round(Ln));
  for(let i=0;i<=steps;i++){const x=x0+(x1-x0)*i/steps,z=z0+(z1-z0)*i/steps;if(FXH.boom)try{FXH.boom(x,z,0,false,{pw:1.4,gl:1});}catch(e){}}
  ubAs(m.nat,()=>{for(const u of G.units.slice()){if(!G.units.includes(u)||UT[u.type].fly)continue;const d=segD(u.x,u.z,x0,z0,x1,z1);if(d>H+.3)continue;
    const k=1-d/(H+.3);const c=UT[u.type].cls;harm(u,c==='inf'?Math.round((7*k+1)*10)/10:Math.round((1.5*k+.3)*10)/10,null,{kind:'blast',x:u.x,z:u.z,rad:.5});
    if(G.units.includes(u))u.supp=Math.min(3,(u.supp||0)+2.5);}});
  // 통로에 닿은 건물(칸 가운데에서 반 칸 + 통로 폭)
  const seenB=new Set();for(let i=0;i<=steps*2;i++){const x=x0+(x1-x0)*i/(steps*2),z=z0+(z1-z0)*i/(steps*2);
    for(let a=Math.floor(z)-1;a<=Math.floor(z)+1;a++)for(let b=Math.floor(x)-1;b<=Math.floor(x)+1;b++){if(!inb(a,b)||seenB.has(a*N+b))continue;const y=G.map[a][b];if(y.t!=='bldg')continue;
      if(segD(b+.5,a+.5,x0,z0,x1,z1)<.5+H){seenB.add(a*N+b);damageBldg(a,b,MCLV.bldg);}}}
  if(typeof wrkProps==='function')for(let i=0;i<=steps;i++)try{wrkProps(x0+(x1-x0)*i/steps,z0+(z1-z0)*i/steps,8,false);}catch(e){}
  try{sfx('boom',1.6,(x0+x1)/2,(z0+z1)/2);}catch(e){}if(typeof V3!=='undefined'&&V3.on)V3.shake=Math.max(V3.shake||0,.15);
  G.navV=(G.navV||0)+1;bump();L(`${natName(m.nat)} 선형 장약 폭발: 지뢰지대 통로 개척`);}
function mcTick(dt){const now=G.time||0;
  if(G.mcl&&G.mcl.length){const due=G.mcl.filter(m=>m.t<=now);if(due.length){G.mcl=G.mcl.filter(m=>m.t>now);for(const m of due)mcBoom(m);}}
  for(const u of G.units){if(u.type!=='mclv')continue;if(u.lc==null)u.lc=MCLV.n;
    if(u.lc<MCLV.n&&engAtDepot(u)){u._mcR=(u._mcR||0)+dt;if(u._mcR>=MCLV.reload){u.lc++;u._mcR=0;}}
    if(u._mcP&&u._mcP.t<=now){const P=u._mcP;u._mcP=null;if(selfRun(u)&&!u.hold&&!u._mc){const p=pathPts(u,P.x,P.z);if(p&&p.length){u.path=p;u.dest=[P.x,P.z];}}}
    const A=u._mc;
    if(A){if(now-A.t0>MCLV.cancel||u.lc<=0||!(G.forts||[]).some(f=>f.id===A.id)){u._mc=null;continue;}
      if(u.path&&u.path.length)continue;
      if(Math.hypot(u.x-A.sx,u.z-A.sz)>.45&&!A.here){const p=pathPts(u,A.sx,A.sz);if(p&&p.length){u.path=p;u.dest=[A.sx,A.sz];}else A.here=1;continue;}
      u.face=u.hd=Math.atan2(A.tz-u.z,A.tx-u.x)*180/Math.PI;u.tf=u.hd;
      if((A.w=(A.w||0)+dt)<1.5)continue;   // 발사대 세우기
      const L0=mcLane(u,A.tx,A.tz);
      if(G.units.some(o=>o.nat===u.nat&&o!==u&&!UT[o.type].fly&&segD(o.x,o.z,L0.x0,L0.z0,L0.x1,L0.z1)<MCLV.half+.6))continue;   // 아군이 비킬 때까지
      mcFire(u,A);u._mc=null;continue;}
    if(!selfRun(u)||u.hold||u.lc<=0)continue;
    if((u.path&&u.path.length)||(u._mcT||0)>now||u._mcP)continue;u._mcT=now+2;
    const j=mcPick(u);if(j){u._mc={...j,t0:now};if(Math.hypot(u.x-j.sx,u.z-j.sz)>.45){const p=pathPts(u,j.sx,j.sz);if(p&&p.length){u.path=p;u.dest=[j.sx,j.sz];}else u._mc.here=1;}}}}
/* 롤러: 지나가며 앞 지뢰를 터뜨려 없앤다(차는 안 다침). 아직 모르는 지뢰도 */
{const _m=mineTick;mineTick=function(dt){if(G.forts&&G.forts.length)for(const u of G.units){if(!UT[u.type].mclr)continue;
    for(const f of G.forts.slice())if(f.k==='mine'&&f.prog>=1&&f.nat!==u.nat&&Math.hypot(f.x-u.x,f.z-u.z)<.42){fortRemove(f,'blast');if(FXH.boom)try{FXH.boom(f.x,f.z,0,false,{pw:.8})}catch(e){}
      if(!aiRun(u.nat)||!G.fog)L(`${natName(u.nat)} 지뢰 롤러가 지뢰를 터뜨림`);}}
  return _m.apply(this,arguments);};}

regHook('rtTick',9060,'engr',function(dt){if(G&&!G.over)try{avTick(dt);mcTick(dt);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
/* 다른 AI 판단(전진·공격)이 이 차들을 앞으로 내몰지 않게(제 일은 위에서 스스로 한다). 사람이 다른 명령을 주면 그만둔다 */
regWrap('aiThink',9060,'engr-hide',function(next,n){const hid=[];
  for(const u of G.units)if(u.nat===n&&!u.job&&(u.type==='avlb'||u.type==='mclv')){u.job=FLEET.hide;hid.push(u);}
  try{return next(n);}finally{for(const u of hid)if(u.job===FLEET.hide)u.job=null;}});
{const man=f=>function(u){if(u){u._av=null;u._mc=null;u._mcP=null;}return f.apply(this,arguments);};
 orderMoveTo=man(orderMoveTo);orderStop=man(orderStop);orderAttack=man(orderAttack);}

/* ---------- 3) AI가 산다 ---------- */
if(typeof aiArmsW==='function'){const _w=aiArmsW;aiArmsW=function(n,E,cnt,total){const w=_w.apply(this,arguments);
  const S=G.nats[n]._sv;if(w&&typeof w==='object'&&!(S&&S.until>(G.time||0)&&w[S.t]>0)){
    // 교량 전차: 끊긴 다리·대전차호가 길을 막고 있으면 하나
    // 세는 건 10초에 한 번(지도 전체를 훑으니 매번 하면 큰 지도에서 무겁다)
    const C=G._engAw||Object.defineProperty(G,'_engAw',{value:{},writable:true,configurable:true,enumerable:false})._engAw;let k=C[n];
    if(!k||k.t<(G.time||0)){let gaps=0,obs=0;
      for(const f of G.forts||[]){if(f.nat===n||f.prog<1)continue;
        if(f.k==='ditch'&&(!G.fog||seenPt(n,f.x,f.z)))gaps++;
        else if((f.k==='mine'||f.k==='wire')&&(f.k==='mine'?(typeof mineSeen==='function'&&mineSeen(f,n)):(!G.fog||seenPt(n,f.x,f.z))))obs++;}
      for(let r=0;r<N&&gaps<2;r++)for(let c=0;c<N;c++){const x=G.map[r][c];if(x.brX&&x.t==='water'){gaps++;break;}}
      k=C[n]={t:(G.time||0)+10,gaps,obs};}
    w.avlb=cnt('avlb')>=1||total<6?0:k.gaps>=2?.2:0;
    // 지뢰 개척 차량: 적 지뢰·철조망이 셋 넘게 보이면 하나
    w.mclv=cnt('mclv')>=1||total<6?0:k.obs>=3?.25:0;}
  return w;};}

/* ---------- 화면 정보 ---------- */
if(typeof uInfo==='function'){const _ui=uInfo;uInfo=function(u){let s=_ui(u);
  if(u.type==='avlb'){const A=u._av;s+=A?(A.t>0?` · 다리 펼치는 중 ${Math.round(A.t/AVLB.lay*100)}%`:' · 다리 놓으러 가는 중'):u.brg===0?(engAtDepot(u)?` · 다음 다리 싣는 중 ${Math.round((u._avR||0)/AVLB.reload*100)}%`:' · 다리 받으러 보급소로'):' · 다리 1개 실음';}
  if(u.type==='mclv'){s+=` · 선형 장약 ${u.lc??MCLV.n}발`;if(u._mc)s+=' · 지뢰지대로 가는 중';else if(u._mcP)s+=' · 통로 확인 대기';}
  return s;};}
