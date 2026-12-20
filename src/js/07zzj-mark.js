/* ===================== 3D: 병사 발밑 표시 · 적아군 구별 (2026-12-20) =====================
   예전에는 분대 하나에 세력 색 고리 하나를 분대 중심(u.x,u.z) 발밑에 그렸다. 병사들이 제각각 움직이게(05f-men·06zn-men2) 된 뒤로는
   병사들이 흩어져 있어도 고리는 빈 땅 한가운데 떠 있었고, 이름표·선택 고리도 병사가 없는 곳을 가리켰다.
   - 보병: 분대 고리를 없애고 병사 한 명마다 발밑에 작은 표시를 그린다. 아군은 동그라미, 적은 마름모(색만이 아니라 모양으로도 갈린다).
     다친 병사(쓰러짐)는 흐린 색. 건물 안 병사는 07s2-bldg 점이 따로 보여 주니 뺀다(옥상은 그린다). 기자 카메라·영화 연출 땐 숨긴다.
     전부 InstancedMesh 넷(모양 둘 × 테두리/색)으로 그려서 병사가 수백 명이어도 그리기 호출은 늘지 않는다.
   - 차량: 고리는 그대로 두되 적이면 마름모 모양으로 바꾼다.
   - 선택 고리·이름표·화면 클릭: 분대 중심 대신 살아 있는 병사들이 실제로 있는 곳(가운데·퍼진 반지름)을 따른다.
   주소에 ?nomark 를 붙이면 꺼진다(비교용). */
const MARK={on:true,ims:null,cap:0,col:null,
  ally:{r0:.028,r1:.042,seg:20},foe:{r0:.034,r1:.054,seg:4},edge:.012};
try{if(typeof location!=='undefined'&&/[?&]nomark\b/.test(location.search))MARK.on=false;}catch(e){}
/* 보는 쪽 기준 적인가. 관전 '전체 시야'일 때도 G.viewer 쪽을 아군 모양으로 그린다 */
function markFoe(n){return typeof G!=='undefined'&&G&&G.viewer!=null&&n!==G.viewer;}
function markMeshes(){if(MARK.ims)return MARK.ims;const T=V3.T;const mk=(s,edge,cap)=>{
    const g=new T.RingGeometry(edge?Math.max(0,s.r0-MARK.edge):s.r0,edge?s.r1+MARK.edge:s.r1,s.seg,1).rotateX(-Math.PI/2);
    const m=new T.MeshBasicMaterial({color:edge?'#0b0f14':'#ffffff',transparent:true,opacity:edge?.55:.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:edge?-2:-3});
    const im=new T.InstancedMesh(g,m,cap);im.frustumCulled=false;im.renderOrder=edge?2:3;im.instanceMatrix.setUsage(T.DynamicDrawUsage);im.count=0;
    im.userData.keepGeo=1;im.userData.keepMat=1;im.userData.mark=1;im.raycast=()=>{};return im;};
  const cap=MARK.cap=Math.max(MARK.cap,256);
  MARK.ims={aE:mk(MARK.ally,1,cap),a:mk(MARK.ally,0,cap),fE:mk(MARK.foe,1,cap),f:mk(MARK.foe,0,cap)};
  for(const k in MARK.ims)V3.scene.add(MARK.ims[k]);return MARK.ims;}
function markGrow(need){if(need<=MARK.cap&&MARK.ims)return;const old=MARK.ims;if(old)for(const k in old){V3.scene.remove(old[k]);old[k].dispose&&old[k].dispose();}
  MARK.ims=null;MARK.cap=Math.max(need,MARK.cap*2,256);markMeshes();}
/* 매 프레임: 병사 발밑 위치를 모아 그린다 + 선택 고리·이름표 자리를 병사들 쪽으로 */
function markFrame(){if(typeof V3==='undefined'||!V3.T||!V3.uo||!V3.scene||!G)return;
  const off=!MARK.on||V3.press||V3.cine;const A=[],F=[];
  for(const o of V3.uo.values()){const ud=o.userData,u=ud.u;if(!u)continue;
    if(!ud.inf||!ud.sold||!ud.sold.length){markVeh(o,u);ud.lab=null;ud.mc=null;continue;}
    if(ud.ring)ud.ring.visible=!MARK.on;if(ud.tring)ud.tring.visible=!MARK.on;
    let n=0,sx=0,sz=0,top=0;const pts=[];const roof=typeof onRoof==='function'&&onRoof(u);const M=u._men;
    ud.sold.forEach((s,i)=>{const f=s.m;if(!f||!f.visible)return;const wx=o.position.x+f.position.x,wz=o.position.z+f.position.z,wy=o.position.y+f.position.y;
      n++;sx+=wx;sz+=wz;if(f.position.y>top)top=f.position.y;pts.push([wx,wz]);
      if(off||!o.visible)return;const t=tileAt(wx,wz);if(t&&t.t==='bldg'&&!roof)return;
      const m=M&&M[i];(markFoe(u.nat)?F:A).push([wx,wy+.006,wz,u.nat,!!(m&&(m.down||m.dead))]);});
    if(!n){ud.lab=null;ud.mc=null;continue;}
    const cx=sx/n,cz=sz/n;let rad=0;for(const p of pts)rad=Math.max(rad,Math.hypot(p[0]-cx,p[1]-cz));
    ud.mc=[cx,cz];ud.pts=pts;ud.lab=[cx,o.position.y+top+.26,cz];
    if(ud.sel&&MARK.on){ud.sel.position.x=cx-o.position.x;ud.sel.position.z=cz-o.position.z;const k=Math.max(.45,Math.min(4,(rad+.1)/.31));ud.sel.scale.set(k,k,k);}}
  if(!MARK.ims&&!A.length&&!F.length)return;
  markGrow(Math.max(A.length,F.length));const I=MARK.ims;const T=V3.T;
  const mat=MARK.m4||(MARK.m4=new T.Matrix4()),c=MARK.c||(MARK.c=new T.Color());
  const fill=(L,im,ime)=>{L.forEach((p,i)=>{mat.makeTranslation(p[0],p[1],p[2]);im.setMatrixAt(i,mat);ime.setMatrixAt(i,mat);
      c.set(mapCol(p[3]));if(p[4])c.lerp(MARK.gray||(MARK.gray=new T.Color('#6b6b6b')),.6);im.setColorAt(i,c);});
    im.count=ime.count=L.length;im.instanceMatrix.needsUpdate=ime.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;};
  fill(A,I.a,I.aE);fill(F,I.f,I.fE);}
/* 차량 고리: 적이면 마름모 */
function markVeh(o,u){const ud=o.userData,m=ud.tring;if(!m||!V3.T)return;const foe=MARK.on&&markFoe(u.nat);if(ud._mkFoe===foe)return;ud._mkFoe=foe;
  if(!ud._mkG0)ud._mkG0=m.geometry;if(!foe){m.geometry=ud._mkG0;return;}
  const veh=!!(UT[u.type].cls==='veh'||UT[u.type].fly);const r=veh?.31:.22,key='mkD'+(veh?'v':'i');
  let g=V3.matc.get(key);if(!g){g=new V3.T.RingGeometry(r-.045,r,4);V3.matc.set(key,g);}m.geometry=g;}
if(typeof v3AnimUnits==='function'){const _am=v3AnimUnits;v3AnimUnits=function(dt,now){const r=_am.apply(this,arguments);try{markFrame();}catch(e){if(G)(G.errs=G.errs||[]).push('mark: '+String(e&&e.stack||e));}return r;};}
/* 새 지도(장면을 새로 만듦)면 묶음을 다시 만든다 */
if(typeof v3BuildWorld==='function'){const _bw=v3BuildWorld;v3BuildWorld=function(){const r=_bw.apply(this,arguments);try{if(MARK.ims){for(const k in MARK.ims){const im=MARK.ims[k];if(im.parent)im.parent.remove(im);}MARK.ims=null;}}catch(e){}return r;};}
/* 화면에서 부대 고르기: 분대 중심 말고 병사 하나하나 자리도 본다(흩어진 병사를 눌러도 그 분대가 골라진다) */
function markPickPts(o){const ud=o.userData;if(ud.pts&&ud.pts.length&&MARK.on)return ud.pts;return [[o.position.x,o.position.z]];}
