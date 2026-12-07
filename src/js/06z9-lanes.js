/* ===================== 5대 동선: 전선·후방·이동·수송·후송 (마일스톤 1-4) =====================
   구역(05p2-zone: 세력마다 자기가 아는 전선 기준 front·buffer·rear)으로 비전투 차량의 길을 나눈다.
   - 전선(front): 전투 부대만. 스스로 움직이는 비전투 차량(보급 트럭·구급차·구난차·자주포·다연장·지휘차·이동 지휘소)은
     전방 구역에 들어가지 않는다. 가는 길이 전방으로 들어가면 그 앞에서 끊고, 이미 전방에 서 있으면 보급소 쪽으로 빠진다.
     연락차(코란도)는 일부러 앞에 나가 살피는 정찰 차량이라 뺀다. 사람이 직접 몬 차(수동)는 명령대로 간다.
   - 수송: 보급 트럭은 받을 부대가 전방에 있으면 완충 구역(전선 7~15칸 뒤)의 탄약 보급점(LRP)까지만 간다.
     트럭이 보급점에 서면 탄약이 모자란(부대 SOP autoResupplyAt, 기본 30%) 그 부대가 교전 중이 아닐 때 받으러 왔다가
     다 받으면(90%) 원래 자리로 돌아간다(교대 수령). 사람이 지휘하는 부대도 쉬고 있으면(자리 고수가 아니고 마지막 명령 뒤 20초)
     똑같이 다녀온다. 30초 안에 못 오면 트럭은 다른 부대로 간다.
   - 후송: 구급차 대기 자리(이동 환자집결지)는 전방 구역 밖에서 고른다. 들것조는 구급차까지만 나르고 분대로 돌아가며,
     구급차가 병원·구호소·집결지까지 왕복한다(05m-med 3단계 릴레이).
   - 구난차는 고장 차량을 회수하러 갈 때만 전방에 들어간다(적이 바로 곁이면 기다리는 06g-logi 규칙은 그대로). 일을 마치면 다시 전방 밖으로.
   - 후방·이동: 보급소·환자집결지·포병 자리는 원래 출발 지역(후방)이다. 명령의 행군/전술 방식은 02c-order가 구역으로 정한다.
   실측: node tools/lanes.mjs (AI 판에서 비전투 차량의 전방 체류·손실). */
const LANE={types:{sup:1,amb:1,rec:1,spg:1,mlrs:1,rexton:1,tasman:1},dt:1,step:.5,lrpWait:30,come:.3,full:.9,comeMax:25,quiet:5,suppQ:.2,ordQuiet:20,here:1.2};
const lnFront=(n,x,z)=>typeof zoneAt==='function'&&zoneAt(n,x,z)==='front';
/* (x,z)에서 (tx,tz) 쪽으로 걸으며 처음 나오는 전방 밖 자리. 끝까지 전방이면 null */
function lnBack(u,x,z,tx,tz){const dx=tx-x,dz=tz-z,L=Math.hypot(dx,dz);if(L<.01)return lnFront(u.nat,x,z)?null:[x,z];
  for(let s=0;s<=L;s+=LANE.step){const px=x+dx/L*s,pz=z+dz/L*s;if(lnFront(u.nat,px,pz))continue;
    const ok=typeof walkable!=='function'||walkable(u,px,pz);if(ok)return [px,pz];}
  return null;}
const lnHome=u=>typeof depotOf==='function'?depotOf(u.nat):ccpBase(u.nat);
/* 이 차량에 동선 규칙을 적용하나 */
/* 상륙 해안(해변·섬·절벽, 10d-landexit lxZone)에 있는 차는 뺀다: 상륙전에서는 해변이 곧 전방이고, 모든 차가 내륙으로 빠져나가야 한다 */
const lnBeach=u=>!!(G.camp&&typeof lxZone==='function'&&lxZone(tileAt(u.x,u.z)));
function lnRuled(u){return LANE.types[u.type]&&!lnBeach(u)&&!(u.type==='rec'&&u.lj&&u.lj.k==='fix')&&!UT[u.type].fly&&selfRun(u)&&u.tow==null&&u.towBy==null&&!u.pax;}

/* ---------- 1) 전선 진입 금지 ---------- */
function lnGuard(u,t){const fresh=u.path!==u._lnP;if(!fresh&&(u._lnT||0)>t)return;u._lnT=t+LANE.dt;const n=u.nat;
  try{
  if(lnFront(n,u.x,u.z)){
    // 이미 전방: 길 끝이 전방 밖이면 그대로 빠져나가게 두고, 아니면 보급소 쪽 첫 안전 자리로
    const P=u.path;if(P&&P.length){const e=P[P.length-1];if(!lnFront(n,e[0],e[1]))return;}
    const h=lnHome(u);const p=lnBack(u,u.x,u.z,h.x,h.z)||[h.x,h.z];
    // 물러날 자리에 이미 와 있으면(보급소까지 전방에 들어감) 더 갈 데가 없다: 같은 길을 매 틱 다시 주면 제자리에서 영영 '가는 중'이 된다
    if(Math.hypot(p[0]-u.x,p[1]-u.z)<LANE.here)return;const Q=pathPts(u,p[0],p[1]);
    if(Q&&Q.length){const e=Q[Q.length-1];if(Math.hypot(e[0]-u.x,e[1]-u.z)<LANE.here)return;}   // 자리가 막혀 길이 바로 앞에서 끝나도 마찬가지(교통의 빈자리 찾기와 서로 길을 뒤집지 않게)
    if(Q&&Q.length){u.path=Q;u.dest=[p[0],p[1]];u.tgt=null;u.tgtTile=null;if(u.lj&&u.lj.k==='serve')u.lj=null;tacLn('out');}return;}
  const P=u.path;if(!P||!P.length)return;
  // 길을 따라 걸으며 전방에 처음 닿는 곳을 찾아 그 바로 앞에서 끊는다(곧은 길은 점 하나뿐이라 구간 안을 잰다)
  let px=u.x,pz=u.z;
  for(let i=0;i<P.length;i++){const [qx,qz]=P[i];const L=Math.hypot(qx-px,qz-pz);let hit=-1;
    for(let s=LANE.step;s<L+LANE.step;s+=LANE.step){const k=Math.min(1,s/(L||1));if(lnFront(n,px+(qx-px)*k,pz+(qz-pz)*k)){hit=Math.max(0,k-LANE.step/(L||1));break;}}
    if(hit>=0){const ex=px+(qx-px)*hit,ez=pz+(qz-pz)*hit;u.path=P.slice(0,i);if(Math.hypot(ex-px,ez-pz)>.2)u.path.push([ex,ez]);
      const l=u.path.length?u.path[u.path.length-1]:[u.x,u.z];
      // 끊은 자리가 바로 앞이면 선다(여러 대가 같은 끊긴 자리로 몰려 서로 비비며 '가는 중'으로 굳지 않게)
      if(Math.hypot(l[0]-u.x,l[1]-u.z)<LANE.here){u.path=[];u.dest=null;tacLn('cut');return;}
      u.dest=[l[0],l[1]];tacLn('cut');return;}
    px=qx;pz=qz;}}finally{u._lnP=u.path;}}
const tacLn=k=>{if(typeof tacN==='function')tacN('lane_'+k);};

/* ---------- 2) 탄약 보급점(LRP)과 교대 수령 ---------- */
/* 트럭이 받을 부대 대신 설 자리: 그 부대가 전방이면 보급소 쪽 완충 구역 첫 자리 */
function lnLrp(u,e,m){if(!lnRuled(u)||!lnFront(u.nat,m[0],m[1]))return m;const h=lnHome(u);return lnBack(u,e.x,e.z,h.x,h.z)||m;}
function lnBusy(e,t){return e.job||e.cqb||e.climb||e.brk||e.strag||e.jn!=null||e.pax||e.hold||e.post||e.tgt!=null||e.tgtTile!=null||
  (t-(e.firedT??-99))<LANE.quiet||(e.supp||0)>LANE.suppQ||(t-(e._hitT??-99))<LANE.quiet;}
const LRP_JOB={lrp:1};
/* 사람이 지휘하는 부대도 쉬고 있으면(가는 길·자리 고수 없음, 마지막 명령 뒤 20초) 스스로 받으러 다녀온다 */
function lnIdle(e,t){if(e.path&&e.path.length||e.hold||e.man!=null&&typeof autoManual==='function'&&autoManual(e))return false;
  const o=typeof ordOf==='function'?ordOf(e):null;return !o||t-o.t>=LANE.ordQuiet;}
function lnSupply(u,t){if(u.type!=='sup'||!u.lj||u.lj.k!=='serve'){u._lrpW=null;return;}
  const e=uById(u.lj.id);if(!e){u._lrpW=null;return;}
  const d=Math.hypot(e.x-u.x,e.z-u.z);if(d<=SERVE_R||!lnFront(u.nat,e.x,e.z)||u.path&&u.path.length){u._lrpW=null;return;}
  // 트럭이 보급점에 서서 기다린다
  if(u._lrpW==null||u._lrpW.id!==e.id)u._lrpW={id:e.id,t};
  if(t-u._lrpW.t>LANE.lrpWait){(u.nog=u.nog||{})[e.id]=t+LANE.lrpWait;u.lj=null;u._lrpW=null;tacLn('lrp_giveup');return;}
  if(e._lrp||!(selfRun(e)||lnIdle(e,t))||UT[e.type].cls!=='inf'&&UT[e.type].cls!=='veh'||UT[e.type].fly)return;
  if(amFrac(e)>=sopOf(e).autoResupplyAt||lnBusy(e,t))return;
  const sp=logiMeet(e,u);const Q=pathPts(e,sp[0],sp[1]);if(!Q||!Q.length)return;
  e._lrp={x:e.x,z:e.z,tr:u.id,t};e.path=Q;e.dest=[sp[0],sp[1]];tacLn('come');}
function lnCome(e,t){const L=e._lrp;if(!L)return;
  if(L.ph==='back'){if(t-L.bt>LANE.comeMax||Math.hypot(e.x-L.x,e.z-L.z)<.8||(t-(e._hitT??-99))<1){e._lrp=null;return;}
    // 다른 판단(엄폐 찾기 등)이 길을 지웠으면 다시 잡는다(2초마다)
    if(!(e.path&&e.path.length)&&(L.rp||0)<=t){L.rp=t+2;const Q=pathPts(e,L.x,L.z);if(Q&&Q.length){e.path=Q;e.dest=[L.x,L.z];}}return;}
  const tr=uById(L.tr);
  const done=amFrac(e)>=LANE.full,late=t-L.t>LANE.comeMax,gone=!tr||!tr.lj||tr.lj.id!==e.id,hit=e._hitT!=null&&t-e._hitT<1;
  if(!done&&!late&&!gone&&!hit)return;
  if(hit){e._lrp=null;return;}   // 오는 길에 맞으면 그 자리에서 AI 판단에 맡긴다
  // 원래 자리로 돌아간다(돌아가는 동안도 AI가 다른 일을 주지 않는다)
  const Q=pathPts(e,L.x,L.z);if(Q&&Q.length){e.path=Q;e.dest=[L.x,L.z];L.ph='back';L.bt=t;}else e._lrp=null;tacLn(done?'back':'back_late');}

/* ---------- 엔진에 걸기 ---------- */
regHook('rtTick',97000,'lanes',function(){if(!G||G.over||!G.units||typeof zoneAt!=='function')return;const t=G.time||0;
  for(const u of G.units){
    if(u._lrp)lnCome(u,t);
    if(!lnRuled(u))continue;
    lnGuard(u,t);
    if(u.type==='sup')lnSupply(u,t);}});
/* 보급 받으러 오는 부대는 AI가 다른 일을 주지 않는다 */
regWrap('aiThink',6290,'lrp-hide',function(next,n){const hid=[];
  for(const u of G.units)if(u.nat===n&&u._lrp&&!u.job){u.job=LRP_JOB;hid.push(u);}
  try{return next(n);}finally{for(const u of hid)if(u.job===LRP_JOB)u.job=null;}});
/* 트럭 만남 지점·구급차 대기 자리는 전방 밖 */
regWrap('logiMeet',6290,'lrp',function(next,u,e){const m=next(u,e);return m?lnLrp(u,e,m):m;});
regWrap('ambSpot',6290,'amb-zone',function(next,a,o){const p=next(a,o);if(!p||!lnRuled(a)||!lnFront(a.nat,p[0],p[1]))return p;
  const b=ccpBase(a.nat);return lnBack(a,p[0],p[1],b.x,b.z);});
