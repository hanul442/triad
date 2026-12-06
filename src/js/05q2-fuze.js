/* ===================== 묶음 J-2: 신관 — 포탄이 어디서·언제 터지나 =====================
   같은 포탄도 신관에 따라 효과가 전혀 다르다. 포병·박격포는 표적을 보고 신관을 스스로 고른다(사람이 고르지 않는다).
   근거(공개 자료): M734A1 다목적 신관(60·81·120mm 박격포, 미 육군 현용) 네 방식 —
     근접(PRX) 지면 위 약 1~4 m(3~13 ft)에서 공중폭발 / 지표(NSB) 0~1 m / 충격(IMP) 닿는 순간 / 지연(DLY) 닿고 0.05초 뒤.
   ATP 3-09.30(합동 화력)·ATP 3-06(시가전): 건물 안 표적은 지연 신관으로 지붕·위층을 뚫고 안에서, 참호·개활지·옥상은 근접 신관 공중폭발.
   - PD(충격): 기본. 닿는 곳에서 터진다.
   - 지연(DLY): 건물에 꽂히면 지붕(층) 하나를 뚫고 그 아래 층 안에서 터진다 → 그 층 사람이 크게 다치고 건물이 더 상하고, 밖으로는 덜 튄다.
     맨땅에 떨어지면 땅속에서 터져 구덩이는 커지고 파편은 덜 퍼진다.
   - 근접(PRX): 땅이나 지붕 위 약 3 m에서 터진다. 파편이 위에서 쏟아져 참호·엎드린 병사·벽 뒤도 덜 막아 준다.
     구덩이는 거의 안 생기고, 건물 안에는 거의 안 들어간다(지붕 위·옥상만 크게).
     동구권 박격포는 근접 신관을 기본으로 갖추지 않은 것으로 본다(자주포·다연장만, 게임 가정).
   - 고각 사격: 박격포는 원래 고각(낙각 약 60°)으로 떨어진다. 자주포는 저각이 기본이지만 표적 앞 건물에 탄도가 걸리면
     스스로 고각으로 바꿔(비행 시간 약 1.7배) 높은 건물 뒤 골목을 친다.
   - 불발: 신관이 안 서는 탄이 몇 % 있다(게임 어림 3%, 근접 2%, 동구권 재고 5%). 공개 자료(GlobalSecurity UXO)대로
     진흙·눈·숲 같은 무른 땅에서는 더 많이 안 터진다(×2). 불발탄(G.uxo)은 그 자리에 남는다:
     가까운 공병이 스스로 다가가 표시하고 제자리 폭파로 치운다. 궤도·바퀴가 바로 위를 밟으면 터질 수 있다.
   불발률은 KPI가 아니다(구판 자료의 '경사 콘크리트 25% 불발'은 확인되지 않아 쓰지 않는다). */
const FZ={
  dud:{pd:.03,dly:.03,prx:.02},eastK:5/3,softK:2,
  prxH:1,                  // 공중폭발 높이(층, 약 3 m)
  dlyPw:1.25,dlyGround:.6, // 지연: 건물 안 폭발 위력 배수 / 맨땅(땅속 폭발) 파편 배수
  hiT:1.7,hiAp:2.4,        // 고각으로 바꿀 때 비행 시간·정점 배수
  mortFall:1.73,           // 박격포 낙각 약 60°: 정점(층) ≈ tan60° × 거리(칸)
  uxoMax:40,uxoEng:4,uxoClear:12,uxoStep:.09,uxoStepP:.15,
  name:{pd:'충격',dly:'지연',prx:'근접 공중폭발'},
  air:null,off:0,          // off:1이면 끔(측정용, tools/tac.mjs J_OFF=fz)
                // 지금 터지는 근접 신관 포탄(05k blastMen·05g 참호가 본다)
};
/* 이 세력·이 포가 근접 신관을 쓰나 */
const fzHasPrx=(n,type)=>!(type==='mortar'&&n!=null&&typeof natEast==='function'&&natEast(n));
/* 표적을 보고 신관을 고른다 */
function fzPick(s,o){if(s.rk||s.type==='mlrs'&&s.pw<.5)return 'pd';   // 다연장 유도탄·로켓: 충격
  const t=tileAt(o.tx,o.tz);if(!t)return 'pd';
  if(t.t==='bldg'){// 건물: 옥상에만 적이 있으면 공중폭발, 아니면 지연으로 안을 친다
    const r=Math.floor(o.tz),c=Math.floor(o.tx);const U=G.units.filter(u=>u.r===r&&u.c===c&&u.nat!==s.n&&UT[u.type].cls==='inf');
    const roof=U.length&&U.every(u=>typeof onRoof==='function'&&onRoof(u));return roof&&fzHasPrx(s.n,s.type)?'prx':'dly';}
  // 개활지·참호: 사람이 있으면 공중폭발(차량만 있으면 충격)
  let inf=0,veh=0;for(const u of G.units){if(u.nat===s.n||UT[u.type].fly)continue;if(Math.abs(u.x-o.tx)>1.3||Math.abs(u.z-o.tz)>1.3)continue;if(UT[u.type].cls==='inf')inf++;else veh++;}
  if(inf&&inf>=veh&&fzHasPrx(s.n,s.type))return 'prx';return 'pd';}
/* 날아가는 길(정점 뒤 내려오는 쪽)에 건물이 걸리나: 표적 칸 자체는 빼고 */
function fzMasked(s){const tr=Math.floor(s.z1),tc=Math.floor(s.x1);
  for(let i=0;i<=24;i++){const k=.5+.5*i/24;const [x,z,h]=shellPos(s,k);const r=Math.floor(z),c=Math.floor(x);if(!inb(r,c)||r===tr&&c===tc)continue;const X=G.map[r][c];
    if(X.t!=='bldg'||h>bldgH(X))continue;const b=bldgBox(r,c);if(x<b[0]||x>b[1]||z<b[2]||z>b[3])continue;return true;}
  return false;}
regWrap('shellLaunch',5171,'fuze-launch',function(next,o){const s=next(o);if(!s||FZ.off)return s;try{
    const d=Math.hypot(s.x1-s.x0,s.z1-s.z0);
    if(s.type==='mortar'&&o.ap==null){s.ap=Math.max(s.ap,FZ.mortFall*d);if(o.T==null)s.T*=1.25;s.hi=1;}       // 박격포는 가파르게 떨어진다
    else if(s.type==='spg'&&(s.src!=null||s.off)&&!s.rk&&fzMasked(s)){s.ap*=FZ.hiAp;s.T*=FZ.hiT;s.hi=1;if(typeof tacN==='function')tacN('fz_hi');}   // 탄도에 건물: 고각
    s.fz=o.fz||fzPick(s,o);if(typeof tacN==='function')tacN('fz_'+s.fz);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}
  return s;});
/* 불발: 무른 땅(숲·공원·마당·눈)은 더 많다 */
function fzDudP(s,x,z){let p=FZ.dud[s.fz||'pd']||.03;if(s.n!=null&&typeof natEast==='function'&&natEast(s.n))p*=FZ.eastK;
  const t=tileAt(x,z);const soft=t&&(t.t==='park'||t.yard)||G.feat&&G.feat.clime==='winter';if(soft&&s.fz!=='prx')p*=FZ.softK;return p;}
function fzUxo(s,x,z){const U=G.uxo||(G.uxo=[]);if(U.length>=FZ.uxoMax)U.shift();const o={id:(G._uxoId=(G._uxoId||0)+1),x:Math.round(x*100)/100,z:Math.round(z*100)/100,ty:s.type,n:s.n,t:G.time||0,mk:0,w:0};U.push(o);G.uxoV=(G.uxoV||0)+1;
  if(typeof tacN==='function')tacN('fz_dud');if(FXH.uxo)FXH.uxo(o);return o;}
regWrap('shellBoom',5171,'fuze-boom',function(next,s,x,z,h,r,c){
  if(!s||s._uxo||FZ.off)return next(s,x,z,h,r,c);
  if(Math.random()<fzDudP(s,x,z)){if(r==null)fzUxo(s,x,z);else if(typeof tacN==='function')tacN('fz_dudB');bump();return;}   // 안 터졌다(건물에 박힌 탄은 잔해 속에 묻힌다)
  const f=s.fz||'pd';
  if(f==='prx'){// 땅·지붕 위 약 3 m에서 터진다: 건물에는 거의 안 들어간다
    const X=r!=null?G.map[r][c]:tileAt(x,z);const top=X&&X.t==='bldg'?bldgH(X):0;FZ.air=s;
    try{return next(s,x,z,top+FZ.prxH,null,null);}finally{FZ.air=null;}}
  if(f==='dly'&&r!=null){// 지붕(층) 하나를 뚫고 안에서 터진다
    const pw=s.pw;s.pw=pw*FZ.dlyPw;try{return next(s,x,z,Math.max(.3,h-1),r,c);}finally{s.pw=pw;}}
  if(f==='dly'&&r==null){const pw=s.pw;s.pw=pw*FZ.dlyGround;s._dlyG=1;try{return next(s,x,z,h,r,c);}finally{s.pw=pw;s._dlyG=0;}}
  return next(s,x,z,h,r,c);});
/* 구덩이·나무: 공중폭발은 땅을 거의 안 판다, 땅속 지연 폭발은 더 깊게 판다 */
regWrap('wrkBlast',5171,'fuze-crater',function(next,x,z,kg,o){if(FZ.air)return next(x,z,kg*.15,o);const s=FZCUR.s;if(s&&s._dlyG)return next(x,z,kg*1.6,o);return next(x,z,kg,o);});
const FZCUR={s:null};
regWrap('shellBoom',5172,'fuze-cur',function(next,s,...a){const p=FZCUR.s;FZCUR.s=s;try{return next(s,...a);}finally{FZCUR.s=p;}});
/* ---------- 불발탄 ---------- */
function uxoBlow(o,by){G.uxo=(G.uxo||[]).filter(q=>q!==o);G.uxoV=(G.uxoV||0)+1;
  const s={id:-o.id,x0:o.x,z0:o.z,h0:0,x1:o.x,z1:o.z,t0:G.time||0,T:0,ap:0,n:o.n,src:null,type:o.ty,pw:1,fz:'pd',_uxo:1};shellBoom(s,o.x,o.z,0,null,null);}
function uxoTick(dt){const U=G.uxo;if(!U||!U.length)return;const now=G.time||0;
  for(const o of U.slice()){
    // 차량이 바로 위를 밟으면 터질 수 있다(한 대가 한 번)
    for(const u of G.units){if(UT[u.type].cls!=='veh'||UT[u.type].fly||!(Math.abs(u.vs||0)>.05||u.path&&u.path.length))continue;if(Math.abs(u.x-o.x)>FZ.uxoStep||Math.abs(u.z-o.z)>FZ.uxoStep)continue;
      const k='u'+u.id;if(o[k])continue;o[k]=1;if(Math.random()<FZ.uxoStepP){if(typeof tacN==='function')tacN('fz_uxoStep');L(`${natName(u.nat)} ${UT[u.type].n} 불발탄을 밟아 폭발`);uxoBlow(o,u);break;}}
    if(!G.uxo.includes(o))continue;
    // 공병: 가까이 있으면 다가가 표시하고 치운다(교전 중이 아니고 멈춰 있을 때)
    let eng=null,ed=1e9;for(const u of G.units){if(u.type!=='eng'||u.bsm||u.cqb)continue;const d=Math.hypot(u.x-o.x,u.z-o.z);if(d>FZ.uxoEng||d>=ed)continue;if((u.supp||0)>.5||now-(u.firedT??-99)<6)continue;eng=u;ed=d;}
    if(!eng){o.w=0;continue;}
    if(!o.mk){o.mk=eng.nat+1;G.uxoV=(G.uxoV||0)+1;if(eng.nat===G.viewer||!isAI(eng.nat))L(`${natName(eng.nat)} 공병 불발탄 발견 — 표시`);}
    if(ed>.35&&!(eng.path&&eng.path.length)){const p=typeof pathPts==='function'?pathPts(eng,o.x+(eng.x>o.x?.25:-.25),o.z):null;if(p&&p.length)eng.path=p;continue;}
    if(ed<=.4){o.w+=dt;if(o.w>=FZ.uxoClear){if(typeof tacN==='function')tacN('fz_uxoClear');if(eng.nat===G.viewer||!isAI(eng.nat))L(`${natName(eng.nat)} 공병 불발탄 제자리 폭파`);
      G.uxo=G.uxo.filter(q=>q!==o);G.uxoV=(G.uxoV||0)+1;if(FXH.uxoGone)FXH.uxoGone(o,1);if(typeof wrkBlast==='function')wrkBlast(o.x,o.z,.3,{});bump();}}}}
regHook('rtTick',5171,'uxo',function(dt){if(!G||G.over)return;uxoTick(dt);});
