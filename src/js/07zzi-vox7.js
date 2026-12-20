/* ===================== 무전 갈아엎기(07zzi-vox7): 새로 생긴 장비·절차를 무전이 따라간다 (2026-12-19) =====================
   한서 "무전을 업데이트 된거 맞춰서 한번 갈아엎자".
   11-30(국군 말투)·12-04(나라 말)·12-05(작전 무전) 뒤로 게임에 생긴 것들이 무전에 없거나 틀렸다:
     - 의무후송 헬기·보급 헬기(06zu): 헬기가 실제로 날아와 착륙 지대를 고르고 내려앉는데, 무전은 "구급차 출동"만 했다.
       지원을 부르면 'air' 교신이 "항공 지원 진입, 몸 낮춰라"를 외쳤다(의무후송·보급·조명탄도 똑같이).
     - 미사일 발사 차량(06zg): 부르면 30초 넘게 달려가 세우고 쏘는데, 무전은 부르는 순간 "순항 미사일 진입"이라 했다.
     - 포 방렬·조준(06zt-lay)·화력진지(06ze): 포가 돌고 올라간 뒤 쏘는데, 무전은 늘 1.4초 뒤 "발사", 2.2초 뒤 "탄착"이라 했다.
     - 기지 시설 피격(06ze)은 'baseLost' 교신을 보내지만 문장이 없어 아무 말도 안 나왔다.
     - 킬체인(06zf) 표적 탐지·식별·피해 평가, 드론 발견(06za), 건물 붕괴(05o4), 연료(06zz3), 헬기 증원(06zt-ohp),
       교량 전차·지뢰 개척 차량(09e2), 소대 전투력 녹황적흑(06c8), 포대 진지 변환은 무전이 없었다.
     - 의무후송 요청(9줄)에 TCCC 후송 분류(긴급·우선·일반, 06c6)가 없었고, 상황 보고에 차량 연료가 없었다.
   여기서 하는 일
     1) 새 교신 키와 국군 말투 문장(조각 조립식, 07z-vox6 v6Mix). 호출부호: 의무후송 헬기 "메디온", 보급 헬기 "보급헬기", 미사일 발사 차량 "현무"(세력마다 다름), 유조차 "유조".
     2) 있던 교신 고침: air(지원 종류별), medevac(9줄 + 후송 분류), medack(헬기·구급차·환자 집결점), splash(탄착 전/탄착), sitrep(연료), 드론 발견(uas).
     3) 포격 무전 순서를 실제 포탄 시각에 맞춤: 사격 요청 → 포대 복창 → (방렬·조준이 길면 "방향 전환 중") → 첫 발 나갈 때 "발사" → 탄착 5초 전 → 사격 종료.
     4) 사건 연결: 함수 이름으로 감싸거나(alCall·alAbort·telTick·kcSee·kcBda·avLay·mcFire·mcBoom·ohpLift·ohpArrive·suphRep·baseScoot) 훅(support·wrkCollapse),
        상태 바뀜은 1초 스캔(voxScan 감싸기)으로 본다(헬기 단계 u.mh.ph, 차량 연료).
   지키는 것: 무전 상시 잡음 금지(07z-vox), 한국어만(나라 말 세력은 새 교신을 건너뜀, 07z-vox6처럼), 무전 전용 난수(v6r), 전투 결과 불변(읽기만 한다).
   끄기: VOX7.off=1 */
const VOX7={off:0};
const V7_KEYS=new Set(['mhGo','mhHot','mhLz','mhLand','mhUp','mhDel','mhAbort','chDrop','telSet','telFire','telAll','telRl','lay','scoot',
  'kcDet','kcId','kcBda','baseLost','collapse','uas','fuel','hlift','hland','avlb','mclv','mclvOk','plt']);
/* 미사일 발사 차량 호출부호: 세력마다 */
const VOX_TEL=['현무','천검','비수','화살'];
const v7Tel=n=>`${VOX_TEL[((n%4)+4)%4]} 1`;
/* 새 병종 호출부호·이름 */
Object.assign(VOX_CS,{medh:['메디온','호기'],cargoh:['보급헬기','호기'],fuel:['유조','호차']});
Object.assign(VOX_TN,{medh:'의무후송 헬기',cargoh:'수송헬기',fuel:'유조차'});
/* 헬기 호출부호는 기체가 다시 나와도 같다(의무후송·보급 헬기는 한 대, 공격헬기는 헬기장 두 대가 번갈아): 예전엔 나올 때마다 번호가 늘어 '헬기 9호기'가 됐다 */
{const _cs=voxCsKo;voxCsKo=function(u){if(u&&u._cs==null&&UT[u.type]&&UT[u.type].fly){const fx={medh:1,cargoh:1}[u.type];
    if(fx)u._cs=fx;else if(u.type==='gunship'){const nn=G._csN=G._csN||{};const k=u.nat+'|gunship';nn[k]=(nn[k]||0)+1;u._cs=(nn[k]-1)%2+1;}}
  return _cs.apply(this,arguments);};}
Object.assign(VOX_P,{mhGo:2,mhHot:3,mhLz:2,mhLand:2,mhUp:2,mhDel:1,mhAbort:3,chDrop:2,telSet:1,telFire:3,telAll:3,telRl:1,lay:1,scoot:1,
  kcDet:1,kcId:2,kcBda:2,baseLost:3,collapse:3,uas:3,fuel:2,hlift:1,hland:2,avlb:2,mclv:2,mclvOk:2,plt:2});
Object.assign(VOX_R,{mhGo:'support',mhHot:'contact',mhLz:'support',mhLand:'casualty',mhUp:'casualty',mhDel:'ack',mhAbort:'lost',chDrop:'support',
  telSet:'support',telFire:'support',telAll:'hq',telRl:'ack',lay:'support',scoot:'support',kcDet:'contact',kcId:'contact',kcBda:'ack',baseLost:'lost',collapse:'lost',
  uas:'contact',fuel:'support',hlift:'hq',hland:'reinforce',avlb:'ack',mclv:'support',mclvOk:'ack',plt:'casualty'});
for(const k of ['telAll','baseLost','lay','scoot','hlift'])VOX_HQ_SAYS.add(k);
for(const k of ['lay','scoot'])VOX_FDC_SAYS.add(k);
if(typeof VOX3_HQ!=='undefined')for(const k of ['telAll','baseLost','lay','scoot','hlift'])VOX3_HQ.add(k);

/* ---------- 도움말 ---------- */
const v7T=()=>(G&&G.time)||0;
const v7Fdc=n=>VOX_FDC_KO[((n%4)+4)%4];
const v7Lz=(x,z)=>`좌표 ${voxGrid(x,z)}`;
/* 이 세력의 사건을 무전으로 들려줄까: 들리는 세력이고, 사람 세력이거나 카메라 가까운 부대(큰 사건은 AI 세력도) */
function v7Tell(n,u,big){if(VOX7.off||typeof document==='undefined'||VOX.mode==='off'||n==null||!voxHears(n))return false;if(typeof voxLang==='function'&&voxLang(n)!=='ko')return false;
  return !isAI(n)||!!big||(u&&voxNear(u));}
function v7Say(k,o,gap,s){if(gap&&!voxGap(gap,s))return null;try{return voxEv(k,o);}catch(e){return null;}}
/* 킬체인 보고를 누가 하나: 수단(대포병 레이더·전파 방향 탐지·드론)마다, 없으면 표적에 가장 가까운 우리 부대 */
function v7KcWho(n,T,src){if(src==='cbr')return {who:'대포병 레이더',u:null};
  const want=src==='ew'?['ew']:src==='drone'?['dteam','drone']:null;let best=null,bd=1e9;
  for(const u of G.units){if(u.nat!==n||(want&&!want.includes(u.type))||(!want&&UT[u.type].fly))continue;const d=Math.hypot(u.x-T.x,u.z-T.z);if(d<bd){bd=d;best=u;}}
  if(!best&&want)return v7KcWho(n,T,'eye');return {who:best?voxCsKo(best):voxHqKo(n),u:best};}
const v7KcNm=T=>{try{return kcName(T);}catch(e){return '표적';}};
/* 의무후송 9줄의 후송 분류(TCCC 06c6): 쓰러진 중상자 수 */
function v7Pri(u,hw){const c={U:0,P:0,R:0};try{if(typeof tcCount==='function'){const q=tcCount(u);c.U=q.U;c.P=q.P;c.R=q.R;}}catch(e){}
  if(c.U+c.P+c.R===0)c.U=Math.max(1,hw||1);return c;}
const v7PriTxt=c=>[c.U?`긴급 ${c.U}명`:'',c.P?`우선 ${c.P}명`:'',c.R?`일반 ${c.R}명`:''].filter(Boolean).join(', ');
/* 의무후송 헬기 상태: out(출동 중) / ready / 없음 */
function v7Med(n){try{if(typeof alS!=='function'||typeof AL==='undefined'||AL.off)return null;return alS(n,'med').st;}catch(e){return null;}}

/* ---------- 새 교신 문장 ---------- */
function v7Variants(k,o,c){const {cs,hq}=c;const n=o.nat??(o.u?o.u.nat:0);
  switch(k){
    /* 의무후송 헬기 */
    case 'mhGo':{const hc=o.hc||'메디온 1호기',pl=voxPlaceKo(o.x,o.z),g=voxGrid(o.x,o.z);
      if(o.k==='cargo')return v6Mix([[`${hq}, 여기는 ${hc}.`,`${hq}, ${hc}.`],o.pad?['헬기장 이륙.','시동 걸었다, 이륙한다.']:['후방 비행장 출동 준비.','비행장에서 짐 싣고 출발한다.'],
        [`탄약·연료 슬링 하중, ${pl}${vxRo6(pl)} 간다.`,`좌표 ${g}, 공수 간다.`],['착륙 지대 주변 정리하라.','짐 내릴 곳 비워 둬라.',''],'이상.']);
      return v6Mix([[`${hq}, 여기는 ${hc}.`,`${hq}, ${hc}.`],o.pad?['의무후송 임무 접수, 지금 이륙.','시동 걸었다, 이륙한다.']:['의무후송 임무 접수, 후방 비행장에서 출동 준비.','비행장 대기 중, 곧 뜬다.'],
        [`착륙 지대 ${pl}, 좌표 ${g}.`,`${pl}${vxRo6(pl)} 간다.`],['착륙 지대 확보하고 연막 준비하라.','도착하면 연막 터뜨려라.','환자 들것에 실어 놓아라.'],'이상.']);}
    case 'mhHot':return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],['착륙 지대 위험!','착륙 지대에 적 사격!','착륙 지대 뜨겁다!'],['지금은 못 내린다.','상공 대기한다.','뒤쪽에서 선회 대기.'],
      ['지상 부대는 착륙 지대 확보하라.','적 제압하면 다시 들어간다.','다른 착륙 지대 찾는다.'],'이상.']);
    case 'mhLz':return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],['착륙 지대 확보 확인.','착륙 지대 조용해졌다.'],['다시 진입한다.','지금 들어간다.'],['연막 올려라.',''],'이상.']);
    case 'mhLand':return v6Mix([[`${cs},`,`${hq}, 여기는 ${cs}.`],['연막 확인.','표시 확인했다.','착륙 지대 보인다.'],['착륙한다.','지금 내린다.'],['환자 실어라, 빨리.','들것 가져와라.','엄호 사격 바란다.'],['이상.','']]);
    case 'mhUp':{const dest=o.dest;const w=o.cnt||1;
      return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],[`환자 ${w}명 탑승.`,`부상자 ${w}명 실었다.`],['이륙한다.','지금 뜬다.'],dest?[`${dest}${vxRo6(dest)} 후송.`,`${dest}까지 간다.`]:['후방 병원으로 후송.','후방으로 간다.'],
        ['기내 처치 중.','비행 의무병 처치 중.',''],'이상.']);}
    case 'mhDel':return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],o.ccp?[`환자 ${o.cnt||1}명 환자집결지 인계 완료.`,`환자집결지에 ${o.cnt||1}명 내려놓았다.`]:[`환자 ${o.cnt||1}명 인계 완료.`,`병원에 환자 넘겼다.`],['헬기장 복귀한다.','복귀 후 정비.','다음 임무 대기.'],'끝.']);
    case 'mhAbort':{const hit=/피격/.test(o.why||''),hot=/사격|식지/.test(o.why||'');
      return v6Mix([[`${hq}, ${cs}!`,`${cs}, ${cs}!`],hit?['피격, 피격!','맞았다!']:hot?['착륙 지대 적 사격!','착륙 불가!']:['임무 중단.'],
        hit?['임무 중단, 이탈한다!','기체 손상, 복귀한다!']:['긴급 이륙!','복귀한다.','다시 요청하라.'],o.load?[`환자 ${o.load}명은 데려간다.`,'실은 환자는 후송한다.']:'',['이상!','']]);}
    /* 보급 헬기 */
    case 'chDrop':return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],['제자리 비행, 짐 내린다.','슬링 해제.','화물 투하 완료.'],[`헬기 보급점 ${c.place}.`,`보급점 설치, 좌표 ${voxGrid(o.u.x,o.u.z)}.`],
      ['탄약·연료 가져가라.','부대들 와서 받아라.'],'이상.']);
    /* 미사일 발사 차량 */
    case 'telSet':return v6Mix([[`${hq}, 여기는 ${o.tc}.`,`${hq}, ${o.tc}.`],['발사 지점 도착.','발사 진지 점령.'],[`발사대 기립, ${o.sec}초.`,'발사대 세운다.'],[o.kind==='tbm'?'탄도미사일 1발 준비.':'순항미사일 1발 준비.',''],'이상.']);
    case 'telFire':return v6Mix([[`${hq}, 여기는 ${o.tc}.`,`${hq}, ${o.tc}.`],['발사, 발사!','미사일 발사!'],[`탄착까지 ${o.sec}초.`,`비행 시간 ${o.sec}초.`],['발사대 내리고 은신처로 복귀.','쏘고 빠진다.',''],'이상.']);
    case 'telAll':return v6Mix([['전 부대,','전 소대,'],`여기는 ${hq}.`,[o.kind==='tbm'?'아군 탄도미사일 비행 중.':'아군 순항미사일 비행 중.','아군 미사일 날아간다.'],[`목표 ${c.place}, 탄착 ${o.sec}초.`,`${c.place}, ${o.sec}초 뒤 탄착.`],['목표 근처 부대는 엄폐하라.','목표 둘레에서 물러나라.'],'끝.']);
    case 'telRl':return v6Mix([[`${hq}, 여기는 ${o.tc}.`,`${hq}, ${o.tc}.`],['재장전 완료.','미사일 다시 실었다.'],['발사 준비 끝.','사격 임무 대기.'],'이상.']);
    /* 포대 */
    case 'lay':return v6Mix([[`${hq}, 여기는 ${v7Fdc(n)}.`,`${hq}, ${v7Fdc(n)}.`],['포 방향 전환 중.','방렬 중, 포 돌리는 중.','사격 제원 산출, 포 올리는 중.'],[`첫 발까지 ${o.sec}초.`,`${o.sec}초 뒤 발사.`],'이상.']);
    case 'scoot':return v6Mix([[`${hq}, 여기는 ${v7Fdc(n)}.`,`${hq}, ${v7Fdc(n)}.`],['진지 변환 실시.','포대 진지 옮긴다.','대포병 사격 피해 이동.'],['방렬 해제, 견인 이동.','사격 잠시 중지.'],['새 진지 도착하면 보고.',''],'이상.']);
    /* 킬체인 */
    case 'kcDet':{const T=o.T;return v6Mix([[`${hq}, 여기는 ${o.who}.`,`${hq}, ${o.who}.`],['표적 탐지.','미상 표적 탐지.'],o.src==='ew'?['적 무전 전파 방향 잡았다.','전파 발신원 탐지.']:['정체 미상 시설.','시설 모양만 보인다.'],
      [`대략 좌표 ${voxGrid(T.x,T.z)}.`,`${voxPlaceKo(T.x,T.z)} 일대.`],['식별 필요, 드론 요청.','확인 중.'],'이상.']);}
    case 'kcId':{const T=o.T,nm=v7KcNm(T);return v6Mix([[`${hq}, 여기는 ${o.who}.`,`${hq}, ${o.who}.`],['표적 식별.','표적 확인.'],[`적 ${nm},`,`적 ${nm} 식별,`],[`좌표 ${voxGrid(T.x,T.z)}.`,`${voxPlaceKo(T.x,T.z)}, 좌표 ${voxGrid(T.x,T.z)}.`],
      ['화력 요청.','사격 바람.','고가치 표적, 사격 요청.'],'이상.']);}
    case 'kcBda':{const T=o.T,nm=v7KcNm(T),r=o.res;
      const R=r==='kill'?[`적 ${nm} 파괴 확인.`,`표적 파괴, 적 ${nm} 불탄다.`]:r==='moved'?[`표적 없음, 적 ${nm} 이미 옮겨 갔다.`,'표적 이탈, 그 자리 비었다.']
        :r==='dmg'?[`적 ${nm} 피해, 아직 살아 있다.`,'표적 일부 피해.']:r==='miss'?['빗나감.',`적 ${nm} 피해 없음.`]:['피해 평가 불가.','관측자 없음, 평가 불가.'];
      const A=r==='kill'?['사격 종료.','임무 끝.']:r==='moved'?['다시 찾는다.','표적 다시 탐색.']:r==='?'?['드론 보내 확인하겠다.','확인 중.']:o.done?['사격 중지.','더는 안 쏜다.']:['재사격 요청.','다시 쏴라.'];
      return v6Mix([[`${hq}, 여기는 ${o.who}.`,`${hq}, ${o.who}.`],'피해 평가.',R,A,'이상.']);}
    /* 기지 시설 피격 */
    case 'baseLost':{const nm=FORT[o.k]?FORT[o.k].n:'시설';const D=typeof BASE!=='undefined'&&BASE.down?BASE.down[o.k]:null;
      const W={toc:['지휘소 피격!','지휘소 맞았다!'],asp:['탄약 보급소 피격, 유폭 중!','탄약 보급소 불탄다!'],fbat:[`${v7Fdc(n)} 진지 피격!`,'포병 진지 맞았다!'],farp:['헬기장 피격!','헬기 전진기지 맞았다!']}[o.k]||[`${nm} 피격!`];
      const A={toc:['지휘소 옮긴다, 무전 잠시 불안정.','예비 지휘소로 지휘 넘긴다.'],asp:['보급소 근처 접근 금지.','보급 잠시 끊긴다.'],fbat:['포병 지원 잠시 끊긴다.','포 다시 세울 때까지 화력 지원 없음.'],farp:['헬기 지원 잠시 불가.','헬기 정비·재무장 못 한다.']}[o.k]||['피해 확인 중.'];
      return v6Mix([['전 부대,','전 소대,'],`여기는 ${hq}.`,W,A,D?[`${D}초 뒤 다른 자리에 다시 세운다.`,'']:'','끝.']);}
    /* 건물 붕괴 */
    case 'collapse':return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}!`],[`${c.place} 건물 붕괴!`,'건물 무너졌다!','건물 붕괴, 건물 붕괴!'],
      o.own?[`아군 ${o.own}개 부대 근처, 매몰 가능성.`,'우리 쪽 깔렸을 수 있다.']:o.foe?['적 있던 건물이다.','적 진지 무너졌다.']:[''],
      ['먼지로 시야 없음.','잔해로 길 막혔다.',''],o.own?['구조 바람.','위생병 보내라.']:['계속 관측.',''],['이상.','']]);
    /* 드론 */
    case 'uas':{const d=o.d,u=o.u,dx=d.x-u.x,dz=d.z-u.z,m=voxM(Math.hypot(dx,dz)),sd=voxSide(u.face,dx,dz);const fpv=d.type==='fpv';
      return v6Mix([fpv?['자폭 드론!','드론, 드론!','에프피브이!']:['드론, 드론!','적 드론!','대공 경계!'],[`${sd} 상공 ${m}미터.`,`${sd}, ${m}미터.`],
        fpv?['흩어져, 엎드려!','산탄총 사수, 쏴라!','접근 중, 흩어져!']:['정찰 드론, 관측당하고 있다.','머리 위에 떴다, 위장 실시.','대드론 사격.'],['이상.','']]);}
    /* 연료 */
    case 'fuel':{const u=o.u,pc=o.pc;return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],[`연료 ${pc}% 남음.`,`기름 떨어져 간다, ${pc}%.`,'연료 부족.'],[`현 위치 ${c.place}.`,''],['급유 요청.','유조차 보내라.','유조차 바람.'],'이상.']);}
    /* 헬기 증원 */
    case 'hlift':{const u=o.u,ob=o.obj;return v6Mix([[`${cs}, 여기는 ${hq}.`,`${cs}, ${hq}.`],['헬기 증원.','수송헬기 탑승.'],[`${ob}에 내린다.`,`착륙 지대 ${ob}.`],['내리면 바로 경계.','하차 후 보고하라.'],'이상.']);}
    case 'hland':return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],[`${o.obj} 착륙.`,'헬기에서 내렸다.','하차 완료.'],['사주 경계 중.','명령 대기.'],['이상.','끝.']]);
    /* 공병 장비 */
    case 'avlb':return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],[o.gap?'교량 가설 완료.':'대전차호 위에 다리 놓았다.','다리 놓았다.'],[`${c.place}.`,''],['차량 통과 가능.','건너가라.'],'이상.']);
    case 'mclv':return v6Mix([[`전 부대, ${cs}.`,`${hq}, ${cs}.`],['선형 장약 발사!','폭약 줄 쏜다!'],['지뢰지대 앞 부대 엎드려라.','곧 터진다, 몸 낮춰.'],'이상.']);
    case 'mclvOk':return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],['지뢰지대 통로 개척 완료.','통로 열었다.'],[`${c.place}.`,''],['한 줄로 통과하라.','통로 따라 건너라.'],'이상.']);
    /* 소대 전투력 */
    case 'plt':{const pc=o.pct?` ${o.pct}`:'';const s=o.s||'';
      const B=/전투 불능/.test(s)?[`전투력 흑${pc}.`,'전투 불능.']:/한계점/.test(s)?[`전투력 적${pc}.`,'공격 한계점.']:/회복/.test(s)?[`전투력 회복${pc}.`]:/철수 완료/.test(s)?['철수 완료.']:/재편성 끝/.test(s)?['재편성 완료.']:['상황 보고.'];
      const A=/전투 불능/.test(s)?['교대 철수한다.','더는 못 버틴다, 철수 요청.']:/한계점/.test(s)?['현 위치 방어로 전환한다.','더 못 나간다, 방어 전환.']:/회복/.test(s)?['임무 재개.','다시 전진한다.']
        :/철수 완료/.test(s)?['재편성 중.','후방에서 재편성.']:/임무 재개/.test(s)?['임무 재개.']:/경계/.test(s)?['예비로 경계 임무.','후방 경계 맡는다.']:['현 위치 방어.'];
      return v6Mix([[`${hq}, 여기는 ${o.pw}.`,`${hq}, ${o.pw}.`],B,A,'이상.']);}}
  return null;}

/* ---------- 있던 교신 고침 ---------- */
function v7Fix(k,o,c){const {cs,hq}=c;const n=o.nat??(o.u?o.u.nat:0);
  switch(k){
    /* 지원 종류마다 다른 말: 예전엔 의무후송·보급·조명탄까지 "항공 지원 진입, 몸 낮춰라" */
    case 'air':{const pl=c.place,g=o.x!=null?voxGrid(o.x,o.z):'';
      if(o.kind==='medevac')return v6Mix([['메디온,','메디온 1호기,'],`여기는 ${hq}.`,['의무후송 요청.','긴급 의무후송.'],[`${pl}, 좌표 ${g}.`,`착륙 지대 ${pl}.`],['긴급 환자 있다.','들것 환자 있다.'],['착륙 지대 연막 표시.',''],'이상.']);
      if(o.kind==='airdrop')return v6Mix([['보급헬기,','보급헬기 1호기,'],`여기는 ${hq}.`,['긴급 보급 요청.','공중 보급 요청.'],['탄약·연료,','탄약과 연료,'],[`${pl}, 좌표 ${g}.`,`${pl}${vxRo6(pl)}.`],'이상.']);
      if(o.kind==='flare')return v6Mix([['전 부대,'],`여기는 ${hq}.`,[`${pl} 상공 조명.`,'조명탄 올린다.'],['야간 투시경 주의.','밝아진다, 노출 주의.'],'끝.']);
      if((o.kind==='cruise'||o.kind==='tbm')&&typeof telF==='function'&&typeof gearOn==='function'&&gearOn(n)){const f=telF(n);if(f&&f.prog>=1){const mk=o.kind==='tbm'?'탄도미사일':'순항미사일';
        return v6Mix([[`${v7Tel(n)},`,`${v7Tel(n)} 나와라,`],`여기는 ${hq}.`,['사격 임무.','종심 타격 임무.'],[`${mk} 1발.`],[`목표 ${pl}, 좌표 ${g}.`,`좌표 ${g}, ${pl}.`],['발사 지점으로 이동, 발사하면 보고.','은신처에서 나와 발사하라.'],'이상.']);}}
      if(o.kind==='gunship')return v6Mix([['전 부대,'],`여기는 ${hq}.`,['공격헬기 출동.','공격헬기 헬기장 이륙.'],[`목표 ${pl}.`,`${pl} 상공 진입 예정.`],['목표 근처 아군은 표시하라.','아군 위치 연막으로 표시.'],'끝.']);
      if(o.kind==='heli')return v6Mix([['전 부대,'],`여기는 ${hq}.`,['헬기 투입.','공중 강습 실시.'],[`착륙 지대 ${pl}.`,`${pl}${vxRo6(pl)} 투입.`],['착륙 지대 엄호하라.','착륙 지대 둘레 경계.'],'끝.']);
      return null;}
    /* 9줄 의무후송 요청: TCCC 후송 분류를 3번에 */
    case 'medevac':{const u=o.u;if(!u)return null;const g=voxGrid(u.x,u.z);const P=v7Pri(u,o.hw);const foe=voxFoe(u);
      const l6=foe?['6번, 적 활동 중.','6번, 착륙 지대 적 있음, 무장 호위 필요.']:['6번, 적 없음.','6번, 착륙 지대 안전.'];
      return v6Mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],['의무후송 요청.','9줄 의무후송 요청.'],`1번, 좌표 ${g}.`,[`2번, 호출부호 ${cs}.`,''],`3번, ${v7PriTxt(P)}.`,[`5번, 들것 ${P.U+P.P}명.`,''],l6,['7번, 연막 표시.','7번, 연막으로 표시.'],'이상.']);}
    case 'medack':{const st=v7Med(n);if(st!=='out')return null;
      return v6Mix([[`${cs}, 여기는 ${hq}.`,`${cs}, ${hq}.`],['의무후송 요청 알았음.','전부 알았음.'],['메디온 출동 중.','의무후송 헬기 가고 있다.'],['착륙 지대 확보하고 연막 준비하라.','헬기 보이면 연막 터뜨려라.'],'끝.']);}
    /* 탄착: 5초 전 / 탄착 */
    case 'splash':return o.pre?['탄착 5초 전, 이상.','5초 뒤 탄착, 이상.']:o.now?['탄착, 탄착. 끝.','탄착, 이상.']:null;
    /* 상황 보고에 연료(차량) */
    case 'sitrep':return null;}
  return null;}
{const _vv=voxVariants;voxVariants=function(k,o,c){try{if(V7_KEYS.has(k)){const a=v7Variants(k,o,c);return a&&a.length?a:null;}
    const b=v7Fix(k,o,c);if(b&&b.length)return b;}catch(e){}
  const r=_vv(k,o,c);
  // 상황 보고: 차량은 연료도
  try{if(k==='sitrep'&&r&&o.u&&typeof fuOf==='function'&&typeof fuCap==='function'&&fuCap(o.u)){const pc=Math.max(5,Math.round(fuOf(o.u)/fuCap(o.u)*20)*5);return r.map(s=>s.replace(/탄약 (양호|보통|부족)/,`탄약 $1, 연료 ${pc}%`));}}catch(e){}
  return r;};}
/* 누가 말하나·한국어만 */
{const _vl=voxLine;voxLine=function(k,o){const n=o.nat??(o.u?o.u.nat:0);
  if(V7_KEYS.has(k)&&typeof voxLang==='function'&&voxLang(n)!=='ko')return null;
  // 적 드론은 공중 감시병(06za)이 '드론' 교신(uas)으로 부른다: 같은 드론을 '적 상황 보고'로 또 부르지 않는다
  if(k==='spot'&&o.e&&(o.e.type==='drone'||o.e.type==='fpv')&&typeof cuReport==='function'&&!VOX7.off)return null;
  const r=_vl(k,o);if(!r||!V7_KEYS.has(k))return r;
  let w=null;if(o.who)w=o.who;else if(o.tc)w=o.tc;else if(k==='mhGo'||k==='chGo')w=o.hc||'메디온 1호기';else if(k==='plt')w=o.pw;
  if(w)r.who=r.whoKo=w;return r;};}

/* ---------- 사건 연결 ---------- */
/* 의무후송·보급 헬기: 부를 때(헬기가 아직 없을 수도 있다) */
if(typeof alCall==='function'){const _ac=alCall;alCall=function(n,k,r,c){const ok=_ac.apply(this,arguments);
  try{if(ok&&v7Tell(n,null,1)){const S=alS(n,k);const hc=k==='med'?'메디온 1호기':'보급헬기 1호기';v7Say('mhGo',{nat:n,k,x:c+.5,z:r+.5,pad:S.home&&S.home.k==='pad',hc},'mhGo'+n+k,8);}}catch(e){}return ok;};}
if(typeof alAbort==='function'){const _ab=alAbort;alAbort=function(u,why){const load=u&&u.mh&&u.mh.load?u.mh.load.length:0;const r=_ab.apply(this,arguments);
  try{if(u&&why&&v7Tell(u.nat,u,1))v7Say('mhAbort',{u,why,load},'mhAb'+u.nat,6);}catch(e){}return r;};}
/* 헬기 단계 바뀜 */
function v7Heli(u){const M=u.mh,ph=M.ph,p0=u._v7ph;if(p0===ph)return;u._v7ph=ph;if(p0==null)return;const n=u.nat;if(!v7Tell(n,u,1))return;
  if(ph==='hold'&&(p0==='go'||p0==='desc'))v7Say('mhHot',{u},'mhHot'+n,10);
  else if(p0==='hold'&&ph==='go')v7Say('mhLz',{u},'mhLz'+n,8);
  else if(M.k==='med'&&p0==='go'&&ph==='desc')v7Say('mhLand',{u},'mhLd'+n,8);
  else if(M.k==='med'&&p0==='ground'&&ph==='up'&&M.load.length){const D=M.dest;const dest=D&&D.k==='ccp'?'환자집결지':D&&D.k==='hosp'&&G.objs[D.oi]?G.objs[D.oi].name:null;v7Say('mhUp',{u,cnt:M.load.length,dest},'mhUp'+n,6);}
  else if(M.k==='med'&&p0==='unload'&&ph==='up')v7Say('mhDel',{u,cnt:Math.max(1,M.lastN||M.load.length),ccp:M.dest&&M.dest.k==='ccp'},'mhDl'+n,10);
  else if(M.k==='cargo'&&p0==='sling'&&ph!=='sling')v7Say('chDrop',{u},'chDr'+n,8);}
/* 미사일 발사 차량: 세움 → 발사 → 재장전 */
if(typeof telTick==='function'){const _tt=telTick;telTick=function(n,f,dt){const S0=f&&f.tl?f.tl.st:null,am0=f&&f.tl?f.tl.am:null;const r=_tt.apply(this,arguments);
  try{const S=f&&f.tl;if(S&&S0!==S.st&&v7Tell(n,null,1)){const tc=v7Tel(n);
      if(S0==='move'&&S.st==='erect'&&S.job){const sec=(GEAR.tel.erect[S.job.kind]||10);v7Say('telSet',{nat:n,tc,kind:S.job.kind,sec},'telS'+n,5);}
      else if(S0==='erect'&&S.st==='lower'&&S.job){const J=S.job;const d=Math.hypot(J.c+.5-f.x,J.r+.5-f.z);const F=GEAR.fly[J.kind]||GEAR.fly.cruise;const sec=Math.max(2,Math.round(F[0]+d*F[1]));
        v7Say('telFire',{nat:n,tc,kind:J.kind,sec},'telF'+n,3);if(sec>=8)VOX.tm.push({at:v7T()+2.5,k:'telAll',o:{nat:n,kind:J.kind,sec:Math.max(2,sec-3),x:J.c+.5,z:J.r+.5},g:G});}}
    if(S&&am0!=null&&am0<=0&&S.am>0&&v7Tell(n,null,0))v7Say('telRl',{nat:n,tc:v7Tel(n)},'telR'+n,20);}catch(e){}return r;};}
/* 포격: 무전 순서를 실제 포탄 시각에(방렬·조준 뒤 첫 발, 탄착 5초 전, 마지막 탄착 뒤 사격 종료) */
regWrap('support',7995,'vox7-fire',(next,n,k,r,c)=>{const L0=(G&&G.shells||[]).length;const ok=next(n,k,r,c);
  try{if(!ok||VOX7.off||(k!=='arty'&&k!=='smoke')||typeof document==='undefined'||!voxHears(n))return ok;const t=v7T();
    const S=(G.shells||[]).slice(L0).filter(s=>s.n===n);if(!S.length)return ok;
    const drop=k==='arty'?['shot','splash','eom']:['splash'];VOX.tm=VOX.tm.filter(x=>!(x.g===G&&x.o&&x.o.nat===n&&drop.includes(x.k)&&x.at>t));
    const t0=Math.min(...S.map(s=>s.t0)),hit=Math.min(...S.map(s=>s.t0+s.T)),end=Math.max(...S.map(s=>s.t0+s.T));
    if(k==='arty'){if(t0-t>5)VOX.tm.push({at:t+2.2,k:'lay',o:{nat:n,sec:Math.round(t0-t-1)},g:G});VOX.tm.push({at:Math.max(t+1.4,t0),k:'shot',o:{nat:n},g:G});VOX.tm.push({at:end+6,k:'eom',o:{nat:n},g:G});}
    if(hit-t0>=6)VOX.tm.push({at:hit-5,k:'splash',o:{nat:n,pre:1},g:G});else VOX.tm.push({at:Math.max(t+2,hit),k:'splash',o:{nat:n,now:1},g:G});}
  catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return ok;});
/* 포대 진지 변환 */
if(typeof baseScoot==='function'){const _bs=baseScoot;baseScoot=function(n,f){const mv0=f&&f.mv;const r=_bs.apply(this,arguments);
  try{if(f&&f.mv!==mv0&&v7Tell(n,null,0))v7Say('scoot',{nat:n},'scoot'+n,30);}catch(e){}return r;};}
/* 킬체인: 시설 탐지·식별, 피해 평가 */
if(typeof kcSee==='function'){const _ks=kcSee;kcSee=function(n,K,key,o,lv,src){const T0=K&&K.list?K.list.get(key):null;const lv0=T0?T0.lv:0;const T=_ks.apply(this,arguments);
  try{if(T&&T.k==='fort'&&T.lv!==lv0&&kcTell(n)&&v7Tell(n,null,1)){const W=v7KcWho(n,T,T.src);v7Say(T.lv>=3?'kcId':'kcDet',{nat:n,T,src:T.src,who:W.who,u:W.u},'kc'+n,10);}}catch(e){}return T;};}
if(typeof kcBda==='function'){const _kb=kcBda;kcBda=function(n,K,T,see){const r0=T?T.res:null,p0=T?T.ph:null;const r=_kb.apply(this,arguments);
  try{if(T&&T.k==='fort'&&(T.res!==r0||(T.ph==='bda'&&p0!=='bda'))&&T.res&&kcTell(n)&&v7Tell(n,null,1)){const W=v7KcWho(n,T,see?'eye':'drone');
    v7Say('kcBda',{nat:n,T,res:T.res,done:T.ph==='done',who:W.who,u:W.u},'kcB'+n,6);}}catch(e){}return r;};}
/* 기지 시설 피격: 06ze가 보내는 'baseLost'에 문장이 생겼다. AI 세력도 들리면 말한다 */
/* 건물 붕괴: 가까이 있는 우리 부대가 보고 */
regHook('wrkCollapse',7990,'vox7-collapse',function(r,c){try{if(VOX7.off||typeof document==='undefined'||!G||!G.order)return;const x=c+.5,z=r+.5;
  for(const n of G.order){if(!G.nats[n]||!G.nats[n].alive||!voxHears(n))continue;let sp=null,bd=5,own=0,foe=0;
    for(const u of G.units){if(UT[u.type].fly)continue;const d=Math.hypot(u.x-x,u.z-z);if(u.nat===n){if(d<1.3)own++;if(d<bd){bd=d;sp=u;}}else if(d<1.3&&seen(u,n))foe++;}
    if(sp&&v7Tell(n,sp,own>0))v7Say('collapse',{u:sp,x,z,own,foe},'col'+n,15);}}catch(e){}});
/* 드론 발견: 'contact' 대신 드론 전용 말 */
if(typeof FXH==='object'){FXH.uasSpot=function(u,d){try{if(!u||!d||!v7Tell(u.nat,u,0))return;v7Say('uas',{u,d},'uas'+u.nat,10);}catch(e){}};}
/* 헬기 증원 */
if(typeof ohpLift==='function'){const _ol=ohpLift;ohpLift=function(n,u,r,c,i){const ret=_ol.apply(this,arguments);try{if(u&&v7Tell(n,null,0)&&G.objs[i])v7Say('hlift',{nat:n,u,obj:G.objs[i].name},'hlift'+n,8);}catch(e){}return ret;};}
if(typeof ohpArrive==='function'){const _oa=ohpArrive;ohpArrive=function(l){const ret=_oa.apply(this,arguments);try{if(l&&l.u&&v7Tell(l.n,l.u,0)&&G.objs[l.i])v7Say('hland',{u:l.u,obj:G.objs[l.i].name},'hland'+l.n,6);}catch(e){}return ret;};}
/* 공병 장비 */
if(typeof avLay==='function'){const _al=avLay;avLay=function(u){const k=u&&u._av?u._av.k:null;const ret=_al.apply(this,arguments);try{if(ret===true&&v7Tell(u.nat,u,1))v7Say('avlb',{u,gap:k==='gap'},'avlb'+u.nat,8);}catch(e){}return ret;};}
if(typeof mcFire==='function'){const _mf=mcFire;mcFire=function(u,A){const ret=_mf.apply(this,arguments);try{if(u&&v7Tell(u.nat,u,1))v7Say('mclv',{u},'mclv'+u.nat,6);}catch(e){}return ret;};}
if(typeof mcBoom==='function'){const _mb=mcBoom;mcBoom=function(m){const ret=_mb.apply(this,arguments);try{const u=m&&G.units.find(q=>q.id===m.by);if(u&&v7Tell(u.nat,u,1))v7Say('mclvOk',{u,x:(m.x0+m.x1)/2,z:(m.z0+m.z1)/2},'mclvOk'+u.nat,6);}catch(e){}return ret;};}
/* 소대 전투력(녹황적흑) 보고 */
if(typeof suphRep==='function'){const _sr=suphRep;suphRep=function(p,M,s){const ret=_sr.apply(this,arguments);try{const u=(M||[]).find(q=>q&&G.units.includes(q));if(!u||!v7Tell(p.nat??u.nat,u,0))return ret;
    const e=voxEch(u);const pw=`${voxHqName(u.nat)} ${e&&e.pl?e.pl:1}`;const m=String(s).match(/\((\d+%?)\)/);v7Say('plt',{u,nat:u.nat,s:String(s),pw,pct:m?m[1].replace(/%?$/,'%'):''},'plt'+u.nat,12);}catch(e){}return ret;};}
/* 매 초: 헬기 단계, 차량 연료 부족 */
{const _sc=voxScan;voxScan=function(){_sc();if(VOX7.off)return;try{
  for(const u of G.units){if(u.mh&&(u.mh.k==='med'||u.mh.k==='cargo')){v7Heli(u);continue;}   // u.mh는 쥐구멍 파기(05n-under)도 쓴다
    if(typeof fuOf==='function'&&typeof fuCap==='function'&&UT[u.type].cls==='veh'&&u.type!=='fuel'&&voxHears(u.nat)){const C=fuCap(u);if(!C)continue;const f=fuOf(u)/C;
      if(f<.2&&!u._v7fu){u._v7fu=1;if(v7Tell(u.nat,u,0))v7Say('fuel',{u,pc:Math.max(5,Math.round(f*20)*5)},'fuel'+u.nat,20);}else if(f>.5)u._v7fu=0;}}}catch(e){}};}
