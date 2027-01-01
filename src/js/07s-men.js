/* ===================== 3D: 병사 한 명 한 명 그리기 =====================
   05f-men.js가 정한 병사 위치(u._men)를 그대로 따라 그린다. 자세: 서기 / 무릎쏴(쏘거나 재장전·엄호 중) / 엎드림(제압·옆 사람 피격).
   건물 안 계단을 오르내리는 중이면 07f-floors(v3InSoldier)의 계단 위치와 높이를 쓴다.
   분대가 쏠 때는 실제로 쏜 병사들에게서 예광탄이 하나씩 조금씩 엇갈려 나간다. */
const MFY={v:1.1};   // 병사 발밑 높이가 1초에 바뀌는 한도(칸). 한 층(.32)을 0.3초에
/* 병사 자리가 분대와 같은 건물 안인가 */
function v3ManIn(x,z,uu){const t=tileAt(x,z);if(!t||t.t!=='bldg')return false;const h=cell(uu.r,uu.c);return h===t||h.t==='bldg'&&sameBlk(h,t);}
/* 건물 밖(또는 분대가 아직 들어오지 않은 건물의 1층) 바닥 */
function v3FootY(x,z){const r=Math.floor(z),c=Math.floor(x);if(!inb(r,c))return .005;let y=v3G(r,c)+.005;if(G.map[r][c].t!=='bldg'&&typeof gdDeck==='function')try{y+=Math.max(gdDeck(r,c),gdRamp(x,z));}catch(e){}return y;}
/* 건물 기단이 그 자리 땅보다 얼마나 높은가(비탈에 선 건물 안). 밖은 0 */
function v3PadD(x,z){if(!G||!G.elv)return 0;return Math.max(0,v3TY(x,z)-elAt(x,z)*FLOOR_H);}
function v3MenAnim(o,uu,dt,now,fa){const M=uu._men,S=o.userData.sold;const ox=o.position.x,oz=o.position.z;const k=1-Math.exp(-dt*10);const t=G.time||0;
  const moving=!!(uu.path&&uu.path.length);
  S.forEach((s,i)=>{const m=M[i];if(!m||!s.m.visible)return;let gx=m.x,gz=m.z,y=0;
    const ins=typeof v3InSoldier==='function'?v3InSoldier(uu,s,i,dt):null;
    if(ins){y=ins.y||0;if(ins.stair&&ins.x!=null&&v3ManIn(m.x,m.z,uu)){gx=ins.x;gz=ins.z;}}   // 아직 건물 밖인 병사는 계단 자리로 끌려가지 않는다
    const pk=ins&&!ins.stair&&!moving&&typeof v3WinPeek==='function'?v3WinPeek(uu,m,t):null;if(pk){gx=pk.x;gz=pk.z;y+=pk.y;}   // 창가 병사: 쏠 때 창 밖으로 몸을 내민다
    const dx=gx-s.wx,dz=gz-s.wz,d=Math.hypot(dx,dz);
    const x0=s.wx,z0=s.wz;if(d>.8||!(dt<.5)){s.wx=gx;s.wz=gz;s.vx=s.vz=0;}
    else if(typeof gaitDamp==='function'){const tau=GAIT.tau/Math.max(1,G.spd||1);[s.wx,s.vx]=gaitDamp(s.wx,gx,s.vx||0,tau,dt);[s.wz,s.vz]=gaitDamp(s.wz,gz,s.vz||0,tau,dt);}
    else{s.wx+=dx*k;s.wz+=dz*k;}
    const v=d>.8?0:Math.hypot(s.wx-x0,s.wz-z0)/dt;s.spd+=(v-s.spd)*Math.min(1,dt*12);   // 화면에서 실제로 움직인 빠르기(발걸음이 여기에 맞는다)
    const fig=s.m;
    const prone=m.pr>0||(!moving&&uu.supp>0&&m.spd<.05);
    const kneel=!prone&&m.spd<.05&&(m.rl>0||t-m.ft<2.5||m.hold||uu.tgt!=null);
    const mvA=Math.atan2(s.vz||0,s.vx||0),aimN=t-m.ft<1.2;const head=pk?pk.f:s.spd>.05&&!aimN?mvA:m.f;
    let cur=fig.rotation.y,want=-head,dd=want-cur;while(dd>Math.PI)dd-=2*Math.PI;while(dd<-Math.PI)dd+=2*Math.PI;fig.rotation.y=cur+dd*(1-Math.exp(-dt*(prone?4:7.5)));
    /* 자세: 다른 코드가 m.pose를 정했으면 그것(point→signal, crawl→prone 등 없는 이름은 가까운 자세로), 아니면 상황으로 고른다 */
    let pz=m.pose||(m.down?'down':prone?(moving&&m.spd>.05?'crawl':'prone'):pk?'aim':moving?(t-m.ft<1.2?'aim':'move'):m.rl>0?'reload':kneel?'kneel':'move');
    if(pz==='lean')pz=(m.leanS||1)>0?'leanR':'leanL';
        const rig=typeof gaitPose==='function'&&fig.userData.tor&&fig.userData.tor.userData.rec;
    if(rig){if(s.pw!==pz){s.pw=pz;s.pwt=0;}s.pwt=(s.pwt||0)+dt;const q=s.pwt>.14||!s.g||pz==='down'?pz:s.g.pose;   // 잠깐 스치는 자세는 무시
      gaitPose(fig,s,q,s.spd/MU/(fig.scale.x||1),mvA+fig.rotation.y,dt,now,m);}
    else if(typeof v3FigPose==='function'){const U=fig.userData;if(U.pose!==pz){if(s.pw!==pz){s.pw=pz;s.pwt=0;}s.pwt=(s.pwt||0)+dt;
      if(s.pwt>.14||pz==='crawl'||pz==='crawl2'||U.pose==='crawl'||U.pose==='crawl2')v3FigPose(fig,pz);}else s.pw=pz;}
    else{const tilt=prone?-1.42:0;fig.rotation.z+=(tilt-fig.rotation.z)*Math.min(1,dt*7);const sy=kneel?.72:1;fig.scale.y+=(sy-fig.scale.y)*Math.min(1,dt*7);}
    const standing=!fig.userData.pose||{move:1,aim:1,signal:1,carry:1,point:1,leanL:1,leanR:1}[fig.userData.pose];
    // 발밑: 분대장 층이 아니라 그 병사가 실제로 서 있는 칸의 높이. 층·문턱·기단 차이는 걸어 오르는 빠르기로만 바뀐다(튀어 오르지 않게)
    const fy=v3ManIn(s.wx,s.wz,uu)?v3InY(uu)+y:v3FootY(s.wx,s.wz),pd=v3PadD(s.wx,s.wz);const rt=MFY.v*dt*Math.max(1,G.spd||1);
    if(s.ay==null||d>.8){s.ay=fy;s.pd=pd;}else{const st=(a,b)=>a+Math.max(-rt,Math.min(rt,b-a));s.ay=pk?s.ay+(fy-s.ay)*k:st(s.ay,fy);s.pd=st(s.pd||0,pd);}
    y=s.ay-o.position.y;fig.userData.pd=s.pd;
    fig.position.set(s.wx-ox,y+(prone&&typeof v3FigPose!=='function'?.012:0)-(typeof trenchAt==='function'&&trenchAt(s.wx,s.wz)?.9*MU:0),s.wz-oz);/* 참호 안 병사는 허리까지 잠긴다 */
    const gait=prone?.25:1,sw=Math.min(1,s.spd/.35)*Math.sin(now/(prone?160:70)+s.ph)*.7*gait;
    if(!rig&&fig.userData.legL&&standing){fig.userData.legL.rotation.z=sw;fig.userData.legR.rotation.z=-sw;}});}
/* 분대 사격 연출: 쏜 병사마다 예광탄 하나씩 */
{const _f=v3FxFire;v3FxFire=function(a,r,c){const args=[...arguments];if(!a||!UT[a.type]||UT[a.type].cls!=='inf'||!a._sh||a._sh.length<2)return _f.apply(null,args);
  const sh=a._sh.slice(0,4);sh.forEach((i,k)=>{const go=()=>{if(!G||!V3.uo.has(a.id))return;const keep=a._sh;a._sh=[i];try{_f.apply(null,args);}finally{a._sh=keep;}};if(k===0)go();else setTimeout(go,k*55+Math.random()*60);});};}
