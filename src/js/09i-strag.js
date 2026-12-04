/* ===================== STRAG: 병사마다 다른 성격, 분대에서 떨어진 낙오자, 합류와 재편성 =====================
   "분대안 개개인별 다른 행동, 분대와 떨어질 수도 있고 서로 다른 분대가 합쳐지기도 하고" (2026-11-30).
   - 성격: 병사마다 침착(약 20%)·보통·겁 많음(약 20%)이 정해진다(u.ws[i].tr, 저장됨, 합류해도 따라감).
     숙련 분대일수록 겁 많은 병사가 적고, 분대장은 겁 많지 않다. 병사 긴장 = 분대 긴장 × (0.6 / 1 / 1.4).
     겁 많은 병사는 긴장이 높으면 혼자 얼어붙고(2~4초, 움직이지도 쏘지도 않음), 제압되면 더 오래 엎드리며,
     몹시 겁먹으면 혼자 뒤로 달아난다. 침착한 병사는 얼어붙지 않는다.
   - 낙오: 교전 중 이동에서 뒤처진 병사(얼어붙었거나 막힘), 혼자 달아난 병사, 업고 간 부상자를 넘기고 돌아갈 분대가
     없어진 전우, 차를 버린 전차·장갑차 승무원은 '낙오자'(1~4명 작은 부대)가 된다. 낙오자는 인원만큼 화력이 약하다.
     낙오자는 알아서 8칸 안의 아군 보병 분대(같은 소대 먼저)로 가서 합류한다. 없으면 환자집결지 쪽으로 물러나고,
     오래 합류하지 못하면 후방으로 빠진다(전사·손실로 세지 않음). 사람이 명령하면 30초 동안은 명령을 따른다.
   - 재편성: 같은 편 보병 분대 둘이 모두 싸울 수 있는 병사가 절반 이하이고, 3칸 안에 있고, 8초 넘게 조용하면
     작은 쪽이 큰 쪽으로 가서 하나로 합친다(부상자·전사 기록은 따라가지 않는 전사자만 남음). 합친 분대는 '재편'으로
     표시되고, 없어진 분대는 손실로 세지 않는다. 직접 지휘하는 분대에 명령을 내리면 합치러 가던 것을 그만둔다.
     localStorage triad-regroup=0 이면 분대끼리 합치기만 끈다(낙오자 합류는 그대로).
   지휘 승계(분대장이 쓰러지면 다음 사람)와 쓰러진 사수의 화기 다시 잡기는 05zd-doctrine에 이미 있다. */
const STR={ty:{rifle:1,mg:1,at:1,eng:1},trK:[.6,1,1.4],frz:{on:80,p:.25,t:[2,4],cd:20},flee:{on:95,supp:1.2,p:.03,t:12},
  lag:1.6,joinR:8,joinD:.6,cap:0,own:30,life:90,merge:{R:3,quiet:8,frac:.5,T:30,far:6},scan:1,repath:2.5};
const strNow=()=>G.time||0;
const strOnMerge=()=>{try{return typeof localStorage==='undefined'||localStorage.getItem('triad-regroup')!=='0';}catch(e){return true;}};
function strN(k){if(typeof tacN==='function')tacN('strag_'+k);(G._strN=G._strN||{})[k]=(G._strN[k]||0)+1;}
if(typeof STZ_SAY==='object')Object.assign(STZ_SAY,{
  lost:['분대 어디 갔어?!','나 혼자다!','기다려! 같이 가!'],
  join:['이쪽이다! 합류해!','어디 소속이야? 따라와!','같이 간다!'],
  flee:['못 하겠어!','난 빠진다!','여기 있다간 죽어!'],
  regroup:['남은 인원 이쪽으로!','두 분대 합친다!','다시 편성한다!']});
const strSay=(u,k)=>{if(typeof stzSay==='function')stzSay(u,k);};
const strLog=(n,s)=>{if(n===G.viewer&&typeof casLog==='function')casLog(`${natName(n)} ${s}`);};
/* 낙오·합치기를 할 수 있는 분대 */
const strInf=u=>!!(u&&STR.ty[u.type]&&UT[u.type]&&UT[u.type].cls==='inf'&&!UT[u.type].fly&&u.ws&&u._men);
const strFree=u=>!u.inV&&!u.pax&&!u.climb&&!u.tun&&!u.cqb&&u.towBy==null;
const strBldg=(x,z)=>{const t=tileAt(x,z);return !t||t.t==='bldg';};
const strAble=u=>typeof casAble==='function'?casAble(u).length:(u._men||[]).filter(menAct).length;
const strCap=u=>menBase(u)+STR.cap;
const strLead=u=>typeof drLead==='function'?drLead(u._men||[]):(u._men||[]).find(menAct);
/* 목록·정보에 보이는 이름 */
function strNm(u){const b=UT[u.type].n;if(u.strag){const k=u._men?strAble(u):(u.nm||0);return `${u.crew?'승무원':'낙오'} ${k}명`;}return u.rg?`${b} (재편)`:b;}

/* ---------- 성격 ---------- */
function strTrait(u,i){const rk=Math.min(3,u.rank||0);const h=menHash(u.id,i+91);const cow=i===0?0:Math.max(.05,.2-.05*rk),calm=.2+.05*rk;
  return h<cow?2:h>1-calm?0:1;}
/* 성격은 분대 번호·병사 번호로 정해지고, 다른 부대로 옮겨 간 병사만 부상 기록(ws)에 적어 데려간다 */
const strTr=(u,i)=>{const w=u.ws&&u.ws[i];return w&&w.tr!=null?w.tr:strTrait(u,i);};
{const _mf=manFlags;manFlags=function(u,m){_mf(u,m);const w=u.ws&&u.ws[m.i];if(w&&w.s==='mv'){m.gone=1;m.task=null;}};}

/* ---------- 병사 옮기기 ---------- */
function strMk(m,j){const o=Object.assign({},m);o.i=j;o.task=null;o.wp=null;o.wpT=0;o.lag=0;o.stk=0;o.sp=null;o._q=0;return o;}
/* src의 병사 목록(번호)을 dst로 옮긴다. 부상 기록·성격·후송 참조가 같이 간다 */
function strMove(dst,src,ids){const Md=menOf(dst),Ms=menOf(src);
  for(const i of ids){const w=src.ws[i],m=Ms[i];if(!w||w.s==='mv'||!m)continue;const j=Md.length;w.tr=strTr(src,i);dst.ws.push(w);src.ws[i]={s:'mv'};const nm=strMk(m,j);Md.push(nm);
    for(const p of G.evac||[]){if(p.u===src.id&&p.ci===i){p.u=dst.id;p.ci=j;}if(p.cas&&p.cas.u===src.id&&p.cas.i===i){p.cas.u=dst.id;p.cas.i=j;}}
    manFlags(src,m);manFlags(dst,nm);}
  dst.nm=Md.length;dst._v3rb=1;}
/* 손실로 세지 않고 판에서 뺀다(합류·후방 철수) */
function strRemove(u,to){G.units=G.units.filter(x=>x!==u);bump();
  if(typeof UI==='object'&&UI){if(UI.sel===u)UI.sel=to&&to.nat===u.nat?to:null;if(UI.group&&UI.group.includes(u)){UI.group=UI.group.filter(x=>x!==u);if(to&&!UI.group.includes(to))UI.group.push(to);}}
  for(const o of G.units){if(o.fol&&o.fol.L===u.id)o.fol=null;if(o.jn===u.id)o.jn=null;}}

/* ---------- 낙오 ---------- */
let STR_Q={g:null,a:[]};
const strQ=()=>{if(STR_Q.g!==G)STR_Q={g:G,a:[]};return STR_Q.a;};
/* 05f-men이 부른다: 교전 중 이동에서 너무 멀어진 병사를 붙이는 대신 낙오시킬까 */
function menLost(u,m,thr,moving){if(!thr||!moving||!strInf(u)||u.strag||!G.units.includes(u)||!strFree(u))return false;
  if(m._q)return true;const L=u._men.filter(menAct);if(L.length<3||m===strLead(u)||strBldg(m.x,m.z))return false;
  m._q=1;strQ().push({u,m,why:'lost'});return true;}
/* 병사 몇 명을 새 낙오자 부대로 */
function strSplit(u,men,why,o){men=men.filter(m=>menAct(m)&&u.ws[m.i]&&u.ws[m.i].s!=='mv');men.forEach(m=>m._q=0);if(!men.length||!G.units.includes(u))return null;
  const cx=men.reduce((a,m)=>a+m.x,0)/men.length,cz=men.reduce((a,m)=>a+m.z,0)/men.length;const r=Math.floor(cz),c=Math.floor(cx);
  if(!inb(r,c)||strBldg(cx,cz))return null;
  const t=strNow();const s=mkUnit(u.nat,u.type,r,c);s.x=cx;s.z=cz;s.r=r;s.c=c;s.face=u.face;s.rank=u.rank||0;s.mor=Math.max(15,(u.mor??80)-(why==='flee'?25:10));s.stz=u.stz||0;
  s.strag={t,from:u.id,why,flee:why==='flee'?t+STR.flee.t:0,own:-99,rp:-99};s.nm=men.length;s.ws=[];if(u.pq!=null)s.pq0=u.pq;
  const M=menInit(s);   // 병사 목록을 먼저 만들고(ws 비어 있음) 옮긴다
  s.ws=[];M.length=0;strMove(s,u,men.map(m=>m.i));men.forEach((m,k)=>{const q=M[k];if(q){q.x=m.x;q.z=m.z;q.f=m.f;}});
  casSync(u,null);casSync(s,null);strN(why);
  const k=men.length;if(why==='flee'){strSay(s,'flee');strLog(u.nat,`${UT[u.type].n} 병사 ${k}명 혼자 뒤로 달아남`);}
  else{strSay(s,'lost');strLog(u.nat,`${UT[u.type].n} 병사 ${k}명 분대와 떨어짐(낙오)`);}
  return s;}
/* 돌아갈 분대가 없어진 후송병 · 차를 버린 승무원 → 낙오자 */
function strSpawn(n,ty,x,z,k,why,o){const r=Math.floor(z),c=Math.floor(x);if(!inb(r,c)||!(k>0))return null;let px=x,pz=z;
  if(strBldg(px,pz)||!walkable({type:ty,nat:n},px,pz)){let best=null,bd=9;for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){const rr=r+dr,cc=c+dc;if(!inb(rr,cc)||cell(rr,cc).t==='bldg'||!walkable({type:ty,nat:n},cc+.5,rr+.5))continue;const d=Math.hypot(dr,dc);if(d<bd){bd=d;best=[cc+.5,rr+.5];}}if(!best)return null;[px,pz]=best;}
  const s=mkUnit(n,ty,Math.floor(pz),Math.floor(px));s.x=px;s.z=pz;s.r=Math.floor(pz);s.c=Math.floor(px);s.nm=k;s.mor=o&&o.mor||50;s.stz=o&&o.stz||40;s.rank=o&&o.rank||0;
  s.strag={t:strNow(),from:null,why,flee:0,own:-99,rp:-99};if(o&&o.crew)s.crew=1;s.ws=Array.from({length:k},()=>({s:'ok'}));menInit(s);casSync(s,null);strN(why);return s;}

/* ---------- 병사마다 긴장 ---------- */
function strMenTick(u,dt){const M=u._men;if(!M||!u.ws)return;const t=strNow();const L=M.filter(menAct);if(!L.length)return;
  const moving=!!(u.path&&u.path.length);const thr=typeof menThreat==='function'&&menThreat(u);const ld=strLead(u);const z=u.stz||0;
  for(const m of L){const w=u.ws[m.i];if(!w)continue;const tr=strTr(u,m.i);const goal=Math.min(100,z*STR.trK[tr]);m.sz=(m.sz??goal)+(goal-(m.sz??goal))*Math.min(1,dt*2);
    if(tr!==2||u.strag)continue;
    if((u.supp||0)>0&&!moving&&m.pr>0&&m.pr<1)m.pr=1.4+Math.random()*.6;   // 겁 많은 병사는 더 오래 엎드려 있다
    if(m.sz>=STR.frz.on&&t>(m.fzCd??0)&&Math.random()<STR.frz.p*dt){m.lag=Math.max(m.lag||0,STR.frz.t[0]+Math.random()*(STR.frz.t[1]-STR.frz.t[0]));m.fz=t;m.fzCd=t+STR.frz.cd;strSay(u,'frz');strN('frz');}
    if(m===ld||L.length<3||m._q)continue;
    // 얼어붙은 사이 분대가 교전 속에 떠나 버림 → 낙오
    if(moving&&thr&&t-(m.fz??-99)<5&&Math.hypot(m.x-u.x,m.z-u.z)>STR.lag&&!strBldg(m.x,m.z)){m._q=1;strQ().push({u,m,why:'lost'});continue;}
    // 몹시 겁먹어 혼자 달아남
    if(m.sz>=STR.flee.on&&(u.supp||0)>=STR.flee.supp&&!u.brk&&!strBldg(m.x,m.z)&&Math.random()<STR.flee.p*dt){m._q=1;strQ().push({u,m,why:'flee'});}}}

/* ---------- 낙오자 움직임 · 합류 ---------- */
function strTarget(u){const k=strAble(u);let best=null,bs=1e9;
  for(const o of G.units){if(o===u||o.nat!==u.nat||o.strag||o.jn!=null||!strInf(o)||o.brk||!strFree(o))continue;
    const d=Math.hypot(o.x-u.x,o.z-u.z);if(d>STR.joinR)continue;if(strAble(o)+k>strCap(o))continue;
    const s=d+(u.pq0!=null&&o.pq===u.pq0?0:1.5)+(o.type==='rifle'?0:.5);if(s<bs){bs=s;best=o;}}
  return best;}
function strGo(u,x,z){u.path=pathPts(u,x,z);u.tgt=null;u.tgtTile=null;u.dest=[x,z];}
function strAbsorb(dst,src){const ids=[];for(let i=0;i<src.ws.length;i++){const w=src.ws[i];if(w&&w.s!=='mv'&&w.s!=='kia')ids.push(i);}
  if(!ids.length){strRemove(src,dst);return;}
  const k=strAble(src);strMove(dst,src,ids);casSync(dst,null);
  if(!src.strag){dst.rg=(dst.rg||0)+1;strN('regroup');strSay(dst,'regroup');strLog(dst.nat,`${UT[src.type].n}와 ${UT[dst.type].n} 하나로 재편성(${strAble(dst)}명)`);}
  else{strN('join');strSay(dst,'join');strLog(dst.nat,`${strNm(src).replace(/ \d+명$/,'')} ${k}명 ${UT[dst.type].n}에 합류`);}
  dst.mor=Math.min(100,Math.max(dst.mor??80,src.mor??60)+5);strRemove(src,dst);}
function strTick(dt){const t=strNow();
  // 1) 쌓인 낙오를 처리(같은 분대에서 같이 떨어진 병사는 한 무리로)
  const Q=strQ();if(Q.length){const by=new Map();for(const q of Q.splice(0)){const k=q.u.id+':'+q.why;if(!by.has(k))by.set(k,{u:q.u,why:q.why,men:[]});by.get(k).men.push(q.m);}
    for(const g of by.values()){const L=(g.u._men||[]).filter(menAct);const keep=Math.max(2,L.length-g.men.length);const men=g.men.slice(0,Math.max(0,L.length-keep));g.men.forEach(m=>{if(!men.includes(m))m._q=0;});
      const grp=[];for(const m of men){let G2=grp.find(a=>Math.hypot(a[0].x-m.x,a[0].z-m.z)<.6);if(!G2)grp.push(G2=[]);G2.push(m);}
      for(const a of grp)strSplit(g.u,a,g.why);}}
  // 2) 부상자를 넘기고 돌아갈 분대가 없는 전우
  if(G.evac&&G.evac.length){G.evac=G.evac.filter(p=>{if(p.ph!=='rear'||p._sg)return true;if(G.units.some(z=>z.id===p.u))return true;
    const c=ccpOf(p.nat,p.x,p.z,false);if(Math.hypot(c.x-p.x,c.z-p.z)<2)return true;p._sg=1;const s=strSpawn(p.nat,'rifle',p.x,p.z,1,'evac',{mor:55,stz:30});
    if(s){strSay(s,'lost');strLog(p.nat,'돌아갈 분대를 잃은 전우 1명, 가까운 분대를 찾음');return false;}return true;});}
  // 3) 낙오자·합치러 가는 분대
  if(t-(G._strT??-99)<STR.scan*.5)return;G._strT=t;
  for(const u of G.units.slice()){if(!G.units.includes(u))continue;
    if(u.jn!=null){const d0=G.units.find(o=>o.id===u.jn);
      if(!d0||d0.nat!==u.nat||!strInf(d0)){u.jn=null;continue;}
      const d=Math.hypot(d0.x-u.x,d0.z-u.z);
      if(d<STR.joinD){// 도착 때 정원을 다시 본다: 여러 무리가 한꺼번에 와도 정원(menN)을 넘지 않는다
        const room=strCap(d0)-strAble(d0),k=strAble(u);
        if(room<=0){u.jn=null;u.path=[];continue;}
        if(room<k){const ids=[];for(let i=0;i<u.ws.length&&ids.length<room;i++){const w=u.ws[i],m=u._men[i];if(w&&w.s!=='mv'&&w.s!=='kia'&&m&&menAct(m))ids.push(i);}
          if(ids.length){strMove(d0,u,ids);casSync(d0,null);casSync(u,null);strN('join');strSay(d0,'join');strLog(d0.nat,`${strNm(u).replace(/ \d+명$/,'')} ${ids.length}명 ${UT[d0.type].n}에 합류(정원 찼음)`);}
          u.jn=null;u.path=[];continue;}
        strAbsorb(d0,u);continue;}
      if(!u.strag){// 분대끼리 합치러 가는 중: 총격·시간·거리면 그만둔다
        if(t-(u._hitT??-99)<2||t-(u._jnT??t)>STR.merge.T||d>STR.merge.far||strAble(d0)+strAble(u)>strCap(d0)){u.jn=null;u.path=[];continue;}}
      else if(strAble(d0)+strAble(u)>strCap(d0)||d>STR.joinR+2){u.jn=null;continue;}
      if(t-(u._jrp??-99)>STR.repath||!(u.path&&u.path.length)){u._jrp=t;strGo(u,d0.x,d0.z);}
      continue;}
    if(!u.strag)continue;const S=u.strag;
    if(t-S.own<STR.own)continue;            // 사람이 직접 명령함
    if(S.flee>t){if(!(u.path&&u.path.length)){const c=ccpOf(u.nat,u.x,u.z,false);strGo(u,c.x,c.z);}continue;}
    if(u.brk)continue;                       // 공황은 05g가 뒤로 데려간다
    const o=strTarget(u);if(o){u.jn=o.id;u._jrp=t;strGo(u,o.x,o.z);continue;}
    const c=ccpOf(u.nat,u.x,u.z,false);const dc=Math.hypot(c.x-u.x,c.z-u.z);
    if(dc<.8||t-S.t>STR.life*2){strN('rear');strLog(u.nat,`${strNm(u)} 후방으로 빠짐`);strRemove(u);continue;}
    if(!(u.path&&u.path.length)&&t-S.rp>STR.repath*2){S.rp=t;strGo(u,c.x,c.z);}}
  // 4) 약해진 분대 둘을 하나로
  if(strOnMerge()&&t-(G._strM??-99)>=STR.scan){G._strM=t;const quiet=u=>t-(u._hitT??-99)>STR.merge.quiet&&t-(u.firedT??-99)>STR.merge.quiet&&(u.supp||0)<.3;
    const C=G.units.filter(u=>strInf(u)&&!u.strag&&u.jn==null&&!u.brk&&strFree(u)&&!u.hold&&!strBldg(u.x,u.z)&&quiet(u)&&strAble(u)>0&&strAble(u)<=menBase(u)*STR.merge.frac);
    const used=new Set();
    for(const a of C){if(used.has(a.id))continue;let best=null,bd=STR.merge.R;
      for(const b of C){if(b===a||b.nat!==a.nat||used.has(b.id))continue;const d=Math.hypot(a.x-b.x,a.z-b.z);if(d>=bd)continue;
        if(G.units.some(o=>o.jn===a.id||o.jn===b.id))continue;bd=d;best=b;}
      if(!best)continue;
      // 받아들이는 쪽: 소총 분대 > 인원 > 숙련 > 먼저 온 분대
      const sc=u=>(u.type==='rifle'?100:0)+strAble(u)*5+(u.rank||0)-u.id*1e-6;const [dst,src]=sc(a)>=sc(best)?[a,best]:[best,a];
      if(strAble(dst)+strAble(src)>strCap(dst))continue;
      used.add(a.id);used.add(best.id);src.jn=dst.id;src._jnT=t;src._jrp=t;src.fol=null;strGo(src,dst.x,dst.z);strSay(src,'regroup');strN('merge_go');}}}

/* ---------- 엔진에 끼우기 ---------- */
{const _tick=rtTick;rtTick=function(dt){_tick(dt);if(!G||!G.units||G.over)return;
  try{for(const u of G.units)if(u._men&&UT[u.type].cls==='inf')strMenTick(u,dt);strTick(dt);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}};}
/* 낙오자·합치러 가는 분대는 AI가 다른 임무를 주지 않는다(가장 바깥에서 숨김) */
const STR_HIDE={strag:1};
{const _ai=aiThink;aiThink=function(n){const t=strNow();const hid=[];
  for(const u of G.units)if(u.nat===n&&!u.job&&(u.jn!=null||u.strag&&t-u.strag.own>=STR.own)){u.job=STR_HIDE;hid.push(u);}
  try{return _ai.apply(this,arguments);}finally{for(const u of hid)if(u.job===STR_HIDE)u.job=null;}};}
/* 소대 자동 편성에 넣지 않는다 */
if(typeof orgTick==='function'){const _ot=orgTick;orgTick=function(n){if(!G||!G.units.some(u=>u.strag))return _ot.apply(this,arguments);const all=G.units;
  G.units=all.filter(u=>!u.strag);try{return _ot.apply(this,arguments);}finally{const add=G.units.filter(u=>!all.includes(u));G.units=all.filter(u=>u.strag||G.units.includes(u)).concat(add);}};}
/* 사람이 명령하면: 낙오자는 30초 동안 명령을 따르고, 합치러 가던 분대는 그만둔다 */
{const own=f=>function(u){if(u&&G&&G.units.includes(u)&&!isAI(u.nat)){if(u.strag)u.strag.own=strNow();if(u.jn!=null&&!u.strag)u.jn=null;}return f.apply(this,arguments);};
 const _om=orderMoveTo;orderMoveTo=function(u,x,z){if(u&&u.job===STR_HIDE)return _om.apply(this,arguments);return own(_om).apply(this,arguments);};
 orderAttack=own(orderAttack);}
/* 낙오자가 쓰러져도 '부대 손실'로 세지 않는다(병사 사상자는 따로 셈). 차를 버린 승무원은 낙오자가 된다 */
{const _k=kill;kill=function(u,by){const was=G&&G.units.includes(u);let crew=0;
  if(was&&!G.over&&UT[u.type].cls==='veh'&&u.vd&&VCREW[u.type]&&!UT[u.type].fly){const ok=u.vd.crew.filter(c=>c==='ok').length;crew=u.hp>0?ok:(Math.random()<.35?Math.min(1,ok):0);}
  const x=u.x,z=u.z,n=u.nat,rk=u.rank||0;const r=_k.apply(this,arguments);
  if(was&&u.strag&&G.nats[u.nat])G.nats[u.nat].losses=Math.max(0,G.nats[u.nat].losses-1);
  if(crew>0&&G.nats[n]){const s=strSpawn(n,'rifle',x,z,Math.min(4,crew),'crew',{crew:1,mor:45,stz:60,rank:rk});if(s){strSay(s,'lost');strLog(n,`${UT[u.type].n} 승무원 ${crew}명 차에서 내려 피함`);}}
  return r;};}
/* 분대 정보: 성격·낙오·재편 */
if(typeof uInfo==='function'){const _ui=uInfo;uInfo=function(u){let s=_ui(u);if(!u.ws||UT[u.type].cls!=='inf')return s;
  const L=(u._men||[]).filter(menAct);const c=[0,0,0];for(const m of L)c[strTr(u,m.i)]++;
  if(c[0]||c[2])s+=` · 성격 ${[c[0]?`침착 ${c[0]}`:'',c[2]?`겁 많음 ${c[2]}`:''].filter(Boolean).join('·')}`;
  if(u.strag){const d=u.jn!=null&&G.units.find(o=>o.id===u.jn);s+=d?` · 낙오: ${UT[d.type].n}에 합류하러 감`:u.strag.flee>strNow()?' · 낙오: 겁먹고 달아나는 중':' · 낙오: 합류할 분대를 찾는 중';}
  else if(u.jn!=null)s+=' · 재편성하러 가는 중';else if(u.rg)s+=' · 재편성된 분대';return s;};}
/* 3D: 병사 수가 바뀐 분대는 모형을 다시 만든다(이미 쓰러진 병사는 시신으로 남아 있으니 새 모형에선 숨김) */
if(typeof v3SyncUnits==='function'){const _vs=v3SyncUnits;v3SyncUnits=function(vs,vn){
  if(typeof V3==='object'&&V3&&V3.uo)for(const u of G.units){if(!u._v3rb)continue;const o=V3.uo.get(u.id);
    if(o){const M=u._men;(o.userData.sold||[]).forEach((s,i)=>{const m=M&&M[i];if(m&&m.dead&&s.m.visible&&typeof v3Corpse==='function')v3Corpse(s,o,u.nat);});V3.G.units.remove(o);V3.uo.delete(u.id);}
    u._v3rb=2;}
  const r=_vs.apply(this,arguments);for(const u of G.units)if(u._v3rb===2)u._v3rb=0;return r;};}
if(typeof v3Model==='function'){const _vm=v3Model;v3Model=function(u){const g=_vm(u);if(u&&u._v3rb===2&&u._men&&g.userData&&g.userData.sold)g.userData.sold.forEach((s,i)=>{const m=u._men[i];if(m&&m.dead)s.m.visible=false;});return g;};}
