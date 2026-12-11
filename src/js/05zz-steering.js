/* ===================== 05zz-steering: 자연스러운 비격자 조향 & 산개 기동 =====================
   기존 rtMove는 타일 중심(경유점)을 90도로 꺾으며 로봇처럼 직선 이동한다.
   1) Lookahead 코너 커팅: 다음 경유점(path[1])까지 직선 통행이 가능하고 벽을 넘지 않으면
      중간 격자 점을 건너뛰어 곡선/대각선으로 부드럽게 이어 간다.
   2) 보병 산개(Skirmish Spread): 같은 방향으로 몰려가는 보병 분대가 한 줄로 겹치지 않도록
      근처 아군과의 미세 횡방향 오프셋을 주어 자연스럽게 흩어져 기동한다. */
const STEER={lookMax:2.6,spreadR:0.95,spreadF:0.18};

function steerLineClear(u,x0,z0,x1,z1){
  const dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz);
  if(d<.05||d>STEER.lookMax)return false;
  if(wallCross(u,x0,z0,x1,z1))return false;
  // 이동 격자(NAV_R=5, 0.2칸)보다 성기게 재면 주차 차 모서리 같은 작은 장애물을 건너뛰어 지름길을 내고, 실제 걸음에서 막혀 길을 잃는다 → 반 칸(0.1)마다 잰다
  const steps=Math.max(2,Math.ceil(d/(typeof NAV_R!=='undefined'?.5/NAV_R:.1)));
  for(let i=1;i<=steps;i++){
    const k=i/steps,px=x0+dx*k,pz=z0+dz*k;
    if(!walkable(u,px,pz))return false;
    const t=tileAt(px,pz);
    if(!t||mcost(u.type,t)>=Infinity)return false;
  }
  return true;
}

function steerSmoothPath(u){
  if(!u.path||u.path.length<2)return;
  const t=UT[u.type];
  if(!t||t.fly||u.climb)return;
  const cur=cell(u.r,u.c);
  if(cur&&cur.t==='bldg')return; // 건물 내부 문/계단 경유점은 보존
  let guard=0;
  while(u.path.length>=2&&guard++<2){
    const [nx,nz]=u.path[1];
    const nt=tileAt(nx,nz);
    if(nt&&nt.t==='bldg')break;
    if(steerLineClear(u,u.x,u.z,nx,nz))u.path.shift();
    else break;
  }
}

function steerSkirmish(u,dt){
  const t=UT[u.type];
  if(!t||t.cls!=='inf'||!u.path||!u.path.length||u.climb)return;
  const cur=cell(u.r,u.c);
  if(cur&&cur.t==='bldg')return;
  const [tx,tz]=u.path[0];
  const hx=tx-u.x,hz=tz-u.z,hd=Math.hypot(hx,hz);
  if(hd<.15)return;
  const rx=-hz/hd,rz=hx/hd; // 진행 방향의 우측 법선
  let lat=0;
  for(const o of G.units){
    if(o===u||o.nat!==u.nat||!UT[o.type]||UT[o.type].cls!=='inf')continue;
    const dx=u.x-o.x,dz=u.z-o.z,d2=dx*dx+dz*dz;
    if(d2<=1e-4||d2>STEER.spreadR*STEER.spreadR)continue;
    const d=Math.sqrt(d2);
    const proj=(dx*rx+dz*rz)/d;
    lat+=(proj>=0?1:-1)*(1-d/STEER.spreadR);
  }
  if(Math.abs(lat)<.08)return;
  const step=Math.max(-1,Math.min(1,lat))*STEER.spreadF*dt;
  const nx=u.x+rx*step,nz=u.z+rz*step;
  if(walkable(u,nx,nz)&&!wallCross(u,u.x,u.z,nx,nz)){u.x=nx;u.z=nz;}
}

{
  const _mv=rtMove;
  rtMove=function(u,dt){
    // 모서리 자르기(steerSmoothPath)는 끈다: AI끼리 8판(tools/odd.mjs)에서 '갇힘'이 판마다 4→11번으로 늘었다
    // (켜면 stuck_old 7.5, 끄면 1.9). 경유점을 건너뛰어 칸 경계의 장애물·문 앞에서 걸렸다. 고칠 때까지 쓰지 않는다.
    const r=_mv.apply(this,arguments);
    if(u&&G&&G.units&&G.units.includes(u)){
      try{steerSkirmish(u,dt);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}
    }
    return r;
  };
}
