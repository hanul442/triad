/* ===================== 기지 시설 피격을 고르게 + 포 견인 중 피해 (2026-12-19) =====================
   한서 "지휘소 개쎄던데 헬기장은 같이 맞았는데 터지고 지휘소는 안 터짐", "포 옮기는 도중에는 영향도 안 받고".
   원인
     - 지휘소 체력이 90으로 헬기장(50)의 두 배 가깝게 높았다. 지휘소는 천막·컨테이너 쉘터·차량·발전기라 실제로는 헬기장보다 무르다.
     - 폭발이 시설에 닿았는지를 '긴 변 절반 반지름의 원'으로 봤다. 지휘소 판정 크기(.9×.64칸)가 화면 모형(1.36×1.16칸)보다 훨씬 작아
       화면에서 지휘소 한가운데 떨어진 포탄도 판정상 가장자리에 맞은 셈이 되었다.
     - 지휘소·미사일 발사 차량이 부서져도 폭발이 없었다(헬기장·보급소만 터짐).
     - 포병 화력진지가 진지 변환(방렬 해제 → 견인 행군 → 방렬)하는 동안에도 진지에 있을 때와 똑같이 단단했고,
       맞아도 행군이 멈추지 않았다. 포를 끌고 가는 트럭이 맞으면 그 자리에 선다.
   고친 것
     - 체력: 지휘소 90→50, 포병 화력진지 80→70(진지 안 포는 방호벽 안).
     - 폭발 판정: 기지 시설은 화면 모형 크기의 사각형 테두리까지 거리로 본다(06ze 시설 모두).
     - 진지 변환 중(방렬 해제·행군·방렬)엔 포·트럭이 드러나 피해 1.7배. 포탄·폭발에 맞으면 행군이 5~9초 선다(견인 트럭 피격).
       체력이 절반 아래로 떨어지면 포 한 문을 잃는다(포병 사격 포탄 수 절반). 새 진지를 세우면 두 문으로 돌아온다.
     - 행군 중엔 2.2칸 안의 적 소총·기관총·차량이 지나가며 쏴서 피해를 준다(붙어서 폭약을 쓰는 습격과 별개).
     - 지휘소·발사 차량·포병 진지도 부서지면 터지고 불탄다(연료·발전기·탄약). 맞을 때마다 화면에 피격 표시, 많이 상하면 연기·불.
   끄기: GEAR2.off=1 */
const GEAR2={off:0,
  hp:{toc:50,fbat:70},
  box:{toc:[.68,.58],asp:[.74,.64],fbat:[.55,.42],fbatPad:[.84,.65],farp:[.67,.67],tel:[.5,.2]},   // 폭발 판정 사각형 반 크기(칸) = 화면 모형(포병 진지는 포 두 문이 선 곳)
  mvK:1.7,stall:[5,9],gunLoss:.5,
  fireR:2.2,fireK:{inf:1.2,veh:2.5},
};
for(const k in GEAR2.hp)if(FORT[k])FORT[k].hp=GEAR2.hp[k];
/* 시설 사각형 테두리까지 거리(안이면 0) */
function g2BoxD(f,x,z){const b=GEAR2.box[f.k]||[FORT[f.k].len/2,FORT[f.k].w/2];const ry=f.ry||0;const dx=x-f.x,dz=z-f.z,c=Math.cos(ry),s=Math.sin(ry);
  const lx=dx*c-dz*s,lz=dx*s+dz*c;const ox=Math.max(0,Math.abs(lx)-b[0]),oz=Math.max(0,Math.abs(lz)-b[1]);return Math.hypot(ox,oz);}
const g2Moving=f=>f.k==='fbat'&&!!f.gp&&f.mv>((G&&G.time)||0);
/* 폭발: 기지 시설은 사각형 판정 + 진지 변환 중 1.7배·행군 정지 */
{const _fb=fortBlast;fortBlast=function(x,z,rad,amt){if(GEAR2.off||!G||!G.forts||!G.forts.some(f=>f.base))return _fb.apply(this,arguments);
  const bs=G.forts.filter(f=>f.base);G.forts=G.forts.filter(f=>!f.base);
  try{_fb.apply(this,arguments);}finally{const rest=G.forts;G.forts=rest.concat(bs.filter(f=>!rest.includes(f)));}
  for(const f of bs){if(!G.forts.includes(f))continue;const d=g2BoxD(f,x,z);if(d>rad)continue;
    let dmg=amt*(1-d/(rad+.01)*.6);const mv=g2Moving(f)||(f.k==='tel'&&f.tl&&f.tl.st!=='hide');if(mv)dmg*=GEAR2.mvK;
    g2Hit(f,dmg,mv?'move':'blast');}};}
/* 시설 하나가 dmg만큼 맞음 */
function g2Hit(f,dmg,why){if(!(dmg>0)||!G.forts.includes(f))return;f.hp-=dmg;f._hitT=G.time||0;if(typeof FXH.baseHit==='function')try{FXH.baseHit(f,dmg,why);}catch(e){}
  if(f.k==='fbat'&&g2Moving(f)&&why!=='fire')g2Stall(f);
  if(f.k==='fbat'&&f.hp>0&&f.hp<FORT.fbat.hp*GEAR2.gunLoss&&!(f.guns<2)){f.guns=1;if(typeof tacN==='function')tacN('g2GunLost');gearLog(f.nat,'포병 화력진지 피격 — 155mm 포 한 문 손실(남은 한 문으로 사격)');}
  if(f.hp<=0){if(typeof baseRemember==='function')baseRemember();fortRemove(f,'blast');if(typeof tacN==='function')tacN('g2Kill_'+f.k);}}
/* 행군 정지: 견인 트럭이 맞으면 그 자리에 몇 초 선다(남은 시간을 뒤로 민다) */
function g2Stall(f){const t=G.time||0;if((f._stallT||0)>t)return;const s=GEAR2.stall[0]+Math.random()*(GEAR2.stall[1]-GEAR2.stall[0]);
  f._stallT=t+s;if(f._mv0)f._mv0.t0+=s;f.mv+=s;if(typeof tacN==='function')tacN('g2Stall');gearLog(f.nat,`포 견인 행렬 피격 — ${Math.round(s)}초 정지`);}
/* 포 한 문을 잃으면 포탄 수 절반 */
regWrap('shellBarrage',6997,'gear2-guns',(next,n,r,c,cnt,spread)=>{if(!GEAR2.off&&G.base&&G.base[n]){const f=baseF(n,'fbat');if(f&&f.guns===1)cnt=Math.max(1,Math.ceil((cnt||1)/2));}return next(n,r,c,cnt,spread);});
/* 행군 중 지나가며 쏘는 적의 총격 */
function g2Fire(dt){for(const f of G.forts||[]){if(!g2Moving(f)||f.gp!=='march')continue;let k=0,by=null;const R=GEAR2.fireR;
    for(const u of G.units){if(u.nat===f.nat||u.hp<=0||UT[u.type].fly||u.pax||u.inV)continue;if(Math.abs(u.x-f.x)>R||Math.abs(u.z-f.z)>R)continue;if(!hostile(u.nat,f.nat))continue;
      const t=UT[u.type];if(!(t.atk&&(t.atk.inf||t.atk.veh)))continue;if(Math.hypot(u.x-f.x,u.z-f.z)>R)continue;k+=t.cls==='veh'?GEAR2.fireK.veh:GEAR2.fireK.inf;by=u;}
    if(!k)continue;f._by=by.nat;g2Hit(f,k*dt,'fire');if(f.hp>0&&((f._fireLog||0)+12<(G.time||0))){f._fireLog=G.time||0;gearLog(f.nat,'포 견인 행렬 적 사격 받는 중');}}}
/* 부서질 때: 모든 기지 시설이 터진다(헬기장은 06ze가 이미, 보급소는 유폭) */
{const _bl=baseLost;baseLost=function(n,k,S){const r=_bl.apply(this,arguments);if(GEAR2.off)return r;const f0=S&&S._last;
  if(f0&&k!=='farp'&&k!=='asp'&&FXH.boom){const pw=k==='toc'?1.5:k==='fbat'?1.8:1.4;try{FXH.boom(f0.x,f0.z,0,false,{pw});}catch(e){}
    if(typeof FXH.baseWreck==='function')try{FXH.baseWreck(f0.x,f0.z,k);}catch(e){}
    // 쉘터 안 사람·곁 병사도 다친다
    for(const u of G.units.slice()){if(UT[u.type].fly)continue;const d=Math.hypot(u.x-f0.x,u.z-f0.z);if(d>.9)continue;try{harm(u,Math.max(1,Math.round(4*(1-d/.9))),null,{kind:'blast',x:f0.x,z:f0.z,rad:.6});}catch(e){}}}
  else if(f0&&typeof FXH.baseWreck==='function')try{FXH.baseWreck(f0.x,f0.z,k);}catch(e){}
  return r;};}
/* 시설 터 닦기: 06ze는 긴 변 절반 반지름 원만 치워서 지휘소·포병 진지 모형 모서리에 주차된 차가 박혀 있었다.
   화면 모형 사각형(+.08칸) 안의 차·소품을 치운다(울타리·담은 그대로) */
function g2Clear(f){if(f.inBldg||!GEAR2.box[f.k]||f.k==='farp'||typeof baseClear!=='function')return;const key=f.x.toFixed(2)+','+f.z.toFixed(2);if(f._g2c===key)return;f._g2c=key;
  const fb=f.k==='fbat'?{k:'fbatPad',x:f.x,z:f.z,ry:f.ry}:f;const P=G.props||[];const set=new Set();for(const q of P){if(['hedge','bocage','cwall','wall'].includes(q.k))continue;if(Math.abs(q.x-f.x)>1.3||Math.abs(q.z-f.z)>1.3)continue;if(g2BoxD(fb,q.x,q.z)<=.08)set.add(q);}
  if(!set.size)return;if(typeof sxRemove==='function')sxRemove(set);else{G.props=P.filter(q=>!set.has(q));G.navV=(G.navV||0)+1;G.propV=(G.propV||0)+1;}}
regHook('rtTick',6997,'gear2',dt=>{if(!G||!G.forts||G.over||GEAR2.off)return;g2Fire(dt);
  for(const f of G.forts){if(!f.base)continue;if(f.k==='fbat'&&f.guns==null)f.guns=2;if(f.k!=='tel'&&!g2Moving(f))g2Clear(f);}});
/* 설명서 */
if(typeof regWrap==='function')regWrap('manualHtml',8876,'gear2-man',function(next){let h=next.apply(this,arguments);try{if(typeof manSec==='function'&&typeof manL==='function')h+=manSec('gear2','기지 시설 피격 · 포 견인 중 피해',manL([
  `<b>시설 체력</b>: 지휘소 ${FORT.toc.hp}, 헬기 전진기지 ${FORT.farp.hp}, 탄약 보급소 ${FORT.asp.hp}, 포병 화력진지 ${FORT.fbat.hp}, 미사일 발사 차량 ${FORT.tel?FORT.tel.hp:45}. 지휘소는 천막·쉘터·차량·발전기라 헬기장보다 무릅니다. 포탄은 화면에 보이는 시설 모형 어디에 떨어져도 그 시설을 맞힙니다.`,
  `<b>부서지면</b>: 모든 기지 시설이 터지고 불타며(연료·발전기·탄약), 곁에 있던 병사도 다칩니다. 많이 상한 시설은 연기가, 더 상하면 불이 납니다.`,
  `<b>포 견인 중(진지 변환)</b>: 방렬을 풀고 트럭에 걸어 끌고 가는 동안은 포와 트럭이 드러나 포탄·폭발 피해가 ${GEAR2.mvK}배입니다. 맞으면 견인 트럭이 ${GEAR2.stall[0]}~${GEAR2.stall[1]}초 섭니다. 행군 중엔 ${GEAR2.fireR}칸 안의 적 소총·기관총·차량도 쏴서 피해를 줍니다.`,
  `<b>포 한 문 손실</b>: 포병 화력진지 체력이 절반 아래로 떨어지면 155mm 포 한 문을 잃어 포병 사격 포탄이 절반이 됩니다. 부서진 뒤 새로 세운 진지는 두 문입니다.`]));}catch(e){}return h;});
