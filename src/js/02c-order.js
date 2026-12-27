/* ===================== 통합 명령(Order) + 교전 규칙(ROE)·부대 SOP (마일스톤 1-3) =====================
   사람의 명령(09-input·08m-mission·08p-org)은 모두 radioSend(n, 부대들, k, 인자)를 지난다. 여기서 그 호출 하나를
   명령 한 장(Order)으로 적어 둔다. 화면·조작은 그대로이고, 명령이 실제로 하는 일도 그대로(radioSend→radioExec)다.
   명령 한 장의 모양(마스터 명세 M1-3):
     { id, nat, echelon:'company'|'platoon'|'squad', targets:[부대 id], kind, mode, pos:[x,z]|null, ref,
       syncAt:null, via:'direct'|'radio'|'runner'|'spoof', roe, sop, status:'planned'|'transmitting'|'active'|'done', t, cmd:{k,a} }
   kind: move·attack·defend·fire·supply·evac(명세) + stop·posture(멈춤·층·자리 고수)·ai(AI 무전)·other
   mode: march(후방 안 이동: 길로 빠르게) · tactical(그 밖) · deliberate/dynamic(건물 소탕 방식)
   교전 규칙(ROE) — 부대마다 u.roe, 없으면 'free'(지금까지와 같음):
     free   자유 사격: 보이고 닿는 적을 스스로 쏜다
     return 자위 사격: 최근(ROE.ret초) 맞았거나 제압받는 중일 때만 쏜다
     hold   사격 금지: 스스로 쏘지 않는다
     어느 경우든 사람이 [공격]으로 직접 집어 준 표적(u.tgt·u.tgtTile)은 쏜다(명령이 곧 허가).
   부대 SOP — u.sop에 바꾼 값만, 없으면 ORD.sop(지금까지 하던 대로):
     onContact 'cover_report'(엄폐 후 보고: 05zc-cover·08p-sitrep) | 'smoke_break' | 'push'
     cqbStance 'deliberate'(05k-cqb 방식) | 'dynamic'
     autoResupplyAt 탄약이 이 비율 밑이면 보급을 기다린다(지금 트럭 규칙과 같은 .3 = AM_LOW)
   기본값만 쓰는 판은 예전과 한 틱도 다르지 않다(tools/simhash.mjs로 확인). 플레이어가 ROE·SOP를 고르는 화면은 아직 없다. */
const ORD={keep:40,ret:10,suppRet:.5,
  roe:['free','return','hold'],
  sop:{onContact:'cover_report',cqbStance:'deliberate',autoResupplyAt:.3},
  kindOf:{move:'move',atk:'attack',bldg:'attack',clear:'attack',stop:'stop',floor:'posture',hold:'posture',ai:'ai'}};
function ordStore(){if(!G)return [];return G.ords||(G.ords=[]);}
function ordById(id){for(const o of ordStore())if(o.id===id)return o;return null;}
/* 명령 받은 부대들의 제대: 한 부대 = 분대, 모두 한 소대(06h-org u.pl) = 소대, 그 밖 = 중대 */
function ordEchelon(us){if(us.length<=1)return 'squad';const p=us[0].pl;if(p!=null&&us.every(u=>u.pl===p))return 'platoon';return 'company';}
/* 이동 방식: 출발점과 도착점이 모두 그 세력이 아는 후방이면 행군, 아니면 전술 이동. 구역(05p2)은 이미 계산된 것만 본다(계산 시점을 바꾸지 않게) */
function ordZone(n,x,z){const S=G&&G.zone;const Z=S&&S[n];if(!Z||typeof zoneAt!=='function')return null;return zoneAt(n,x,z);}
function ordMode(n,us,kind,pos,cmd){if(cmd.k==='clear')return sopOf(us[0]).cqbStance;
  if(kind!=='move'||!pos)return 'tactical';
  if(ordZone(n,pos[0],pos[1])!=='rear')return 'tactical';return us.every(u=>ordZone(n,u.x,u.z)==='rear')?'march':'tactical';}
/* radioSend의 (k, 인자)를 명령 한 장으로 */
function mkOrder(n,us,k,a,opt){a=a||[];opt=opt||{};us=(us||[]).filter(Boolean);
  let kind=ORD.kindOf[k]||'other',pos=null,ref=null;
  if(k==='move')pos=[a[0],a[1]];
  else if(k==='atk'){ref=a[0];const e=G.units.find(o=>o.id===a[0]);if(e)pos=[e.x,e.z];}
  else if(k==='bldg'||k==='clear')pos=[a[1]+.5,a[0]+.5];
  else if(k==='mis'){kind=a[0]==='defend'?'defend':a[0]==='off'?'stop':'attack';if(a[1]!=null)pos=[a[1],a[2]];}
  const o={id:(G.ordI=(G.ordI||0)+1),nat:n,echelon:ordEchelon(us),targets:us.map(u=>u.id),kind,mode:'tactical',pos,ref,syncAt:opt.syncAt??null,
    via:opt.via||'radio',roe:opt.roe||null,sop:opt.sop||null,status:'planned',t:G.time||0,cmd:{k,a:a.slice()}};
  o.mode=opt.mode||ordMode(n,us,kind,pos,o.cmd);return o;}
/* 명령 기록: 부대마다 마지막 명령 id(u.ord). 바꾼 ROE·SOP는 부대에 남는다 */
function ordFile(o,us){const L=ordStore();L.push(o);if(L.length>ORD.keep)L.splice(0,L.length-ORD.keep);
  for(const u of us){u.ord=o.id;if(o.roe)setRoe(u,o.roe);if(o.sop)setSop(u,o.sop);}return o;}
/* 지금 이 부대가 따르는 명령(상태를 함께 고친다) */
function ordOf(u){if(!u||u.ord==null)return null;const o=ordById(u.ord);if(!o)return null;
  if(o.status==='transmitting'&&!(typeof radioPend==='function'&&radioPend(u)))o.status='active';
  if(o.status==='active'&&(o.kind==='move'||o.kind==='attack')){const busy=G.units.some(x=>o.targets.includes(x.id)&&(x.path&&x.path.length||x.tgt!=null||x.tgtTile!=null||x.cqb));if(!busy)o.status='done';}
  return o;}
/* 명령 내리기: 사람·AI 어느 쪽이든 이 함수 하나로(지금은 radioSend가 부른다) */
function issueOrder(o){const us=G.units.filter(u=>o.targets.includes(u.id));if(!us.length)return null;
  if(o.syncAt!=null&&(G.time||0)<o.syncAt){o.status='planned';return ordFile(o,us);}   // 동기화 시각 전: 적어만 둔다(ordTick이 때 되면 보냄)
  const q=radioSend(o.nat,us,o.cmd.k,o.cmd.a);return q;}

/* ---------- 교전 규칙 ---------- */
function roeOf(u){return u&&u.roe||'free';}
function setRoe(u,r){if(!ORD.roe.includes(r))return false;if(r==='free')delete u.roe;else u.roe=r;return true;}
function sopOf(u){return u&&u.sop?Object.assign({},ORD.sop,u.sop):ORD.sop;}
function setSop(u,s){const o=Object.assign({},u.sop||{});for(const k in s){if(!(k in ORD.sop))continue;if(s[k]===ORD.sop[k])delete o[k];else o[k]=s[k];}
  if(Object.keys(o).length)u.sop=o;else delete u.sop;return sopOf(u);}   // 기본값과 같은 항목은 지운다
/* 이 부대가 지금 스스로 방아쇠를 당겨도 되나 */
function roeFire(u){const r=roeOf(u);if(r==='free')return true;if(u.tgt!=null||u.tgtTile!=null)return true;
  if(r==='hold')return false;
  return (G.time||0)-(u._hitT??-1e9)<ORD.ret||(u.supp||0)>ORD.suppRet;}

/* ---------- 엔진에 걸기(02c-hooks) ---------- */
regWrap('rtFight',200,'roe',function(next,u){if(!u.roe||roeFire(u))return next(u);nfSet(u,'roe');});
/* 사람의 모든 명령을 한 장으로 적는다(실행은 그대로 안쪽 radioSend가) */
regWrap('radioSend',200,'order',function(next,n,us,k,a){
  let o=null;try{const g=(us||[]).filter(u=>u&&G.units.includes(u));if(g.length)o=mkOrder(n,g,k,a);}catch(e){hookErr('radioSend','order',e);}
  const r=next(n,us,k,a);
  if(o)try{o.status=r?'transmitting':'active';ordFile(o,G.units.filter(u=>o.targets.includes(u.id)));}catch(e){hookErr('radioSend','order',e);}
  return r;});
/* 동기화 시각이 된 예약 명령을 보낸다 */
regHook('rtTick',200,'order-sync',function(){if(!G||G.over||!G.ords||!G.ords.length)return;const t=G.time||0;
  for(const o of G.ords)if(o.status==='planned'&&o.syncAt!=null&&t>=o.syncAt){o.syncAt=null;const us=G.units.filter(u=>o.targets.includes(u.id));o.status='done';if(us.length)radioSend(o.nat,us,o.cmd.k,o.cmd.a);}});
