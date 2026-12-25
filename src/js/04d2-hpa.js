/* ===================== HPA: 광역 지도용 계층 길찾기 =====================
   작은 칸(칸 하나 = NAV_R×NAV_R) A*는 지도가 커지면(광역 160~240칸 → 작은 칸 64만~144만 개) 먼 길 한 번에
   수십만 칸을 훑는다. 그래서 두 단계로 찾는다.
     1단계(거시): 칸(1×1) 격자 A*. 칸마다 지날 수 있는 작은 칸 수·평균 비용, 옆 칸과 실제로 이어지는지(경계에
              나란히 빈 작은 칸이 있는지, 보병은 벽·문까지)를 보고 대략의 길을 낸다. 칸 수가 작아 1ms 안팎.
     2단계(세밀): 거시 길 둘레(±HPA.pad칸) 통로 안에서만 원래 작은 칸 A*(04d navPath)를 돌린다.
              통로 안에서 목표에 못 닿으면 통로를 넓혀(±HPA.pad2) 한 번 더, 그래도 안 되면 예전처럼 전체 A*.
   결과는 예전과 같은 모양(작은 칸 중심점 목록, reached)이라 길을 쓰는 쪽(pathPts·대형·우회)은 그대로다.
   작은 지도(≤HPA.minN칸)와 가까운 길(HPA.minD칸 미만)은 예전 A* 그대로(결과가 바뀌지 않는다). */
const HPA={minN:100,minD:12,pad:1,pad2:3,cap:24000,stat:{hpa:0,wide:0,part:0,full:0,short:0,nocoarse:0}};
/* 거시 격자: navGrid 결과(g)마다 하나. 노드 = (칸, 칸 안 덩어리). 칸 하나 안의 빈 작은 칸들이 차 사이 틈·벽 등으로
   갈라져 있으면 덩어리마다 따로 노드가 된다(칸 안에서 이어지지 않는 곳으로 길을 내지 않게). 칸 안 덩어리는 HPA.K개까지,
   더 작은 조각은 거시 길에서 뺀다. 칸 통계·이웃 연결은 처음 물을 때 계산해 둔다(지도가 바뀌면 g가 새로 생긴다) */
HPA.K=4;
function hpaGraph(cls){const g=navGrid(cls);let H=g.hpa;if(H&&H.N===N)return H;const M=N*N,K=HPA.K;
  H=g.hpa={N,W:g.W,C:g.cost,cls,walls:(cls==='inf'||cls==='eng'||cls==='mtn')&&typeof edgePass==='function',
    ok:new Uint8Array(M),nc:new Uint8Array(M),lc:new Int8Array(g.W*g.W),sz:new Uint8Array(M*K),ac:new Float32Array(M*K),ed:new Int8Array(M*K*8).fill(-1)};
  return H;}
/* 칸 t 안을 덩어리로 나눈다(4방향 이음: navPath의 대각선은 모서리 두 칸이 비어야 하므로 4방향과 같은 덩어리가 된다).
   lc[작은 칸] = 덩어리 번호(없으면 −1), sz·ac = 덩어리 크기·평균 비용. 큰 덩어리부터 번호를 준다 */
function hpaStat(H,t){if(H.ok[t])return;H.ok[t]=1;const R=NAV_R,W=H.W,C=H.C,Nn=H.N,r=(t/Nn)|0,c=t-r*Nn,K=HPA.K,lc=H.lc;
  const i0=r*R,j0=c*R,cells=[],lab=new Int8Array(R*R).fill(-1);let nl=0;const sz=[],sm=[];
  for(let a=0;a<R;a++)for(let b=0;b<R;b++){const k0=(i0+a)*W+j0+b;lc[k0]=-1;}
  for(let a0=0;a0<R;a0++)for(let b0=0;b0<R;b0++){if(lab[a0*R+b0]>=0||!C[(i0+a0)*W+j0+b0])continue;const id=nl++;let n=0,s=0;const st=[a0*R+b0];lab[a0*R+b0]=id;
    while(st.length){const q=st.pop(),a=(q/R)|0,b=q-a*R;n++;s+=C[(i0+a)*W+j0+b];
      if(a>0&&lab[q-R]<0&&C[(i0+a-1)*W+j0+b]){lab[q-R]=id;st.push(q-R);}
      if(a<R-1&&lab[q+R]<0&&C[(i0+a+1)*W+j0+b]){lab[q+R]=id;st.push(q+R);}
      if(b>0&&lab[q-1]<0&&C[(i0+a)*W+j0+b-1]){lab[q-1]=id;st.push(q-1);}
      if(b<R-1&&lab[q+1]<0&&C[(i0+a)*W+j0+b+1]){lab[q+1]=id;st.push(q+1);}}
    sz.push(n);sm.push(s);}
  const ord=sz.map((n,i)=>i).sort((a,b)=>sz[b]-sz[a]||a-b),rk=new Int8Array(nl).fill(-1);
  for(let q=0;q<ord.length&&q<K;q++){rk[ord[q]]=q;H.sz[t*K+q]=sz[ord[q]];H.ac[t*K+q]=sm[ord[q]]/sz[ord[q]];}
  H.nc[t]=Math.min(K,nl);
  for(let a=0;a<R;a++)for(let b=0;b<R;b++){const l=lab[a*R+b];if(l>=0)lc[(i0+a)*W+j0+b]=rk[l];}}
const HPA_D=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
/* 노드 v(칸 t·덩어리 ci)에서 d 방향 옆 칸의 어느 덩어리들로 이어지나: 비트 묶음(덩어리 번호 비트).
   가로·세로: 경계를 사이에 둔 작은 칸 쌍(내 쪽이 ci, 둘 다 빔, 보병은 navWallOk: 벽이면 문 자리만).
   대각선: 모서리 작은 칸 넷이 모두 비고(A*가 모서리를 자르지 않음) 보병은 navWallOk */
function hpaEdge(H,v,d){const q=v*8+d;let m=H.ed[q];if(m>=0)return m;m=0;const K=HPA.K,t=(v/K)|0,ci=v-t*K;
  const R=NAV_R,W=H.W,C=H.C,Nn=H.N,r=(t/Nn)|0,c=t-r*Nn,dr=HPA_D[d][0],dc=HPA_D[d][1],nr=r+dr,nc=c+dc,lc=H.lc;
  if(nr>=0&&nc>=0&&nr<Nn&&nc<Nn){hpaStat(H,nr*Nn+nc);
    const pair=(i,j,ni,nj)=>{const k=i*W+j,nk=ni*W+nj;if(lc[k]!==ci||!C[nk]||lc[nk]<0)return;if(H.walls&&!navWallOk(i,j,ni,nj))return;m|=1<<lc[nk];};
    if(dr&&dc){const i=r*R+(dr>0?R-1:0),j=c*R+(dc>0?R-1:0),ni=i+dr,nj=j+dc;if(C[i*W+nj]&&C[ni*W+j])pair(i,j,ni,nj);}
    else if(dr){const i=r*R+(dr>0?R-1:0);for(let j=c*R;j<c*R+R;j++)pair(i,j,i+dr,j);}
    else{const j=c*R+(dc>0?R-1:0);for(let i=r*R;i<r*R+R;i++)pair(i,j,i,j+dc);}}
  H.ed[q]=m;return m;}
/* 거시 A* 작업 배열(지도 크기마다 하나) */
const HPAS={};
// 힙 크기: 한 번 꺼낼 때 8방향×K개까지 넣고 꺼내기는 HPA.cap번까지라 8×K×cap+1을 넘지 않는다(예전 V×8은 광역 240에서 22MB). 다른 크기 배열은 지운다
function hpaScratch(){let S=HPAS[N];if(!S||S.gen>=2e9){for(const k in HPAS)if(+k!==N)delete HPAS[k];const M=N*N,V=M*HPA.K,HN=Math.min(V*8,HPA.cap*8*HPA.K)+8;S=HPAS[N]={D:new Float32Array(V),P:new Int32Array(V),st:new Uint32Array(V),hk:new Int32Array(HN),hf:new Float64Array(HN),mk:new Uint32Array(M),mg:0,gen:0};}
  S.gen++;return S;}
/* 거시 A*: 노드 a → 노드 b. 칸 목록(a 칸부터 b 칸까지, out.hit: b까지 닿았나).
   못 닿으면(벽 너머 건물 등) HPA.cap 노드까지만 훑고 목표에 가장 가까운 노드까지의 길(예전 A*처럼 '갈 수 있는 가장 가까운 곳') */
function hpaCoarse(H,a,b){const S=hpaScratch(),gen=S.gen,D=S.D,P=S.P,st=S.st,g2=gen*2,g3=gen*2+1,hk=S.hk,hf=S.hf,Nn=H.N,K=HPA.K;
  const bt=(b/K)|0,br=(bt/Nn)|0,bc=bt-br*Nn;
  const Hh=v=>{const k=(v/K)|0,i=(k/Nn)|0,j=k-i*Nn,di=i>br?i-br:br-i,dj=j>bc?j-bc:bc-j;return (di>dj?di+.414*dj:dj+.414*di)*NAV_R*1.4;};
  let hn=0;const push=(k,f)=>{let i=hn++;while(i>0){const p=(i-1)>>1;if(hf[p]<=f)break;hk[i]=hk[p];hf[i]=hf[p];i=p;}hk[i]=k;hf[i]=f;};
  const pop=()=>{const k=hk[0];hn--;if(hn>0){const lk=hk[hn],lf=hf[hn];let i=0;for(;;){const l=2*i+1,r=l+1;let m=i,mf=lf;if(l<hn&&hf[l]<mf){m=l;mf=hf[l];}if(r<hn&&hf[r]<mf)m=r;if(m===i)break;hk[i]=hk[m];hf[i]=hf[m];i=m;}hk[i]=lk;hf[i]=lf;}return k;};
  D[a]=0;P[a]=-1;st[a]=g2;push(a,Hh(a));let found=false,best=a,bh=Hh(a),n=0;
  while(hn&&n++<HPA.cap){const v=pop();if(st[v]===g3)continue;st[v]=g3;if(v===b){found=true;best=b;break;}const h=Hh(v);if(h<bh){bh=h;best=v;}
    const dv=D[v],av=H.ac[v],t=(v/K)|0;
    for(let d=0;d<8;d++){const m=hpaEdge(H,v,d);if(!m)continue;const nt=t+HPA_D[d][0]*Nn+HPA_D[d][1];
      for(let cj=0;cj<K;cj++){if(!(m&(1<<cj)))continue;const nv=nt*K+cj;if(st[nv]===g3)continue;const f=H.sz[nv];
        // 걸음 비용: 두 덩어리 평균 비용 × 칸 너비(작은 칸 NAV_R개). 빈 곳이 좁은 덩어리(차 사이 틈 등)는 조금 비싸게
        const nd=dv+(av+H.ac[nv])*.5*NAV_R*(d===0||d===2||d===5||d===7?1.414:1)*(f<8?1.6:1);
        if(nd<(st[nv]>=g2?D[nv]:Infinity)){D[nv]=nd;P[nv]=v;st[nv]=g2;push(nv,nd+Hh(nv));}}}}
  const out=[];for(let v=best;v>=0;v=st[v]>=g2?P[v]:-1){out.push((v/K)|0);if(v===a)break;}out.reverse();out.hit=found;return out;}
/* 거시 길 둘레 통로를 표시한다(NAV.mask/NAV.mg) */
function hpaMark(tiles,pad){const S=HPAS[N];S.mg++;const mk=S.mk,mg=S.mg;
  for(const t of tiles){const r=(t/N)|0,c=t-r*N;for(let a=Math.max(0,r-pad);a<=Math.min(N-1,r+pad);a++)for(let b=Math.max(0,c-pad);b<=Math.min(N-1,c+pad);b++)mk[a*N+b]=mg;}
  NAV.mask=mk;NAV.mg=mg;}
{const _np=navPath;navPath=function(u,x,z){
  if(N<=HPA.minN||HPA.off)return _np(u,x,z);
  const cls=navCls(u);if(!cls)return _np(u,x,z);
  const ar=Math.floor(Math.min(N-1,Math.max(0,u.z))),ac=Math.floor(Math.min(N-1,Math.max(0,u.x)));   // 거리 판단용
  const br0=Math.floor(Math.min(N-1,Math.max(0,z))),bc0=Math.floor(Math.min(N-1,Math.max(0,x)));
  const dr=Math.abs(br0-ar),dc=Math.abs(bc0-ac);if(Math.max(dr,dc)<HPA.minD){HPA.stat.short++;return _np(u,x,z);}
  const H=hpaGraph(cls),W=H.W;
  // 목표가 막힌 곳·다른 덩어리면 navPath가 고를 '내 덩어리에서 가장 가까운 칸'을 미리 구해 거시 목표로 쓴다
  let gcell=-1;
  const cl=v=>Math.max(0,Math.min(W-1,v));let s=cl(Math.floor(u.z*NAV_R))*W+cl(Math.floor(u.x*NAV_R));
  if(!H.C[s]){// navPath처럼: 장애물 안에 끼어 있으면 ±4 작은 칸 안에서 가장 가까운 빈 칸에서 출발
    const si=(s/W)|0,sj=s-si*W;let bk=-1,bd=1e9;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const i=si+a,j=sj+b;if(i<0||j<0||i>=W||j>=W||!H.C[i*W+j])continue;const d=a*a+b*b;if(d<bd){bd=d;bk=i*W+j;}}
    if(bk<0)return _np(u,x,z);s=bk;}
  {const gi0=cl(Math.floor(z*NAV_R)),gj0=cl(Math.floor(x*NAV_R)),ng=navNear(cls,W,s,gi0,gj0);gcell=ng>=0?ng:gi0*W+gj0;}
  const nodeOf=k=>{const t=((((k/W)|0)/NAV_R)|0)*N+(((k%W)/NAV_R)|0);hpaStat(H,t);const l=H.lc[k];return l<0?-1:t*HPA.K+l;};
  const at=nodeOf(s),bt=H.C[gcell]?nodeOf(gcell):-1;
  const tiles=at>=0&&bt>=0?hpaCoarse(H,at,bt):null;
  if(tiles&&tiles.hit){
    try{hpaMark(tiles,HPA.pad);let p=_np(u,x,z);if(p&&p.hit){HPA.stat.hpa++;return p;}
      hpaMark(tiles,HPA.pad2);p=_np(u,x,z);if(p&&p.hit){HPA.stat.wide++;return p;}}
    finally{NAV.mask=null;}}
  else if(tiles&&tiles.length>1){// 거시로도 못 닿는 곳: 가장 가까이 갈 수 있는 곳까지 통로 안에서(전체 A*는 지도 전체를 훑어 느리다)
    try{hpaMark(tiles,HPA.pad2);const p=_np(u,x,z);if(p){HPA.stat.part++;return p;}}finally{NAV.mask=null;}}
  if(!tiles)HPA.stat.nocoarse++;HPA.stat.full++;if(HPA.dbg)HPA.dbg(u,x,z,tiles);return _np(u,x,z);};}
