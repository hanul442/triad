/* ===================== BASE: 물리 기지 (계획 v2 묶음 K-1, 명세 M4-1) =====================
   전에는 화력 지원·보급·헬기가 지도 밖 '마법'이었다: 지휘점수만 있으면 포탄이 지도 바깥 아무 데서나 날아왔고,
   보급소는 땅 위의 점 하나(부술 수 없음), 헬기는 지도 가장자리에서 그냥 나타났다.
   이제 세력마다 출발 지역에 부술 수 있는 실제 시설 네 곳을 두고, 그 시설이 살아 있어야 그 기능이 돈다.
     지휘소(TOC)      화력 지원 협조. 잃으면 화력 지원 재정비가 길어지고(대체 지휘소가 있으면 덜), AI 결심이 느려진다.
                       대체 지휘소 = 우리 야전 지휘소(06j cpost)나 지휘 차량(렉스턴·타스만). 교리: 주 지휘소가 끊기면 대체 지휘소가 지휘를 이어받는다(FM 6-0).
     탄약 보급소(ASP) 보급소(05j depot) 자리. 잃으면 출발 지역 탄약 보충·트럭 재적재·정비가 멈추고, 쌓인 탄약이 연쇄 유폭한다.
     포병 화력진지    지휘점수로 부르는 '포병 사격'이 실제로 여기서 날아간다(비행 시간은 거리만큼). 잃거나 진지 변환 중이면 못 부른다.
                       1분 반 안에 세 번 쏘면 대포병 사격을 피해 자리를 옮긴다(shoot and scoot, FM 3-09). 쏜 포탄이 적 곁에 떨어지면 적이 진지 위치를 안다.
     헬기 전진기지(FARP) 헬기 투입·공격헬기가 여기서 뜬다. 잃으면 헬기를 못 부르고, 연료가 불탄다.
   전투기는 지도 밖 비행장에서 오고, 세력당 2대가 한 번 출격하면 재무장·급유에 90초 걸린다(한 번에 2소티까지).
   부서진 시설은 잠시 뒤 출발 지역의 다른 자리에 다시 세운다(후방 근무 병력, 우리 공병이 곁에 있으면 두 배 빠르게).
   적 보병·공병이 시설에 붙고 곁에 우리 부대가 없으면 폭약으로 부순다. 포격·폭격에도 부서진다.
   끄기: BASE.off=1 (측정용, tools/tac.mjs K_OFF=base). */
const BASE={off:0,kinds:['toc','asp','fbat','farp'],
  down:{toc:40,asp:60,fbat:60,farp:45},          // 부서진 뒤 새 자리에 세우기 시작까지(초)
  sep:2.5,                                        // 시설끼리 떨어뜨림(분산 배치)
  supCd:{alt:1.3,none:1.8},                       // 지휘소를 잃었을 때 화력 지원 재정비 배수
  aiSlow:{alt:.5,none:1.4},                       // 지휘소를 잃었을 때 AI 결심 주기에 더하는 초
  raidR:.75,raidK:{eng:9,inf:3,veh:4},guardR:2,   // 적이 붙어 부수기(초당 피해), 지키는 우리 부대가 이 안에 있으면 못 함
  scootN:3,scootT:90,scootMove:30,                // 포병 화력진지 진지 변환
  jets:2,jetTurn:90,
  aspBoom:[1.4,6],                                // 탄약 보급소 유폭: 반경(칸), 연쇄 횟수
  objUnlock:{fbat:1,toc:2,farp:3},                // 거점 점령 수에 따라 전진 진지 해금(1:포병, 2:지휘소, 3:헬기장)
};
Object.assign(FORT,{
  toc:{n:'지휘소(TOC)',len:.9,w:.64,cov:0,h:.12,hp:90,bt:40,cost:0,base:1,desc:'출발 지역의 주 지휘소. 화력 지원을 협조함. 잃으면 화력 지원 재정비가 길어지고 결심이 느려짐(대체 지휘소가 있으면 덜함)'},
  asp:{n:'탄약 보급소(ASP)',len:.95,w:.72,cov:0,h:.08,hp:60,bt:45,cost:0,base:1,desc:'보급소. 출발 지역 탄약 보충·보급 트럭 재적재·차량 정비가 여기서 됨. 맞아서 부서지면 쌓인 탄약이 연쇄 유폭'},
  fbat:{n:'포병 화력진지',len:1.1,w:.82,cov:0,h:.1,hp:80,bt:40,cost:0,base:1,desc:'곡사포 두 문. 지휘점수로 부르는 포병 사격이 여기서 날아감. 잃거나 진지 변환 중이면 포병 사격을 못 부름'},
  farp:{n:'헬기 전진기지(FARP)',len:1.3,w:1.3,cov:0,h:.02,hp:50,bt:35,cost:0,base:1,desc:'헬기 착륙장·연료. 헬기 투입·공격헬기가 여기서 뜸. 잃으면 헬기를 못 부름'},
});
for(const k of BASE.kinds)NAV_RULE[k]={inf:0,eng:0,veh:0,trk:0};   // 길을 막지 않는다(06j navObstacles 거르기에 걸림)
const BASE_SUP={arty:'fbat',heli:'farp',gunship:'farp'};
function baseF(n,k){const B=G.base&&G.base[n];if(!B||!B[k])return null;const id=B[k].id;return id==null?null:(G.forts||[]).find(f=>f.id===id)||null;}
/* 시설이 제 일을 하나: 다 지었고, 진지 변환 중이 아님 */
function baseUp(n,k){if(BASE.off||!G.base||!G.base[n])return true;const f=baseF(n,k);return !!(f&&f.prog>=1&&!(f.mv>(G.time||0)));}
/* 대체 지휘소: 야전 지휘소(06j cpost)나 지휘 차량 */
function baseAlt(n){return (G.forts||[]).some(f=>f.nat===n&&f.k==='cpost'&&f.prog>=1)||G.units.some(u=>u.nat===n&&(u.type==='rexton'||u.type==='tasman'));}
function baseWhy(n,k){if(baseUp(n,k))return '';const B=G.base[n][k],f=baseF(n,k),t=G.time||0;const nm=FORT[k].n;
  if(f&&f.mv>t)return `${nm} 진지 변환 중 ${Math.ceil(f.mv-t)}초`;
  if(f)return `${nm} 설치 중 ${Math.round(f.prog*100)}%`;
  if(B.needObj)return `거점 ${B.needObj}곳 점령 필요 (${nm} 해금)`;
  return `${nm} 파괴됨 · ${Math.max(0,Math.ceil((B.at||t)-t))}초 뒤 재건 시작`;}
/* ---------- 자리 잡기 ---------- */
// 출발 지역의 땅(건물·물 아님). along: 지역 띠를 따라가는 위치(0~1), back: 가장자리에서 떨어진 정도(칸)
// 자리 고르기는 판 시드로(게임의 주사위를 쓰지 않는다: 같은 판은 같은 자리, 다른 규칙의 난수 순서도 그대로)
function baseRnd(){if(!G._bsR||G._bsR.g!==G)Object.defineProperty(G,'_bsR',{value:{g:G,f:mulberry(((G.seed|0)^0x5bd1e995)>>>0)},writable:true,configurable:true,enumerable:false});return G._bsR.f();}
function baseSpots(n){return zoneSpots(n).filter(([r,c])=>{const t=G.map[r][c].t;return t!=='bldg'&&t!=='water'&&navCost('inf',c+.5,r+.5)>0;});}
const baseAlong=(n,r,c)=>(n<2?r:c)/Math.max(1,N-1);
const baseBack=(n,r,c)=>[c,N-1-c,r,N-1-r][n]??0;
function baseMake(n,k,p,prog){let ry=typeof fortPose==='function'?fortPose(n,p.x,p.z).ry:0;if(!p.inBldg)ry=Math.round(ry/(Math.PI/2))*(Math.PI/2);const d=FORT[k];   // 땅 위 시설은 길·건물 줄에 맞춰 놓는다(터 검사도 정사각형)
  baseClear(p.x,p.z,Math.max(d.len,d.w)/2+(k==='farp'?.4:.12));if(!p.inBldg)baseCut(p.x,p.z,k);   // 헬기장: 회전날개가 닿는 둘레(약 5m)까지 차·소품을 치운다
  const f={id:FORT_ID++,k,nat:n,x:p.x,z:p.z,ry,hp:d.hp,prog:prog??1,paid:0,base:1,inBldg:p.inBldg?1:0};G.forts=G.forts||[];G.forts.push(f);G.fortV=(G.fortV||0)+1;return f;}
/* 터 닦기: 시설 터 안의 나무를 베어 낸다(화면에서 지우고, 벤 숲 칸은 더는 시야를 가리지 않는다). 헬기 회전날개·포 방렬에 나무가 걸리면 안 된다 */
function baseCut(x,z,k){if(typeof siteHalf!=='function')return;const h=siteHalf(k);G.fellZ=G.fellZ||[];
  G.fellZ.push({x:Math.round(x*100)/100,z:Math.round(z*100)/100,r:Math.round((h+.08)*100)/100,cut:1});G.wrkV=(G.wrkV||0)+1;
  for(let r=Math.floor(z-h+.02);r<=Math.floor(z+h-.02);r++)for(let c=Math.floor(x-h+.02);c<=Math.floor(x+h-.02);c++){if(!inb(r,c))continue;const t=G.map[r][c];
    // 칸 대부분이 터 안이면 그 칸 숲은 베어진 것으로 본다
    const ov=(Math.min(c+1,x+h)-Math.max(c,x-h))*(Math.min(r+1,z+h)-Math.max(r,z-h));if(t.t==='park'&&!t.yard&&ov>.5&&!(t.tl>=.6)){t.tl=.6;bump();}}}
/* 시설 자리의 주차 차·나무·작은 소품을 치운다(기지 터 닦기) */
function baseClear(x,z,R){const P=G.props||[];const set=new Set();for(const q of P)if(Math.hypot(q.x-x,q.z-z)<R&&!['hedge','bocage','cwall','wall'].includes(q.k))set.add(q);
  if(!set.size)return;if(typeof sxRemove==='function')sxRemove(set);else{G.props=P.filter(q=>!set.has(q));G.navV=(G.navV||0)+1;G.propV=(G.propV||0)+1;}}
/* 점령한 거점 목록과 거점 인근 전진 진지 자리 탐색 */
function baseOwnedObjs(n){return (G.objs||[]).filter(o=>G.map[o.r]&&G.map[o.r][o.c]&&G.map[o.r][o.c].owner===n);}
function baseFlatBldg(cell){
  if(!cell||cell.t!=='bldg')return false;
  if(cell.lm)return false;
  if(cell.ks==='ware'||cell.ind)return false;
  if(typeof gableRoof==='function'&&gableRoof(cell))return false;
  if(cell.bmax&&cell.bhp/cell.bmax<=0.5)return false;
  return true;
}
/* ---------- 자리 고르기: 건물·언덕·숲에 가린 평평한 빈 땅 (2026-12-13) ----------
   전에는 전진 시설(포병 진지·지휘소·헬기장)을 거점 곁 평지붕 건물 옥상에 얹었다. 실제로는
   곡사포·헬기·지휘 천막은 옥상에 못 올라간다. 이제는
     1) 시설 터 전체(가장 긴 변 기준 정사각형 + 여유)가 건물·물·잔해·담장과 겹치지 않고
     2) 터 안 지면 높이차가 시설마다의 한도 안이며(포는 수평 방렬, 헬기는 경사 7° 안쪽)
     3) 적 쪽에서 건물·언덕 능선·숲에 가려 보이지 않는(직사·관측 차폐, 교리의 '은폐된 후사면/건물 그늘') 땅을 고른다.
   후보는 칸 가운데와 칸 경계(반 칸 간격)를 다 본다: 건물 사이 두 칸 너비 마당에도 큰 시설이 들어간다.
   대체 규칙: 거점 둘레 6.5칸 → 9칸·높이차 두 배(산악·구릉) → 출발 지역(후방) → 그래도 없으면 10초 뒤 다시. */
const SITE={
  flat:{toc:.8,asp:.7,fbat:.55,farp:.45},        // 터 안 지면 높이차 한도(층, 1층 ≈ 3m, 1칸 ≈ 12m)
  pad:.06,                                         // 시설 테두리 여유(칸)
  bad:{fbat:['rubble'],farp:['rubble'],asp:['rubble'],toc:['rubble']},   // 터에 들일 수 없는 땅(물·건물은 늘). 넓혀 찾을 때(높이차 두 배~)는 지휘소만 잔해 터도 쓴다
  wallK:['wall','cwall','hedge','bocage'],        // 치우지 않는 담장·울타리: 터 안에 있으면 안 된다
  obsH:.5,tgtH:.7,
  maskW:{toc:6,fbat:6,farp:5,asp:2},              // 가림 점수 무게(보급소는 트럭이 드나드는 보급소 곁이 먼저)                                 // 적 관측자 눈높이(층), 시설 높이(천막·포·헬기 동체)
};
/* 소품을 칸별로 묶어 둔다(담장·울타리 / 치울 차·나무). 소품이 바뀌면 다시 묶는다 */
function sitePB(){const v=(G.propV||0)+':'+(G.props?G.props.length:0);if(G._sitePB&&G._sitePB.v===v&&G._sitePB.g===G)return G._sitePB;
  const W=new Map(),O=new Map();for(const q of G.props||[]){if(!(q.x>=0&&q.z>=0&&q.x<N&&q.z<N))continue;const i=Math.floor(q.z)*N+Math.floor(q.x);const M=SITE.wallK.includes(q.k)?W:O;let a=M.get(i);if(!a)M.set(i,a=[]);a.push(q);}
  const P={v,g:G,W,O};Object.defineProperty(G,'_sitePB',{value:P,writable:true,configurable:true,enumerable:false});return P;}
const siteHalf=k=>{const d=FORT[k];return Math.max(d.len,d.w)/2+SITE.pad;};
/* 터 검사: 통과하면 지면 높이차(층), 아니면 -1 */
function siteFoot(k,x,z,flatMul,self){const h=siteHalf(k),bad=(k==='toc'&&flatMul>=2)?[]:SITE.bad[k]||[];let lo=1e9,hi=-1e9;
  const n=Math.max(2,Math.ceil(h*2/.22));
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const px=x-h+2*h*i/n,pz=z-h+2*h*j/n;if(px<0||pz<0||px>=N||pz>=N)return -1;
    const t=G.map[Math.floor(pz)][Math.floor(px)];if(t.t==='bldg'||t.t==='water'||bad.includes(t.t))return -1;
    const e=typeof elAt==='function'?elAt(px,pz):0;if(e<lo)lo=e;if(e>hi)hi=e;}
  const dh=hi-lo;if(dh>(SITE.flat[k]||.8)*(flatMul||1))return -1;
  if(typeof navCost==='function'&&navCost('inf',x,z)<=0)return -1;
  {const PB=sitePB();for(let r=Math.floor(z-h-.05);r<=Math.floor(z+h+.05);r++)for(let c=Math.floor(x-h-.05);c<=Math.floor(x+h+.05);c++){const a=PB.W.get(r*N+c);if(a)for(const q of a)if(Math.abs(q.x-x)<h+.05&&Math.abs(q.z-z)<h+.05)return -1;}}
  for(const f of G.forts||[]){if(!f.base||f===self)continue;const hf=FORT[f.k]?siteHalf(f.k):.5;if(Math.abs(f.x-x)<h+hf&&Math.abs(f.z-z)<h+hf)return -1;}   // 다른 기지 시설(어느 세력이든)과 겹치지 않게
  return dh;}
/* 적이 오는 쪽: 우리가 아는 적 부대·적 거점·적 출발 지역. 겹치는 방향은 하나로 */
function siteThreats(n,x,z){const P=[];
  for(const e of G.units||[]){if(e.nat===n||UT[e.type].fly||(G.fog&&typeof seen==='function'&&!seen(e,n)))continue;const d=Math.hypot(e.x-x,e.z-z);if(d<14)P.push([e.x,e.z,d]);}
  for(const o of G.objs||[]){const w=G.map[o.r]&&G.map[o.r][o.c];if(!w||w.owner==null||w.owner===n)continue;const d=Math.hypot(o.c+.5-x,o.r+.5-z);if(d<16)P.push([o.c+.5,o.r+.5,d+2]);}
  for(const m of G.order||[]){if(m===n||!G.nats[m]||!G.nats[m].alive)continue;const zc=[[1,N/2],[N-1,N/2],[N/2,1],[N/2,N-1]][m];if(zc)P.push([zc[0],zc[1],Math.hypot(zc[0]-x,zc[1]-z)+6]);}
  P.sort((a,b)=>a[2]-b[2]);const B=[];
  for(const p of P){const dx=p[0]-x,dz=p[1]-z,L=Math.hypot(dx,dz);if(L<.3)continue;const b=[dx/L,dz/L,p[2]];if(B.some(q=>q[0]*b[0]+q[1]*b[1]>.94))continue;B.push(b);if(B.length>=4)break;}
  {const dx=N/2-x,dz=N/2-z,L=Math.hypot(dx,dz);if(L>1.5&&B.length<5&&!B.some(q=>q[0]*dx/L+q[1]*dz/L>.94))B.push([dx/L,dz/L,L]);}   // 지도 가운데(싸움터) 쪽은 늘 본다
  if(!B.length)B.push([1,0,N]);
  return B;}
/* 가림 정도 0~1: 적 쪽 세 갈래(정면·좌우 25°) 3·5.5·9·12.5칸 거리(보병 시야 14칸 안)의 땅 위 관측자에게서 시설이 안 보이는 비율 */
function siteMask(n,x,z,B){B=B||siteThreats(n,x,z);let tot=0,hid=0;const cx=Math.floor(x)+.5,cz=Math.floor(z)+.5;   // 시설 자리와 그 칸 가운데(게임이 '보이는 칸'을 재는 점) 둘 다 가려야 한다
  for(const b of B){const w=b===B[0]?1.5:1;
    for(const a of [-.44,0,.44]){const ca=Math.cos(a),sa=Math.sin(a);const ux=b[0]*ca-b[1]*sa,uz=b[0]*sa+b[1]*ca;
      for(const d of [3,5.5,9,12.5]){const ox=x+ux*d,oz=z+uz*d;if(ox<0||oz<0||ox>=N||oz>=N)continue;
        tot+=w;if(!losPt(ox,oz,SITE.obsH,x,z,SITE.tgtH)&&!losPt(ox,oz,SITE.obsH,cx,cz,SITE.tgtH))hid+=w;}}}
  return tot?hid/tot:1;}
/* 칸 경계까지 반 칸 간격 후보 */
function siteCands(cx,cz,R0,R1){const o=[];for(let z=Math.max(.5,Math.round((cz-R1)*2)/2);z<=Math.min(N-.5,cz+R1);z+=.5)for(let x=Math.max(.5,Math.round((cx-R1)*2)/2);x<=Math.min(N-.5,cx+R1);x+=.5){const d=Math.hypot(x-cx,z-cz);if(d>=R0&&d<=R1)o.push([x,z,d]);}return o;}
/* 시설별 터 점수(작을수록 좋음). 가림 정도는 앞선 후보에만 계산한다(시야선이 비싸서) */
function siteRough(n,k,x,z,used,dh){const t=G.map[Math.floor(z)][Math.floor(x)];let s=dh*1.5;
  if(used.some(p=>Math.hypot(p.x-x,p.z-z)<BASE.sep))s+=60;
  if(t.t==='road')s+=k==='toc'?1.2:1.6;                        // 길은 비워 둔다: 곧은 길은 멀리서 훤히 보이고 차가 지나야 한다
  else if(k==='toc'&&[[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>inb(Math.floor(z)+a,Math.floor(x)+b)&&G.map[Math.floor(z)+a][Math.floor(x)+b].t==='road'))s-=.4;   // 지휘소는 길 곁(차량 드나듦)
  if(t.t==='park'&&!t.yard)s+=k==='toc'?-.3:k==='farp'?2.5:1.2; // 숲: 지휘소는 나무 아래 숨고, 헬기·포는 나무를 베어야 한다
  const h=siteHalf(k)+.9;let tall=0,near=0;
  for(let r=Math.floor(z-h);r<=Math.floor(z+h);r++)for(let c=Math.floor(x-h);c<=Math.floor(x+h);c++){if(!inb(r,c))continue;const w=G.map[r][c];if(w.t!=='bldg')continue;near++;tall=Math.max(tall,bldgH(w));}
  if(k==='farp')s+=Math.max(0,tall-3)*.45;                      // 헬기 진입로: 바로 곁 높은 건물은 장애물
  if(k==='toc'&&near)s-=.5;                                      // 지휘소: 건물 그늘(골목 마당)에 붙인다
  {const R=k==='farp'?siteHalf(k)+.3:.5,w=k==='farp'?.25:.4;const PB=sitePB();for(let r=Math.floor(z-R);r<=Math.floor(z+R);r++)for(let c=Math.floor(x-R);c<=Math.floor(x+R);c++){const a=PB.O.get(r*N+c);if(a)for(const q of a)if(Math.abs(q.x-x)<R&&Math.abs(q.z-z)<R)s+=w;}}   // 헬기장은 회전날개 둘레까지 빈 곳   // 치울 차·나무가 적은 빈터
  return s;}
function sitePick(n,k,C,used,flatMul,extra,top){const L=[];
  for(const [x,z,d] of C){const dh=siteFoot(k,x,z,flatMul);if(dh<0)continue;L.push({x,z,s:siteRough(n,k,x,z,used,dh)+(extra?extra(x,z,d):0)});}
  if(!L.length)return null;L.sort((a,b)=>a.s-b.s);const H=L.slice(0,48);
  for(const p of H){const B=siteThreats(n,p.x,p.z);const m=siteMask(n,p.x,p.z,B);p.mask=m;p.s+=(1-m)*(SITE.maskW[k]??6);
    if(B[0]&&B[0][2]<3)p.s+=8;                                   // 적이 3칸 안이면 너무 앞이다
    p.s+=baseRnd()*.3;}
  H.sort((a,b)=>a.s-b.s);
  if(top){const T=H.slice(0,top);return T[Math.floor(baseRnd()*T.length)];}
  return H[0];}
/* 출발 지역(후방) 자리: 탄약 보급소, 그리고 거점 곁에 터가 없을 때의 대체 자리 */
function baseSpot(n,k,used){const dp=typeof depotOf==='function'?depotOf(n):null;const cp=typeof ccpOf==='function'?ccpOf(n):null;
  const want={toc:.72,fbat:.2,farp:.5}[k];
  const Z=[];for(let z=.5;z<=N-.5;z+=.5)for(let x=.5;x<=N-.5;x+=.5){const r=Math.floor(z-.01),c=Math.floor(x-.01);if(inZone(n,Math.floor(z),Math.floor(x))||inZone(n,r,c))Z.push([x,z,0]);}
  if(!Z.length)return null;
  const ex=(x,z)=>{let s=0;
    if(k==='asp'){if(!dp)return 1e9;const d=Math.hypot(dp.x-x,dp.z-z);s+=d<.5?3:d;}   // 보급소 바로 곁
    else{const r=Math.floor(z),c=Math.floor(x);const backW=k==='fbat'?.25:k==='toc'?.45:.65;s+=Math.abs(baseAlong(n,r,c)-(want??.5))*N*.45+baseBack(n,r,c)*backW;
      if(dp&&Math.hypot(dp.x-x,dp.z-z)<1.5)s+=8;if(cp&&Math.hypot(cp.x-x,cp.z-z)<1.5)s+=8;}
    return s;};
  for(const fm of [1,2,3.5]){const p=sitePick(n,k,Z,used,fm,ex);if(p&&p.s<500)return {x:p.x,z:p.z,inBldg:0,mask:p.mask};}
  return null;}
/* 거점 곁 전진 자리: 점령한 거점 둘레, 거점보다 우리 쪽(적 반대편)이면서 가린 평지 */
function baseObjSpot(n,k,used){const objs=baseOwnedObjs(n);if(!objs.length)return null;
  const want={fbat:3.5,toc:2.2,farp:3}[k]??2.5;                 // 거점에서 떨어뜨릴 거리(칸): 포는 조금 더 뒤
  const rearW={toc:.08,farp:.08,fbat:.05}[k]??.06;              // 여러 거점을 가졌으면 우리 출발 지역에 가까운 뒤쪽 거점 곁을 고른다(지휘소·헬기장은 전선 바로 뒤에 두지 않는다)
  for(const [R1,fm] of [[6.5,1],[9,2]]){const C=[];
    for(const o of objs){const ox=o.c+.5,oz=o.r+.5;const B=siteThreats(n,ox,oz);const fx=B[0][0],fz=B[0][1];
      for(const [x,z,d] of siteCands(ox,oz,1.2,R1)){const fwd=((x-ox)*fx+(z-oz)*fz);C.push([x,z,Math.abs(d-want)*.5+Math.max(0,fwd)*.9+baseBack(n,Math.floor(z),Math.floor(x))*rearW]);}}
    const p=sitePick(n,k,C,used,fm,(x,z,e)=>e);if(p)return {x:p.x,z:p.z,inBldg:0,mask:p.mask};}
  return baseSpot(n,k,used);}
/* 진지 변환 자리: 지금 진지에서 1.5~6.5칸, 같은 규칙으로 고른 좋은 자리 여섯 곳 가운데 하나(적이 다음 자리를 짐작 못 하게) */
function baseScootSpot(n,f,others){const C=siteCands(f.x,f.z,1.6,6.5);
  for(const fm of [1,2]){const p=sitePick(n,'fbat',C,others,fm,null,6);if(p)return p;}
  const q=baseSpot(n,'fbat',others);return q;}
function baseInit(){G.base={};
  const maxObj=Math.max(1,(G.objs||[]).length);
  for(const n of G.order){if(!G.nats[n]||!G.nats[n].alive)continue;const used=[],B={};
    const pAsp=baseSpot(n,'asp',used);if(pAsp){used.push(pAsp);const f=baseMake(n,'asp',pAsp,1);B.asp={id:f.id,n:0};}
    for(const k of ['fbat','toc','farp']){const req=Math.min(maxObj,BASE.objUnlock[k]||1);B[k]={id:null,n:0,at:0,needObj:req};}
    if(Object.keys(B).length)G.base[n]=B;}
  bump();}
/* ---------- 매 틱 ---------- */
function baseTick(dt){if(BASE.off||!G||G.over||G.scn==='tut')return;if(!G.base){baseInit();baseRemember();return;}
  const t=G.time||0;
  for(const n in G.base){const B=G.base[n],nn=+n;const N2=G.nats[nn];if(!N2||!N2.alive)continue;
    for(const k in B){const S=B[k];const f=S.id!=null?(G.forts||[]).find(o=>o.id===S.id):null;
      if(!f){if(S.id!=null){S.id=null;S.at=t+BASE.down[k];S.lost=(S.lost||0)+1;baseLost(nn,k,S);}
        else if(t>=S.at){
          const req=BASE.objUnlock[k]?Math.min(Math.max(1,(G.objs||[]).length),BASE.objUnlock[k]):0;
          const owned=baseOwnedObjs(nn).length;
          if(req>0&&owned<req){S.needObj=req;continue;}
          S.needObj=0;
          const p=req>0?baseObjSpot(nn,k,baseOthers(nn,k)):baseSpot(nn,k,baseOthers(nn,k));
          if(p){const g=baseMake(nn,k,p,0);S.id=g.id;S.ruin=null;if(req>0&&(!isAI(nn)||!G.fog))L(`${natName(nn)} 거점 확보 — 전진 ${FORT[k].n} 설치 시작`);}else S.at=t+10;}continue;}
      // 다시 세우기: 후방 근무 병력이 스스로(우리 공병이 곁에 있으면 두 배)
      if(f.inBldg){const br=Math.floor(f.z),bc=Math.floor(f.x);if(!inb(br,bc)||G.map[br][bc].t!=='bldg'){baseRemember();fortRemove(f,'blast');continue;}}
      if(f.prog<1){const eng=G.units.some(u=>u.nat===nn&&u.type==='eng'&&Math.hypot(u.x-f.x,u.z-f.z)<1.5);
        f.prog=Math.min(1,f.prog+dt/FORT[k].bt*(eng?2:1));if(f.prog>=1){G.fortV=(G.fortV||0)+1;G.fortNV=(G.fortNV||0)+1;if(!isAI(nn)||!G.fog)L(`${natName(nn)} ${FORT[k].n} 다시 운용`);if(typeof tacN==='function')tacN('baseRebuilt');bump();}}
      // 진지 변환이 끝나면 새 자리로
      if(f.mv&&f.mv<=t&&f.mvTo){f.x=f.mvTo.x;f.z=f.mvTo.z;if(f.mvTo.inBldg!=null)f.inBldg=f.mvTo.inBldg;if(!f.inBldg){baseClear(f.x,f.z,siteHalf(f.k));baseCut(f.x,f.z,f.k);}f.mv=0;f.mvTo=null;G.fortV=(G.fortV||0)+1;bump();}}}
  baseRaid(dt);baseRemember();
  if((G._bsT||0)<=t){G._bsT=t+.5;baseC2Slow();}}
function baseOthers(n,k){const B=G.base[n],o=[];for(const j in B){if(j===k)continue;const f=baseF(n,j);if(f)o.push(f);}
  const S=B[k];if(S&&S.ruin)o.push(S.ruin);return o;}
function baseLost(n,k,S){const f0=S._last||null;if(f0)S.ruin={x:f0.x,z:f0.z};if(typeof tacN==='function')tacN('baseLost_'+k);
  if(k==='asp'&&f0)aspCook(n,f0);
  if(k==='farp'&&f0&&FXH.boom)try{FXH.boom(f0.x,f0.z,0,false,{pw:1.6});}catch(e){}
  if(!isAI(n)||!G.fog||n===G.viewer)L(`${natName(n)} ${FORT[k].n} 피격·파괴 — ${BASE.down[k]}초 뒤 다른 자리에 다시 세움`);
  if(typeof voxEv==='function')try{voxEv('baseLost',{nat:n,k});}catch(e){}}
/* 탄약 보급소 유폭: 몇 초에 걸쳐 여러 번 터진다 */
function aspCook(n,f){const [R,K]=BASE.aspBoom;G.cook=G.cook||[];
  for(let i=0;i<K;i++){const a=Math.random()*6.283,r=Math.random()*.4;G.cook.push({x:f.x+Math.cos(a)*r,z:f.z+Math.sin(a)*r,t:(G.time||0)+.4+i*(.6+Math.random()*.9),big:i%2===0,by:f._by??null});}
  for(const u of G.units.slice()){if(UT[u.type].fly)continue;const d=Math.hypot(u.x-f.x,u.z-f.z);if(d>R)continue;harm(u,Math.max(1,Math.round(7*(1-d/R))),null,{kind:'blast',x:f.x,z:f.z,rad:.9});}
  fortBlast(f.x,f.z,R*.6,30);if(FXH.boom)try{FXH.boom(f.x,f.z,0,false,{pw:2.2});}catch(e){}}
// 부서지기 직전 자리를 기억해 둔다(fortRemove 뒤엔 없다)
function baseRemember(){if(!G.base)return;for(const n in G.base)for(const k in G.base[n]){const f=baseF(+n,k);if(f)G.base[n][k]._last={x:f.x,z:f.z,_by:f._by};}}
/* ---------- 적이 붙어 부수기(폭약) ---------- */
function baseRaid(dt){for(const f of G.forts||[]){if(!f.base)continue;let k=0,by=null;
    for(const u of G.units){if(u.nat===f.nat||UT[u.type].fly||u.pax||u.inV||u.sap)continue;if(Math.abs(u.x-f.x)>BASE.raidR||Math.abs(u.z-f.z)>BASE.raidR)continue;
      if(Math.hypot(u.x-f.x,u.z-f.z)>BASE.raidR||!hostile(u.nat,f.nat))continue;const t=UT[u.type];if(!(t.atk&&(t.atk.inf||t.atk.veh)))continue;
      k+=u.type==='eng'?BASE.raidK.eng:t.cls==='veh'?BASE.raidK.veh:BASE.raidK.inf;by=u;}
    if(!k)continue;if(G.units.some(u=>u.nat===f.nat&&!UT[u.type].fly&&UT[u.type].atk&&(UT[u.type].atk.inf>0)&&Math.hypot(u.x-f.x,u.z-f.z)<BASE.guardR))continue;
    f.hp-=k*dt;f._by=by.nat;if(f.hp<=0){baseRemember();fortRemove(f,'blast');if(typeof tacN==='function')tacN('baseRaid');}}}
/* ---------- 지휘소를 잃으면 AI 결심이 느려진다 ---------- */
function baseC2Slow(){for(const n of G.order){const N2=G.nats[n];if(!N2||!N2.alive||!aiRun(n)||!G.base[n]||!G.base[n].toc)continue;
    if(baseUp(n,'toc')){N2._bsA=N2.aiT;continue;}
    // aiT가 새로 맞춰졌으면(결심 한 번) 그만큼 더 기다리게
    if(N2.aiT!=null&&N2._bsA!=null&&N2.aiT>N2._bsA+.3){N2.aiT+=baseAlt(n)?BASE.aiSlow.alt:BASE.aiSlow.none;if(typeof tacN==='function')tacN('baseC2slow');}
    N2._bsA=N2.aiT;}}
/* ---------- 화력 지원이 시설을 따른다 ---------- */
let BASE_CUR=null;   // canSupport 중인 세력(SUP.off()는 세력을 모른다)
function baseSupOff(k){const n=BASE_CUR??(typeof G!=='undefined'&&G?G.viewer:null);if(n==null||!G||!G.base||!G.base[n])return false;
  const fk=BASE_SUP[k];if(fk&&G.base[n][fk]&&!baseUp(n,fk))return true;
  if(k==='air'&&jetFree(n)<=0)return true;return false;}
for(const k of ['arty','heli','gunship','air'])if(SUP[k]){const S=SUP[k],o=S.off;let d0=S.desc;S.off=()=>(o&&o())||baseSupOff(k);
  Object.defineProperty(S,'desc',{configurable:true,enumerable:true,get(){try{if(typeof G!=='undefined'&&G&&G.base&&G.viewer!=null&&G.base[G.viewer]){const fk=BASE_SUP[k];
      if(fk&&G.base[G.viewer][fk]&&!baseUp(G.viewer,fk))return baseWhy(G.viewer,fk);if(k==='air'){const j=jetFree(G.viewer);return j>0?`${d0} · 출격 가능 ${j}대`:`전투기 재무장 중 ${jetWait(G.viewer)}초`;}}}catch(e){}return d0;},set(v){d0=v;}});}
/* 전투기: 2대, 출격 뒤 재무장 90초 */
function jetFree(n){const J=G.nats[n]._jet||[];const t=G.time||0;return BASE.jets-J.filter(x=>x>t).length;}
function jetWait(n){const J=(G.nats[n]._jet||[]).filter(x=>x>(G.time||0));return J.length?Math.ceil(Math.min(...J)-(G.time||0)):0;}
regWrap('canSupport',6998,'base-sup',(next,n,kind,r,c)=>{const keep=BASE_CUR;BASE_CUR=n;try{return next(n,kind,r,c);}finally{BASE_CUR=keep;}});
regWrap('support',6998,'base-sup',(next,n,kind,r,c)=>{const ok=next(n,kind,r,c);if(!ok||BASE.off||!G.base||!G.base[n])return ok;const N2=G.nats[n],t=G.time||0;
  try{// 지휘소를 잃었으면 다음 화력 지원까지 더 오래
    if(G.base[n].toc&&!baseUp(n,'toc')&&kind!=='smoke'&&kind!=='flare'){const K=SUP[kind].cdK||'supT';const left=(N2[K]||t)-t;N2[K]=t+left*(baseAlt(n)?BASE.supCd.alt:BASE.supCd.none);if(typeof tacN==='function')tacN('baseSupSlow');}
    if(kind==='air'){N2._jet=(N2._jet||[]).filter(x=>x>t);N2._jet.push(t+BASE.jetTurn);}
    if(kind==='gunship'){const f=baseF(n,'farp');const g=G.units.filter(u=>u.nat===n&&u.type==='gunship').pop();if(f&&g&&g.air&&!g._bsF){g._bsF=1;g.x=f.x;g.z=f.z;g.r=Math.floor(f.z);g.c=Math.floor(f.x);}}
    if(kind==='arty'){const f=baseF(n,'fbat');if(f){f._sh=(f._sh||[]).filter(x=>t-x<BASE.scootT);f._sh.push(t);if(f._sh.length>=BASE.scootN)baseScoot(n,f);}}}
  catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return ok;});
/* 포병 사격: 지도 밖이 아니라 우리 화력진지에서 쏜다. 비행 시간 = 거리 */
regWrap('shellBarrage',6998,'base-fbat',(next,n,r,c,cnt,spread)=>{const f=!BASE.off&&G.base&&G.base[n]?baseF(n,'fbat'):null;if(!f)return next(n,r,c,cnt,spread);
  const L0=(G.shells||[]).length;next(n,r,c,cnt,spread);const tx=c+.5,tz=r+.5;
  const _fbCell=G.map[Math.floor(f.z)]&&G.map[Math.floor(f.z)][Math.floor(f.x)];const _fbH0=(f.inBldg&&_fbCell&&_fbCell.t==='bldg'&&typeof bldgH==='function')?bldgH(_fbCell)+.65:.25;
  for(const s of (G.shells||[]).slice(L0)){if(!s.off)continue;s.x0=f.x+(Math.random()-.5)*.2;s.z0=f.z+(Math.random()-.5)*.2;s.h0=_fbH0;const d=Math.hypot(s.x1-s.x0,s.z1-s.z0);s.T=1.4+d*.09;s.ap=Math.max(_fbH0+2.4+d*.4,2.4+d*.4);s.fb=f.id;}
  f.shotT=G.time||0;
  return;});
function baseScoot(n,f){const t=G.time||0;const others=baseOthers(n,'fbat');
  // 둘레 1.5~6.5칸의 가린 평지(건물 옥상은 쓰지 않는다)
  const pick=baseScootSpot(n,f,others);if(!pick)return;
  f.mv=t+BASE.scootMove;f.mvTo={x:pick.x,z:pick.z,inBldg:0};f._sh=[];if(typeof tacN==='function')tacN('baseScoot');
  if(!isAI(n)||!G.fog)L(`${natName(n)} 포병 화력진지 진지 변환(대포병 사격 회피) — ${BASE.scootMove}초`);}
/* 탄약 보급소가 없으면 보급소가 돌지 않는다: 출발 지역 탄약 보충·트럭 적재·보급소 정비로 늘어난 만큼을 되돌린다
   (보급소 자리는 그대로 둔다. 트럭이 돌아갈 곳을 잃지 않게. 트럭이 나눠 준 탄약은 그대로) */
regWrap('lgTick',6998,'base-asp',(next,dt)=>{if(BASE.off||!G.base)return next(dt);const down=[];for(const n in G.base)if(G.base[n].asp&&!baseUp(+n,'asp'))down.push(+n);
  if(!down.length)return next(dt);const snap=new Map();
  for(const u of G.units){if(!down.includes(u.nat)||UT[u.type].fly)continue;const s={};if(u.type==='sup')s.c=u.cargo;if(u.am!=null&&inZone(u.nat,u.r,u.c))s.a=u.am;
    if(UT[u.type].cls==='veh'&&atDepot(u)){s.h=u.hp;s.fx=u._fx;if(u.vd)s.vd={mob:u.vd.mob,gun:u.vd.gun,crew:u.vd.crew&&u.vd.crew.slice()};}snap.set(u,s);}
  try{return next(dt);}finally{for(const [u,s] of snap){
      if(s.c!=null&&u.cargo>s.c&&(inZone(u.nat,u.r,u.c)||atDepot(u)))u.cargo=s.c;
      if(s.a!=null&&u.am>s.a&&!G.units.some(o=>o.type==='sup'&&o.nat===u.nat&&o._srv&&o._srv.includes(u.id)))u.am=s.a;
      if(s.h!=null){if(u.hp>s.h)u.hp=s.h;u._fx=s.fx;if(s.vd&&u.vd){u.vd.mob=s.vd.mob;u.vd.gun=s.vd.gun;if(s.vd.crew)u.vd.crew=s.vd.crew;}}}}});
regHook('rtTick',6998,'base',dt=>{if(!G||!G.units||G.over)return;baseRemember();baseTick(dt);});
/* ---------- 작은 야전 시설도 건물 벽을 파고들지 않게 (2026-12-13) ----------
   지휘소(cpost)·구호소·탄약 집적소·벙커·차량 진지는 칸 가운데만 보고 놓아서, 건물 곁에 찍으면 천막이 벽 속에 박혔다.
   사람이 놓든 AI가 놓든 시설 터 네 귀퉁이까지 건물·물 칸이 아니어야 한다(참호·철조망·방벽처럼 길을 막는 선형 장애물은 벽에 붙여 막는 게 맞으니 그대로). */
const SITE_SMALL=new Set(['cpost','aid','ammo','bunker','vpos']);
{const _cp=fortCanPlace;fortCanPlace=function(n,k,x,z){const why=_cp(n,k,x,z);if(why||!SITE_SMALL.has(k)||!FORT[k])return why;
   const h=Math.max(FORT[k].len,FORT[k].w)/2+.03;
   for(const [a,b] of [[-h,-h],[h,-h],[-h,h],[h,h],[0,-h],[0,h],[-h,0],[h,0]]){const t=tileAt(x+a,z+b);if(!t)return '지도 가장자리에 너무 붙었습니다';
     if(t.t==='bldg')return '건물 벽에 너무 붙었습니다 — 조금 떨어진 빈 땅을 고르세요';if(t.t==='water')return '물가에 너무 붙었습니다';}
   return null;};}
/* AI 공성 계획(06j)의 지휘소·구호소·탄약 집적소: 계획한 자리 둘레 0.9칸 안에서 적 쪽에서 가장 가린 빈 땅으로 옮겨 짓는다
   (교리: 지휘소·구호소는 적 관측·직사에서 은폐된 곳 — 건물 뒤, 능선 뒤, 숲 속) */
const SITE_HIDE=new Set(['cpost','aid','ammo']);
/* sgWho(06j)가 고를 수 있는 병사가 (x,z) R칸 안에 하나라도 있나: sgWho의 거르기 조건보다 넓게(06c9의 건물 잔류 제외는 안 봄) 본다.
   false면 sgWho는 그 둘레 어느 자리에서도 null이다. sgWho 조건을 넓히면 여기도 같이 넓힐 것 */
function sgAnyWorker(n,x,z,k,R,need){for(const u of G.units){if(u.nat!==n||u.job||(u.path&&u.path.length)||u.brk||u.cqb||u.pax||u.post||u.hold&&!aiRun(n)||u.man)continue;
    if(need&&u.type!=='eng')continue;if(u.type==='sniper'||u.type==='mortar')continue;if(Math.hypot(u.x-x,u.z-z)>R)continue;if(!fortKinds(u.type).includes(k))continue;return true;}
  return false;}
if(typeof sgTry==='function'){const _st=sgTry;sgTry=function(n,k,x,z,R,need){if(BASE.off||!SITE_HIDE.has(k)||!inb(Math.floor(z),Math.floor(x)))return _st(n,k,x,z,R,need);
  let best=null,bs=-1;const B=siteThreats(n,x,z);
  // 성능: 지을 병사가 둘레에 아무도 없으면 어느 자리를 골라도 0(못 지음)이다 → 비싼 가림 계산(siteMask) 없이 같은 답
  if(!sgAnyWorker(n,x,z,k,R+1,need)){for(let a=-.9;a<=.91;a+=.3)for(let b=-.9;b<=.91;b+=.3){if(Math.hypot(a,b)>.95)continue;if(!fortCanPlace(n,k,x+a,z+b))return 0;}return _st(n,k,x,z,R,need);}
  for(let a=-.9;a<=.91;a+=.3)for(let b=-.9;b<=.91;b+=.3){const d=Math.hypot(a,b);if(d>.95)continue;const px=x+a,pz=z+b;if(fortCanPlace(n,k,px,pz))continue;
    const s=siteMask(n,px,pz,B)-d*.15;if(s>bs){bs=s;best=[px,pz];}}
  return best?_st(n,k,best[0],best[1],R,need):_st(n,k,x,z,R,need);};}
