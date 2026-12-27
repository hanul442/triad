/* ===================== 병사 전투 스트레스(06c5): 당황·긴장·외침 =====================
   "막 당황해서 무전하거나 이런 현실감 더 추가해줬으면 좋겠어 무전 뿐만아니라 다" (2026-11-12).
   사기(05g u.mor, 길게 가는 마음)와 따로, 총알이 날아올 때 순간 치솟는 '긴장'(u.stz 0~100)을 둔다.
   - 오르는 것: 제압(u.supp), 총격을 받음(_hitT), 곁에서 터진 폭발, 분대원이 쓰러짐(특히 분대장).
     계급이 높을수록 덜 오르고(정예는 절반), 조용하면 초당 10씩 가라앉는다. 엄폐(건물) 안이면 조금 덜 오른다.
   - 손떨림 조준: 긴장만큼 명중이 떨어진다(100이면 −30%).
   - 마구 쏘기: 긴장 75 넘은 보병은 고개를 숙인 채 마구 쏜다. 사격 간격은 25% 짧아지지만 명중은 더 떨어진다(×.7).
   - 얼어붙기: 긴장이 한꺼번에 크게 치솟으면(1초에 25 넘게, 60 넘음) 신병·숙련 분대는 1.5~3초 그 자리에 얼어붙어 쏘지도 움직이지도 못한다
     (계급이 높을수록 드묾, 30초에 한 번까지).
   - 외침: 병사들이 상황마다 소리친다. 화면에서 그 분대 머리 위에 짧은 말풍선으로 뜬다(07zs-shout).
     접적, 위생병, 분대장 쓰러짐, 저격수, 수류탄, 엎드려, 마구 쏘기, 얼어붙음, 공황·후퇴, 탄약, 재집결 등.
   얼어붙기만 게임 난수(Math.random, 판 시드)를 쓴다. 외침 말 고르기는 난수를 쓰지 않아 전투 결과를 바꾸지 않는다. */
const STZ={hit:30,supp:14,boom:30,boomR:1.6,man:18,lead:30,decay:10,quiet:3,bldg:.75,rankK:[1,.85,.7,.5],
  aim:.3,wild:{on:75,off:55,cd:.75,hit:.7},frz:{jump:25,min:60,p:[.3,.15,.05,0],t:[1.5,3],cd:30},say:{cd:3.5,life:2.4}};
const stzNow=()=>G.time||0;
const stzInf=u=>UT[u.type]&&UT[u.type].cls==='inf'&&!UT[u.type].fly&&!u.nocas;
function stzN(k){if(typeof tacN==='function')tacN('stz_'+k);}
/* ---------- 외침 ---------- */
const STZ_SAY={
  contact:['접적! 접적!','적이다! {d}쪽!','{d}쪽에서 쏜다!','엄폐해!'],
  medic:['위생병!','위생병! 여기!','맞았다! 맞았어!','사람 쓰러졌다!'],
  lead:['분대장님이 쓰러졌다!','분대장님!','내가 지휘한다! 따라와!'],
  snp:['저격수다!','저격수! 머리 숙여!','어디서 쏘는 거야?!'],
  gren:['수류탄 투척!','수류탄 던진다!'],
  grenIn:['수류탄!','엎드려!'],
  boom:['엎드려!','포탄이다!','젠장!'],
  wild:['다 쏴버려!','계속 쏴! 쏴!','고개 들지 마!'],
  frz:['못 움직이겠어…','…','움직여! 움직이라고!'],
  brk:['후퇴해! 후퇴!','못 버텨! 빠져!','다 죽는다! 물러나!'],
  rally:['다시 간다!','정신 차려! 전열로!'],
  ammo:['탄약 떨어져 간다!','탄창 줘!'],
  swap:['총열 교체!','엄호해, 총열 간다!'],
  kill:['잡았다!','하나 쓰러뜨렸다!'],
  armor:['전차다!','적 장갑차!']};
let STZ_Q={g:null,a:[]};
function stzQ(){if(STZ_Q.g!==G)STZ_Q={g:G,a:[]};return STZ_Q.a;}
/* 말 고르기는 게임 난수를 쓰지 않는다(외침이 전투 결과를 바꾸지 않게) */
const stzPick=(u,n)=>((u.id*7+Math.floor(stzNow()*10)+(u._sayN=(u._sayN||0)+1)*3)%n+n)%n;
/* 부대 u가 k 종류로 외친다(같은 부대는 3.5초에 한 번, 급한 것은 끼어든다) */
function stzSay(u,k,o){if(!u||!STZ_SAY[k]||!G.units.includes(u))return;const t=stzNow();const pri=k==='medic'||k==='lead'||k==='grenIn'||k==='snp'?2:1;
  if(t-(u._sayT??-99)<STZ.say.cd&&pri<=(u._sayP||0))return;
  const L0=STZ_SAY[k];let s=L0[stzPick(u,L0.length)];
  if(s.includes('{d}')){const th=u._thr;s=th&&typeof voxDirKo==='function'?s.replace('{d}',voxDirKo(th[0]-u.x,th[1]-u.z)):L0[0];}
  u._sayT=t;u._sayP=pri;const Q=stzQ();for(let i=Q.length-1;i>=0;i--)if(Q[i].id===u.id||t-Q[i].t>STZ.say.life)Q.splice(i,1);
  Q.push({id:u.id,nat:u.nat,k,s,t});if(Q.length>40)Q.shift();stzN('say_'+k);}
/* ---------- 긴장 오르내림 ---------- */
function stzAdd(u,v){if(!stzInf(u)||!(v>0))return;const rk=STZ.rankK[Math.min(3,u.rank||0)]??1;const inB=cell(u.r,u.c).t==='bldg'?STZ.bldg:1;
  u.stz=Math.min(100,(u.stz||0)+v*rk*inB);}
function stzTick(u,dt){const t=stzNow();if(!stzInf(u))return;const s0=u.stz||0;
  if(t-(u._hitT??-99)<1)stzAdd(u,STZ.hit*dt);
  if((u.supp||0)>0)stzAdd(u,(u.supp||0)*STZ.supp*dt);
  const quiet=t-(u._hitT??-99)>STZ.quiet&&(u.supp||0)<.3;
  if(quiet)u.stz=Math.max(0,(u.stz||0)-STZ.decay*dt);
  // 접적 외침: 조용하다 처음 총격을 받음
  if(t-(u._hitT??-99)<.5&&t-(u._ctT??-99)>20&&s0<30){stzSay(u,'contact');}
  if(t-(u._hitT??-99)<.5)u._ctT=t;
  // 마구 쏘기 켜고 끄기
  if(!u._wild&&u.stz>=STZ.wild.on){u._wild=1;stzSay(u,'wild');stzN('wild');}
  else if(u._wild&&u.stz<STZ.wild.off)u._wild=0;
  // 얼어붙기: 1초 사이 크게 치솟음
  const h=u._stzH||(u._stzH=[]);h.push([t,u.stz]);while(h.length&&t-h[0][0]>1)h.shift();
  const jump=u.stz-(h.length?h[0][1]:u.stz);
  if(jump>=STZ.frz.jump&&u.stz>=STZ.frz.min&&!(u._frz>t)&&t-(u._frzT??-99)>STZ.frz.cd){u._frzT=t;
    if(Math.random()<(STZ.frz.p[Math.min(3,u.rank||0)]||0)){const [a,b]=STZ.frz.t;u._frz=t+a+Math.random()*(b-a);stzSay(u,'frz');stzN('freeze');}}
  // 공황·회복(05g) 외침
  if(u.brk&&!u._brkS){u._brkS=1;stzSay(u,'brk');}else if(!u.brk&&u._brkS){u._brkS=0;stzSay(u,'rally');}
  // 탄약
  if(u.am!=null&&typeof amFrac==='function'){const f=amFrac(u);if(f<.2&&!u._amS){u._amS=1;stzSay(u,'ammo');}else if(f>=.4)u._amS=0;}}
const stzFrozen=u=>(u._frz||0)>stzNow();
regHook('rtTick',72,'tick:06c5-stress',function(dt){if(!G||G.over||!G.units)return;for(const u of G.units)try{stzTick(u,dt);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
/* ---------- 손떨림 조준·마구 쏘기 ---------- */
{const _h=hitP;hitP=function(a,d){const r=_h(a,d);if(r&&a&&a.stz>0&&stzInf(a)){r.p*=1-STZ.aim*a.stz/100;if(a._wild)r.p*=STZ.wild.hit;}return r;};}
{const _f=rtFight;rtFight=function(u){if(stzFrozen(u)){nfSet(u,'freeze');return;}const cd0=u.cd;_f(u);if(u._wild&&u.cd>cd0+.01)u.cd*=STZ.wild.cd;};}
{const _m=rtMove;rtMove=function(u,dt){if(stzFrozen(u))return;return _m(u,dt);};}
/* ---------- 사상자·폭발·저격·수류탄 ---------- */
function stzMenDown(u){if(!u.ws)return [0,false];let n=0;for(const w of u.ws)if(w&&w.s&&w.s!=='ok')n++;const w0=u.ws[0];return [n,!!(w0&&w0.s&&w0.s!=='ok')];}
{const _hm=harm;harm=function(u,amt,by,o){if(!u||!stzInf(u))return _hm(u,amt,by,o);const [n0,l0]=stzMenDown(u);const r=_hm(u,amt,by,o);
  if(!G.units.includes(u))return r;const [n1,l1]=stzMenDown(u);
  if(n1>n0){stzAdd(u,STZ.man*(n1-n0));if(l1&&!l0){stzAdd(u,STZ.lead);stzSay(u,'lead');}else stzSay(u,'medic');}
  if(by&&by.type==='sniper')stzSay(u,'snp');
  return r;};}
if(typeof shellBoom==='function'){const _sb=shellBoom;shellBoom=function(s,x,z,h,r,c){const near=G.units.filter(u=>stzInf(u)&&Math.hypot(u.x-x,u.z-z)<STZ.boomR);
  const R=_sb.apply(this,arguments);for(const u of near)if(G.units.includes(u)){stzAdd(u,STZ.boom*(1-Math.hypot(u.x-x,u.z-z)/STZ.boomR*.5));if(stzPick(u,2)===0)stzSay(u,'boom');}return R;};}
// 수류탄(06c4): 던지는 쪽과 맞는 쪽이 외친다
if(typeof d3Gren==='function'){const _g=d3Gren;d3Gren=function(u){const n0=u._d3g||0;_g(u);if((u._d3g||0)>n0){stzSay(u,'gren');
    for(const e of G.units)if(e.nat!==u.nat&&stzInf(e)&&e._hitT===stzNow()&&Math.hypot(e.x-u.x,e.z-u.z)<3){stzAdd(e,15);stzSay(e,'grenIn');break;}}};}
// 기관총 총열 교체(05zd)
{const _f=rtFight;rtFight=function(u){const s0=u._swapN||0;_f(u);if((u._swapN||0)>s0)stzSay(u,'swap');};}
// 보병이 적을 쓰러뜨리면 긴장이 조금 풀린다
{const _k=kill;kill=function(u,by){const r=_k.apply(this,arguments);try{if(by&&stzInf(by)&&G.units.includes(by)){by.stz=Math.max(0,(by.stz||0)-10);if(UT[u.type].cls!=='inf'||stzPick(by,5)<2)stzSay(by,'kill');}}catch(e){}return r;};}
