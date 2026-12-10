/* ===================== 구역: 전방·완충·후방 (내부 값, 화면에는 안 그림) =====================
   2026-12 마스터 명세 M0-1. 화면에는 전선(FEBA) 띠만 그리고(07zf·08n2), 보급·후송 동선을 나눌 때 쓸
   3계층 구역은 여기서 내부 값으로만 쥔다. 세력마다 "그 세력이 아는 영역"(05p-front frOf(n): 보이는 적 + 20초 기억 G.mem)
   기준이라 안개 너머 실제 적 위치는 새지 않는다.
   - 4×4칸 묶음(ZONE.B)마다 2초에 한 번: 그 세력이 아는 전선 칸(frFront)까지 칸 거리로 나눈다.
     front  : 전선에서 7칸 안, 또는 적 땅·교전 지역이 묶음의 절반 이상(접적선 ±6~8칸)
     buffer : 전선 뒤 7~15칸(위협이 없는 완충 지대 — 탄약 보급점(LRP)·환자집결지(CCP) 후보)
     rear   : 전선에서 15칸 넘게 뒤. 아는 전선이 아예 없으면(접촉 전) 적 땅만 front, 나머지(제 땅·빈 땅)는 후방
   - 값은 G.zone(비열거, 저장되지 않음): G.zone[n] = {B, W, z:Uint8Array(0 front·1 buffer·2 rear), t}.
   다른 모듈이 쓰는 것: zoneAt(n,x,z) → 'front'|'buffer'|'rear', zoneOf(n) 원자료. */
const ZONE={B:4,front:7,rear:15,dt:2,names:['front','buffer','rear']};
function zoneStore(){if(!Object.prototype.hasOwnProperty.call(G,'zone'))Object.defineProperty(G,'zone',{value:{},writable:true,enumerable:false,configurable:true});return G.zone;}
function zoneCalc(n){const F=typeof frOf==='function'?frOf(n):null;if(!F)return null;const M=N*N;const d=new Uint8Array(M).fill(255);const q=new Int32Array(M);let h=0,e=0;
  for(const [x,z] of frFront(n)){const i=Math.floor(z)*N+Math.floor(x);if(d[i]){d[i]=0;q[e++]=i;}}
  while(h<e){const i=q[h++];const r=(i/N)|0,c=i%N;const nd=d[i]+1;if(nd>=255)continue;
    for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const R=r+dr,C=c+dc;if(R<0||C<0||R>=N||C>=N)continue;const j=R*N+C;if(d[j]<=nd)continue;d[j]=nd;q[e++]=j;}}
  const B=ZONE.B,W=Math.ceil(N/B);const z=new Uint8Array(W*W);
  for(let br=0;br<W;br++)for(let bc=0;bc<W;bc++){let best=2,foe=0,cnt=0,near=255;
    for(let r=br*B;r<Math.min(N,br*B+B);r++)for(let c=bc*B;c<Math.min(N,bc*B+B);c++){const i=r*N+c;cnt++;if(d[i]<near)near=d[i];if(F.con[i]){foe++;continue;}const o=F.own[i];
      if(o>=0&&o!==n&&(typeof frFoe!=='function'||frFoe(o,n)))foe++;}
    // 적 땅·교전 지역이 절반 이상이거나 아는 전선 7칸 안이면 전방. 주인 없는 땅은 전선까지 거리로만 나눈다(M1-4: 예전엔 '우리 땅이 절반 못 되면 전방'이라
    // 판 초반 빈 땅이 모두 전방이 되어 지원 차량이 출발 지역에 갇혔다)
    if(foe*2>=cnt||near<=ZONE.front)best=0;else if(near<ZONE.rear)best=1;
    z[br*W+bc]=best;}
  const S=zoneStore();return S[n]={B,W,z,t:G.time||0};}
function zoneOf(n){if(!G||!G.map)return null;const S=zoneStore();const Z=S[n];if(Z&&Z.W===Math.ceil(N/ZONE.B))return Z;return zoneCalc(n);}
function zoneAt(n,x,z){const Z=zoneOf(n);if(!Z)return 'rear';const r=Math.floor(z/Z.B),c=Math.floor(x/Z.B);if(r<0||c<0||r>=Z.W||c>=Z.W)return 'rear';return ZONE.names[Z.z[r*Z.W+c]];}
regHook('rtTick',58,'tick:05p2-zone',function(dt){if(!G||G.over||!G.units||typeof frOf!=='function')return;const t=G.time||0;const S=zoneStore();
  try{for(const n of G.order||[]){if(!G.nats[n]||G.nats[n].alive===false)continue;const Z=S[n];if(!Z||t-Z.t>=ZONE.dt||t<Z.t)zoneCalc(n);}}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
