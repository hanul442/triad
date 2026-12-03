/* ===================== 3D: 건물 안 병사 보이기 (2026-11-30, 05k2-bldg와 짝) =====================
   단면도를 끈 뒤로 건물 안 병사는 벽·지붕에 가려 창가에서 쏠 때만 잠깐 보였다. 어느 층 어느 창에 누가 있는지 알 수 없었다.
   - 내 편(관전이면 모두) 건물 안 병사마다(옥상은 그대로 보이니 빼고) 벽 너머로 비쳐 보이는 작은 세력 색 점을 발밑에 그린다.
     점은 병사를 따라 층 높이·창가·계단으로 움직인다. 밖으로 나오면 사라진다. 적 병사는 전처럼 창가에서 쏠 때만 보인다.
   - 관전에서 건물 안 부대를 따라갈 때는 카메라가 그 층 높이를 바라본다(땅을 보느라 앞 건물 벽만 보이지 않게). */
function bldDotTex(){if(V3.bldDot)return V3.bldDot;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');
  g.fillStyle='#fff';g.beginPath();g.arc(16,16,11,0,6.283);g.fill();g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.55)';g.stroke();
  V3.bldDot=new V3.T.CanvasTexture(c);return V3.bldDot;}
function bldDotShow(uu){if(!G||V3.press)return false;if(typeof specOn==='function'&&specOn())return true;return !G.fog||uu.nat===G.viewer;}
{const _ma0=v3MenAnim;v3MenAnim=function(o,uu,dt,now,fa){_ma0.apply(this,arguments);try{bldDots(o,uu);}catch(e){}};}
function bldDots(o,uu){const S=o.userData.sold;if(!S||!uu._men)return;const show=bldDotShow(uu);let D=o.userData.bdots;
  const inAny=show&&!(typeof onRoof==='function'&&onRoof(uu))&&S.some((s,i)=>{const t=tileAt(s.wx,s.wz);return t&&t.t==='bldg';});
  if(!inAny){if(D)for(const d of D)d.visible=false;return;}
  if(!D){const T=V3.T;const mat=new T.SpriteMaterial({map:bldDotTex(),color:mapCol(uu.nat),transparent:true,opacity:.8,depthTest:false,depthWrite:false});
    D=o.userData.bdots=S.map(()=>{const sp=new T.Sprite(mat);sp.scale.set(.028,.028,1);sp.renderOrder=7;sp.visible=false;o.add(sp);return sp;});}
  S.forEach((s,i)=>{const d=D[i];if(!d)return;const t=tileAt(s.wx,s.wz);const fig=s.m;
    if(!fig.visible||!t||t.t!=='bldg'){d.visible=false;return;}
    d.visible=true;d.position.set(fig.position.x,fig.position.y+.045,fig.position.z);});}
/* 관전에서 건물 안 부대를 따라가면 그 층 높이를 바라본다 */
{const _sc0=specCam;specCam=function(now){_sc0.apply(this,arguments);try{bldCamLy();}catch(e){}};}
function bldCamLy(){if(typeof V3==='undefined'||!V3.cs||typeof specOn!=='function'||!specOn())return;if(typeof dirOn==='function'&&dirOn())return;
  const s=V3.cs;const u=typeof specFollowed==='function'?specFollowed():null;
  const want=u&&UT[u.type].cls==='inf'&&cell(u.r,u.c).t==='bldg'?Math.max(0,v3UnitY(u)-.06):0;
  if(!want&&!V3.bldLy)return;if(s.ly&&!V3.bldLy)return;   // 다른 것(산악 지형 등)이 정한 높이는 건드리지 않는다
  const ly=(s.ly||0)+(want-(s.ly||0))*.08;s.ly=Math.abs(ly-want)<.002?want:ly;V3.bldLy=s.ly>1e-3?1:0;if(!V3.bldLy)s.ly=0;}
