/* ===================== STALL: 막힌 공격은 멈추고 준비 사격 뒤 다시 =====================
   06i6-plan2의 '손실 돈좌'(다른 목표로 옮기기)는 자유 전투에만 쓴다. 캠페인·시나리오는 목표가 정해져 있어 버릴 수 없기 때문이다.
   그래서 점검(2026-11-30)에서 방송국 캠페인은 한 판에 536초 동안 4부대 넘게 잃으며 같은 길목에 부대를 한 줄로 밀어 넣었다.
   실제 교범(FM 3-90 2023 공격)의 공격 돈좌 대응: 일단 멈춰 엄폐하고(축차 투입 금지), 막고 있는 적에 화력(포병·연막)을 먼저 퍼붓고, 다시 간다.
   - 임무 전투(캠페인·시나리오)의 AI 세력이 90초 안에 4부대 넘게 잃고 그동안 거점을 하나도 더 얻지 못하면 '돈좌'로 본다.
   - 공격 소대는 25초 동안 새로 나아가지 않는다(제자리에서 엄폐하고 응사만). 목표는 그대로다.
   - 그 사이 아는 적이 가장 많이 모인 곳(공격 소대 12칸 안)에 포병 사격, 안 되면 연막을 부른다.
   - 한 번 멈추면 100초 동안은 다시 멈추지 않는다. */
const STALL={win:90,loss:4,hold:25,cd:100,near:12,every:3};
function stallOn(){return !!(G.camp||G.scn);}
function stallOwned(n){let k=0;for(const o of G.objs||[]){const X=G.map[o.r]&&G.map[o.r][o.c];if(X&&X.owner===n)k++;}return k;}
function stallTick(n){const N2=G.nats[n];const t=G.time||0;if((N2._slT||0)>t)return;N2._slT=t+STALL.every;
  const H=N2._slH||(N2._slH=[]);H.push([t,N2.losses||0,stallOwned(n)]);while(H.length&&t-H[0][0]>STALL.win)H.shift();
  if((N2._slCd||0)>t||H.length<2)return;const a=H[0],b=H[H.length-1];
  if(b[1]-a[1]<STALL.loss||b[2]>a[2]||Math.max(...H.map(h=>h[2]))>a[2])return;
  const P=tacPl().filter(p=>p.nat===n&&p.mode==='attack'&&!p.human);if(!P.length)return;
  N2._slCd=t+STALL.cd;for(const p of P)p._stallT=t+STALL.hold;
  // 준비 사격: 공격 소대 둘레의 아는 적이 가장 많이 모인 곳
  const K=[];for(const e of G.units){if(e.nat===n||UT[e.type].fly)continue;if(typeof hostile==='function'&&!hostile(e.nat,n))continue;if(G.fog&&!seen(e,n))continue;K.push([e.x,e.z]);}
  if(typeof memOf==='function'){const M=memOf(n);for(const id in M){const p=M[id];if(t-p.t<=20)K.push([p.x,p.z]);}}
  const C=P.map(p=>tacCtr(p)).filter(Boolean);let best=null,bs=0;
  for(const k of K){if(!C.some(c=>Math.hypot(c[0]-k[0],c[1]-k[1])<STALL.near))continue;const s=K.filter(q=>Math.hypot(q[0]-k[0],q[1]-k[1])<2).length;if(s>bs){bs=s;best=k;}}
  let fired=null;if(best){const r=Math.floor(best[1]),c=Math.floor(best[0]);for(const kind of ['arty','smoke'])if(support(n,kind,r,c)){fired=kind;N2.supN=N2.supN||{};N2.supN['stall_'+kind]=(N2.supN['stall_'+kind]||0)+1;break;}}
  if(typeof planLog==='function')planLog(n,`공격 돈좌: 멈춰 엄폐${fired?(fired==='arty'?', 포병 준비 사격':', 연막'):''} 뒤 다시 공격`);
  if(typeof tacN==='function')tacN('stall');}
{const _tp=tacPlatoon;tacPlatoon=function(p,K,objs){if(p._stallT&&(G.time||0)<p._stallT)return;return _tp(p,K,objs);};}
{const _ai=aiThink;aiThink=function(n){const r=_ai.apply(this,arguments);try{if(G&&!G.over&&stallOn()&&aiRun(n))stallTick(n);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return r;};}
