/* ===================== 연료: 차량 연료 탱크 제원과 유조차 병종 =====================
   규칙(소모·급유·유조차·AI)은 06zz3-fuel.js, 화면은 07zv6-fuel.js.
   여기서는 09e-fleet가 표를 채우기 전에 있어야 하는 것만 둔다: 유조차 병종, 실제 이름, 연료 제원 표.

   차량 연료 제원(공개 제원을 둥글게): [탱크 L, 주행 L/km, 공회전 L/h]
   - 전차 K2·M1A2·T-90: 탱크 1,300~1,900L, 항속 430~550km → 1,600L·3.6L/km. 공회전은 디젤 기준 12L/h(가스터빈 M1은 더 먹는다)
   - 보병전투차 K21·M2·BMP-2: 460~800L, 400~600km → 650L·1.4L/km
   - 차륜형 장갑차 K808·스트라이커·BTR-82A: 200~300L, 500~600km → 260L·.45L/km
   - 험비·KLTV: 95L, 440km → .22L/km
   - 자주포 K9·M109·2S19: 500~850L, 350~500km → 700L·2L/km
   - 구난전차 M88A2·K288A1: 1,500L 안팎, 320km → 1,300L·4.2L/km
   - 5톤 트럭 K-511·FMTV: 210L, 640km → .35L/km
   - 유조차 M978 HEMTT 자체 연료 590L(155갤런), 짐 탱크 9,460L(2,500갤런), 노즐 둘 */
Object.assign(UT,{
  fuel:{n:'유조차',cls:'veh',mv:5,vis:4,rng:[0,0],atk:{inf:0,veh:0,air:0},cost:3,hpMax:6,logi:1,
    desc:'연료를 싣고 다니며 기름이 떨어져 가는 아군 차량을 찾아가 넣어 줌(노즐 둘, 한 번에 두 대). 비면 보급소로 돌아가 다시 채움. 맞으면 크게 불탐'},
});
if(!TYPES.includes('fuel')){const i=TYPES.indexOf('rec');TYPES.splice(i>=0?i+1:TYPES.length,0,'fuel');}
Object.assign(COOL,{fuel:1});
if(typeof VCREW==='object')VCREW.fuel=2;
if(typeof SELF_RUN==='object')SELF_RUN.fuel=1;
if(typeof FLEET_BASE==='object')FLEET_BASE.fuel=['sup'];
if(typeof FLEET_REAL==='object')FLEET_REAL.fuel=['M978 HEMTT 유조차','ATZ-10 유조차'];
if(typeof ROK_REAL==='object')ROK_REAL.fuel='KM250 유조차';
if(typeof ROK_DESC==='object')ROK_DESC.fuel='KM250 2½톤 유조차. 연료를 싣고 다니며 차량에 넣어 줌';
if(typeof BRANCH==='object'){const b=BRANCH.find(x=>x.k==='sup');if(b&&!b.ts.includes('fuel'))b.ts.splice(b.ts.indexOf('rec')+1||b.ts.length,0,'fuel');}
/* [탱크 L, 주행 L/km, 공회전 L/h] */
const FUELT={
  tank:[1600,3.6,12],bmp:[650,1.4,9],ifv:[260,.45,5],hmv:[95,.22,3],spg:[700,2,10],mlrs:[380,.8,5],spaa:[600,1.5,8],mortv:[260,.45,5],
  cev:[1200,3.5,12],zu:[150,.3,3],kmsam:[300,.6,5],sup:[210,.35,4],rec:[1300,4.2,12],fuel:[590,1.2,5],amb:[95,.22,3],vbied:[60,.15,2],
  korando:[50,.1,1.5],rexton:[80,.12,2],tasman:[80,.12,2]};
const FUEL_DEF=[300,.8,5];
