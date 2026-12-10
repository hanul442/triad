/* ===================== 녹음 목소리 무전(07z-vox4): 미리 만든 목소리 조각을 이어 붙여 무전기로 듣는다 =====================
   "무전 현실적으로 녹음" (2026-11-30). 07z-vox·vox2·vox3 위에 얹는다.
   - 브라우저 음성(speechSynthesis)은 소리를 Web Audio로 끌어올 수 없어서 목소리 자체에 무전기 필터를 걸 수 없었다.
     그래서 무전 말을 조각(문구·낱말·숫자)으로 미리 녹음해 두고(vox/ 폴더), 게임이 조각을 이어 붙여 무전기 소리 길로 튼다:
     좁은 대역(300~3000Hz)·찌그러짐·압축·누를 때/뗄 때 "치익". 겁먹은 분대는 '급한 말투' 조각을 쓰고 더 거칠게 찌그러진다.
   - 조각 찾기: 문장을 쉼표·마침표로 끊어 문구 하나가 통째로 있으면 그 조각, 없으면 낱말을 길게 맞는 것부터 이어 붙인다.
     하나라도 없는 말이 있으면 그 교신만 예전처럼 브라우저 음성으로 읽는다(자막은 늘 같다).
   - 숫자는 군대식 한국어로 바꿔 읽는다(120미터 → 백이십 미터, 부상 2명 → 부상 두 명, 백호 6 → 백호 육). 브라우저 음성도 같은 말로 읽는다.
   - 목소리: 본부 한 사람, 분대들은 몇 사람 중 하나(호출부호마다 고정). 조각은 처음 쓸 때 받아 두고(서비스 워커가 저장) 그 뒤로는 오프라인에서도 된다.
   - 조각 파일 만들기·바꾸기: tools/vox-lines.mjs(말 목록) → tools/vox-make.py(목소리 생성) → vox/index.json. 직접 녹음한 파일로 같은 이름을 덮어써도 된다(vox/README.md).
   - 소리 창 '무전 말': 녹음 목소리(기본) / 기기 목소리 / 잡음 / 끔. */
const VOX4={url:'vox/',idx:null,st:0,buf:new Map(),lru:[],max:260,wait:700,gap:{w:.035,',':.11,'.':.22,'!':.16,'?':.22,'…':.42,'—':0},on:.35};
/* ---------- 숫자를 군대식 한국어로 ---------- */
const VX_D=['','일','이','삼','사','오','육','칠','팔','구'];
function vxSino(n){n=Math.floor(n);if(!(n>0))return '영';if(n>=10000)return String(n).split('').map(d=>VOX_SAY_KO[+d]).join(' ');let s='';
  for(const [v,w] of [[1000,'천'],[100,'백'],[10,'십'],[1,'']]){const q=Math.floor(n/v)%10;if(!q)continue;s+=(q===1&&v>1?'':VX_D[q])+w;}return s;}
const VX_N=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두'];
const vxNat=n=>n>=1&&n<=12?VX_N[n]:vxSino(n);
function voxRead(s){return String(s)
  .replace(/(\d+)\s*(명|대|개)/g,(m,a,b)=>`${vxNat(+a)} ${b}`)
  .replace(/(\d+)\s*미터/g,(m,a)=>`${vxSino(+a)} 미터`)
  .replace(/(\d+)\s*%/g,(m,a)=>`${vxSino(+a)} 퍼센트`)
  .replace(/(\d+)\s*초/g,(m,a)=>`${vxSino(+a)} 초`)
  .replace(/(\d+)\s*번/g,(m,a)=>`${vxSino(+a)} 번`)
  .replace(/(\d+)\s*시/g,(m,a)=>`${vxNat(+a)} 시`)
  .replace(/(\d+)\s*(호차|호기|호|조|반|분대|구역)/g,(m,a,b)=>`${vxSino(+a)} ${b}`)
  .replace(/\d/g,d=>' '+VOX_SAY_KO[+d]+' ').replace(/[ \t]+/g,' ').replace(/ ([,.!?])/g,'$1').trim();}
/* 브라우저 음성도 같은 말로 읽는다 */
{const _say=typeof voxSayKo==='function'?voxSayKo:(s=>s);voxSayKo=function(s){return voxRead(_say(s));};}
/* 말할 문장 → 문구 [{k:열쇠, p:끝 문장부호}] */
function vox4Phr(s){const out=[];const t=String(s).replace(/[·"“”'‘’()]/g,' ').replace(/\s+/g,' ');
  const re=/([^,.!?…—]+)([,.!?…—]*)/g;let m;while((m=re.exec(t))){const k=m[1].trim();const p=(m[2]||'').trim();
    if(!k){if(p&&out.length)out[out.length-1].p+=p;continue;}out.push({k,p:p.includes('—')?'—':p.includes('…')?'…':p.includes('?')?'?':p.includes('!')?'!':p.includes('.')?'.':p.includes(',')?',':''});}
  return out;}
/* 조각 고르기: 문구 통째 → 낱말 길게 맞는 것부터. has(열쇠)가 조각이 있는지 알려 준다. 없으면 null */
function vox4Plan(s,has){const P=vox4Phr(s);const seq=[];
  for(const ph of P){if(has(ph.k)){seq.push({k:ph.k,g:ph.p});continue;}
    const w=ph.k.split(' ');let i=0;while(i<w.length){let j=Math.min(w.length,i+6),hit=null;for(;j>i;j--){const k=w.slice(i,j).join(' ');if(has(k)){hit=k;break;}}
      if(!hit)return null;i=j;seq.push({k:hit,g:i<w.length?'w':ph.p});}}
  return seq.length?seq:null;}
/* ---------- 조각 목록·파일 받기 ---------- */
function vox4Load(){if(VOX4.st||typeof fetch!=='function'||typeof window==='undefined')return;VOX4.st=1;
  fetch(VOX4.url+'index.json').then(r=>r.ok?r.json():Promise.reject(r.status)).then(j=>{const S={};
    for(const [v,ss] of Object.entries(j.voices||{})){S[v]={};for(const [s,ids] of Object.entries(ss)){const m=new Map();for(const i of ids)m.set(j.keys[i],i);S[v][s]=m;}}
    VOX4.idx={keys:j.keys,S};VOX4.st=2;}).catch(()=>{VOX4.st=-1;});}
const vox4Ready=()=>VOX4.st===2&&!!(typeof SFX!=='undefined'&&SFX.ctx&&SFX.bus&&SFX.bus.radio);
/* 누가 말하나: 본부·포대는 h, 분대들은 호출부호마다 a·b·c 중 하나 */
function vox4Who(it){const hq=it.k&&typeof VOX3_HQ!=='undefined'&&VOX3_HQ.has(it.k)||it.who===voxHqKo(it.nat)||(typeof VOX_FDC_KO!=='undefined'&&VOX_FDC_KO.includes(it.who));
  if(hq)return 'h';let h=0;for(const ch of String(it.who||''))h=(h*31+ch.charCodeAt(0))%9973;return 'abc'[h%3];}
const vox4Sty=it=>(it.pan||0)>=VOX4.on?'x':'c';
/* 이 교신을 조각으로: [{v,s,id,g}] 또는 null */
function vox4Seq(it){const I=VOX4.idx;if(!I)return null;const v=vox4Who(it),s=vox4Sty(it);const S=I.S[v];if(!S)return null;
  const A=S[s]||S.c,B=S.c;const has=k=>A.has(k)||(B&&B.has(k));const txt=voxSayKo(it.txt||it.ko||'');const P=vox4Plan(txt,has);if(!P)return null;
  return P.map(p=>A.has(p.k)?{v,s:S[s]?s:'c',id:A.get(p.k),g:p.g}:{v,s:'c',id:B.get(p.k),g:p.g});}
function vox4Buf(v,s,id){const key=v+'/'+s+'/'+id;const c=VOX4.buf.get(key);if(c){VOX4.lru.splice(VOX4.lru.indexOf(key),1);VOX4.lru.push(key);return c;}
  const a=SFX.ctx;const p=fetch(`${VOX4.url}${key}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status))
    .then(ab=>new Promise((ok,no)=>{const q=a.decodeAudioData(ab,ok,no);if(q&&q.then)q.then(ok,no);})).then(b=>{p.b=b;return b;}).catch(e=>{VOX4.buf.delete(key);throw e;});
  VOX4.buf.set(key,p);VOX4.lru.push(key);while(VOX4.lru.length>VOX4.max)VOX4.buf.delete(VOX4.lru.shift());return p;}
/* 줄에 들어오자마자 조각을 받아 둔다 */
function vox4Prep(it){if(!it||it._v4!==undefined||VOX.mode!=='voice'||!vox4Ready())return;try{const q=vox4Seq(it);it._v4=q;if(!q)return;
    it._v4p=Promise.all(q.map(x=>vox4Buf(x.v,x.s,x.id))).then(bs=>{it._v4b=bs;},()=>{it._v4=null;});it._v4p.catch(()=>{});}catch(e){it._v4=null;}}
{const _ev=voxEv;voxEv=function(k,o){const it=_ev(k,o);try{vox4Prep(it);}catch(e){}return it;};}
/* ---------- 무전기로 틀기 ---------- */
// 좁은 대역(300~3000Hz) + 가운데 대역 강조 + 찌그러짐(겁먹을수록 세게) + 압축
function vox4Chain(a,it){const pan=it.pan||0;const g=a.createGain();g.gain.value=1;
  const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=330;hp.Q.value=.8;
  const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=it.jam?2500:3000;lp.Q.value=.9;
  const pk=a.createBiquadFilter();pk.type='peaking';pk.frequency.value=1700;pk.Q.value=1.1;pk.gain.value=5;
  const sh=a.createWaveShaper();const n=1024,cv=new Float32Array(n),dr=2.2+pan*5+(it.jam?3:0);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;cv[i]=Math.tanh(x*dr)/Math.tanh(dr);}sh.curve=cv;sh.oversample='2x';
  const cp=a.createDynamicsCompressor();cp.threshold.value=-26;cp.ratio.value=8;cp.attack.value=.003;cp.release.value=.12;
  const og=a.createGain();og.gain.value=.9;
  g.connect(hp);hp.connect(pk);pk.connect(sh);sh.connect(lp);lp.connect(cp);cp.connect(og);og.connect(SFX.bus.radio);
  return {inp:g,all:[g,hp,lp,pk,sh,cp,og]};}
/* 받아 둔 조각을 이어서 튼다. 끝나는 시각(초)을 돌려준다 */
function vox4Play(it){const a=SFX.ctx;const bs=it._v4b,seq=it._v4;const C=vox4Chain(a,it);
  // 세력·사람마다 목소리 높이 조금씩, 겁먹으면 빠르게, 배속이 빠르면 빠르게
  let h=0;for(const ch of String(it.who||''))h=(h*31+ch.charCodeAt(0))%997;
  const rate=Math.min(1.35,(1+((h%7)-3)*.012+[0,.02,-.02,.01][(it.nat||0)%4])*(1+(it.pan||0)*.08)*(G&&G.spd>=4?1.12:1));
  let t=a.currentTime+.13;const t0=t;
  for(let i=0;i<seq.length;i++){const b=bs[i];if(!b)continue;const s=a.createBufferSource();s.buffer=b;s.playbackRate.value=rate;s.connect(C.inp);s.start(t);
    t+=b.duration/rate;const g=seq[i].g;if(g==='—')break;t+=(VOX4.gap[g]??VOX4.gap.w)*(it.pan>=VOX4.on?.7:1);}
  const end=t;setTimeout(()=>{for(const n of C.all)try{n.disconnect();}catch(e){}},(end-a.currentTime+1.5)*1000);
  return end-t0;}
/* 줄에서 하나 꺼낼 때: 녹음 조각이 다 있으면 녹음 목소리, 아니면 예전처럼(기기 목소리 또는 잡음) */
{const _pump=voxPump;voxPump=function(){if(VOX.busy||!VOX.q.length||!SFX.on||VOX.mode!=='voice'||!vox4Ready())return _pump();
  const test=VOX.q.some(x=>x.k==='test');if(!test&&(typeof G==='undefined'||!G||G.paused||G.boot))return;
  const now=Date.now();VOX.q=VOX.q.filter(x=>now-x.at<x.ttl&&(x.k==='test'||x.g===G&&voxHears(x.nat)));if(!VOX.q.length)return;
  VOX.q.sort((a,b)=>b.p-a.p||a.at-b.at);const it=VOX.q[0];vox4Prep(it);
  const fall=()=>{const p=it.p;it.p=1e9;it._v4=null;if(VOX.q[0]!==it){VOX.q=VOX.q.filter(x=>x!==it);VOX.q.unshift(it);}_pump();it.p=p;};
  if(!it._v4)return fall();
  if(!it._v4b){// 조각을 받는 중: 잠깐 기다리고, 너무 오래 걸리면 예전 목소리로
    if(!it._v4w)it._v4w=now;if(now-it._v4w<VOX4.wait)return;return fall();}
  VOX.q.shift();VOX.busy=true;voxSub(it);
  const done=()=>{if(!VOX.busy)return;clearTimeout(VOX.to);voxBed(false);voxSquelch(true,it.jam);setTimeout(()=>{VOX.busy=false;},260);};
  try{audio();voxSquelch(false,it.jam);voxBed(true,it.jam);const d=vox4Play(it);if((it.pan||0)>=VOX4.on&&typeof vox3Fire==='function')vox3Fire(it);
    VOX.to=setTimeout(done,(d+.2)*1000);}catch(e){done();}};}
/* ---------- 설정: '무전 말'에 기기 목소리 칸 ---------- */
// voice = 녹음 목소리(조각이 없으면 기기 목소리), tts = 기기 목소리만
voxSpeaks=()=>(VOX.mode==='voice'||VOX.mode==='tts')&&!!voxVoice(0);
{const _sync=voxSync;voxSync=function(){try{const s=typeof document!=='undefined'&&document.getElementById('snd-vox');
    if(s&&!s.querySelector('option[value="tts"]')){const o=s.querySelector('option[value="voice"]');if(o)o.textContent='녹음 목소리';const t=document.createElement('option');t.value='tts';t.textContent='기기 목소리';o?o.after(t):s.appendChild(t);}}catch(e){}
  _sync();try{const h=document.getElementById('snd-voxh');if(h&&VOX.mode==='voice'&&VOX4.st!==-1)h.hidden=true;}catch(e){}};}
if(typeof window!=='undefined'&&typeof document!=='undefined'){
  try{const o=JSON.parse(localStorage.getItem(VOX_K)||'null');if(o&&o.mode==='tts')VOX.mode='tts';}catch(e){}
  // 조각 목록은 첫 조작(소리가 켜지는 때)에 받는다
  const go=()=>{vox4Load();};document.addEventListener('pointerdown',go,{passive:true,once:true});document.addEventListener('keydown',go,{once:true});
  setTimeout(()=>{try{voxSync();}catch(e){}},0);}

/* file:// CORS 등으로 녹음 무전 로드 실패 시 Web Audio 합성 무전기 스퀠치(칙- + 로저 비프) 폴백 */
function vox4RadioBeep(urgent){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    const ac=VOX4._ac||(VOX4._ac=new AC());if(ac.state==='suspended')ac.resume().catch(()=>{});
    const now=ac.currentTime;
    // 짧은 대역통과 화이트노이즈(무전기 스퀠치)
    const buf=ac.createBuffer(1,Math.floor(ac.sampleRate*0.09),ac.sampleRate);
    const ch=buf.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*0.22*(1-i/ch.length);
    const src=ac.createBufferSource();src.buffer=buf;
    const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1650;bp.Q.value=2.4;
    const gn=ac.createGain();gn.gain.setValueAtTime(0.18,now);gn.gain.exponentialRampToValueAtTime(0.001,now+0.09);
    src.connect(bp).connect(gn).connect(ac.destination);src.start(now);
    // 짧은 전술 로저 비프
    const osc=ac.createOscillator(),og=ac.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(urgent?1240:960,now+0.05);
    og.gain.setValueAtTime(0.06,now+0.05);og.gain.exponentialRampToValueAtTime(0.001,now+0.13);
    osc.connect(og).connect(ac.destination);osc.start(now+0.05);osc.stop(now+0.14);
  }catch(e){}
}
if(typeof voxEv==='function'){const _ve=voxEv;voxEv=function(k,o){const r=_ve.apply(this,arguments);if(VOX4.st===-1&&typeof window!=='undefined')vox4RadioBeep(k==='baseLost'||k==='cas'||k==='contact');return r;};}
