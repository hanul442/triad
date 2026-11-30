/* ===================== 무전 문장표: 국군 무전 말투 (07z-vox 위에 얹는다) =====================
   "한국 무전용어 사용해서 무전 싹 바꾸기" (2026-11-30). 영어 무전은 뺐다.
   - 호출부호: 세력마다 부대 이름. 지휘관 "백호 6", 소총 분대는 소대-분대 "백호 1-1"(셋씩 한 소대), 화기·차량·항공은 "기관총 2조", "전차 3호차", "헬기 1호기". 포대는 "강철비".
   - 교신 순서: "받는 쪽, 여기는 보내는 쪽. 내용. 이상." 절차어: 이상(응답 바람)·끝(교신 끝)·알았음(수신)·실시하겠음·다시 보내라·감도 어떤가 / 감도 양호·긴급.
   - 방향: 분대가 바라보던 쪽 기준 시계 방향("2시 방향 적 보병 300!"), 본부 보고는 동서남북과 좌표.
   - 사건마다 말투가 여러 개다(같은 말이 연달아 나오지 않는다).
   - 보고 양식:
     · 적 차량·항공 발견은 적 상황 보고: 규모(수·종류), 활동(이동 방향·사격·정지), 위치(좌표), 시간.
     · 중상자가 나오면 몇 초 뒤 의무후송 요청(1번 좌표, 3번 긴급 환자 수, 6번 적 상황, 7번 표시 방법)과 본부 답(구급차 출동 / 환자 집결점으로).
     · 포격은 사격 요청(좌표, 표적, 효력사, 아군이 가까우면 '근접 사격') → 포대 복창 → 발사 → 탄착 → 사격 종료.
     · 가끔 본부가 상황 보고를 부르고 한 부대가 위치·전투력·탄약·접적 여부를 보고한다. 목표를 차지하면 인원·탄약·장비 보고(07zd).
   - 목소리로 읽을 때 숫자는 군대식: 1-1 → "하나 다시 하나", 좌표 0417 → "공 넷 하나 칠", 지휘관 6 → "육". */
Object.assign(VOX_P,{medevac:3,medack:2,sitq:1,sitrep:1,fdc:1,shot:1,eom:1});
const VOX_FDC_KO=['강철비','천둥','망치','모루'];
/* 좌표: 칸 번호 네 자리(가로 두 자리, 세로 두 자리) */
const voxGrid=(x,z)=>String(Math.max(0,Math.floor(x))).padStart(2,'0')+String(Math.max(0,Math.floor(z))).padStart(2,'0');
const VOX_SAY_KO=['공','하나','둘','삼','넷','오','육','칠','팔','아홉'];
/* 목소리로 읽을 때: 호출부호·좌표 숫자를 군대식으로 */
function voxSayKo(s){return String(s).replace(/(\d)-(\d)/g,(m,a,b)=>`${VOX_SAY_KO[a]} 다시 ${VOX_SAY_KO[b]}`)
  .replace(/좌표 (\d{4})/g,(m,g)=>'좌표 '+g.split('').map(d=>VOX_SAY_KO[d]).join(' '))
  .replace(new RegExp(`(${VOX_HQ.join('|')}) 6(?![\\d호])`,'g'),'$1 육');}
const voxColor=a=>a==null?'green':a>.6?'green':a>.3?'amber':'red';
const VOX_COLK={green:'양호',amber:'보통',red:'부족'};
/* 같은 사건에서 바로 전 말투는 피해서 하나 고른다 */
const VOX_LAST={};
function voxPick(k,list){if(!list.length)return null;let i=Math.floor(Math.random()*list.length);if(list.length>1&&i===VOX_LAST[k])i=(i+1)%list.length;VOX_LAST[k]=i;return list[i];}
/* 적이 하는 일: 이동(어느 쪽으로)·사격·정지 */
function voxAct(e){const t=G.time||0;if(e.path&&e.path.length){const p=e.path[e.path.length-1];const px=Array.isArray(p)?p[0]:p.x,pz=Array.isArray(p)?p[1]:p.z;
    if(px!=null&&Math.hypot(px-e.x,pz-e.z)>.8)return `${voxDirKo(px-e.x,pz-e.z)}쪽으로 이동 중`;}
  if(t-(e.firedT??-99)<4)return '사격 중';return '정지 상태';}
/* 포격 표적이 무엇인가, 아군이 가까운가 */
function voxTgt(n,x,z){let veh=0,inf=0,own=0;for(const u of G.units){const d=Math.hypot(u.x-x,u.z-z);if(UT[u.type].fly)continue;
    if(u.nat===n){if(d<2.2)own++;continue;}if(d>2.5||!seen(u,n))continue;if(UT[u.type].cls==='veh')veh++;else inf++;}
  const c=G.map&&G.map[Math.floor(z)]&&G.map[Math.floor(z)][Math.floor(x)];const bl=c&&c.t==='bldg';
  const t=veh?'개활지 적 기갑':bl?'건물 안의 적':inf?'개활지 적 보병':'적 추정 진지';
  return {t,dc:own>0};}
const voxAmb=n=>G.units.find(u=>u.nat===n&&u.type==='amb');
/* 적이 있는 쪽: 바라보던 쪽을 알면 시계 방향, 모르면 동서남북 */
const voxSide=(f,dx,dz)=>{const c=voxClock(f,dx,dz);return c?`${c} 방향`:`${voxDirKo(dx,dz)}쪽`;};

/* 사건마다 말투 여러 개 */
function voxVariants(k,o,c){const {cs,hq}=c;
  switch(k){
    case 'order':{const who=o.more?`${cs} 외 ${o.more}개 부대`:cs;let W;
      if(o.kind==='atk'){const tk=o.tgt?voxTn(o.tgt.type):'표적';W=[`적 ${tk} 제압하라`,`적 ${tk} 격파하라`,`적 ${tk}에 사격 집중하라`];}
      else if(o.kind==='bldg')W=[`${c.place} 건물에 사격하라`,`${c.place} 건물 제압하라`];
      else if(o.kind==='stop'||o.kind==='hold')W=['현 위치 고수하라','정지, 현 위치에서 대기하라','현 위치에서 경계 강화하라'];
      else if(o.kind==='floor')W=['층 이동하라'];
      else W=[`${c.place} 방향으로 이동하라`,`${c.place}까지 이동, 도착하면 보고하라`,`${c.place}까지 전진하라`];
      const w=voxPick('ow'+o.kind,W);
      return [`${who}, 여기는 ${hq}. ${w}. 이상.`,`${who}, ${hq}. ${w}, 이상.`,`${who} 나와라, 여기는 ${hq}. ${w}. 감도 어떤가, 이상.`];}
    case 'ack':{const A=o.kind==='atk'?['알았음, 사격 개시.','실시하겠음, 교전 개시.','표적 확인, 사격한다.']
        :o.kind==='move'?['알았음, 이동 개시.','실시하겠음, 지금 출발.','수신 양호, 이동한다. 끝.']
        :['알았음, 끝.','알았음, 현 위치 고수. 끝.','수신 완료. 끝.'];
      return A.map(a=>[`${hq}, 여기는 ${cs}. ${a}`,`여기는 ${cs}, ${a}`]).flat();}
    case 'jam':return [`${cs}, ${cs}, 여기는 ${hq}. 감도 불량, 다시 보내라. 이상.`,`${cs}, ${hq}. 감도 어떤가? … 잡음뿐이다.`,`${cs}, ${hq}. "이동" 이후 전부 다시 보내라. 이상.`];
    case 'run':return [`${cs} 교신 두절. 전령 보낸다.`,`${cs} 무전망 이탈. 전령 보내라.`];
    case 'contact':{const e=o.e,u=o.u,dx=e.x-u.x,dz=e.z-u.z,m=voxM(Math.hypot(dx,dz)),tk=voxTn(e.type),dk=voxDirKo(dx,dz),sd=voxSide(o.f0,dx,dz);
      return [`적 출현! ${hq}, 여기는 ${cs}. ${sd} ${m}미터, 적 ${tk}. 교전 중, 이상.`,`${cs}, ${sd} 적 ${tk}, ${m}미터!`,
        `긴급, 긴급. ${hq}, ${cs}. 교전 발생, 적 ${tk} ${dk}쪽 ${m}미터. 이상.`,`${hq}, ${cs}. ${dk}쪽 ${m}미터에서 적 ${tk} 사격. 응사 중.`];}
    case 'cas':{const w=o.hw||0,d=o.kia||0;const pk=[w?`부상 ${w}명`:'',d?`전사 ${d}명`:''].filter(Boolean).join(', ');
      if(w&&!d)return [`위생병! 위생병! ${cs}, 부상 ${w}명! 위생병 올라와라!`,`${hq}, ${cs}. 부상자 ${w}명 발생. 현 위치에서 응급 처치 중. 이상.`,`${hq}, 여기는 ${cs}. 사상자 보고, ${pk}. 후송 요청. 이상.`];
      return [`${hq}, ${cs}. ${pk}. 계속 싸운다.`,`${hq}, 여기는 ${cs}. 사상자 보고, ${pk}. 임무 계속. 이상.`,`${hq}, ${cs}. ${pk}. 전투 가능, 이상.`];}
    case 'medevac':{const u=o.u,g=voxGrid(u.x,u.z),w=o.hw||1;const l6=voxFoe(u)?'6번, 적 활동 중.':'6번, 적 없음.';
      return [`${hq}, 여기는 ${cs}. 의무후송 요청. 1번, 좌표 ${g}. 3번, 긴급 환자 ${w}명. ${l6} 7번, 연막 표시. 이상.`,
        `${hq}, ${cs}. 긴급 의무후송 요청. 1번, 좌표 ${g}. 3번, 긴급 ${w}명. 7번, 연막으로 표시. 이상.`];}
    case 'medack':{const a=voxAmb(o.nat??o.u.nat);if(a){const ak=voxCsKo(a);
        return [`${cs}, 여기는 ${hq}. 의무후송 요청 알았음. ${ak} 출동. 끝.`,`${cs}, ${hq}. 전부 알았음. ${ak} 그쪽으로 간다. 도착하면 연막 터뜨려라. 끝.`];}
      return [`${cs}, ${hq}. 가용 후송 수단 없음. 환자는 환자 집결점으로 옮겨라. 끝.`,`${cs}, ${hq}. 알았음. 구급차 없음. 현 위치에서 환자 보호하라. 끝.`];}
    case 'pin':{const e=o.e,u=o.u;const dk=e?voxDirKo(e.x-u.x,e.z-u.z):null;
      return [`${hq}, ${cs}. 적 사격에 묶였다${dk?`, ${dk}쪽`:''}! 움직일 수 없다!`,`${cs}, ${dk?dk+'쪽에서 ':''}집중 사격받는 중! 제압당했다!`,`${hq}, ${cs}. 제압됨, 우리 위치에 연막 요청! 이상!`];}
    case 'fall':return [`${cs} 철수한다! 여기선 못 버틴다!`,`${hq}, ${cs}. 접촉 이탈, 후방으로 철수한다!`,`${cs} 철수! 엄호 사격 바란다!`];
    case 'rally':return [`${hq}, ${cs}. 재정비 완료, 다시 전진한다.`,`${hq}, 여기는 ${cs}. 재편성 완료, 임무 수행 가능. 이상.`];
    case 'spot':{const e=o.e,u=o.u,dx=e.x-u.x,dz=e.z-u.z,m=voxM(Math.hypot(dx,dz)),dk=voxDirKo(dx,dz),tk=voxTn(e.type);let cnt=0;
      for(const x of G.units)if(x.nat===e.nat&&x.type===e.type&&Math.hypot(x.x-e.x,x.z-e.z)<4&&seen(x,u.nat))cnt++;cnt=Math.max(1,cnt);
      const what=`적 ${tk} ${cnt}대`,ak=voxAct(e),g=voxGrid(e.x,e.z);
      if(UT[e.type].fly)return [`대공 경계! ${hq}, ${cs}. 적 ${tk}, ${dk}쪽 ${m}미터!`,`${hq}, ${cs}. 적 ${tk} 상공, ${ak}. 이상.`];
      return [`${hq}, 여기는 ${cs}. 적 상황 보고. ${what}, ${ak}, 좌표 ${g}, 시간 현재. 이상.`,`${hq}, ${cs}. ${what}, ${dk}쪽 ${m}미터, ${ak}.`,`주의! ${what}, 좌표 ${g}, ${ak}!`];}
    case 'air':{const a={air:'전투기',gunship:'공격헬기',heli:'헬기',cruise:'순항 미사일',tbm:'탄도 미사일'}[o.kind]||'항공 지원';
      return [`전 부대, 여기는 ${hq}. ${a} 진입, 목표 ${c.place}. 몸 낮춰라.`,`전 부대, ${hq}. ${a} 접근, 목표 ${c.place}. 목표 근처에서 물러나라.`];}
    case 'sup':{const T=voxTgt(o.nat,o.x,o.z),fk=VOX_FDC_KO[o.nat%4];
      if(o.kind==='smoke')return [`${fk}, 여기는 ${hq}. 사격 요청, 연막탄, ${c.place}. 차장 연막. 이상.`,`${fk}, ${hq}. ${c.place}에 연막 요청, 기동 엄호. 이상.`];
      const dc=T.dc?' 아군 근접, 근접 사격!':'';
      return [`${fk}, 여기는 ${hq}. 사격 요청. ${c.place}, ${T.t}. 효력사.${dc} 이상.`,`${fk}, ${hq}. 사격 요청, 좌표 ${voxGrid(o.x,o.z)}. ${T.t}. 효력사.${dc} 이상.`];}
    case 'fdc':{const T=voxTgt(o.nat,o.x,o.z),fk=VOX_FDC_KO[o.nat%4];
      return [`${hq}, 여기는 ${fk}. 복창, 효력사, 좌표 ${voxGrid(o.x,o.z)}${T.dc?', 근접 사격':''}. 이상.`,`${hq}, ${fk}. 알았음, 효력사. 끝.`];}
    case 'shot':return ['발사, 이상.','발사. 포탄 날아간다, 이상.'];
    case 'splash':return ['탄착 5초 전, 이상.','탄착, 탄착. 끝.'];
    case 'eom':{const fk=VOX_FDC_KO[o.nat%4];return [`${fk}, 여기는 ${hq}. 사격 종료, 표적 제압. 끝.`,`${fk}, ${hq}. 명중 양호. 사격 종료. 끝.`];}
    case 'rounds':return [`${cs}, 발사, 이상.`,`${cs}, 효력사 실시 중.`,`${cs}, 사격 완료.`];
    case 'breach':return [`${cs}, 진입한다!`,`${cs}, 출입구 대기. 수류탄 투척, 진입!`,`${cs}, 건물 진입!`];
    case 'clear':return [`${hq}, ${cs}. 건물 소탕 완료.`,`${hq}, 여기는 ${cs}. 건물 확보, 잔적 없음. 이상.`,`${hq}, ${cs}. 전 방 확인 완료, 이상.`];
    case 'ammo':return [`${hq}, 여기는 ${cs}. 탄약 부족, 탄약 보급 요청. 이상.`,`${cs} 탄약 바닥났다! 보급차 보내라!`,`${hq}, ${cs}. 탄약 떨어져 간다. 보급 바람.`];
    case 'inpos':return [`${hq}, ${cs}. 위치 도착.`,`${hq}, 여기는 ${cs}. 진지 점령 완료. 이상.`,`${cs}, 통제점 도착. 대기 중.`];
    case 'kill':{const e=o.e,tk=voxTn(e.type);
      if(UT[e.type].fly)return [`적 ${tk} 격추!`,`${hq}, ${cs}. 적 ${tk} 격추!`];
      if(UT[e.type].cls==='veh')return [`${hq}, ${cs}. 적 ${tk} 격파!`,`명중, 명중! 적 ${tk} 불탄다!`,`${hq}, 여기는 ${cs}. 표적 파괴. 다음 표적 탐색 중.`];
      return [`${hq}, ${cs}. 적 ${tk} 제압.`,`${cs}, 표적 제압.`,`${hq}, ${cs}. 적 ${tk} 무력화, 이상.`];}
    case 'gone':return [`${cs}, 여기는 ${hq}. 감도 어떤가, 이상. … ${cs}, 응답하라.`,`${cs}, ${hq}. 감도 어떤가? … 응답 없음.`];
    case 'cap':{const ob=o.objKo??o.obj;return [`${hq}, ${cs}. ${ob} 확보!`,`${hq}, 여기는 ${cs}. ${ob} 점령, 진지 강화 중. 이상.`,`${hq}, ${cs}. 목표 탈취, 경계 실시.`];}
    case 'lost':{const ob=o.objKo??o.obj;return [`전 부대, 여기는 ${hq}. ${ob} 피탈. 다시 탈환하라.`,`전 부대, ${hq}. ${ob} 상실. 역습 준비하라.`];}
    case 'arr':return [`${hq}, 여기는 ${cs}. 집결지 도착, 명령 대기 중.`,`${hq}, ${cs}. 무전망 가입, 준비 완료.`];
    case 'sitq':return [`전 부대, 여기는 ${hq}. 상황 보고하라. 이상.`,`전 부대, ${hq}. 현 상황 보고 바람. 이상.`];
    case 'sitrep':{const u=o.u,M=UT[u.type].hpMax||10,pc=Math.max(10,Math.round(u.hp/M*10)*10);const am=typeof amOf==='function'&&typeof amMax==='function'&&amMax(u)?amOf(u)/amMax(u):null;const col=VOX_COLK[voxColor(am)];
      const ct=(G.time||0)-(u.firedT??-99)<10;const str=pc>=90?'인원 이상 무':`전투력 ${pc}%`;
      return [`${hq}, 여기는 ${cs}. 상황 보고. 위치 ${c.place}, ${str}, 탄약 ${col}, ${ct?'교전 중':'적 접촉 없음'}. 이상.`,
        `${hq}, ${cs}. 위치 ${c.place}. ${str}. 탄약 ${col}. ${ct?'적과 교전 중.':'특이 사항 없음.'} 이상.`];}
    case 'test':return ['무전 점검. 감도 양호, 이상.','무전 점검, 감도 어떤가? … 감도 양호. 끝.'];
    // 교범(05zd·07zd): 지휘 승계, 인원·탄약·장비 보고, 총열 교체, 매복
    case 'succ':return [`${hq}, ${cs}. 분대장 부상. 부분대장이 지휘한다.`,`${cs}, 분대장 쓰러졌다! 내가 지휘한다, 임무 계속!`];
    case 'ace':{const r=o.rep||{};const eq=r.eq==='green'?'이상 없음':'일부 손상';
      return [`${hq}, 여기는 ${cs}. 목표 확보, 진지 강화 중. 인원·탄약·장비 보고. 탄약 ${VOX_COLK[r.ammo]||'보통'}, 사상자 ${r.cas?r.cas+'명':'없음'}, 장비 ${eq}. 이상.`];}
    case 'barrel':return [`${cs}, 총열 교체! 잠깐 사격 중지!`,`총열 교체! ${cs} 잠시 사격 불가!`];
    case 'amb':return o.near?[`근접 매복! ${cs}, 수류탄 투척, 돌파한다!`,`적 근접! ${cs}, 돌격, 돌격!`]:[`매복이다! ${cs}, 엄폐하고 응사!`,`${hq}, ${cs}, 매복당했다! 응사 중!`];}
  return null;}
const VOX_HQ_SAYS=new Set(['order','jam','run','gone','lost','sup','air','sitq','medack','eom','test']);
const VOX_FDC_SAYS=new Set(['fdc','shot','splash']);
voxLine=function(k,o){try{const u=o.u,n=o.nat??(u?u.nat:0);
    const c={cs:voxCsKo(u),hq:voxHqKo(n)};
    if(o.x!=null)c.place=voxPlaceKo(o.x,o.z);else if(u)c.place=voxPlaceKo(u.x,u.z);
    const V=voxVariants(k,o,c);if(!V||!V.length)return null;const txt=voxPick(k+(o.kind||''),V);
    let who=VOX_HQ_SAYS.has(k)||!u?c.hq:c.cs;if(VOX_FDC_SAYS.has(k))who=VOX_FDC_KO[n%4];
    return {nat:n,who,whoKo:who,txt,ko:txt,jam:k==='jam'||k==='run'?1:undefined};}catch(e){return null;}};
/* 이어지는 교신: 중상자 → 의무후송 요청 → 본부 답, 포격 요청 → 복창 → 발사 → 탄착 → 사격 종료 */
{const _ev=voxEv;voxEv=function(k,o){const it=_ev(k,o);try{if(it&&G){const t=G.time||0,n=o.nat??(o.u?o.u.nat:0);
    if(k==='cas'&&o.hw>0&&o.u&&voxGap('medevac'+n,40)){VOX.tm.push({at:t+3,k:'medevac',o:{u:o.u,hw:o.hw},g:G});VOX.tm.push({at:t+7,k:'medack',o:{u:o.u,nat:n},g:G});}
    if(k==='sup'&&o.kind==='arty'){VOX.tm=VOX.tm.filter(x=>!(x.k==='splash'&&x.o.nat===n&&x.at>t));
      VOX.tm.push({at:t+.6,k:'fdc',o:{nat:n,x:o.x,z:o.z},g:G},{at:t+1.4,k:'shot',o:{nat:n},g:G},{at:t+2.2,k:'splash',o:{nat:n},g:G},{at:t+14,k:'eom',o:{nat:n},g:G});}}}catch(e){}return it;};}
/* 상황 보고: 내 세력에 3분쯤마다 한 번(조용할 때만). 본부가 묻고 카메라 가까운 부대가 답한다 */
{const _sc=voxScan;voxScan=function(){_sc();try{const t=G.time||0;if(t<60)return;for(const n of G.order){if(!G.nats[n].alive||isAI(n)||!voxHears(n))continue;
    if(VOX.busy||VOX.q.length)continue;const us=G.units.filter(u=>u.nat===n&&!UT[u.type].fly&&(UT[u.type].cls!=='veh'||u.type==='tank'||u.type==='ifv'));if(!us.length)continue;
    if(!voxGap('sit'+n,170))continue;const u=us.find(voxNear)||us[Math.floor(Math.random()*us.length)];
    voxEv('sitq',{nat:n});VOX.tm.push({at:t+2,k:'sitrep',o:{u},g:G});}}catch(e){}};}
Object.assign(VOX_R,{medevac:'casualty',medack:'hq',sitq:'hq',sitrep:'ack',fdc:'support',shot:'support',splash:'support',eom:'hq',spot:'contact',pin:'contact',fall:'lost'});
/* 예전 설정(무전 언어·영어 자막)은 지운다 */
(function(){if(typeof document==='undefined')return;try{localStorage.removeItem('triad-vox-lang');}catch(e){}
  if(typeof speechSynthesis!=='undefined')speechSynthesis.addEventListener?.('voiceschanged',()=>{VOX.voices=null;voxSync();});voxSync();})();
