/* ===================== BASE: 물리 기지 (계획 v2 묶음 K-1, 명세 M4-1) =====================
   전에는 화력 지원·보급·헬기가 지도 밖 '마법'이었다: 지휘점수만 있으면 포탄이 지도 바깥 아무 데서나 날아왔고,
   보급소는 땅 위의 점 하나(부술 수 없음), 헬기는 지도 가장자리에서 그냥 나타났다.
   이제 세력마다 출발 지역에 부술 수 있는 실제 시설 네 곳을 두고, 그 시설이 살아 있어야 그 기능이 돈다.
     지휘소(TOC)      화력 지원 협조. 잃으면 화력 지원 재정비가 길어지고(대체 지휘소가 있으면 덜), AI 결심이 느려진다.
                       대체 지휘소 = 우리 야전 지휘소(06j cpost)나 지휘 차량(렉스턴·타스만). 교리: 주 지휘소가 끊기면 대체 지휘소가 지휘를 이어받는다(FM 6-0).
     탄약 보급소(ASP) 보급소(05j depot) 자리. 잃으면 출발 지역 탄약 보충·트럭 재적재·정비가 멈추고, 쌓인 탄약이 연쇄 유폭한다.
     포병 화력진지    지휘점수로 부르는 '포병 사격'이 실제로 여기서 날아간다(비행 시간은 거리만큼). 잃거나 진지 변환 중이면 못 부른다.
                       1분 반 안에 세 번 쏘면 대포병 사격을 피해 자리를 옮긴다(shoot and scoot, FM 3-09). 쏜 포탄이 적 곁에 떨어지면 적이 진지 위치를 안다.
     헬기 전진기지(FARP) 헬기 투입·공격헬기가 여기서 뜬다. 잃으면 헬기를 못 부르고, 연료가 불탄다.
   전투기는 지도 밖 비행장에서 오고, 세력당 2대가 한 번 출격하면 재무장·급유에 90초 걸린다(한 번에 2소티까지).
   부서진 시설은 잠시 뒤 출발 지역의 다른 자리에 다시 세운다(후방 근무 병력, 우리 공병이 곁에 있으면 두 배 빠르게).
   적 보병·공병이 시설에 붙고 곁에 우리 부대가 없으면 폭약으로 부순다. 포격·폭격에도 부서진다.
   끄기: BASE.off=1 (측정용, tools/tac.mjs K_OFF=base). */
const BASE={off:0,kinds:['toc','asp','fbat','farp'],
  down:{toc:40,asp:60,fbat:60,farp:45},          // 부서진 뒤 새 자리에 세우기 시작까지(초)
  sep:2.5,                                        // 시설끼리 떨어뜨림(분산 배치)
  supCd:{alt:1.3,none:1.8},                       // 지휘소를 잃었을 때 화력 지원 재정비 배수
  aiSlow:{alt:.5,none:1.4},                       // 지휘소를 잃었을 때 AI 결심 주기에 더하는 초
  raidR:.75,raidK:{eng:9,inf:3,veh:4},guardR:2,   // 적이 붙어 부수기(초당 피해), 지키는 우리 부대가 이 안에 있으면 못 함
  scootN:3,scootT:90,scootMove:30,                // 포병 화력진지 진지 변환
  jets:2,jetTurn:90,
  aspBoom:[1.4,6],                                // 탄약 보급소 유폭: 반경(칸), 연쇄 횟수
  objUnlock:{fbat:1,toc:2,farp:3},                // 거점 점령 수에 따라 전진 진지 해금(1:포병, 2:지휘소, 3:헬기장)
};
Object.assign(FORT,{
  toc:{n:'지휘소(TOC)',len:.9,w:.64,cov:0,h:.12,hp:90,bt:40,cost:0,base:1,desc:'출발 지역의 주 지휘소. 화력 지원을 협조함. 잃으면 화력 지원 재정비가 길어지고 결심이 느려짐(대체 지휘소가 있으면 덜함)'},
  asp:{n:'탄약 보급소(ASP)',len:.95,w:.72,cov:0,h:.08,hp:60,bt:45,cost:0,base:1,desc:'보급소. 출발 지역 탄약 보충·보급 트럭 재적재·차량 정비가 여기서 됨. 맞아서 부서지면 쌓인 탄약이 연쇄 유폭'},
  fbat:{n:'포병 화력진지',len:1.1,w:.82,cov:0,h:.1,hp:80,bt:40,cost:0,base:1,desc:'곡사포 두 문. 지휘점수로 부르는 포병 사격이 여기서 날아감. 잃거나 진지 변환 중이면 포병 사격을 못 부름'},
  farp:{n:'헬기 전진기지(FARP)',len:1.3,w:1.3,cov:0,h:.02,hp:50,bt:35,cost:0,base:1,desc:'헬기 착륙장·연료. 헬기 투입·공격헬기가 여기서 뜸. 잃으면 헬기를 못 부름'},
});
for(const k of BASE.kinds)NAV_RULE[k]={inf:0,eng:0,veh:0,trk:0};   // 길을 막지 않는다(06j navObstacles 거르기에 걸림)
const BASE_SUP={arty:'fbat',heli:'farp',gunship:'farp'};
function baseF(n,k){const B=G.base&&G.base[n];if(!B||!B[k])return null;const id=B[k].id;return id==null?null:(G.forts||[]).find(f=>f.id===id)||null;}
/* 시설이 제 일을 하나: 다 지었고, 진지 변환 중이 아님 */
function baseUp(n,k){if(BASE.off||!G.base||!G.base[n])return true;const f=baseF(n,k);return !!(f&&f.prog>=1&&!(f.mv>(G.time||0)));}
/* 대체 지휘소: 야전 지휘소(06j cpost)나 지휘 차량 */
function baseAlt(n){return (G.forts||[]).some(f=>f.nat===n&&f.k==='cpost'&&f.prog>=1)||G.units.some(u=>u.nat===n&&(u.type==='rexton'||u.type==='tasman'));}
function baseWhy(n,k){if(baseUp(n,k))return '';const B=G.base[n][k],f=baseF(n,k),t=G.time||0;const nm=FORT[k].n;
  if(f&&f.mv>t)return `${nm} 진지 변환 중 ${Math.ceil(f.mv-t)}초`;
  if(f)return `${nm} 설치 중 ${Math.round(f.prog*100)}%`;
  if(B.needObj)return `거점 ${B.needObj}곳 점령 필요 (${nm} 해금)`;
  return `${nm} 파괴됨 · ${Math.max(0,Math.ceil((B.at||t)-t))}초 뒤 재건 시작`;}
/* ---------- 자리 잡기 ---------- */
// 출발 지역의 땅(건물·물 아님). along: 지역 띠를 따라가는 위치(0~1), back: 가장자리에서 떨어진 정도(칸)
// 자리 고르기는 판 시드로(게임의 주사위를 쓰지 않는다: 같은 판은 같은 자리, 다른 규칙의 난수 순서도 그대로)
function baseRnd(){if(!G._bsR||G._bsR.g!==G)Object.defineProperty(G,'_bsR',{value:{g:G,f:mulberry(((G.seed|0)^0x5bd1e995)>>>0)},writable:true,configurable:true,enumerable:false});return G._bsR.f();}
function baseSpots(n){return zoneSpots(n).filter(([r,c])=>{const t=G.map[r][c].t;return t!=='bldg'&&t!=='water'&&navCost('inf',c+.5,r+.5)>0;});}
const baseAlong=(n,r,c)=>(n<2?r:c)/Math.max(1,N-1);
const baseBack=(n,r,c)=>[c,N-1-c,r,N-1-r][n]??0;
function baseSpot(n,k,used){const sp=baseSpots(n);if(!sp.length)return null;const dp=typeof depotOf==='function'?depotOf(n):null;const cp=typeof ccpOf==='function'?ccpOf(n):null;
  const want={toc:.72,fbat:.2,farp:.5}[k];let best=null,bs=1e9;
  // 칸 (r,c) 가운데에서 ±.5 안(칸 안쪽, 경계 제외)의 소품: 칸마다 묶는다
  const PB=new Array(N*N);for(const q of G.props||[]){if(!(q.x>=0&&q.z>=0&&q.x<N&&q.z<N))continue;const k2=Math.floor(q.z)*N+Math.floor(q.x);(PB[k2]||(PB[k2]=[])).push(q);}
  for(const [r,c] of sp){const x=c+.5,z=r+.5,t=G.map[r][c].t;let s=0;
    if(used.some(p=>Math.hypot(p.x-x,p.z-z)<BASE.sep))s+=60;
    if(k==='asp'){if(!dp)continue;const d=Math.hypot(dp.x-x,dp.z-z);s+=d<.5?3:d;if(t==='road')s+=1.5;}   // 보급소 바로 곁(길은 비워 둔다)
    else{const backW=k==="fbat"?.25:k==="toc"?.45:.65;s+=Math.abs(baseAlong(n,r,c)-want)*N*.45+baseBack(n,r,c)*backW;if(t==='road')s+=2;if(k==='farp'&&!['plaza','park','grass','field','yard'].includes(t))s+=1.5;
      if(dp&&Math.hypot(dp.x-x,dp.z-z)<1.5)s+=8;if(cp&&Math.hypot(cp.x-x,cp.z-z)<1.5)s+=8;}
    {const L=PB[r*N+c];if(L)for(const q of L)if(Math.abs(q.x-x)<.5&&Math.abs(q.z-z)<.5)s+=1.2;}   // 주차 차·나무가 적은 빈터를 고른다(소품은 칸별로 묶어 둔 것만 본다: 결과는 전체를 훑을 때와 같다)
    s+=baseRnd()*.3;if(s<bs){bs=s;best={x,z};}}
  return best;}
function baseMake(n,k,p,prog){const ry=typeof fortPose==='function'?fortPose(n,p.x,p.z).ry:0;const d=FORT[k];
  baseClear(p.x,p.z,Math.max(d.len,d.w)/2+.12);
  const f={id:FORT_ID++,k,nat:n,x:p.x,z:p.z,ry,hp:d.hp,prog:prog??1,paid:0,base:1,inBldg:p.inBldg?1:0};G.forts=G.forts||[];G.forts.push(f);G.fortV=(G.fortV||0)+1;return f;}
/* 시설 자리의 주차 차·나무·작은 소품을 치운다(기지 터 닦기) */
function baseClear(x,z,R){const P=G.props||[];const set=new Set();for(const q of P)if(Math.hypot(q.x-x,q.z-z)<R&&!['hedge','bocage','cwall','wall'].includes(q.k))set.add(q);
  if(!set.size)return;if(typeof sxRemove==='function')sxRemove(set);else{G.props=P.filter(q=>!set.has(q));G.navV=(G.navV||0)+1;G.propV=(G.propV||0)+1;}}
/* 점령한 거점 목록과 거점 인근 전진 진지 자리 탐색 */
function baseOwnedObjs(n){return (G.objs||[]).filter(o=>G.map[o.r]&&G.map[o.r][o.c]&&G.map[o.r][o.c].owner===n);}
function baseFlatBldg(cell){
  if(!cell||cell.t!=='bldg')return false;
  if(cell.lm)return false;
  if(cell.ks==='ware'||cell.ind)return false;
  if(typeof gableRoof==='function'&&gableRoof(cell))return false;
  if(cell.bmax&&cell.bhp/cell.bmax<=0.5)return false;
  return true;
}
function baseObjSpot(n,k,used){const objs=baseOwnedObjs(n);if(!objs.length)return null;
  let best=null,bs=1e9;
  // 1순위: 거점 인근 6칸 내 평지붕 건물 옥상(뾰족지붕·톱날창고·랜드마크 제외)
  for(const o of objs){for(let dr=-6;dr<=6;dr++)for(let dc=-6;dc<=6;dc++){
    const r=o.r+dr,c=o.c+dc;if(!inb(r,c))continue;
    const cell=G.map[r][c];if(!baseFlatBldg(cell))continue;
    const x=c+.5,z=r+.5,d=Math.hypot(x-(o.c+.5),z-(o.r+.5));if(d>6.2)continue;
    let s=d*1.1-((cell.f||1)>=2?0.4:0);
    if(used.some(p=>Math.hypot(p.x-x,p.z-z)<BASE.sep))s+=60;
    s+=baseRnd()*.3;if(s<bs){bs=s;best={x,z,inBldg:1};}}}
  if(best)return best;
  // 2순위(시골·뾰족지붕만 있는 구역): 거점 옆 평지 마당/공터에 지상 진지로 배치
  for(const o of objs){for(let dr=-5;dr<=5;dr++)for(let dc=-5;dc<=5;dc++){
    const r=o.r+dr,c=o.c+dc;if(!inb(r,c))continue;
    const cell=G.map[r][c];if(!cell||cell.t==='bldg'||cell.t==='water'||cell.t==='road')continue;
    if(typeof navCost==='function'&&navCost('inf',c+.5,r+.5)<=0)continue;
    const x=c+.5,z=r+.5,d=Math.hypot(x-(o.c+.5),z-(o.r+.5));if(d<1.2||d>5.2)continue;
    let s=d;
    if(used.some(p=>Math.hypot(p.x-x,p.z-z)<BASE.sep))s+=60;
    s+=baseRnd()*.3;if(s<bs){bs=s;best={x,z,inBldg:0};}}}
  return best;}
function baseInit(){G.base={};
  const maxObj=Math.max(1,(G.objs||[]).length);
  for(const n of G.order){if(!G.nats[n]||!G.nats[n].alive)continue;const used=[],B={};
    const pAsp=baseSpot(n,'asp',used);if(pAsp){used.push(pAsp);const f=baseMake(n,'asp',pAsp,1);B.asp={id:f.id,n:0};}
    for(const k of ['fbat','toc','farp']){const req=Math.min(maxObj,BASE.objUnlock[k]||1);B[k]={id:null,n:0,at:0,needObj:req};}
    if(Object.keys(B).length)G.base[n]=B;}
  bump();}
/* ---------- 매 틱 ---------- */
function baseTick(dt){if(BASE.off||!G||G.over||G.scn==='tut')return;if(!G.base){baseInit();baseRemember();return;}
  const t=G.time||0;
  for(const n in G.base){const B=G.base[n],nn=+n;const N2=G.nats[nn];if(!N2||!N2.alive)continue;
    for(const k in B){const S=B[k];const f=S.id!=null?(G.forts||[]).find(o=>o.id===S.id):null;
      if(!f){if(S.id!=null){S.id=null;S.at=t+BASE.down[k];S.lost=(S.lost||0)+1;baseLost(nn,k,S);}
        else if(t>=S.at){
          const req=BASE.objUnlock[k]?Math.min(Math.max(1,(G.objs||[]).length),BASE.objUnlock[k]):0;
          const owned=baseOwnedObjs(nn).length;
          if(req>0&&owned<req){S.needObj=req;continue;}
          S.needObj=0;
          const p=req>0?baseObjSpot(nn,k,baseOthers(nn,k)):baseSpot(nn,k,baseOthers(nn,k));
          if(p){const g=baseMake(nn,k,p,0);S.id=g.id;S.ruin=null;if(req>0&&(!isAI(nn)||!G.fog))L(`${natName(nn)} 거점 확보 — 전진 ${FORT[k].n} 설치 시작`);}else S.at=t+10;}continue;}
      // 다시 세우기: 후방 근무 병력이 스스로(우리 공병이 곁에 있으면 두 배)
      if(f.inBldg){const br=Math.floor(f.z),bc=Math.floor(f.x);if(!inb(br,bc)||G.map[br][bc].t!=='bldg'){baseRemember();fortRemove(f,'blast');continue;}}
      if(f.prog<1){const eng=G.units.some(u=>u.nat===nn&&u.type==='eng'&&Math.hypot(u.x-f.x,u.z-f.z)<1.5);
        f.prog=Math.min(1,f.prog+dt/FORT[k].bt*(eng?2:1));if(f.prog>=1){G.fortV=(G.fortV||0)+1;G.fortNV=(G.fortNV||0)+1;if(!isAI(nn)||!G.fog)L(`${natName(nn)} ${FORT[k].n} 다시 운용`);if(typeof tacN==='function')tacN('baseRebuilt');bump();}}
      // 진지 변환이 끝나면 새 자리로
      if(f.mv&&f.mv<=t&&f.mvTo){f.x=f.mvTo.x;f.z=f.mvTo.z;if(f.mvTo.inBldg!=null)f.inBldg=f.mvTo.inBldg;f.mv=0;f.mvTo=null;G.fortV=(G.fortV||0)+1;bump();}}}
  baseRaid(dt);baseRemember();
  if((G._bsT||0)<=t){G._bsT=t+.5;baseC2Slow();}}
function baseOthers(n,k){const B=G.base[n],o=[];for(const j in B){if(j===k)continue;const f=baseF(n,j);if(f)o.push(f);}
  const S=B[k];if(S&&S.ruin)o.push(S.ruin);return o;}
function baseLost(n,k,S){const f0=S._last||null;if(f0)S.ruin={x:f0.x,z:f0.z};if(typeof tacN==='function')tacN('baseLost_'+k);
  if(k==='asp'&&f0)aspCook(n,f0);
  if(k==='farp'&&f0&&FXH.boom)try{FXH.boom(f0.x,f0.z,0,false,{pw:1.6});}catch(e){}
  if(!isAI(n)||!G.fog||n===G.viewer)L(`${natName(n)} ${FORT[k].n} 피격·파괴 — ${BASE.down[k]}초 뒤 다른 자리에 다시 세움`);
  if(typeof voxEv==='function')try{voxEv('baseLost',{nat:n,k});}catch(e){}}
/* 탄약 보급소 유폭: 몇 초에 걸쳐 여러 번 터진다 */
function aspCook(n,f){const [R,K]=BASE.aspBoom;G.cook=G.cook||[];
  for(let i=0;i<K;i++){const a=Math.random()*6.283,r=Math.random()*.4;G.cook.push({x:f.x+Math.cos(a)*r,z:f.z+Math.sin(a)*r,t:(G.time||0)+.4+i*(.6+Math.random()*.9),big:i%2===0,by:f._by??null});}
  for(const u of G.units.slice()){if(UT[u.type].fly)continue;const d=Math.hypot(u.x-f.x,u.z-f.z);if(d>R)continue;harm(u,Math.max(1,Math.round(7*(1-d/R))),null,{kind:'blast',x:f.x,z:f.z,rad:.9});}
  fortBlast(f.x,f.z,R*.6,30);if(FXH.boom)try{FXH.boom(f.x,f.z,0,false,{pw:2.2});}catch(e){}}
// 부서지기 직전 자리를 기억해 둔다(fortRemove 뒤엔 없다)
function baseRemember(){if(!G.base)return;for(const n in G.base)for(const k in G.base[n]){const f=baseF(+n,k);if(f)G.base[n][k]._last={x:f.x,z:f.z,_by:f._by};}}
/* ---------- 적이 붙어 부수기(폭약) ---------- */
function baseRaid(dt){for(const f of G.forts||[]){if(!f.base)continue;let k=0,by=null;
    for(const u of G.units){if(u.nat===f.nat||UT[u.type].fly||u.pax||u.inV)continue;if(Math.abs(u.x-f.x)>BASE.raidR||Math.abs(u.z-f.z)>BASE.raidR)continue;
      if(Math.hypot(u.x-f.x,u.z-f.z)>BASE.raidR||!hostile(u.nat,f.nat))continue;const t=UT[u.type];if(!(t.atk&&(t.atk.inf||t.atk.veh)))continue;
      k+=u.type==='eng'?BASE.raidK.eng:t.cls==='veh'?BASE.raidK.veh:BASE.raidK.inf;by=u;}
    if(!k)continue;if(G.units.some(u=>u.nat===f.nat&&!UT[u.type].fly&&UT[u.type].atk&&(UT[u.type].atk.inf>0)&&Math.hypot(u.x-f.x,u.z-f.z)<BASE.guardR))continue;
    f.hp-=k*dt;f._by=by.nat;if(f.hp<=0){baseRemember();fortRemove(f,'blast');if(typeof tacN==='function')tacN('baseRaid');}}}
/* ---------- 지휘소를 잃으면 AI 결심이 느려진다 ---------- */
function baseC2Slow(){for(const n of G.order){const N2=G.nats[n];if(!N2||!N2.alive||!aiRun(n)||!G.base[n]||!G.base[n].toc)continue;
    if(baseUp(n,'toc')){N2._bsA=N2.aiT;continue;}
    // aiT가 새로 맞춰졌으면(결심 한 번) 그만큼 더 기다리게
    if(N2.aiT!=null&&N2._bsA!=null&&N2.aiT>N2._bsA+.3){N2.aiT+=baseAlt(n)?BASE.aiSlow.alt:BASE.aiSlow.none;if(typeof tacN==='function')tacN('baseC2slow');}
    N2._bsA=N2.aiT;}}
/* ---------- 화력 지원이 시설을 따른다 ---------- */
let BASE_CUR=null;   // canSupport 중인 세력(SUP.off()는 세력을 모른다)
function baseSupOff(k){const n=BASE_CUR??(typeof G!=='undefined'&&G?G.viewer:null);if(n==null||!G||!G.base||!G.base[n])return false;
  const fk=BASE_SUP[k];if(fk&&G.base[n][fk]&&!baseUp(n,fk))return true;
  if(k==='air'&&jetFree(n)<=0)return true;return false;}
for(const k of ['arty','heli','gunship','air'])if(SUP[k]){const S=SUP[k],o=S.off;let d0=S.desc;S.off=()=>(o&&o())||baseSupOff(k);
  Object.defineProperty(S,'desc',{configurable:true,enumerable:true,get(){try{if(typeof G!=='undefined'&&G&&G.base&&G.viewer!=null&&G.base[G.viewer]){const fk=BASE_SUP[k];
      if(fk&&G.base[G.viewer][fk]&&!baseUp(G.viewer,fk))return baseWhy(G.viewer,fk);if(k==='air'){const j=jetFree(G.viewer);return j>0?`${d0} · 출격 가능 ${j}대`:`전투기 재무장 중 ${jetWait(G.viewer)}초`;}}}catch(e){}return d0;},set(v){d0=v;}});}
/* 전투기: 2대, 출격 뒤 재무장 90초 */
function jetFree(n){const J=G.nats[n]._jet||[];const t=G.time||0;return BASE.jets-J.filter(x=>x>t).length;}
function jetWait(n){const J=(G.nats[n]._jet||[]).filter(x=>x>(G.time||0));return J.length?Math.ceil(Math.min(...J)-(G.time||0)):0;}
regWrap('canSupport',6998,'base-sup',(next,n,kind,r,c)=>{const keep=BASE_CUR;BASE_CUR=n;try{return next(n,kind,r,c);}finally{BASE_CUR=keep;}});
regWrap('support',6998,'base-sup',(next,n,kind,r,c)=>{const ok=next(n,kind,r,c);if(!ok||BASE.off||!G.base||!G.base[n])return ok;const N2=G.nats[n],t=G.time||0;
  try{// 지휘소를 잃었으면 다음 화력 지원까지 더 오래
    if(G.base[n].toc&&!baseUp(n,'toc')&&kind!=='smoke'&&kind!=='flare'){const K=SUP[kind].cdK||'supT';const left=(N2[K]||t)-t;N2[K]=t+left*(baseAlt(n)?BASE.supCd.alt:BASE.supCd.none);if(typeof tacN==='function')tacN('baseSupSlow');}
    if(kind==='air'){N2._jet=(N2._jet||[]).filter(x=>x>t);N2._jet.push(t+BASE.jetTurn);}
    if(kind==='gunship'){const f=baseF(n,'farp');const g=G.units.filter(u=>u.nat===n&&u.type==='gunship').pop();if(f&&g&&g.air&&!g._bsF){g._bsF=1;g.x=f.x;g.z=f.z;g.r=Math.floor(f.z);g.c=Math.floor(f.x);}}
    if(kind==='arty'){const f=baseF(n,'fbat');if(f){f._sh=(f._sh||[]).filter(x=>t-x<BASE.scootT);f._sh.push(t);if(f._sh.length>=BASE.scootN)baseScoot(n,f);}}}
  catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return ok;});
/* 포병 사격: 지도 밖이 아니라 우리 화력진지에서 쏜다. 비행 시간 = 거리 */
regWrap('shellBarrage',6998,'base-fbat',(next,n,r,c,cnt,spread)=>{const f=!BASE.off&&G.base&&G.base[n]?baseF(n,'fbat'):null;if(!f)return next(n,r,c,cnt,spread);
  const L0=(G.shells||[]).length;next(n,r,c,cnt,spread);const tx=c+.5,tz=r+.5;
  const _fbCell=G.map[Math.floor(f.z)]&&G.map[Math.floor(f.z)][Math.floor(f.x)];const _fbH0=(f.inBldg&&_fbCell&&_fbCell.t==='bldg'&&typeof bldgH==='function')?bldgH(_fbCell)+.65:.25;
  for(const s of (G.shells||[]).slice(L0)){if(!s.off)continue;s.x0=f.x+(Math.random()-.5)*.2;s.z0=f.z+(Math.random()-.5)*.2;s.h0=_fbH0;const d=Math.hypot(s.x1-s.x0,s.z1-s.z0);s.T=1.4+d*.09;s.ap=Math.max(_fbH0+2.4+d*.4,2.4+d*.4);s.fb=f.id;}
  f.shotT=G.time||0;
  return;});
function baseScoot(n,f){const t=G.time||0;const others=baseOthers(n,'fbat');
  const near=[];
  // 전진 배치된 포병은 주변 1.5~6.5칸 내 다른 평지붕 건물 또는 비도로 공터로 진지 변환
  const fr0=Math.floor(f.z),fc0=Math.floor(f.x);
  for(let dr=-6;dr<=6;dr++)for(let dc=-6;dc<=6;dc++){
    const r=fr0+dr,c=fc0+dc;if(!inb(r,c))continue;
    const d=Math.hypot(c+.5-f.x,r+.5-f.z);if(d<=1.5||d>=6.5)continue;
    const cell=G.map[r][c];
    if(baseFlatBldg(cell))near.push({r,c,inBldg:1});
    else if(cell.t!=='bldg'&&cell.t!=='water'&&cell.t!=='road'&&(typeof navCost!=='function'||navCost('inf',c+.5,r+.5)>0))near.push({r,c,inBldg:0});
  }
  const sp=near.length?near:baseSpots(n).filter(([r,c])=>{const d=Math.hypot(c+.5-f.x,r+.5-f.z);return d>1.5&&d<6&&G.map[r][c].t!=='road';}).map(([r,c])=>({r,c,inBldg:0}));
  const ok=sp.filter(p=>!others.some(o=>Math.hypot(o.x-(p.c+.5),o.z-(p.r+.5))<BASE.sep*.8));
  const C=ok.length?ok:sp;if(!C.length)return;
  const pick=C[Math.floor(Math.random()*C.length)];
  f.mv=t+BASE.scootMove;f.mvTo={x:pick.c+.5,z:pick.r+.5,inBldg:pick.inBldg};f._sh=[];if(typeof tacN==='function')tacN('baseScoot');
  if(!isAI(n)||!G.fog)L(`${natName(n)} 포병 화력진지 진지 변환(대포병 사격 회피) — ${BASE.scootMove}초`);}
/* 탄약 보급소가 없으면 보급소가 돌지 않는다: 출발 지역 탄약 보충·트럭 적재·보급소 정비로 늘어난 만큼을 되돌린다
   (보급소 자리는 그대로 둔다. 트럭이 돌아갈 곳을 잃지 않게. 트럭이 나눠 준 탄약은 그대로) */
regWrap('lgTick',6998,'base-asp',(next,dt)=>{if(BASE.off||!G.base)return next(dt);const down=[];for(const n in G.base)if(G.base[n].asp&&!baseUp(+n,'asp'))down.push(+n);
  if(!down.length)return next(dt);const snap=new Map();
  for(const u of G.units){if(!down.includes(u.nat)||UT[u.type].fly)continue;const s={};if(u.type==='sup')s.c=u.cargo;if(u.am!=null&&inZone(u.nat,u.r,u.c))s.a=u.am;
    if(UT[u.type].cls==='veh'&&atDepot(u)){s.h=u.hp;s.fx=u._fx;if(u.vd)s.vd={mob:u.vd.mob,gun:u.vd.gun,crew:u.vd.crew&&u.vd.crew.slice()};}snap.set(u,s);}
  try{return next(dt);}finally{for(const [u,s] of snap){
      if(s.c!=null&&u.cargo>s.c&&(inZone(u.nat,u.r,u.c)||atDepot(u)))u.cargo=s.c;
      if(s.a!=null&&u.am>s.a&&!G.units.some(o=>o.type==='sup'&&o.nat===u.nat&&o._srv&&o._srv.includes(u.id)))u.am=s.a;
      if(s.h!=null){if(u.hp>s.h)u.hp=s.h;u._fx=s.fx;if(s.vd&&u.vd){u.vd.mob=s.vd.mob;u.vd.gun=s.vd.gun;if(s.vd.crew)u.vd.crew=s.vd.crew;}}}}});
regHook('rtTick',6998,'base',dt=>{if(!G||!G.units||G.over)return;baseRemember();baseTick(dt);});
