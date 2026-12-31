/* ===================== 자동 연출: 미사일 발사 =====================
   2026-12-31 "미사일 발사는 자동 연출에서 안 보여주더라": 감독(08v2)은 미사일이 터질 때만 사건으로 적고, 발사 차량(TEL)이
   미사일을 세워 쏘는 것은 몰랐다. 발사는 드물고 몇 초면 끝나니 사건 점수로 겨루지 않고 때맞춰 바로 넘어간다.
   1) 발사 5초 전(실제 시간): 발사 차량을 낮게 비춘다. 카메라는 그 자리에 선다.
   2) 발사: 솟는 미사일을 올려다보며 따라간다(약 2.6초).
   3) 떨어질 곳으로 넘어가 탄착을 본다. 공습 컷(ext)이 나가는 중이면 끼어들지 않는다.
   다연장 일제사격도 사건으로 적어 볼 만한 곳으로 친다. */
const LCH={pre:5,up:2600,D:4.6,H:.95};   // D·H: 카메라가 설 거리·높이(칸)
DIR_SHOT.tel={min:1e9,max:1e9,p:.1,d:5};
function lchSee(f){return !G.fog||UI.specVis==='all'||f.nat===G.viewer||dirSeeAt(f.x,f.z);}
/* 곧 쏠 발사 차량: 발사까지 실제 시간으로 LCH.pre초 안 */
function lchNext(){const t=G.time||0,sp=Math.max(.1,G.spd||1);let b=null,bl=LCH.pre;
  for(const f of G.forts||[]){const S=f.k==='tel'&&f.tl;if(!S||S.st!=='erect'||!S.job||!lchSee(f))continue;const l=(S.t-t)/sp;if(l<=bl){bl=l;b=f;}}
  return b&&{f:b,left:bl};}
const lchFort=sh=>(G.forts||[]).find(f=>f.id===sh.fid);
/* 미사일 자리: 07zzb가 그리는 궤적과 같은 식 */
function lchPos(sh){const j=sh.j,t=Math.max(0,(G.time||0)-j.t0),gy=sh.gy;if(j.kind==='tbm')return {x:sh.fx+t*t*.05,y:gy+.9+t*t*2.4,z:sh.fz};
  const k=Math.min(1,t/Math.max(.1,j.t-j.t0)),b=Math.min(1,t/1.2);return {x:sh.fx+(j.x-sh.fx)*k,y:gy+.8+(Math.max(gy+.6,1.4)-gy-.8)*b,z:sh.fz+(j.z-sh.fz)*k};}
/* 선 자리(C)에서 바라보는 점(L)까지의 구도. 올려다보면 기울기가 음수가 된다 */
function lchLook(C,L){const dx=C.x-L.x,dy=C.y-L.y,dz=C.z-L.z,d=Math.max(.5,Math.hypot(dx,dy,dz));return {x:L.x,z:L.z,ly:L.y,yaw:Math.atan2(dx,dz),pitch:Math.asin(Math.max(-.95,Math.min(.95,dy/d))),d};}
/* 카메라 자리: 발사 차량 옆모습에서 시작해, 차량도 그 위 하늘도 나무·건물에 가리지 않는 곳. 다 막히면 덜 막힌 곳 */
function lchSpot(x,z,gy,yaw){let best=null,bb=1e9;
  for(const h of [LCH.H,1.7,2.6])for(const d of [LCH.D,3.4])for(const o of DIR_YO){const a=yaw+o,C={x:x+Math.sin(a)*d,y:gy+h,z:z+Math.cos(a)*d};
    let b=0;for(const up of [.3,1.6,4]){const P=lchLook(C,{x,y:gy+up,z});b+=up<1?dirBlock(P)*2:0;if(b<bb)b+=dirRay(P,.35,C)*(up<1?3:1);}
    if(typeof elAt==='function'&&dirTop(C.x,C.z)>C.y-.35)b+=6;
    b+=Math.abs(o)*.1+(h-LCH.H)*.4;if(b<bb){bb=b;best=C;}if(bb<.4)return best;}
  return best;}
function lchStart(f,now){const gy=typeof v3TY==='function'?v3TY(f.x,f.z):0,S=f.tl;
  const C=lchSpot(f.x,f.z,gy,-(S.hd??0)+.5);
  const sh={k:'tel',t0:now,fid:f.id,fx:f.x,fz:f.z,gy,C,L:{x:f.x,y:gy+.45,z:f.z},shots:S.fired||0,j:null,uid:null,tid:null,x:f.x,z:f.z,yaw:0,dir:1,h:0,yo:0,po:0,dk:1,ck:1e15};
  const st={x:f.x,z:f.z,s:9,k:'launch',kw:{},src:{o:{n:f.nat,kind:S.job.kind}}};
  DIR.hist.push('tel');if(DIR.hist.length>6)DIR.hist.shift();DIR.here=0;DIR.story=st;DIR.shot=sh;UI.follow=null;DIR.fol=null;UI.specFront=null;DIR.cam=lchLook(C,sh.L);dirDip();dirCaption(st,null,null);return sh;}
{const _p=dirPose;dirPose=function(sh,now){if(!sh||sh.k!=='tel')return _p.apply(this,arguments);
  const k=1-Math.exp(-Math.min(.1,Math.max(0,(now-(sh.lt||now))/1000))*9);sh.lt=now;
  if(sh.j){const m=lchPos(sh);sh.L.x+=(m.x-sh.L.x)*k;sh.L.y+=(m.y-sh.L.y)*k;sh.L.z+=(m.z-sh.L.z)*k;}
  const P=lchLook(sh.C,sh.L);DIR.cam={...P};return P;};}   // 미사일은 빨라서 감독의 느린 보간을 쓰지 않는다
/* 매 프레임: 넘어갈 때, 쏜 순간, 탄착으로 넘길 때 */
function lchTick(now){const sh=DIR.shot;if(!sh||sh.k==='ext')return;
  if(sh.k!=='tel'){if(sh.k==='trk')return;const q=lchNext();if(q&&(now-sh.t0>2500||q.left<2.5))lchStart(q.f,now);return;}
  if(!sh.j){const f=lchFort(sh);sh.t0=now;   // 쏠 때까지 감독이 끊지 않게
    const j=(G.strikes||[]).find(o=>o.lx!=null&&Math.hypot(o.lx-sh.fx,o.lz-sh.fz)<.3&&(G.time||0)-o.t0<3);
    if(j){sh.j={kind:j.kind,x:j.x,z:j.z,t0:j.t0,t:j.t};sh.up=now;}
    else if(!f||!f.tl||f.tl.st!=='erect')DIR.shot=null;   // 쏘기 전에 부서졌다
    return;}
  if(now-sh.up<LCH.up&&(G.time||0)-sh.j.t0<3.1){sh.t0=now;return;}
  const j=sh.j;CINE.inT=now;CINE.forceK='est';dirShot({x:j.x,z:j.z,s:12,k:'incoming',kw:{boom:1},src:{},n:1},now);CINE.forceK=null;
  dirEv(j.x,j.z,5,'boom');}   // 떨어질 때까지 이 자리 이야기가 이어지게
{const _c=specCam;specCam=function(now){if(dirOn()&&DIR.on&&!G.paused&&!G.over)try{lchTick(now);}catch(e){console.warn('launch',e);}return _c.apply(this,arguments);};}
{const _t=dirCapText;dirCapText=function(st){if(st&&st.k==='mlrs')return ['다연장 일제사격','로켓 발사'];if(!st||st.k!=='launch')return _t.apply(this,arguments);const o=st.src.o;
  return [o.kind==='tbm'?'탄도미사일 발사':'순항미사일 발사',`${dirNat(o.n)} 미사일 발사 차량`];};}
if(typeof v3MlrsLaunch==='function'){const _m=v3MlrsLaunch;v3MlrsLaunch=function(a){try{if(a)dirEv(a.x,a.z,DIR_W.strike,'mlrs',{u:a.id});}catch(e){}return _m.apply(this,arguments);};}
