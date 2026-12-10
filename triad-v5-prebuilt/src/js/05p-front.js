/* ===================== 영역과 전선 =====================
   "영역과 전선 느낌을 녹이기" — 예전에는 땅 주인이 거점 칸에만 있었다. 부대가 어디까지 밀고 들어갔는지,
   어디가 맞붙은 곳인지는 부대 점을 눈으로 이어 봐야 알았다. 실제 상황도는 아군 최전방선(FLOT)·접촉선을 긋고
   아군·적 지역을 색으로 나눈다. 여기서 칸마다 누구 땅인지를 계산한다(보기·AI·16분 판정이 함께 쓴다).
   - 영향력: 지상 전투 부대(보병 3.5칸, 차량 4.5칸까지 거리에 따라 옅어짐, 체력 비례) + 차지한 거점(3칸).
     항공·드론은 땅을 쥐지 못한다. 보급·구급 같은 지원 차량은 아주 조금만.
   - 주인: 한 세력의 영향력이 문턱(.35)을 넘고 둘째보다 확실히 세면 그 세력 땅. 둘 다 문턱을 넘고 비슷하면 교전 지역.
     아무도 없는 땅은 마지막 주인이 그대로 쥔다(전선이 깜빡이지 않고 적이 밀고 들어와야 바뀐다). 처음엔 자기 가장자리 쪽 22%만 제 땅(가운데는 빈 땅).
   - 아는 만큼: 세력마다 따로 계산한다. 자기·우군 부대는 다 알고, 적은 지금 보이거나 20초 안에 본 자리(기억)만 친다.
     그래서 내 화면의 전선은 "우리 군이 파악한 전선"이다. 관전 '모두 보기'와 승부 판정은 실제(모든 부대) 전선을 쓴다.
   - 물 칸은 누구 땅도 아니다. 계산은 1초(실제 전선)·1초(사람 세력)·2초(AI 세력)마다, 지도 96칸에서도 가볍다.
   다른 모듈이 쓰는 것: frOf(v) 영역(v=null이면 실제), frOwn(v,x,z) 칸 주인(-1 없음, -2 교전), frShare(v) 영역 비율,
   frFront(v) 전선 칸 목록, frDist(v,n) 세력 n 땅까지 칸 거리 지도, frView() 지금 화면이 보여 줄 영역. */
const FRONT={th:.35,beat:.6,inf:3.5,veh:4.5,obj:2,objR:3,logi:.2,mem:20,memK:.7,dtT:1,dtH:1,dtA:2,zone:.22};
/* 처음 영역: 자기 배치 쪽 가장자리에서 지도 22% 안(서·동·북·남) */
const frEdge=(n,r,c)=>[c,N-1-c,r,N-1-r][n]??1e9;
const frOn=()=>!!(G&&G.map&&G.units&&G.nats);
/* 값은 G 안에 숨겨 둔다(저장·복제할 때 큰 배열이 딸려 가지 않게) */
function frStore(){if(!G._fr)Object.defineProperty(G,'_fr',{value:{v:{},n:N},writable:true,enumerable:false,configurable:true});
  if(G._fr.n!==N)G._fr={v:{},n:N};return G._fr;}
function frNew(){const M=N*N;return {own:new Int8Array(M).fill(-1),con:new Uint8Array(M),top:new Float32Array(M),t:-99,ver:0,share:{},ok:false};}
/* 부대 하나가 땅을 쥐는 힘과 거리 */
function frW(u){const t=UT[u.type];if(!t||t.fly||u.dead||u.hp<=0)return null;  const hp=Math.max(.25,u.hp/Math.max(1,typeof hpMax==='function'?hpMax(u):u.hp));
  const sup=t.logi||u.type==='amb'||u.type==='rec';
  return {w:(sup?FRONT.logi:t.cls==='veh'?1.3:1)*hp,R:t.cls==='veh'?FRONT.veh:FRONT.inf};}
const frFoe=(a,b)=>typeof hostile==='function'?hostile(a,b):a!==b;
/* 칸 영향력 더하기 */
function frAdd(I,k,n,x,z,w,R){const nn=G.nats.length;const r0=Math.max(0,Math.floor(z-R)),r1=Math.min(N-1,Math.floor(z+R)),c0=Math.max(0,Math.floor(x-R)),c1=Math.min(N-1,Math.floor(x+R));
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const d=Math.hypot(c+.5-x,r+.5-z);if(d>=R)continue;I[(r*N+c)*nn+n]+=w*(1-d/R);}}
/* 세력 v가 보는 영역을 새로 계산한다 (v=null: 실제) */
function frCalc(v){const S=frStore();const kk=v==null?'T':v;const F=S.v[kk]||(S.v[kk]=frNew());const nn=G.nats.length;const M=N*N;const t=G.time||0;
  const I=new Float32Array(M*nn);
  for(const u of G.units){if(u.nat==null||u.nat<0||!G.nats[u.nat])continue;const w=frW(u);if(!w)continue;
    if(v!=null&&u.nat!==v&&frFoe(u.nat,v)&&G.fog&&!seen(u,v))continue;
    const [x,z]=typeof posOf==='function'?posOf(u):[u.x,u.z];frAdd(I,0,u.nat,x,z,w.w,w.R);}
  // 안 보이는 적: 기억한 자리
  if(v!=null&&G.fog&&typeof memOf==='function'){const Mm=memOf(v);for(const id in Mm){const p=Mm[id];if(t-p.t>FRONT.mem)continue;const e=G.units.find(o=>String(o.id)===id);if(!e||seen(e,v)||!frFoe(e.nat,v))continue;
      const w=frW(e);if(!w)continue;frAdd(I,0,e.nat,p.x,p.z,w.w*FRONT.memK*(1-(t-p.t)/FRONT.mem),w.R);}}
  for(const o of G.objs||[]){const ow=G.map[o.r][o.c].owner;if(ow==null||ow<0||!G.nats[ow])continue;frAdd(I,0,ow,o.c+.5,o.r+.5,FRONT.obj,FRONT.objR);}
  const first=!F.ok;const sh=new Array(nn).fill(0);let land=0,con=0;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const i=r*N+c;const x=G.map[r][c];
    if(x.t==='water'&&!x.br){F.own[i]=-1;F.con[i]=0;F.top[i]=0;continue;}land++;
    if(first){F.own[i]=-1;let bd=N*FRONT.zone,bn2=-1,tie=false;for(const n of G.order||[]){if(!G.nats[n]||G.nats[n].alive===false)continue;const d=frEdge(n,r,c);if(d<bd-.5){bd=d;bn2=n;tie=false;}else if(Math.abs(d-bd)<=.5)tie=true;}if(bn2>=0&&!tie)F.own[i]=bn2;}
    let m=-1,a=0,b=0,bn=-1;for(let n=0;n<nn;n++){const q=I[i*nn+n];if(q>a){b=a;bn=m;a=q;m=n;}else if(q>b){b=q;bn=n;}}
    F.top[i]=a;F.con[i]=0;
    if(a>=FRONT.th){if(b>=FRONT.th&&b>a*FRONT.beat&&frFoe(m,bn))F.con[i]=1;else if(b<a*FRONT.beat||!frFoe(m,bn))F.own[i]=m;}
    if(F.own[i]>=0&&G.nats[F.own[i]]&&G.nats[F.own[i]].alive===false)F.own[i]=-1;   // 항복·전멸한 세력 땅은 빈다
    if(F.con[i])con++;else if(F.own[i]>=0)sh[F.own[i]]++;}
  F.share={land,con};for(let n=0;n<nn;n++)F.share[n]=land?sh[n]/land:0;
  F.ok=true;F.t=t;F.ver++;S.dist&&delete S.dist[kk];return F;}
/* 1초마다(실시간 틱 뒤): 필요한 영역만 새로 */
function frTick(){if(!frOn())return;const S=frStore();const t=G.time||0;
  const due=(k,dt)=>{const F=S.v[k];return !F||!F.ok||t-F.t>=dt||t<F.t;};
  if(due('T',FRONT.dtT))frCalc(null);
  for(const n of G.order||[]){const N2=G.nats[n];if(!N2||N2.alive===false)continue;
    const ai=typeof aiRun==='function'?aiRun(n):N2.ctrl!=='human';if(due(n,ai?FRONT.dtA:FRONT.dtH))frCalc(n);}}
regHook('rtTick',56,'tick:05p-front',function(dt){if(!G||G.over)return;try{frTick();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
/* ---------- 읽기 ---------- */
function frOf(v){if(!frOn())return null;const S=frStore();const k=v==null?'T':v;const F=S.v[k];if(F&&F.ok)return F;return frCalc(v);}
function frIdx(x,z){const r=Math.floor(z),c=Math.floor(x);return r>=0&&c>=0&&r<N&&c<N?r*N+c:-1;}
function frOwn(v,x,z){const F=frOf(v);const i=frIdx(x,z);if(!F||i<0)return -1;return F.con[i]?-2:F.own[i];}
function frShare(v){const F=frOf(v);return F?F.share:{land:0,con:0};}
/* 전선 칸: 서로 적인 두 세력 땅이 맞닿거나 교전 지역인 칸 */
function frFront(v){const F=frOf(v);if(!F)return [];const out=[];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const i=r*N+c;if(F.con[i]){out.push([c+.5,r+.5,-2]);continue;}const a=F.own[i];if(a<0)continue;
    let edge=false;for(const [dr,dc] of [[0,1],[1,0],[0,-1],[-1,0]]){const R=r+dr,C=c+dc;if(R<0||C<0||R>=N||C>=N)continue;const j=R*N+C;if(F.con[j]){edge=true;break;}const b=F.own[j];if(b>=0&&b!==a&&frFoe(a,b)){edge=true;break;}}
    if(edge)out.push([c+.5,r+.5,a]);}
  return out;}
/* 세력 n 땅(교전 지역 아님)까지 칸 거리(8방향 BFS). v가 보는 영역 기준. 값 255 = 닿지 않음 */
function frDist(v,n){const S=frStore();const k=v==null?'T':v;const F=frOf(v);if(!F)return null;S.dist=S.dist||{};const D0=S.dist[k]||(S.dist[k]={});
  if(D0[n]&&D0[n].ver===F.ver)return D0[n].d;const M=N*N;const d=new Uint8Array(M).fill(255);const q=new Int32Array(M);let h=0,e=0;
  for(let i=0;i<M;i++)if(F.own[i]===n&&!F.con[i]){d[i]=0;q[e++]=i;}
  while(h<e){const i=q[h++];const r=(i/N)|0,c=i%N;const nd=d[i]+1;if(nd>=255)continue;
    for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const R=r+dr,C=c+dc;if(R<0||C<0||R>=N||C>=N)continue;const j=R*N+C;if(d[j]<=nd)continue;d[j]=nd;q[e++]=j;}}
  D0[n]={ver:F.ver,d};return d;}
const frDistAt=(v,n,x,z)=>{const d=frDist(v,n);const i=frIdx(x,z);return d&&i>=0?d[i]:255;};
/* 세력 n 땅 쪽으로 가장 가까운 칸 중심(거리 지도를 따라 내려간다) */
function frHome(v,n,x,z,maxStep){const d=frDist(v,n);let i=frIdx(x,z);if(!d||i<0||d[i]===255)return null;let s=0;
  while(d[i]>0&&s++<(maxStep||60)){const r=(i/N)|0,c=i%N;let b=i;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const R=r+dr,C=c+dc;if(R<0||C<0||R>=N||C>=N)continue;const j=R*N+C;if(d[j]<d[b])b=j;}if(b===i)break;i=b;}
  return [i%N+.5,((i/N)|0)+.5];}
/* 지금 화면이 보여 줄 영역: 관전 '모두 보기'·안개 끔이면 실제, 아니면 보는 세력이 아는 영역 */
function frViewer(){if(!G)return null;const sp=typeof specOn==='function'&&specOn();if(!G.fog||sp&&(typeof UI==='undefined'||UI.specVis==='all'||UI.specVis==null))return null;return G.viewer;}
function frView(){return frOn()?frOf(frViewer()):null;}
