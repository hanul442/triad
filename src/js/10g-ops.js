/* ===================== CAMPAIGN: 새 작전 셋 (설원의 방패 · 모래 위의 깃발 · 해안 회랑) =====================
   "그것 뿐만 아니라 다른 캠페인들도 만들어주고" (2026-11). 계절·지형이 다른 가상의 작전 셋, 작전마다 임무 넷이 차례로 열린다.
   임무 종류 넷(D.K):
   - atk  공격: 브리핑의 거점(need, 기본은 모두)을 모두 빼앗으면 성공.
   - def  방어: 제한 시간까지 버티면 성공(M.surv). 핵심 거점(key)을 hold초 넘게 빼앗기면 실패.
   - raid 기습: 적 표적 부대(opt.tg)를 모두 부수면 성공. 시간이 지나면 적 즉응부대가 온다(waves).
   - cvy  호송: 서쪽에서 보급 트럭(cvy.n대)이 cvy.go초에 출발해 스스로 동쪽 출구까지 달린다. cvy.need대 넘게 닿으면 성공,
          닿을 수 있는 트럭이 need보다 적어지면 실패. 트럭은 길이 막히거나 멈추면 다시 출구로 간다(06g2 호위·안전한 길은 그대로 쓴다).
   좌표: 행은 지도 가운데(campMid)에서 몇 칸(dr), 열은 0(서쪽, 아군)~N-1(동쪽, 적) 그대로(c). 임무마다 고정 시드 지도라 늘 같은 곳.
   M.bio=1: 자유 전투처럼 지도 종류(layout)·기후·고저차·날씨를 그린다. */
const OPS_LIST=[];
const OPS_HALT=7;   // 호송 트럭이 멈추는 적 거리(칸)
function opsDef(D){
  const M=CAMP[D.id]={bio:1,size:'m',tflow:'fixed',...D};
  if(D.K==='def')M.surv=M.surv||`${(D.objs[D.key||0]||{}).name||'진지'} 사수`;
  M.income=n=>n===0?(D.inc??2):0;
  M.setup=function(){opsSetup(M);};
  M.units=function(){opsUnits(M);};
  CAMP_TICK[D.id]=(C,S,dt)=>opsTick(M,C,S,dt);
  M.stars2=(C,S,win,t,loss)=>opsStars(M,S,win,t,loss);
  M.obj=(C,S,li)=>opsObj(M,S,li);
  M.labels=(C,S,want)=>opsLabels(M,S,want);
  return M;}
const opsR=dr=>Math.max(1,Math.min(N-2,campMid()+Math.round(dr)));
const opsC=c=>Math.max(0,Math.min(N-1,Math.round(c)));
/* 거점 자리: b=1이면 건물(없으면 땅), 아니면 보병·차량이 설 수 있는 땅 */
function opsSpot(dr,c,b){const r=opsR(dr),cc=opsC(c);
  const land=(a,k,x)=>x.t!=='water'&&!x.br&&mcost('rifle',x)<Infinity&&mcost('hmv',x)<Infinity&&!x.obj&&x.obj!==0;
  return (b&&campNear(r,cc,(a,k,x)=>x.t==='bldg'&&x.obj==null,6))||campNear(r,cc,land,12)||campNear(r,cc,(a,k,x)=>mcost('rifle',x)<Infinity,16)||[r,cc];}
function opsSetup(M){
  const list=[];for(const o of M.objs){const p=opsSpot(o.dr,o.c,o.b);G.map[p[0]][p[1]].obj=-1;list.push({r:p[0],c:p[1],name:o.name,owner:o.owner??null});}
  campObjs(list);
  G.camp.st={};
  if(M.cvy){const e=campNear(opsR(M.cvy.exit[0]),N-1,(r,c,x)=>mcost('sup',x)<Infinity&&x.t!=='bldg',14)||[opsR(M.cvy.exit[0]),N-1];G.camp.exit={x:e[1]+.5,z:e[0]+.5};}}
function opsUnits(M){const S=G.camp.st;S.tg=[];S.cv=[];
  const put=(n,list)=>{for(const [t,dr,c,o] of list){const O=o||{};const u=campPut(n,t,opsR(dr),opsC(c),{bldg:O.bldg??false,post:O.post});if(!u)continue;
    if(O.tg)S.tg.push(u.id);}};
  put(0,M.blue||[]);put(1,M.red||[]);
  for(const [n,k,dr,c,ry] of M.forts||[])campFort(n,k,opsC(c)+.5,opsR(dr)+.5,ry);
  if(M.cvy){const k=M.cvy.n;for(let i=0;i<k;i++){const u=campPut(0,'sup',opsR(M.cvy.at+((i%2)?1:-1)*(1+Math.floor(i/2))),1,{bldg:false});if(u){u.cvy=1;u.hold=1;S.cv.push(u.id);}}
    S.ok=0;S.gone=0;}
  G.nats[0].cp=M.cp??4;G.nats[1].cp=0;}
/* 호송 트럭 앞(또는 곁) OPS_HALT칸 안의 아는 지상 적: 지금 보이거나 8초 안에 본 적 */
function opsThreat(u){const t=G.time||0,ok=(x,z)=>x>u.x-2&&Math.hypot(x-u.x,z-u.z)<OPS_HALT;
  if(G.units.some(e=>e.nat!==0&&e.hp>0&&!UT[e.type].fly&&!UT[e.type].logi&&ok(e.x,e.z)&&(typeof seen!=='function'||seen(e,0))))return true;
  if(typeof memOf==='function'){const M=memOf(0);for(const id in M){const p=M[id];if(t-p.t>8||!G.units.some(e=>e.id===+id&&e.hp>0))continue;if(ok(p.x,p.z))return true;}}
  return false;}
/* ---------- 매 틱 ---------- */
function opsTick(M,C,S,dt){const t=G.time||0;
  if(M.K==='atk'){const need=M.need||M.objs.map((o,i)=>i);
    for(const i of need)if(ownObj(i)&&!(S.got||(S.got={}))[i]){S.got[i]=1;campMsg(`${G.objs[i].name} 점령`);}
    if(need.every(i=>ownObj(i)))G.over={win:0,why:M.why||`${G.objs[need[0]].name} 확보`};}
  if(M.K==='def'){const k=M.key||0;if(hLost(S,k,dt,`${G.objs[k].name}이(가) 넘어갔습니다! ${M.hold||60}초 안에 되찾으세요`)>=(M.hold||60))G.over={win:1,why:`${G.objs[k].name} 함락`};}
  if(M.K==='raid'){const left=S.tg.filter(id=>G.units.some(u=>u.id===id)).length;
    if(left<(S.left??S.tg.length)&&left)campMsg(`표적 격파: 남은 표적 ${left}`);S.left=left;
    if(!left){S.done=t;G.over={win:0,why:M.why||'표적 모두 격파'};}}
  if(M.K==='cvy'){const E=C.exit;const go=t>=M.cvy.go;
    if(go&&!S.goMsg){S.goMsg=1;campMsg(M.cvy.msg||'호송대 출발! 트럭이 동쪽 출구로 달립니다');}
    for(const id of S.cv.slice()){const u=G.units.find(v=>v.id===id);
      if(!u){S.cv.splice(S.cv.indexOf(id),1);S.gone++;campMsg(`보급 트럭을 잃었습니다 (${S.gone}대)`);continue;}
      if(Math.hypot(u.x-E.x,u.z-E.z)<1.6){S.cv.splice(S.cv.indexOf(id),1);S.ok++;G.units.splice(G.units.indexOf(u),1);if(typeof clearSel==='function'&&UI&&UI.sel&&UI.sel.includes&&UI.sel.includes(u.id))clearSel();
        campMsg(`보급 트럭 도착 (${S.ok}/${M.cvy.n})`);try{sfx('build');}catch(e){}bump();continue;}
      if(!go)continue;
      // 호송 정지: 아는 지상 적이 앞쪽(또는 곁) 7칸 안에 있으면 멈춰 기다린다. 호위가 길을 열면 다시 간다
      const thr=opsThreat(u);
      if(thr){if(!u._cvStop){u._cvStop=1;if(!S.haltMsg||t-S.haltMsg>20){S.haltMsg=t;campMsg('호송대 정지: 앞에 적이 있습니다. 길을 여세요');}
}
        if(u.path&&u.path.length)u.path=[];
        u._cvT=0;continue;}
      u._cvStop=0;
      // 서 있으면(길을 잃었거나 위험에서 물러난 뒤) 다시 출구로. 기동 불능이면 그대로
      u._cvT=(u._cvT||0)+dt;
      if(!(u.vd&&u.vd.mob)&&!(u.path&&u.path.length)&&u._cvT>1.5){u._cvT=0;orderMoveTo(u,E.x,E.z);}}
    if(S.ok+S.cv.length<M.cvy.need)G.over={win:1,why:`호송 실패 (트럭 ${S.ok}대 도착)`};
    else if(!S.cv.length)G.over={win:0,why:`보급 트럭 ${S.ok}대 도착`};}
  if(M.tick)M.tick(C,S,dt);}
function opsStars(M,S,win,t,loss){
  if(M.K==='atk')return [win,win&&loss<=M.L,win&&t<=M.T];
  if(M.K==='def')return [win,win&&!(S.ever&&S.ever[M.key||0]),win&&loss<=M.L];
  if(M.K==='raid')return [win,win&&t<=M.T,win&&loss<=M.L];
  return [win,win&&S.ok>=M.cvy.n,win&&loss<=M.L];}
function opsObj(M,S,li){const L=[];
  if(M.K==='atk'){const need=M.need||M.objs.map((o,i)=>i);for(let i=0;i<G.objs.length;i++)L.push(li(ownObj(i)?'ok':'',(need.includes(i)?'':'(선택) ')+G.objs[i].name));}
  if(M.K==='def'){const k=M.key||0,l=(S.lost&&S.lost[k])||0;L.push(li(l?'bad':'ok',l?`${G.objs[k].name} 빼앗김: ${hSecs((M.hold||60)-l)} 안에 되찾기`:`${G.objs[k].name} 지키기`));
    for(let i=0;i<G.objs.length;i++)if(i!==k)L.push(li(ownObj(i)?'ok':'',`(선택) ${G.objs[i].name}`));
    L.push(li('',`버티기 ${fmtT(Math.max(0,M.limit-(G.time||0)))}`));}
  if(M.K==='raid'){const left=S.left??(S.tg||[]).length;L.push(li(left?'':'ok',`남은 표적 ${left}/${(S.tg||[]).length}`));
    L.push(li((G.time||0)>M.T?'bad':'',`${fmtT(M.T)} 안에 끝내면 별 하나 더`));}
  if(M.K==='cvy'){L.push(li(S.ok>=M.cvy.need?'ok':'',`도착 ${S.ok||0}/${M.cvy.n} (최소 ${M.cvy.need})`));L.push(li(S.gone?'bad':'',`잃은 트럭 ${S.gone||0}`));
    if((G.time||0)<M.cvy.go)L.push(li('',`출발까지 ${hSecs(M.cvy.go-(G.time||0))}: 길을 먼저 살피세요`));}
  return `<ul class="cobj">${L.join('')}</ul>`;}
function opsLabels(M,S,want){
  if(M.K==='cvy'&&G.camp.exit){const E=G.camp.exit;want.set('camp-exit',{html:`<span>호송 출구 · ${S.ok||0}/${M.cvy.n}</span>`,cls:'v3c',col:'#f0c45a',p:[E.x,v3TopAt(E.x,E.z)+.5,E.z]});}
  if(M.K==='raid')for(const id of S.tg||[]){const u=G.units.find(v=>v.id===id);if(!u||!(typeof seen!=='function'||seen(u,0)))continue;
    want.set('camp-tg'+id,{html:'<span>표적</span>',cls:'v3c',col:'#ff5a4e',p:[u.x,v3TopAt(u.x,u.z)+1.2,u.z]});}}

/* ===================== 작전 1. 설원의 방패 (겨울) ===================== */
const OPS_SNOW={nats:[{name:'북방군',full:'북방군 제7산악여단'},{name:'침공군',full:'침공군 제3기계화군단'}],clime:'winter'};
opsDef({...OPS_SNOW,id:'sn1',op:'snow',no:1,K:'def',n:'눈 덮인 마을',kind:'마을 방어',when:'1월 14일 06:30 · 북부 국경 솔밭리',seed:71401,limit:12*60,hour:6.5,layout:'country',relief:'hills',wx:'fog',
  key:0,hold:60,L:5,
  brief:['국경을 넘은 침공군 기계화 부대가 눈 덮인 계곡을 따라 내려옵니다. 솔밭리는 계곡 길이 하나로 모이는 마을이라, 이곳을 내주면 뒤쪽 비행장까지 막을 것이 없습니다.',
    '새벽 안개가 걷히기 전에 진지를 다지세요. 12분을 버티면 여단 주력이 도착합니다. 마을 교회를 60초 넘게 빼앗기면 실패입니다.'],
  goals:['솔밭리 교회를 12분 지키기','교회를 빼앗기면 60초 안에 되찾기','(선택) 동쪽 언덕 관측소 지키기'],
  intel:'침공군은 동쪽 계곡 길로 전차를 앞세워 오고, 3분과 7분에 북·남쪽 능선으로 보병이 돌아 들어옵니다. 안개 속에서는 서로 가까이 가야 보입니다. 눈밭은 차량이 느리게 다닙니다.',
  force:'마을 안: 소총분대 3 · 기관총팀 2 · 대전차팀 2. 언덕 관측소: 소총분대 · 저격수. 뒤쪽: 박격포 · 장갑차 · 전차. 4분과 8분에 아군 증원이 서쪽에서 옵니다.',
  stars:['임무 성공','교회를 한 번도 빼앗기지 않기','잃은 부대 5개 이하'],
  objs:[{dr:0,c:20,name:'솔밭리 교회',owner:0,b:1},{dr:-6,c:30,name:'동쪽 언덕 관측소',owner:0}],
  blue:[['rifle',0,20,{bldg:true,post:1}],['rifle',2,19,{bldg:true,post:1}],['rifle',-2,21,{bldg:true}],['mg',0,21,{bldg:true,post:1}],['at',1,22,{post:1}],['at',-1,22,{post:1}],
    ['rifle',-6,30,{post:1}],['sniper',-7,29,{post:1}],['mortar',0,12,{post:1}],['ifv',3,14],['tank',-3,14],['mg',-2,20,{bldg:true,post:1}]],
  forts:[[0,'sandbag',0,23.3,Math.PI/2],[0,'sandbag',2,23.3,Math.PI/2],[0,'sandbag',-2,23.3,Math.PI/2],[0,'wire',0,25.5,Math.PI/2],[0,'wire',3,25.5,Math.PI/2],[0,'wire',-3,25.5,Math.PI/2],[0,'trench',-5,29,0]],
  red:[['rifle',-2,44],['rifle',3,45],['bmp',0,46]],
  waves:[{t:40,side:'e',span:[18,34],u:['bmp','rifle','rifle'],msg:'침공군 선봉이 계곡 길로 내려옵니다'},
    {t:180,side:'n',span:[22,40],u:['rifle','rifle','mg'],msg:'북쪽 능선으로 적 보병이 돌아 들어옵니다'},
    {t:300,side:'e',span:[18,34],u:['tank','bmp','rifle','at']},
    {t:420,side:'s',span:[22,40],u:['rifle','rifle','mg','mortar'],msg:'남쪽 능선에서도 적 보병이 옵니다'},
    {t:540,side:'e',span:[18,34],u:['tank','tank','bmp','rifle','rifle'],msg:'침공군 주력의 마지막 공세입니다'}],
  bw:[{t:240,u:['rifle','mg','at'],msg:'아군 증원: 산악 보병 소대가 서쪽에서 옵니다'},{t:480,u:['tank','ifv','rifle'],msg:'아군 기갑 증원이 도착했습니다'}]});
opsDef({...OPS_SNOW,id:'sn2',op:'snow',no:2,K:'cvy',n:'얼어붙은 보급로',kind:'보급 호송',when:'1월 16일 10:00 · 송림 고개 숲길',seed:71602,limit:13*60,hour:10,layout:'forest',relief:'hills',wx:'clear',
  cvy:{n:6,need:3,go:60,at:0,exit:[0]},L:5,
  brief:['솔밭리를 지켜 냈지만 마을 수비대의 탄약과 연료가 바닥났습니다. 보급 트럭 여섯 대가 송림 고개 숲길을 넘어 동쪽 진지까지 가야 합니다.',
    '트럭은 1분 뒤에 스스로 출발해 동쪽 출구로 달립니다. 그 전에 앞서 나가 길가의 매복을 걷어 내세요. 세 대 넘게 닿으면 성공입니다.'],
  goals:['보급 트럭 3대 이상을 동쪽 출구까지','트럭이 지나는 숲길의 매복 걷어 내기','(선택) 여섯 대 모두 보내기'],
  intel:'적 정찰대가 숲길 가운데 고갯마루와 다리목에 대전차팀·기관총을 숨겨 두었습니다. 2분마다 북·남쪽 숲에서 작은 습격조가 나옵니다. 트럭은 앞 7칸 안에 아는 적이 있으면 멈춰 기다리고, 길이 열리면 다시 갑니다.',
  force:'험비 2 · 장갑차 2 · 소총분대 3 · 기관총팀 · 박격포 · 보급 트럭 6. 3분 30초에 아군 전차 소대가 옵니다.',
  stars:['임무 성공','트럭 여섯 대 모두 도착','잃은 부대 5개 이하'],
  objs:[{dr:0,c:24,name:'고갯마루'},{dr:1,c:36,name:'다리목'}],
  blue:[['hmv',-3,3],['hmv',3,3],['ifv',-1,4],['ifv',1,4],['rifle',-5,2],['rifle',5,2],['rifle',-7,2],['mg',7,2],['mortar',-4,1,{post:1}]],
  red:[['at',-2,24,{post:1}],['mg',2,25,{post:1}],['rifle',0,26],['at',3,36,{post:1}],['rifle',-1,37,{post:1}],['mg',1,38,{post:1}],['bmp',0,42,{post:1}]],
  waves:[{t:120,side:'n',span:[14,30],u:['rifle','at'],msg:'북쪽 숲에서 적 습격조가 나옵니다'},
    {t:240,side:'s',span:[14,30],u:['rifle','mg']},
    {t:360,side:'n',span:[26,44],u:['rifle','at','mg']},
    {t:480,side:'e',span:[18,34],u:['bmp','rifle','rifle'],msg:'적 장갑차가 출구 쪽 길을 막으러 옵니다'}],
  bw:[{t:210,u:['tank','tank','rifle'],msg:'아군 전차 소대가 합류합니다'}]});
opsDef({...OPS_SNOW,id:'sn3',op:'snow',no:3,K:'raid',n:'호숫가 포대',kind:'야간 기습',when:'1월 18일 02:00 · 얼음 호수 남쪽 기슭',seed:71803,limit:11*60,hour:2,layout:'forest',relief:'hills',wx:'clear',
  T:6*60,L:4,
  brief:['침공군 자주포 포대가 얼음 호수 남쪽 기슭에 자리를 잡고 밤마다 솔밭리를 두드립니다. 포대를 그대로 두면 다음 공세 때 마을은 버티지 못합니다.',
    '밤을 틈타 숲길로 다가가 자주포 셋과 탄약 트럭 둘을 부수세요. 시간이 지날수록 적 즉응부대가 몰려옵니다.'],
  goals:['자주포 3문과 탄약 트럭 2대 격파','6분 안에 끝내기','잃은 부대 4개 이하'],
  intel:'포대 둘레에 소총분대 둘과 기관총이 지키고, 대공 차량 한 대가 있습니다. 적은 밤에 멀리 보지 못하지만 아군은 야간투시경이 있습니다. 3분 뒤 동쪽에서, 5분 뒤 북쪽에서 적 즉응부대가 옵니다.',
  force:'소총분대 3 · 저격수 · 대전차팀 2 · 공병 · 장갑차 2 · 박격포.',
  stars:['임무 성공','6분 안에 끝내기','잃은 부대 4개 이하'],
  objs:[{dr:2,c:38,name:'호숫가 포대',owner:1},{dr:-6,c:24,name:'숲속 집결지',owner:0}],
  blue:[['rifle',-6,6],['rifle',-4,6],['rifle',-8,6],['sniper',-5,8],['at',-3,7],['at',-7,7],['eng',-6,5],['ifv',-2,3],['ifv',-9,3],['mortar',-6,2,{post:1}]],
  red:[['spg',1,38,{tg:1,post:1}],['spg',3,39,{tg:1,post:1}],['spg',4,37,{tg:1,post:1}],['sup',2,41,{tg:1,post:1}],['sup',0,41,{tg:1,post:1}],
    ['rifle',0,36,{post:1}],['rifle',5,36,{post:1}],['mg',-1,37,{post:1}],['spaa',3,42,{post:1}]],
  waves:[{t:180,side:'e',span:[20,34],u:['bmp','rifle','rifle'],msg:'적 즉응부대가 동쪽에서 달려옵니다'},{t:300,side:'n',span:[30,46],u:['tank','rifle','mg'],msg:'북쪽에서 적 전차가 옵니다'},{t:420,side:'e',span:[20,34],u:['bmp','bmp','rifle','at']}]});
opsDef({...OPS_SNOW,id:'sn4',op:'snow',no:4,K:'atk',n:'반격의 새벽',kind:'고지 탈환',when:'1월 20일 06:40 · 국경 능선',seed:72004,limit:15*60,hour:6.7,layout:'country',relief:'steep',wx:'clear',
  T:9*60,L:6,why:'국경 능선 탈환',
  brief:['포대를 잃은 침공군이 국경 능선까지 물러나 진지를 팠습니다. 여단 주력이 모였으니 이제 되밀어 낼 차례입니다.',
    '능선 앞 마을과 고지 두 곳을 모두 빼앗으세요. 고지를 쥐면 적이 내려다보던 길이 열립니다.'],
  goals:['능선 앞 마을 점령','303 고지 점령','317 고지 점령'],
  intel:'마을 건물에 보병과 대전차팀이, 두 고지에 기관총·전차 진지가 있습니다. 고지 사이 골짜기는 박격포 사거리 안입니다. 5분 뒤 적 예비대 전차가 반격합니다.',
  force:'전차 3 · 장갑차 3 · 소총분대 4 · 공병 · 기관총팀 · 대전차팀 · 자주포 · 박격포 차량. 4분에 아군 증원이 옵니다.',
  stars:['임무 성공','잃은 부대 6개 이하','9분 안에 끝내기'],
  objs:[{dr:0,c:30,name:'능선 앞 마을',owner:1,b:1},{dr:-9,c:40,name:'303 고지',owner:1},{dr:9,c:41,name:'317 고지',owner:1}],
  blue:[['tank',-3,3],['tank',0,3],['tank',3,3],['ifv',-5,2],['ifv',1,2],['ifv',5,2],['rifle',-7,1],['rifle',-2,1],['rifle',2,1],['rifle',7,1],['eng',0,1],['mg',-4,1],['at',4,1],['spg',-8,1,{post:1}],['mortv',8,1,{post:1}]],
  red:[['rifle',0,30,{bldg:true,post:1}],['at',1,31,{bldg:true,post:1}],['rifle',-1,31,{post:1}],['mg',-9,40,{post:1}],['tank',-8,41,{post:1}],['rifle',-10,39,{post:1}],
    ['mg',9,41,{post:1}],['tank',8,42,{post:1}],['rifle',10,40,{post:1}],['mortar',0,45,{post:1}]],
  forts:[[1,'sandbag',-9,38.6,Math.PI/2],[1,'sandbag',9,39.6,Math.PI/2],[1,'wire',0,27.5,Math.PI/2],[1,'wire',-3,27.5,Math.PI/2],[1,'wire',3,27.5,Math.PI/2]],
  waves:[{t:300,side:'e',span:[16,36],u:['tank','tank','bmp','rifle'],msg:'적 예비대 전차가 반격해 옵니다'},{t:540,side:'n',span:[30,48],u:['bmp','rifle','rifle','at']}],
  bw:[{t:240,u:['tank','ifv','rifle','rifle'],msg:'아군 증원이 도착했습니다'}]});

/* ===================== 작전 2. 모래 위의 깃발 (사막) ===================== */
const OPS_SAND={nats:[{name:'원정군',full:'연합 원정군 제2기갑여단'},{name:'군벌 연합',full:'사막 군벌 연합'}],clime:'desert'};
opsDef({...OPS_SAND,id:'ds1',op:'sand',no:1,K:'atk',n:'오아시스 마을',kind:'마을 공격',when:'5월 3일 07:00 · 와디 알사르 오아시스',seed:80301,limit:14*60,hour:7,layout:'oldtown',relief:'flat',wx:'clear',
  T:8*60,L:5,why:'와디 알사르 확보',
  brief:['군벌 연합이 사막 한가운데 오아시스 마을을 거점으로 삼아 대상로를 막고 있습니다. 마을 우물과 시장을 쥐면 이 일대 물과 길을 우리가 쥡니다.',
    '좁은 골목은 매복하기 좋습니다. 보병을 앞세워 건물을 하나씩 훑고, 전차는 넓은 길에서 엄호하세요.'],
  goals:['마을 우물 광장 점령','시장 거리 점령','(선택) 북쪽 망루 점령'],
  intel:'군벌 민병대는 낡은 기관총 트럭과 대전차 로켓을 씁니다. 지붕 위 저격수와 골목 기관총을 조심하세요. 4분과 8분에 동쪽 사막에서 픽업 부대가 옵니다. 민병대는 야간 장비가 없습니다.',
  force:'전차 2 · 장갑차 2 · 소총분대 4 · 공병 · 기관총팀 · 저격수 · 박격포.',
  stars:['임무 성공','잃은 부대 5개 이하','8분 안에 끝내기'],
  need:[0,1],
  objs:[{dr:0,c:28,name:'우물 광장',owner:1},{dr:5,c:34,name:'시장 거리',owner:1,b:1},{dr:-8,c:32,name:'북쪽 망루',owner:1,b:1}],
  blue:[['tank',-2,3],['tank',2,3],['ifv',-4,2],['ifv',4,2],['rifle',-6,1],['rifle',-1,1],['rifle',1,1],['rifle',6,1],['eng',0,2],['mg',-3,1],['sniper',3,1],['mortar',0,1,{post:1}]],
  red:[['rifle',0,28,{bldg:true,post:1}],['mg',1,29,{bldg:true,post:1}],['at',-1,27,{bldg:true,post:1}],['rifle',5,34,{bldg:true,post:1}],['at',6,33,{bldg:true,post:1}],['sniper',-8,32,{bldg:true,post:1}],['mg',-7,31,{post:1}],['zu',3,38,{post:1}],['hmv',2,40]],
  waves:[{t:240,side:'e',span:[18,36],u:['hmv','rifle','rifle','at'],msg:'동쪽 사막에서 군벌 픽업 부대가 몰려옵니다'},{t:480,side:'e',span:[18,36],u:['hmv','hmv','rifle','mg','bmp']}],
  bw:[{t:300,u:['ifv','rifle','at'],msg:'아군 증원이 도착했습니다'}]});
opsDef({...OPS_SAND,id:'ds2',op:'sand',no:2,K:'cvy',n:'모래바람 호송',kind:'물자 호송',when:'5월 6일 13:00 · 대상로 남쪽 구간',seed:80602,limit:13*60,hour:13,layout:'country',relief:'flat',wx:'fog',
  cvy:{n:6,need:3,go:55,at:0,exit:[0]},L:5,
  brief:['오아시스를 되찾자 대상로가 열렸습니다. 물과 탄약을 실은 트럭 여섯 대가 모래바람을 뚫고 동쪽 전진 기지까지 가야 합니다.',
    '모래바람으로 멀리 보이지 않습니다. 트럭은 55초 뒤에 출발하니, 그 전에 앞서 나가 마을과 둑길의 매복을 걷어 내세요. 공중 지원은 모래바람 때문에 오지 않을 수 있습니다.'],
  goals:['보급 트럭 3대 이상을 동쪽 출구까지','길가 마을과 둑길의 매복 걷어 내기','(선택) 여섯 대 모두 보내기'],
  intel:'군벌은 길가 마을에 대전차팀을, 둑길에 기관총 트럭을 두었습니다. 자폭 차량이 한두 대 섞여 올 수 있습니다. 3분마다 남·북쪽 사막에서 습격조가 나옵니다.',
  force:'험비 3 · 장갑차 2 · 소총분대 2 · 기관총팀 · 대전차팀 · 보급 트럭 6. 4분에 아군 전차가 옵니다.',
  stars:['임무 성공','트럭 여섯 대 모두 도착','잃은 부대 5개 이하'],
  objs:[{dr:0,c:22,name:'길가 마을'},{dr:0,c:36,name:'둑길'}],
  blue:[['hmv',-3,3],['hmv',3,3],['hmv',0,4],['ifv',-1,3],['ifv',1,3],['rifle',-5,2],['rifle',5,2],['mg',-6,1],['at',6,1]],
  red:[['at',-1,22,{bldg:true,post:1}],['rifle',1,23,{bldg:true,post:1}],['hmv',0,36,{post:1}],['mg',2,37,{post:1}],['rifle',-2,38],['vbied',6,44]],
  waves:[{t:150,side:'s',span:[16,34],u:['hmv','rifle'],msg:'남쪽 사막에서 습격조가 나옵니다'},{t:270,side:'n',span:[20,40],u:['hmv','rifle','at']},
    {t:390,side:'e',span:[18,34],u:['vbied','hmv','rifle'],msg:'자폭 차량이 길을 따라 달려옵니다!'},{t:510,side:'s',span:[24,44],u:['bmp','rifle','mg']}],
  bw:[{t:240,u:['tank','tank'],msg:'아군 전차가 호송대에 합류합니다'}]});
opsDef({...OPS_SAND,id:'ds3',op:'sand',no:3,K:'raid',n:'활주로의 밤',kind:'비행장 기습',when:'5월 9일 01:30 · 알카디르 옛 비행장',seed:80903,limit:11*60,hour:1.5,layout:'airfield',relief:'flat',wx:'clear',
  T:6*60,L:4,
  brief:['군벌 연합이 옛 비행장에 대공포와 무장 헬기 연료를 모아 두었습니다. 이것을 두면 원정군 헬기가 하늘에 뜨지 못합니다.',
    '어둠을 틈타 활주로 끝으로 들어가 대공포 셋과 연료 트럭 둘을 부수세요. 민병대는 야간 장비가 없지만, 총소리가 나면 사방에서 몰려옵니다.'],
  goals:['대공포 3문과 연료 트럭 2대 격파','6분 안에 끝내기','잃은 부대 4개 이하'],
  intel:'격납고와 관제탑 둘레에 민병대 분대 셋과 기관총이 있습니다. 2분 30초 뒤부터 동쪽 마을에서 픽업 부대가 달려옵니다.',
  force:'소총분대 3 · 저격수 · 대전차팀 2 · 공병 · 장갑차 2 · 험비.',
  stars:['임무 성공','6분 안에 끝내기','잃은 부대 4개 이하'],
  objs:[{dr:-2,c:36,name:'격납고 지대',owner:1},{dr:6,c:30,name:'관제탑',owner:1,b:1}],
  blue:[['rifle',-1,4],['rifle',1,4],['rifle',3,4],['sniper',-3,5],['at',0,6],['at',2,6],['eng',1,3],['ifv',-2,2],['ifv',4,2],['hmv',1,1]],
  red:[['zu',-3,35,{tg:1,post:1}],['zu',-1,37,{tg:1,post:1}],['aa',1,35,{tg:1,post:1}],['sup',-2,39,{tg:1,post:1}],['sup',0,39,{tg:1,post:1}],
    ['rifle',-4,36,{post:1}],['rifle',2,37,{post:1}],['mg',6,30,{bldg:true,post:1}],['rifle',5,31,{post:1}]],
  waves:[{t:150,side:'e',span:[18,34],u:['hmv','rifle','rifle'],msg:'동쪽 마을에서 픽업 부대가 달려옵니다'},{t:270,side:'n',span:[28,44],u:['hmv','rifle','at']},{t:390,side:'e',span:[18,34],u:['bmp','hmv','rifle','mg']}]});
opsDef({...OPS_SAND,id:'ds4',op:'sand',no:4,K:'def',n:'모래성',kind:'성채 방어',when:'5월 12일 16:00 · 카스르 알하자르 옛 성채',seed:81204,limit:13*60,hour:16,layout:'oldtown',relief:'hills',wx:'clear',
  key:0,hold:60,L:6,
  brief:['비행장을 잃은 군벌 연합이 남은 병력을 모두 끌어모아 원정군 전진 기지인 옛 성채로 몰려옵니다.',
    '13분을 버티면 연합 공군이 하늘을 덮습니다. 성채 안뜰을 60초 넘게 빼앗기면 실패입니다.'],
  goals:['성채 안뜰을 13분 지키기','안뜰을 빼앗기면 60초 안에 되찾기','(선택) 동문 지키기'],
  intel:'군벌은 1분 30초마다 동·북·남쪽에서 픽업 부대·장갑차·자폭 차량을 번갈아 보냅니다. 박격포가 성채를 두드립니다. 해가 지면 민병대는 멀리 보지 못합니다.',
  force:'성채 안: 소총분대 3 · 기관총팀 2 · 대전차팀 · 저격수. 동문: 소총분대 · 대전차팀. 뒤쪽: 전차 · 장갑차 · 박격포.',
  stars:['임무 성공','안뜰을 한 번도 빼앗기지 않기','잃은 부대 6개 이하'],
  objs:[{dr:0,c:22,name:'성채 안뜰',owner:0},{dr:1,c:29,name:'동문',owner:0,b:1}],
  blue:[['rifle',0,22,{bldg:true,post:1}],['rifle',-2,21,{bldg:true,post:1}],['rifle',2,23,{bldg:true}],['mg',-1,23,{bldg:true,post:1}],['mg',1,21,{bldg:true,post:1}],['at',0,24,{post:1}],['sniper',-3,22,{bldg:true,post:1}],
    ['rifle',1,29,{bldg:true,post:1}],['at',2,28,{post:1}],['tank',0,16],['ifv',3,16],['mortar',0,12,{post:1}]],
  forts:[[0,'sandbag',1,30.3,Math.PI/2],[0,'sandbag',-1,30.3,Math.PI/2],[0,'wire',0,32.5,Math.PI/2],[0,'wire',3,32.5,Math.PI/2],[0,'wire',-3,32.5,Math.PI/2],[0,'hedgehog',4,31,Math.PI/2]],
  red:[['mortar',0,46,{post:1}],['rifle',-4,42]],
  waves:[{t:45,side:'e',span:[18,34],u:['hmv','rifle','rifle','mg'],msg:'군벌 연합이 동쪽에서 몰려옵니다'},{t:150,side:'n',span:[20,40],u:['hmv','rifle','at']},
    {t:240,side:'e',span:[18,34],u:['bmp','rifle','rifle','vbied'],msg:'자폭 차량이 성채로 달려옵니다!'},{t:330,side:'s',span:[20,40],u:['hmv','hmv','rifle','mg']},
    {t:420,side:'e',span:[18,34],u:['bmp','bmp','rifle','at']},{t:510,side:'n',span:[20,40],u:['rifle','rifle','mg','mortar']},
    {t:600,side:'e',span:[18,34],u:['tank','bmp','rifle','rifle','vbied'],msg:'군벌 연합의 마지막 총공세입니다'}],
  bw:[{t:300,u:['rifle','at','mg'],msg:'아군 증원이 성채에 닿았습니다'},{t:570,u:['tank','ifv'],msg:'아군 기갑 증원이 도착했습니다'}]});

/* ===================== 작전 3. 해안 회랑 (가을) ===================== */
const OPS_COAST={nats:[{name:'해안 방위군',full:'해안 방위군 제5해병여단'},{name:'원정 사단',full:'북방 원정 사단'}],clime:'autumn'};
opsDef({...OPS_COAST,id:'cs1',op:'coast',no:1,K:'atk',n:'항구를 되찾아라',kind:'항구 탈환',when:'10월 21일 05:40 · 서진항',seed:92101,limit:15*60,hour:5.7,layout:'port',relief:'flat',wx:'clear',
  T:9*60,L:6,why:'서진항 탈환',
  brief:['북방 원정 사단이 서진항을 빼앗아 해안 회랑의 보급 거점으로 쓰고 있습니다. 항구를 되찾으면 회랑 전체가 흔들립니다.',
    '해 뜨기 전 어스름에 항만 사무소와 크레인 부두를 빼앗으세요. 컨테이너 야적장은 숨을 곳이 많지만 적도 숨어 있습니다.'],
  goals:['항만 사무소 점령','크레인 부두 점령','(선택) 등대 언덕 점령'],
  intel:'항만 사무소 건물에 보병과 기관총이, 부두에 장갑차와 대전차팀이 있습니다. 5분 뒤 북쪽 해안 도로로 적 기갑 예비대가 옵니다.',
  force:'전차 2 · 장갑차 3 · 소총분대 4 · 공병 · 기관총팀 · 대전차팀 · 박격포 차량. 4분에 아군 해병 증원이 옵니다.',
  stars:['임무 성공','잃은 부대 6개 이하','9분 안에 끝내기'],
  need:[0,1],
  objs:[{dr:-3,c:20,name:'항만 사무소',owner:1,b:1},{dr:4,c:26,name:'크레인 부두',owner:1},{dr:-12,c:14,name:'등대 언덕',owner:1}],
  blue:[['tank',-2,3],['tank',2,3],['ifv',-4,2],['ifv',0,2],['ifv',4,2],['rifle',-6,1],['rifle',-1,1],['rifle',1,1],['rifle',6,1],['eng',0,1],['mg',-3,1],['at',3,1],['mortv',-8,1,{post:1}]],
  red:[['rifle',-3,20,{bldg:true,post:1}],['mg',-2,21,{bldg:true,post:1}],['rifle',-4,19,{post:1}],['bmp',4,26,{post:1}],['at',5,25,{post:1}],['rifle',3,27,{post:1}],['mg',-12,14,{post:1}],['rifle',-11,15,{post:1}],['mortar',0,32,{post:1}]],
  waves:[{t:300,side:'n',span:[16,36],u:['tank','bmp','rifle','rifle'],msg:'북쪽 해안 도로로 적 기갑 예비대가 옵니다'},{t:540,side:'e',span:[10,30],u:['bmp','rifle','at','mg']}],
  bw:[{t:240,u:['rifle','rifle','at','ifv'],msg:'아군 해병 증원이 상륙했습니다'}]});
opsDef({...OPS_COAST,id:'cs2',op:'coast',no:2,K:'def',n:'운하 마을 사수',kind:'다리목 방어',when:'10월 24일 15:00 · 운하 마을 하구리',seed:92402,limit:13*60,hour:15,layout:'canal',wx:'rain',
  key:0,hold:60,L:6,
  brief:['항구를 잃은 원정 사단이 해안 회랑을 되찾으려 운하 마을 하구리로 밀고 옵니다. 운하를 건너는 다리목을 내주면 회랑이 다시 끊깁니다.',
    '13분을 버티세요. 다리목 마을 회관을 60초 넘게 빼앗기면 실패입니다. 비가 와서 멀리 보이지 않습니다.'],
  goals:['마을 회관을 13분 지키기','마을 회관을 빼앗기면 60초 안에 되찾기','(선택) 수문 지키기'],
  intel:'원정 사단은 동쪽에서 전차와 보병을 보내고, 공병으로 운하에 임시 다리를 놓으려 합니다. 4분과 8분에 큰 공세가 옵니다. 적 박격포가 다리목을 두드립니다.',
  force:'마을 회관: 소총분대 3 · 기관총팀 · 대전차팀 2. 수문: 소총분대 · 기관총팀. 뒤쪽: 전차 · 장갑차 · 박격포.',
  stars:['임무 성공','마을 회관을 한 번도 빼앗기지 않기','잃은 부대 6개 이하'],
  objs:[{dr:0,c:22,name:'마을 회관',owner:0,b:1},{dr:-7,c:24,name:'수문',owner:0}],
  blue:[['rifle',0,22,{bldg:true,post:1}],['rifle',1,21,{bldg:true,post:1}],['rifle',-1,23,{bldg:true}],['mg',0,23,{bldg:true,post:1}],['at',2,23,{post:1}],['at',-2,23,{post:1}],
    ['rifle',-7,24,{post:1}],['mg',-6,24,{post:1}],['tank',0,15],['ifv',3,15],['mortar',0,10,{post:1}]],
  forts:[[0,'sandbag',0,24.3,Math.PI/2],[0,'sandbag',2,24.3,Math.PI/2],[0,'sandbag',-2,24.3,Math.PI/2]],
  red:[['mortar',0,44,{post:1}],['rifle',3,40]],
  waves:[{t:50,side:'e',span:[16,36],u:['rifle','rifle','mg','eng'],msg:'원정 사단 보병이 운하 건너편으로 다가옵니다'},{t:150,side:'n',span:[24,44],u:['rifle','at']},
    {t:240,side:'e',span:[16,36],u:['tank','bmp','rifle','rifle','eng'],msg:'적 전차와 공병이 다리목으로 몰려옵니다'},{t:360,side:'s',span:[24,44],u:['rifle','rifle','mg']},
    {t:480,side:'e',span:[16,36],u:['tank','tank','bmp','rifle','rifle','eng'],msg:'원정 사단의 큰 공세입니다'},{t:600,side:'n',span:[24,44],u:['bmp','rifle','at','mg']}],
  bw:[{t:270,u:['rifle','mg','at'],msg:'아군 해병 증원이 도착했습니다'},{t:540,u:['tank','ifv','rifle'],msg:'아군 기갑 증원이 도착했습니다'}]});
opsDef({...OPS_COAST,id:'cs3',op:'coast',no:3,K:'cvy',n:'해안 도로',kind:'피란 호송',when:'10월 27일 08:00 · 송도 신도시 해안 도로',seed:92703,limit:13*60,hour:8,layout:'suburb',relief:'flat',wx:'rain',
  cvy:{n:6,need:3,go:60,at:0,exit:[0],msg:'보급·후송 트럭 출발! 동쪽 해안 기지로 달립니다'},L:5,
  brief:['해안 회랑 남쪽 신도시에 고립된 부상병과 장비를 해안 기지로 옮겨야 합니다. 트럭 여섯 대가 신도시 큰길을 따라 동쪽으로 갑니다.',
    '트럭은 1분 뒤에 출발합니다. 쇼핑몰과 주택가 사이 교차로에 적 매복이 있다는 첩보입니다. 앞서 나가 길을 여세요.'],
  goals:['트럭 3대 이상을 동쪽 출구까지','쇼핑몰 교차로와 주택가 길목 걷어 내기','(선택) 여섯 대 모두 보내기'],
  intel:'적 침투조가 쇼핑몰 지붕에 저격수와 대전차팀을, 주택가 길목에 기관총을 두었습니다. 2분마다 북·남쪽 골목에서 습격조가 나오고, 6분 뒤엔 장갑차가 옵니다.',
  force:'험비 2 · 장갑차 2 · 소총분대 3 · 기관총팀 · 대전차팀 · 박격포 · 트럭 6. 3분 30초에 아군 전차가 옵니다.',
  stars:['임무 성공','트럭 여섯 대 모두 도착','잃은 부대 5개 이하'],
  objs:[{dr:0,c:20,name:'쇼핑몰 교차로'},{dr:1,c:34,name:'주택가 길목'}],
  blue:[['hmv',-3,3],['hmv',3,3],['ifv',-1,4],['ifv',1,4],['rifle',-5,2],['rifle',5,2],['rifle',-7,2],['mg',7,2],['at',-8,1],['mortar',8,1,{post:1}]],
  red:[['sniper',-2,20,{bldg:true,post:1}],['at',2,21,{bldg:true,post:1}],['rifle',0,22,{post:1}],['mg',1,34,{bldg:true,post:1}],['at',-1,35,{bldg:true,post:1}],['rifle',2,36],['bmp',0,43,{post:1}]],
  waves:[{t:120,side:'n',span:[14,32],u:['rifle','at'],msg:'북쪽 골목에서 적 습격조가 나옵니다'},{t:240,side:'s',span:[14,32],u:['rifle','mg']},
    {t:360,side:'e',span:[18,34],u:['bmp','rifle','rifle'],msg:'적 장갑차가 해안 도로를 막으러 옵니다'},{t:480,side:'n',span:[26,44],u:['rifle','at','mg']}],
  bw:[{t:210,u:['tank','tank'],msg:'아군 전차가 호송대에 합류합니다'}]});
opsDef({...OPS_COAST,id:'cs4',op:'coast',no:4,K:'raid',n:'정유 공장의 불',kind:'공업 단지 기습',when:'10월 30일 22:00 · 남포 공업 단지',seed:93004,limit:12*60,hour:22,layout:'industrial',relief:'flat',wx:'clear',
  T:7*60,L:5,
  brief:['원정 사단이 남포 공업 단지에 마지막 보급창과 전자전 차량을 숨겨 두었습니다. 이것만 부수면 해안 회랑의 적은 눈과 귀와 연료를 모두 잃습니다.',
    '밤에 공장 사이로 들어가 전자전 차량 둘과 연료 트럭 셋을 부수세요. 기름 탱크 근처에서는 큰 불이 날 수 있으니 조심하세요.'],
  goals:['전자전 차량 2대와 연료 트럭 3대 격파','7분 안에 끝내기','잃은 부대 5개 이하'],
  intel:'보급창 둘레에 소총분대 셋, 기관총, 장갑차가 있습니다. 전자전 차량이 있는 동안 아군 무전과 드론이 흔들립니다. 3분 뒤 북쪽에서, 5분 뒤 동쪽에서 적 증원이 옵니다.',
  force:'소총분대 3 · 저격수 · 대전차팀 2 · 공병 · 장갑차 2 · 전차 · 박격포.',
  stars:['임무 성공','7분 안에 끝내기','잃은 부대 5개 이하'],
  objs:[{dr:2,c:36,name:'남포 보급창',owner:1},{dr:-7,c:30,name:'정유 탑',owner:1,b:1}],
  blue:[['rifle',-1,4],['rifle',1,4],['rifle',3,4],['sniper',-3,5],['at',0,6],['at',2,6],['eng',1,3],['ifv',-2,2],['ifv',4,2],['tank',1,1],['mortar',-4,1,{post:1}]],
  red:[['ew',1,36,{tg:1,post:1}],['ew',3,38,{tg:1,post:1}],['sup',2,40,{tg:1,post:1}],['sup',0,40,{tg:1,post:1}],['sup',4,40,{tg:1,post:1}],
    ['rifle',0,35,{post:1}],['rifle',4,35,{post:1}],['rifle',-7,30,{bldg:true,post:1}],['mg',-1,37,{post:1}],['bmp',3,42,{post:1}]],
  waves:[{t:180,side:'n',span:[26,42],u:['bmp','rifle','rifle'],msg:'북쪽에서 적 증원이 옵니다'},{t:300,side:'e',span:[18,34],u:['tank','rifle','at'],msg:'동쪽에서 적 전차가 옵니다'},{t:450,side:'e',span:[18,34],u:['bmp','rifle','mg']}]});

const OPS_IDS={snow:['sn1','sn2','sn3','sn4'],sand:['ds1','ds2','ds3','ds4'],coast:['cs1','cs2','cs3','cs4']};
CAMP_IDS.push(...OPS_IDS.snow,...OPS_IDS.sand,...OPS_IDS.coast);
CAMP_OPS.push({id:'snow',n:'설원의 방패',ids:OPS_IDS.snow,end:'설원의 방패를 모두 마쳤습니다. 침공군이 국경 너머로 물러났습니다.'},
  {id:'sand',n:'모래 위의 깃발',ids:OPS_IDS.sand,end:'모래 위의 깃발을 모두 마쳤습니다. 대상로에 다시 낙타와 트럭이 오갑니다.'},
  {id:'coast',n:'해안 회랑',ids:OPS_IDS.coast,end:'해안 회랑 작전을 모두 마쳤습니다. 회랑 전체가 다시 우리 손에 들어왔습니다.'});

/* ---------- AI가 아는 임무(06i-plan): 공격·기습은 적이 거점을 지키고, 방어는 적이 핵심 거점을 노린다 ---------- */
if(typeof PLAN_M==='object')for(const ids of Object.values(OPS_IDS))for(const id of ids){const M=CAMP[id];
  const key=M.key||0,need=M.need||M.objs.map((o,i)=>i);
  PLAN_M[id]={side:{
    0:{objs:()=>G.objs.map((o,i)=>M.K==='def'?{i,v:i===key?40:12,atk:3,def:i===key?4:1.5}:{i,v:need.includes(i)?40:8,atk:3,def:1})},
    1:{objs:()=>G.objs.map((o,i)=>M.K==='def'?{i,v:i===key?40:12,atk:i===key?3:1.2,def:.5}:{i,v:need.includes(i)?30:10,atk:.6,def:2.5})}}};}

/* ---------- 설정 화면: 작전마다 목록 ---------- */
if(typeof showSetup==='function'){const _ss=showSetup;showSetup=function(){const r=_ss.apply(this,arguments);if(typeof document!=='undefined')for(const k of Object.keys(OPS_IDS)){const el=document.getElementById('camp-'+k);if(el)el.innerHTML=campList(k);}return r;};}
