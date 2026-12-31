/* ===================== 환자집결지 점검 (2026-12-20) =====================
   한서 "환자집결지 기능 점검 + 외관 점검". AI 관전으로 본 문제와 고친 것:
   - 자리: 출발 지역 칸 목록의 60% 번째(행 순서)를 골라, 거의 언제나 지도 맨 가장자리(0열·N-1열) 한쪽 끝에 섰다.
     보급소와 30칸 넘게 떨어지기도 했다. → 출발 지역 뒤쪽 가장자리에서 2~4칸(증원이 내리는 출발 지역 두 칸 바로 앞)에서, 전선 가운데쯤(옆 방향 가운데), 큰길·주차장이 아닌
     광장·풀밭을 고르고(나무·가로등·차가 천막 자리에 없게), 건물이 곁에 있어 가려지며, 헬기가 내릴 평평한 빈터(착륙 지대)가 2.5칸 안에 있는 곳.
     보급소(탄약)와는 2.5칸 넘게, 맨 가장자리 칸은 피한다.
   - 기능: 구호소·병원은 둘레의 경상자를 치료하고 쓰러진 중상자를 지혈했는데, 정작 환자집결지(05m medTick이 'base'를 뺌)는
     아무것도 안 했다(AI 2판에서 환자집결지 1.2칸 안 경상자 229번 표본, 치료 0). → 환자집결지 1.5칸 안:
     경상자는 25초 치료 뒤 복귀, 쓰러진 중상자는 의무병이 바로 데려가 접수(후송조를 기다리지 않음).
   - 환자집결지가 적에게 넘어가면(적 지상 부대가 1칸 안, 아군이 3칸 안에 없음) 거기 누운 환자는 포로가 된다(병원과 같은 규칙).
   - 의무후송 헬기가 내릴 자리(G.ccp[n].lz)를 함께 정한다(06zu-airlift가 쓴다).
   화면: 07zzj-ccp.js. 끄기 CCP.off=1(예전 자리·동작, 다음 판부터). */
const CCP={off:0,back:4,R:1.5,heal:25,lzR:2.5,depotGap:2.5};
/* 환자집결지 자리 고르기: 05g ccpOf가 처음 부를 때 쓴다 */
function ccpPick(n){if(CCP.off||!G||!G.map)return null;CCP.ix=ccpIndex();try{return ccpPickIn(n);}finally{CCP.ix=null;}}
/* 칸마다 둘레의 소품·엄폐물만 보게 하는 색인. 자리를 고르는 동안만 쓴다(큰 지도에서 칸마다 전부 훑어 5~9초 멈추던 것) */
function ccpIndex(){const P=new Map(),C=new Map(),big=[],lz=new Map();const add=(M,o)=>{const k=Math.floor(o.z)*4096+Math.floor(o.x);const a=M.get(k);if(a)a.push(o);else M.set(k,[o]);};
  for(const p of G.props||[])add(P,p);for(const o of G.covers||[])if((o.r||.1)>.5)big.push(o);else add(C,o);
  const near=(M,r,c,f)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=M.get((r+i)*4096+c+j);if(a&&a.some(f))return true;}return false;};
  return {lz,prop:(r,c,f)=>near(P,r,c,f),cover:(r,c,f)=>near(C,r,c,f)||big.some(f)};}
const ccpProp=(r,c,f)=>CCP.ix?CCP.ix.prop(r,c,f):(G.props||[]).some(f),ccpCover=(r,c,f)=>CCP.ix?CCP.ix.cover(r,c,f):(G.covers||[]).some(f);
function ccpPickIn(n){
  const bk=(r,c)=>[c,N-1-c,r,N-1-r][n]??0,al=(r,c)=>(n<2?r:c)/Math.max(1,N-1);
  const okT=x=>x&&(x.t==='plaza'||x.t==='park'||x.t==='road')&&!(x.t==='park'&&(x.wild||x.orch)&&!x.mead);
  const dp=G.depot&&G.depot[n];let best=null,bs=1e9;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const b=bk(r,c);if(b>CCP.back)continue;if((r<=1||r>=N-2)&&(c<=1||c>=N-2))continue;const x=G.map[r][c];if(!okT(x))continue;
    let open=0,bl=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){if(!inb(r+i,c+j))continue;const t=G.map[r+i][c+j].t;if(t==='bldg')bl++;else if(t!=='water')open++;}
    if(open<5)continue;
    if(typeof elAt==='function'){const e0=elAt(c+.5,r+.5);let bad=0;for(const [a,q] of [[.5,0],[-.5,0],[0,.5],[0,-.5]])if(Math.abs(elAt(c+.5+a,r+.5+q)-e0)>.3)bad=1;if(bad)continue;}
    {const cx=c+.5,cz=r+.5;if(ccpProp(r,c,p=>(p.k==='tree'||p.k==='lamp'||p.k==='light'||p.k==='pole'||p.k==='car'||p.k==='hedge')&&Math.abs(p.x-cx)<.55&&Math.abs(p.z-cz)<.55))continue;   // 천막 위에 나무·가로등이 서지 않게
      if(ccpCover(r,c,o=>Math.hypot(o.x-cx,o.z-cz)<.35+(o.r||.1)))continue;}
    const sc=lz=>{let s=Math.abs(al(r,c)-.5)*N*.22+(x.t==='road'?1.4:0)+(x.lot?1.2:0)+(x.t==='park'&&!x.mead?.9:0)+(b<2?2.5:0)+Math.abs(b-2.5)*.3-Math.min(bl,3)*.35+(lz?0:3.5);
    if(dp&&Math.hypot(dp.x-c-.5,dp.z-r-.5)<CCP.depotGap)s+=4;
    return s+((r*31+c*17)%7)*.01;};
    if(sc(1)>bs+1e-6)continue;                                   // 착륙 지대가 있다고 쳐도 지금 1등보다 나쁘면 찾아볼 것도 없다
    const lz=ccpLzNear(r,c,n),s=sc(lz);                                    // 같은 점수면 늘 같은 자리
    if(s<bs){bs=s;best={r,c,lz};}}
  if(!best)return null;return {x:best.c+.5,z:best.r+.5,lz:best.lz};}
/* (r,c) 둘레 2.5칸 안의 헬기 착륙 지대(건물·나무·물 없는 평지, 환자집결지 칸 바로는 피함) */
function ccpLzNear(r0,c0,n){let best=null,bs=1e9;const R=Math.ceil(CCP.lzR);
  for(let r=r0-R;r<=r0+R;r++)for(let c=c0-R;c<=c0+R;c++){if(!inb(r,c))continue;const d=Math.hypot(r-r0,c-c0);if(d>CCP.lzR||d<1)continue;if(!ccpLzTile(r,c))continue;
    const s=Math.abs(d-1.6)+(n!=null&&inZone(n,r,c)?2:0);   // 출발 지역(증원이 내리는 띠)은 피한다
      if(s<bs){bs=s;best=[c+.5,r+.5];}}
  return best;}
function ccpLzTile(r,c){const m=CCP.ix&&CCP.ix.lz;if(!m)return ccpLzTile0(r,c);const k=r*4096+c;let v=m.get(k);if(v===undefined)m.set(k,v=ccpLzTile0(r,c));return v;}
function ccpLzTile0(r,c){const x=G.map[r][c];if(!x||!(x.t==='road'||x.t==='plaza'||x.t==='park')||(x.t==='park'&&(x.wild||x.orch)&&!x.mead))return false;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(!inb(r+i,c+j)||G.map[r+i][c+j].t==='bldg'||G.map[r+i][c+j].t==='water')return false;
  const cx=c+.5,cz=r+.5;if(ccpProp(r,c,p=>(p.k==='lamp'||p.k==='light'||p.k==='pole'||p.k==='tree')&&Math.hypot(p.x-cx,p.z-cz)<.6))return false;
  if(ccpCover(r,c,o=>Math.hypot(o.x-cx,o.z-cz)<.45+(o.r||.1)))return false;
  if(typeof elAt==='function'){const e0=elAt(cx,cz);for(const [a,b] of [[.5,0],[-.5,0],[0,.5],[0,-.5]])if(Math.abs(elAt(cx+a,cz+b)-e0)>.35)return false;}
  return true;}
/* 헬기 착륙 지대(없으면 다시 찾아본다) */
function ccpLzOf(n){if(CCP.off)return null;const c=ccpBase(n);if(c.lz===undefined)c.lz=ccpLzNear(Math.floor(c.z),Math.floor(c.x),n);return c.lz;}
/* 환자집결지에 누워 치료받는 환자 수(헬기·후송조·구급차가 내려놓은 것 모두) */
function ccpPatients(n){const c=ccpBase(n);let k=0;for(const e of G.med||[])if(e.nat===n&&Math.hypot(e.x-c.x,e.z-c.z)<1.2)k++;return k;}
/* 매 틱: 둘레 경상자 치료, 쓰러진 중상자 접수, 넘어가면 포로 */
function ccpTick(dt){if(CCP.off||!G.order)return;const t=G.time||0;
  for(const n of G.order){if(!G.nats[n]||!G.nats[n].alive)continue;const c=ccpBase(n);
    for(const u of G.units){if(u.nat!==n||UT[u.type].cls!=='inf'||!u.ws||Math.abs(u.x-c.x)>4||Math.abs(u.z-c.z)>4)continue;const M=menOf(u);let ch=false;
      for(const m of M){const w=u.ws[m.i];if(!w||w.y)continue;if(Math.hypot(m.x-c.x,m.z-c.z)>CCP.R)continue;
        if(w.s==='lw'){w.cc=(w.cc||0)+dt;if(w.cc>=CCP.heal){w.s='ok';delete w.slow;delete w.cc;delete w.hl;medStats(n).rtd++;manFlags(u,m);ch=true;}}
        else if(w.s==='hw'){w.s='evac';w.a=1;const S=casStats(n);S.evac++;wiaDn(S);medQueue(n,{k:'base',x:c.x,z:c.z},u.id,m.i);manFlags(u,m);ch=true;if(typeof tacN==='function')tacN('ccpTake');}}
      if(ch)casSync(u,null);}
    // 넘어감: 적 지상 부대가 바로 곁, 아군은 3칸 안에 없음
    if((G._ccpT=G._ccpT||{})[n]>t)continue;G._ccpT[n]=t+1;
    const foe=G.units.find(e=>e.nat!==n&&hostile(e.nat,n)&&!UT[e.type].fly&&e.hp>0&&Math.hypot(e.x-c.x,e.z-c.z)<1);if(!foe)continue;
    if(G.units.some(u=>u.nat===n&&!UT[u.type].fly&&u.hp>0&&Math.hypot(u.x-c.x,u.z-c.z)<3))continue;
    let k=0;G.med=(G.med||[]).filter(e=>{if(e.nat===n&&Math.hypot(e.x-c.x,e.z-c.z)<1.2){k++;return false;}return true;});
    if(k){medStats(n).pow+=k;if(typeof powTaken==='function')powTaken(foe.nat,n,k,c.x,c.z);if(!isAI(n)||!G.fog||n===G.viewer||foe.nat===G.viewer)L(`${natName(foe.nat)} ${natName(n)} 환자집결지를 덮쳐 환자 ${k}명을 포로로 잡음`);}}}
regHook('rtTick',41,'tick:05m3-ccp',function(dt){if(!G||!G.units||G.over)return;try{ccpTick(dt);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
/* 환자집결지·헬기 착륙 지대 위에는 진지·구호소·탄약 집적소를 짓지 않는다(AI가 개인호·구호소를 천막 위에 겹쳐 지었다) */
{const _cp=fortCanPlace;fortCanPlace=function(n,k,x,z){const why=_cp.apply(this,arguments);if(why||CCP.off||!G||!G.ccp||!G.ccp[n])return why;const c=G.ccp[n];
  if(Math.hypot(c.x-x,c.z-z)<1.05)return '환자집결지 자리입니다';if(c.lz&&Math.hypot(c.lz[0]-x,c.lz[1]-z)<.75)return '환자집결지 헬기 착륙 지대입니다';return why;};}
/* 증원 차량은 환자집결지 칸에 내리지 않는다(다른 자리가 있으면) */
{const _ds=deploySpots;deploySpots=function(n,type){const out=_ds.apply(this,arguments);if(CCP.off||!G||!G.ccp||!G.ccp[n]||!UT[type]||UT[type].cls!=='veh'||UT[type].fly)return out;
  const c=G.ccp[n],k=key(Math.floor(c.z),Math.floor(c.x));const f=out.filter(p=>p!==k);return f.length?f:out;};}
