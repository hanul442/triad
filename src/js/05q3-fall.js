/* ===================== 묶음 J-3: 건물 붕괴 — 약한 쪽으로 쓰러지고, 같은 건물 옆 동이 연쇄로 무너진다 =====================
   예전: 내구가 0이 되면 그 칸이 제자리에서 내려앉고 잔해가 네 길로 똑같이 쏟아졌다(07-view3d는 아무 방향으로 조금 기울었다).
   실제(공개 사례·구조 공학):
   - 위에서 맞아(포탄·폭탄) 지붕부터 무너지면 층이 차례로 포개지며 제자리에 주저앉는다(팬케이크 붕괴). 잔해는 사방으로 조금.
   - 한쪽 벽·기둥이 날아가면(길에서 쏜 포·차량 폭탄·벽 밑 폭발) 지지를 잃은 그쪽으로 기울며 쓰러진다.
     1995 오클라호마시티: 폭탄이 터진 길 쪽 정면이 무너져 잔해가 그 길을 덮었다.
     → 맞은 자리(05o3-scar 구멍, 아래층일수록 무겁게)와 마지막 일격의 방향으로 '약한 쪽'을 정한다. 잔해는 대부분 그쪽 길로(높이의 약 절반 거리),
       옆 두 길에는 조금, 반대쪽은 거의 없다. 높은 건물은 길 건너 다음 칸까지 덮는다. 화면은 그쪽으로 35~65° 기울며 무너진다.
   - 연쇄 붕괴(진행성 붕괴): 같은 건물(블록)의 옆 칸은 무너진 칸과 기둥·보를 나눠 쓴다. 지지를 잃으면 그 칸도 무너질 수 있다.
     조립식 판상 아파트(1968 로넌 포인트처럼 이음매가 약함)가 가장 잘 번지고, 철근 콘크리트 골조 고층은 덜, 낮은 주택은 무너져도 짧다.
     연쇄로 무너지는 칸은 무너진 칸(빈자리) 쪽으로 기운다. 한 번 번질 때마다 확률이 줄어 블록 전체가 늘 무너지지는 않는다 → L자로 반만 남은 건물.
   잔해 칸은 05o-wreck 잔해 더미(엄폐·길 좁힘)를 그대로 쓴다. 숫자(확률·잔해 깊이)는 게임 어림값이다. */
const CF={
  chain:{panel:.55,apt:.4,ware:.45,house:.35,villa:.3,shop:.35,factory:.35,school:.3,office:.25,tower:.22},chainDef:.35,
  chainDecay:.5,chainGen:2,delay:[2.6,6.5],   // 2026-12-15: 4대·0.7~2.2초 → 2대·2.6~6.5초(한 블록이 '우다다' 연달아 무너지던 것)
  joint:{house:0,villa:0,cabin:0},                // 한 필지에 따로 선 집·빌라는 기둥을 나눠 쓰지 않는다 → 번지지 않음
  tallK:.15,           // 옆 칸이 무너진 칸보다 두 배 넘게 높으면(타워 옆 기단이 무너짐) 지지를 거의 안 잃는다
  maxBlk:3,            // 한 블록에서 연쇄로 무너질 수 있는 칸 수(한 번 번질 때)
  leanMin:.5,          // 옆면 무게가 전체의 이 비율 넘으면 그쪽으로 쓰러진다
  off:0,               // 1이면 끔(측정용 J_OFF=cf)
  reach:.125,          // 잔해가 닿는 거리 ≈ 높이의 절반: 층 × 3 m × .5 ÷ 12 m = 층 × .125칸
};
const CF_SIDE=[[-1,0],[0,1],[1,0],[0,-1]];   // 0 북 1 동 2 남 3 서 (05o3-scar SC_SIDE와 같다)
const cfOpen=(r,c,s)=>{const [dr,dc]=CF_SIDE[s];return inb(r+dr,c+dc)&&G.map[r+dr][c+dc].t!=='bldg';};
/* 어느 쪽이 약한가: [면0..3 무게, 위(팬케이크) 무게] */
function cfWeights(r,c,x,ctx){const W=[0,0,0,0];let top=0;const rf=Math.max(1,roofFl(x));
  for(const q of x.scar||[]){const w=q.R*q.R*1e3;if(q.s===4)top+=w*.6;else W[q.s]+=w*(1+(rf-q.fl)/rf);}
  if((x.gut||0)>.4)top+=2;
  if(ctx){const kg=Math.max(.5,ctx.kg||1),w=Math.cbrt(kg)*2.2;
    if(ctx.chain!=null)W[ctx.chain]+=12;
    else if(ctx.ax!=null){const s=typeof scFace==='function'?scFace(r,c,ctx.ax,ctx.az):-1;if(s>=0)W[s]+=w;}
    else if(ctx.top&&ctx.x!=null&&Math.floor(ctx.x)===c&&Math.floor(ctx.z)===r)top+=w*1.5;
    else if(ctx.x!=null){const s=typeof scFace==='function'?scFace(r,c,ctx.x,ctx.z):-1;if(s>=0)W[s]+=w*1.4;}
    if(ctx.fire)top+=3;}
  return [W,top];}
function cfDir(r,c,x,ctx){if(x._stDir!=null){const d=x._stDir;x._stDir=null;if(d>=0&&cfOpen(r,c,d))return {s:d,k:.8};if(d<0)return {s:-1,k:0};}   // 05o4-struct가 꺾인 벽을 알려 줌
  const [W,top]=cfWeights(r,c,x,ctx);let best=-1,bw=0,sum=top;for(let s=0;s<4;s++){if(!cfOpen(r,c,s)&&ctx&&ctx.chain!==s){W[s]=0;continue;}sum+=W[s];if(W[s]>bw){bw=W[s];best=s;}}
  if(best<0||!(bw>0)||bw<sum*CF.leanMin)return {s:-1,k:0};return {s:best,k:Math.min(1,(bw/sum-CF.leanMin)/(1-CF.leanMin))};}
/* 무너질 만큼 맞을 때, 무너지기 전에 방향을 적어 둔다(화면 v3FxCollapse가 같은 틱에 읽는다) */
regWrap('damageBldg',5173,'fall-dir',function(next,r,c,amt){const x=inb(r,c)?G.map[r][c]:null;
  if(!x||x.t!=='bldg'||!(amt>0)||CF.off)return next(r,c,amt);
  if(amt*1.6>=x.bhp){const ctx=typeof scCtx!=='undefined'?scCtx:null;const D=cfDir(r,c,x,ctx);x.cdir=D.s;x.ctilt=D.s>=0?Math.round(35+30*D.k):0;}
  const f0=x.f,blk=x.blk;const v=next(r,c,amt);
  if(x.t==='rubble'&&f0>0){if(typeof tacN==='function')tacN(x.cdir>=0?'cf_lean':'cf_pancake');cfChain(r,c,blk,f0);}
  return v;});
/* 잔해: 약한 쪽으로 많이(높이의 절반쯤), 옆으로 조금, 반대쪽은 거의 없다. 방향이 없으면 예전처럼 사방(05o-wreck) */
regWrap('wrkCollapse',5173,'fall-spill',function(next,r,c,f0){const x=G.map[r][c];const s=x.cdir;if(!(s>=0)||CF.off)return next(r,c,f0);
  x.rf=f0||1;const fl=Math.max(1,f0||1);const reach=CF.reach*fl;const [dr,dc]=CF_SIDE[s];
  wrkSpill(r,c,dr,dc,Math.min(.55,.12+reach*(.7+Math.random()*.4)));
  if(reach>.75&&inb(r+dr,c+dc)&&wrkOpen(G.map[r+dr][c+dc]))wrkSpill(r+dr,c+dc,dr,dc,Math.min(.55,(reach-.75)*(.7+Math.random()*.4)));   // 높은 건물은 길 건너까지
  for(const q of [(s+1)%4,(s+3)%4]){const [a,b]=CF_SIDE[q];wrkSpill(r,c,a,b,Math.min(.4,(.06+reach*.25)*(.7+Math.random()*.6)));}
  if(x.rf>=3&&G.props)for(const p of G.props){if(p.dead||Math.abs(p.x-(c+.5+dc))>1.2||Math.abs(p.z-(r+.5+dr))>1.2)continue;
    const near=G.debris.some(d=>inBox(d,p.x,p.z,.02));if(!near)continue;if(p.k==='car')wrkPropSet(p,'crush');else if(p.k!=='barrier')wrkPropSet(p,'dead');}
  wrkNav();wrkReroute(c+.5+dc*.5,r+.5+dr*.5,2.2);});
/* 연쇄 붕괴: 같은 블록 옆 칸에 차례를 건다 */
function cfChain(r,c,blk,f0,gen){const x0=G.map[r][c];gen=gen||(x0._cg||0);if(blk==null||gen>=CF.chainGen)return;const now=G.time||0;const Q=G._cfq||(G._cfq=[]);
  const ks0=x0.ks||(x0.dist==='res'&&(x0.f||f0)<=2?'house':null);if(CF.joint[ks0]===0||x0.cabin)return;   // 따로 선 집: 옆집까지 번지지 않는다
  const B=G._cfB||(G._cfB={});if((B[blk]||0)>=CF.maxBlk)return;
  for(let s=0;s<4;s++){const [dr,dc]=CF_SIDE[s];const a=r+dr,b=c+dc;if(!inb(a,b))continue;const y=G.map[a][b];if(y.t!=='bldg'||y.blk!==blk)continue;if(Q.some(q=>q.r===a&&q.c===b))continue;
    if(CF.joint[y.ks]===0||y.cabin)continue;
    // 다음 칸은 앞 칸이 무너지고 한참 뒤에(잔해 무게가 옮겨 가며 서서히): 세대가 내려갈수록 더 늦게
    Q.push({r:a,c:b,s:(s+2)%4,gen:gen+1,f0,blk,t:now+(CF.delay[0]+Math.random()*(CF.delay[1]-CF.delay[0]))*(1+.5*gen)});}}
function cfTick(){const Q=G._cfq;if(!Q||!Q.length)return;const now=G.time||0;
  for(const q of Q.slice()){if(q.t>now)continue;Q.splice(Q.indexOf(q),1);const y=G.map[q.r][q.c];if(y.t!=='bldg')continue;
    let p=(CF.chain[y.ks]??CF.chainDef)*Math.pow(CF.chainDecay,q.gen-1);p*=.6+.8*(1-y.bhp/y.bmax);   // 이미 상한 칸은 더 쉽게
    if(Math.min(y.f,q.f0)<=1)p*=.5;                                                                  // 단층은 짧게 끝난다
    if(y.f>2*Math.max(1,q.f0))p*=CF.tallK;                                                           // 낮은 기단이 무너져도 높은 탑은 서 있다
    const B=G._cfB||(G._cfB={});if((B[q.blk??y.blk]||0)>=CF.maxBlk)p=0;
    const [dr,dc]=CF_SIDE[q.s];const ctx={chain:q.s,x:q.c+.5+dc*.6,z:q.r+.5+dr*.6,kg:5};
    if(Math.random()<p){y._cg=q.gen;const bk=q.blk??y.blk;B[bk]=(B[bk]||0)+1;if(typeof tacN==='function')tacN('cf_chain');
      L(`${y.obj!=null&&G.objs[y.obj]?G.objs[y.obj].name+' ':''}연쇄 붕괴 — 같은 건물 옆 동이 무너짐`);
      if(typeof scAs==='function')scAs(ctx,()=>damageBldg(q.r,q.c,y.bhp+y.bmax));else damageBldg(q.r,q.c,y.bhp+y.bmax);}
    else{// 버텼지만 금이 가고 무너진 쪽 위층이 내려앉을 수 있다
      if(typeof tacN==='function')tacN('cf_hold');const amt=Math.min(y.bhp-1,y.bmax*(.12+Math.random()*.15));
      if(amt>0){if(typeof scAs==='function')scAs(ctx,()=>damageBldg(q.r,q.c,amt));else damageBldg(q.r,q.c,amt);}}}}
regHook('rtTick',5173,'fall-chain',function(){if(G&&!G.over)cfTick();});
