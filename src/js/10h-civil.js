/* ===================== CAMPAIGN: 분열의 시대 (내전 장편) =====================
   "시빌워 분열의시대 캠페인 잇었으면 좀 라운드 많은 캠페인", "진행하면서 지도가 바뀌고 나라를 가로질러 나아가게" (2026-11-12).
   가상의 내전. 쿠데타로 나라가 갈라졌고, 서부 연합군(플레이어)이 서쪽 국경에서 수도 중원시까지 열두 임무를 차례로 싸워 나간다.
   임무마다 지도 종류가 다르다: 농촌 → 숲 → 항구 → 공업 단지 → 산악 → 비행장 → 운하 → 신도시 → 성곽 도시 → 큰 강 → 사막 → 수도.
   계절도 가을 → 겨울 → 봄 → 여름으로 흐른다. 임무 엔진은 10g-ops(opsDef: atk·def·raid·cvy)를 그대로 쓴다.
   이어지는 부대(명부): 임무에 이기면 살아남은 지상 부대(호송 트럭 빼고, 많아야 CIV.keep개)가 경험치·계급·이름 붙은 베테랑과 함께
   localStorage CIV_K에 남는다. 바로 다음 임무를 시작하면 그 부대가 서쪽 가장자리에 나오고(임무 기본 병력 M.blue 대신),
   CIV.min개보다 적으면 기본 병력에서 모자란 만큼 채운다. 잃은 병사는 신병이 메워 경험치가 조금 묽어진다(05j-vet 고참 명부와 같은 셈).
   M.fresh: 늘 새로 오는 후방 부대(명부와 상관없이). 다른 임무를 다시 하면 그 임무의 기본 병력으로 싸운다. */
const CIV={keep:14,min:8,xpKeep:.6};
const CIV_K='triad-civil-roster';
function civLoad(){try{if(typeof localStorage==='undefined')return null;const o=JSON.parse(localStorage.getItem(CIV_K)||'null');return o&&Array.isArray(o.u)?o:null;}catch(e){return null;}}
function civSave(o){try{if(typeof localStorage!=='undefined')localStorage.setItem(CIV_K,JSON.stringify(o));}catch(e){}}
/* 이번 임무에 이어 올 부대: 바로 앞 임무를 이기고 남긴 명부 */
function civCarry(M){const R=civLoad();return R&&R.at===M.no-1&&M.no>1?R.u:null;}
/* 끝난 판에서 명부를 만든다 */
function civRosterOf(){const out=[];
  for(const u of G.units){if(u.nat!==0||u.hp<=0||u.cvy||UT[u.type].fly||UT[u.type].logi)continue;
    const M=typeof menOf==='function'?menOf(u):null,ok=M&&typeof casAble==='function'?casAble(u).length:1,tot=M?M.length:1;
    out.push({t:u.type,xp:Math.round((u.xp||0)*(CIV.xpKeep+(1-CIV.xpKeep)*ok/Math.max(1,tot))),vn:u.vn||null});}
  out.sort((a,b)=>b.xp-a.xp);return out.slice(0,CIV.keep);}
function civDef(D){const M=opsDef({op:'civil',nats:CIV_NATS,...D});
  M.units=function(){const C=civCarry(M);const base=M.blue;
    if(C){const need=Math.max(0,CIV.min-C.length);M.blue=[...(M.fresh||[]),...base.filter(x=>x[0]!=='sup').slice(0,need)];}
    else M.blue=[...(M.fresh||[]),...base];
    opsUnits(M);M.blue=base;
    if(C){G.camp.st.carry=C.length;let i=0;
      for(const e of C){const dr=((i%2)?1:-1)*(1+Math.floor(i/2)*1.5);const u=campPut(0,e.t,opsR(dr),UT[e.t]&&UT[e.t].cls==='veh'?2:1,{bldg:false});i++;if(!u)continue;
        u.xp=e.xp||0;if(typeof rankOf==='function')u.rank=rankOf(u.xp);u.mor=80+(u.rank||0)*5;if(e.vn)u.vn=e.vn;u.civ=1;}
      campMsg(`앞 임무에서 살아남은 부대 ${C.length}개가 함께합니다`);}};
  return M;}
const CIV_NATS=[{name:'서부 연합군',full:'서부 연합 임시정부군'},{name:'중앙 정부군',full:'중앙 정부 친위군'}];
const CIV_IDS=[];
const civ=(D)=>{CIV_IDS.push(D.id);return civDef(D);};

/* ---------- 1. 국경 마을 (농촌, 가을) ---------- */
civ({id:'cv1',no:1,K:'atk',n:'국경 마을',kind:'마을 공격',when:'분열 3일째 06:20 · 서부 국경 들말',seed:30301,limit:13*60,hour:6.3,layout:'country',clime:'autumn',relief:'hills',wx:'fog',
  T:8*60,L:4,why:'들말 해방',
  brief:['쿠데타 세력이 스스로를 중앙 정부라 부르며 수도를 쥐었습니다. 서쪽 여섯 도는 이를 따르지 않고 서부 연합을 세웠고, 우리는 수도까지 가는 긴 길의 첫발을 뗍니다.',
    '국경 마을 들말에 정부군 경비대가 있습니다. 안개가 걷히기 전에 마을 회관과 곡물 창고를 빼앗으세요. 이 임무에서 살아남은 부대는 다음 임무로 이어집니다.'],
  goals:['마을 회관 점령','곡물 창고 점령','(선택) 고개 초소 점령'],
  intel:'정부군 경비대는 소총분대 셋과 기관총, 장갑차 한 대입니다. 4분 뒤 동쪽에서 작은 증원이 옵니다.',
  force:'소총분대 4 · 기관총팀 · 대전차팀 · 박격포 · 험비 2 · 장갑차. 살아남은 부대는 다음 임무로 이어집니다.',
  stars:['임무 성공','잃은 부대 4개 이하','8분 안에 끝내기'],need:[0,1],
  objs:[{dr:-2,c:28,name:'마을 회관',owner:1,b:1},{dr:5,c:32,name:'곡물 창고',owner:1,b:1},{dr:-10,c:36,name:'고개 초소',owner:1}],
  blue:[['rifle',-4,2],['rifle',-1,2],['rifle',1,2],['rifle',4,2],['mg',-2,1],['at',2,1],['mortar',0,1,{post:1}],['hmv',-6,3],['hmv',6,3],['ifv',0,3]],
  red:[['rifle',-2,28,{bldg:true,post:1}],['rifle',5,32,{bldg:true,post:1}],['mg',-1,29,{post:1}],['rifle',-10,36,{post:1}],['bmp',2,34]],
  waves:[{t:240,side:'e',span:[18,34],u:['rifle','rifle','mg','hmv'],msg:'정부군 증원이 동쪽 길로 옵니다'},{t:480,side:'e',span:[18,34],u:['bmp','rifle','at']}]});
/* ---------- 2. 검은 숲 (숲, 가을) ---------- */
civ({id:'cv2',no:2,K:'cvy',n:'검은 숲',kind:'보급 호송',when:'분열 6일째 11:00 · 검은 숲 벌목길',seed:30602,limit:13*60,hour:11,layout:'forest',clime:'autumn',relief:'hills',wx:'clear',
  cvy:{n:6,need:3,go:60,at:0,exit:[0],msg:'탄약 트럭 출발! 숲길을 지나 동쪽 전진 기지로 갑니다'},L:5,
  brief:['들말을 되찾자 국경 너머 의용병이 몰려왔습니다. 그러나 탄약이 모자랍니다. 트럭 여섯 대가 검은 숲 벌목길을 지나 동쪽 전진 기지로 가야 합니다.',
    '트럭은 1분 뒤에 스스로 출발합니다. 숲속 매복을 먼저 걷어 내세요. 앞 7칸 안에 아는 적이 있으면 트럭은 멈춰 기다립니다.'],
  goals:['트럭 3대 이상을 동쪽 출구까지','숲길 매복 걷어 내기','(선택) 여섯 대 모두 보내기'],
  intel:'정부군 산악 경찰대가 벌목장과 호숫가에 대전차팀·기관총을 숨겼습니다. 2분마다 숲에서 습격조가 나옵니다.',
  force:'앞 임무에서 살아남은 부대(없으면 소총분대 3 · 기관총팀 · 험비 2 · 장갑차) + 새로 온 험비 1 · 트럭 6.',
  stars:['임무 성공','트럭 여섯 대 모두 도착','잃은 부대 5개 이하'],
  objs:[{dr:0,c:22,name:'벌목장'},{dr:1,c:36,name:'호숫가 길목'}],
  fresh:[['hmv',0,4]],
  blue:[['rifle',-4,2],['rifle',4,2],['rifle',-6,2],['mg',6,2],['hmv',-3,3],['hmv',3,3],['ifv',-1,4],['at',-7,1]],
  red:[['at',-2,22,{post:1}],['mg',2,23,{post:1}],['rifle',0,24],['at',3,36,{post:1}],['rifle',-1,37,{post:1}],['mg',1,38,{post:1}]],
  waves:[{t:120,side:'n',span:[14,30],u:['rifle','at'],msg:'숲에서 습격조가 나옵니다'},{t:240,side:'s',span:[14,30],u:['rifle','mg']},{t:360,side:'n',span:[26,44],u:['rifle','at','mg']},{t:480,side:'e',span:[18,34],u:['bmp','rifle']}]});
/* ---------- 3. 북항 (항구, 가을) ---------- */
civ({id:'cv3',no:3,K:'atk',n:'북항',kind:'항구 점령',when:'분열 10일째 05:30 · 북항',seed:31003,limit:15*60,hour:5.5,layout:'port',clime:'autumn',relief:'flat',wx:'clear',
  T:9*60,L:6,why:'북항 점령',
  brief:['서부 연합이 살아남으려면 바다로 나가는 문이 있어야 합니다. 정부군 해군 기지가 있는 북항을 빼앗으면 외국 지원 물자가 들어옵니다.',
    '새벽에 항만 사무소와 부두를 빼앗으세요. 컨테이너 사이는 숨을 곳도, 매복도 많습니다.'],
  goals:['항만 사무소 점령','부두 점령','(선택) 등대 언덕 점령'],
  intel:'해군 육전대가 항만 사무소와 부두를 지키고, 장갑차 둘과 박격포가 있습니다. 5분 뒤 북쪽에서 기갑 예비대가 옵니다.',
  force:'앞 임무에서 살아남은 부대 + 새로 온 전차 2 · 소총분대 · 공병.',
  stars:['임무 성공','잃은 부대 6개 이하','9분 안에 끝내기'],need:[0,1],
  objs:[{dr:-3,c:20,name:'항만 사무소',owner:1,b:1},{dr:4,c:26,name:'부두',owner:1},{dr:-12,c:14,name:'등대 언덕',owner:1}],
  fresh:[['tank',-2,3],['tank',2,3],['rifle',0,1],['eng',1,1]],
  blue:[['ifv',-4,2],['ifv',4,2],['rifle',-6,1],['rifle',-1,1],['rifle',6,1],['mg',-3,1],['at',3,1],['mortar',-8,1,{post:1}]],
  red:[['rifle',-3,20,{bldg:true,post:1}],['mg',-2,21,{bldg:true,post:1}],['bmp',4,26,{post:1}],['at',5,25,{post:1}],['rifle',3,27,{post:1}],['mg',-12,14,{post:1}],['bmp',-6,30],['mortar',0,32,{post:1}],['rifle',-4,22,{bldg:true,post:1}],['at',2,28,{post:1}]],
  waves:[{t:300,side:'n',span:[16,36],u:['tank','bmp','rifle','rifle'],msg:'북쪽 해안 도로로 정부군 기갑 예비대가 옵니다'},{t:540,side:'e',span:[10,30],u:['bmp','rifle','at','mg']}]});
/* ---------- 4. 제철소 (공업 단지, 늦가을) ---------- */
civ({id:'cv4',no:4,K:'def',n:'제철소의 밤',kind:'공장 방어',when:'분열 15일째 19:00 · 동강 제철소',seed:31504,limit:13*60,hour:19,layout:'industrial',clime:'autumn',relief:'flat',wx:'rain',
  key:0,hold:60,L:6,
  brief:['북항을 잃은 정부군이 반격에 나섰습니다. 노동자들이 우리 편에 선 동강 제철소가 첫 표적입니다. 제철소를 잃으면 탄약 공장도 잃습니다.',
    '빗속의 밤, 13분을 버티세요. 용광로 건물을 60초 넘게 빼앗기면 실패입니다.'],
  goals:['용광로 건물을 13분 지키기','빼앗기면 60초 안에 되찾기','(선택) 철도 하역장 지키기'],
  intel:'정부군은 동쪽과 북쪽에서 번갈아 오고, 4분과 9분에 전차를 앞세운 큰 공세가 옵니다. 밤이라 정부군도 멀리 보지 못합니다.',
  force:'앞 임무에서 살아남은 부대 + 제철소 노동자 민병(소총분대 2 · 기관총팀).',
  stars:['임무 성공','용광로를 한 번도 빼앗기지 않기','잃은 부대 6개 이하'],
  objs:[{dr:0,c:24,name:'용광로 건물',owner:0,b:1},{dr:-7,c:28,name:'철도 하역장',owner:0}],
  fresh:[['rifle',0,24,{bldg:true,post:1}],['rifle',1,23,{bldg:true,post:1}],['mg',-1,25,{bldg:true,post:1}]],
  blue:[['rifle',-7,28,{post:1}],['at',2,25,{post:1}],['at',-2,25,{post:1}],['tank',0,17],['ifv',3,17],['mortar',0,12,{post:1}],['rifle',2,20],['mg',-6,27,{post:1}]],
  forts:[[0,'sandbag',0,26.3,Math.PI/2],[0,'sandbag',2,26.3,Math.PI/2],[0,'sandbag',-2,26.3,Math.PI/2],[0,'wire',0,28.5,Math.PI/2],[0,'wire',3,28.5,Math.PI/2]],
  red:[['mortar',0,46,{post:1}]],
  waves:[{t:45,side:'e',span:[18,34],u:['rifle','rifle','mg'],msg:'정부군이 빗속을 뚫고 다가옵니다'},{t:150,side:'n',span:[22,42],u:['rifle','at']},
    {t:240,side:'e',span:[18,34],u:['tank','bmp','rifle','rifle'],msg:'정부군 전차가 제철소 정문으로 옵니다'},{t:360,side:'n',span:[22,42],u:['rifle','rifle','mg']},
    {t:540,side:'e',span:[18,34],u:['tank','tank','bmp','rifle','rifle','eng'],msg:'정부군의 큰 공세입니다'},{t:660,side:'s',span:[22,42],u:['bmp','rifle','at']}],
  bw:[{t:420,u:['rifle','at','mg'],msg:'북항에서 보낸 증원이 도착했습니다'}]});
/* ---------- 5. 하늘재 고개 (산악, 겨울) ---------- */
civ({id:'cv5',no:5,K:'atk',n:'하늘재 고개',kind:'산악 돌파',when:'분열 24일째 08:00 · 하늘재',seed:32405,limit:15*60,hour:8,layout:'alpine',clime:'winter',relief:'alpine',wx:'clear',
  T:10*60,L:6,why:'하늘재 돌파',
  brief:['겨울이 왔습니다. 수도로 가는 큰길은 정부군이 겹겹이 막았지만, 하늘재 고개를 넘으면 그 뒤로 돌아 들어갈 수 있습니다.',
    '고갯마루 산장과 봉우리 관측소를 빼앗으세요. 바위벽은 산악병만 오릅니다. 차량은 산길로만 다닙니다.'],
  goals:['고갯마루 산장 점령','봉우리 관측소 점령','(선택) 산길 초소 점령'],
  intel:'정부군 산악 대대가 산장과 봉우리에 기관총과 저격수를, 바위벽 위에 산악병을 두었습니다. 6분 뒤 고개 너머에서 증원이 옵니다.',
  force:'앞 임무에서 살아남은 부대 + 새로 온 산악병 2.',
  stars:['임무 성공','잃은 부대 6개 이하','10분 안에 끝내기'],need:[0,1],
  objs:[{dr:0,c:30,name:'고갯마루 산장',owner:1,b:1},{dr:-8,c:36,name:'봉우리 관측소',owner:1},{dr:7,c:24,name:'산길 초소',owner:1}],
  fresh:[['alp',-2,2],['alp',2,2]],
  blue:[['rifle',-4,1],['rifle',4,1],['rifle',0,1],['mg',-6,1],['at',6,1],['sniper',-3,1],['ifv',0,3],['mortar',-8,1,{post:1}]],
  red:[['rifle',0,30,{bldg:true,post:1}],['mg',1,31,{post:1}],['sniper',-8,36,{post:1}],['mg',-7,35,{post:1}],['rifle',7,24,{post:1}],['at',6,25,{post:1}],['mortar',-2,40,{post:1}],['rifle',-1,32,{post:1}],['alp',2,33,{post:1}]],
  waves:[{t:360,side:'e',span:[18,34],u:['rifle','rifle','mg','at'],msg:'고개 너머에서 정부군 증원이 넘어옵니다'},{t:600,side:'e',span:[18,34],u:['bmp','rifle','rifle']}]});
/* ---------- 6. 공군 기지 (비행장, 겨울 밤) ---------- */
civ({id:'cv6',no:6,K:'raid',n:'얼어붙은 활주로',kind:'공군 기지 기습',when:'분열 27일째 02:00 · 백령 공군 기지',seed:32706,limit:11*60,hour:2,layout:'airfield',clime:'winter',relief:'flat',wx:'clear',
  T:6*60,L:5,
  brief:['고개를 넘자 정부군 공군 기지가 눈앞입니다. 여기서 뜨는 공격 헬기가 우리 진격로를 날마다 때립니다.',
    '밤에 들어가 대공 차량 둘과 헬기 연료 트럭 셋을 부수세요. 기지 경비대가 깨어나기 전에 끝내야 합니다.'],
  goals:['대공 차량 2대와 연료 트럭 3대 격파','6분 안에 끝내기','잃은 부대 5개 이하'],
  intel:'격납고와 관제탑에 경비 소총분대 셋과 기관총, 장갑차가 있습니다. 2분 30초 뒤부터 즉응부대가 몰려옵니다.',
  force:'앞 임무에서 살아남은 부대 + 새로 온 공병 · 저격수.',
  stars:['임무 성공','6분 안에 끝내기','잃은 부대 5개 이하'],
  objs:[{dr:-2,c:36,name:'격납고 지대',owner:1},{dr:6,c:30,name:'관제탑',owner:1,b:1}],
  fresh:[['eng',1,3],['sniper',-3,5]],
  blue:[['rifle',-1,4],['rifle',1,4],['rifle',3,4],['at',0,6],['at',2,6],['ifv',-2,2],['ifv',4,2],['hmv',1,1]],
  red:[['spaa',-3,35,{tg:1,post:1}],['aa',1,35,{tg:1,post:1}],['sup',-2,39,{tg:1,post:1}],['sup',0,39,{tg:1,post:1}],['sup',2,39,{tg:1,post:1}],
    ['rifle',-4,36,{post:1}],['rifle',2,37,{post:1}],['mg',6,30,{bldg:true,post:1}],['bmp',4,40,{post:1}]],
  waves:[{t:150,side:'e',span:[18,34],u:['bmp','rifle','rifle'],msg:'기지 즉응부대가 달려옵니다'},{t:270,side:'n',span:[28,44],u:['rifle','at','mg']},{t:390,side:'e',span:[18,34],u:['tank','rifle','rifle']}]});
/* ---------- 7. 운하 도시 (운하, 늦겨울) ---------- */
civ({id:'cv7',no:7,K:'atk',n:'운하 도시',kind:'시가지 공격',when:'분열 38일째 07:00 · 수향시',seed:33807,limit:15*60,hour:7,layout:'canal',clime:'winter',wx:'fog',
  T:10*60,L:7,why:'수향시 해방',
  brief:['헬기를 잃은 정부군이 운하 도시 수향으로 물러나 다리마다 진지를 팠습니다. 수향을 지나야 평야로 나갈 수 있습니다.',
    '시청과 중앙 다리목을 빼앗으세요. 운하는 다리로만 건넙니다. 안개 속이라 가까이 가야 보입니다.'],
  goals:['시청 점령','중앙 다리목 점령','(선택) 수문 점령'],
  intel:'정부군 보병 대대가 시청과 다리목을 지키고, 다리마다 기관총이 있습니다. 5분과 9분에 반격이 옵니다.',
  force:'앞 임무에서 살아남은 부대 + 새로 온 전차 · 장갑차 · 소총분대 2.',
  stars:['임무 성공','잃은 부대 7개 이하','10분 안에 끝내기'],need:[0,1],
  objs:[{dr:0,c:30,name:'시청',owner:1,b:1},{dr:4,c:24,name:'중앙 다리목',owner:1},{dr:-8,c:26,name:'수문',owner:1}],
  fresh:[['tank',0,3],['ifv',2,3],['rifle',-2,1],['rifle',2,1]],
  blue:[['rifle',-5,1],['rifle',5,1],['mg',-3,1],['at',3,1],['eng',0,1],['mortar',-7,1,{post:1}],['ifv',-2,3]],
  red:[['rifle',0,30,{bldg:true,post:1}],['mg',1,29,{bldg:true,post:1}],['at',-1,31,{bldg:true,post:1}],['mg',4,25,{post:1}],['rifle',5,24,{post:1}],['rifle',-8,26,{post:1}],['bmp',2,34],['mortar',0,40,{post:1}],['rifle',2,31,{bldg:true,post:1}],['sniper',-3,32,{bldg:true,post:1}]],
  waves:[{t:300,side:'e',span:[16,36],u:['tank','bmp','rifle','rifle'],msg:'정부군 반격: 동쪽에서 전차가 옵니다'},{t:540,side:'n',span:[24,44],u:['bmp','rifle','at','mg']}]});
/* ---------- 8. 신도시 (교외, 봄) ---------- */
civ({id:'cv8',no:8,K:'def',n:'봄비 내리는 신도시',kind:'교두보 방어',when:'분열 52일째 14:00 · 새벌 신도시',seed:35208,limit:14*60,hour:14,layout:'suburb',clime:'temp',relief:'flat',wx:'rain',
  key:0,hold:60,L:7,
  brief:['봄이 왔습니다. 수도 외곽 새벌 신도시에 교두보를 세웠지만, 정부군이 친위 기갑 여단을 보내 우리를 밀어내려 합니다.',
    '14분을 버티세요. 쇼핑몰 지휘소를 60초 넘게 빼앗기면 실패입니다.'],
  goals:['쇼핑몰 지휘소를 14분 지키기','빼앗기면 60초 안에 되찾기','(선택) 학교 지키기'],
  intel:'친위 기갑 여단의 전차와 장갑차가 큰길로, 보병이 주택가 골목으로 옵니다. 6분과 11분에 큰 공세가 옵니다.',
  force:'앞 임무에서 살아남은 부대 + 지휘소 경비(소총분대 2 · 대전차팀 2).',
  stars:['임무 성공','지휘소를 한 번도 빼앗기지 않기','잃은 부대 7개 이하'],
  objs:[{dr:0,c:22,name:'쇼핑몰 지휘소',owner:0,b:1},{dr:-7,c:26,name:'학교',owner:0,b:1}],
  fresh:[['rifle',0,22,{bldg:true,post:1}],['rifle',1,21,{bldg:true,post:1}],['at',2,23,{post:1}],['at',-2,23,{post:1}]],
  blue:[['rifle',-7,26,{bldg:true,post:1}],['mg',0,23,{bldg:true,post:1}],['tank',0,15],['ifv',3,15],['mortar',0,10,{post:1}],['rifle',-3,20],['mg',-6,25,{post:1}]],
  forts:[[0,'sandbag',0,24.3,Math.PI/2],[0,'sandbag',2,24.3,Math.PI/2],[0,'sandbag',-2,24.3,Math.PI/2],[0,'hedgehog',3,27,Math.PI/2],[0,'hedgehog',-3,27,Math.PI/2]],
  red:[['mortar',0,44,{post:1}]],
  waves:[{t:50,side:'e',span:[16,36],u:['bmp','rifle','rifle'],msg:'친위 기갑 여단 선봉이 큰길로 옵니다'},{t:180,side:'n',span:[24,44],u:['rifle','rifle','mg']},
    {t:360,side:'e',span:[16,36],u:['tank','tank','bmp','rifle','rifle'],msg:'친위 여단의 큰 공세입니다'},{t:480,side:'s',span:[24,44],u:['rifle','at','mg']},
    {t:660,side:'e',span:[16,36],u:['tank','tank','bmp','bmp','rifle','rifle'],msg:'친위 여단의 마지막 공세입니다'},{t:760,side:'n',span:[24,44],u:['bmp','rifle','at']}],
  bw:[{t:420,u:['tank','ifv','rifle'],msg:'아군 기갑 증원이 도착했습니다'}]});
/* ---------- 9. 옛 성곽 도시 (구시가, 봄) ---------- */
civ({id:'cv9',no:9,K:'atk',n:'성곽 도시',kind:'구시가 공격',when:'분열 60일째 05:50 · 옛 도읍 한벌',seed:36009,limit:15*60,hour:5.8,layout:'oldtown',clime:'temp',relief:'hills',wx:'clear',
  T:10*60,L:7,why:'한벌 해방',
  brief:['수도로 가는 마지막 관문, 옛 도읍 한벌입니다. 성곽과 좁은 골목에 정부군 친위대가 들어앉았습니다.',
    '성문과 옛 궁궐을 빼앗으세요. 골목은 보병이, 큰길은 전차가 맡습니다. 공병으로 담을 터서 길을 낼 수 있습니다.'],
  goals:['성문 점령','옛 궁궐 점령','(선택) 종루 점령'],
  intel:'친위대가 성문 위에 기관총을, 궁궐에 대전차팀과 저격수를 두었습니다. 5분 뒤 동쪽에서 전차가 옵니다.',
  force:'앞 임무에서 살아남은 부대 + 새로 온 공병 2 · 자주포.',
  stars:['임무 성공','잃은 부대 7개 이하','10분 안에 끝내기'],need:[0,1],
  objs:[{dr:0,c:24,name:'성문',owner:1,b:1},{dr:2,c:33,name:'옛 궁궐',owner:1,b:1},{dr:-8,c:30,name:'종루',owner:1,b:1}],
  fresh:[['eng',-1,1],['eng',1,1],['spg',-8,1,{post:1}]],
  blue:[['tank',-2,3],['tank',2,3],['rifle',-4,1],['rifle',4,1],['rifle',0,1],['mg',-6,1],['at',6,1],['sniper',3,1]],
  red:[['mg',0,24,{bldg:true,post:1}],['rifle',1,23,{bldg:true,post:1}],['at',2,33,{bldg:true,post:1}],['sniper',3,34,{bldg:true,post:1}],['rifle',1,32,{bldg:true,post:1}],['rifle',-8,30,{bldg:true,post:1}],['mortar',0,40,{post:1}],['rifle',-1,25,{bldg:true,post:1}],['at',1,26,{post:1}],['mg',3,32,{bldg:true,post:1}]],
  forts:[[1,'wire',0,21.5,Math.PI/2],[1,'wire',-3,21.5,Math.PI/2],[1,'wire',3,21.5,Math.PI/2]],
  waves:[{t:300,side:'e',span:[16,36],u:['tank','bmp','rifle'],msg:'동쪽에서 정부군 전차가 옵니다'},{t:540,side:'n',span:[24,44],u:['rifle','rifle','at','mg']}]});
/* ---------- 10. 큰 강 (강, 여름) ---------- */
civ({id:'cv10',no:10,K:'atk',n:'한가람 도하',kind:'다리 확보',when:'분열 71일째 04:40 · 한가람 강',seed:37110,limit:15*60,hour:4.7,layout:'river',clime:'temp',relief:'flat',wx:'fog',
  T:10*60,L:7,why:'한가람 다리 확보',
  brief:['여름. 수도 앞을 가로지르는 한가람 강입니다. 정부군은 다리 하나만 남기고 모두 끊었습니다.',
    '새벽 안개를 틈타 남은 다리 서단과 동단을 모두 빼앗으세요. 강은 다리로만 건넙니다.'],
  goals:['다리 서단 점령','다리 동단 점령','(선택) 강변 발전소 점령'],
  intel:'다리 동단에 정부군 진지와 전차가, 강변 건물에 기관총과 대전차팀이 있습니다. 6분 뒤 수도에서 반격이 옵니다.',
  force:'앞 임무에서 살아남은 부대 + 새로 온 연막 박격포 차량 · 장갑차 2.',
  stars:['임무 성공','잃은 부대 7개 이하','10분 안에 끝내기'],need:[0,1],
  objs:[{dr:0,c:20,name:'다리 서단',owner:1},{dr:0,c:33,name:'다리 동단',owner:1},{dr:-9,c:36,name:'강변 발전소',owner:1,b:1}],
  fresh:[['mortv',-6,1,{post:1}],['ifv',-2,3],['ifv',2,3]],
  blue:[['tank',0,3],['rifle',-4,1],['rifle',4,1],['rifle',0,1],['mg',-6,1],['at',6,1],['eng',1,1]],
  red:[['rifle',0,20,{post:1}],['mg',1,21,{post:1}],['tank',0,35,{post:1}],['at',2,34,{post:1}],['rifle',-2,34,{post:1}],['mg',-9,36,{bldg:true,post:1}],['mortar',0,42,{post:1}]],
  waves:[{t:360,side:'e',span:[16,36],u:['tank','bmp','rifle','rifle'],msg:'수도에서 정부군 반격이 옵니다'},{t:600,side:'e',span:[16,36],u:['bmp','bmp','rifle','at']}]});
/* ---------- 11. 남부 사막 (사막, 한여름) ---------- */
civ({id:'cv11',no:11,K:'raid',n:'사막의 미사일',kind:'미사일 기지 기습',when:'분열 80일째 01:00 · 남부 소금 사막',seed:38011,limit:12*60,hour:1,layout:'country',clime:'desert',relief:'flat',wx:'clear',
  T:7*60,L:6,
  brief:['수도를 앞두고 첩보가 들어왔습니다. 정부군이 남부 사막 기지의 다연장 로켓과 미사일로 우리 집결지를 한꺼번에 치려 합니다.',
    '한밤에 사막을 건너 다연장 로켓 셋과 탄약 트럭 둘을 부수세요. 쏘기 전에 끝내야 합니다.'],
  goals:['다연장 로켓 3대와 탄약 트럭 2대 격파','7분 안에 끝내기','잃은 부대 6개 이하'],
  intel:'기지 둘레에 경비 분대 셋, 대공포, 장갑차가 있습니다. 3분 뒤 동쪽에서, 5분 뒤 북쪽에서 증원이 옵니다.',
  force:'앞 임무에서 살아남은 부대 + 새로 온 험비 2.',
  stars:['임무 성공','7분 안에 끝내기','잃은 부대 6개 이하'],
  objs:[{dr:2,c:36,name:'미사일 기지',owner:1},{dr:-8,c:30,name:'레이더 언덕',owner:1}],
  fresh:[['hmv',-2,1],['hmv',2,1]],
  blue:[['rifle',-1,4],['rifle',1,4],['rifle',3,4],['at',0,6],['at',2,6],['ifv',-2,2],['ifv',4,2],['tank',1,1],['sniper',-3,5]],
  red:[['mlrs',1,36,{tg:1,post:1}],['mlrs',3,38,{tg:1,post:1}],['mlrs',-1,38,{tg:1,post:1}],['sup',2,40,{tg:1,post:1}],['sup',0,40,{tg:1,post:1}],
    ['rifle',0,35,{post:1}],['rifle',4,35,{post:1}],['zu',-2,36,{post:1}],['rifle',-8,30,{post:1}],['bmp',3,42,{post:1}]],
  waves:[{t:180,side:'e',span:[18,34],u:['bmp','rifle','rifle'],msg:'동쪽에서 정부군 증원이 옵니다'},{t:300,side:'n',span:[26,42],u:['hmv','rifle','at'],msg:'북쪽에서 증원이 옵니다'},{t:450,side:'e',span:[18,34],u:['tank','rifle','mg']}]});
/* ---------- 12. 수도 (대칭 도시, 여름) ---------- */
civ({id:'cv12',no:12,K:'atk',n:'중원의 깃발',kind:'수도 공격',when:'분열 90일째 06:00 · 수도 중원시',seed:39012,limit:18*60,hour:6,layout:'sym',clime:'temp',relief:'flat',wx:'clear',
  T:13*60,L:9,why:'수도 중원시 해방. 분열의 시대가 끝났습니다',
  brief:['국경에서 석 달을 싸워 마침내 수도 중원시입니다. 쿠데타 세력은 정부 청사와 방송국, 대통령궁에 마지막 친위대를 모았습니다.',
    '세 곳을 모두 빼앗으면 내전이 끝납니다. 국경에서부터 함께 온 부대들의 마지막 싸움입니다.'],
  goals:['방송국 점령','정부 청사 점령','대통령궁 점령'],
  intel:'친위대 전차와 장갑차, 건물마다 기관총과 대전차팀, 지붕에 저격수가 있습니다. 4분마다 수도 곳곳에서 반격이 옵니다.',
  force:'앞 임무에서 살아남은 부대 + 수도로 몰려온 시민 의용대(소총분대 3) · 전차 2.',
  stars:['임무 성공','잃은 부대 9개 이하','13분 안에 끝내기'],
  objs:[{dr:-6,c:24,name:'방송국',owner:1,b:1},{dr:5,c:28,name:'정부 청사',owner:1,b:1},{dr:0,c:36,name:'대통령궁',owner:1,b:1}],
  fresh:[['rifle',-3,1],['rifle',0,1],['rifle',3,1],['tank',-2,3],['tank',2,3]],
  blue:[['ifv',-5,2],['ifv',5,2],['rifle',-6,1],['rifle',6,1],['mg',-4,1],['at',4,1],['eng',1,1],['spg',-8,1,{post:1}]],
  red:[['rifle',-6,24,{bldg:true,post:1}],['mg',-5,25,{bldg:true,post:1}],['rifle',5,28,{bldg:true,post:1}],['at',6,27,{bldg:true,post:1}],['sniper',4,29,{bldg:true,post:1}],
    ['rifle',0,36,{bldg:true,post:1}],['mg',1,35,{bldg:true,post:1}],['at',-1,35,{bldg:true,post:1}],['tank',0,40,{post:1}],['bmp',-4,32],['bmp',4,33],['mortar',0,44,{post:1}]],
  forts:[[1,'sandbag',0,34.4,Math.PI/2],[1,'sandbag',2,34.4,Math.PI/2],[1,'wire',0,32.5,Math.PI/2],[1,'jersey',-3,33,Math.PI/2]],
  waves:[{t:240,side:'n',span:[18,40],u:['bmp','rifle','rifle','at'],msg:'친위대 반격: 북쪽에서 옵니다'},{t:480,side:'e',span:[16,36],u:['tank','bmp','rifle','rifle'],msg:'친위대 전차가 대통령궁에서 나옵니다'},
    {t:720,side:'s',span:[18,40],u:['bmp','rifle','at','mg']},{t:900,side:'e',span:[16,36],u:['tank','tank','rifle','rifle'],msg:'쿠데타 세력의 마지막 반격입니다'}],
  bw:[{t:360,u:['rifle','rifle','at'],msg:'시민 의용대가 더 몰려옵니다'}]});

CAMP_IDS.push(...CIV_IDS);
CAMP_OPS.push({id:'civil',n:'분열의 시대',ids:CIV_IDS,end:'분열의 시대가 끝났습니다. 중원시 광장에 다시 하나의 깃발이 오릅니다.'});
if(typeof PLAN_M==='object')for(const id of CIV_IDS){const M=CAMP[id];const key=M.key||0,need=M.need||M.objs.map((o,i)=>i);
  PLAN_M[id]={side:{
    0:{objs:()=>G.objs.map((o,i)=>M.K==='def'?{i,v:i===key?40:12,atk:3,def:i===key?4:1.5}:{i,v:need.includes(i)?40:8,atk:3,def:1})},
    1:{objs:()=>G.objs.map((o,i)=>M.K==='def'?{i,v:i===key?40:12,atk:i===key?3:1.2,def:.5}:{i,v:need.includes(i)?30:10,atk:.6,def:2.5})}}};}

/* ---------- 이기면 명부를 남긴다 ---------- */
{const _ce=campEnd;campEnd=function(){const had=G.camp&&G.camp.res;const R=_ce();
  if(!had&&R&&R.win&&G.camp&&CIV_IDS.includes(G.camp.id)){const M=CAMP[G.camp.id];const u=civRosterOf();civSave({at:M.no,u});R.civ=u.length;}
  return R;};}

/* ---------- 화면: 진격로와 이어 온 부대 ---------- */
function civRoute(cur){const P=campLoad();
  return `<ol class="civ-route">${CIV_IDS.map(id=>{const M=CAMP[id];const done=!!P[id];return `<li class="${id===cur?'cur':done?'done':''}"><b>${M.no}</b><span>${M.n}</span></li>`;}).join('')}</ol>`;}
function civCarryTxt(M){const C=civCarry(M);if(!C)return M.no>1?'바로 앞 임무를 이겨야 그 부대가 이어집니다. 지금은 기본 병력으로 싸웁니다.':'';
  const R=['신병','숙련','노련','정예'],k=[0,0,0,0];for(const e of C)k[typeof rankOf==='function'?rankOf(e.xp):0]++;
  return `앞 임무에서 이어 온 부대 ${C.length}개 (${R.map((n,i)=>k[i]?`${n} ${k[i]}`:'').filter(Boolean).join(' · ')})`;}
{const _cb=campBrief;campBrief=function(id){_cb(id);if(!CIV_IDS.includes(id)||typeof document==='undefined')return;const el=document.querySelector('#brief .card .cwhen');if(!el)return;
  const t=civCarryTxt(CAMP[id]);el.insertAdjacentHTML('afterend',`<h3 class="sec">진격로</h3>${civRoute(id)}${t?`<p class="civ-carry">${t}</p>`:''}`);};}
{const _cd=campDebrief;campDebrief=function(){_cd();const C=G&&G.camp;if(!C||!CIV_IDS.includes(C.id)||typeof document==='undefined')return;const R=C.res;const el=document.querySelector('#debrief .card .kv');
  if(el&&R&&R.win&&R.civ!=null)el.insertAdjacentHTML('afterend',`<p class="civ-carry">살아남은 부대 ${R.civ}개가 다음 임무로 이어집니다.</p>`);};}
if(typeof document!=='undefined'){const st=document.createElement('style');st.textContent=`
.civ-route{list-style:none;display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 8px;padding:0}
.civ-route li{display:flex;gap:4px;align-items:center;padding:3px 7px;border:1px solid #39424b;border-radius:3px;font-size:12px;color:#8c959e}
.civ-route li b{color:#6c757e}.civ-route li.done{color:#b8c2a0;border-color:#5a6a3a}.civ-route li.done b{color:#c8d870}
.civ-route li.cur{color:#fff;border-color:#c8d870;background:#2a3120}.civ-route li.cur b{color:#f0c45a}
.civ-carry{color:#c8d870;font-size:13px}`;document.head.appendChild(st);}
if(typeof showSetup==='function'){const _ss=showSetup;showSetup=function(){const r=_ss.apply(this,arguments);const el=typeof document!=='undefined'&&document.getElementById('camp-civil');if(el)el.innerHTML=campList('civil');return r;};}
