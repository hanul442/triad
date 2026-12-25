/* ===================== FP: 건물 평면도(내벽·방문)와 병사 한 명씩 실내 이동 (묶음 L 후속) =====================
   묶음 L(06zm-room)은 건물 칸 한 층에 방이 2~4개 '있다고 치고' 확인 시간만 셌다. 벽은 없었고, 병사들은
   분대장 발자국을 따라 칸 안을 벽 없이 가로질렀다. 이 파일은 방을 실제 모양으로 만든다:
     1) 평면도: 칸마다 외벽 안을 칸막이 벽으로 나눠 방(roomsOf 개)을 만든다. 벽마다 방문(약 1.1m)이 하나씩 있어
        모든 방이 이어진다. 같은 건물 옆 칸과 맞닿은 벽에도 통로 문이 하나 있다. 계단실(05e stairPos)은 벽이
        지나지 않는다. 모든 층이 같은 평면(구조벽)이고, 옥상에는 벽이 없다. 많이 부서진 칸(외벽 뚫림)은 칸막이도 무너졌다.
        모양은 판 시드와 칸으로 정해져 저장·불러오기·화면이 늘 같다.
     2) 병사 한 명씩 이동: 병사는 칸막이 벽을 지나지 못한다(menClear). 다른 방으로 갈 때는 병사마다 방문을 거쳐
        제 길을 찾아간다(menVia). 건물을 나갈 때는 가까운 바깥 문까지 방을 지나 걸어 나간다.
     3) 멈춘 분대: 위협 쪽 외벽의 창가 자리를 방마다 나눠 선다(한 방에 몰리지 않게). 다섯 명 이상이면 한 명은
        계단 곁에서 뒤를 지킨다(ATP 3-21.8 BD6: 확보한 층의 계단·복도 경계).
     4) 방 소탕(돌입 'clear'): 방 확인을 시간으로만 세지 않고 병사들이 실제로 방마다 들어가야 끝난다.
        문 옆에 줄지어 붙고(스택), 진입조 둘이 문으로 들어가 방 양쪽 구석(장악 지점)으로 갈라선다. 다음 방은
        다른 진입조가 넘겨받는다(교대). 그 층에 적이 있으면 적이 있는 방부터 들어간다.
     5) 시야: 같은 층에서 칸막이 벽 너머의 적은 병사가 직접 보지 못한다(방문으로는 보인다). 2초 안에 쏜 적은
        총소리·섬광으로 위치를 알아 벽 너머로도 쏜다(얇은 실내벽 관통). 아무도 못 보면 가까운 병사가 그 방 문으로 간다.
   끄기: FP.off=1 (측정용). 숫자는 교범에 없는 게임 값. */
const FP={off:0,
  door:.05,          // 방문 너비 절반(칸): 1칸 ≈ 11m라 ≈1.1m 문
  minR:.2,           // 방 한 변 최소(칸) ≈ 2.2m
  dwell:.6,          // 진입조가 방 안에 머무는 시간 = 방 하나 확인 시간 × dwell
  capK:2.2,capAdd:6, // 병사들이 방을 다 못 돌면: 방 확인 시간 × capK + capAdd초 뒤에 끝낸 것으로 친다(막힘 방지)
  hear:2,            // 이 초 안에 쏜 적은 벽 너머로도 위치를 안다
  stuck:6,           // 같은 건물 적을 이만큼 못 쏘면 벽 너머로 쏜다
};
const FPW=new WeakMap();   // 칸(타일 객체) → 평면도. 저장되지 않는다(판 시드로 다시 만든다)
const fpH=(k,s)=>dHash(k,500+s);
/* 칸막이를 지나는 선분인가: 벽 {a:0 세로벽(x=v)/1 가로벽(z=v), v, lo, hi, g:[[문 시작, 끝]]} */
function fpWallHit(W,x1,z1,x2,z2,m){const p1=W.a?z1:x1,p2=W.a?z2:x2;if((p1-W.v)*(p2-W.v)>=0)return false;
  const t=(W.v-p1)/(p2-p1);const q=W.a?x1+(x2-x1)*t:z1+(z2-z1)*t;if(q<W.lo-1e-6||q>W.hi+1e-6)return false;
  for(const g of W.g)if(q>=g[0]+m&&q<=g[1]-m)return false;return true;}
/* 칸 (r,c)의 칸막이(평면도 본체). 같은 칸은 늘 같은 모양 */
function fpParts(r,c,x,b){const k=key(r,c);const n=Math.max(1,typeof roomsOf==='function'?roomsOf(r,c):2);
  const [sx,sz]=stairPos(r,c);const ax=sx>c+.5?-1:1;
  const core=[Math.min(sx,sx+ax*.18)-.035,Math.max(sx,sx+ax*.18)+.035,sz-.12,sz+.12];   // 계단실(07f STAIR_L·STAIR_W) + 여유
  const ds=doorSides(r,c)||[0,0,0,0];const ext=[];for(let s=0;s<4;s++)if(ds[s]){const p=doorPos(r,c,s);ext.push([s,p[0],p[1]]);}
  const rooms=[b.slice()],walls=[];const D=FP.door,M=D+.035;
  for(let h=0;rooms.length<n&&h<16;h++){
    const ord=rooms.map((R,i)=>[i,(R[1]-R[0])*(R[3]-R[2])]).sort((p,q)=>q[1]-p[1]);let done=false;
    for(const [i] of ord){if(done)break;const R=rooms[i];const w=R[1]-R[0],d=R[3]-R[2];
      for(const a of (w>=d?[0,1]:[1,0])){const lo=a?R[2]:R[0],hi=a?R[3]:R[1],olo=a?R[0]:R[2],ohi=a?R[1]:R[3];if(hi-lo<2*FP.minR)continue;
        let p=lo+(hi-lo)*(.38+fpH(k,h*7+a)*.24);
        const bad=q=>{if(q-lo<FP.minR-1e-9||hi-q<FP.minR-1e-9)return true;
          const c0=a?core[2]:core[0],c1=a?core[3]:core[1],o0=a?core[0]:core[2],o1=a?core[1]:core[3];if(q>c0&&q<c1&&o1>olo&&o0<ohi)return true;   // 계단실을 가르지 않는다
          for(const [s,dx,dz] of ext){if(a?(s===1||s===3):(s===0||s===2)){const e=a?(s===1?b[1]:b[0]):(s===0?b[2]:b[3]);if((Math.abs(e-olo)<.02||Math.abs(e-ohi)<.02)&&Math.abs((a?dz:dx)-q)<M)return true;}}   // 바깥 문을 막지 않는다
          for(const W of walls){if(W.a===a||!(Math.abs(W.v-olo)<1e-6||Math.abs(W.v-ohi)<1e-6))continue;if(q<W.lo||q>W.hi)continue;for(const g of W.g)if(Math.abs((g[0]+g[1])/2-q)<M)return true;}   // 방문 앞을 막지 않는다
          return false;};
        if(bad(p)){let ok=null;for(let s=1;s<=14&&ok==null;s++)for(const sg of [1,-1]){const q=p+sg*s*.02;if(!bad(q)){ok=q;break;}}if(ok==null)continue;p=ok;}
        // 문 자리: 벽 가운데쯤, 계단실 앞은 피한다
        const g0=olo+M,g1=ohi-M;if(g1<g0)continue;let gc=g0+(g1-g0)*(.15+fpH(k,h*7+a+3)*.7);
        const o0=a?core[0]:core[2],o1=a?core[1]:core[3],c0=a?core[2]:core[0],c1=a?core[3]:core[1];
        if(p>c0-.12&&p<c1+.12&&gc+D>o0&&gc-D<o1){const L=o0-D-.01,Rr=o1+D+.01;gc=L>=g0&&(gc-L<Rr-gc||Rr>g1)?L:Rr<=g1?Rr:gc;}
        walls.push({a,v:p,lo:olo,hi:ohi,g:[[gc-D,gc+D]],k});
        const A=a?[R[0],R[1],R[2],p]:[R[0],p,R[2],R[3]],B=a?[R[0],R[1],p,R[3]]:[p,R[1],R[2],R[3]];
        rooms.splice(i,1,A,B);done=true;break;}}
    if(!done)break;}
  return {rooms,walls,core};}
/* 같은 건물 옆 칸과 맞닿은 벽(동·남쪽만 이 칸이 갖는다): 통로 문 하나 */
function fpBound(r,c,x,b,parts){const out=[];const k=key(r,c);const D=FP.door;
  for(const [s,dr,dc] of [[1,0,1],[2,1,0]]){const r2=r+dr,c2=c+dc;if(!inb(r2,c2))continue;const y=G.map[r2][c2];if(!sameBlk(x,y))continue;
    const b2=bldgBox(r2,c2);const a=s===1?0:1;const v=s===1?b[1]:b[3];const lo=Math.max(a?b[0]:b[2],a?b2[0]:b2[2]),hi=Math.min(a?b[1]:b[3],a?b2[1]:b2[3]);if(hi-lo<.15)continue;
    const P2=fpParts(r2,c2,y,b2);const ends=[];for(const P of [parts,P2])for(const W of P.walls)if(W.a!==a&&(Math.abs(W.lo-v)<1e-6||Math.abs(W.hi-v)<1e-6))ends.push(W.v);
    const g0=lo+D+.04,g1=hi-D-.04;let gc=g0+(g1-g0)*fpH(k,40+s);
    for(let i=0;i<20&&ends.some(e=>Math.abs(e-gc)<D+.03);i++)gc=g0+(g1-g0)*fpH(k,60+s*20+i);
    out.push({a,v,lo,hi,g:[[gc-D,gc+D]],k,bd:key(r2,c2)});}
  return out;}
/* 칸 (r,c)의 평면도 {b, rooms:[[x0,x1,z0,z1]], walls(칸막이), bw(옆 칸과의 벽), core}. 건물이 아니면 null */
function fpOf(r,c){if(!inb(r,c))return null;const x=G.map[r][c];if(!isB(x))return null;let P=FPW.get(x);const t=G.time||0;
  if(P&&P.cg===G&&t>=P.ct&&t-P.ct<1)return P;   // 모양 확인은 1초에 한 번(옆 칸이 무너지면 바뀐다)
  const b=bldgBox(r,c);doorSides(r,c);
  const sig=b.join(',')+'|'+x._dk+'|'+(G.seed|0)+'|'+N;if(P&&P.sig===sig){P.cg=G;P.ct=t;return P;}
  const parts=fpParts(r,c,x,b);P={sig,r,c,b,rooms:parts.rooms,walls:parts.walls,core:parts.core,bw:null,cg:G,ct:t};FPW.set(x,P);
  P.bw=fpBound(r,c,x,b,parts);return P;}
/* 방 번호(점이 든 방, 벽 위면 가장 가까운 방) */
function fpRoomAt(P,x,z){let best=0,bd=1e9;P.rooms.forEach((R,i)=>{const dx=Math.max(R[0]-x,0,x-R[1]),dz=Math.max(R[2]-z,0,z-R[3]);const d=dx+dz;if(d<bd){bd=d;best=i;}});return best;}
const fpOn=x=>!FP.off&&isB(x)&&!breached(x);
/* 선분이 칸막이(문 아닌 곳)를 지나는가. m: 문틀 여유 */
function fpCross(x1,z1,x2,z2,m){if(FP.off)return false;
  if(Math.abs(x2-x1)+Math.abs(z2-z1)<.3){const A=tileAt(x1,z1),B=tileAt(x2,z2);if(!(A&&A.t==='bldg')&&!(B&&B.t==='bldg'))return false;}   // 빠른 길: 건물 밖 짧은 걸음
  const mg=m==null?.008:m;const seen=[];
  const chk=(xx,zz)=>{const r=Math.floor(zz),c=Math.floor(xx);if(!inb(r,c))return false;const x=G.map[r][c];if(!fpOn(x)||seen.includes(x))return false;seen.push(x);
    const P=fpOf(r,c);for(const W of P.walls)if(fpWallHit(W,x1,z1,x2,z2,mg))return true;
    for(const W of P.bw){const y=G.map[kr(W.bd)][kc(W.bd)];if(!fpOn(y))continue;if(fpWallHit(W,x1,z1,x2,z2,mg))return true;}return false;};
  if(chk(x1,z1)||chk(x2,z2))return true;
  const L=Math.hypot(x2-x1,z2-z1);if(L>.3||Math.floor(x1)!==Math.floor(x2)&&Math.floor(z1)!==Math.floor(z2)){const n=Math.ceil(L/.25);for(let i=1;i<n;i++)if(chk(x1+(x2-x1)*i/n,z1+(z2-z1)*i/n))return true;}
  return false;}
/* 방 그래프의 이웃: [칸 키, 방 번호, 문 가운데 x, z, 문 방향(0: x로 넘는다 / 1: z로)] */
function fpEdges(k,ri){const r=kr(k),c=kc(k);const P=fpOf(r,c);if(!P)return [];const out=[];
  const side=(W,gc,sg)=>W.a?[gc,W.v+sg*.03]:[W.v+sg*.03,gc];
  for(const W of P.walls)for(const g of W.g){const gc=(g[0]+g[1])/2;const A=side(W,gc,-1),B=side(W,gc,1);const ra=fpRoomAt(P,A[0],A[1]),rb=fpRoomAt(P,B[0],B[1]);
    const d=W.a?[gc,W.v]:[W.v,gc];if(ra===ri&&rb!==ri)out.push([k,rb,d[0],d[1],W.a]);else if(rb===ri&&ra!==ri)out.push([k,ra,d[0],d[1],W.a]);}
  const bws=[];for(const W of P.bw)bws.push([W,P,1]);
  for(const [a,b] of [[r,c-1],[r-1,c]]){const Q=fpOf(a,b);if(!Q||!sameBlk(G.map[a][b],G.map[r][c]))continue;for(const W of Q.bw)if(W.bd===k)bws.push([W,Q,-1]);}
  for(const [W,Q,own] of bws){const y2=own>0?G.map[kr(W.bd)][kc(W.bd)]:G.map[Q.r][Q.c];if(!fpOn(y2))continue;
    for(const g of W.g){const gc=(g[0]+g[1])/2;const mine=side(W,gc,-own),oth=side(W,gc,own);if(fpRoomAt(P,mine[0],mine[1])!==ri)continue;
      const ok=own>0?W.bd:key(Q.r,Q.c);const R2=fpOf(kr(ok),kc(ok));const d=W.a?[gc,W.v]:[W.v,gc];out.push([ok,fpRoomAt(R2,oth[0],oth[1]),d[0],d[1],W.a]);}}
  return out;}
/* 같은 건물 안 두 점 사이 병사 길: 방문마다 문 앞·문 뒤 두 점. 같은 방이면 [], 못 가면 null */
function fpRoute(x1,z1,x2,z2){const A=tileAt(x1,z1),B=tileAt(x2,z2);if(!fpOn(A)||!fpOn(B)||!(A===B||sameBlk(A,B)))return null;
  const ka=key(Math.floor(z1),Math.floor(x1)),kb=key(Math.floor(z2),Math.floor(x2));const Pa=fpOf(Math.floor(z1),Math.floor(x1)),Pb=fpOf(Math.floor(z2),Math.floor(x2));
  // 칸 번호를 열쇠에서 되읽지 않는다: key()=r*100+c라 광역 지도(100칸 넘음)에선 kr/kc가 엉뚱한 칸을 돌려줘 평면도가 null → 오류(2026-12-25)
  if(!Pa||!Pb)return null;
  const s=ka+':'+fpRoomAt(Pa,x1,z1),g=kb+':'+fpRoomAt(Pb,x2,z2);if(s===g)return [];
  const dist=new Map([[s,0]]),prev=new Map(),pos=new Map([[s,[x1,z1]]]);const open=[s];const done=new Set();
  while(open.length){open.sort((p,q)=>dist.get(p)-dist.get(q));const cur=open.shift();if(done.has(cur))continue;done.add(cur);if(cur===g)break;if(done.size>80)break;
    const [ck,cr]=cur.split(':').map(Number);const p=pos.get(cur);
    for(const [nk,nr,dx,dz,ax] of fpEdges(ck,cr)){const id=nk+':'+nr;if(done.has(id))continue;const nd=dist.get(cur)+Math.hypot(dx-p[0],dz-p[1]);
      if(nd<(dist.get(id)??1e9)){dist.set(id,nd);prev.set(id,[cur,dx,dz,ax]);pos.set(id,[dx,dz]);open.push(id);}}}
  if(!prev.has(g))return null;const out=[];let cur=g;
  while(cur!==s){const [pv,dx,dz,ax]=prev.get(cur);const pp=pos.get(pv);const sg=ax?Math.sign(dz-pp[1])||1:Math.sign(dx-pp[0])||1;
    // 문 앞 → 문 뒤 (문틀을 곧게 지난다)
    const a=ax?[dx,dz-sg*.045]:[dx-sg*.045,dz],b=ax?[dx,dz+sg*.045]:[dx+sg*.045,dz];out.unshift(a,b);cur=pv;}
  return out;}
/* 건물 밖으로 나가는 병사: 가까운 바깥 문까지 방을 지나는 길(문 밖 한 걸음까지) */
function fpExit(m,gx,gz){const A=tileAt(m.x,m.z);if(!fpOn(A))return null;const r0=Math.floor(m.z),c0=Math.floor(m.x);let best=null,bs=1e9;
  for(let r=r0-2;r<=r0+2;r++)for(let c=c0-2;c<=c0+2;c++){if(!inb(r,c))continue;const Y=G.map[r][c];if(!(Y===A||sameBlk(Y,A)))continue;const ds=doorSides(r,c);if(!ds)continue;
    for(let s=0;s<4;s++){if(!ds[s])continue;const p=doorPos(r,c,s);const [a,b]=SIDES[s];const inP=[p[0]-b*.13,p[1]-a*.13],outP=[p[0]+b*.06,p[1]+a*.06];
      const sc=Math.hypot(inP[0]-m.x,inP[1]-m.z)+Math.hypot(gx-outP[0],gz-outP[1]);if(sc<bs){bs=sc;best=[inP,outP];}}}
  if(!best)return null;const R=fpRoute(m.x,m.z,best[0][0],best[0][1]);if(!R)return null;return [...R,best[0],best[1]];}
/* 이 분대 병사에게 칸막이가 적용되는가(옥상은 트였다) */
const fpFor=u=>!FP.off&&UT[u.type].cls==='inf'&&!UT[u.type].fly&&!(u.climb&&u.onSt)&&!onRoof(u);   // 계단을 오르내리는 동안은 계단실에 있다

/* ---------- 병사 이동에 끼우기 (05f-men) ---------- */
{const _mc0=menClear;menClear=function(u,x1,z1,x2,z2){if(!_mc0.apply(this,arguments))return false;if(FP.off)return true;
  if(Math.abs(x2-x1)+Math.abs(z2-z1)<.3){const A=tileAt(x1,z1),B=tileAt(x2,z2);if(!(A&&A.t==='bldg')&&!(B&&B.t==='bldg'))return true;}   // 빠른 길: 건물 밖 짧은 걸음
  if(!fpFor(u))return true;return !fpCross(x1,z1,x2,z2);};}
{const _mv0=menVia;menVia=function(u,m,t,gx,gz){if(gx==null||!fpFor(u))return _mv0.apply(this,arguments);
  const A=tileAt(m.x,m.z),B=tileAt(gx,gz);if(!fpOn(A))return _mv0.apply(this,arguments);
  const inside=fpOn(B)&&(A===B||sameBlk(A,B));
  let R=m._pr;if(!R||Math.hypot(R.gx-gx,R.gz-gz)>.06||t-R.t>1.2||!R.p.length){R=m._pr={gx,gz,t,p:(inside?fpRoute(m.x,m.z,gx,gz):fpExit(m,gx,gz))||[]};}
  while(R.p.length&&Math.hypot(R.p[0][0]-m.x,R.p[0][1]-m.z)<.022)R.p.shift();
  if(R.p.length){if(menClear(u,m.x,m.z,R.p[0][0],R.p[0][1])){m.wp=R.p[0];m.wpT=t;tacN('fp_route');return R.p[0];}R.t=-99;}
  return _mv0.apply(this,arguments);};}

/* ---------- 멈춘 분대: 위협 쪽 창가를 방마다 나눠 서고, 한 명은 계단을 지킨다 ---------- */
function fpSpots(u,P,th){const ux=Math.cos(th),uz=Math.sin(th);const b=P.b,r=P.r,c=P.c,e=1e-6;const S=[];
  for(const [isx,sg,lo,hi,v] of [[1,-1,b[2],b[3],b[0]],[1,1,b[2],b[3],b[1]],[0,-1,b[0],b[1],b[2]],[0,1,b[0],b[1],b[3]]]){
    const ext=isx?(sg<0?b[0]>c+e:b[1]<c+1-e):(sg<0?b[2]>r+e:b[3]<r+1-e);if(!ext)continue;const dot=(isx?ux:uz)*sg;
    for(let q=lo+.07;q<=hi-.07+1e-6;q+=.11){const x=isx?v-sg*.05:q,z=isx?q:v-sg*.05;
      if(P.walls.some(W=>Math.abs((W.a?z:x)-W.v)<.05&&(W.a?x:z)>=W.lo-.01&&(W.a?x:z)<=W.hi+.01))continue;   // 칸막이 끝 바로 옆은 빼고
      S.push({x,z,s:dot,ri:fpRoomAt(P,x,z),f:isx?(sg>0?0:Math.PI):(sg>0?Math.PI/2:-Math.PI/2)});}}
  return S;}
{const _mp0=menPlan;menPlan=function(u,M){_mp0.apply(this,arguments);if(!fpFor(u)||u.cqb)return;const here=cell(u.r,u.c);if(!fpOn(here))return;
  const P=fpOf(u.r,u.c);if(!P||P.rooms.length<2)return;const L=M.filter(menAct);if(L.length<2)return;const th=u._planF??menThreatDir(u);
  const S=fpSpots(u,P,th).filter(s=>s.s>-.3);if(!S.length)return;
  const guard=L.length>=5?L[L.length-1]:null;const W=guard?L.slice(0,-1):L;const per=new Map(),taken=[];
  // 분대장(맨 앞)부터: 위협 쪽 창가, 한 방에 몰리면 점수를 깎는다
  for(const m of W){let best=null,bs=-1e9;for(const s of S){if(taken.some(p=>Math.hypot(p.x-s.x,p.z-s.z)<.09))continue;
      const sc=s.s-(per.get(s.ri)||0)*.28-Math.hypot(s.x-m.x,s.z-m.z)*.15;if(sc>bs){bs=sc;best=s;}}
    if(!best)break;taken.push(best);per.set(best.ri,(per.get(best.ri)||0)+1);m.sp=[best.x,best.z];m.sec=best.f+(menHash(u.id,m.i)-.5)*.5;}
  if(guard){const [sx,sz]=stairPos(u.r,u.c);const away=stairAway(u);const ri=fpRoomAt(P,sx,sz);const R=P.rooms[ri];
    const gx=Math.max(R[0]+.05,Math.min(R[1]-.05,away[0])),gz=Math.max(R[2]+.05,Math.min(R[3]-.05,away[1]));guard.sp=[gx,gz];guard.sec=Math.atan2(sz-gz,sx-gx);}
  u._pp=1;tacN('fp_spread');};}

/* ---------- 방 소탕: 병사들이 방마다 들어간다 ---------- */
/* 이 층 방 순서: 들어온 방(분대장 자리)에서 가까운 방부터 너비 우선, 방마다 들어갈 문 */
function fpSweepNew(u,P,id){const k=key(P.r,P.c);const L=menAlive(u);const st=fpRoomAt(P,u.x,u.z);
  const ord=[st],door={},seen=new Set([st]);for(let i=0;i<ord.length;i++){for(const [nk,nr,dx,dz,ax] of fpEdges(k,ord[i])){if(nk!==k||seen.has(nr))continue;seen.add(nr);ord.push(nr);door[nr]=[dx,dz,ax,ord[i]];}}
  for(let i=0;i<P.rooms.length;i++)if(!seen.has(i))ord.push(i);   // 이어지지 않은 방(있으면 안 되지만)
  return {id,ord,door,j:0,tin:0,t0:G.time||0,done:false,team:0,n:L.length};}
/* 방 R 안 구석 두 곳(들어온 문 쪽 벽을 따라 양쪽 끝) */
function fpCorners(R,dr){const p=.055;if(!dr)return [[R[0]+p,R[2]+p],[R[1]-p,R[3]-p]];const [dx,dz,ax]=dr;
  if(ax){const z=Math.abs(dz-R[2])<Math.abs(dz-R[3])?R[2]+p:R[3]-p;return [[R[0]+p,z],[R[1]-p,z]];}
  const x=Math.abs(dx-R[0])<Math.abs(dx-R[1])?R[0]+p:R[1]-p;return [[x,R[2]+p],[x,R[3]-p]];}
/* 문 옆 대기 자리(스택): 앞 방 쪽, 문 양옆 벽을 따라 번갈아 */
function fpStack(R0,dr,i){const [dx,dz,ax]=dr;const sd=i%2?1:-1,o=FP.door+.035+Math.floor(i/2)*.06;
  if(ax){const sg=(R0[2]+R0[3])/2<dz?-1:1;return [Math.max(R0[0]+.04,Math.min(R0[1]-.04,dx+sd*o)),dz+sg*.05];}
  const sg=(R0[0]+R0[1])/2<dx?-1:1;return [dx+sg*.05,Math.max(R0[2]+.04,Math.min(R0[3]-.04,dz+sd*o))];}
function fpCqbMen(u,dt){const C=u.cqb;if(!C||C.st!=='clear'||u.climb||!u._men||(u.path&&u.path.length)||!fpFor(u))return;
  const r=kr(C.k),c=kc(C.k);if(u.r!==r||u.c!==c||!fpOn(G.map[r][c]))return;const P=fpOf(r,c);if(!P||P.rooms.length<2)return;
  const t=G.time||0;const cf=flOf(u);const id=C.k+':'+cf;let S=C.ps&&C.ps.id===id?C.ps:null;
  if(!S){S=C.ps=fpSweepNew(u,P,id);tacN('fp_sweep');}
  if(S.done)return;
  // 그 층에 적이 있으면 적이 든 방부터
  const foe=G.units.find(e=>e.nat!==u.nat&&e.r===r&&e.c===c&&UT[e.type].cls==='inf'&&!UT[e.type].fly&&!e.climb&&flOf(e)===cf);
  if(foe){const fr=fpRoomAt(P,...posOf(foe));const at=S.ord.indexOf(fr);if(at>S.j){S.ord.splice(at,1);S.ord.splice(S.j,0,fr);if(!S.door[fr]){const e=fpEdges(key(r,c),S.ord[Math.max(0,S.j-1)]).find(q=>q[0]===key(r,c)&&q[1]===fr);if(e)S.door[fr]=[e[2],e[3],e[4],S.ord[Math.max(0,S.j-1)]];}}}
  const L=menAlive(u);if(!L.length)return;const per=(typeof roomTime==='function'?roomTime(u,r,c):2.6*P.rooms.length)/Math.max(1,P.rooms.length);
  const cur=S.ord[S.j];const R=P.rooms[cur];const dr=S.door[cur]||null;
  // 진입조: 둘씩 번갈아 (분대 4명 이하면 둘이 계속)
  const teams=[L.slice(0,2),L.length>=4?L.slice(2,4):L.slice(0,2)];const ent=teams[S.j%2];
  const inR=ent.filter(m=>fpRoomAt(P,m.x,m.z)===cur&&m.x>R[0]-.005&&m.x<R[1]+.005&&m.z>R[2]-.005&&m.z<R[3]+.005);
  if(inR.length)S.tin+=dt;
  const cor=fpCorners(R,dr);ent.forEach((m,i)=>{m.sp=cor[i%2];m.sec=Math.atan2((R[2]+R[3])/2-m.sp[1],(R[0]+R[1])/2-m.sp[0]);m.lag=0;});
  const R0=dr?P.rooms[dr[3]]:null;let si=0;
  for(const m of L){if(ent.includes(m))continue;if(dr&&R0){m.sp=fpStack(R0,dr,si++);m.sec=Math.atan2(dr[1]-m.sp[1],dr[0]-m.sp[0]);}}
  u._plan=1;u._planT=t;u._planK=key(u.r,u.c);u._planF=menThreatDir(u);
  if(S.tin>=per*FP.dwell&&!foe){S.j++;S.tin=0;tacN('fp_room');if(S.j>=S.ord.length){S.done=true;u._plan=0;}}}
{const _mt0=menTick;menTick=function(u,dt){if(u.cqb&&u._men)try{fpCqbMen(u,dt);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return _mt0.apply(this,arguments);};}
/* 방 확인이 끝나려면 병사들이 방을 다 돌아야 한다(시간은 06zm-room 몫과 같이 흐른다) */
regWrap('cqbStep',7000,'fplan',function(next,u,t){const C=u.cqb;if(FP.off||!C||C.st!=='clear'||u.climb||!u._men)return next(u,t);
  const r=kr(C.k),c=kc(C.k);if(u.r!==r||u.c!==c||!fpOn(G.map[r][c]))return next(u,t);const cf=flOf(u),id=C.k+':'+cf;const S=C.ps;
  if(!S||S.id!==id||S.done)return next(u,t);
  if(G.units.some(e=>e.nat!==u.nat&&e.r===r&&e.c===c&&UT[e.type].cls==='inf'&&!UT[e.type].fly&&!e.climb&&flOf(e)===cf))return next(u,t);   // 같은 층에 적: 싸운다
  if(C.sw&&C.sw[id])return next(u,t);
  if(C.swF!==id&&typeof roomTime==='function'){if(!C.sty&&typeof roomSty==='function')C.sty=roomSty(u);C.swF=id;C.swT0=t;C.swT=t+roomTime(u,r,c);C.swN=fpOf(r,c).rooms.length;}
  const cap=(C.swT-C.swT0||5)*FP.capK+FP.capAdd;if(t-S.t0>cap){S.done=true;tacN('fp_cap');return next(u,t);}
  return;});
/* 패널 글: 실제로 들어간 방 수 */
regWrap('cqbTxt',7000,'fplan',function(next,u){const s=next(u);const C=u.cqb;if(FP.off||!s||!C||!C.ps||C.st!=='clear')return s;const S=C.ps;
  const n=S.ord.length,k=Math.min(n,S.j+1);return s.replace(/ · 방 \d+\/\d+ 확인/,'')+(S.done?'':` · 방 ${k}/${n} 확인`);});

/* ---------- 시야: 같은 층 칸막이 너머 ---------- */
{const _ms0=menSees;menSees=function(u,d){const f=_ms0.apply(this,arguments);if(!fpFor(u)||UT[d.type].fly)return f;const A=cell(u.r,u.c),D=cell(d.r,d.c);
  if(!fpOn(A)||!(A===D||sameBlk(A,D))||UT[d.type].cls!=='inf'||onRoof(d)||flOf(u)!==flOf(d))return f;
  const t=G.time||0;if(t-(d.firedT??-99)<FP.hear||(u._pst&&u._pst.id===d.id&&t-u._pst.t>FP.stuck))return f;   // 소리·섬광으로 위치를 안다 / 오래 막히면 벽 너머로
  if(!u._pst||u._pst.id!==d.id||t-u._pst.l>3)u._pst={id:d.id,t,l:t};else u._pst.l=t;
  const [dx,dz]=posOf(d);return m=>f(m)&&!fpCross(m.x,m.z,dx,dz,.012);};}
{const _ml0=menToLos;menToLos=function(u,d){const A=cell(u.r,u.c),D=cell(d.r,d.c);if(!fpFor(u)||!fpOn(A)||!(A===D||sameBlk(A,D))||flOf(u)!==flOf(d)||UT[d.type].cls!=='inf')return _ml0.apply(this,arguments);
  // 같은 건물 같은 층: 적이 든 방의 문 앞으로(벽에 막힌 창가로 가지 않게)
  const [dx,dz]=posOf(d);const L=menAlive(u);if(!L.length)return;let best=null,bd=1e9;for(const m of L){const q=Math.hypot(m.x-dx,m.z-dz);if(q<bd){bd=q;best=m;}}
  const R=fpRoute(best.x,best.z,dx,dz);if(!R||!R.length)return _ml0.apply(this,arguments);
  best.sp=R[R.length-1];best.aim=[dx,dz];best.ft=G.time||0;tacN('fp_los');};}
