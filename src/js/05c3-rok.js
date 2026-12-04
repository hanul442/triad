/* ===================== 국군: 대한민국 국군 장비로 싸우기 =====================
   "국군이 사용하는 장비들을 우리가 할 수 있을까용" (2026-11-11).
   시작 화면에서 세력마다 장비를 고른다: 기본(짝수 세력 서방식, 홀수 세력 동구권식) 또는 대한민국 국군.
   국군을 고른 세력은 병종 규칙은 같고, 장비 이름·모형·병사 차림이 국군 것이 된다. 국군만 쓰는 병종(천궁)도 있다.

   구조(다른 작업이 같이 쓴다):
   - G.nats[n].army==='rok' 이면 국군 세력. isRok(n)으로 묻는다. newGame(cfg.armies=['rok','std',...])로 정한다.
   - natEast(n): 동구권식 장비·민병대 차림인가(홀수 세력이면서 국군이 아님). n%2 대신 쓴다.
   - ROK_REAL[종류] = 국군 장비 이름. fleetReal(t,n)은 국군 세력이면 이것을 먼저 쓴다.
   - ROK_DESC[종류] = 국군 장비 설명(공개 제원). 증원 카드의 풍선 도움말에 쓴다.
   - ROK_SUP[화력지원] = 국군 이름(수리온, 아파치, 현무…).
   - ROK_ONLY: 국군 세력만 살 수 있는 병종. 국군이 못 쓰는 병종은 ROK_NO(자폭 차량).
   - ROK_VX[종류] = (K,n)=>모형 빌더(07zv4-rok). 국군 세력이면 기본 모형 대신 이것을 쓴다.

   공개 자료 기준 제원(방위사업청·육군·제조사 공개 자료, 각 장비 공개 제원). 게임 거리는 1칸 ≈ 12m로 줄인 값(06y-range). */
function isRok(n){return typeof G!=='undefined'&&!!G&&!!G.nats&&!!G.nats[n]&&G.nats[n].army==='rok';}
/* 국적(2026-12-04 "러시아어 중국어 일본어 유럽 다 필요함"): 세력마다 나라를 고르면 그 나라 말로 무전한다(07z-vox5).
   장비는 기본 장비를 쓰되 서방식·동구권식은 나라를 따른다(east). lang = 무전 언어. */
const NATION={us:{n:'미군',lang:'en',east:0},ru:{n:'러시아군',lang:'ru',east:1},cn:{n:'중국군',lang:'zh',east:1},jp:{n:'일본 자위대',lang:'ja',east:0},
  de:{n:'독일군',lang:'de',east:0},fr:{n:'프랑스군',lang:'fr',east:0},es:{n:'스페인군',lang:'es',east:0},it:{n:'이탈리아군',lang:'it',east:0}};
const natArmy=n=>typeof G!=='undefined'&&G&&G.nats&&G.nats[n]?G.nats[n].army||'std':'std';
function natEast(n){const N=NATION[natArmy(n)];if(N)return !!N.east;return n%2===1&&!isRok(n);}
const ARMIES={std:{n:'기본 장비',d:'짝수 세력 서방식, 홀수 세력 동구권식. 무전은 한국어'},rok:{n:'대한민국 국군',d:'K2 전차·K21·K9·천무·수리온 등 국군 장비'}};
for(const [k,v] of Object.entries(NATION))ARMIES[k]={n:v.n,d:`기본 장비(${v.east?'동구권식':'서방식'}), 무전은 원어`};

/* ---------- 국군만 쓰는 병종: 천궁 ----------
   KM-SAM 천궁-II(중거리 지대공 유도무기): 다기능 레이더로 항공기와 탄도미사일을 잡는다. 발사대 1대에 유도탄 8발, 수직 발사.
   실제 사거리는 40km가 넘어 이 지도 전체를 덮는다. 그래서 지상 표적은 쏘지 못하고(대공 전용), 드론처럼 작은 표적은 잡지 않는다.
   전투기 폭격·공격헬기·수송헬기를 멀리서 떨어뜨리고, 적 순항미사일·탄도미사일을 요격한다(기본 장비로는 탄도미사일 요격 불가). */
Object.assign(UT,{
  kmsam:{n:'중거리 지대공 미사일',cls:'veh',mv:5,vis:8,rng:[3,48],atk:{inf:0,veh:0,air:14},cost:12,hpMax:7,rok:1,
    desc:'국군 전용. 다기능 레이더와 수직 발사 유도탄 8발. 지도 전체의 적 전투기·헬기를 노리고, 적 순항미사일·탄도미사일을 요격함. 지상 표적·드론은 못 쏨. 장갑이 얇아 뒤에 둠'},
});
if(!TYPES.includes('kmsam')){const i=TYPES.indexOf('spaa');TYPES.splice(i>=0?i+1:TYPES.length,0,'kmsam');}
COOL.kmsam=6;
SELF_RUN.kmsam=1;
FLEET_BASE.kmsam=['spaa','zu','ifv'];
{const ad=BRANCH.find(b=>b.k==='ad');if(ad&&!ad.ts.includes('kmsam'))ad.ts.splice(ad.ts.indexOf('spaa')+1,0,'kmsam');}
const ROK_ONLY=new Set(['kmsam']);
const ROK_NO=new Set(['vbied']);
// 천궁 규칙: 사거리(칸), 명중(격추) 확률, 요격 확률
const KMSAM={back:6,home:12,R:48,heli:.82,trh:.8,jet:.55,cruise:.75,tbm:.6,cd:6};

/* ---------- 국군 장비 이름 ---------- */
const ROK_REAL={
  rifle:'K2C1 소총 분대',mg:'K15 경기관총·K12 기관총조',at:'판처파우스트3',atgm:'현궁',tb:'판처파우스트3 벙커파우스트',sniper:'K14 저격조',eng:'공병 분대',alp:'산악여단 소총 분대',
  mortar:'KM187 81mm 박격포반',mortv:'120mm 차륜형 자주박격포',
  tank:'K2 흑표',bmp:'K21',ifv:'K808 백호',hmv:'KLTV 소형전술차량',cev:'K600 코뿔소',
  spg:'K9A1 썬더',mlrs:'K239 천무',aa:'신궁',zu:'K263A1 자주발칸',spaa:'K30 비호복합',kmsam:'KM-SAM 천궁-II',
  ew:'휴대용 재머',drone:'리모아이 소형 정찰드론',dteam:'드론 전투조',fpv:'FPV 자폭드론',
  sup:'K-511 5톤 트럭',rec:'K288A1 구난전차',amb:'KLTV 구급차'};
const ROK_DESC={
  rifle:'K2C1 소총(5.56mm, 유효사거리 약 460m) 9명. 레일·조준경, 분대 지정사수와 K201 유탄발사기',
  mg:'K15 경기관총(5.56mm, 유효 약 800m)·K12 기관총(7.62mm, 약 1,100m)',
  at:'판처파우스트3 무반동 대전차화기(110mm, 유효 약 400m). 반응장갑 대응 탠덤 탄두',
  atgm:'현궁 3세대 대전차 유도무기. 쏘고 잊기, 위에서 내리꽂는 공격, 사거리 약 2.5km',
  tb:'판처파우스트3 벙커파우스트 다목적탄. 벽을 뚫고 들어가 터져 건물 안 적에게 강함',
  sniper:'K14 저격소총(7.62mm, 유효 약 800m) 사수와 관측수',
  alp:'육군 산악여단 소총 분대. K2C1 소총, 등반 장비와 고정 로프, 설상 위장복',
  mortar:'KM187 81mm 박격포(최대 사거리 약 6.3km)',
  mortv:'K808 차체에 120mm 박격포(사거리 약 8~13km). 차 안에서 쏘고 바로 자리를 옮김',
  tank:'K2 흑표 주력전차. 120mm 55구경장 활강포와 자동장전장치, 1,500마력, 승무원 3명, 능동 방호·사격통제장치',
  bmp:'K21 보병전투차. 40mm 기관포·7.62mm 동축기관총, 분대 9명 탑승, 물을 건널 수 있음',
  ifv:'K808 백호 차륜형 장갑차(8×8). K6 12.7mm 원격사격무기, 분대 9~10명 탑승, 도로 약 100km/h',
  hmv:'KLTV 소형전술차량(K151). K6 12.7mm 기관총이나 K4 고속유탄기관총을 얹음',
  cev:'K600 장애물개척전차 코뿔소. K1 차체에 지뢰 쟁기·굴삭 팔, 자기감응 지뢰 무력화 장치',
  spg:'K9A1 자주포. 155mm 52구경장, 최대 사거리 약 40km, 15초에 3발 급속 사격',
  mlrs:'K239 천무 다연장. 239mm 유도탄(약 80km) 6발 포드 2개. 유도탄이라 넓게 흩지 않고 표적 둘레에 모여 떨어짐',
  aa:'신궁 휴대용 대공미사일. 이중 적외선 탐색기, 사거리 약 7km',
  zu:'K263A1 자주발칸. 20mm 6열 발칸포(분당 3,000발)와 사격 레이더',
  spaa:'K30 비호복합. 30mm 쌍열 기관포(유효 약 3km)와 신궁 미사일 4발',
  kmsam:'KM-SAM 천궁-II. 다기능 레이더, 발사대에 유도탄 8발, 사거리 40km 이상, 항공기와 탄도미사일 요격',
  drone:'리모아이 소형 정찰드론. 손으로 던져 날리는 대대급 정찰기',
  sup:'K-511 5톤 표준차량. 탄약을 싣고 다니며 나눠 줌',rec:'K288A1 구난전차. K1 차체, 크레인·견인 장치',amb:'KLTV 구급차형. 들것 4개'};
const ROK_SUP={arty:'K9 포병 사격',air:'KF-21·F-15K 근접항공지원',heli:'수리온 공중강습',gunship:'AH-64E 아파치',cruise:'현무-3 순항미사일',tbm:'현무-2 탄도미사일'};
/* 실제 장비 이름: fleetReal(05c2)이 국군 세력이면 ROK_REAL을 먼저 쓴다 */
FLEET_REAL.kmsam=['KM-SAM 천궁-II',''];
const rokName=(t,n)=>isRok(n)&&ROK_REAL[t]?ROK_REAL[t]:'';
