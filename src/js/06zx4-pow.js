/* ===================== POW: 포로 심문으로 적 시설 위치 알아내기 (심화 계획 11번, 2026-12-28) =====================
   지금까지 포로(05m 남겨진 부상자, 05m3 환자집결지를 덮침)는 성적표의 숫자일 뿐이었다.
   실제로는 붙잡힌 병사를 심문해 적 지휘소·포병 진지·보급소 위치를 알아낸다(FM 2-22.3 심문, 포로 처리 '5S').
   - 포로를 잡으면 POW.wait초 뒤(후송·심문 시간) 포로 한 명마다 POW.p 확률로 입을 연다. 한 번에 최대 POW.max곳.
   - 입을 열면 포로 세력의 아직 모르는 시설(지휘소·포병 화력진지·탄약 보급소·헬기 전진기지·야전 지휘소) 중
     포로가 잡힌 곳에서 가까운 것부터 킬체인 표적 목록(06zf)에 '탐지'로 오른다. 위치는 반 칸쯤 틀린다(POW.err, 기억이 흐릿함).
     탐지만 된 표적이라 바로 쏘지는 못하고, 쉬고 있는 정찰드론이 보러 가 식별해야 친다(06zf가 알아서 한다).
   - 이미 알던 시설은 다시 올리지 않는다. 킬체인을 끄면(KC.off) 아무 일도 없다. */
const POW={wait:45,p:.6,max:2,err:.55};
function powQ(){if(!G._powq)Object.defineProperty(G,'_powq',{value:[],writable:true,configurable:true,enumerable:false});return G._powq;}
/* 포로를 잡았다: 잡은 세력 cap, 포로 세력 n, 명 수 k, 잡힌 곳(x,z) */
function powTaken(cap,n,k,x,z){if(!G||cap==null||n==null||cap===n||!(k>0))return;const t=G.time||0;
  powQ().push({cap,n,k,x,z,t:t+POW.wait});}
const POW_K={toc:1,fbat:1,asp:1,farp:1,cpost:1};
function powTalk(q){if(typeof KC!=='object'||KC.off||typeof kcOf!=='function'||typeof kcSee!=='function')return 0;
  if(!G.nats[q.cap]||!G.nats[q.cap].alive)return 0;const K=kcOf(q.cap);
  let talk=0;for(let i=0;i<q.k;i++)if(Math.random()<POW.p)talk++;talk=Math.min(talk,POW.max);if(!talk)return 0;
  const ox=q.x??N/2,oz=q.z??N/2;
  const F=(G.forts||[]).filter(f=>f.nat===q.n&&POW_K[f.k]&&f.prog>=1&&!K.list.has('f'+f.id)).sort((a,b)=>Math.hypot(a.x-ox,a.z-oz)-Math.hypot(b.x-ox,b.z-oz));
  let n=0;for(const f of F.slice(0,talk)){const a=Math.random()*6.283,r=Math.random()*POW.err;const x=Math.max(.5,Math.min(N-.5,f.x+Math.cos(a)*r)),z=Math.max(.5,Math.min(N-.5,f.z+Math.sin(a)*r));
    kcSee(q.cap,K,'f'+f.id,{k:'fort',id:f.id,ty:f.k,nat:f.nat,x,z,pow:1},2,'pow');n++;}
  if(n&&typeof kcTell==='function'&&kcTell(q.cap))L(`${natName(q.cap)} 포로 심문: 적 시설 ${n}곳 위치를 알아냄 — 드론으로 확인 필요`);
  (G._powN=G._powN||{})[q.cap]=((G._powN||{})[q.cap]||0)+n;return n;}
regHook('rtTick',1800,'pow',function(){if(!G||!G._powq||!G._powq.length)return;const t=G.time||0;
  const Q=G._powq;for(let i=Q.length-1;i>=0;i--){const q=Q[i];if(t<q.t)continue;Q.splice(i,1);try{powTalk(q);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}}});
if(typeof KC_SRC==='object')KC_SRC.pow='포로 심문';
