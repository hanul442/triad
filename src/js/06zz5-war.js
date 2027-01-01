/* ===================== 전장 마무리 (2027-01-01) =====================
   코드에 이미 있던 것(수류탄 피해 몸 던지기 06zx3, 돌입 06d, 밀리면 연막 06c7, 기다렸다 쏘기 06c4, 도탄 05q)은 그대로 두고 빠진 것만 채운다.
   1) 날아가기: 가까이 터지면 병사가 폭발 반대쪽으로 몇 걸음 날아가 엎어진다(참호·건물 안은 벽이 막아 제자리).
   2) 경계: 한 명이 부상자를 끌거나 살리는 동안 옆 사람 하나가 위협 쪽에 무릎 꿇고 총을 겨눈다("내가 엄호할게!").
   3) 전차·장갑차는 자기를 칠 수 있는 대전차조를 먼저 노린다.
   4) 인력: 증원은 지휘 점수만이 아니라 사람도 든다. 분대 머릿수만큼 줄고, 거점을 먹거나 시간이 지나면 는다.
   5) 추락한 헬기에서 살아남은 승무원은 낙오자가 되어 가까운 보병 분대로 간다(09i-strag).
   6) 보급 트럭이 부서지면 실었던 보급품이 사라져, 그만큼 증원이 늦어진다. */
const WAR={blow:{k:.62,min:.35,d:.17,air:.55},grd:{r:.9,d:.085},at:{k:1},mp:{base:16,obj:3,cd:120,tick:.6,per:.25,max:60},crash:{p:.6,n:2},sup:{cp:2},off:0};
/* ---------- 1) 날아가기 ---------- */
function warBlow(u,amt,by,o){if(WAR.off||!o||o.x==null||!u._men)return;const R=(o.pk?o.rad:Math.max(.3,(o.rad||.4)*2))*WAR.blow.k;if(R<WAR.blow.min*WAR.blow.k)return;
  const t=G.time||0;for(const m of u._men){if(m.dead||m.gone||m._gd)continue;const dx=m.x-o.x,dz=m.z-o.z,d=Math.hypot(dx,dz);if(d>=R)continue;
    const c=tileAt(m.x,m.z);if(!c||c.t==='bldg'||trenchAt(m.x,m.z)||u.cqb||u.climb)continue;
    const f=1-d/R,a=d>.01?Math.atan2(dz,dx):(m.i*2.4+u.id)%6.283,k=.03+WAR.blow.d*f;
    for(const q of [1,.5,0]){const x=m.x+Math.cos(a)*k*q,z=m.z+Math.sin(a)*k*q;if(q&&!menClear(u,m.x,m.z,x,z))continue;m.x=x;m.z=z;break;}
    if(!m.down)m.pr=Math.max(m.pr||0,1.6+f);m.sp=[m.x,m.z];m._blw={t,f,a};}}
regHook('blastMen',1610,'war-blow',warBlow);
/* ---------- 2) 부상자 곁 경계 ---------- */
if(typeof STZ_SAY==='object')STZ_SAY.guard=['내가 엄호할게!','빨리 치료해, 내가 볼게!','엄호한다, 살려!'];
function warGuard(u){if(WAR.off||!u._men||UT[u.type].cls!=='inf')return;const M=u._men,w=M.find(m=>m.task&&!m.dead&&!m.down);
  if(!w||u.path&&u.path.length){if(u._grd)u._grd=null;return;}
  const c=M[w.task.t];if(!c)return;let g=u._grd&&M[u._grd.i];
  if(!g||!menAct(g)||g.task||u._grd.w!==w.i){g=null;let bd=WAR.grd.r;for(const m of M){if(m===w||m.i===0||!menAct(m)||m.task)continue;const d=Math.hypot(m.x-c.x,m.z-c.z);if(d<bd){bd=d;g=m;}}
    if(!g)return;u._grd={i:g.i,w:w.i};stzSay(u,'guard');}
  const th=menThreatDir(u);const cx=w.task.k==='drag'?w.x:c.x,cz=w.task.k==='drag'?w.z:c.z;   // 위협과 부상자 사이를 막아선다
  for(const da of [0,.6,-.6]){const x=cx+Math.cos(th+da)*WAR.grd.d,z=cz+Math.sin(th+da)*WAR.grd.d;if(menClear(u,g.x,g.z,x,z)){g.sp=[x,z];break;}}
  if(g.sp&&!(g.pr>0)&&Math.hypot(g.x-g.sp[0],g.z-g.sp[1])<.04){g.pose='kneel';g.f=th;}}
regHook('casTick',1700,'war-guard',warGuard);
/* ---------- 3) 전차는 대전차조부터 ---------- */
regWrap('rtPick',7010,'war-at',function(next,u){const b=next(u);if(WAR.off||UT[u.type].cls!=='veh'||!UT[u.type].armor||UT[u.type].ind||UT[u.type].fly||u.tgt!=null||!b||D3_AT[b.type]&&b.type!=='eng')return b;
  let x=null,bd=1e9;for(const e of G.units){if(e.nat===u.nat||e.type!=='at'&&e.type!=='atgm'||!hostile(u.nat,e.nat))continue;const d=Math.hypot(e.x-u.x,e.z-u.z);if(d>=bd||d>UT[e.type].rng[1]+1)continue;
    if(d>UT[u.type].rng[1]+.6||G.fog&&!seen(e,u.nat)||!canHit(u,e)||G.fog&&typeof selfSees==='function'&&!selfSees(u,e))continue;bd=d;x=e;}
  return x||b;});
/* ---------- 4) 인력 ---------- */
const mpOn=n=>!WAR.off&&G&&!G.camp&&!G.scn&&G.nats[n]&&isAI(n);
const mpOf=n=>{const q=G.nats[n];return q.mp??(q.mp=WAR.mp.base);};
function mpNeed(t){const d=UT[t];if(!d||d.fly||d.logi||t==='amb')return 0;return MEN_N[t]||(typeof VCREW==='object'&&VCREW[t])||(d.cls==='veh'?2:4);}   // 보급·구난·급유·구급 차량은 전투 인력을 쓰지 않는다: 인력이 바닥나도 고치고 나를 수는 있어야 한다
function mpAdd(n,k){if(mpOn(n))G.nats[n].mp=Math.max(0,Math.min(WAR.mp.max,mpOf(n)+k));}
{const _b=buy;buy=function(n,type){if(!mpOn(n))return _b.apply(this,arguments);const k=mpNeed(type);if(mpOf(n)<k){G.nats[n].mpS=G.time||0;return null;}const u=_b.apply(this,arguments);if(u)G.nats[n].mp-=k;return u;};}
/* 거점을 새로 먹으면(한 거점은 2분에 한 번) 그 동네에서 사람을 모은다 */
function mpTick(){if(!G||WAR.off||G.over||!G.objs)return;const t=G.time||0;if(t<(G._mpT||0))return;G._mpT=t+1;
  const S=G._mpO||(G._mpO={});G.objs.forEach((o,i)=>{const w=G.map[o.r][o.c].owner,q=S[i]||(S[i]={w,t:-999});if(q.w===w)return;q.w=w;if(w==null||t-q.t<WAR.mp.cd)return;q.t=t;mpAdd(w,WAR.mp.obj);});
  if(t>=(G._mpR??(G._mpR=30))){G._mpR=t+30;for(const n of G.order)if(G.nats[n].alive&&mpOn(n))mpAdd(n,WAR.mp.tick+WAR.mp.per*objCount(n));}}
regHook('rtTick',74,'war-mp',mpTick);
/* ---------- 5) 추락 생존자 ---------- */
{const _c=crashTick;crashTick=function(){const D=!WAR.off&&G.crash&&G.crash.length?G.crash.filter(c=>c.big&&c.t<=G.time&&c.nat!=null):[];const r=_c.apply(this,arguments);
  for(const c of D){if(G.over||!G.nats[c.nat]||!G.nats[c.nat].alive||Math.random()>=WAR.crash.p)continue;const k=1+Math.floor(Math.random()*WAR.crash.n);
    const s=strSpawn(c.nat,'rifle',c.x+.35,c.z+.35,k,'crash',{crew:1,mor:40,stz:70});if(s){strSay(s,'lost');strLog(c.nat,`추락한 헬기에서 승무원 ${k}명이 살아 나옴`);}}
  return r;};}
/* ---------- 6) 보급 트럭 손실 → 증원 지연 ---------- */
{const _k=kill;kill=function(u,by){const was=!WAR.off&&G&&G.units.includes(u)&&u.type==='sup'&&G.nats[u.nat];const r=_k.apply(this,arguments);
  if(was&&isAI(u.nat)&&!G.camp&&!G.over){const q=G.nats[u.nat],d=Math.min(q.cp,WAR.sup.cp);q.cp-=d;if(d>0)L(`${natName(u.nat)} 보급 트럭이 실은 보급품을 잃어 증원이 늦어짐`);}return r;};}
