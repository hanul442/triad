/* ===================== 헬기장이 거점 시설·건물과 겹치지 않게 (06zv-padfit) =====================
   한서 2026-12-19: "거점 건물에 겹쳐서 헬기장이 만들어지네".
   원인: 기지 시설 터 검사(06ze siteFoot)와 헬기 패드 자리(06zg farpSlots·06zu 다섯 패드)는 '건물 칸·물'만 피했다.
   빈터 거점의 시설 단지(07l2 모형: 3×3 광장 o.fp 위에 짓는 병원·창고·탑…)는 칸 종류가 광장(plaza)이라 그냥 지나쳤고,
   패드는 빈자리가 모자라면 아무 빈 칸에나 놓였으며(회전날개 둘레 검사 없이), 둘레 검사도 8방향뿐이라 대각선 건물 모서리를 놓쳤다.
   고침:
   1) 모든 기지 시설 터는 거점 모형 터(o.fp)와 그 테두리(PADFIT.lm)에 들이지 않는다.
   2) 헬기장 터는 둘레에 패드 넷(공격헬기 2·의무후송·보급)이 깨끗하게 들어갈 때만 고른다.
   3) 패드 자리는 회전날개 원(PADFIT.rot) 전체가 빈 땅·평지·거점 터 밖·다른 시설 밖·담장 밖일 때만. 모자라면 더 멀리(4.5칸까지) 찾는다.
   4) 거점 헬기장(병원·헬기장 거점)의 둘레 패드 둘도 그 거점·다른 거점의 시설 단지 위에 놓지 않는다.
   PADFIT.off=1 이면 예전대로. 측정: node tools/padlap.mjs */
const PADFIT={off:0,rot:.62,lm:.12,sep:1.55,sep2:1.3,objR:1.5,el0:.5,el1:.6,R:[1.6,1.9,2.3,2.8,3.3,3.9,4.5],top:48,tries:160};
/* (x,z)가 어느 거점 모형 터(+테두리 m) 안이면 그 거점 */
function lmkFpAt(x,z,m){m=m??PADFIT.lm;for(const o of G.objs||[]){const p=o.fp||{r0:o.r,r1:o.r,c0:o.c,c1:o.c};if(x>p.c0-m&&x<p.c1+1+m&&z>p.r0-m&&z<p.r1+1+m)return o;}return null;}
/* 사각 터(가운데 x,z, 반변 h)가 거점 모형 터와 겹치나 */
function lmkFpBox(x,z,h,m){m=m??PADFIT.lm;for(const o of G.objs||[]){const p=o.fp||{r0:o.r,r1:o.r,c0:o.c,c1:o.c};if(x+h>p.c0-m&&x-h<p.c1+1+m&&z+h>p.r0-m&&z-h<p.r1+1+m)return o;}return null;}
/* 원 표본: 가운데 + 반지름 rr 16방향 + 반지름 rr/2 8방향 */
const padRing=(()=>{const o=[[0,0]];for(let i=0;i<16;i++){const a=i/16*6.2832;o.push([Math.cos(a),Math.sin(a)]);}for(let i=0;i<8;i++){const a=(i+.5)/8*6.2832;o.push([Math.cos(a)*.5,Math.sin(a)*.5]);}return o;})();
/* 패드 한 자리 검사(f = 헬기장, 같은 시설 터는 피하지 않음) */
/* 원(x,z,rr)이 사각(x0..x1, z0..z1)에 닿나 */
const padRectHit=(x,z,rr,x0,x1,z0,z1)=>{const dx=Math.max(x0-x,0,x-x1),dz=Math.max(z0-z,0,z-z1);return dx*dx+dz*dz<rr*rr;};
/* 회전날개 원이 건물·물·잔해 칸이나 거점 모형 터(+m)에 닿나(칸 사각과 원을 정확히 잰다) */
function padCellsBad(x,z,rr,m){if(x-rr<0||z-rr<0||x+rr>N||z+rr>N)return true;
  for(let r=Math.floor(z-rr);r<=Math.floor(z+rr);r++)for(let c=Math.floor(x-rr);c<=Math.floor(x+rr);c++){if(!inb(r,c))return true;const t=G.map[r][c].t;if((t==='bldg'||t==='water'||t==='rubble')&&padRectHit(x,z,rr,c,c+1,r,r+1))return true;}
  for(const o of G.objs||[]){const p=o.fp||{r0:o.r,r1:o.r,c0:o.c,c1:o.c};if(padRectHit(x,z,rr,p.c0-m,p.c1+1+m,p.r0-m,p.r1+1+m))return true;}
  return false;}
function padSpotOk(f,x,z,e0,strict){const rr=PADFIT.rot;
  if(padCellsBad(x,z,rr,.04))return false;
  if(strict&&typeof elAt==='function')for(const [u,v] of padRing){if(Math.abs(elAt(x+u*rr,z+v*rr)-e0)>(u||v?PADFIT.el1:PADFIT.el0))return false;}
  if((G.objs||[]).some(o=>Math.hypot(o.c+.5-x,o.r+.5-z)<PADFIT.objR))return false;   // 거점 표지물(탑·깃대)
  for(const o of G.forts||[]){if(o===f||(f.id!=null&&o.id===f.id)||!FORT[o.k])continue;
    if(o.base){const hf=typeof siteHalf==='function'?siteHalf(o.k):.5;if(Math.abs(o.x-x)<hf+rr&&Math.abs(o.z-z)<hf+rr)return false;}   // 다른 기지 시설 터
    else if(FORT[o.k].len>=.5&&Math.hypot(o.x-x,o.z-z)<(FORT[o.k].len||.5)*.6+.75)return false;}
  if(strict&&typeof sitePB==='function'){const PB=sitePB();for(let r=Math.floor(z-rr);r<=Math.floor(z+rr);r++)for(let c=Math.floor(x-rr);c<=Math.floor(x+rr);c++){const a=PB.W.get(r*N+c);if(a)for(const q of a)if(Math.hypot(q.x-x,q.z-z)<rr)return false;}}   // 치우지 않는 담장·울타리
  return true;}
/* 헬기장 패드 n개: [헬기장 가운데, 공격헬기 2(축 한 줄 먼저), 의무후송, 보급(축 옆 먼저)] */
function padFill(f,n){const b=-(f.ry||0),e0=typeof elAt==='function'?elAt(f.x,f.z):0;const P=[[f.x,f.z]];
  const A1=[0,Math.PI,Math.PI/6,-Math.PI/6,Math.PI+Math.PI/6,Math.PI-Math.PI/6,Math.PI/3,-Math.PI/3,Math.PI+Math.PI/3,Math.PI-Math.PI/3,Math.PI/2,-Math.PI/2];
  const A2=[Math.PI/2,-Math.PI/2,Math.PI/3,-Math.PI/3,2*Math.PI/3,-2*Math.PI/3,0,Math.PI,Math.PI/6,-Math.PI/6,5*Math.PI/6,-5*Math.PI/6];
  const ring=A=>{const C=[];for(const R of PADFIT.R){for(const a of A)C.push([f.x+Math.cos(b+a)*R,f.z+Math.sin(b+a)*R]);for(let j=0;j<24;j++){const a=(j+.5)/24*6.2832;C.push([f.x+Math.cos(b+a)*R,f.z+Math.sin(b+a)*R]);}}return C;};
  const take=(C,m,sep,strict)=>{for(const q of C){if(P.length>=m)return;if(P.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<sep))continue;if(!padSpotOk(f,q[0],q[1],e0,strict))continue;P.push(q);}};
  const C1=ring(A1),C2=n>3?ring(A2):null;
  take(C1,Math.min(3,n),PADFIT.sep,1);if(n>3)take(C2,n,PADFIT.sep,1);
  if(P.length<n){take(C1,Math.min(3,n),PADFIT.sep2,1);if(n>3)take(C2,n,PADFIT.sep2,1);}
  const clean=P.length;
  if(P.length<n){take(C1,Math.min(3,n),PADFIT.sep2,0);if(n>3)take(C2,n,PADFIT.sep2,0);}   // 비탈이라도 시설·건물 밖
  while(P.length<n){const i=P.length;const a=b+(i===1?0:i===2?Math.PI:i===3?Math.PI/2:-Math.PI/2);P.push([f.x+Math.cos(a)*1.6,f.z+Math.sin(a)*1.6]);}
  return {P,clean};}
const padN=()=>(typeof AL==='object'&&!AL.off)?5:3;
{const _fs=farpSlots;farpSlots=function(f){if(PADFIT.off||!f||f.id<0||f.ohp!=null)return _fs.apply(this,arguments);   // 거점 헬기장(임시)은 06zt가 따로
  const n=padN(),k=f.x+','+f.z+','+(f.ry||0)+','+n;if(f._pf&&f._pf.k===k)return f._pf.p;
  const R=padFill(f,n);f._pf={k,p:R.P,clean:R.clean};f._slots={k:f.x+','+f.z+','+(f.ry||0),p:R.P.slice(0,3)};return R.P;};}
/* 기지 시설 터: 거점 모형 터 밖. 헬기장은 패드가 다 깨끗하게 들어갈 자리만 */
{const _sf=siteFoot;siteFoot=function(k,x,z,flatMul,self){const d=_sf.apply(this,arguments);if(d<0||PADFIT.off)return d;
  const h=siteHalf(k);if(lmkFpBox(x,z,h))return -1;
  if(k==='farp'&&!PADFIT._skip&&!padFeas(x,z,self))return -1;
  return d;};}
/* 헬기장 터 (x,z)에 패드가 다 깨끗하게 들어가나(땅 위 시설은 90° 단위로 돌려 놓으니 두 방향만 본다) */
function padFeas(x,z,self){const n=padN();for(const ry of [0,Math.PI/2]){if(padFill({x,z,ry,id:self?self.id:-7},n).clean>=n)return true;}return false;}
/* 헬기장 자리 고르기: 패드 검사는 비싸서(후보마다 수백 점) 싼 점수 순으로 앞에서부터만 본다(원래 sitePick과 같은 순서·같은 마무리) */
{const _sp=sitePick;sitePick=function(n,k,C,used,flatMul,extra,top){if(k!=='farp'||PADFIT.off)return _sp.apply(this,arguments);
  const L=[];PADFIT._skip=1;try{for(const [x,z,d] of C){const dh=siteFoot(k,x,z,flatMul);if(dh<0)continue;L.push({x,z,s:siteRough(n,k,x,z,used,dh)+(extra?extra(x,z,d):0)});}}finally{PADFIT._skip=0;}
  if(!L.length)return null;L.sort((a,b)=>a.s-b.s);
  const H=[];let tries=0;for(const p of L){if(H.length>=PADFIT.top||tries>=PADFIT.tries)break;tries++;if(padFeas(p.x,p.z))H.push(p);}
  if(!H.length)return null;
  for(const p of H){const B=siteThreats(n,p.x,p.z);const m=siteMask(n,p.x,p.z,B);p.mask=m;p.s+=(1-m)*(SITE.maskW[k]??6);if(B[0]&&B[0][2]<3)p.s+=8;p.s+=baseRnd()*.3;}
  H.sort((a,b)=>a.s-b.s);
  if(top){const T=H.slice(0,top);return T[Math.floor(baseRnd()*T.length)];}
  return H[0];};}
/* 거점 헬기장(병원·헬기장 거점) 둘레 패드 둘: 시설 단지·건물·다른 시설 위가 아니게 */
if(typeof ohpGeo==='function'){const _og=ohpGeo;ohpGeo=function(i){const g=_og.apply(this,arguments);if(PADFIT.off||!g||g._pf)return g;g._pf=1;
  const o=G.objs[i];const own=o&&(o.fp||{r0:o.r,r1:o.r,c0:o.c,c1:o.c});const e0=typeof elAt==='function'?elAt(g.x,g.z):0;
  const outOwn=(x,z)=>!padRectHit(x,z,PADFIT.rot,own.c0-.04,own.c1+1.04,own.r0-.04,own.r1+1.04);
  const ok=(x,z,P)=>!P.some(p=>Math.hypot(p[0]-x,p[1]-z)<PADFIT.sep2)&&outOwn(x,z)&&padOkO(x,z,e0);
  const bad=q=>!(g.roof?true:outOwn(q[0],q[1])&&padOkO(q[0],q[1],e0));
  if(g.roof||!g.slots.slice(1).some(bad))return g;
  const P=[g.slots[0]];for(const R of [1.35,1.7,2.1,2.6,3.1,3.6])for(let j=0;j<24;j++){if(P.length>=3)break;const t=j/24*6.2832+g.ry;const x=g.x+Math.cos(t)*R,z=g.z+Math.sin(t)*R;if(ok(x,z,P))P.push([x,z]);}
  for(const q of g.slots.slice(1)){if(P.length>=3)break;if(!P.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<PADFIT.sep2))P.push(q);}
  g.slots=P;return g;};}
function padOkO(x,z,e0){const rr=PADFIT.rot;if(padCellsBad(x,z,rr,.04))return false;
  if(typeof elAt==='function')for(const [u,v] of padRing)if(Math.abs(elAt(x+u*rr,z+v*rr)-e0)>PADFIT.el1)return false;
  for(const o of G.forts||[])if(o.base&&FORT[o.k]){const hf=siteHalf(o.k);if(Math.abs(o.x-x)<hf+rr&&Math.abs(o.z-z)<hf+rr)return false;}
  return true;}
