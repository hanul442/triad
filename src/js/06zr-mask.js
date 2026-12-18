/* ===================== MASK: 곡사 화기 포구 앞 차폐물(건물·능선)과 트인 곳으로 진지 옮기기 (2026-12-18) =====================
   한서 "포도 쏘는 곳으로 이동하나? 앞에 건물 있으면 건물 없는 데로 이동하나?"
   전에는 박격포·자주포·다연장이 멈추면 방렬만 하고, 쏘는 방향 바로 앞에 높은 건물이 있어도 그 건물을 뚫고 쐈다(포탄은 높이 날아가는 것으로만 그렸다).
   실제 포병·박격포는 방렬할 때 포구 앞 차폐물(건물·능선·나무)의 꼭대기 각을 재서 '최저 사각(차폐 사각)'을 구하고,
   그보다 낮은 각으로 쏴야 하는 표적은 못 쏜다. 그러면 차폐 없는 자리로 진지를 옮기거나 고각 사격으로 바꾼다
   (FM 3-09.50 포대 방렬 시 차폐 사각 측정, ATP 3-21.90 박격포 진지 선정: 차폐 사각 확인).
   이 게임에서는
     - 쏘는 각(탄도 각): 박격포 고각 85°(가까이) → 45°(최대 사거리), 자주포 15° → 45°, 다연장 20° → 55°. 거리 비례.
     - 표적 쪽으로 포구 앞 0.3~8칸(거리의 절반까지)의 건물 지붕·언덕 꼭대기가 (그 각 - 2°)보다 높이 보이면 차폐 = 못 쏜다.
     - 차폐로 보이는 적을 하나도 못 쏘는 곡사 화기는(자리 고수 명령이 아니면) 1~4.5칸 안의 트인 곳으로 옮긴다:
       건물·물이 아니고, 차폐가 없고, 적과 최소 사거리보다 멀고, 되도록 적 직사 시야 밖. 옮기려면 방렬 해제 → 이동 → 방렬(06zg).
     - AI가 곡사 화기 자리를 고를 때도 차폐된 칸은 피한다.
     - 포병 화력진지: 터를 고를 때 적 쪽 차폐가 있는 곳은 피하고, 그래도 표적 쪽이 막혀 있으면 그 임무는 고각 사격
       (비행 시간 1.6배, 더 높은 탄도)으로 쏜 뒤 트인 곳으로 진지를 옮긴다.
   끄기: MASK.off=1 (측정용) */
const MASK={off:0,ang:{mortar:[85,45],spg:[15,45],mlrs:[20,55],fbat:[15,45]},margin:2,probe:8,step:.25,cd:8,R:[1,4.5],hiT:1.6,hiAp:1.7,_c:null,_cache:null};
/* 거리 d(칸)로 쏠 때의 탄도 각(도) */
function maskAng(type,d){const A=MASK.ang[type];if(!A)return 90;const rmax=type==='fbat'?N*.8:Math.max(1,(UT[type]&&UT[type].rng[1])||10);const k=Math.max(0,Math.min(1,d/rmax));return A[0]+(A[1]-A[0])*k;}
/* 그 자리(x,z, 포구 높이 h0층)에서 (tx,tz)로 쏠 때 막는 것. 없으면 null */
function maskHit(type,x,z,h0,tx,tz){const d=Math.hypot(tx-x,tz-z);if(d<.6)return null;const th=(maskAng(type,d)-MASK.margin)*Math.PI/180;const tn=Math.tan(th);
  const ux=(tx-x)/d,uz=(tz-z)/d;const g0=(typeof gndAt==='function'?gndAt(x,z):0)+(h0==null?.3:h0);const lim=Math.min(MASK.probe,d*.5);const r0=Math.floor(z),c0=Math.floor(x);
  for(let s=.3;s<=lim+1e-6;s+=MASK.step){const px=x+ux*s,pz=z+uz*s,r=Math.floor(pz),c=Math.floor(px);if(!inb(r,c))break;const w=G.map[r][c];let h;
    if(w.t==='bldg'&&!(r===r0&&c===c0)){const b=bldgBox(r,c);h=(px>=b[0]-.02&&px<=b[1]+.02&&pz>=b[2]-.02&&pz<=b[3]+.02)?bldgH(w)+(w.el||0):(G.elv?elAt(px,pz):0);}
    else h=G.elv?elAt(px,pz):0;
    const rise=(h-g0)*FLOOR_H;if(rise>0&&rise>s*tn)return {x:px,z:pz,s,h,r,c,bldg:w.t==='bldg'};}
  return null;}
/* 1초 동안 같은 자리·표적 칸의 판정은 다시 쓴다(건물이 무너지면 다음 초에 반영) */
function maskHitC(type,x,z,h0,tx,tz){const t=Math.floor((G&&G.time)||0);if(!MASK._cache||MASK._cache.t!==t||MASK._cache.g!==G)MASK._cache={t,g:G,m:new Map()};
  const k=type+'|'+Math.round(x*8)+'|'+Math.round(z*8)+'|'+Math.round((h0||0)*4)+'|'+Math.floor(tx)+'|'+Math.floor(tz);const M=MASK._cache.m;
  if(M.has(k))return M.get(k);const v=maskHit(type,x,z,h0,tx,tz);M.set(k,v);return v;}
/* 부대 a가 지금 자리에서 d를 차폐 때문에 못 쏘는가 */
function maskBlocks(a,d,fromR,fromC){const t=UT[a.type];if(MASK.off||!t||!t.ind||!MASK.ang[a.type])return false;let ax,az,ae;const [dx,dz]=posOf(d);
  if(fromR!=null){ax=fromC+.5;az=fromR+.5;ae=eyeAt(a.type,fromR,fromC);}else{[ax,az]=posOf(a);ae=eye(a);}
  return !!maskHitC(a.type,ax,az,ae,dx,dz);}
// 사격 판정: 사거리·관측이 맞아도 포구 앞이 막혔으면 못 쏜다
{const _c=canHit;MASK._c=_c;canHit=function(a,d,fromR,fromC,moved){if(!_c.apply(this,arguments))return false;if(MASK.off||!UT[a.type].ind)return true;return !maskBlocks(a,d,fromR,fromC);};}
// AI 곡사 화기 자리 고르기: 보이는 적 쪽이 모두 막힌 칸은 깎는다
if(typeof aiPosScore==='function'){const _p=aiPosScore;aiPosScore=function(u,r,c,goal,vis,n){let s=_p.apply(this,arguments);const t=UT[u.type];if(MASK.off||!t.ind||!MASK.ang[u.type]||!vis||!vis.length)return s;
  const x=c+.5,z=r+.5,h0=eyeAt(u.type,r,c);let any=0,clr=0;for(const e of vis){if(any>=4)break;const d=Math.hypot(e.x-x,e.z-z);if(d<t.rng[0]||d>t.rng[1]+.6)continue;any++;if(!maskHitC(u.type,x,z,h0,e.x,e.z))clr++;}
  if(any)s-=6*(1-clr/any);return s;};}

/* ---------- 차폐돼 못 쏘면 트인 곳으로 ---------- */
function maskFoes(u){const t=UT[u.type],n=u.nat,can=[],masked=[];
  for(const e of G.units){if(e.nat===n||e.hp<=0||UT[e.type].fly)continue;if(!MASK._c(u,e))continue;if(maskBlocks(u,e))masked.push(e);else{can.push(e);break;}}
  return {can,masked};}
function maskSpot(u,E){const t=UT[u.type],cls=t.cls==='veh'?'veh':'inf';const [ux,uz]=posOf(u);const best={s:1e9,p:null};
  const near=E.slice().sort((a,b)=>Math.hypot(a.x-ux,a.z-uz)-Math.hypot(b.x-ux,b.z-uz)).slice(0,4);
  for(let z=Math.floor(uz-MASK.R[1])+.25;z<=uz+MASK.R[1];z+=.5)for(let x=Math.floor(ux-MASK.R[1])+.25;x<=ux+MASK.R[1];x+=.5){   // 칸 경계가 아닌 곳(.25·.75)
    const m=Math.hypot(x-ux,z-uz);if(m<MASK.R[0]||m>MASK.R[1])continue;const r=Math.floor(z),c=Math.floor(x);if(!inb(r,c))continue;const w=G.map[r][c];if(w.t==='bldg'||w.t==='water')continue;
    if(typeof navCost==='function'&&!(navCost(cls,x,z)>0))continue;
    if(G.units.some(o=>o!==u&&!UT[o.type].fly&&Math.hypot(o.x-x,o.z-z)<.4))continue;
    const h0=eyeAt(u.type,r,c);let ok=0,close=1e9;
    for(const e of near){const d=Math.hypot(e.x-x,e.z-z);close=Math.min(close,d);if(d<t.rng[0]+.3||d>t.rng[1]-.2)continue;if(!maskHit(u.type,x,z,h0,e.x,e.z))ok++;}
    if(!ok)continue;
    let s=m*1.2-ok*2;if(close<t.rng[0]+2)s+=4;
    if(near[0]&&losPt(near[0].x,near[0].z,eye(near[0]),x,z,h0))s+=2.5;      // 적이 바로 볼 수 있는 자리는 덜 좋다
    if(w.t==='road')s+=.5;
    if(s<best.s){best.s=s;best.p=[x,z];}}
  return best.p;}
regHook('rtTick',6995,'mask',dt=>{if(MASK.off||!G||!G.units||G.over)return;const t=G.time||0;if((G._mskT||0)>t)return;G._mskT=t+1;
  for(const u of G.units){const ty=UT[u.type];if(!ty.ind||ty.fly||!MASK.ang[u.type]||u.hp<=0||u.hold||u.job||u.post||(u.path&&u.path.length))continue;
    if((u._mskMv??-99)+MASK.cd>t)continue;
    const F=maskFoes(u);if(F.can.length||!F.masked.length)continue;
    u._mskMv=t;const p=maskSpot(u,F.masked);if(!p){u._mskNo=(u._mskNo||0)+1;continue;}
    const P=pathPts(u,p[0],p[1]);if(!P||!P.length)continue;u.path=P;u.tgt=null;u.dest=null;u._mskTo=p;
    if(typeof tacN==='function')tacN('maskMove');
    if(!isAI(u.nat)||!G.fog||u.nat===G.viewer)L(`${natName(u.nat)} ${UT[u.type].n}: 포구 앞이 건물·능선에 막혀 트인 곳으로 진지 이동`);}});

/* ---------- 포병 화력진지 ---------- */
// 터 고르기: 적이 오는 쪽(최대 세 갈래)으로 차폐가 있는 터는 깎는다
if(typeof sitePick==='function'){const _sp=sitePick;sitePick=function(n,k,C,used,flatMul,extra,top){if(k!=='fbat'||MASK.off||!C||!C.length)return _sp.apply(this,arguments);
  let cx=0,cz=0;for(const q of C){cx+=q[0];cz+=q[1];}cx/=C.length;cz/=C.length;let B=[];try{B=siteThreats(n,cx,cz).slice(0,3);}catch(e){B=[];}
  const ex=(x,z,d)=>{let s=extra?extra(x,z,d):0;for(let i=0;i<B.length;i++){const b=B[i];if(maskHit('fbat',x,z,.3,x+b[0]*12,z+b[1]*12))s+=i?3:7;}return s;};
  return _sp.call(this,n,k,C,used,flatMul,ex,top);};}
// 표적 쪽이 막혀 있으면 이번 사격은 고각(더 높이, 더 오래 날아감), 그리고 트인 곳으로 진지 변환
regWrap('shellBarrage',6999,'mask-fbat',(next,n,r,c,cnt,spread)=>{const L0=(G.shells||[]).length;const out=next(n,r,c,cnt,spread);if(MASK.off||BASE.off||!G.base||!G.base[n])return out;
  const f=baseF(n,'fbat');if(!f)return out;const hit=maskHitC('fbat',f.x,f.z,.3,c+.5,r+.5);if(!hit)return out;
  for(const s of (G.shells||[]).slice(L0)){if(s.fb!==f.id)continue;s.T*=MASK.hiT;s.ap*=MASK.hiAp;s.hiA=1;}
  if(!(f.mv>(G.time||0))){f._mskN=(f._mskN||0)+1;try{baseScoot(n,f);}catch(e){}}
  if(!isAI(n)||!G.fog||n===G.viewer)L(`${natName(n)} 포병 화력진지: 표적 쪽이 ${hit.bldg?'건물':'능선'}에 막혀 고각 사격 — 사격 뒤 트인 곳으로 진지 변환`);
  if(typeof tacN==='function')tacN('maskHigh');return out;});
