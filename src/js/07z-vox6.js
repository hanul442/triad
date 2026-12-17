/* ===================== 작전 무전(07z-vox6): 작전 하달부터 이동·교전·후송·보급까지 자세한 무전 =====================
   "처음 시작할 때부터 어디로 이동해라, 이동하겠다 하고 작전 처음에 하달하는 게 들렸으면. 더 세세하고 자세하고 현실감 있게, 지금은 너무 복붙" (2026-12-04).
   07z-vox(사건 연결)·vox2(국군 문장표)·vox3(겁먹은 말투)·vox4(녹음 조각)·vox5(나라 말) 위에 얹는다.
   - 작전 개시: 대대가 중대(백호 6)에 5개 항 작전 명령(상황·임무·실행·전투근무지원·지휘 통신)을 내리고 중대가 복창한다.
     중대는 소대·분대·차량에 하나씩 임무를 준다(어디로·어느 쪽으로·몇 미터·어떻게, 공격개시선 통과 시 보고). 받은 부대는 복창한다.
     사람이 지휘하는 세력은 중대장이 곧 플레이어라서 소대·분대가 '출발 준비 완료'를 보고하고, 이동 명령은 플레이어가 내린다.
     내용은 실제 판에서 꺼낸다: AI 작전 계획(06i-plan)의 주공·조공·집결지, 아는 적, 거점, 보급소, 환자 집결점.
   - 이동 중 보고: 처음 출발한 부대는 공격개시선(LD) 통과, 먼 길은 반쯤에서 통제선(PL) 통과와 남은 거리, 도착하면 진지 점령과 경계 방향.
   - 교전·후송·보급 보고는 조각(머리말·내용·행동·맺음말)을 그때그때 조립한다: 방위·거리·층수·병종·수량·지명·호출부호를 끼운다.
     같은 문장이 연달아 나오지 않게 세력마다 최근 교신 12개와 겹치면 다른 조합을 고른다.
   - 고르기의 난수는 무전 전용(판 시드로 시작)이고 전투 결과에 쓰는 난수에는 손대지 않는다. 무전 지연은 없다(2026-11-09에 뺐다).
   - 나라 말 무전(07z-vox5)을 쓰는 세력은 새 교신(작전 명령·통과선 보고 등)을 건너뛴다(한국어가 끼어들지 않게). */
const VOX6={lang:'ko',hist:{},recent:12,opT:2.5,opMax:240,lead:4,pw:null};
/* 대대 호출부호: 세력마다 */
const VOX_BN=['독수리','천마','비룡','맹호'];
/* 통과선·통제선 이름(꽃), 암구호 낱말 */
const VOX6_LINE=['철쭉','진달래','개나리','무궁화','백합','목련','동백','국화'];
const VOX6_PW=['소나무','바람','강물','별빛','바위','들판','등대','파도','구름','단풍'];
/* 무전 전용 난수: 판 시드로 시작, 전투 쪽 난수와 따로 */
const V6R={s:12345,g:null};
function v6r(){if(typeof G!=='undefined'&&G&&V6R.g!==G){V6R.g=G;V6R.s=((G.seed|0)^0x6a09e667)>>>0||1;}
  let t=V6R.s=(V6R.s+0x6D2B79F5)>>>0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;}
const v6Of=a=>a[Math.floor(v6r()*a.length)];
/* 부대의 대대·중대·소대·분대 번호. 4계층 지휘(06h-org orgEch)가 있으면 그것을 먼저 쓴다 */
function voxEch(u){if(!u)return null;if(typeof orgEch==='function'){try{const e=orgEch(u);if(e)return e;}catch(x){}}if(u.ech&&u.ech.pl!=null)return u.ech;voxCsKo(u);const f=VOX_CS[u.type];const [p,s]=f&&f[0]==='sq'?voxPS(u._cs):[0,u._cs];
  return {bn:1,co:((u.nat%4)+4)%4+1,pl:p,sq:s};}
const voxBnKo=n=>(VOX_BN[n]||'상급')+' 6';
/* 받침 있으면 은/이/을/과, 없으면 는/가/를/와 */
function v6Jo(w,a,b){const ch=String(w).trim().slice(-1);if(/\d/.test(ch))return '2459'.includes(ch)?b:a;const c=ch.charCodeAt(0)-0xAC00;if(c<0||c>11171)return a;return c%28?a:b;}
/* 한 문장을 조각에서 조립: 칸마다 후보 배열(빈 문자열이면 그 칸을 뺀다) */
function v6Mix(parts,n){const out=new Set();const N=n||8;for(let i=0;i<N*3&&out.size<N;i++){const s=parts.map(p=>Array.isArray(p)?v6Of(p):p).filter(Boolean).join(' ').replace(/\s+([,.!?])/g,'$1').replace(/\s+/g,' ').trim().replace(/,$/,'.');if(s)out.add(s);}
  return [...out];}
/* 같은 사건에서 바로 전 말투를 피하고, 세력의 최근 교신과 같은 문장도 피한다 */
voxPick=function(k,list){if(!list||!list.length)return null;const n=VOX6.nat??0;const H=VOX6.hist[n]||[];const LT=VOX6.last=VOX6.last||{};const lk=n+'|'+k;
  const st=Math.floor(v6r()*list.length);let pick=-1,alt=-1;
  for(let j=0;j<list.length;j++){const q=(st+j)%list.length;const t=list[q];if(list.length>1&&(q===VOX_LAST[k]&&LT[lk]==null||t===LT[lk]))continue;if(alt<0)alt=q;if(!H.includes(t)){pick=q;break;}}
  const i=pick>=0?pick:alt>=0?alt:st;VOX_LAST[k]=i;LT[lk]=list[i];return list[i];};
function v6Rec(n,txt){const H=VOX6.hist[n]=VOX6.hist[n]||[];H.push(txt);if(H.length>VOX6.recent)H.shift();}
/* 거리·방향 말: '북동쪽 300미터' */
const v6Dm=(dx,dz)=>`${voxDirKo(dx,dz)}쪽 ${voxM(Math.hypot(dx,dz))}미터`;
/* 방위각(도, 북 0 시계 방향) 세 자리: 게임은 +z가 남쪽 */
const v6Az=(dx,dz)=>String(Math.round((((Math.atan2(dx,-dz)*180/Math.PI)%360)+360)%360/5)*5%360).padStart(3,'0');
const v6Veh=u=>u&&UT[u.type]&&UT[u.type].cls==='veh';
/* 바라보는 쪽 */
const v6Face=u=>{const f=(u.face||0)*Math.PI/180;return voxDirKo(Math.cos(f),Math.sin(f));};
/* 적이 있는 건물 층 */
function v6Floor(e){if(!e||!(e.fl>0))return '';const t=typeof tileAt==='function'?tileAt(e.x,e.z):null;return `${t&&t.obj!=null&&G.objs[t.obj]?G.objs[t.obj].name:'건물'} ${e.fl+1}층`;}
/* 적 무리: 같은 병종 가까이 몇인가, 보병은 규모로 */
function v6Size(e,n){let c=0;for(const x of G.units)if(x.nat===e.nat&&x.type===e.type&&Math.hypot(x.x-e.x,x.z-e.z)<4&&(n==null||seen(x,n)))c++;c=Math.max(1,c);
  if(v6Veh(e)||UT[e.type].fly)return `${c}대`;return c>=3?'소대 규모':c===2?'2개 분대':'분대 규모';}
/* 탄 종류 */
const v6Ammo=t=>({tank:'전차포탄',ifv:'기관포탄',bmp:'기관포탄',mg:'기관총탄',mortar:'박격포탄',mortv:'박격포탄',spg:'포탄',mlrs:'로켓',at:'대전차 로켓',atgm:'대전차 미사일',tb:'대전차 미사일',sniper:'저격탄',zu:'기관포탄',spaa:'기관포탄'})[t]||'소총탄';
/* 이동 방법 */
const v6How=u=>v6Veh(u)?['도로 따라','신속히','엄호받으며','대열 유지하고']:['건물 따라 엄폐하며','교대 약진으로','도로 양쪽으로 붙어서','신속히'];
/* 이 세력의 작전 정보(한 판에 한 번 정하고, 장소는 그때그때) */
function v6Op(n){G._v6=G._v6||{};if(G._v6[n])return G._v6[n];const L=VOX6_LINE.slice();const pick=()=>L.splice(Math.floor(v6r()*L.length),1)[0];
  const P=VOX6_PW.slice();const pw=[P.splice(Math.floor(v6r()*P.length),1)[0],P.splice(Math.floor(v6r()*P.length),1)[0]];
  return G._v6[n]={ld:pick(),pl:[pick(),pick()],pw,done:0,seq:[],said:new Set(),sub:[]};}
/* 목표 고르기: AI 작전 계획의 주공·조공, 없으면 남의 거점 중 가까운 것 */
function v6Tasks(n){const P=G.plan&&G.plan[n];const out={main:null,sup:null,asm:null};
  if(P&&P.T&&P.T.length){const m=typeof planMainOf==='function'?planMainOf(n):null;if(m){out.main=m;out.asm=m.asm||null;}
    out.sup=P.T.find(x=>x!==m&&x.k==='atk')||P.T.find(x=>x!==m&&x.k==='def')||null;}
  if(!out.main){const d=depotOf(n);const own=o=>{const c=cell(o.r,o.c);return c&&c.owner===n;};
    const L=(G.objs||[]).map((o,i)=>({o,i,d:Math.hypot(o.c+.5-d.x,o.r+.5-d.z)})).filter(q=>!own(q.o)).sort((a,b)=>a.d-b.d);
    if(L[0])out.main={k:'atk',x:L[0].o.c+.5,z:L[0].o.r+.5,obj:L[0].i,name:L[0].o.name};if(L[1])out.sup={k:'atk',x:L[1].o.c+.5,z:L[1].o.r+.5,obj:L[1].i,name:L[1].o.name};}
  return out;}
const v6TName=x=>x?(typeof planName==='function'?planName(x):x.name||'목표'):'목표';
/* 아는 적(처음엔 거의 없다): 병종 두 가지와 방향 */
function v6Enemy(n){const K=typeof tacKnown==='function'?tacKnown(n):[];const d=depotOf(n);
  if(K.length){const cnt={};let sx=0,sz=0;for(const e of K){const t=voxTn(e.ty);cnt[t]=(cnt[t]||0)+1;sx+=e.x;sz+=e.z;}const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([t])=>t);
    const cx=sx/K.length,cz=sz/K.length;return `적은 ${voxDirKo(cx-d.x,cz-d.z)}쪽 ${voxPlaceKo(cx,cz)} 일대에 ${top.join('·')} 위주로 약 ${K.length}개 부대 확인`;}
  // 아직 본 적 없음: 다른 세력 출발 지역 쪽으로 추정
  const F=(G.order||[]).filter(m=>m!==n&&G.nats[m]&&G.nats[m].alive!==false);if(!F.length)return '적 위치 미상';
  const e=depotOf(F[0]);return `적 주력은 ${voxDirKo(e.x-d.x,e.z-d.z)}쪽 ${voxPlaceKo(e.x,e.z)} 방향으로 추정, 규모 미상`;}
/* 임무를 받을 부대: 소대마다 앞 분대 하나, 전차·장갑차 하나씩, 최대 lead개 */
function v6Leads(n){const us=G.units.filter(u=>u.nat===n&&!UT[u.type].fly&&!UT[u.type].logi&&u.type!=='amb'&&!UT[u.type].ind);const out=[],pl=new Set(),ty=new Set();
  for(const u of us){if(out.length>=VOX6.lead)break;const f=VOX_CS[u.type];if(f&&f[0]==='sq'){const p=voxEch(u).pl;if(pl.has(p))continue;pl.add(p);out.push(u);}}
  for(const u of us){if(out.length>=VOX6.lead)break;if(out.includes(u)||ty.has(u.type))continue;ty.add(u.type);out.push(u);}return out;}
/* 부대가 가려는 곳: 길 끝, 계획 과제, 없으면 null */
function v6Dest(u){if(u.dest)return {x:u.dest[0],z:u.dest[1]};if(u.path&&u.path.length){const p=u.path[u.path.length-1];return {x:Array.isArray(p)?p[0]:p.x,z:Array.isArray(p)?p[1]:p.z};}
  const n=u.nat;if(u.pl&&typeof planTaskOf==='function'){const t=planTaskOf(n,'p'+u.pl);if(t){const q=typeof planPt==='function'?planPt(t):[t.x,t.z];return {x:q[0],z:q[1],t};}}
  return null;}

/* ---------- 새 교신 문장 ---------- */
Object.assign(VOX_P,{opq:1,opok:1,op1:1,op2:1,op3:1,op4:1,op5:1,oprb:1,opco:1,task:1,taskrb:1,ready:1,opgo:1,ld:1,pl:1,logi:1,resup:1,ambgo:1});
const V6_KEYS=new Set(['opq','opok','op1','op2','op3','op4','op5','oprb','opco','task','taskrb','ready','opgo','ld','pl','logi','resup','ambgo']);
/* 위에서 말하는 교신: 대대(opq, op1~5) / 중대(opco, task, opgo, ambgo) */
const V6_BN=new Set(['opq','op1','op2','op3','op4','op5']);
const V6_HQ=new Set(['opco','task','opgo']);
function v6Variants(k,o,c){const {cs,hq}=c;const n=o.nat??(o.u?o.u.nat:0);const bn=voxBnKo(n);const op=v6Op(n);
  switch(k){
    case 'opq':return v6Mix([[`${hq}, 여기는 ${bn}.`,`${hq}, ${bn}.`,`${hq} 나와라, 여기는 ${bn}.`],['작전 명령 하달한다.','작전 명령 하달하겠다.'],['받아 적을 준비 되었나?','감도 어떤가?','준비되면 알려라.'],'이상.']);
    case 'opok':return v6Mix([[`${bn}, 여기는 ${hq}.`,`${bn}, ${hq}.`],['감도 양호.','감도 좋음.','잘 들린다.'],['받아 적을 준비 완료.','하달 바람.','준비 완료.'],'이상.']);
    case 'op1':{const nb=(G.order||[]).filter(m=>m!==n&&G.nats[m]&&G.nats[m].alive!==false);const d=depotOf(n);
      const side=nb.length>1?`인접 부대 ${voxHqName(nb[1])}${v6Jo(voxHqName(nb[1]),'은','는')} ${voxDirKo(depotOf(nb[1]).x-d.x,depotOf(nb[1]).z-d.z)}쪽에서 작전 중.`:'';
      return v6Mix([[`${hq}, ${bn}.`,`${hq}, 여기는 ${bn}.`],['1항, 상황.','첫째, 상황.'],`${v6Enemy(n)}.`,[side,''],['건물마다 저격 주의.','측방 경계 철저.',''],'이상.']);}
    case 'op2':{const T=v6Tasks(n);const m=v6TName(T.main);
      return v6Mix([[`${hq}, ${bn}.`,`${hq}, 여기는 ${bn}.`],['2항, 임무.','둘째, 임무.'],[`${hq.replace(/ 6$/,'')} 중대는 지금 부로 ${m}${v6Jo(m,'을','를')} 확보한다.`,`${hq.replace(/ 6$/,'')} 중대는 H시 지금, ${m}${v6Jo(m,'을','를')} 공격, 확보한다.`],
        ['확보 후 역습에 대비하라.','확보 후 진지 강화.','목표 확보 후 보고하라.'],'이상.']);}
    case 'op3':{const T=v6Tasks(n);const m=v6TName(T.main),s=T.sup?v6TName(T.sup):null;const a=T.asm?voxPlaceKo(T.asm[0],T.asm[1]):null;const d=depotOf(n);
      const dir=T.main?`${voxDirKo(T.main.x-d.x,T.main.z-d.z)}쪽`:'정면';
      return v6Mix([[`${hq}, ${bn}.`,`${hq}, 여기는 ${bn}.`],['3항, 실행.','셋째, 실행.'],`주공 ${m}, ${dir}으로.`,s?[`조공 ${s}.`,`조공은 ${s} 견제.`]:'',a?`집결지 ${a}.`:'',
        `공격개시선 ${op.ld}, 통제선 ${op.pl[0]}, ${op.pl[1]}.`,['포병은 공격 준비 사격 실시.','화력 지원은 요청 시 즉각.',''],'이상.']);}
    case 'op4':{const D=depotOf(n),C=typeof ccpBase==='function'?ccpBase(n):null;const amb=G.units.filter(u=>u.nat===n&&u.type==='amb').length,sup=G.units.filter(u=>u.nat===n&&u.type==='sup').length;
      return v6Mix([[`${hq}, ${bn}.`,`${hq}, 여기는 ${bn}.`],['4항, 전투근무지원.','넷째, 전투근무지원.'],`탄약 보급소 ${voxPlaceKo(D.x,D.z)}.`,C?`환자 집결점 ${voxPlaceKo(C.x,C.z)}.`:'',
        amb?`구급차 ${amb}대 대기.`:'',sup?`보급차 ${sup}대, 요청하면 간다.`:'','이상.']);}
    case 'op5':return v6Mix([[`${hq}, ${bn}.`,`${hq}, 여기는 ${bn}.`],['5항, 지휘 및 통신.','다섯째, 지휘 통신.'],['지휘소는 현 위치.','대대 지휘소 현 위치 유지.'],['호출부호 변동 없음.','주파수 변동 없음.'],`암구호 ${op.pw[0]}, 답 ${op.pw[1]}.`,['질문 있나?','이상 하달 끝, 질문 있나?'],'이상.']);
    case 'oprb':{const T=v6Tasks(n);const m=v6TName(T.main);
      return v6Mix([[`${bn}, 여기는 ${hq}.`,`${bn}, ${hq}.`],'복창.',`목표 ${m}, 공격개시선 ${op.ld}.`,`암구호 ${op.pw[0]}, ${op.pw[1]}.`,['질문 없음.','이상 없음.'],['실시하겠음.','지금 실시.'],'끝.']);}
    case 'opco':{const T=v6Tasks(n);const m=v6TName(T.main);
      return v6Mix([['전 소대,','전 부대,'],`여기는 ${hq}.`,['작전 명령 하달.','대대 명령 받았다.'],`목표 ${m}, 공격개시선 ${op.ld}.`,isAI(n)?['각 소대 임무 하달한다.','부대별로 임무 준다.','지금부터 각자 임무 하달.']:['각 부대는 내 명령 대기.','임무는 개별 하달한다.'],'이상.']);}
    case 'task':{const u=o.u,D=o.d;const how=v6How(u);
      if(!D)return v6Mix([[`${cs}, 여기는 ${hq}.`,`${cs}, ${hq}.`],['현 위치에서 공격 대기.','현 위치 대기, 명령 기다려라.','현 위치에서 사주 경계.'],['출발 준비되면 보고하라.','준비 상태 보고하라.'],'이상.']);
      const dx=D.x-u.x,dz=D.z-u.z,pl=voxPlaceKo(D.x,D.z);
      return v6Mix([[`${cs}, 여기는 ${hq}.`,`${cs}, ${hq}.`,`${cs} 나와라, 여기는 ${hq}.`],[`${pl}까지 ${v6Dm(dx,dz)} 이동하라.`,`${pl}${vxRo6(pl)} 이동, ${v6Dm(dx,dz)}.`,`방위각 ${v6Az(dx,dz)}, ${pl}까지 ${voxM(Math.hypot(dx,dz))}미터 전진하라.`],
        [`${v6Of(how)}.`,''],[`공격개시선 ${op.ld} 통과 시 보고.`,'도착하면 보고하라.',`통제선 ${op.pl[0]} 통과 시 보고하라.`],'이상.']);}
    case 'taskrb':{const u=o.u,D=o.d;
      if(!D)return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],['복창, 현 위치 공격 대기.','알았음, 현 위치 대기.'],['출발 준비 완료.','인원·장비 이상 무, 준비 완료.'],'끝.']);
      const dx=D.x-u.x,dz=D.z-u.z,pl=voxPlaceKo(D.x,D.z);
      return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],'복창,',[`${pl}까지 ${voxDirKo(dx,dz)}쪽 이동,`,`${pl} 방향 ${voxM(Math.hypot(dx,dz))}미터,`,`방위각 ${v6Az(dx,dz)}, ${pl},`],
        [`공격개시선 ${op.ld} 통과 시 보고.`,'도착 시 보고.'],['실시하겠음.','지금 출발한다.','이동 개시.'],['끝.','']]);}
    case 'ready':return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],['출발 준비 완료.','준비 완료.','인원·장비 이상 무.'],[`현 위치 ${c.place}.`,''],['명령 대기 중.','명령 바람.'],['이상.','끝.']]);
    case 'opgo':{const T=v6Tasks(n);const m=v6TName(T.main);const own=!isAI(n);
      return v6Mix([['전 부대,','전 소대,'],`여기는 ${hq}.`,own?['명령에 따라 기동하라.','지금부터 내 명령에 따라 움직인다.']:['작전 개시.','H시, 지금.'],own?'':[`공격개시선 ${op.ld} 넘어가라.`,`${m}${vxRo6(m)} 전진.`],['행운을 빈다.','몸 낮추고 가라.',''],'끝.']);}
    case 'ld':return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],[`공격개시선 ${op.ld} 통과.`,`지금 ${op.ld} 통과.`,`${op.ld} 넘었다.`],[`현재 ${c.place}.`,''],['계속 전진한다.','이상 없음, 전진 중.','적 접촉 없음.'],['이상.','']]);
    case 'pl':{const u=o.u,D=o.d;const rest=D?voxM(Math.hypot(D.x-u.x,D.z-u.z)):null;const pl=op.pl[o.i||0]||op.pl[0];
      return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],[`통제선 ${pl} 통과.`,`${pl} 도착, 계속 간다.`],rest?[`목표까지 ${rest}미터.`,`남은 거리 ${rest}미터.`]:'',
        [`현재 ${c.place}.`,''],[o.foe?'전방에 적 움직임.':'적 접촉 없음.',''],'이상.']);}
    case 'logi':{const s=o.s,e=o.e;const t=voxCsKo(e);
      return v6Mix([[`${t}, 여기는 ${voxCsKo(s)}.`,`${t}, ${voxCsKo(s)}.`],s.type==='fuel'?['급유 나간다.','기름 싣고 간다.','유조차 출발.']:['보급 나간다.','탄약 싣고 간다.','보급 출발.'],[`${v6Dm(e.x-s.x,e.z-s.z)}.`,''],['뒤쪽에서 받아라.','만날 곳은 너희 뒤쪽.',''],'이상.']);}
    case 'resup':{const u=o.u;return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],['탄약 보급 받았음.','재보급 완료.','탄약 수령 완료.'],[`${v6Ammo(u.type)} 충분.`,'탄약 양호.'],['임무 복귀한다.','다시 전진한다.','현 위치 사수.'],['끝.','']]);}
    case 'ambgo':{const a=o.a,p=o.p,ak=voxCsKo(a);const d=voxM(Math.hypot(p[0]-a.x,p[1]-a.z));
      return v6Mix([[`${o.cs}, 여기는 ${ak}.`,`${o.cs}, ${ak}.`],['지금 출발.','환자 받으러 간다.','후송 간다.'],[`${d}미터, 곧 도착.`,`${voxPlaceKo(p[0],p[1])}까지 ${d}미터.`],['연막 준비하라.','환자 길가로 옮겨라.','도착하면 연막.'],'이상.']);}}
  return null;}
const vxRo6=w=>typeof vxRo==='function'?vxRo(w):'으로';

/* ---------- 있던 교신을 조립식으로 더 자세하게 ---------- */
function v6Rich(k,o,c){const {cs,hq}=c;const u=o.u;
  switch(k){
    case 'order':{if(o.kind!=='move'||o.x==null||!u)return null;const dx=o.x-u.x,dz=o.z-u.z;if(Math.hypot(dx,dz)<1)return null;const who=o.more?`${cs} 외 ${o.more}개 부대`:cs;
      return v6Mix([[`${who}, 여기는 ${hq}.`,`${who}, ${hq}.`,`${who} 나와라, 여기는 ${hq}.`],[`${c.place}까지 ${v6Dm(dx,dz)} 이동하라.`,`${c.place}${vxRo6(c.place)} 이동, ${v6Dm(dx,dz)}.`,`방위각 ${v6Az(dx,dz)}, ${c.place}까지 전진하라.`],
        [`${v6Of(v6How(u))}.`,''],['도착하면 보고.','도착 보고하라.',''],['이상.','감도 어떤가, 이상.']],10);}
    case 'ack':{const O=u&&u._v6o;
      if(o.kind==='move'&&O&&O.x!=null){const dx=O.x-u.x,dz=O.z-u.z,pl=voxPlaceKo(O.x,O.z);
        return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`,`여기는 ${cs},`],['복창,','알았음,',''],[`${pl}까지 ${voxDirKo(dx,dz)}쪽 이동.`,`${pl} 방향 ${voxM(Math.hypot(dx,dz))}미터.`,`${pl}${vxRo6(pl)} 간다.`],['실시하겠음.','지금 출발.','이동 개시.'],['끝.','']],10);}
      if(o.kind==='atk'&&O&&O.tgt){const t=O.tgt,tk=voxTn(t.type);
        return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`,`여기는 ${cs},`],[`적 ${tk} 확인.`,`${voxDirKo(t.x-u.x,t.z-u.z)}쪽 적 ${tk}, 표적 확인.`,`표적 ${tk}, ${voxM(Math.hypot(t.x-u.x,t.z-u.z))}미터.`],['사격 개시.','교전 개시.','실시하겠음.'],['끝.','']],10);}
      return null;}
    case 'contact':{const e=o.e;if(!e||!u)return null;const dx=e.x-u.x,dz=e.z-u.z,m=voxM(Math.hypot(dx,dz)),tk=voxTn(e.type),sd=voxSide(o.f0,dx,dz),fl=v6Floor(e),sz=v6Size(e,u.nat);
      return v6Mix([[`적 출현! ${hq}, 여기는 ${cs}.`,`${hq}, ${cs}, 접적!`,`긴급, 긴급. ${hq}, ${cs}.`,`${cs}, 교전!`],[`적 ${tk} ${sz},`,`적 ${tk},`],
        fl?[`${fl},`,`${fl} 창문,`]:'',[`${sd} ${m}미터.`,`${voxDirKo(dx,dz)}쪽 ${m}미터.`,`${voxDirKo(dx,dz)}쪽 ${m}미터, 좌표 ${voxGrid(e.x,e.z)}.`],['교전 중.','응사 중.','엄폐 후 응사 중.','제압 사격 실시.'],['이상.','지원 바람, 이상.','']],10);}
    case 'spot':{const e=o.e;if(!e||!u||UT[e.type].fly)return null;const dx=e.x-u.x,dz=e.z-u.z,tk=voxTn(e.type),sz=v6Size(e,u.nat),ak=voxAct(e),g=voxGrid(e.x,e.z);
      return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`,`주의, 주의. ${hq}, ${cs}.`],['적 상황 보고.','적 발견.',''],`적 ${tk} ${sz},`,[`${ak},`,''],[`좌표 ${g},`,`${v6Dm(dx,dz)},`],['시간 현재.','지금 관측 중.',''],['이상.','대전차 화기 요청, 이상.','']],10);}
    case 'cas':{if(!u)return null;const w=o.hw||0,d=o.kia||0;const pk=[w?`부상 ${w}명`:'',d?`전사 ${d}명`:''].filter(Boolean).join(', ');
      const st=w?['응급 처치 중.','지혈대 감았다.','엄폐물 뒤로 끌어냈다.']:[''];
      return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`,w?'위생병! 위생병!':`${hq}, ${cs}.`],['사상자 보고,',''],`${pk}.`,[`현 위치 ${c.place}.`,''],st,w?['후송 요청.','후송 바람.','']:['임무 계속.','계속 싸운다.','전투 가능.'],['이상.','']],10);}
    case 'ammo':{if(!u||typeof amOf!=='function'||typeof amMax!=='function'||!amMax(u))return null;const pc=Math.max(5,Math.round(amOf(u)/amMax(u)*20)*5);const D=depotOf(u.nat);
      return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],[`${v6Ammo(u.type)} ${pc}% 남음.`,`탄약 부족, ${v6Ammo(u.type)} ${pc}%.`,`${v6Ammo(u.type)} 떨어져 간다.`],[`현 위치 ${c.place}.`,''],['보급 요청.','보급차 보내라.',`${voxPlaceKo(D.x,D.z)} 보급소에서 보내 달라.`],['이상.','']],10);}
    case 'kill':{const e=o.e;if(!e||!u)return null;const tk=voxTn(e.type),dx=e.x-u.x,dz=e.z-u.z;if(UT[e.type].fly)return null;const veh=v6Veh(e);const kn=(u.kills||0)+1;
      return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`,veh?'명중, 명중!':`${cs},`],veh?[`적 ${tk} 격파.`,`적 ${tk} 1대 파괴.`,`적 ${tk} 불탄다.`]:[`적 ${tk} 제압.`,`적 ${tk} 무력화.`],
        [`${v6Dm(dx,dz)}.`,''],[kn>1?`누적 ${kn}.`:'',''],['다음 표적 탐색 중.','계속 교전.','전방 경계.',''],['이상.','']],10);}
    case 'inpos':{if(!u)return null;return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],[`${c.place} 도착.`,`${c.place}, 위치 도착.`],['진지 점령.','진지 점령 완료.','엄폐 위치 잡았다.'],[`${v6Face(u)}쪽 경계 중.`,`사계 ${v6Face(u)}쪽 확보.`,''],['명령 대기.','이상 없음.',''],['이상.','']],10);}}
  return null;}
{const _vv=voxVariants;voxVariants=function(k,o,c){try{const a=V6_KEYS.has(k)?v6Variants(k,o,c):v6Rich(k,o,c);if(a&&a.length)return a;}catch(e){}return _vv(k,o,c);};}
/* 누가 말하나·한국어만·최근 교신 기록 */
{const _vl=voxLine;voxLine=function(k,o){const n=o.nat??(o.u?o.u.nat:0);VOX6.nat=n;
  if(V6_KEYS.has(k)&&typeof voxLang==='function'&&voxLang(n)!=='ko')return null;
  const r=_vl(k,o);if(!r)return r;if(V6_KEYS.has(k)){if(V6_BN.has(k))r.who=r.whoKo=voxBnKo(n);else if(V6_HQ.has(k))r.who=r.whoKo=voxHqKo(n);else if(k==='logi')r.who=r.whoKo=voxCsKo(o.s);else if(k==='ambgo')r.who=r.whoKo=voxCsKo(o.a);}
  if(r.txt)v6Rec(n,r.txt);return r;};}
for(const k of ['opq','op1','op2','op3','op4','op5','opco','task','opgo'])VOX_HQ_SAYS.add(k);
if(typeof VOX3_HQ!=='undefined')for(const k of ['opq','op1','op2','op3','op4','op5','opco','task','opgo','opok','oprb','logi','ambgo'])VOX3_HQ.add(k);
Object.assign(VOX_R,{opq:'hq',opok:'ack',op1:'hq',op2:'hq',op3:'hq',op4:'hq',op5:'hq',oprb:'ack',opco:'hq',task:'hq',taskrb:'ack',ready:'ack',opgo:'hq',ld:'ack',pl:'ack',logi:'support',resup:'ack',ambgo:'casualty'});

/* ---------- 작전 하달 순서: 무전망이 비면 하나씩 ---------- */
/* 이 판에서 누가 길게 듣나: 사람 세력, 관전이면 따라가는 부대 세력 또는 첫 세력. 나머지는 짧게 */
function v6Main(){const H=(G.order||[]).filter(n=>voxHears(n));if(!H.length)return null;const me=H.find(n=>!isAI(n));if(me!=null)return me;
  const f=UI.follow!=null?G.units.find(u=>u.id===UI.follow):null;return f&&H.includes(f.nat)?f.nat:H[0];}
function v6Plan(n,full){const op=v6Op(n);const S=op.seq;const own=!isAI(n);
  if(full){S.push(['opq',{nat:n}],['opok',{nat:n,u:null,_co:1}],['op1',{nat:n}],['op2',{nat:n}],['op3',{nat:n}],['op4',{nat:n}],['op5',{nat:n}],['oprb',{nat:n,_co:1}],['opco',{nat:n}]);
    S.push(['@leads']);S.push(['opgo',{nat:n}]);}
  else S.push(['opco',{nat:n}],['opgo',{nat:n}]);
  op.own=own;}
/* 이 교신을 지금 말할 수 있으면 줄에 넣는다 */
function v6Say(k,o){const it=voxEv(k,o);if(it){it.ttl=Math.max(it.ttl,15000);it.p=Math.max(it.p,1);}return it;}
function v6Step(){const t=G.time||0;if(VOX6.g!==G){VOX6.g=G;VOX6.hist={};VOX6.last={};}if(t<VOX6.opT)return;
  if(!G._v6go){G._v6go=1;const m=v6Main();for(const n of G.order||[]){if(!G.nats[n]||G.nats[n].alive===false||!voxHears(n))continue;if(typeof voxLang==='function'&&voxLang(n)!=='ko')continue;v6Plan(n,n===m);}}
  if(VOX.busy||VOX.q.length)return;
  for(const n of G.order||[]){const op=G._v6&&G._v6[n];if(!op||!op.seq.length)continue;if(t>VOX6.opMax){op.seq.length=0;continue;}
    const s=op.seq.shift();
    if(s[0]==='@leads'){const L=v6Leads(n);const add=[];
      // 사람 세력: 중대장이 플레이어라 임무는 플레이어가 준다. 아직 명령을 못 받은 부대 둘이 준비 완료를 보고한다
      if(op.own){for(const u of L.filter(x=>!x._v6o).slice(0,2))add.push(['ready',{u}]);}
      else for(const u of L){const d=v6Dest(u);u._v6op=1;op.sub.push(u.id);add.push(['task',{nat:n,u,d,kind:'task'}],['taskrb',{u,d}]);}
      op.seq.unshift(...add);return;}
    if(s[0]==='ready'&&s[1].u._v6o)continue;
    v6Say(s[0],s[1]);return;}}

/* ---------- 이동 중 보고: 공격개시선·통제선·도착 ---------- */
function v6Move(){const t=G.time||0;
  for(const u of G.units){if(UT[u.type].fly||!voxHears(u.nat))continue;const O=u._v6m;const mv=!!(u.path&&u.path.length);
    if(!O){if(mv){const D=v6Dest(u);if(D)u._v6m={sx:u.x,sz:u.z,d:D,t,pl:0,ld:0};}continue;}
    const D=v6Dest(u);if(!mv||!D){if(!mv)u._v6m=null;continue;}
    if(Math.hypot(D.x-O.d.x,D.z-O.d.z)>2){u._v6m={sx:u.x,sz:u.z,d:D,t,pl:0,ld:O.ld};continue;}
    const tell=!isAI(u.nat)||u._v6op||voxNear(u);if(!tell)continue;const op=G._v6&&G._v6[u.nat];if(!op)continue;
    const tot=Math.hypot(D.x-O.sx,D.z-O.sz),gone=Math.hypot(u.x-O.sx,u.z-O.sz);
    // 처음 출발한 부대: 공격개시선 통과
    if(!u._v6ld&&gone>2&&op.seq.length===0){u._v6ld=1;O.ld=1;if(voxGap('ld'+u.nat,9))v6Say('ld',{u});continue;}
    // 먼 길(10칸 넘게)은 반쯤에서 통제선
    if(tot>10&&!O.pl&&gone>tot*.5&&op.seq.length===0&&u._v6ld){O.pl=1;const i=(op.pli=(op.pli||0)+1)%2;if(voxGap('pl'+u.nat,10))v6Say('pl',{u,d:D,i,foe:!!voxFoe(u)});}}}
/* 매 초: 작전 하달 순서와 이동 보고 */
{const _sc=voxScan;voxScan=function(){_sc();try{v6Step();v6Move();}catch(e){}};}
/* 명령을 받은 부대가 어디로 가는지 기억(복창에 쓴다) */
{const _ev=voxEv;voxEv=function(k,o){if(k==='order'&&o&&o.u){const x={x:o.x,z:o.z,tgt:o.tgt||null,kind:o.kind};o.u._v6o=x;}return _ev(k,o);};}
{const _rs=radioSend;radioSend=function(n,us,k,a){try{const O=k==='move'&&a?{x:a[0],z:a[1],kind:'move'}:k==='atk'&&a?{tgt:G.units.find(o=>o.id===a[0])||null,kind:'atk'}:null;if(O)for(const u of us||[]){if(u)u._v6o=O;}}catch(e){}const r=_rs.apply(this,arguments);
  // 무전 지연이 없으면 명령이 곧바로 닿아서 예전 연결(07z-vox)의 수신 응답이 빠졌다: 1초쯤 뒤 복창
  try{if(typeof radioOn==='function'&&!radioOn()&&G){const u=(us||[]).find(x=>x&&VOX.wait.has(x.id));if(u){for(const x of us)if(x)VOX.wait.delete(x.id);
    VOX.tm.push({at:(G.time||0)+1.2,k:'ack',o:{u,kind:k==='atk'?'atk':k==='move'||k==='bldg'?'move':'hold'},g:G});}}}catch(e){}return r;};}

/* ---------- 보급·후송 무전 ---------- */
if(typeof regHook==='function'){
  // 보급차가 분대에 탄약을 가져갈 때
  regHook('logiMeet',7260,'vox6',(s,e)=>{try{if(typeof document==='undefined'||VOX.mode==='off'||!s||!e||!voxHears(s.nat))return;if(e._v6lg&&(G.time||0)-e._v6lg<40)return;
    if(!(isAI(s.nat)===false||voxNear(s)||voxNear(e)))return;e._v6lg=G.time||0;if(voxGap('logi'+s.nat,20))voxEv('logi',{s,e,nat:s.nat});}catch(x){}});
  // 구급차가 부상자에게 갈 때
  regHook('ambSpot',7260,'vox6',(a,o)=>{try{if(typeof document==='undefined'||VOX.mode==='off'||!a||!o||!voxHears(a.nat))return;if(o._v6am&&(G.time||0)-o._v6am<40)return;
    const p=[o.x,o.z];o._v6am=G.time||0;if(voxGap('ambgo'+a.nat,25))voxEv('ambgo',{a,p,cs:voxCsKo(o),nat:a.nat});}catch(x){}});}
/* 탄약이 다시 찼을 때: 재보급 완료 보고 */
{const _sc=voxScan;voxScan=function(){_sc();try{if(typeof amOf!=='function'||typeof amMax!=='function')return;
  for(const u of G.units){if(!u._vAm||!voxHears(u.nat))continue;const M=amMax(u);if(!M)continue;if(amOf(u)/M>.6&&(!isAI(u.nat)||voxNear(u))&&voxGap('resup'+u.nat,20))voxEv('resup',{u});}}catch(e){}};}
/* 자막: 작전 명령처럼 긴 교신이 자막 칸을 길게 늘려 지도·버튼을 덮지 않게 세 줄(휴대폰 두 줄)까지만. 가로로 눕힌 휴대폰은 화면이 낮아 최신 교신 하나만 */
if(typeof document!=='undefined'&&!document.getElementById('vox6-css')){const st=document.createElement('style');st.id='vox6-css';
  st.textContent='.rvox p:not(:has(.tr)){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;line-clamp:3;overflow:hidden}@media (max-width:700px){.rvox p:not(:has(.tr)){-webkit-line-clamp:2;line-clamp:2}}@media (max-height:520px){.rvox p:not(:last-child){display:none}.rvox p:not(:has(.tr)){-webkit-line-clamp:2;line-clamp:2}}';document.head.appendChild(st);}
