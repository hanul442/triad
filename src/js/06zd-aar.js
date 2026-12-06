/* ===================== 사후 평가(AAR) 자료 모으기 (계획 v2 묶음 I, Phase C) =====================
   전투 기록(05j-chron) 옆에 G.chron.aar로 쌓고, chronRecord()가 보관할 때 요약(rec.aar)을 붙인다. 화면은 08y6-loop-ui.js.
   - 교전 거리: 쏜 쪽 보병·차량 갈래별로 <25m · 25~60m · 60~125m · 125~250m · 250m+ (1칸≈12.5m)
   - 아군 오사: 같은 세력이 준 피해(같은 쏜 부대-맞은 부대는 10초에 한 번만 센다)
   - 전차 호위율: 후방이 아닌 곳에 있는 전차 곁 2.5칸(약 30m) 안에 우리 보병이 있던 비율(3초마다 잰다)
   - 비전투 차량(보급·구급·구난) 생존: 한 번이라도 나온 차 중 끝까지 살아남은 비율
   - 예비대 투입: AI 4계층 지휘(06i7-ech)에서 예비 중대가 다른 역할로 바뀐 때
   - 보고 vs 실제: 보는 세력(G.viewer)이 안개 속에서 알고 있던 적 자리(보임·추적 예상·소리)를 6초마다 실제 자리와 함께 적는다.
     인지율 = 알고 있던 적 지상 부대 비율, 추정 오차 = 안 보이는데 알고 있던 적의 예상 자리와 실제 자리 거리 평균(m). */
const AAR={dt:3,intelEvery:2,bins:[2,4.8,10,20],m:12.5,esc:2.5,ffCd:10,logi:{sup:1,amb:1,rec:1}};
function aarOf(){const C=G&&G.chron;if(!C)return null;if(!C.aar)C.aar={d:{},ff:{},esc:{},logi:{},res:{},rr:{},know:[0,0],err:[0,0],nx:0,fi:0};return C.aar;}
const aarOn=()=>typeof chronOn==='function'&&chronOn();
function aarBin(d){const B=AAR.bins;for(let i=0;i<B.length;i++)if(d<B[i])return i;return B.length;}
/* 사격 한 발(rtShoot 한 번)마다 */
regHook('rtShoot',9800,'aar',function(a,d){if(!a||!d||!aarOn()||!hostile(a.nat,d.nat))return;const A=aarOf();const cls=UT[a.type].cls==='veh'?'veh':UT[a.type].fly?null:'inf';if(!cls)return;
  const k=a.nat+cls;const D=A.d[k]||(A.d[k]=[0,0,0,0,0]);D[aarBin(Math.hypot(d.x-a.x,d.z-a.z))]++;});
regHook('harm',9800,'aar-ff',function(u,amt,by){if(!by||!u||by===u||by.nat!==u.nat||!(amt>0)||!aarOn())return;const A=aarOf();const t=G.time||0;
  A._ffT=A._ffT||{};const k=by.id+':'+u.id;if(t-(A._ffT[k]??-99)<AAR.ffCd)return;A._ffT[k]=t;A.ff[u.nat]=(A.ff[u.nat]||0)+1;});
/* 3초마다 */
function aarSample(){const A=aarOf();const t=G.time||0;
  for(const u of G.units){if(u.dead)continue;
    if(AAR.logi[u.type]){const L=A.logi[u.nat]||(A.logi[u.nat]={});if(!L[u.id])L[u.id]=u.type;}
    if(u.type==='tank'&&!(typeof zoneAt==='function'&&zoneAt(u.nat,u.x,u.z)==='rear')){const E=A.esc[u.nat]||(A.esc[u.nat]=[0,0]);E[1]++;
      if(G.units.some(o=>o.nat===u.nat&&UT[o.type].cls==='inf'&&!UT[o.type].fly&&!o.pax&&Math.hypot(o.x-u.x,o.z-u.z)<=AAR.esc))E[0]++;}}
  // 예비 중대 투입
  if(G.plan)for(const n of G.order){const E=G.plan[n]&&G.plan[n].ech;if(!E||!E.role)continue;const R=A.rr[n]||(A.rr[n]={});
    for(const k in E.role){if(R[k]==='res'&&E.role[k]!=='res'){(A.res[n]=A.res[n]||[]).push(Math.round(t));}R[k]=E.role[k];}}
  A.fi++;if(A.fi%AAR.intelEvery===0)aarIntel(A);}
/* 보고 vs 실제 한 장: 'S'+자리(보임) 또는 단계+예상 자리+실제 자리. 마지막 리플레이 장면(fr)에 붙인다 */
function aarIntel(A){const C=G.chron;const v=G.viewer;if(!G.fog||v==null||!C.fr.length)return;const f=C.fr[C.fr.length-1];if(f.p!=null)return;const t=G.time||0;
  let p='',tot=0,kn=0;
  for(const e of G.units){if(e.dead||!hostile(e.nat,v)||UT[e.type].fly)continue;tot++;
    const lv=typeof awLv==='function'?awLv(e,v):seen(e,v)?3:0;if(!lv)continue;
    if(seen(e,v)){kn++;p+='S'+b36(e.x*8,2)+b36(e.z*8,2);continue;}
    const r=typeof awRec==='function'?awRec(e,v):null;if(!r)continue;const q=lv>=3&&typeof awPred==='function'?awPred(r,t):[r.x,r.z];if(q[0]==null||isNaN(q[0]))continue;
    if(lv>=2)kn++;A.err[0]+=Math.hypot(q[0]-e.x,q[1]-e.z)*AAR.m;A.err[1]++;
    p+=String(lv)+b36(q[0]*8,2)+b36(q[1]*8,2)+b36(e.x*8,2)+b36(e.z*8,2);}
  f.p=p;A.know[0]+=kn;A.know[1]+=tot;}
regHook('rtTick',9800,'aar',function(){if(!aarOn())return;const A=aarOf();if(!A)return;const t=G.time||0;if(t<A.nx)return;A.nx=t+AAR.dt;try{aarSample();}catch(e){hookErr('rtTick','aar',e);}});
/* 중상자 후송률: 후송된 사람 / (후송 + 아직 누운 중상자 + 후송 전 숨진 사람). 경상자는 제자리 처치라 뺀다 */
function aarEvac(n){const c=(G.nats[n]&&G.nats[n].cas)||{};const hw=(c.evac||0)+(c.wia||0)+(c.dow||0);return {hw,evR:hw?Math.round((c.evac||0)/hw*100):null};}
/* 보관할 기록에 붙는 요약 */
function aarSummary(){const A=aarOf();if(!A)return null;const S=loopOf?loopOf():null;const alive=new Set(G.units.filter(u=>!u.dead).map(u=>u.id));
  const nat={};
  for(const n of G.order){const L=A.logi[n]||{};const ids=Object.keys(L);const lost=ids.filter(i=>!alive.has(+i));const by={};for(const i of ids){const ty=L[i];by[ty]=by[ty]||[0,0];by[ty][0]++;if(!alive.has(+i))by[ty][1]++;}
    const E=A.esc[n]||[0,0];const tr=(G.trp&&G.trp[n])||[];
    const cons=(G.cons||[]).filter(r=>r.n===n);
    nat[n]={dInf:A.d[n+'inf']||[0,0,0,0,0],dVeh:A.d[n+'veh']||[0,0,0,0,0],ff:A.ff[n]||0,esc:E[1]?Math.round(E[0]/E[1]*100):null,escN:E[1],
      logi:ids.length,logiLost:lost.length,logiBy:by,res:A.res[n]||[],gen:(G.nats[n]&&G.nats[n].genV)||0,
      trp:tr.map(p=>({no:p.no,x:p.x,z:p.z,src:p.src,used:p.used})),trpFire:tr.reduce((a,p)=>a+(p.used||0),0),
      cons:cons.length,consAm:cons.map(r=>r.ammo),act:S?S.act[n]||1:1,...aarEvac(n)};}
  return {v:1,viewer:G.viewer,nat,hist:S?S.hist.slice():[],know:A.know[1]?Math.round(A.know[0]/A.know[1]*100):null,err:A.err[1]?Math.round(A.err[0]/A.err[1]):null,errN:A.err[1]};}
regWrap('chronRecord',9800,'aar',function(next){const r=next();try{if(r)r.aar=aarSummary();}catch(e){hookErr('chronRecord','aar',e);}return r;});
