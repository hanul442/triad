/* ===================== 참호선: 거점을 먹은 뒤 스스로 파는 긴 지그재그 참호 (2027-01-01) =====================
   예전 진지 계획(06j-siege)은 반 칸(6m)짜리 참호 토막을 하나씩 놓았다. 여기서는 선을 먼저 긋고 나눠 판다.
   1) 선 긋기: AI 지휘관이 우리 거점 앞(위협 쪽) 1~2칸의 공원·공터에 지그재그 선을 긋는다. 길·건물·물·나무는 피하니 차가 다닐 길은 열려 있다
   2) 파기: 쉬는 보병 분대가 예정선을 따라 서로 떨어진 곳에서 한 칸씩 판다. 다 판 토막은 보통 참호(FORT.trench)라 엄폐·포격·파괴 규칙이 같다
   3) 지키기: 분대가 들어가 벽을 따라 간격을 두고 앉는다. 여러 분대면 선을 나눠 맡는다
   4) 뺏기: 공격 분대는 적에게서 먼 끝으로 들어가, 앞쪽에 수류탄을 던지고(06c4) 벽을 따라 한 토막씩 나아간다. 적이 없는 참호에 들어선 쪽이 주인이 된다
   G.trl: [{id,nat,o,f:[앞 방향],V:[[x,z]…],S:[{x,z,ry,fid}]}]. TRL.off=1이면 쓰지 않는다 */
const TRL={off:0,every:4,lines:3,cost:3,min:4,max:8,step:.43,zig:.11,dig:3,digR:4,keep:6,gap:3,man:.125,atkR:1.8,stepT:2.2};
const trlOpen=(x,z)=>{const t=tileAt(x,z);if(!t||t.t!=='park'&&(t.t!=='plaza'||t.ro||t.rwy||t.twy||t.apr||t.tkf))return false;
  for(const [a,b] of [[.24,0],[-.24,0],[0,.24],[0,-.24]]){const q=tileAt(x+a,z+b);if(!navCost('inf',x+a,z+b)||q&&(q.t==='road'||q.ro||q.t==='bldg'||q.t==='water'))return false;}return true;};   // 길·건물·물에서 3m 넘게 띄운다
function trlSegOk(a,b){for(const q of [0,.33,.67,1]){const x=a[0]+(b[0]-a[0])*q,z=a[1]+(b[1]-a[1])*q;if(!trlOpen(x,z)||!navCost('inf',x,z)||typeof vegIn==='function'&&vegIn(x,z))return false;}
  const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;for(const f of G.forts||[])if(f.k!=='scrape'&&Math.hypot(f.x-mx,f.z-mz)<.3)return false;return true;}
/* 거점 (x,z) 앞에 그을 가장 좋은 선. 없으면 null */
function trlFind(x,z,fx,fz){let best=null,bs=0;const K=TRL.max;
  for(const p of [1.35,1.1,1.65,1.95,2.3])for(const sh of [0,.5,-.5,1,-1])for(const tw of [0,.3,-.3]){
    const cs=Math.cos(tw),sn=Math.sin(tw),gx=fx*cs-fz*sn,gz=fx*sn+fz*cs,V=[];
    for(let i=0;i<=K;i++){const s=(i-K/2)*TRL.step+sh,d=p+(i%2?TRL.zig:-TRL.zig);V.push([x+gx*d-gz*s,z+gz*d+gx*s]);}
    let a=0;for(let i=0;i<=K;i++){if(i<K&&trlSegOk(V[i],V[i+1]))continue;const n=i-a;
      if(n>=TRL.min){const c=Math.abs((a+i)/2-K/2)*TRL.step;const sc=n-Math.abs(p-1.35)*1.2-c*.6-Math.abs(tw);if(sc>bs){bs=sc;best={V:V.slice(a,i+1),f:[gx,gz]};}}a=i+1;}}
  return best;}
function trlAdd(n,o,L){const V=L.V.map(p=>[Math.round(p[0]*1e3)/1e3,Math.round(p[1]*1e3)/1e3]),S=[];
  for(let i=0;i<V.length-1;i++){const a=V[i],b=V[i+1];S.push({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ry:Math.atan2(a[1]-b[1],b[0]-a[0]),fid:null});}
  const l={id:(G.trlId=(G.trlId||0)+1),nat:n,o,f:L.f,V,S};(G.trl=G.trl||[]).push(l);return l;}
const trlFort=s=>s.fid==null?null:(G.forts||[]).find(f=>f.id===s.fid)||null;
const trlDone=s=>{const f=trlFort(s);return f&&f.prog>=1?f:null;};
/* 이 점이 든 참호선 토막 [선, 번호] */
function trlAt(x,z){if(!G.trl||!G.trl.length)return null;const f=trenchSeg(x,z);if(!f||f.ln==null)return null;const l=G.trl.find(q=>q.id===f.ln);return l?[l,f.li]:null;}
function trlIdle(u){return UT[u.type].cls==='inf'&&!UT[u.type].fly&&u.type!=='sniper'&&u.type!=='mortar'&&!u.job&&!(u.path&&u.path.length)&&!u.brk&&!u.cqb&&!u.pax&&!u.post&&!u.man&&!u.tun&&!u.inV&&u.tgt==null&&(u.supp||0)<.5;}
function trlPlan(n){const N2=G.nats[n],t=G.time||0;if(!N2||N2.alive===false||N2.cp<TRL.cost+1)return;const P=N2._trl||(N2._trl={});
  if((G.trl||[]).filter(l=>l.nat===n).length>=TRL.lines)return;
  const L=G.objs.filter(o=>G.map[o.r][o.c].owner===n&&!(G.trl||[]).some(l=>l.o===key(o.r,o.c))&&(P[key(o.r,o.c)]||0)<=t)
    .map(o=>({o,x:o.c+.5,z:o.r+.5})).map(q=>({...q,warm:hotAt(n,q.x,q.z,7)?1:0,hot:hotAt(n,q.x,q.z,2.5)})).filter(q=>!q.hot).sort((a,b)=>b.warm-a.warm);
  for(const q of L.slice(0,2)){const k=key(q.o.r,q.o.c);if(!G.units.some(u=>u.nat===n&&trlIdle(u)&&fortKinds(u.type).includes('trench')&&Math.hypot(u.x-q.x,u.z-q.z)<TRL.digR))continue;
    const [fx,fz]=fortFront(n,q.x,q.z),B=trlFind(q.x,q.z,fx,fz);if(!B){P[k]=t+120;continue;}
    N2.cp-=TRL.cost;trlAdd(n,k,B);trlSay(n);return;}}
function trlSay(n){if(!isAI(n)||!G.fog)L(`${natName(n)} 참호선 구축 시작`);}
/* 파기와 들어가 앉기 */
function trlWork(l){const t=G.time||0,n=l.nat;const S=l.S,nd=[];S.forEach((s,i)=>{const f=trlFort(s);if(!f)s.fid=null;if(!f||f.prog<1&&!G.units.some(u=>u.job&&u.job.id===f.id))nd.push(i);});
  const mid=S[S.length>>1];if(hotAt(n,mid.x,mid.z,2))return;
  const near=G.units.filter(u=>u.nat===n&&trlIdle(u)&&fortKinds(u.type).includes('trench')&&Math.hypot(u.x-mid.x,u.z-mid.z)<TRL.digR);
  const busy=[];for(const u of G.units)if(u.nat===n&&u.job){const i=S.findIndex(s=>s.fid===u.job.id);if(i>=0)busy.push(i);}
  let crew=busy.length;
  for(const u of near){if(!nd.length||crew>=TRL.dig)break;
    let b=-1,bd=1e9;for(const i of nd){const gap=busy.length?Math.min(...busy.map(j=>Math.abs(i-j))):9;const d=Math.hypot(S[i].x-u.x,S[i].z-u.z)+(gap<2?3:0);if(d<bd){bd=d;b=i;}}
    if(b<0)break;const s=S[b];let f=trlFort(s);
    if(!f){if(!walkable(u,s.x,s.z)){nd.splice(nd.indexOf(b),1);continue;}
      for(const q of (G.forts||[]).filter(q=>q.k==='scrape'&&q.nat===n&&Math.hypot(q.x-s.x,q.z-s.z)<.3))fortRemove(q);   // 개인호는 참호에 합쳐진다
      f={id:FORT_ID++,k:'trench',nat:n,x:s.x,z:s.z,ry:s.ry,hp:FORT.trench.hp,prog:0,paid:0,ln:l.id,li:b};(G.forts=G.forts||[]).push(f);s.fid=f.id;}
    u.dest=[s.x,s.z];u.path=pathPts(u,s.x,s.z);trlKeep(u);u.job={id:f.id,x:s.x,z:s.z};G.fortV=(G.fortV||0)+1;nd.splice(nd.indexOf(b),1);busy.push(b);crew++;}
  // 다 판 뒤: 분대마다 3토막씩 나눠 들어간다
  if(nd.length||busy.length)return;const has=[];for(const u of G.units){if(u.nat!==n||UT[u.type].cls!=='inf')continue;const q=trlTo(u)===l.id?u._trG[1]:(trlAt(u.x,u.z)||[])[0]===l?trlAt(u.x,u.z)[1]:null;if(q!=null)has.push(q);}
  const want=Math.ceil(S.length/4);if(has.length>=want)return;
  for(const u of near){if(trlAt(u.x,u.z))continue;
    let b=-1,bs=-1;S.forEach((s,i)=>{if(!trlDone(s))return;const g=has.length?Math.min(...has.map(j=>Math.abs(i-j))):5-Math.abs(i-(S.length-1)/2);if(g>bs){bs=g;b=i;}});
    if(b<0||has.length&&bs<TRL.gap-1)return;trlGo(u,l,b);return;}}
/* 참호 수비: 전선에 가까운 참호선이 비었으면 한가한 보병 한 분대를 그 거점 수비 소대로 돌려 들여보낸다(06z3-hold과 같은 상한: 보병의 1/3).
   전선이 멀어지면 06zo-ao가 도로 공격 소대로 보낸다 */
function trlMan(l){const n=l.nat,t=G.time||0;if(typeof holdFree!=='function'||(l.mT||0)>t)return;l.mT=t+5;const or=kr(l.o),oc=kc(l.o);const X=G.map[or]&&G.map[or][oc];if(!X||X.owner!==n)return;
  const D=l.S.map((s,i)=>trlDone(s)?i:-1).filter(i=>i>=0);if(D.length<TRL.min)return;const i=D[D.length>>1],m=l.S[i];if(!tacKnown(n).some(k=>Math.hypot(k.x-m.x,k.z-m.z)<16))return;
  if(G.units.some(u=>u.nat===n&&UT[u.type].cls==='inf'&&((trlAt(u.x,u.z)||[])[0]===l||trlTo(u)===l.id)))return;
  const inf=G.units.filter(u=>u.nat===n&&HOLD.types[u.type]).length;if(tacPl().filter(q=>q.nat===n&&q.mode==='defend'&&q._hold).length+1>Math.max(1,Math.floor(inf*HOLD.share)))return;
  let b=null,bd=6;for(const u of G.units){if(u.nat!==n||!holdFree(u,n)&&!(u.pl&&!u.job&&!u.cqb&&!u.brk&&tacPl().some(q=>q.id===u.pl&&q._hold&&q.obj&&q.obj[0]===or&&q.obj[1]===oc)))continue;const d=Math.hypot(u.x-m.x,u.z-m.z)+(u.type==='mg'?-1:u.type==='at'?.5:0);if(d<bd){bd=d;b=u;}}
  if(!b)return;for(const p of tacPl())if(p.nat===n&&p.mem.includes(b.id))p.mem=p.mem.filter(id=>id!==b.id);
  const q={id:TACID++,nat:n,mem:[b.id],mode:'defend',st:'move',stT:t,ph:0,phT:t,obj:[or,oc],objT:t,_hold:1};tacPl().push(q);b.pl=q.id;if(!b.tk)b.tk={};b.tgt=null;trlGo(b,l,i);}
/* 소대 전술(06c)이 도로 불러내지 않게 '제자리 지킴'으로 적어 둔다 */
function trlKeep(u){if(u.tk){u.tk.role='hold';u.tk.at=G.time||0;}}
/* 지금 그 참호선으로 가는 중인가(다른 명령을 받았으면 아니다) */
function trlTo(u){const q=u._trG;if(!q||!u.path||!u.path.length||!u.dest)return null;return Math.hypot(u.dest[0]-q[2],u.dest[1]-q[3])<.02?q[0]:null;}
function trlGo(u,l,i){const s=l.S[i];if(!walkable(u,s.x,s.z))return false;const p=pathPts(u,s.x,s.z);if(!p||!p.length)return false;u.path=p;u.dest=[s.x,s.z];trlKeep(u);u._trG=[l.id,i,s.x,s.z];return true;}
/* 뺏기 */
function trlAssault(l){const t=G.time||0;const In=[];for(const u of G.units){if(UT[u.type].cls!=='inf'||u.hp<=0)continue;if(Math.hypot(u.x-l.S[0].x,u.z-l.S[0].z)>6)continue;const q=trlAt(u.x,u.z);if(q&&q[0]===l)In.push([u,q[1]]);}
  for(const [u,i] of In){const f=trlFort(l.S[i]);if(f&&f.nat!==u.nat&&!In.some(([e,j])=>e.nat===f.nat&&Math.abs(i-j)<=1)){f.nat=u.nat;G.fortV=(G.fortV||0)+1;
      if(!In.some(([e])=>e.nat!==u.nat)&&l.nat!==u.nat){L(`${natName(u.nat)} ${natName(l.nat)} 참호선 점령`);l.nat=u.nat;l.f=[-l.f[0],-l.f[1]];for(const s of l.S){const q=trlFort(s);if(q)q.nat=u.nat;}}}}
  for(const u of G.units){if(UT[u.type].cls!=='inf'||!aiRun(u.nat)||u.job||u.brk||u.cqb||u.pax||u.tun||u.type==='sniper'||u.type==='mortar'||(u.supp||0)>1.5||(u._trT||0)>t)continue;
    const foe=In.filter(([e])=>e.nat!==u.nat&&hostile(u.nat,e.nat)&&seen(e,u.nat));if(!foe.length)continue;
    const me=In.find(q=>q[0]===u);
    if(me){const e=foe.slice().sort((a,b)=>Math.abs(a[1]-me[1])-Math.abs(b[1]-me[1]))[0],g=e[1]-me[1];
      if(Math.abs(g)>1){u._trT=t+TRL.stepT;const j=me[1]+Math.sign(g);if(trlDone(l.S[j])&&!(u.path&&u.path.length))trlGo(u,l,j);}continue;}
    const d0=Math.min(...l.S.map(s=>Math.hypot(s.x-u.x,s.z-u.z)));if(d0>TRL.atkR)continue;u._trT=t+5;
    const we=G.units.filter(o=>o.nat===u.nat&&UT[o.type].cls==='inf'&&Math.hypot(o.x-u.x,o.z-u.z)<2.2).length;if(we<foe.length)continue;
    let b=-1,bd=1e9;l.S.forEach((s,i)=>{if(!trlDone(s)||foe.some(q=>Math.abs(q[1]-i)<2))return;const d=Math.hypot(s.x-u.x,s.z-u.z);if(d<bd){bd=d;b=i;}});
    if(b>=0)trlGo(u,l,b);}}
function trlTick(){if(TRL.off||!G||G.over||!G.units||!G.objs)return;const t=G.time||0;
  if((G._trP||0)<=t){G._trP=t+TRL.every;for(let n=0;n<G.nats.length;n++)if(G.nats[n]&&aiRun(n))trlPlan(n);}
  if(!G.trl||!G.trl.length||(G._trW||0)>t)return;G._trW=t+1;
  for(const l of G.trl.slice()){if(l.up&&!l.S.some(s=>trlFort(s))){G.trl.splice(G.trl.indexOf(l),1);continue;}   // 다 부서진 선은 잊는다(다시 그을 수 있다)
    if(l.S.some(s=>trlDone(s)))l.up=1;if(aiRun(l.nat)){trlWork(l);trlMan(l);}trlAssault(l);}}
regHook('rtTick',72,'tick:06zz4-trline',function(){try{trlTick();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
{const _n=newGame;newGame=function(){const v=_n.apply(this,arguments);if(G){G.trl=[];G._trP=0;G._trW=0;}return v;};}
/* 참호 안 분대: 벽을 따라 간격을 두고 늘어앉는다(가까운 병사부터 가까운 자리). 기관총 사수는 앞턱에 붙는다 */
{const _p=menPlan;menPlan=function(u,M){const q=TRL.off?null:trlAt(u.x,u.z);if(!q)return _p.apply(this,arguments);
  const [l,i0]=q,A=M.filter(menAct);if(!A.length)return;let a=i0,b=i0;while(a>0&&trlDone(l.S[a-1]))a--;while(b<l.S.length-1&&trlDone(l.S[b+1]))b++;
  const V=l.V.slice(a,b+2),D=[0];for(let i=1;i<V.length;i++)D.push(D[i-1]+Math.hypot(V[i][0]-V[i-1][0],V[i][1]-V[i-1][1]));const len=D[D.length-1];
  const at=s=>{let i=1;while(i<V.length-1&&D[i]<s)i++;const k=(s-D[i-1])/(D[i]-D[i-1]||1);return [V[i-1][0]+(V[i][0]-V[i-1][0])*k,V[i-1][1]+(V[i][1]-V[i-1][1])*k];};
  const used=[];for(const o of G.units)if(o!==u&&o._men&&Math.hypot(o.x-u.x,o.z-u.z)<3)for(const m of o._men)if(menAct(m))used.push(m.sp||[m.x,m.z]);
  const s0=D[i0-a]+(D[i0-a+1]-D[i0-a])/2,spot=[];
  for(const gp of [TRL.man,TRL.man*.6]){spot.length=0;for(let k=0;spot.length<A.length&&k<80;k++){const s=s0+(k%2?1:-1)*Math.ceil(k/2)*gp;if(s<.05||s>len-.05)continue;const p=at(s);if(!used.some(w=>Math.hypot(w[0]-p[0],w[1]-p[1])<gp*.8))spot.push(p);}if(spot.length>=A.length)break;}
  if(spot.length<A.length)return _p.apply(this,arguments);
  const th=menThreatDir(u);u._plan=1;u._planT=G.time||0;u._planF=th;const ux=Math.cos(th),uz=Math.sin(th);
  A.forEach((m,k)=>{let bi=0,bd=1e9;spot.forEach((p,i)=>{const d=Math.hypot(p[0]-m.x,p[1]-m.z);if(d<bd){bd=d;bi=i;}});const p=spot.splice(bi,1)[0];const e=u.type==='mg'&&k<2?.03:.012;
    m.sp=[p[0]+ux*e,p[1]+uz*e];m.inCov=true;m.sec=th+((k%5)-2)*.3;});};}
/* 수비 소대는 참호를 버리고 더 나은 사격 자리를 찾아 뛰쳐나가지 않는다(사방 엄폐 안에서 쏜다). 후퇴·점령·돌격 명령은 그대로 따른다 */
const TRL_STAY={bof:1,hold:1,react:1,cover:1,move:1};
{const _g=tacGo;tacGo=function(u,x,z,role){if(!TRL.off&&G.trl&&G.trl.length&&TRL_STAY[role]){const p=u.pl!=null&&tacPl().find(q=>q.id===u.pl);
    if(p&&p.mode==='defend'){const q=trlAt(u.x,u.z);const a=q?q[0]:null;if(a&&a.nat===u.nat||trlTo(u)!=null){const l=a||G.trl.find(k=>k.id===u._trG[0]);
      if(l&&l.nat===u.nat&&G.map[kr(l.o)][kc(l.o)].owner===u.nat){trlKeep(u);return false;}}}}
  return _g.apply(this,arguments);};}
