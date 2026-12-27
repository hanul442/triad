/* ===================== COVER: 칸 없는 엄폐와 명중률 =====================
   엄폐는 서 있는 칸 종류가 아니라 실제 위치와 쏘는 방향으로 정한다.
   - 건물 안: 55% (창틀·벽 뒤로 머리와 어깨만 내민다. 소총탄은 벽돌 벽을 못 뚫으니 창으로만 맞는다. 폭발물은 절반만)
   - 쏘는 쪽으로 반 칸 안에 건물 외벽이 있으면 벽 엄폐 35% (차량은 20%)
   - 쏘는 쪽으로 차량·잔해 차량·소품(G.covers)이 붙어 있으면 그 물체의 엄폐 (보병만)
   - 잔해 위 25%, 공원(나무) 15%. 연막 +15%, 제압당해 엎드린 보병 +10%
   옆이나 뒤에서 쏘면 벽·차량 엄폐는 없다. 2층 이상 높은 곳에서 내려 쏘면 낮은 엄폐는 절반.
   엄폐는 명중률을 깎는다. 피해 기댓값(calcDmg) = 기본 화력 × 명중률. */
const COVK={bldg:{n:'건물 안(창가)',v:.55},roof:{n:'옥상 난간',v:.25},wall:{n:'벽',v:.35},veh:{n:'차량',v:.3},wreck:{n:'잔해 차량',v:.3},prop:{n:'엄폐물',v:.25},car:{n:'차량',v:.3},barrier:{n:'방호벽',v:.35},hedge:{n:'덤불',v:.15},rubble:{n:'잔해',v:.25},park:{n:'나무',v:.15}};
const VOLLEY={rifle:4,mg:6,at:1,sniper:1,eng:2,mortar:1,ifv:3,tank:1,drone:1};
/* 엄폐물 목록: 지상 차량(서 있는 것) + 도시 소품·잔해 차량(G.covers: {x,z,r,cov,kind}) */
// 큰 도시는 소품이 수천 개라 칸별 묶음(G._cg)으로 가까운 것만 본다. 목록이 바뀌면 다시 묶는다.
function coverGrid(){const C=G.covers||[];let g=G._cg;if(g&&g.ref===C&&g.n===C.length&&g.N===N)return g.m;
  const m=new Map();for(const c of C){const k=Math.floor(c.z)*N+Math.floor(c.x);let a=m.get(k);if(!a)m.set(k,a=[]);a.push(c);}
  Object.defineProperty(G,'_cg',{value:{ref:C,n:C.length,N,m},writable:true,configurable:true,enumerable:false});return m;}
/* 엄폐물 가까이 있나: some(co=>hypot(co.x-x,co.z-z)<(co.r||.35)+pad)와 같은 답을 칸 묶음으로 빨리(성능: 큰 지도는 엄폐물이 천 개가 넘는다).
   지도 밖 좌표는 가장자리 칸에 묶고, 좌표가 이상한 것은 따로 늘 본다. 목록이 바뀌면(새 배열·길이·마지막 원소) 다시 묶는다 */
function covIdx(){const C=G.covers||[];let g=G._cvi;if(g&&g.ref===C&&g.n===C.length&&g.last===C[C.length-1]&&g.N===N)return g;
  const m=new Map(),odd=[];let rm=0;for(const c of C){if(!Number.isFinite(c.x)||!Number.isFinite(c.z)){odd.push(c);continue;}const rr=c.r||.35;if(rr>rm)rm=rr;
    const k=Math.max(0,Math.min(N-1,Math.floor(c.z)))*N+Math.max(0,Math.min(N-1,Math.floor(c.x)));let a=m.get(k);if(!a)m.set(k,a=[]);a.push(c);}
  g={ref:C,n:C.length,last:C[C.length-1],N,m,odd,rm};Object.defineProperty(G,'_cvi',{value:g,writable:true,configurable:true,enumerable:false});return g;}
function covAny(x,z,pad){const C=G.covers;if(!C||!C.length)return false;if(C.length<48)return C.some(co=>Math.hypot(co.x-x,co.z-z)<(co.r||.35)+pad);
  const g=covIdx();for(const co of g.odd)if(Math.hypot(co.x-x,co.z-z)<(co.r||.35)+pad)return true;if(!Number.isFinite(x)||!Number.isFinite(z))return false;
  const R=g.rm+pad+1e-6,c0=Math.max(0,Math.min(N-1,Math.floor(x-R))),c1=Math.max(0,Math.min(N-1,Math.floor(x+R))),r0=Math.max(0,Math.min(N-1,Math.floor(z-R))),r1=Math.max(0,Math.min(N-1,Math.floor(z+R)));
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const a=g.m.get(r*N+c);if(a)for(const co of a)if(Math.hypot(co.x-x,co.z-z)<(co.r||.35)+pad)return true;}return false;}
/* 세워 둔 차·불탄 차는 땅에 선 사람 눈높이를 가린다: 시야선이 그 위를 낮게(PROP_LOS_H층 아래) 지나가면 막힌다.
   바로 붙어 있는 쪽(엄폐로 쓰는 쪽)은 위나 옆으로 내다보니 막지 않는다. 낮은 소품(방호벽·모래주머니·덤불)은 시야를 막지 않는다. */
const PROP_LOS={car:1,wreck:1},PROP_LOS_H=.7;
function propBlocks(x1,z1,h1,x2,z2,h2){const HM=typeof PLH_MAX==='number'?Math.max(PROP_LOS_H,PLH_MAX):PROP_LOS_H;if(h1>=HM&&h2>=HM)return false;const C=G.covers;if(!C||!C.length)return false;
  const m=coverGrid();const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz);if(L<.5)return false;
  // 이미 본 칸 표시: 호출마다 Set을 만들지 않고 세대 번호 표(성능). 열쇠 k는 예전 그대로(지도 밖이면 이웃 줄로 넘어가는 값도 같게)
  let S=propBlocks._s;if(!S||S.N!==N){S=propBlocks._s={N,o:N+2,a:new Int32Array(N*N+2*N+6),g:0};}if(++S.g>2e9){S.a.fill(0);S.g=1;}const st=S.a,gen=S.g,off=S.o;
  // 엄폐물이 있는 열쇠 표(coverGrid와 같이 다시 만든다): 빈 칸은 Map을 찾지 않는다
  let H=G._cgH;if(!H||H.m!==m){H={m,a:new Uint8Array(st.length),out:false,sa:new Int32Array((N+1)*(N+1))};for(const k of m.keys()){const ki=k+off;if(ki>=0&&ki<H.a.length)H.a[ki]=1;else H.out=true;}
    const W=N+1,sa=H.sa;for(let r=0;r<N;r++)for(let c=0;c<N;c++)sa[(r+1)*W+c+1]=H.a[r*N+c+off]+sa[r*W+c+1]+sa[(r+1)*W+c]-sa[r*W+c];   // 칸 합 표: 네모 안 엄폐물 칸 수
    Object.defineProperty(G,'_cgH',{value:H,writable:true,configurable:true,enumerable:false});}const ha=H.a,hout=H.out;
  // 빠른 길: 시야선이 밟을 칸 네모(±.2 여백)가 지도 안이고 그 안에 엄폐물 칸이 하나도 없으면 막는 것도 없다
  if(!hout){const c0=Math.floor(Math.min(x1,x2)-.2),c1=Math.floor(Math.max(x1,x2)+.2),r0=Math.floor(Math.min(z1,z2)-.2),r1=Math.floor(Math.max(z1,z2)+.2);
    if(c0>=0&&r0>=0&&c1<N&&r1<N){const W=N+1,sa=H.sa;if(sa[(r1+1)*W+c1+1]-sa[r0*W+c1+1]-sa[(r1+1)*W+c0]+sa[r0*W+c0]===0)return false;}}
  const n=Math.ceil(L/.3);for(let i=0;i<=n;i++){const px=x1+dx*i/n,pz=z1+dz*i/n;
    for(let q=0;q<4;q++){const ox=q&1?.2:-.2,oz=q&2?.2:-.2;const k=Math.floor(pz+oz)*N+Math.floor(px+ox);const ki=k+off;
      if(ki>=0&&ki<st.length){if(st[ki]===gen)continue;st[ki]=gen;if(!ha[ki])continue;}else if(!hout)continue;const a=m.get(k);if(!a)continue;
      for(const o of a){if(!PROP_LOS[o.kind])continue;const R=(o.r??.2)*.85;
        const t=((o.x-x1)*dx+(o.z-z1)*dz)/(L*L);if(t<=0||t>=1)continue;const qx=x1+dx*t,qz=z1+dz*t;if(Math.hypot(qx-o.x,qz-o.z)>R)continue;
        if(Math.hypot(o.x-x1,o.z-z1)<R+.3||Math.hypot(o.x-x2,o.z-z2)<R+.3)continue;
        if(h1+(h2-h1)*t<(o.lh||PROP_LOS_H))return true;}}}   // lh: 소품마다 다른 높이(생울타리·컨테이너·선체, 03c-biome)
  return false;}
function coverObjs(skip){const o=[];for(const u of G.units)if(u!==skip&&UT[u.type].cls==='veh'){const [x,z]=posOf(u);o.push({x,z,r:.22,cov:COVK.veh.v,kind:'veh'});}
  const m=coverGrid();o.near=(px,pz)=>{const out=o.slice();const r0=Math.floor(pz),c0=Math.floor(px);
    for(let r=r0-1;r<=r0+1;r++)for(let c=c0-1;c<=c0+1;c++){const a=m.get(r*N+c);if(a)for(const x of a)out.push(x);}return out;};
  return o;}
/* 점 (px,pz)에서 방향 (ux,uz)로 막아 주는 엄폐 */
function dirCoverAt(px,pz,ux,uz,cls,skip,objs){let best={cov:0,kind:null};const put=(cov,kind)=>{if(cov>best.cov)best={cov,kind};};
  const own=tileAt(px,pz);
  for(const k of [.15,.3,.45]){const qx=px+ux*k,qz=pz+uz*k;const r=Math.floor(qz),c=Math.floor(qx);if(!inb(r,c))break;const x=G.map[r][c];
    if(x.t==='bldg'&&x!==own){const b=bldgBox(r,c);if(qx>=b[0]&&qx<=b[1]&&qz>=b[2]&&qz<=b[3]){put(cls==='veh'?.2:COVK.wall.v,'wall');break;}}
    if(x.t==='rubble'&&x!==own)put(.2,'rubble');}
  if(cls==='inf'){const L=objs||coverObjs(skip);for(const o of L.near?L.near(px,pz):L){const vx=o.x-px,vz=o.z-pz,d=Math.hypot(vx,vz);const R=(o.r??.25)+.35;if(d>R||d<.02)continue;
    if((vx*ux+vz*uz)/d>.45)put(o.cov??(COVK[o.kind]||COVK.prop).v,o.kind||'prop');}}
  return best;}
/* 부대 d가 a의 사격에 대해 받는 엄폐 {cov, kind}. a가 없으면 어느 방향이든 가장 좋은 엄폐(표시용). */
function coverOf(d,a){const td=UT[d.type];if(td.fly)return {cov:0,kind:null};const x=cell(d.r,d.c);
  let best={cov:0,kind:null};const put=c=>{if(c.cov>best.cov)best=c;};
  if(x.t==='bldg')put(typeof onRoof==='function'&&onRoof(d)?{cov:COVK.roof.v,kind:'roof'}:{cov:COVK.bldg.v,kind:'bldg'});
  else{if(TT[x.t].cov)put({cov:TT[x.t].cov,kind:x.t});
    const ind=a&&UT[a.type].ind;const [px,pz]=posOf(d);const objs=coverObjs(d);
    if(td.cls==='inf'&&typeof trenchAt==='function'&&trenchAt(px,pz))put({cov:COVK.trench.v,kind:'trench'});// 참호 안: 사방·곡사 모두 (04d-fort)
    if(!ind){let dirs;if(a){const [ax,az]=posOf(a);const L=Math.hypot(ax-px,az-pz)||1;dirs=[[(ax-px)/L,(az-pz)/L]];}else dirs=DIR8.map(([p,q])=>{const L=Math.hypot(p,q);return [q/L,p/L];});
      const low=a&&eye(a)+elU(a)>=eye(d)+elU(d)+2;   // 내려다보는 사격(높은 건물·언덕)은 엄폐를 반만 쓴다
      for(const [ux,uz] of dirs){const c=dirCoverAt(px,pz,ux,uz,td.cls,d,objs);if(low)c.cov*=.5;put(c);}}
    if(td.cls==='inf'&&d.supp>0&&best.cov>0)best={cov:best.cov+.1,kind:best.kind};}
  if(x.smoke>0)best={cov:best.cov+.15,kind:best.kind||'smoke'};
  return best;}
/* 명중률 {p, cov, kind}: 거리에 따른 정확도 × (1 − 엄폐)
   거리 감쇠는 여기 한 곳(hitAcc)에서만 곱한다. 예전엔 여기(사거리 비율²), 05j-real(사거리 끝 흩어짐), 06y-range(d50)
   세 곳에서 따로 곱해져 먼 거리 명중이 세 번 깎였다(2026-12-27 정리). 엄폐·자세도 이 단계(coverOf)에서 한 번만 든다. */
function hitAcc(a,dd){const ta=UT[a.type];if(ta.ind)return 1;
  const D=typeof RANGE==='object'&&RANGE.d50?RANGE.d50[a.type]:null;   // 이 거리에서 명중 절반(06y-range, 무기별 실제 조준·탄 퍼짐)
  if(D)return 1/(1+Math.pow(dd/D,2));
  if(a.type==='sniper')return 1;const rm=ta.rng[1]||1;return Math.min(1,1.05-.3*Math.pow(dd/rm,2));}   // d50이 없는 화기만 예전 식
function hitP(a,d){const ta=UT[a.type];const dd=udist(a,d);
  const acc=UT[d.type].fly?(a.type==='sniper'||ta.ind?1:Math.min(1,1.05-.3*Math.pow(dd/(ta.rng[1]||1),2))):hitAcc(a,dd);   // 하늘 표적은 airAcc가 따로 깎는다(예전 그대로)
  const c=coverOf(d,a);let cov=c.cov;if(ta.ex&&c.kind==='bldg')cov*=.5;
  let p=Math.max(0,acc*(1-Math.min(.85,cov)));if(UT[d.type].fly&&typeof airAcc==='function')p*=airAcc(a,d,dd);  // 하늘의 표적은 대부분 빗나간다(05f-air)
  return {p,cov,kind:c.kind};}
/* 기본 화력(명중 시) */
function rawDmg(a,d,counter){const ta=UT[a.type],td=UT[d.type];let v=ta.atk[td.cls]||0;if(!v)return 0;
  v*=.4+.6*a.hp/hpMax(a);const ax=cell(a.r,a.c);
  if(a.type==='at'&&td.cls==='veh'&&(ax.t==='bldg'||ax.t==='rubble'))v*=1.25;
  if(td.cls==='veh'&&ta.cls==='inf'&&udist(a,d)<=1.2)v*=1.2;
  if(td.armor&&a.type!=='at'&&a.type!=='eng'&&a.type!=='tank')v*=.65;
  if(eye(a)>=eye(d)+2&&!ta.ind)v*=1.15;
  if(a.supp)v*=.7;v*=1+.1*(a.rank||0);if(counter)v*=.6;
  return v;}
/* 피해 기댓값 (AI 판단, 예전 턴제식 공격, 경계 사격에 쓴다) */
function calcDmg(a,d,counter){const v=rawDmg(a,d,counter);if(!v)return 0;return v*hitP(a,d).p;}
/* 이 지점 근처에 엄폐가 되는 자리가 있으면 그쪽으로 붙는다 (보병 이동 명령의 도착점) */
function coverAt(px,pz,cls,objs){const t=tileAt(px,pz);if(!t)return 0;if(t.t==='bldg')return COVK.bldg.v;let b=TT[t.t].cov||0;
  if(cls==='inf'&&typeof trenchAt==='function'&&trenchAt(px,pz))b=Math.max(b,COVK.trench.v);
  // 여덟 방향 dirCoverAt(...).cov 중 가장 큰 값과 같다. 성능: 가까운 엄폐물 목록을 한 번만 만들고 방향마다 다시 훑지 않는다
  const own=tileAt(px,pz);
  for(const [p,q] of DIR8){const L=Math.hypot(p,q),ux=q/L,uz=p/L;let w=0;
    for(const k of [.15,.3,.45]){const qx=px+ux*k,qz=pz+uz*k;const r=Math.floor(qz),c=Math.floor(qx);if(!inb(r,c))break;const x=G.map[r][c];
      if(x.t==='bldg'&&x!==own){const bb=bldgBox(r,c);if(qx>=bb[0]&&qx<=bb[1]&&qz>=bb[2]&&qz<=bb[3]){const v=cls==='veh'?.2:COVK.wall.v;if(v>w)w=v;break;}}
      if(x.t==='rubble'&&x!==own&&.2>w)w=.2;}
    if(w>b)b=w;}
  if(cls==='inf'){const LL=objs||coverObjs(null);const L0=LL.near?LL.near(px,pz):LL;
    for(const o of L0){const vx=o.x-px,vz=o.z-pz,d=Math.hypot(vx,vz);const R=(o.r??.25)+.35;if(d>R||d<.02)continue;
      const v=o.cov??(COVK[o.kind]||COVK.prop).v;if(!(v>b))continue;
      for(const [p,q] of DIR8){const L=Math.hypot(p,q);if((vx*(q/L)+vz*(p/L))/d>.45){b=v;break;}}}}
  return b;}
function coverSnap(u,x,z){if(UT[u.type].cls!=='inf')return [x,z];const objs=coverObjs(u);const c0=coverAt(x,z,'inf',objs);if(c0>=.3)return [x,z];
  let best=[x,z],bs=c0+.05;
  for(const rad of [.25,.45,.65])for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const px=x+Math.cos(a)*rad,pz=z+Math.sin(a)*rad;if(!walkable(u,px,pz))continue;
    const t=tileAt(px,pz);if(t.t==='bldg')continue;const s=coverAt(px,pz,'inf',objs)-rad*.1;if(s>bs){bs=s;best=[px,pz];}}
  return best;}
