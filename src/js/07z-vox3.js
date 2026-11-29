/* ===================== 겁먹은 무전(07z-vox3): 총알 속 무전은 다르게 들린다 =====================
   "막 당황해서 무전하거나 이런 현실감" (2026-11-12). 07z-vox·07z-vox2 위에 얹는다.
   - 말하는 분대의 긴장(06c5 u.stz)·제압·공황·사상자로 '겁먹음' 정도(it.pan 0~1)를 잰다. 본부·포대 말은 늘 침착하다.
   - 겁먹을수록:
     · 호출부호를 두 번 부르고("Tiger Six, Tiger Six, Rifle One-One!"), 마침표가 느낌표가 되고, "Over!"로 끝난다.
     · "Taking fire!", "사격받고 있다!" 같은 외침이 끼어든다. 아주 심하면 첫말을 더듬고("W-we…") 같은 말을 되풀이한다("Contact! Contact!").
     · 빠르고 높게 말한다(속도 최대 +30%, 높이 +.15).
     · 뒤에서 총소리가 무전기로 같이 들린다(무전기 소리 길로 작게).
   - 끊긴 무전: 크게 겁먹은 분대의 무전은 가끔(35%) 말 중간에 끊긴다("—" 지직). 몇 초 뒤 본부가 "다시 보내라" 하거나 "침착해라" 하고 되묻는다.
   - 자막(영어·한국어)에도 같은 말투가 그대로 나온다. 무작위는 화면 쪽 난수만 쓰고 전투 결과에는 손대지 않는다. */
const VOX3={on:.35,hi:.7,brk:.8,brkP:.35,rate:.3,pitch:.15,fire:{gap:[.18,.7],vol:.3}};
const VOX3_HQ=new Set([...(typeof VOX_HQ_SAYS!=='undefined'?VOX_HQ_SAYS:[]),'fdc','shot','splash','medack','eom','sayagain']);
const vox3R=a=>a[Math.floor(Math.random()*a.length)];
/* 겁먹음 0~1 */
function vox3Pan(u){if(!u||!G||!G.units||!G.units.includes(u))return 0;const t=G.time||0;let p=(u.stz||0)/100*.75+Math.min(1,(u.supp||0)/3)*.3;
  if(u.brk)p+=.45;if(t-(u._hitT??-99)<2)p+=.12;if(u._frz>t)p+=.2;return Math.max(0,Math.min(1,p));}
/* 말투 바꾸기(영어·한국어 공통 틀): 호출부호 두 번, 외침 끼우기, 마침표 → 느낌표, 아주 심하면 더듬기·되풀이·지원 요청 */
const VOX3_PLEA=new Set(['contact','pin','fall','spot']);
function vox3Tx(s,pan,k,L){const parts=s.trim().split(/(?<=[.!?])\s+/);if(parts.length<2&&!L.cs.test(s))return s;
  let hi=-1;for(let i=0;i<Math.min(2,parts.length);i++){const m=parts[i].match(/^([^,]+),\s*([^,]+)[.!?]$/);if(m&&!L.skip.test(m[1])){hi=i;parts[i]=L.head(m[1],m[2]);break;}}
  let P=parts.map((x,i)=>i===hi?x:x.replace(/\.$/,'!'));
  const at=hi>=0?hi+1:1;const fired=L.fire.test(s);if(!fired)P.splice(at,0,vox3R(L.yell));
  if(pan>=VOX3.hi){const si=fired?at:at+1;if(P[si]&&!L.over.test(P[si]))P[si]=L.stut(P[si]);
    P=P.map((x,i)=>i===at&&!fired?x:x.replace(L.dbl,q=>`${q}! ${q}`));
    if(VOX3_PLEA.has(k)&&!P.some(x=>L.has.test(x)))P.splice(Math.max(at+1,P.length-(L.over.test(P[P.length-1])?1:0)),0,vox3R(L.plea));}
  return P.join(' ');}
const VOX3_EN={cs:/,/,fire:/taking fire|under fire|rounds incoming/i,skip:/^(Break|Medic)/i,head:(a,b)=>`${a}, ${a}, ${b}!`,yell:['Taking fire!','We are taking fire!','Under heavy fire!','Rounds incoming!'],
  over:/^Over/i,stut:x=>{const w=x.split(' ');if(w[0]&&w[0].length>2&&/^[A-Za-z]/.test(w[0]))w[0]=`${w[0][0]}-${w[0]}`;return w.join(' ');},
  dbl:/\b(Troops in contact|Contact|Man down)\b/i,has:/support|help/i,plea:['Need support now!','Need help up here!','Get us some fire support!']};
const VOX3_KO={cs:/,/,fire:/사격받|쏟아진다/,skip:/^(긴급|위생병)/,head:(a,b)=>`${a}, ${a}! ${b}!`,yell:['사격받고 있다!','집중 사격받는다!','총알이 쏟아진다!'],
  over:/^이상/,stut:x=>x.length>2?x.slice(0,1)+'… '+x:x,dbl:/(교전 발생|접적|부상자)/,has:/지원|도와/,plea:['지원 바란다! 지금!','화력 지원 급히!','도와 달라!']};
const vox3En=(s,pan,k)=>vox3Tx(s,pan,k,VOX3_EN);
const vox3Ko=(s,pan,k)=>vox3Tx(s,pan,k,VOX3_KO);
/* 끊긴 무전: 앞 55~70%만 */
function vox3Cut(s){const w=s.split(' ');const n=Math.max(3,Math.round(w.length*(.55+Math.random()*.15)));return w.slice(0,n).join(' ').replace(/[,.!?]$/,'')+'— ';}
function vox3SayAgain(it,u){if(!G)return;const n=it.nat;const cs=voxCs(u),hq=voxHq(n),csK=voxCsKo(u),hqK=voxHqKo(n);
  const P=vox3R([[`${cs}, ${hq}. Say again, over.`,`${csK}, 여기는 ${hqK}. 다시 보내라, 이상.`],
    [`${cs}, ${hq}. You are broken and unreadable. Say again your last, over.`,`${csK}, 여기는 ${hqK}. 잘 안 들린다. 마지막 교신 다시 보내라, 이상.`],
    [`${cs}, ${hq}. Calm down. Say again your last, over.`,`${csK}, 여기는 ${hqK}. 침착해라. 다시 보내라, 이상.`]]);
  VOX.q.push({nat:n,who:hq,whoKo:hqK,txt:P[0],ko:P[1],g:G,k:'sayagain',p:3,at:Date.now()+1200,ttl:9000,id:null});}
{const _ev=voxEv;voxEv=function(k,o){const it=_ev(k,o);try{if(!it||VOX3_HQ.has(k)||!o||!o.u)return it;const u=o.u;
    const pan=vox3Pan(u);it.pan=pan;if(pan<VOX3.on)return it;
    it.txt=vox3En(it.txt,pan,k);it.ko=vox3Ko(it.ko||'',pan,k);it.p=Math.max(it.p,3);
    if(pan>=VOX3.brk&&Math.random()<VOX3.brkP){it.txt=vox3Cut(it.txt);it.ko=vox3Cut(it.ko);it.jam=1;it.brk=1;vox3SayAgain(it,u);}
    if(typeof tacN==='function')tacN('vox_pan'+(it.brk?'Brk':''));}catch(e){}return it;};}
/* 말할 때: 빠르고 높게 + 뒤에 총소리 */
{const _sub=voxSub;voxSub=function(it){VOX.cur=it;return _sub(it);};}
function vox3Fire(it){const a=SFX&&SFX.ctx;if(!a||!SFX.on||!SFX.bus||!SFX.bus.radio||typeof sndRound!=='function'||typeof WPN==='undefined')return;
  const mix=a.createGain();mix.gain.value=VOX3.fire.vol*(.5+it.pan*.5);const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1800;bp.Q.value=.7;mix.connect(bp);bp.connect(SFX.bus.radio);
  const V={a,mix};const end=Date.now()+Math.min(9000,1200+(it.txt||'').length*95);
  const step=()=>{if(!VOX.busy||VOX.cur!==it||Date.now()>end){setTimeout(()=>{try{mix.disconnect();bp.disconnect();}catch(e){}},1500);return;}
    const W=Math.random()<.35?WPN.mg||WPN.rifle:WPN.rifle;const n=Math.random()<.4?3:1;for(let i=0;i<n;i++)try{sndRound(V,a.currentTime+.02+i*(W.gap||.1),W);}catch(e){}
    const [g0,g1]=VOX3.fire.gap;setTimeout(step,(g0+Math.random()*(g1-g0))*1000);};
  setTimeout(step,150);}
if(typeof speechSynthesis!=='undefined'&&speechSynthesis&&typeof speechSynthesis.speak==='function'){const _sp=speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak=function(s){try{const it=VOX.cur;if(it&&it.pan>=VOX3.on&&s&&typeof s.rate==='number'){
      s.rate=Math.min(1.9,s.rate*(1+VOX3.rate*it.pan));s.pitch=Math.min(1.6,s.pitch+VOX3.pitch*it.pan);s.volume=Math.min(1,s.volume*1.15);vox3Fire(it);}}catch(e){}
    return _sp(s);};}
/* 자막: 겁먹은 교신은 붉은 줄로, 끊긴 교신은 흐리게 떨리게 */
{const _sd=voxSubDraw;voxSubDraw=function(){_sd();try{const el=document.getElementById('rvox');if(!el)return;const P=el.querySelectorAll('p');
    VOX.lines.forEach((l,i)=>{const p=P[i];if(!p)return;p.classList.toggle('pan',(l.it.pan||0)>=VOX3.on);p.classList.toggle('brk',!!l.it.brk);});
    if(!document.getElementById('vox3-css')){const st=document.createElement('style');st.id='vox3-css';
      st.textContent='.rvox p.pan{border-left-color:#e2463a!important;box-shadow:inset 3px 0 0 #e2463a}.rvox p.brk{opacity:.85;animation:vox3j .18s steps(2) 3}@keyframes vox3j{50%{transform:translateX(2px)}}@media (prefers-reduced-motion:reduce){.rvox p.brk{animation:none}}';
      document.head.appendChild(st);}}catch(e){}};}
