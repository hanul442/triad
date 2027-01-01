/* ===================== SAP: 공병의 시설 폭파와 진지 해체 (2027-01-01) =====================
   "공병이 적 포병 건물 등을 파괴할 수 있게, 진지 같은 것을 해체할 수 있게".
   근거(공개 자료): ATP 3-34.22 공병 작전(대기동·기동 지원), FM 3-34.214 폭약과 폭파(설치 → 이탈 → 기폭), ATP 3-90.4(장애물 축소).
   - 폭파: 포병 화력진지·미사일 발사 차량·지휘소·탄약 보급소·헬기 전진기지·벙커·야전 지휘소·탄약 집적소.
     곁에 붙어 SAP.plant초 동안 폭약을 달고, 둘레 SAP.away칸 밖으로 물러난 뒤 SAP.fuse초 만에 터진다.
     지키는 적이 곁에 있어도 달 수 있다(전에는 2칸 안에 적이 하나라도 있으면 손을 못 댔다). 대신 제압당하면 멈춘다.
   - 해체: 모래주머니·철조망·방벽·대전차 장애물·참호·기관총 진지·차량 진지·대전차호·위장망·관측소·요새화 건물.
     손과 장비로 걷어 낸다(지은 시간의 절반). 2칸 안에 적이 보이면 멈춘다.
   - 구호소는 건드리지 않는다(의료 시설 보호).
   - AI: 본 적이 있는 시설만 노린다. 소총분대 하나가 같이 간다. 두 세력 규칙이 같다. 이 파일은 게임 주사위를 쓰지 않는다. */
const SAP={off:0,min:4,plant:7,fuse:6,away:1.5,cost:1,rad:1.1,hurt:7,reach:.28,max:90,again:100,foeR:2,team:2,every:2.5,
  boom:{fbat:10,tel:10,asp:8,toc:8,farp:7,bunker:6,ammo:5,cpost:5},
  undo:{nest:4,fortb:4,op:3,jersey:3,hedgehog:3,wire:3,ditch:3,vpos:2.5,trench:2,sandbag:2,camo:1.5,scrape:1}};
const sapKind=f=>!f?null:SAP.boom[f.k]?'boom':SAP.undo[f.k]?'undo':null;
const sapFort=id=>(G.forts||[]).find(f=>f.id===id)||null;
const sapHalf=f=>Math.min(.5,Math.max(FORT[f.k].len,FORT[f.k].w)/2);
/* 바로 곁에 적 땅굴 입구가 있으면 그것부터 무너뜨린다(05n-under) */
const sapTun=u=>(G.tun||[]).some(T=>!T.dead&&T.prog>=1&&hostile(T.nat,u.nat)&&[T.a,T.b].some(e=>Math.hypot(e[0]-u.x,e[1]-u.z)<1));
const sapBusy=u=>sapTun(u)||u.job||u.demo||u.sap||u.brFix||u.mh||u.tunDig||u.cqb||u.pax||u.inV||u.tun||u.bsm||u.brk||u.climb||u.post;
/* 시설 가장자리에서 가장 가까운, 설 수 있는 자리 */
function sapStand(u,f){if(f.k==='fortb')return walkable(u,f.x,f.z)?[f.x,f.z]:null;const R=sapHalf(f)+.12,a0=Math.atan2(u.z-f.z,u.x-f.x);
  for(const r of [R,R+.15,R*.5])for(const o of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.14]){const x=f.x+Math.cos(a0+o)*r,z=f.z+Math.sin(a0+o)*r;if(walkable(u,x,z))return [x,z];}
  return null;}
function sapOrder(u,f){if(SAP.off)return '꺼짐';if(!u||u.type!=='eng')return '공병만 할 수 있습니다';const k=sapKind(f);if(!k||!hostile(u.nat,f.nat))return '적 시설이나 진지를 고르세요';
  if((G.sapC||[]).some(c=>c.fid===f.id))return '이미 폭약을 달았습니다';if(k==='boom'&&G.nats[u.nat].cp<SAP.cost)return `지휘점수 ${SAP.cost}이 필요합니다`;
  const p=sapStand(u,f);if(!p)return '다가갈 자리가 없습니다';
  u.sap={fid:f.id,k,t:0,t0:G.time||0,x:p[0],z:p[1]};u.tgt=null;u.tgtTile=null;u.dest=p;u.path=pathPts(u,p[0],p[1]);bump();return null;}
function sapEnd(u){u.sap=null;if(u.job==='ug')u.job=null;}
function sapTick(u,dt){const S=u.sap,t=G.time||0,f=sapFort(S.fid);if(!f||t-S.t0>SAP.max+S.t*6)return sapEnd(u);
  if(u.cqb||u.brk||u.pax||u.inV||u.demo||u.brFix)return sapEnd(u);
  if(u.dest?Math.hypot(u.dest[0]-S.x,u.dest[1]-S.z)>(S.t>0?.7:.05):u.path&&u.path.length){   // 일하는 동안 조금 비켜 서는 것은 괜찮다
    if(!aiRun(u.nat))return sapEnd(u);   // 사람이 다른 명령을 줌
    if((u.supp||0)>=1.6)return;u.dest=[S.x,S.z];u.path=S.P||pathPts(u,S.x,S.z);u.tgt=null;u.job='ug';}   // AI 분대 전술(대형 맞추기 등)이 끌고 가려 하면 하던 일을 잇는다
  S.P=u.path;
  const d=Math.hypot(u.x-f.x,u.z-f.z),near=d<sapHalf(f)+SAP.reach+.12;
  if(!near){if(!(u.path&&u.path.length)){if(t<(S.rp||0))return;S.rp=t+3;const p=sapStand(u,f);if(!p||(S.n=(S.n||0)+1)>6)return sapEnd(u);S.x=p[0];S.z=p[1];u.dest=p;u.path=pathPts(u,p[0],p[1]);}return;}   // 자리를 옮긴 시설을 따라간다
  if(u.path&&u.path.length){if(d>sapHalf(f)+.3)return;u.path=[];}u.tgt=null;if((u.supp||0)>=1.6)return;   // 다 왔으면 멈춰서 일한다
  if(S.k==='undo'){if(G.units.some(e=>hostile(e.nat,u.nat)&&!UT[e.type].fly&&Math.hypot(e.x-u.x,e.z-u.z)<SAP.foeR&&(!G.fog||seen(e,u.nat))))return;
    S.t+=dt;if(S.t<Math.max(3,(FORT[f.k].bt||6)*.5))return;
    if(f.k==='fortb'&&inb(f.r,f.c))delete G.map[f.r][f.c].fb;
    f._by=u.nat;fortRemove(f,'clear');L(`${natName(u.nat)} 공병 적 ${FORT[f.k].n} 해체`);if(FXH.sapUndo)FXH.sapUndo(f,u);if(typeof tacN==='function')tacN('sapUndo');return sapEnd(u);}
  S.t+=dt;if(S.t<SAP.plant)return;const N2=G.nats[u.nat];if(N2.cp<SAP.cost)return sapEnd(u);N2.cp-=SAP.cost;
  (G.sapC=G.sapC||[]).push({id:UID++,nat:u.nat,fid:f.id,k:f.k,x:f.x,z:f.z,fuse:t+SAP.fuse});L(`${natName(u.nat)} 공병 적 ${FORT[f.k].n}에 폭약 설치 — ${SAP.fuse}초 뒤 기폭`);
  if(FXH.sapPlant)FXH.sapPlant(f,u);sapAway(u,f);}
/* 폭약을 달고 나면 물러난다: 시설 반대쪽, 건물 뒤면 더 좋다 */
function sapAway(u,f){sapEnd(u);const a0=Math.atan2(u.z-f.z,u.x-f.x);let b=null,bs=-1e9;
  for(const r of [SAP.away,SAP.away+.7])for(let i=0;i<12;i++){const a=a0+i*Math.PI/6,x=f.x+Math.cos(a)*r,z=f.z+Math.sin(a)*r;if(!walkable(u,x,z))continue;
    const o=Math.abs(Math.atan2(Math.sin(a-a0),Math.cos(a-a0)));let s=-o;const m=tileAt((x+f.x)/2,(z+f.z)/2);if(m&&m.t==='bldg')s+=1;if(s>bs){bs=s;b=[x,z];}}
  if(b){u.dest=b;u.path=pathPts(u,b[0],b[1]);if(aiRun(u.nat)){u.job='ug';u._ugT=(G.time||0)+SAP.fuse+2;}}}
function sapBoom(c){const f=sapFort(c.fid);if(!f)return;const x=f.x,z=f.z;if(FXH.sapBoom)FXH.sapBoom(f,c);else if(FXH.boom)try{FXH.boom(x,z,0,false,{pw:1.6});}catch(e){}
  sfx('boom',1.4,x,z);f._by=c.nat;if(f.base)baseRemember();fortRemove(f,'blast');
  ubAs(c.nat,()=>{for(const u of G.units.slice()){if(!G.units.includes(u)||UT[u.type].fly)continue;const d=Math.hypot(u.x-x,u.z-z);if(d>SAP.rad)continue;
    harm(u,Math.max(1,Math.round(SAP.hurt*(1-d/SAP.rad)*10)/10),null,{kind:'blast',x,z,rad:.6});if(G.units.includes(u))u.supp=Math.min(3,(u.supp||0)+1.6);}});
  if(typeof fortBlast==='function')fortBlast(x,z,.8,50);L(`${natName(c.nat)} 공병 적 ${FORT[c.k].n} 폭파`);if(typeof tacN==='function')tacN('sapBoom');bump();}
/* 본 적 있는 시설만 안다(f.sk: 세력 번호별). 쏜 포병 진지와 발사 차량은 소리와 탄도로 자리가 드러난다(대포병 탐지) */
function sapKnow(n){if(!G.fog)return;const vs=visSet(n);for(const f of G.forts||[])if(f.nat!==n&&f.shotT!=null&&(G.time||0)-f.shotT<SAP.every*2)(f.sk=f.sk||{})[n]=1;else if(f.nat!==n&&f.prog>=1&&sapKind(f)&&!(f.sk&&f.sk[n])&&vs.has(key(Math.floor(f.z),Math.floor(f.x))))(f.sk=f.sk||{})[n]=1;}
function sapAI(n){sapKnow(n);sapBuy(n);const mine=G.units.filter(u=>u.nat===n);if(mine.filter(u=>u.sap).length>=SAP.team)return;
  const free=mine.filter(u=>u.type==='eng'&&!sapBusy(u)&&(u.supp||0)<1);if(!free.length)return;
  const taken=new Set(mine.filter(u=>u.sap).map(u=>u.sap.fid));for(const c of G.sapC||[])taken.add(c.fid);
  const foes=G.units.filter(e=>hostile(e.nat,n)&&!UT[e.type].fly&&UT[e.type].atk&&UT[e.type].atk.inf>0&&(!G.fog||seen(e,n)));let best=null,bs=0;
  for(const f of G.forts||[]){const k=sapKind(f);if(!k||f.prog<1||!hostile(n,f.nat)||taken.has(f.id)||G.fog&&!(f.sk&&f.sk[n]))continue;if(k==='boom'&&G.nats[n].cp<SAP.cost)continue;
    const g=foes.filter(e=>Math.hypot(e.x-f.x,e.z-f.z)<3).length;if(k==='undo'?g>0:g>2)continue;const R=k==='boom'?(f.base?30:9):5;
    for(const u of free){const d=Math.hypot(u.x-f.x,u.z-f.z);if(d>R||u.path&&u.path.length&&d>R*.5)continue;const s=(SAP.boom[f.k]||SAP.undo[f.k])-d*(k==='boom'?f.base?.2:.35:.5)-g*1.5+(k==='boom'?1:0);if(s>bs){bs=s;best={u,f};}}}
  if(!best||sapOrder(best.u,best.f))return;const t=G.time||0;best.u.job='ug';best.u._ugT=t+SAP.max;
  if(sapKind(best.f)==='boom'){let e=null,bd=5;for(const o of mine){if(o.type!=='rifle'||sapBusy(o)||o.tgt!=null||o.path&&o.path.length||cell(o.r,o.c).obj)continue;const d=Math.hypot(o.x-best.u.x,o.z-best.u.z);if(d<bd){bd=d;e=o;}}
    if(e){const a=Math.atan2(best.u.z-best.f.z,best.u.x-best.f.x);for(const r of [1.7,2.2,1.3]){const x=best.f.x+Math.cos(a+.4)*r,z=best.f.z+Math.sin(a+.4)*r;if(!walkable(e,x,z))continue;e.dest=[x,z];e.path=pathPts(e,x,z);e.job='ug';e._ugT=t+40;break;}}}}
/* 증원: 공병이 없으면 하나는 갖춘다. 폭파할 시설을 알고 있으면 먼저 부른다 */
const sapWork=n=>(G.forts||[]).filter(f=>f.prog>=1&&sapKind(f)&&hostile(n,f.nat)&&(!G.fog||f.sk&&f.sk[n])&&(f.base||SAP.undo[f.k]>=2)).length;
function sapBuy(n){const N2=G.nats[n],t=G.time||0;if(t<30||t<(N2._sapB||0)||UT.eng.cost>N2.cp)return;const mine=G.units.filter(u=>u.nat===n);if(mine.length<SAP.min||mine.some(u=>u.type==='eng')||mine.length>=unitCap()||!sapWork(n)&&t<120)return;
  const sp=deploySpots(n,'eng');if(!sp.length)return;const m=(N-1)/2;sp.sort((a,b)=>dist(kr(a),kc(a),m,m)-dist(kr(b),kc(b),m,m));if(buy(n,'eng',kr(sp[0]),kc(sp[0])))N2._sapB=t+SAP.again;}
regHook('rtTick',45,'tick:06zj-sap',function(dt){if(SAP.off||!G||!G.units||G.over)return;try{const t=G.time||0;
  for(const u of G.units)if(u.sap)sapTick(u,dt);
  if(G.sapC&&G.sapC.length){for(const c of G.sapC)if(t>=c.fuse){c.gone=1;sapBoom(c);}G.sapC=G.sapC.filter(c=>!c.gone&&sapFort(c.fid));}
  if(t>=(G._sapT||0)){G._sapT=t+SAP.every;for(const n of G.order||[])if(G.nats[n].alive&&aiRun(n))sapAI(n);}}
  catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
if(typeof uInfo==='function'){const _ui=uInfo;uInfo=function(u){let s=_ui(u);if(u&&u.sap){const f=sapFort(u.sap.fid);if(f)s+=` · 적 ${FORT[f.k].n} ${u.sap.k==='boom'?'폭파':'해체'} ${u.sap.t>0?'작업 중':'하러 가는 중'}`;}return s;};}
