/* ===================== ECH: 대대·중대·소대·분대 4계층 지휘 (AI·부관) =====================
   "AI는 중대·소대 개념 없이 유닛을 낱개로 다루고, 남는 부대를 모두 주공 하나로 몰아 한 덩어리로 뭉친다."
   이제 AI 세력도 사람 세력과 같은 편제(06h-org: 소대 넷까지 → 중대)를 쓰고, 작전 계획(06i-plan)은 무리 낱개가 아니라
   중대 단위로 임무를 쪼개 내린다(위임형 임무 지휘, FM 3-0·FM 3-21.10 소총 중대).
   - 대대(세력의 작전 계획): 공격 목표(OBJ)마다 중대를 하나씩 맡긴다.
       주공 중대 = 가장 센 중대 → 주공 목표.
       조공 중대 = 다음 중대 → 주공에서 6칸 넘게 떨어진 다른 공격 목표. 없으면 같은 목표를 다른 축(옆으로 55°)으로 친다.
       예비 중대 = 중대가 셋 이상이면 가장 약한 중대 → 주공 목표 뒤(우리 기지 쪽) 10칸 자리에서 대기.
       중대가 둘 이하면 주공 중대의 소대 하나(소대가 셋 이상일 때)를 '예비 소대'로 뒤에 둔다.
       남는 중대는 다음 공격 목표로, 목표가 없으면 주공으로.
   - 방어: 위협받는 우리 거점에는 주공 중대가 아닌 소대부터 떼어 붙인다(가장 가까운 소대, 주공 중대는 6칸 손해).
   - 예비대 투입:
       교대(Relief in Place): 주공 중대가 맡을 때 힘의 35% 넘게 잃고 예비 중대가 그 80% 이상 힘이 있으면 서로 바꾼다.
         지친 중대는 예비 자리로 물러나 재편성(증원은 가장 작은 중대로 들어가니 지친 중대부터 채워진다).
       역습: 빼앗긴 지 얼마 안 된 거점(역습 과제)이 있으면 예비대가 먼저 역습한다.
       예비 소대는 주공 중대가 35% 넘게 잃으면 주공에 투입하고, 120초 뒤 다시 하나를 뺀다.
   - 전투력 한계점: 대대(세력) 전투력이 가장 컸을 때의 60% 아래(손실 40%)면 조공을 멈추고 주공에 모은다.
   - 소대 안(화력 기반·측면·예비 분대)과 분대(엄폐·사격·후송)는 06c·06c3·05zc·06c6가 이미 한다.
   AI와 부관(자동) 세력만, 사람이 목표를 준 무리(planUser)는 빼고. 무작위를 쓰지 않는다.
   P.ech = {role:{중대키:'main'|'sup'|'res'|'ext'}, s0:{중대키:맡을 때 힘}, rq(예비 소대 키), pk(가장 컸던 힘), swT, rqT} */
const ECH={pkDecay:.985,supD:6,flank:55,resD:10,relief:.65,reliefR:.8,swap:60,rqRe:120,cul:.6,defPen:6,minG:2};
const echKey=(n,g)=>{const p=g.pq!=null&&typeof orgPq==='function'?orgPq(n,g.pq):null;return p?'c'+p.co:'x';};
const echPk=g=>g.pq!=null?'q'+g.pq:'g'+g.id;
const echCoName=(n,k)=>{if(k[0]==='q'&&typeof orgPq==='function'){const p=orgPq(n,+k.slice(1));return p?p.name:'소대';}const c=k[0]==='c'&&typeof orgCo==='function'?orgCo(n,+k.slice(1)):null;return c?c.name:'직할';};
/* 편제가 있고 무리가 셋 이상이면 4계층으로 짠다 */
function echOn(n,free){if(G&&(G.camp||G.scn))return false;   // 캠페인·시나리오 임무는 정해진 목표에 힘을 모으는 편이 이긴다(시험: 방송국 탈환 2/3 → 0/3)
  if(!G||!G.org||!G.org[n]||typeof orgOn!=='function'||!orgOn(n)||!aiRun(n))return false;return (free||[]).length>=ECH.minG&&G.org[n].co.length>=1;}
/* 걸을 수 있는 가까운 칸 */
function echSpot(x,z){const cl=v=>Math.max(.5,Math.min(N-.5,v));x=cl(x);z=cl(z);
  for(let r=0;r<4;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const c=Math.floor(x)+dx,rr=Math.floor(z)+dz;
    if(rr<0||c<0||rr>=N||c>=N)continue;const t=G.map[rr][c];if(t&&mcost('rifle',t)<Infinity&&t.t!=='bldg')return [c+.5,rr+.5];}
  return [x,z];}
/* 예비 자리: 목표에서 우리 기지 쪽으로 resD 칸 */
function echResPt(n,x,z){const d=depotOf(n);const dx=d.x-x,dz=d.z-z,L=Math.hypot(dx,dz)||1;const k=Math.min(ECH.resD,L*.6)/L;return echSpot(x+dx*k,z+dz*k);}
/* 측면 집결지: 주공 접근 방향을 옆으로 돌린 자리 */
function echFlankAsm(n,x,z,side){const d=depotOf(n);const a=Math.atan2(d.z-z,d.x-x)+side*ECH.flank*Math.PI/180;return echSpot(x+Math.cos(a)*PLAN.asmD,z+Math.sin(a)*PLAN.asmD);}
function echAssign(n,P,C){const {T,free,gid,want,atk,def,old,A,have,byId}=C;let main=C.main;const t=G.time||0;
  const E=P.ech||(P.ech={role:{},s0:{},pk:0,swT:-99,rqT:-99,cul:false});
  const put=(g,x)=>{A[g.id]=x.id;have[x.id]=(have[x.id]||0)+g.s;left.delete(g.id);};
  const left=new Set(free.map(g=>g.id));
  // 전투력 한계점: 최근 2분쯤 안의 가장 큰 힘(계획마다 1.5%씩 잊는다)보다 40% 넘게 줄면 조공을 멈춘다
  const tot=free.reduce((a,g)=>a+g.s,0);E.pk=Math.max(tot,(E.pk||0)*ECH.pkDecay);
  const cul=E.pk>0&&tot<E.pk*ECH.cul;if(cul&&!E.cul)planLog(n,`대대 전투력 한계(손실 ${Math.round(100-tot/E.pk*100)}%): 조공 멈추고 주공에 집중`);E.cul=cul;
  // 1) 방어: 하던 무리 먼저, 모자라면 주공 중대가 아닌 가까운 무리
  for(const x of def){for(const g of free){if(!left.has(g.id)||old[g.id]!==x.id)continue;if(have[x.id]>=x.need*PLAN.keep&&Math.hypot(g.x-x.x,g.z-x.z)>=4)continue;put(g,x);}
    while(have[x.id]<x.need){let best=null,bd=1e9;for(const id of left){const g=gid[id];const d=Math.hypot(g.x-x.x,g.z-x.z)+(E.role[echKey(n,g)]==='main'?ECH.defPen:0);if(d<bd){bd=d;best=g;}}
      if(!best)break;put(best,x);}}
  // 2) 남은 무리를 중대로 묶는다
  const CO=new Map();for(const id of left){const g=gid[id];const k=echKey(n,g);if(!CO.has(k))CO.set(k,{k,gs:[],s:0});const c=CO.get(k);c.gs.push(g);c.s+=g.s;}
  let loose=CO.get('x');CO.delete('x');
  // 중대가 하나뿐이면(보통 크기 지도의 AI는 중대 하나쯤) 중대장이 소대 단위로 같은 일을 나눈다: 주공 소대·조공 소대·예비 소대
  const plat=CO.size<2;
  if(plat){CO.clear();loose=null;for(const id of left){const g=gid[id];const k=echPk(g);if(!CO.has(k))CO.set(k,{k,gs:[],s:0});const c=CO.get(k);c.gs.push(g);c.s+=g.s;}}
  const cos=[...CO.values()].sort((a,b)=>b.s-a.s||(a.k<b.k?-1:1));
  const R={};const was=k=>E.role[k];
  let mc=cos.find(c=>was(c.k)==='main')||null;let rc=cos.find(c=>was(c.k)==='res')||null;
  if(!mc)mc=cos.find(c=>c!==rc)||rc;if(rc===mc)rc=null;
  if(mc)R[mc.k]='main';
  const rest=cos.filter(c=>c!==mc&&c!==rc);
  if(cos.length>=3&&!rc)rc=rest.length?rest.splice(rest.length-1,1)[0]:null;   // 가장 약한 중대가 예비
  else if(cos.length<3&&rc){rest.push(rc);rc=null;}
  if(rc)R[rc.k]='res';
  // 교대: 주공 중대가 35% 넘게 잃고 예비가 넉넉하면 바꾼다
  if(mc&&rc&&E.s0[mc.k]&&mc.s<E.s0[mc.k]*ECH.relief&&rc.s>=mc.s*ECH.reliefR&&t-E.swT>ECH.swap){
    planLog(n,`교대: ${echCoName(n,mc.k)}(손실 ${Math.round(100-mc.s/E.s0[mc.k]*100)}%) 뒤로 빼 재편성, 예비 ${echCoName(n,rc.k)} 투입`);
    [mc,rc]=[rc,mc];R[mc.k]='main';R[rc.k]='res';E.s0[mc.k]=mc.s;E.swT=t;}
  const sc=cul||plat?null:rest.shift()||null;   // 중대 하나(소대 단위)면 조공을 따로 내지 않는다: 작은 병력은 한 목표에 모은다
  if(sc)R[sc.k]='sup';for(const c of rest)R[c.k]=plat?'main':'ext';
  for(const k in R)if((R[k]==='main'||R[k]==='sup')&&(R[k]!==E.role[k]||CO.get(k).s>(E.s0[k]||0)))E.s0[k]=CO.get(k).s;   // 맡을 때 힘(증원이 오면 늘린다)
  // 3) 과제 정하기
  const add=x=>{if(!byId[x.id]){T.push(x);byId[x.id]=x;have[x.id]=have[x.id]||0;}if(!want.includes(x))want.push(x);return x;};
  const cnt=atk.find(x=>x.cnt&&x!==main);
  const others=atk.filter(x=>x!==main&&!x.stall);
  // 주공 중대(mc)가 있으면 자기 위치에서 가장 가까운 축선 거점을 우선 검증
  // 접적 전(06i8 mtcOn)에는 쓰지 않는다: 적을 모를 때 가장 가까운 빈 거점만 골라 자기 진영 가장자리를 훑느라 첫 교전이 늦었다
  if(mc&&atk.length&&!(G.nats[n]&&G.nats[n].intent)&&!(typeof mtcOn==='function'&&mtcOn(n))){
    const mcx=mc.gs.reduce((a,g)=>a+g.x,0)/mc.gs.length,mcz=mc.gs.reduce((a,g)=>a+g.z,0)/mc.gs.length;
    const bestMc=atk.slice().sort((a,b)=>(b.sc-Math.hypot(b.x-mcx,b.z-mcz)*1.6)-(a.sc-Math.hypot(a.x-mcx,a.z-mcz)*1.6))[0];
    if(bestMc&&(!main||bestMc.id!==main.id&&Math.hypot(bestMc.x-mcx,bestMc.z-mcz)+4<Math.hypot(main.x-mcx,main.z-mcz))){
      main=bestMc;C.main=main;P.main=main.id;if(!want.includes(main))want.push(main);
    }
  }
  const others2=atk.filter(x=>x!==main&&!x.stall);
  let supT=null;
  if(sc){
    const scx=sc.gs.reduce((a,g)=>a+g.x,0)/sc.gs.length,scz=sc.gs.reduce((a,g)=>a+g.z,0)/sc.gs.length;
    // 조공 중대 자신의 위치에서 가장 가까운 미점령 거점을 우선 선택(중앙 직진·축선 교차 방지)
    const cand=others2.filter(x=>!main||Math.hypot(x.x-main.x,x.z-main.z)>=4.5);
    const pool=cand.length?cand:others2;
    supT=pool.length?pool.slice().sort((a,b)=>(Math.hypot(a.x-scx,a.z-scz)-a.sc*.12)-(Math.hypot(b.x-scx,b.z-scz)-b.sc*.12))[0]:null;
    if(!supT&&main){// 같은 목표를 다른 축으로(옆 55°): 조공 중대가 더 가까운 쪽
      const L=echFlankAsm(n,main.x,main.z,1),Rr=echFlankAsm(n,main.x,main.z,-1);
      const asm0=Math.hypot(L[0]-scx,L[1]-scz)<=Math.hypot(Rr[0]-scx,Rr[1]-scz)?L:Rr;
      supT=add({...main,id:main.id+'f',asm0,asm:null,go:false,arr:null,flank:1,need:main.need*.5,why:'측면 조공'});}
    if(supT&&!want.includes(supT))want.push(supT);
  }
  P.sup=supT?supT.id:null;
  let resT=null;const anchor=main||def[0]||null;
  if(anchor){const [rx,rz]=echResPt(n,anchor.x,anchor.z);resT={id:'res',k:'res',obj:null,x:rx,z:rz,r:Math.floor(rz),c:Math.floor(rx),v:0,est:0,need:0,name:'예비대 대기',why:'예비대'};}
  const give=(c,x)=>{if(!c||!x)return;for(const g of c.gs)put(g,x);};
  if(mc)give(mc,main||def[0]||supT);
  if(plat)for(const c of rest)give(c,main||def[0]);
  if(sc)give(sc,supT||main);
  for(const c of cos)if(R[c.k]==='ext'){const x=others.find(q=>q!==supT&&!Object.values(A).includes(q.id))||main||def[0];give(c,x);}
  if(rc){if(cnt){give(rc,cnt);if(E.lastCnt!==cnt.id){E.lastCnt=cnt.id;planLog(n,`예비 ${echCoName(n,rc.k)}: ${planName(cnt)} 역습`);}}
    else if(resT)give(rc,add(resT));else give(rc,main);}
  if(loose)give(loose,main||def[0]||supT);
  // 4) 예비 소대(중대가 둘 이하): 주공 중대의 가장 뒤 소대 하나
  if(!rc&&mc&&main&&resT){const by=new Map();for(const g of mc.gs){const k=echPk(g);if(!by.has(k))by.set(k,[]);by.get(k).push(g);}
    const spent=mc.s<(E.s0[mc.k]||mc.s)*ECH.relief;
    if(E.rq&&spent){planLog(n,`예비 소대 투입: ${echCoName(n,mc.k)} 손실이 커 주공에 합류`);E.rq=null;E.rqT=t;}
    if(!E.rq&&!spent&&by.size>=3&&t-E.rqT>ECH.rqRe){let bk=null,bd=-1;for(const [k,gs] of by){const d=Math.min(...gs.map(g=>Math.hypot(g.x-main.x,g.z-main.z)));if(d>bd){bd=d;bk=k;}}E.rq=bk;}
    if(E.rq&&by.has(E.rq)){add(resT);for(const g of by.get(E.rq)){have[main.id]-=g.s;A[g.id]=resT.id;have[resT.id]+=g.s;}}
    else if(E.rq&&!by.has(E.rq))E.rq=null;}
  // 5) 바뀐 역할 알리기
  const sig=Object.keys(R).sort().map(k=>k+R[k]).join(',')+(supT?supT.id:'');
  if(sig!==E.sig){E.sig=sig;const nm=x=>x?planName(x):'-';const parts=[];
    for(const c of cos){const r=R[c.k];parts.push(`${echCoName(n,c.k)} ${r==='main'?`주공 ${nm(main)}`:r==='sup'?`조공 ${nm(supT)}${supT&&supT.flank?'(측면)':''}`:r==='res'?(cnt?`역습 ${nm(cnt)}`:'예비'):`공격 ${nm(Object.values(A).map(id=>byId[id]).find(x=>x&&x.k==='atk'&&x!==main&&x!==supT))}`}`);}
    if(parts.length)planLog(n,`대대 작전: ${parts.join(' · ')}`);}
  E.role=R;E.sup=supT?supT.id:null;
  return E;}
/* 이 중대(키)의 역할: UI·관전 */
function echRole(n,coId){const P=G.plan&&G.plan[n];return P&&P.ech&&P.ech.role?P.ech.role['c'+coId]||null:null;}
const ECH_RN={main:'주공',sup:'조공',res:'예비',ext:'공격'};
