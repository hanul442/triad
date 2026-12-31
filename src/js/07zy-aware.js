/* ===================== 적 인지 3단계 화면·무전(07zy-aware) =====================
   규칙은 06zb-aware.js. 여기서는 플레이어가 단계를 보고 듣게 한다.
   - 3D: 식별 못 한 적(미상 접촉)은 진짜 모형 대신 어두운 윤곽(차량은 크기만 아는 덩어리, 보병은 사람 몇)으로 그리고 이름표는 '?차량'·'?보병'.
     소리·섬광으로만 아는 적(탐지)은 그 대강의 자리에 '? 엔진음'·'? 총성' 같은 점선 표지. 식별했다가 놓친 적은 예상 자리에 '추적 T-90'.
   - 작은 지도: 탐지는 '?', 미상 접촉은 표시 옆 '?', 추적은 마지막 자리에서 예상 자리로 점선 화살표.
   - 무전: 탐지 보고("북동쪽 숲 쪽 궤도 소리 들림, 약 300미터 추정, 정체 미상 확인 중") → 미상 접촉 보고("미상 차량 1대") →
     식별 보고("식별 완료, 적 전차, T-90 1대, 북쪽 240미터"). 식별 못 한 적을 부르는 접적·발견 보고는 병종 대신 '미상 차량/보병'.
   - 관전 '모두 보기'와 안개 없는 판에서는 전부 식별된 것으로 그린다. */
const AWV={g:new Map(),mat:null,lab:12,say:{s1:12,s3:8}};
/* 관전에서 모든 세력을 한꺼번에 보는 중 */
const specAll=()=>typeof specOn==='function'&&specOn()&&UI.specVis==='all';
const awAll=()=>!G||!G.fog||(typeof specOn==='function'&&specOn()&&UI.specVis==='all');
const awUnkWord=e=>UT[e.type].fly?'비행체':UT[e.type].cls==='veh'?'차량':'보병';
const AW_HEARD={track:['궤도음','궤도 소리'],engine:['엔진음','엔진 소리'],gun:['포성','포성'],shot:['총성','총성'],flash:['섬광','총구 섬광']};
function awPlaceWord(x,z){const r=Math.floor(z),c=Math.floor(x);if(typeof inb==='function'&&!inb(r,c))return '';const t=G.map[r]&&G.map[r][c]?G.map[r][c].t:'';
  return t==='bldg'?'건물':t==='park'?'숲':t==='rubble'?'잔해 더미':'';}

/* ---------- 3D: 미상 접촉은 윤곽만 ---------- */
const AW_HEAVY=new Set(['tank','bmp','spg','cev','rec','spaa','mortv']),AW_LIGHT=new Set(['hmv','korando','rexton','tasman','zu','vbied','tb']);
function awGhostMake(u){const T=V3.T;if(!AWV.mat)AWV.mat=new T.MeshStandardMaterial({color:'#3b3e3b',roughness:1,transparent:true,opacity:.8,depthWrite:true});
  const g=new T.Group();const M=AWV.mat;
  if(UT[u.type].cls==='veh'){const [L,H,W]=AW_HEAVY.has(u.type)?[.5,.15,.27]:AW_LIGHT.has(u.type)?[.34,.13,.17]:[.46,.17,.22];
    const b=new T.Mesh(new T.BoxGeometry(L,H,W),M);b.position.y=H/2;g.add(b);const top=new T.Mesh(new T.BoxGeometry(L*.45,H*.45,W*.7),M);top.position.set(-L*.05,H*1.2,0);g.add(top);g.userData.veh=1;}
  else{const n=Math.max(1,Math.min(5,u._men?u._men.filter(m=>!m.dead).length:3));for(let i=0;i<n;i++){const a=i/n*6.283+(u.id%7)*.4,r=i?.12:0;
    const f=new T.Mesh(new T.BoxGeometry(.032,.11,.032),M);f.position.set(Math.cos(a)*r,.055,Math.sin(a)*r);g.add(f);}}
  g.userData.awGhost=u.id;V3.G.fx.add(g);return g;}
function awGhostDrop(id){const g=AWV.g.get(id);if(!g)return;if(g.parent)g.parent.remove(g);g.traverse(o=>{if(o.isMesh)o.geometry.dispose();});AWV.g.delete(id);}
function awSyncGhosts(vs,vn){if(!V3||!V3.uo)return;const all=awAll();const keep=new Set();
  for(const [id,o] of V3.uo){const u=o.userData.u;if(!u)continue;
    const unk=!all&&u.nat!==vn&&!UT[u.type].fly&&!identified(u,vn);
    if(unk){if(!o.userData._awHid){o.userData._awHid=1;o.visible=false;}keep.add(id);if(!AWV.g.has(id))AWV.g.set(id,awGhostMake(u));}
    else if(o.userData._awHid){o.userData._awHid=0;if(!(u.tun||u.bsm))o.visible=true;}}
  for(const id of [...AWV.g.keys()])if(!keep.has(id))awGhostDrop(id);}
function awAnimGhosts(){for(const [id,g] of AWV.g){const o=V3.uo.get(id);if(!o){awGhostDrop(id);continue;}g.position.copy(o.position);
  if(g.userData.veh&&o.userData.body)g.rotation.y=o.userData.body.rotation.y;}}

/* ---------- 3D 이름표: 탐지 표지·추적 표지 ---------- */
function awLabels(want,vs,vn){if(awAll()||V3.press||!G._aw||!G._aw[vn])return;const A=G._aw[vn],t=awNow();const byId=new Map(G.units.map(u=>[u.id,u]));let n1=0,n3=0;
  for(const [id,r] of A){const e=byId.get(id);if(!e)continue;
    if(r.lv===1&&n1<AWV.lab){n1++;const w=(AW_HEARD[r.hk]||AW_HEARD.shot)[0];
      want.set('aw1'+id,{html:`<span>? ${w}</span>`,cls:'v3c v3aw',col:'#d8cfa8',p:[r.x,(typeof v3TopAt==='function'?v3TopAt(r.x,r.z):0)+.3,r.z]});}
    else if(awTracking(r,t)&&!seen(e,vn)&&n3<AWV.lab){n3++;const [px,pz]=awPred(r,t);const nm=awReal(e)||(typeof readTy==='function'?readTy(e):UT[e.type].n);
      want.set('awt'+id,{html:`<span>추적 ${nm}</span>`,cls:'v3c v3aw v3awt',col:mapCol(e.nat),p:[px,(typeof v3TopAt==='function'?v3TopAt(px,pz):0)+.35,pz]});}}}

/* ---------- 작은 지도 ---------- */
function awMini(g){if(awAll()||typeof mmTo!=='function')return;const vn=G.viewer;const A=G._aw&&G._aw[vn];if(!A)return;const t=awNow();const byId=new Map(G.units.map(u=>[u.id,u]));
  g.save();g.textAlign='center';g.textBaseline='middle';g.font='bold 9px monospace';
  for(const [id,r] of A){const e=byId.get(id);if(!e)continue;
    if(r.lv===1){const [px,py]=mmTo(r.x,r.z);g.globalAlpha=Math.max(.35,1-(t-(r.ht??r.t0))/AW.hearT);g.lineWidth=2.5;g.strokeStyle='rgba(6,9,12,.9)';g.strokeText('?',px,py);g.fillStyle='#e8dcb0';g.fillText('?',px,py);continue;}
    if(r.seen&&r.lv<3&&seen(e,vn)){const [px,py]=mmTo(e.x,e.z);g.globalAlpha=1;g.lineWidth=2.5;g.strokeStyle='rgba(6,9,12,.9)';g.strokeText('?',px+5,py-4);g.fillStyle='#ffffff';g.fillText('?',px+5,py-4);continue;}
    if(awTracking(r,t)&&!seen(e,vn)){const [ax,ay]=mmTo(r.x,r.z),[bx,by]=mmTo(...awPred(r,t));g.globalAlpha=Math.max(.35,1-(t-r.lt)/AW.trackT);g.strokeStyle=mapCol(e.nat);g.lineWidth=1.2;
      g.setLineDash([2,2]);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();g.setLineDash([]);
      const a=Math.atan2(by-ay,bx-ax);if(Math.hypot(bx-ax,by-ay)>2){g.beginPath();g.moveTo(bx,by);g.lineTo(bx-Math.cos(a-.5)*4,by-Math.sin(a-.5)*4);g.moveTo(bx,by);g.lineTo(bx-Math.cos(a+.5)*4,by-Math.sin(a+.5)*4);g.stroke();}
      g.beginPath();g.rect(bx-2.2,by-2.2,4.4,4.4);g.stroke();}}
  g.restore();}

/* ---------- 무전 ---------- */
Object.assign(VOX_P,{aw1:2,ident:3});Object.assign(VOX_R,{aw1:'contact',ident:'contact'});
const AW_KEYS=new Set(['aw1','ident']);
function awSz(e,n){return typeof v6Size==='function'?v6Size(e,n):(UT[e.type].cls==='veh'?'1대':'분대 규모');}
function awVariants(k,o,c){const {cs,hq}=c;const u=o.u,e=o.e;if(!u||!e)return null;const mix=typeof v6Mix==='function'?v6Mix:(p=>[p.map(x=>Array.isArray(x)?x[0]:x).filter(Boolean).join(' ')]);
  if(k==='aw1'){const r=o.r;if(!r)return null;const dx=r.x-u.x,dz=r.z-u.z,m=voxM(Math.hypot(dx,dz)),dir=voxDirKo(dx,dz);const W=AW_HEARD[r.hk]||AW_HEARD.shot;const pw=awPlaceWord(r.x,r.z);
    const verb=r.hk==='flash'?['관측.','보였다.']:['들림.','들린다.'];
    return mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],[`${dir}쪽`,`${dir} 방향`],pw?[`${pw} 쪽`,'']:'',W,verb,[`거리 약 ${m}미터 추정.`,`약 ${m}미터.`],['정체 미상, 확인 중.','식별 안 됨, 관측 계속.','아직 눈에는 안 보인다.'],['이상.','']],8);}
  if(k==='ident'){const dx=e.x-u.x,dz=e.z-u.z,m=voxM(Math.hypot(dx,dz));const tk=voxTn(e.type),re=awReal(e),sz=awSz(e,u.nat);const veh=UT[e.type].cls==='veh';
    return mix([[`${hq}, 여기는 ${cs}.`,`${hq}, ${cs}.`],['식별 완료,','표적 식별,','미상 접촉 식별,'],re&&re!==tk?[`적 ${tk}, ${re} ${sz}.`,`적 ${re} ${tk} ${sz} 확인.`]:`적 ${tk} ${sz} 확인.`,
      [`${dir2(dx,dz)}쪽 ${m}미터.`,typeof voxGrid==='function'?`좌표 ${voxGrid(e.x,e.z)}.`:`${m}미터.`],veh?['대전차 화기 준비.','계속 관측 중.','']:['계속 관측 중.',''],['이상.','']],8);}
  return null;}
const dir2=(dx,dz)=>voxDirKo(dx,dz);
{const _vv=voxVariants;voxVariants=function(k,o,c){if(AW_KEYS.has(k)){try{const a=awVariants(k,o,c);if(a&&a.length)return a;}catch(e){}return null;}return _vv(k,o,c);};}
{const _vl=voxLine;voxLine=function(k,o){const n=o.nat??(o.u?o.u.nat:0);const ko=!(typeof voxLang==='function'&&voxLang(n)!=='ko');
  if(AW_KEYS.has(k)&&!ko)return null;
  const r=_vl(k,o);
  // 식별 못 한 적을 부르는 발견·접적 보고: 병종 대신 '미상'
  try{if(r&&ko&&(k==='spot'||k==='contact')&&o.e&&G.fog&&!identified(o.e,n)){const tk=voxTn(o.e.type),w='미상 '+awUnkWord(o.e);if(tk&&r.txt&&r.txt.includes(tk)){r.txt=r.txt.split(tk).join(w);r.ko=r.txt;r._awUnk=1;}}}catch(e){}
  return r;};}
/* 1초마다: 새 탐지·식별을 가장 가까운 아군이 보고 */
function awSpeaker(n,x,z){let sp=null,bd=1e9;for(const o of G.units){if(o.nat!==n||UT[o.type].fly)continue;const d=Math.hypot(o.x-x,o.z-z);if(d<bd){bd=d;sp=o;}}return sp;}
function awRadio(){if(!G._aw)return;const byId=new Map(G.units.map(u=>[u.id,u]));
  for(const n of G.order){const A=G._aw[n];if(!A||!A.size)continue;const hear=typeof voxHears==='function'&&voxHears(n);let s1=null,s3=null;
    for(const [id,r] of A){if(r.say1){r.say1=0;if(!s1)s1=[id,r];}if(r.say3){r.say3=0;if(!s3)s3=[id,r];}}
    if(!hear||typeof voxEv!=='function')continue;
    if(s3){const e=byId.get(s3[0]);const u=e&&awSpeaker(n,e.x,e.z);if(u&&!UT[e.type].fly&&(!isAI(n)||voxNear(u)||voxNear(e))&&voxGap('aw3'+n,AWV.say.s3))voxEv('ident',{u,e});}
    if(s1){const e=byId.get(s1[0]);const r=s1[1];const u=e&&awSpeaker(n,r.x,r.z);if(u&&(!isAI(n)||voxNear(u))&&voxGap('aw1'+n,AWV.say.s1))voxEv('aw1',{u,e,r});}}}

/* ---------- 글자 모양 ---------- */
if(typeof document!=='undefined'&&!document.getElementById('aware-css')){const st=document.createElement('style');st.id='aware-css';
  st.textContent='.v3aw{background:rgba(9,13,18,.6);border:1px dashed var(--c);border-left:3px dashed var(--c);opacity:.85;font-size:9.5px}.v3awt{opacity:.75}.v3u .ty.unk{background:#4a4d4a;color:#e9e6dc}';
  (document.head||document.body).appendChild(st);}

if(typeof regHook==='function'){
  regHook('v3SyncUnits',7990,'aware',function(vs,vn){awSyncGhosts(vs,vn);});
  regHook('v3AnimUnits',7990,'aware',function(){awAnimGhosts();});
  regWrap('v3UnitTag',7990,'aware',function(next,u){const h=next(u);try{if(!awAll()&&u.nat!==G.viewer&&!UT[u.type].fly&&!identified(u,G.viewer))return `<span class="ty foe unk" title="식별 안 된 적">?${awUnkWord(u)}</span>`;}catch(e){}return h;});
  regHook('occLabels',7990,'aware',function(want,vs,vn){awLabels(want,vs,vn);});
  regHook('mmOverlay',7990,'aware',function(g){awMini(g);});
  regHook('rtTick',7990,'aware-vox',function(dt){if(typeof document==='undefined'||!G||!G.fog||G.over)return;G._awVT=(G._awVT||0)-dt;if(G._awVT>0)return;G._awVT=1;awRadio();});}
