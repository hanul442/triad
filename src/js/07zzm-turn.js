/* ===================== 판을 바꾼 장면 (2026-12-27, 2단계 2) =====================
   전투 후 기록 화면(07r-recap)의 '주요 장면'은 첫 교전·첫 붕괴처럼 시간 순 이정표였다. 이긴 쪽이 왜 이겼는지는 안 보였다.
   여기서는 05j-chron이 모으는 사건(G.chron.ev)에 판을 흔드는 사건을 몇 가지 더 적고, 점수로 골라 3~5개를 보여 준다.
     지휘소(TOC)·포병 화력진지·탄약 보급소·헬기장 파괴(06ze baseLost) → 'base'
     보급 트럭·유조차 격파(kill) → 'kill' 기록에서 고른다
     거점 탈환(남의 거점을 빼앗음, 'cap' 중 w!=null)
     분대장 쓰러짐(05zd 지휘 승계) 뒤 60초 안에 그 분대가 공황·전멸 → 'col'(분대 와해)
     측면 기동(06c-tactics 'flank' 역할) 중인 부대가 적을 격파 → 'flank'
   기록만 보탠다: 판 결과(난수·seen·부대 상태)는 건드리지 않는다. 고르기는 보관된 기록(rec.ev)에서 하므로 지난 전투에도 쓰인다.
   화면: '세력별 전과' 표 위에 '판을 바꾼 장면', 누르면 리플레이가 그 시각(2초 전)부터 돈다. */
const TURN={col:60,show:5,perK:2,again:.6,merge:[20,4],
  sc:{base:{toc:100,fbat:85,asp:70,farp:60},kill:{sup:55,fuel:45,tasman:50,rexton:35},cap:60,col:50,flank:40}};
/* 시설 파괴 */
if(typeof baseLost==='function'){const _b=baseLost;baseLost=function(n,k,S){const r=_b(n,k,S);
  try{const p=S&&(S.ruin||S._last);if(p&&typeof chronEv==='function')chronEv('base',p.x,p.z,{n,b:k});}catch(e){}return r;};}
/* 분대장 쓰러짐: 그 부대를 지켜본다 */
if(typeof docSuccFx==='function'){const _s=docSuccFx;docSuccFx=function(u,li){try{if(u&&typeof chronOn==='function'&&chronOn()){u._tnSL=G.time||0;chronEv('sl',u.x,u.z,{n:u.nat,ty:u.type});}}catch(e){}return _s(u,li);};}
/* 측면 기동 중 격파 · 분대장 잃은 분대 전멸 */
{const _k=kill;kill=function(u,by){const live=G&&G.units.includes(u);const ux=u.x,uz=u.z,t=G?G.time||0:0;const r=_k(u,by);
  try{if(live&&typeof chronOn==='function'&&chronOn()){
    if(by&&by.tk&&by.tk.role==='flank'&&by.nat!==u.nat)chronEv('flank',ux,uz,{n:by.nat,ty:u.type,bt:by.type,w:u.nat});
    if(u._tnSL!=null&&t-u._tnSL<=TURN.col&&!u._tnCol){u._tnCol=1;chronEv('col',ux,uz,{n:u.nat,ty:u.type,how:'kia'});}}}catch(e){}return r;};}
regHook('rtTick',19,'tick:turn',function(){if(!G||!G.chron||typeof chronOn!=='function'||!chronOn())return;const t=G.time||0;
  for(const u of G.units){if(u._tnSL==null||u._tnCol)continue;if(t-u._tnSL>TURN.col){u._tnSL=null;continue;}
    if(u.brk){u._tnCol=1;chronEv('col',u.x,u.z,{n:u.nat,ty:u.type,how:'brk'});}}});

/* ---------- 고르기 ---------- */
function turnWhere(rec,x,z){let b=null,bd=1e9;for(const o of rec.objs||[]){const d=Math.hypot(o.c+.5-x,o.r+.5-z);if(d<bd){bd=d;b=o;}}
  return b?(bd<2.5?b.name:`${b.name} 부근`):'';}
function turnPick(rec){const ev=rec.ev||[];const S=TURN.sc;const L=[];const nm=n=>n==null?'중립':NATS[n]?NATS[n].name:'?';const un=ty=>UT[ty]?UT[ty].n:'';const seen={};
  for(const e of ev){let s=0,txt='',k=e.k;
    if(e.k==='base'){s=S.base[e.b]||50;const kk=e.n+':'+e.b;seen[kk]=(seen[kk]||0)+1;if(seen[kk]>1)s*=TURN.again;   // 다시 세운 시설이 또 부서지면 덜 중요
      txt=`${nm(e.n)} ${FORT[e.b]?FORT[e.b].n:'기지 시설'} 파괴`;}
    else if(e.k==='kill'&&S.kill[e.ty]){s=S.kill[e.ty];const arm=UT[e.bt]&&UT[e.bt].rng&&UT[e.bt].rng[1]>0;txt=`${nm(e.n)} ${un(e.ty)} 격파${e.by!=null&&e.by!==e.n&&arm?` (${nm(e.by)} ${un(e.bt)})`:''}`;}
    else if(e.k==='cap'&&e.w!=null&&e.w!==e.n){s=S.cap;const o=rec.objs&&rec.objs[e.o];txt=`${nm(e.n)}, ${o?o.name:'거점'} 탈환 (${nm(e.w)}에게서)`;}
    else if(e.k==='col'){s=S.col;txt=`${nm(e.n)} ${un(e.ty)} 분대장 잃고 ${e.how==='kia'?'전멸':'무너짐'}`;}
    else if(e.k==='flank'){s=S.flank;txt=`${nm(e.n)} 측면 기동 성공: ${nm(e.w)} ${un(e.ty)} 격파`;}
    if(!s)continue;
    // 같은 종류가 잇달아(20초·4칸 안) 일어나면 한 장면으로 묶고 점수를 조금 보탠다
    const [mt,md]=TURN.merge;const p=L.find(q=>q.k===k&&q.n===e.n&&e.t-q.t1<=mt&&Math.hypot(q.x-e.x,q.z-e.z)<=md);
    if(p){p.c++;p.s+=s*.35;p.t1=e.t;continue;}
    L.push({t:e.t,t1:e.t,x:e.x,z:e.z,k,n:e.n,s,c:1,txt});}
  // 늦게 일어날수록 남은 판에 덜 영향: 마지막 1/5은 점수 0.8배
  const T=rec.time||1;for(const q of L)if(q.t>T*.8)q.s*=.8;
  // 한 종류가 화면을 다 채우지 않게 종류마다 둘까지(자리가 남으면 채운다)
  L.sort((a,b)=>b.s-a.s||a.t-b.t);const top=[],cnt={};
  for(const q of L){if(top.length>=TURN.show)break;if((cnt[q.k]||0)>=TURN.perK)continue;cnt[q.k]=(cnt[q.k]||0)+1;top.push(q);}
  for(const q of L){if(top.length>=TURN.show)break;if(!top.includes(q))top.push(q);}
  for(const q of top){const w=turnWhere(rec,q.x,q.z);q.s=Math.round(q.s);q.txt=q.txt+(q.c>1?` 외 ${q.c-1}건`:'');q.at=w;}
  return top.sort((a,b)=>a.t-b.t);}
function turnHTML(rec){const L=turnPick(rec);if(!L.length)return '';rec._turn=L;
  const li=L.map((m,i)=>`<li><button class="rc-mom" data-rcturn="${i}"><time>${fmtT(m.t)}</time><span>${rcEsc(m.txt)}${m.at?`<small style="display:block;opacity:.7">${rcEsc(m.at)}</small>`:''}</span></button></li>`).join('');
  return `<h3>판을 바꾼 장면 <span class="stats">누르면 리플레이가 그 순간으로</span></h3><ol class="rc-moms rc-turn">${li}</ol>`;}
{const _h=rcHTML;rcHTML=function(rec){let s=_h(rec);try{const t=turnHTML(rec);if(t)s=s.replace('<h3>세력별 전과</h3>',t+'<h3>세력별 전과</h3>');}catch(e){}return s;};}
if(typeof document!=='undefined')document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rcturn]');if(!b||!RC.rec||!RC.rec._turn)return;
  const p=RC.rec._turn[+b.dataset.rcturn];if(!p)return;RC.mode='replay';RC.t=Math.max(0,p.t-2);RC.play=true;RC.spd=1;RC.pulse=p;
  setTimeout(()=>{if(RC.pulse===p)RC.pulse=null;},6000);rcCtl();rcKick();const mb=$('#rc-map');if(mb&&mb.scrollIntoView&&window.innerWidth<=760)mb.scrollIntoView({block:'center'});});
