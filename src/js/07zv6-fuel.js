/* ===================== 화면: 유조차·연료 표시·급유 호스·정비 불꽃 (2026-12-17) =====================
   규칙은 06zz3-fuel.js. 여기서는 보여 주기만 한다.
   - 유조차 모형(M978 HEMTT 꼴): 8륜, 운전실, 타원 단면 짐 탱크, 뒤 펌프·호스 릴 칸, 위험 표시판, 링 마운트 기관총
   - 급유 중이면 유조차와 받는 차량 사이에 검은 호스, 구난차가 고치는 중이면 용접 불꽃
   - 유조차가 부서지면 큰 불덩이와 한동안 타는 불(연출만)
   - 이름표: 연료 부족·연료 없음, 정보 줄: 연료 리터, 동작 막대: [연료 요청]·[보급소 복귀] */
function vxFuel(K,n){const {B,C}=K;const east=typeof natEast==='function'&&natEast(n);
  B(8.4,.4,1.2,0,1.0,0,'dark');vxCab(K,n,east?2.0:3.0,east?'hood':'cab',2.5);
  for(const [x,z] of [[3.1,1],[3.1,-1],[1.8,1],[1.8,-1],[-1.6,1],[-1.6,-1],[-2.9,1],[-2.9,-1]])K.wheel(.6,.45,x,.6,z*1.08,null,true);
  // 짐 탱크: 타원 단면(옆으로 넓적), 앞뒤 둥근 막음판, 위 맨홀 셋과 난간
  const tk=K.Cx(1.05,5.0,-3.6,2.1,0,'drum',null,16);tk.scale.set(1,1,1.18);
  for(const x of [-3.6,1.4]){const e=K.C(1.05,1.05,.12,x,2.1,0,'dark',null,[0,0,Math.PI/2],16);e.scale.set(1,1,1.18);}
  for(const x of [-2.6,-1.1,.4])K.C(.22,.22,.12,x,3.18,0,'steel',null,null,10);
  for(const s of [-1,1])K.B(4.8,.05,.05,-1.1,3.35,s*.55,'steel');
  for(const s of [-1,1])K.B(5.0,.12,.3,-1.1,1.15,s*1.2,'dark');                                                        // 옆 발판
  // 뒤 펌프·호스 릴 칸, 노즐 둘
  B(.9,1.3,2.4,-4.2,1.75,0,'body');for(const s of [-1,1]){K.Cz(.35,.5,-4.2,1.75,s*.6,'tire',null,10);B(.12,.12,.3,-4.7,1.3,s*.9,'steel');}
  B(.04,.5,.7,-3.55,2.2,1.25,'amber');B(.04,.5,.7,-3.55,2.2,-1.25,'amber');B(.5,.5,.04,-4.66,2.6,0,'amber');           // 위험물 표시판(옆·뒤)
  {const mx=east?1.2:2.75,my=2.84;K.C(.42,.45,.12,mx,my,.6,'dark',null,null,10);K.mg(mx-.15,my+.2,.6,1.1,null,true);}   // 링 마운트 기관총
  K.ant(1.6,2.75,-1.0,1.4);K.mark(n,[-1.1,3.25,0],'y',.8);K.mark(n,[-1.1,2.1,1.25],'z+',.5);K.mark(n,[-1.1,2.1,-1.25],'z-',.5);}
if(typeof VX_BUILD==='object')VX_BUILD.fuel=vxFuel;

/* ---------- 호스·불꽃·불덩이 ---------- */
function v3FuelFrame(){if(!G||!V3.T||!V3.scene)return;const T=V3.T;
  if(!V3.fuHose){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(64*6),3));
    V3.fuHose=new T.LineSegments(geo,new T.LineBasicMaterial({color:'#111110'}));V3.fuHose.frustumCulled=false;V3.scene.add(V3.fuHose);V3.fuLast=new Map();}
  if(V3.fuOf!==G){V3.fuLast.clear();V3.fuOf=G;}
  const pos=id=>{const o=V3.uo.get(id);return o&&o.visible!==false?o.position:null;};
  const a=V3.fuHose.geometry.attributes.position;let k=0;const now=(typeof performance!=='undefined'?performance.now():Date.now())/1000;
  for(const u of G.units){
    if(u.type==='fuel'){V3.fuLast.set(u.id,{x:u.x,z:u.z,dead:u.hp<=0});
      if(u._srv){const p=pos(u.id);if(p)for(const id of u._srv){const q=pos(id);if(!q||k>=63)continue;
        // 호스는 유조차 뒤 펌프에서 받는 차 옆구리로, 땅에 늘어지게 가운데를 낮춘다
        const mx=(p.x+q.x)/2,mz=(p.z+q.z)/2,my=Math.min(p.y,q.y)+.01;a.setXYZ(k*2,p.x,p.y+.06,p.z);a.setXYZ(k*2+1,mx,my,mz);k++;a.setXYZ(k*2,mx,my,mz);a.setXYZ(k*2+1,q.x,q.y+.05,q.z);k++;}}}
    // 구난차 현장 수리: 고치는 차 곁에 용접 불꽃
    if(u.type==='rec'&&u._fixing!=null&&!u._hk&&typeof pfx==='function'&&PFX.on&&(u._spk||0)<now){u._spk=now+.25+Math.random()*.35;const q=pos(u._fixing);
      if(q){const ang=Math.random()*6.283,x=q.x+Math.cos(ang)*.12,z=q.z+Math.sin(ang)*.12,y=q.y+.04;
        for(let i=0;i<5;i++){const b=Math.random()*6.283,sp=pfxR(.3,.9);pfx({x,y,z,vx:Math.cos(b)*sp,vy:pfxR(.2,.8),vz:Math.sin(b)*sp,drag:1.2,acc:-4,life:pfxR(.2,.5),s0:.014,s1:.01,k:PFXK.SPARK,col:'#ffe2a0',a:1,fi:.01,wind:0});}
        pfx({x,y:y+.01,z,life:.08,s0:.05,s1:.07,k:PFXK.FLASH,col:'#d8ecff',a:.9,fi:.01,wind:0});}}}
  a.needsUpdate=true;V3.fuHose.geometry.setDrawRange(0,k*2);V3.fuHose.visible=k>0;
  // 사라진 유조차: 부서진 것이면 큰 불덩이(짐 탱크의 연료)
  for(const [id,s] of V3.fuLast){if(G.units.some(o=>o.id===id))continue;V3.fuLast.delete(id);
    const vis=!G.fog||(typeof visSet==='function'&&visSet(G.viewer).has(key(Math.floor(s.z),Math.floor(s.x))));if(!vis)continue;
    const y=typeof v3Top==='function'?v3Top(Math.floor(s.z),Math.floor(s.x)):0;
    if(typeof pfxBlast==='function')pfxBlast(s.x,y,s.z,1.8,{fire:2.6});if(typeof pfxFire==='function')pfxFire(s.x,s.z,y,6,25,.7);}}
regHook('v3FortFrame',27,'fuel-frame',function(){try{v3FuelFrame();}catch(e){}});

/* ---------- 글자 표시 ---------- */
function fuTag(u){const C=fuCap(u);if(!C||u.fu==null)return '';const f=u.fu/C;
  if(f<=0)return '<em class="br" title="연료 없음: 움직이지 못함(쏘기는 함)">연료 없음</em>';if(f<FUEL.low)return '<em class="sh" title="연료 부족: 유조차를 부르거나 보급소로">연료 부족</em>';return '';}
const fuL=v=>Math.round(v).toLocaleString('ko-KR');
if(typeof v3MorTag==='function'){const _mt=v3MorTag;v3MorTag=function(u){let h=_mt(u);if(G&&u.nat===G.viewer){h+=fuTag(u);
    if(u.type==='fuel')h+=`<em style="background:#55613f" title="짐 탱크 연료">유류 ${Math.round((u.fcar??FUEL.cargo)/FUEL.cargo*100)}%</em>`;
    if(u.refuel)h+='<em title="급유를 기다리거나 보급소로 가는 중">급유</em>';}return h;};}
{const _uh=uHealth;uHealth=function(u){let h=_uh(u);const C=fuCap(u);
   if(C&&u.fu!=null){const f=u.fu/C;h+=` · 연료 ${fuL(u.fu)}/${fuL(C)}L${f<=0?' (바닥)':f<FUEL.low?' (부족)':''}`;}
   if(u.type==='fuel')h+=` · 짐 탱크 ${fuL(u.fcar??FUEL.cargo)}/${fuL(FUEL.cargo)}L${u._srv?` · ${u._srv.length}대에 급유 중`:u.lj&&u.lj.k==='fuel'?' · 급유하러 가는 중':u.lj&&u.lj.k==='home'?' · 보급소로 복귀':''}`;
   if(u.refuel===1)h+=' · 유조차를 기다리는 중';else if(u.refuel===2)h+=' · 급유하러 보급소로';
   if(typeof G==='object'&&G&&G.units&&G.units.some(r=>r.type==='rec'&&r._fixing===u.id&&!r._hk))h+=' · 구난차가 고치는 중';return h;};}

/* ---------- 동작 막대 버튼 ---------- */
function fuelBar(s){let h='';
  if(s.type==='fuel')h+=`<button class="btn sm" data-act="fuel:home" id="ab-fu-home" title="보급소로 돌아가 짐 탱크를 채웁니다">보급소 복귀</button>`;
  const C=fuCap(s);if(C&&s.type!=='fuel'&&s.fu!=null&&s.fu<C*.95)h+=`<button class="btn sm" data-act="fuel:req" id="ab-fu-req" title="가장 가까운 유조차를 이 차량으로 부릅니다">연료 요청</button>`;
  return h;}
if(typeof fortBar==='function'){const _fb=fortBar;fortBar=function(s){return _fb(s)+fuelBar(s);};}
if(typeof document!=='undefined')document.addEventListener('click',e=>{const b=e.target.closest('[data-act^="fuel:"]');if(!b||b.disabled||!G||G.over||isAI(G.viewer))return;
  const s=UI.sel&&G.units.includes(UI.sel)?UI.sel:null;if(!s||s.nat!==G.viewer)return;const a=b.dataset.act.slice(5);let r=null;
  if(a==='home'&&s.type==='fuel'){fuelHome(s);s.hold=false;}
  else if(a==='req'){r=fuelRequest(s);if(r&&typeof r==='object'){toast(`${UT[r.type].n}이(가) 오는 중입니다. 멈춰 서 있으면 넣어 줍니다`);r=null;}}
  if(typeof r==='string')toast(r);bump();render();});
