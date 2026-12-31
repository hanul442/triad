/* ===================== MEN: 분대 안의 병사 한 명 한 명 =====================
   분대(부대)는 여전히 한 점(u.x,u.z)으로 길을 찾고 싸운다. 그 점은 분대장이 가는 곳이다.
   병사들은 그 점에 묶인 고정 대형이 아니라 각자 자리를 정하고 따로 움직인다(u._men, 저장하지 않음).
   - 출발: 명령을 받으면 앞사람부터 차례로 몸을 일으켜 나간다(0.2~0.3초씩 늦게).
   - 이동: 분대장이 지나간 발자국(u._tr)을 따라간다. 넓은 길에서는 길 양쪽 벽을 따라 엇갈린 두 줄,
     건물 안·골목·문에서는 한 줄. 사이 간격은 넓은 곳 약 2.5m, 좁은 곳 약 1.5m.
   - 교전 중 이동(제압당했거나 최근 쏘거나 맞았음): 앞조·뒷조로 나눠 한 조가 멈춰 엄호하는 동안
     다른 조가 3~4초 뛰어 나간다(번갈아 이동).
   - 정지: 도착점 둘레에서 각자 엄폐가 가장 좋은 자리(소품·차량·벽)를 골라 흩어진다. 서로 붙지 않고,
     적이 있는 쪽을 보되 병사마다 조금씩 다른 방향을, 맨 뒤 한 명은 뒤쪽을 경계한다.
     건물 안이면 쏘는 쪽 창가에 늘어선다.
   - 사격: 분대가 쏠 때마다 쏠 수 있는 병사 몇 명이 실제로 쏜다(총구 섬광·예광탄이 그 병사에게서 나감).
     탄창을 다 쓰면 재장전하는데, 짝(둘씩 한 조)이 재장전 중이면 겹치지 않게 조금 더 쏜다.
   - 반응: 제압당하면 엎드리고, 엄폐 밖에 있던 병사는 가까운 엄폐로 기어간다. 옆 사람이 쓰러지면 잠깐 엎드린다.
   - 사상자: 맞을 때마다 병사 한 명씩 다친다(05g-casualty). 엄폐 밖·움직이는 병사가 먼저 맞는다.
   게임 규칙(명중률·피해)은 바뀌지 않는다. 이 파일은 분대 점을 움직이지 않는다. */
const MEN_N={rifle:9,mg:6,at:4,sniper:2,eng:6,mortar:5};
const MEN={acc:3.2,lostR:6,farT:20,waitK:.45,gapW:.34,gapN:.16,spread:.24,bound:3.2,threatT:5,leash:2.6,settle:6,mag:{rifle:5,mg:3,at:1,sniper:4,eng:3,mortar:2},rl:{rifle:2.4,mg:4,at:3.2,sniper:2.6,eng:2.4,mortar:2.8}};
const menN=ty=>(typeof SQUAD==='object'&&SQUAD[ty])||MEN_N[ty]||4;
const menWX=(u,x1,z1,x2,z2)=>typeof wallCross==='function'&&wallCross(u,x1,z1,x2,z2);
/* 두 점 사이를 병사가 곧게 갈 수 있는가(벽·물·건물 경계) */
function menClear(u,x1,z1,x2,z2){if(!walkable(u,x2,z2))return false;
  // 이동 격자 칸(약 2.4m)보다 촘촘하게: 주차 차 같은 막는 물체 모양 안으로는 들어가지 않는다(격자 칸 가운데만 비어 있으면 차 안에 서던 것)
  if(typeof vObsAt==='function'){const L=vObsAt('inf',x2,z2);if(L)for(const o of L){const rl=NAV_RULE[o.k];if(rl&&rl.inf===2&&inBox(o,x2,z2,.012)&&!inBox(o,x1,z1,.012))return false;}}const a=tileAt(x1,z1),b=tileAt(x2,z2);
  if(a&&b&&(a.t==='bldg')!==(b.t==='bldg')&&typeof wallCross!=='function')return false;return !menWX(u,x1,z1,x2,z2);}
function menHash(id,i){const s=Math.sin(id*127.1+i*311.7)*43758.5453;return s-Math.floor(s);}
function menInit(u){const n=u.nm||menN(u.type);   // u.nm: 낙오·합류로 바뀐 병사 수(09i-strag)
const M=[];
  for(let i=0;i<n;i++){const a=menHash(u.id,i)*6.283,r=i?.06+menHash(u.id,i+40)*.12:0;let x=u.x+Math.cos(a)*r,z=u.z+Math.sin(a)*r;if(!menClear(u,u.x,u.z,x,z)){x=u.x;z=u.z;}
    M.push({i,x,z,f:(u.face||0)*Math.PI/180,dead:0,mag:MEN.mag[u.type]||4,rl:0,lag:0,pr:0,ft:-99,aim:null,sp:null,spd:0,stk:0,sec:0});}
  Object.defineProperty(u,'_men',{value:M,writable:true,configurable:true,enumerable:false});u._tr=[[u.x,u.z]];if(typeof casLoad==='function')casLoad(u,M);return M;}
/* 지금 분대와 함께 움직이고 싸우는 병사: 전사·중상(쓰러짐)·후송 중·부상자 돌보는 중이 아닌 사람 (05g-casualty) */
const menAct=m=>!m.dead&&!m.down&&!m.gone&&!m.task;
const menAlive=u=>(u._men||[]).filter(menAct);
/* 분대장 발자국: 지나온 길을 점으로 남긴다(가장 최근이 앞) */
function menTrail(u){const T=u._tr||(u._tr=[[u.x,u.z]]);const h=T[0];const d=Math.hypot(u.x-h[0],u.z-h[1]);
  if(d>.04){T.unshift([u.x,u.z]);if(T.length>90)T.length=90;}}   // 머리 점을 끌고 다니면(느리게 걸을 때) 발자국이 벽을 가로지르는 직선이 된다: 새 점만 더한다
/* 발자국을 따라 분대장에게서 L만큼 뒤의 점과 진행 방향 */
function menTrailAt(u,L){const T=u._tr;let acc=0;for(let i=0;i<T.length-1;i++){const a=T[i],b=T[i+1];const s=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(acc+s>=L){const k=(L-acc)/(s||1);return {x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,dx:(a[0]-b[0])/(s||1),dz:(a[1]-b[1])/(s||1),ok:1};}acc+=s;}
  const e=T[T.length-1];const f=(u.face||0)*Math.PI/180;return {x:e[0],z:e[1],dx:Math.cos(f),dz:Math.sin(f),ok:0};}
/* 병사 m이 곧게 갈 수 있는 발자국 중 분대장에게 가장 가까운 점(0.4초마다 다시 찾는다) */
function menVia(u,m,t,gx,gz){if(m.wp&&t-m.wpT<.4&&menClear(u,m.x,m.z,m.wp[0],m.wp[1]))return m.wp;const T=u._tr||[];m.wpT=t;m.wp=null;
  for(let i=0;i<T.length;i++){const p=T[i];if(Math.hypot(p[0]-m.x,p[1]-m.z)>2.6)continue;if(menClear(u,m.x,m.z,p[0],p[1])){m.wp=[p[0],p[1]];break;}}
  if(!m.wp&&typeof navPath==='function'&&gx!=null){// 발자국으로도 안 되면(따로 떨어졌던 병사) 문을 아는 길찾기로 제 길을 낸다
    if(!m.np||t-m.npT>1.5){m.npT=t;const me={type:u.type,x:m.x,z:m.z,r:Math.floor(m.z),c:Math.floor(m.x)};m.np=navPath(me,gx,gz)||[];}
    while(m.np.length&&Math.hypot(m.np[0][0]-m.x,m.np[0][1]-m.z)<.03)m.np.shift();
    if(m.np.length&&menClear(u,m.x,m.z,m.np[0][0],m.np[0][1]))m.wp=m.np[0];}
  return m.wp;}
/* 병사와 같은 공간(같은 건물 또는 바깥)에 있는 가장 가까운 발자국 */
function menTrailNear(u,m){const T=u._tr||[];const a=tileAt(m.x,m.z);let best=null,bd=1e9;
  for(const p of T){const b=tileAt(p[0],p[1]);if(!b)continue;const same=a&&((a.t==='bldg')===(b.t==='bldg'))&&(a.t!=='bldg'||a.blk===b.blk);const d=Math.hypot(p[0]-m.x,p[1]-m.z)+(same?0:5);if(d<bd){bd=d;best=p;}}
  return best;}
/* 점 p에서 옆(nx,nz) 방향으로 몇 칸까지 비어 있는가(벽·건물 전까지, 최대 lim) */
function menFree(u,x,z,nx,nz,lim){let d=0;const a=tileAt(x,z);
  // menClear(u,x,z,…)를 그대로 풀어 쓴 것(결과 같음). 이동 격자는 이 안에서 바뀌지 않으니 한 번만 찾는다(성능)
  const ty=u.type,cls=typeof navCls==='function'?navCls(u):null,fly=UT[ty].fly,r0=Math.floor(z),c0=Math.floor(x);let g=null;
  for(let s=.05;s<=lim+1e-6;s+=.05){const x2=x+nx*s,z2=z+nz*s;const r=Math.floor(z2),c=Math.floor(x2);
    const t=inb(r,c)?G.map[r][c]:null;if(!t||!(mcost(ty,t)<Infinity))break;
    if(cls){if(!g)g=navGrid(cls);const j=Math.floor(x2*NAV_R),i=Math.floor(z2*NAV_R);if(i<0||j<0||i>=g.W||j>=g.W||!(g.cost[i*g.W+j]>0))break;}
    if(!fly&&(r!==r0||c!==c0)&&typeof wallCross==='function'&&wallCross(u,x,z,x2,z2))break;
    if(t.t==='bldg'&&t!==a&&!(typeof sameBlk==='function'&&sameBlk(t,a)))break;   // 옆으로 비켜서다 문으로 남의 건물에 들어가지 않는다
    d=s;}return d;}
/* 이 분대가 지금 위협을 받는가: 제압, 최근 사격, 최근 피격 */
function menThreat(u){const t=G.time||0;return u.supp>0||t-(u.firedT??-99)<MEN.threatT||t-(u._hitT??-99)<MEN.threatT;}
/* 위협 방향(라디안): 마지막으로 쏜 적 → 내가 노리는 적 → 바라보는 쪽 */
function menThreatDir(u){const t=G.time||0;if(u._thr&&t-u._thr[2]<12)return Math.atan2(u._thr[1]-u.z,u._thr[0]-u.x);
  if(u.tgt!=null){const e=G.units.find(z=>z.id===u.tgt);if(e)return Math.atan2(e.z-u.z,e.x-u.x);}return (u.face||0)*Math.PI/180;}
/* 새 이동 명령: 앞쪽(첫 경유점에 가까운) 병사부터 차례로 출발 */
function menNewOrder(u,M){const p=u.path[0]||[u.x,u.z];const L=M.filter(menAct).sort((a,b)=>Math.hypot(a.x-p[0],a.z-p[1])-Math.hypot(b.x-p[0],b.z-p[1]));
  const thr=menThreat(u);L.forEach((m,k)=>{m.rank=k;m.lag=k*(thr?.12:.24)+menHash(u.id,k+70)*.15;m.sp=null;});u._plan=0;}
/* 이동 중 병사 한 명이 갈 곳: 발자국 위 자기 순번 자리, 넓은 길이면 길 한쪽(벽 쪽)으로 비켜서 */
function menMoveSpot(u,m,k){const wide=cell(u.r,u.c).t!=='bldg';let gap=wide?MEN.gapW:MEN.gapN;
  const P=menTrailAt(u,.04+gap*k);const nx=-P.dz,nz=P.dx;
  if(!wide||k===0)return [P.x,P.z];
  const side=k%2?1:-1;const t=G.time||0,c=m._lat;let lat;
  // 옆 여유(menFree 두 번)는 비싸니 병사마다 0.35초에 한 번, 또는 0.15칸 넘게 갔을 때만 다시 잰다(성능). 자리 자체는 매 틱 발자국을 따라간다
  if(c&&c.k===k&&t-c.t<.35&&Math.abs(c.x-P.x)+Math.abs(c.z-P.z)<.15)lat=c.lat;
  else{const fr=menFree(u,P.x,P.z,nx*side,nz*side,.42),fl=menFree(u,P.x,P.z,-nx*side,-nz*side,.42);
    const maxLat=u._spread==='tight'?.28:.58;lat=fr+fl<.3?0:fr<.12?0:Math.max(0,Math.min(fr-.07,maxLat));   // 좁은 길·골목: 한 줄, 넓은 길: 벽을 따라 비켜선다
    m._lat={k,t,x:P.x,z:P.z,lat};}
  if(!lat)return [P.x,P.z];
  return [P.x+nx*side*lat,P.z+nz*side*lat];}
/* 멈춘 분대: 병사마다 엄폐 자리 고르기 */
function menPlan(u,M){const L=M.filter(menAct);if(!L.length)return;const th=menThreatDir(u);const ux=Math.cos(th),uz=Math.sin(th);const here=cell(u.r,u.c);
  u._plan=1;u._planT=G.time||0;u._planF=th;
  if(here.t==='bldg'){// 건물 안: 쏘는 쪽 벽(창가)을 따라 늘어선다
    let ax=Math.abs(ux)>Math.abs(uz);const cx=u.c+.5,cz=u.r+.5;const n=L.length;
    // 위협 쪽 벽이 같은 건물 옆 칸과 붙은 안벽이면 창이 없다: 위협에 가장 가까운 바깥 외벽(창) 쪽에 선다
    let wsx=0;if(typeof bldgBox==='function'){const b=bldgBox(u.r,u.c),e=1e-6;let bd=-9;
      for(const [isx,sg,ext] of [[1,-1,b[0]>u.c+e],[1,1,b[1]<u.c+1-e],[0,-1,b[2]>u.r+e],[0,1,b[3]<u.r+1-e]]){if(!ext)continue;const dt=(isx?ux:uz)*sg;if(dt>bd){bd=dt;ax=!!isx;wsx=sg;}}}
    // 앞벽에 최대 5명을 고르게 펼치고, 나머지는 양옆 벽 앞쪽 절반에 번갈아 선다(한 줄로 몰려 서지 않게)
    const nf=Math.min(n,5),sx=wsx||Math.sign(ax?ux:uz)||1;
    L.forEach((m,k)=>{let x,z,sec=th;
      if(k<nf){const lat=nf>1?(k-(nf-1)/2)/(nf-1)*.6:0;if(ax){x=cx+sx*.31;z=cz+lat;}else{z=cz+sx*.31;x=cx+lat;}sec=th+(k-(nf-1)/2)*.18;}
      else{const j=k-nf,side=j%2?1:-1,d=.22-Math.floor(j/2)*.16;const a=Math.max(-.2,Math.min(.2,sx*d));if(ax){x=cx+a;z=cz+side*.31;}else{z=cz+a;x=cx+side*.31;}
        sec=ax?(side>0?Math.PI/2:-Math.PI/2):(side>0?0:Math.PI);sec=(sec+th)/2+(Math.abs(sec-th)>Math.PI?Math.PI:0);}
      m.sp=[x,z];m.sec=sec;});return;}
  const objs=typeof coverObjs==='function'?coverObjs(u):[];const C=[];
  const spMul=u._spread==='tight'?.52:1.0;
  const rads=[0,.22,.46,.78,1.15,1.55,1.95].map(r=>r*spMul);
  const apcs=(G.units||[]).filter(v=>v.nat===u.nat&&v.hp>0&&(v.type==='ifv'||v.type==='bmp'||v.type==='hmv'||v.type==='tank')&&Math.hypot(v.x-u.x,v.z-u.z)<3.2);
  for(const rad of rads){const na=rad?Math.max(8,Math.min(28,Math.round(rad*22))):1;for(let i=0;i<na;i++){const a=i/na*6.283+menHash(u.id,i)*.35;const x=u.x+Math.cos(a)*rad,z=u.z+Math.sin(a)*rad;
      if(rad&&!menClear(u,u.x,u.z,x,z))continue;const t=tileAt(x,z);if(!t||t.t==='bldg')continue;
      if(typeof vegIn==='function'&&vegIn(x,z))continue;   // 나무 줄기·덤불 속에는 서지 않는다
      let cov=typeof dirCoverAt==='function'?dirCoverAt(x,z,ux,uz,'inf',u,objs).cov:0;
      // 벽·모퉁이·포탄 구덩이·차량 잔해·아군 장갑차 뒤 개별 엄폐 슬롯 점수
      let hug=0;for(const [p,q] of [[1,0],[-1,0],[0,1],[0,-1]]){const tt=tileAt(x+p*.15,z+q*.15);if(tt&&tt.t==='bldg'){hug=.24;break;}}
      let dyn=0;
      if(G.craters&&G.craters.some(cr=>Math.hypot(cr.x-x,cr.z-z)<(cr.r||.35)+.45))dyn+=.42;
      if(G.covers&&covAny(x,z,.65))dyn+=.34;   // 칸 묶음으로(같은 답, 성능)
      if(apcs.some(v=>Math.hypot(v.x-x,v.z-z)<1.25&&((x-v.x)*ux+(z-v.z)*uz)<.15))dyn+=.38;
      if(u._fox&&Math.hypot(u._fox.x-x,u._fox.z-z)<.6)dyn+=.45;
      C.push({x,z,cov:cov+hug+dyn,s:cov+hug+dyn-rad*.11+(t.t==='rubble'?.08:0)+(typeof trenchAt==='function'&&trenchAt(x,z)?.65:0)});}}
  const taken=[];const ord=L.slice().sort((a,b)=>(a.i===0?-1:0)-(b.i===0?-1:0));
  ord.forEach((m,k)=>{let best=null,bs=-1e9;for(const c of C){let s=c.s;for(const t of taken){const d=Math.hypot(c.x-t[0],c.z-t[1]);if(d<MEN.spread)s-=1;else if(d<MEN.spread*1.6)s-=.08;}
      s-=Math.hypot(c.x-m.x,c.z-m.z)*.05;if(s>bs){bs=s;best=c;}}
    const p=best?[best.x,best.z]:[u.x,u.z];taken.push(p);m.sp=p;m.inCov=!!(best&&best.cov>.18);
    // 경계 방향: 위협 쪽 부채꼴로 나눠 보고, 맨 뒤 한 명은 뒤를 본다
    const n=L.length;m.sec=(k===n-1&&n>=4&&!menThreat(u))?th+Math.PI:th+((k%5)-2)*.32;});}
/* 쏠 수 있는 병사 고르기(분대 사격 때) */
function menShooters(u,k,see){const M=u._men;if(!M)return [];const t=G.time||0;
  const ok=M.filter(m=>menAct(m)&&m.rl<=0&&m.lag<=0&&!(m.pr>0&&m.crawl)&&(!see||see(m)));const mv=ok.filter(m=>m.spd<.05);const pool=(mv.length?mv:ok).slice();
  const out=[];for(let i=0;i<k&&pool.length;i++){const j=Math.floor(Math.random()*pool.length);out.push(pool.splice(j,1)[0]);}
  for(const m of out){m.ft=t;m.mag--;if(m.mag<=0){const bud=M[m.i^1];if(bud&&menAct(bud)&&bud.rl>0&&m.mag>-2)continue;m.rl=(MEN.rl[u.type]||2.5)*(.85+Math.random()*.3);}}
  return out;}
/* 병사 m이 표적 d를 볼 수 있는가(병사 실제 자리에서 분대 눈높이로) */
function menSees(u,d){const he=eye(u),[dx,dz]=posOf(d),hd=eye(d);const own=key(u.r,u.c);
  const P=typeof menOut==='function'?menOut(d):null;   // 표적 분대 점이 가려도 밖으로 드러난 그 분대 병사를 보면 본 것(04b-sight)
  return m=>{const r=Math.floor(m.z),c=Math.floor(m.x);if(!inb(r,c))return false;
    // 분대와 다른 칸에 선 병사(문간·옆 칸)는 분대 눈높이가 안 맞으니 그 칸 기준으로 본다
    const h=key(r,c)===own?he:eyeAt(u.type,r,c);if(Math.hypot(m.x-dx,m.z-dz)<.15)return true;if(losPt(m.x,m.z,h,dx,dz,hd))return true;
    if(P)for(const p of P)if(losPt(m.x,m.z,h,p[0],p[1],p[2]))return true;return false;};}
/* 아무도 표적을 못 보면 분대 기준점(건물 안이면 표적 쪽 창가)에 가장 가까운 병사를 그리로 보낸다 */
function menToLos(u,d){const L=(u._men||[]).filter(menAct);if(!L.length)return;const [dx,dz]=posOf(d);let p=posOf(u);
  if(cell(u.r,u.c).t==='bldg'&&typeof winPt==='function'){const w=winPt(u.r,u.c,dx,dz);if(w)p=w;}
  let best=null,bd=1e9;for(const m of L){const q=Math.hypot(m.x-p[0],m.z-p[1]);if(q<bd){bd=q;best=m;}}
  if(best){best.sp=[p[0],p[1]];best.aim=[dx,dz];best.ft=G.time||0;}}
/* 매 틱: 병사들 */
function menTick(u,dt){let M=u._men;if(!M)M=menInit(u);const t=G.time||0;
  // 사상자는 체력에서 거꾸로 셈하지 않고, 맞을 때마다 병사 한 명씩 정한다(05g-casualty의 hurtMen)
  // 분대 점 자체가 한 틱에 크게 옮겨졌으면(헬기 투입·상륙·땅굴·시험에서 자리 바꾸기) 병사도 같이 옮긴다: 걸어서 따라올 일이 아니다
  {const J=u._mJ;if(J&&Math.hypot(u.x-J[0],u.z-J[1])>1){const dx=u.x-J[0],dz=u.z-J[1];for(const m of M){if(m.dead||m.gone)continue;m.x+=dx;m.z+=dz;if(!walkable(u,m.x,m.z)){m.x=u.x;m.z=u.z;}m.sp=null;m.wp=null;m.np=null;m.cat=0;m.far=0;}u._tr=[[u.x,u.z]];}
   Object.defineProperty(u,'_mJ',{value:[u.x,u.z],writable:true,configurable:true,enumerable:false});}
  menTrail(u);const moving=!!(u.path&&u.path.length)&&!u.climb;
  const pe=moving?u.path[u.path.length-1].join(','):'';if(moving&&u._pe!==pe&&!u._pe)menNewOrder(u,M);u._pe=pe;   // 서 있다가 출발할 때만 줄을 새로 세운다(가는 중에 목적지만 바뀌면 줄·출발 순서를 그대로: 길을 고칠 때마다 다시 늦게 출발해 뒤처지던 것)
  const thr=menThreat(u);const L=M.filter(menAct);
  if(!moving){if(!u._plan||(thr&&Math.abs(Math.atan2(Math.sin(menThreatDir(u)-u._planF),Math.cos(menThreatDir(u)-u._planF)))>.8)||t-(u._planT||0)>15||u._planK!==key(u.r,u.c)){menPlan(u,M);u._planK=key(u.r,u.c);}}
  else u._plan=0;
  // 번갈아 이동: 위협 속에서 움직이면 앞조·뒷조가 교대로 멈춘다
  const bound=moving&&thr&&L.length>=4;const ph=Math.floor(t/MEN.bound)%2;
  const base=UT[u.type].mv*SPD_K*(u.supp>0?.65:1);const sorted=moving?L.slice().sort((a,b)=>(a.rank??a.i)-(b.rank??b.i)):L;
  // 가는 중이면 줄 길이(9명 약 20m)만큼 더 떨어져도 붙이지 않는다. 막 멈춘 뒤 몇 초도 그렇다: v8에서 병사 간격(gapW)이 넓어져
  // 줄 끝이 멈춘 분대에서 leash(2.6칸)보다 멀리 있는 일이 잦다 → 걸어서 따라붙을 시간을 준다(순간 이동 방지)
  if(moving)u._menMvT=t;const settle=!moving&&t-(u._menMvT??-99)<MEN.settle;
  const far=moving||settle?2.8+MEN.gapW*L.length*.65:MEN.leash;
  sorted.forEach((m,k)=>{if(m.rl>0)m.rl-=dt;if(m.rl<=0&&m.mag<=0){m.mag=MEN.mag[u.type]||4;m.rl=0;}if(m.pr>0)m.pr-=dt;if(m.lag>0){m.lag-=dt;if(moving){m.spd=0;return;}}
    let gx,gz,dash=1;
    if(moving){[gx,gz]=menMoveSpot(u,m,k);const team=k<Math.ceil(L.length/2)?0:1;
      if(bound&&team!==ph&&Math.hypot(gx-m.x,gz-m.z)<.75){gx=m.x;gz=m.z;m.hold=1;}else{if(bound&&m.hold){dash=1.9;}m.hold=bound&&Math.hypot(gx-m.x,gz-m.z)>.15?m.hold:0;}}
    else{const sp=m.sp||[u.x,u.z];gx=sp[0];gz=sp[1];
      if((u.supp>0||(!m.inCov&&thr&&u._stance==='prone'))&&!m.pr)m.pr=.7+Math.random()*.7;
      m.pose=m.pr>0?'prone':(m.inCov?'kneel':(u._stance==='prone'?'prone':(u._stance==='crouch'?'kneel':null)));}            // 개별 병사 자율 자세
    // 곧장 못 가면(벽·건물 경계) 분대장이 지나간 발자국을 거꾸로 따라간다: 지금 자리에서 곧게 보이는 가장 앞쪽 발자국으로
    if(Math.hypot(gx-m.x,gz-m.z)>.006&&!menClear(u,m.x,m.z,gx,gz)){const w=menVia(u,m,t,gx,gz);if(w){gx=w[0];gz=w[1];}}
    if(typeof vegPush==='function'){const q=vegPush(gx,gz,m.x,m.z);if(q&&(q[0]!==gx||q[1]!==gz)&&menClear(u,gx,gz,q[0],q[1])){gx=q[0];gz=q[1];}}   // 밀 곳이 제자리면 검사할 것 없다(성능)   // 설 자리가 나무·덤불 안이면 바깥으로(05f4-veg)
    let dx=gx-m.x,dz=gz-m.z,d=Math.hypot(dx,dz);
    if(d>.006&&typeof vegSteer==='function'&&!(m.vfree>t)){const s=vegSteer(m.x,m.z,dx/d,dz/d,Math.min(d,.12));dx=s[0]*d;dz=s[1]*d;}   // 앞에 줄기가 있으면 돌아간다
    dash=Math.max(dash,1+.75*Math.max(0,Math.min(1,(d-.06)/.3)));   // 멀수록 조금씩 빨라진다(예전엔 1→1.25→1.7로 뚝뚝 바뀜)
    if(m.cat)dash=Math.max(dash,2);   // 뒤처진 병사는 달려서 따라붙는다
    const crawl=m.pr>0&&!moving;m.crawl=crawl;let sp=base*(crawl?.35:dash)*(m.rl>0&&!moving?.6:1);
    {const v0=m.spd||0,up=MEN.acc*dt;if(sp>v0+up)sp=Math.max(v0+up,base*.35);}   // 출발·가속은 몇 걸음에 걸쳐
    if(d>.006){const st=Math.min(d,sp*dt);let nx=m.x+dx/d*st,nz=m.z+dz/d*st;
      if(!menClear(u,m.x,m.z,nx,nz)){// 바로 앞이 막혔으면(주차 차 모서리·생울타리 끝) 옆으로 비껴 돌아간다: ±30°·±60°·±90° 중 처음 트인 쪽
        let sl=null;const a0=Math.atan2(dz,dx),sd=m.i%2?1:-1;
        for(const k of [1,2,3])for(const sg of [sd,-sd]){if(sl)break;const a=a0+sg*k*Math.PI/6,qx=m.x+Math.cos(a)*st,qz=m.z+Math.sin(a)*st;if(menClear(u,m.x,m.z,qx,qz))sl=[qx,qz];}
        if(sl){nx=sl[0];nz=sl[1];m.stk=Math.max(0,m.stk-dt*.5);}
        else{m.stk+=dt;nx=m.x;nz=m.z;m.wp=null;// 막혔으면 서서 다음 틱에 발자국 길을 다시 찾는다(벽은 절대 통과하지 않는다)
        if(m.stk>2.5){m.stk=0;m.np=null;m.npT=-99;m.stk2=(m.stk2||0)+1;   // 오래 끼어 있으면 길찾기를 새로 한다(예전엔 가장 가까운 발자국으로 순간 이동)
          if(m.stk2>=4){const P=menTrailNear(u,m);if(P){nx=P[0];nz=P[1];menSnapN('stuck');}m.stk2=0;}}}}   // 10초 넘게 어떤 길로도 못 빠지면 마지막 수단
      else{m.stk=0;m.stk2=0;}
      if(typeof vegStep==='function')[nx,nz]=vegStep(u,m,nx,nz);
      m.spd=Math.hypot(nx-m.x,nz-m.z)/dt;m.x=nx;m.z=nz;if(m.spd>.02)m.f=Math.atan2(dz,dx);}
    else m.spd=0;
    // 너무 멀리 떨어지면(밀려나거나 막힘) 분대장 곁으로 붙인다
    // 너무 멀어지면(밀려나거나 막힘): 예전엔 분대장 곁으로 순간 이동시켰다. 이제 뛰어서 따라붙고(m.cat),
    // 아주 멀거나(MEN.lostR) 오래 못 따라오면(MEN.farT) 낙오자가 된다(09i-strag). 낙오가 안 되는 경우에만 마지막 수단으로 옮긴다
    const dl=Math.hypot(m.x-u.x,m.z-u.z);
    if(dl>far&&!(typeof menLost==='function'&&menLost(u,m,thr,moving))){m.cat=1;m.far=(m.far||0)+dt;
      if(dl>MEN.lostR||m.far>MEN.farT){if(!(typeof menLost==='function'&&menLost(u,m,true,true))){const P=menTrailAt(u,.1);m.x=P.x;m.z=P.z;menSnapN('far');}m.far=0;m.cat=0;}}
    else if(dl<far*.6){m.cat=0;m.far=0;}
    if(m.spd<=.02){const aim=t-m.ft<1.2&&m.aim;m.f=aim?Math.atan2(m.aim[1]-m.z,m.aim[0]-m.x):(m.sec??m.f)+Math.sin(t*.5+m.i*1.7)*.18;}});
  // 분대장은 뒤처진 병사를 기다린다: 셋 중 하나 넘게 줄 길이보다 멀리 처지면 걸음을 늦춘다(rtMove 훅, 아래)
  if(moving&&L.length>=3){let lag=0;for(const m of L)if(m.cat||Math.hypot(m.x-u.x,m.z-u.z)>far*.75)lag++;u._menWait=lag*3>L.length?1:0;}else u._menWait=0;
  // 서로 겹치지 않게
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),R=moving?.05:.07;if(d>=R)continue;
    if(!moving&&((a.wp&&t-(a.wpT??-9)<.25)||(b.wp&&t-(b.wpT??-9)<.25)))continue;   // 방문을 지나는 중이면 서로 비켜 지나간다(밀어내기끼리 문 앞에서 맞물려 굳지 않게)
    const p=(R-d)/2,nx=d>1e-4?dx/d:Math.cos(i+j),nz=d>1e-4?dz/d:Math.sin(i+j);
    const vok=(x,z)=>typeof vegIn!=='function'||!vegIn(x,z);   // 서로 비켜서다 나무 속으로 들어가지 않게
    if(menClear(u,a.x,a.z,a.x-nx*p,a.z-nz*p)&&vok(a.x-nx*p,a.z-nz*p)){a.x-=nx*p;a.z-=nz*p;}if(menClear(u,b.x,b.z,b.x+nx*p,b.z+nz*p)&&vok(b.x+nx*p,b.z+nz*p)){b.x+=nx*p;b.z+=nz*p;}}}
/* 엔진에 끼우기: 틱 끝에 병사 갱신, 사격 때 실제로 쏜 병사·맞은 쪽 위협 방향 기록 */
function menSnapN(k){const S=G._menSnap||(G._menSnap={});S[k]=(S[k]||0)+1;}
regWrap('rtMove',14,'men-wait',function(next,u,dt){return next(u,u&&u._menWait?dt*MEN.waitK:dt);});
regHook('rtTick',14,'tick:05f-men',function(dt){if(!G||!G.units)return;for(const u of G.units)if(UT[u.type].cls==='inf')try{menTick(u,dt);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
// v5 번들에서 틱 감싸기를 훅으로 옮길 때 같이 지워졌던 사격 감싸기(실제로 쏜 병사 기록·보이는 병사만 쏘기·맞은 쪽 위협 방향)를 되살림
{const _shoot=rtShoot;rtShoot=function(a,d){if(UT[a.type].cls==='inf'){if(!a._men)menInit(a);
     // 표적이 보이는 병사만 쏜다. 아무도 안 보이면 한 명이 보이는 자리(분대 위치·창가)로 가고 이번에는 쏘지 않는다.
     const see0=UT[a.type].ind?null:menSees(a,d);const SP=a._mSplit;   // 3단계(06zn3-mfire): 이 표적을 맡은 병사만
     const see=SP?(m=>SP.set.has(m.i)&&(!see0||see0(m))):see0;
     if(see&&!a._men.some(m=>menAct(m)&&see(m))){menToLos(a,d);a._sh=[];return 0;}
     const sh=menShooters(a,VOLLEY[a.type]||1,see);for(const m of sh)m.aim=[d.x,d.z];a._sh=sh.map(m=>m.i);}
   d._thr=[a.x,a.z,G.time||0];d._hitT=G.time||0;return _shoot(a,d);};
 const _sb=rtShootBldg;rtShootBldg=function(a,r,c){if(UT[a.type].cls==='inf'){if(!a._men)menInit(a);const sh=menShooters(a,Math.min(3,VOLLEY[a.type]||1));for(const m of sh)m.aim=[c+.5,r+.5];a._sh=sh.map(m=>m.i);}return _sb(a,r,c);};}
