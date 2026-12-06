/* ===================== 작전 3단계: 준비 → 전투(4막) → 사후 평가 (계획 v2 묶음 I, 마스터 명세 M3-1) =====================
   근거: FM 3-0(2025) 작전 과정 '계획·준비·실행·평가', ATP 3-21.8(2024) 부대 지휘 절차(1/3·2/3 규칙),
   ATP 3-09.30 화력 계획(사전 계획 표적 TRP·표적 번호), 육군 TC 25-20 / '사후 강평 지침'(AAR 네 질문).
   1) 준비(Phase A): 판이 열리면 세력마다 사전 표적(TRP)을 3~5곳 등록한다. 아무도 조작하지 않아도 된다.
      - 적이 올 길목: 우리 출발선에서 적 쪽으로 35~75% 들어간 곳의 거점·교차로를, 서로 6칸(약 75m) 넘게 떨어지게 고른다.
      - 표적 번호는 실제처럼 세력마다 받은 표적 블록 두 글자 + 네 자리(AA1001, AB1001…).
      - 2분마다 다시 본다: 전선이 넘어가 우리 후방이 된 표적은 지우고 앞쪽에 새로 잡는다.
      - 포병 사격을 마치면 그 자리를 '표적으로 기록'(Record As Target)해 다음 사격이 빨라진다. 최대 개수를 넘으면 오래된 것부터 지운다.
      - 사람이 하는 판(자유 전투)은 전투 시계가 멈춘 채 '작전 준비' 판이 20초 뜬다(08y6-loop-ui). 그동안 지도를 누르면 표적을 더하거나 뺀다.
        시간이 다 되거나 [작전 개시]를 누르면 시작한다. 판을 연 뒤 첫 틱이 흐르면 준비는 끝난다(시험·관전은 바로 전투).
   2) 사전 표적 사격: 등록한 표적 2.2칸(약 27m) 안을 포병으로 치면 사격 제원이 이미 있으니 조정 사격 없이 바로 효력사.
      탄착이 표적 쪽으로 45% 모이고(크게 빗나간 탄도 같이 당겨짐), 일제 사격 간격이 40% 짧아진다.
   3) 전투(Phase B) 4막: 세력마다 지금 몇 막인지 적는다(사후 평가의 시간표, 화면 위 시계 옆에 표시).
      1막 정찰·상황 발전 → 적과 처음 접촉(미상 접촉 이상)하면 2막 고립·화력 준비 → 우리 부대 둘 이상이 아직 못 가진 거점 3.5칸 안에
      닿으면 3막 돌파·소탕 → 거점을 차지하면 4막 재편성·역습 대비(05zd-doctrine의 강화·재편성: 탄약 나눠 맞추기·LACE 보고가 이때 돈다)
      → 90초 지나거나 거점을 잃으면 다음 목표를 향해 다시 2막.
      AI·부관 세력은 2막에서 주공 목표 둘레에 사전 표적이 있고 그 둘레에 적이 보이며 우리 선두가 4~9칸 떨어져 있으면
      돌격 전에 한 번 '준비 사격'을 부른다(목표마다 한 번, 지휘점수·재정비·시야·제네바·아군 오사 규칙은 그대로 support가 따진다).
   4) 사후 평가(Phase C): 06zd-aar.js가 모으고, 08y6-loop-ui.js가 전투 후 기록 화면에 보여 준다. */
const LOOP={trpR:2.2,trpN:{s:3,m:4,l:5,xl:5,xxl:5},trpGap:6,ratX:2,trpBand:[.35,.75],replan:120,tight:.55,fast:.6,
  act:{dt:1,near:3.5,cons:90,prepLo:4,prepHi:9,prepFoe:2.5},
  names:['준비','정찰·상황 발전','고립·화력 준비','돌파·소탕','재편성·역습 대비'],
  block:['AA','AB','AC','AD']};
function loopOf(){if(!G)return null;return G.loop||(G.loop={ph:'fight',act:{},hist:[],t4:{},prepd:{},trpI:{}});}
const loopNow=()=>(G&&G.time)||0;
function rptList(n){G.trp=G.trp||{};return G.trp[n]||(G.trp[n]=[]);}
function rptCap(){return LOOP.trpN[G.size]||4;}
function rptName(n,i){return (LOOP.block[G.order.indexOf(n)]||'AE')+String(1000+i);}
function rptAdd(n,x,z,src){const L=rptList(n);const S=loopOf();S.trpI[n]=(S.trpI[n]||0)+1;
  const p={id:S.trpI[n],no:rptName(n,S.trpI[n]),x:Math.round(x*10)/10,z:Math.round(z*10)/10,src,t:Math.round(loopNow()),used:0};L.push(p);
  // 넘치면(사격 후 기록은 2곳 더) 사격 후 기록 중 오래된 것 → 계획 표적 중 오래된 것. 사람이 찍은 것은 남긴다
  while(L.length>rptCap()+(src==='user'?0:LOOP.ratX)){let i=L.findIndex(q=>q.src==='rat'&&q!==p);if(i<0)i=L.findIndex(q=>q.src==='plan'&&q!==p);if(i<0)break;L.splice(i,1);}
  return p;}
function rptNear(n,x,z,R){let b=null,bd=R??LOOP.trpR;for(const p of rptList(n)){const d=Math.hypot(p.x-x,p.z-z);if(d<=bd){bd=d;b=p;}}return b;}
function rptDel(n,p){const L=rptList(n);const i=L.indexOf(p);if(i>=0)L.splice(i,1);return i>=0;}
/* 길목 후보: 우리 출발선에서 적 쪽으로 깊이 35~75% 안의 거점·교차로·광장 */
function rptScore(n,r,c){const x=G.map[r][c];if(!x||x.t==='water')return -1e9;
  const D=(typeof frEdge==='function'?frEdge(n,r,c):r)/Math.max(1,N-1);const [lo,hi]=LOOP.trpBand;if(x.obj!=null?D<.15:D<lo||D>hi)return -1e9;
  let s=-Math.abs(D-.55)*6;
  if(x.obj!=null)s+=x.owner===n?1.5:3.5;
  else if(x.t==='road'){let k=0;for(const [a,b] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(inb(a,b)&&G.map[a][b].t==='road')k++;if(k>=3)s+=1.6;else if(k===2)s+=.3;}
  else if(x.t==='plaza')s+=.8;else if(x.t==='bldg')s-=.6;
  if(typeof zoneAt==='function'&&G.zone&&G.zone[n]){const z=zoneAt(n,c+.5,r+.5);if(z==='front')s+=1.5;else if(z==='rear')s-=3;}
  return s;}
/* 등록(빈자리만 채운다). 무작위를 쓰지 않는다 */
function rptPlan(n){const L=rptList(n);const want=rptCap();const own=()=>L.filter(q=>q.src!=='rat').length;if(own()>=want)return 0;const C=[];
  for(let r=1;r<N-1;r+=2)for(let c=1;c<N-1;c+=2){const s=rptScore(n,r,c);if(s>-1e8)C.push([s,r,c]);}
  for(const o of G.objs||[]){const s=rptScore(n,o.r,o.c);if(s>-1e8)C.push([s+.01,o.r,o.c]);}
  C.sort((a,b)=>b[0]-a[0]||a[1]-b[1]||a[2]-b[2]);let k=0;
  for(const [,r,c] of C){if(own()>=want)break;const x=c+.5,z=r+.5;if(L.some(p=>Math.hypot(p.x-x,p.z-z)<LOOP.trpGap))continue;rptAdd(n,x,z,'plan');k++;}
  return k;}
/* 전선이 넘어가 우리 후방이 된 계획 표적은 지운다 */
function rptReplan(n){const L=rptList(n);if(typeof zoneAt==='function')for(let i=L.length-1;i>=0;i--){const p=L[i];if(p.src==='plan'&&zoneAt(n,p.x,p.z)==='rear')L.splice(i,1);}return rptPlan(n);}

/* ---------- 막(전투 4막) ---------- */
function loopAct(n){const S=loopOf();return S?S.act[n]||1:1;}
function loopSet(n,a,why){const S=loopOf();const was=S.act[n]||1;if(was===a)return;S.act[n]=a;S.hist.push({n,a,t:Math.round(loopNow()),why:why||''});if(S.hist.length>80)S.hist.shift();
  if(a===4)S.t4[n]=loopNow();
  if(typeof tacN==='function')tacN('loop_act'+a);
  if(typeof document!=='undefined'&&n===G.viewer&&!isAI(n)&&!G.boot&&typeof toast==='function')toast(`${a}막 · ${LOOP.names[a]}${why?' — '+why:''}`);}
const loopFoe=(e,n)=>hostile(e.nat,n)&&!e.dead&&!UT[e.type].fly;
/* 세력 n이 적과 접촉했나(미상 접촉 이상) */
function loopContact(n){for(const e of G.units){if(!loopFoe(e,n))continue;
  if(typeof awLv==='function'){if(awLv(e,n)>=2)return true;}else if(!G.fog||seen(e,n))return true;}return false;}
/* 아직 못 가진 거점 가까이 붙은 우리 지상 부대 수(가장 많은 거점) */
function loopAssault(n){let best=0,ob=null;for(const o of G.objs||[]){if(G.map[o.r][o.c].owner===n)continue;const x=o.c+.5,z=o.r+.5;let k=0;
  for(const u of G.units)if(u.nat===n&&!UT[u.type].fly&&!UT[u.type].logi&&Math.hypot(u.x-x,u.z-z)<=LOOP.act.near)k++;if(k>best){best=k;ob=o;}}return {k:best,o:ob};}
/* 거점 주인이 바뀌면 차지한 세력이 강화·재편성(05zd-doctrine docConsolidate: 탄약 나눠 맞추기·사기·LACE 보고·15초 거점 경계).
   예전에는 칸 단위 이동(afterMove)에서만 불려서 구역 점령(05l-objs) 뒤로는 한 번도 돌지 않았다 */
function loopCapture(t){const S=loopOf();const O=S.own||(S.own={});
  (G.objs||[]).forEach((o,i)=>{const w=G.map[o.r][o.c].owner;const was=O[i];O[i]=w;if(was===undefined||w==null||w===was||typeof docConsolidate!=='function')return;
    const last=(G.cons||[]).slice(-1)[0];if(last&&last.obj===o&&last.n===w&&t-last.t<3)return;
    const rep=docConsolidate(w,o,t);if(rep&&typeof docAceFx==='function'){let b=null,bd=1e9;for(const u of G.units)if(u.nat===w){const d=Math.hypot(u.x-o.c-.5,u.z-o.r-.5);if(d<bd){bd=d;b=u;}}if(b)try{docAceFx(rep,b);}catch(e){}}});}
function loopActTick(){const S=loopOf();const t=loopNow();loopCapture(t);
  for(const n of G.order){const N2=G.nats[n];if(!N2||!N2.alive)continue;const a=S.act[n]||1;const oc=objCount(n);const was=S.oc?S.oc[n]:undefined;(S.oc=S.oc||{})[n]=oc;
    if(was!=null&&oc>was&&a>1){loopSet(n,4,'거점 확보');continue;}   // 접촉 전에 빈 거점을 차지한 것은 아직 1막
    if(a===4){if(was!=null&&oc<was){loopSet(n,2,'거점 잃음');continue;}if(t-(S.t4[n]??t)>=LOOP.act.cons)loopSet(n,2,'다음 목표');continue;}
    if(a===1){if(loopContact(n))loopSet(n,2,'적과 접촉');continue;}
    if(a===2){if(loopAssault(n).k>=2)loopSet(n,3,'목표 진입');else loopPrepFire(n,t);continue;}
    if(a===3){if(loopAssault(n).k<1)loopSet(n,2,'');}}}
/* 2막 준비 사격(AI·부관 세력): 주공 목표 둘레의 사전 표적으로, 목표마다 한 번 */
function loopPrepFire(n,t){if(!aiRun(n)||G.boot)return;const S=loopOf();const P=typeof planMainOf==='function'?planMainOf(n):null;if(!P)return;
  const ox=P.x??(P.c+.5),oz=P.z??(P.r+.5);if(ox==null||oz==null||isNaN(ox))return;const key=Math.floor(ox)+','+Math.floor(oz);const D=S.prepd[n]||(S.prepd[n]={});if(D[key])return;
  const p=rptNear(n,ox,oz,LOOP.trpR+1);if(!p)return;
  let lead=1e9;for(const u of G.units)if(u.nat===n&&!UT[u.type].fly&&!UT[u.type].logi)lead=Math.min(lead,Math.hypot(u.x-p.x,u.z-p.z));
  if(lead<LOOP.act.prepLo||lead>LOOP.act.prepHi)return;
  // 적이 가진 목표이거나, 그 둘레에 아는 적(미상 접촉 이상)이 있을 때
  const ow=tileAt(ox,oz);const held=ow&&ow.owner!=null&&ow.owner!==n&&hostile(ow.owner,n);
  const foe=held||G.units.some(e=>loopFoe(e,n)&&Math.hypot(e.x-p.x,e.z-p.z)<=LOOP.act.prepFoe&&(typeof awLv==='function'?awLv(e,n)>=2:!G.fog||seen(e,n)));if(!foe)return;
  if(support(n,'arty',Math.floor(p.z),Math.floor(p.x))){D[key]=t;if(typeof tacN==='function')tacN('loop_prep');}}

/* ---------- 엔진에 걸기 ---------- */
regHook('newGame',10070,'loop',function(){if(!G)return;G.loop=null;G.trp={};const S=loopOf();S.ph='prep';
  for(const n of G.order)try{rptPlan(n);}catch(e){hookErr('newGame','loop',e);}});
regHook('rtTick',9700,'loop',function(){if(!G||G.over||!G.order)return;const S=loopOf();const t=loopNow();
  if(S.ph==='prep'){S.ph='fight';S.t0=t;S.hist.push({n:-1,a:1,t:Math.round(t),why:'작전 개시'});for(const n of G.order)if(!S.act[n])S.act[n]=1;}
  if((S.nxA??-1)<=t){S.nxA=t+LOOP.act.dt;loopActTick();}
  if((S.nxP??LOOP.replan)<=t){S.nxP=t+LOOP.replan;for(const n of G.order)if(G.nats[n].alive)rptReplan(n);}});
/* 포병 사격: 사전 표적이면 바로 효력사(모이고 빨라짐), 아니면 끝난 뒤 표적으로 기록 */
regWrap('support',9700,'trp',function(next,n,kind,r,c){if(kind!=='arty'||!G||!G.trp)return next(n,kind,r,c);
  const x=c+.5,z=r+.5;const p=rptNear(n,x,z);const sh=G.shells||[];const id0=sh.reduce((m,s)=>Math.max(m,s.id||0),0);
  const ok=next(n,kind,r,c);if(!ok)return ok;const t=loopNow();
  if(p){p.used++;for(const s of G.shells||[]){if(!(s.id>id0)||s.n!==n)continue;s.x1=x+(s.x1-x)*LOOP.tight;s.z1=z+(s.z1-z)*LOOP.tight;s.mis=false;if(s.t0>t)s.t0=t+(s.t0-t)*LOOP.fast;}
    if(typeof tacN==='function')tacN('trp_fire');}
  else{rptAdd(n,x,z,'rat');if(typeof tacN==='function')tacN('trp_rat');}
  return ok;});
/* 통합 재편성(묶음 H 뒤 '가만히 노는 보병'이 늘어난 몫): 전투력 흑으로 후방 거점 경계를 맡은 소대(06c8-supp p._dep)는
   증원도 합류도 받지 않아(지키는 소대는 받지 않음) 끝까지 그 자리에 남았다. ATP 3-21.8 재편성처럼 인원을 다른 소대로 돌린다:
   경계를 60초 넘게 했고 둘레 8칸에 아는 적이 없으며, 14칸 안에 자리가 남는(합쳐 분대 TAC.size+1 이하) 우리 공격 소대가 있으면
   거점에 분대 하나(가장 가까운)만 경계로 남기고 나머지 분대를 그 소대로 넘긴다. 사람 소대는 그대로(명령으로). */
function loopMerge(p,t){const M=tacMembers(p);if(M.length<2)return false;const c=tacCtr(p);if(!c)return false;
  if(tacKnown(p.nat).some(k=>Math.hypot(k.x-c[0],k.z-c[1])<8))return false;
  let best=null,bd=14;for(const q of tacPl()){if(q===p||q.nat!==p.nat||q.human||q.mode!=='attack'||q._culm||q._dep)continue;const Q=tacMembers(q);if(!Q.length||Q.length+M.length-1>TAC.size+1)continue;
    const qc=tacCtr(q);const d=qc?Math.hypot(qc[0]-c[0],qc[1]-c[1]):1e9;if(d<bd){bd=d;best=q;}}
  if(!best)return false;const ox=p.obj?p.obj[1]+.5:c[0],oz=p.obj?p.obj[0]+.5:c[1];
  const keep=M.slice().sort((a,b)=>Math.hypot(a.x-ox,a.z-oz)-Math.hypot(b.x-ox,b.z-oz))[0];
  for(const u of M){if(u===keep)continue;p.mem=p.mem.filter(id=>id!==u.id);best.mem.push(u.id);u.pl=best.id;u.tk={role:'move',at:t};}
  p._dep=0;if(typeof tacN==='function')tacN('merge');
  if(typeof suphRep==='function')suphRep(p,[keep],`통합 재편성 — 분대 ${M.length-1}개를 옆 소대로, 1개 분대는 거점 경계`);return true;}
regWrap('tacPlatoon',699,'merge',function(next,p,K,objs){try{if(p._dep&&!p.human){const t=loopNow();p._depT=p._depT??t;
    if(t-p._depT>=60&&(p._mgT??-99)<=t){p._mgT=t+10;loopMerge(p,t);}}}catch(e){hookErr('tacPlatoon','merge',e);}
  return next(p,K,objs);});
