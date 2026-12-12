/* ===================== MEN3: 분대원 개별 사격 (개별 병사 3단계, 2026-12-12) =====================
   1단계(05zc): 쏘는 쪽에서 보이는 병사만 맞는다. 2단계(04b·05f): 드러난 병사가 보이면 분대가 보이고, 병사는 순간 이동하지 않는다.
   3단계(이 파일): 병사마다 표적을 고른다.
     1) 표적 나누기: 분대가 표적 d를 쏠 때, d가 안 보이는 준비된 병사는 자기 자리에서 보이고 사거리 안인 다른 적
        (세력이 아는 적)을 쏜다. 화력은 표적마다 맡은 병사 수만큼 나눈다(합쳐도 한 번 일제사격을 넘지 않는다, 06zn men2Frac).
     2) 병사만 보는 적: 분대 점에서는 아무 적도 안 보이는데(rtPick 없음) 병사 누군가 사거리 안 적을 보면 그 적을 쏜다.
        부대 0.5초에 한 번만 찾는다(성능). 적 인지(06zb aware)가 '아직 식별 전'이라고 막으면 쏘지 않는다(그 안쪽 훅이라 막힘이 이긴다).
   끄기: MEN3.off=1 (측정용). */
const MEN3={off:0,pickIv:.5,maxE:6};
const men3Ok=a=>!MEN3.off&&a&&a._men&&UT[a.type].cls==='inf'&&!UT[a.type].ind&&!UT[a.type].fly;
/* 세력 a.nat가 아는, a 사거리 언저리의 적 (가까운 순, 최대 MEN3.maxE) */
function men3Foes(a,skip){const R=(UT[a.type].rng[1]||1)+2.2,R2=R*R,L=[];
  for(const e of G.units){if(e===skip||e.nat===a.nat||!hostile(a.nat,e.nat)||e.hp<=0||UT[e.type].fly)continue;if(!(UT[a.type].atk[UT[e.type].cls]>0))continue;
    const dx=e.x-a.x,dz=e.z-a.z,q=dx*dx+dz*dz;if(q>R2)continue;if(G.fog&&!seen(e,a.nat))continue;
    if(typeof ffLine==='function'&&ffLine(a,e))continue;   // 사선에 아군이 있으면 그 적은 쏘지 않는다(06x-ff)
    L.push([q,e]);}
  L.sort((x,y)=>x[0]-y[0]);return L.slice(0,MEN3.maxE).map(x=>x[1]);}
/* 병사 m이 적 e를 자기 자리에서 쏠 수 있는가(사거리·시야선) */
function men3Can(a,m,e,see){const rg=UT[a.type].rng;const [ex,ez]=posOf(e);const q=Math.hypot(m.x-ex,m.z-ez);if(q>rg[1]+.6||q<rg[0]-.4)return false;return see(m);}
/* 1) 표적 나누기 */
regWrap('rtShoot',7000,'men3-split',function(next,a,d){
  if(!men3Ok(a)||!d||UT[d.type].fly||a._mSplit)return next(a,d);
  const R=a._men.filter(men2Ready);if(R.length<2)return next(a,d);
  const seeD=menSees(a,d);const A=[],O=[];for(const m of R)(seeD(m)?A:O).push(m);
  if(!O.length)return next(a,d);
  const F=men3Foes(a,d);const grp=new Map();
  if(F.length){const S=F.map(e=>[e,menSees(a,e)]);for(const m of O){for(const [e,see] of S)if(men3Can(a,m,e,see)){if(!grp.has(e))grp.set(e,[]);grp.get(e).push(m);break;}}}
  if(!grp.size)return next(a,d);
  let T=A.length;for(const g of grp.values())T+=g.length;
  let dmg=0;const t0=G.time||0;
  try{if(A.length){a._mSplit={set:new Set(A.map(m=>m.i)),T};dmg+=next(a,d)||0;}
    for(const [e,g] of grp){if(!G.units.includes(e)||!G.units.includes(a))continue;a._mSplit={set:new Set(g.map(m=>m.i)),T};dmg+=next(a,e)||0;tacN('men3_split');}}
  finally{a._mSplit=null;}
  a.face=Math.atan2(d.z-a.z,d.x-a.x)*180/Math.PI;a.firedT=t0;return dmg;});
/* 2) 병사만 보는 적 */
regWrap('rtPick',6990,'men3-pick',function(next,u){const b=next(u);if(b||!men3Ok(u))return b;const t=G.time||0;
  if(u._ffB&&u._ffB.t===t)return null;   // 방금 아군 사선 때문에 보류했다: 보류가 이어져야 옆으로 옮겨 사선을 연다(06x-ff)
  if((u._m3T||0)>t)return null;u._m3T=t+MEN3.pickIv;
  const R=u._men.filter(men2Ready);if(!R.length)return null;
  for(const e of men3Foes(u)){const see=menSees(u,e);if(R.some(m=>men3Can(u,m,e,see))){tacN('men3_pick');return e;}}
  return null;});
