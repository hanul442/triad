/* ===================== 화면 훅(FXH)은 게임 규칙을 멈추지 못한다 =====================
   2026-12-15 한서 "전투기 폭격에 심각한 문제", "이게 맞냐… 계속 이래 한 30초동안?"
   원인: 07zw3-fall falScarFx의 주석이 줄바꿈 없이 `const lat=…`를 삼켜, 벽에 구멍이 날 때마다(브라우저에서만) ReferenceError.
   이 오류가 damageBldg → bombHit/shellBoom을 타고 올라가 airTick·shellTick이 '터진 폭탄·포탄 지우기'(G.bombs=keep)까지 못 가고 멈췄다.
   → 같은 폭탄·포탄이 매 틱 다시 터졌다: 폭발 연출이 수십 초 이어지고, 피해가 매 틱 쌓여 둘레 건물이 연달아 무너졌다.
   노드 시험에는 화면(V3)이 없어 FXH가 빈 함수라 한 번도 잡히지 않았다.
   이제 FXH의 모든 연출 함수는 오류를 삼키고(처음 몇 번만 콘솔에 남김) 규칙 쪽은 계속 돈다.
   맨 끝(98z 훅 얹기 앞)에서 감싸므로 앞 파일들이 FXH에 넣은 함수가 모두 들어간다. 뒤에 넣는 함수도 setter로 감싼다. */
const FXSAFE={n:0,max:5};
function fxSafe(k,f){if(typeof f!=='function'||f.__fxSafe)return f;const g=function(){try{return f.apply(this,arguments);}catch(e){if(FXSAFE.n++<FXSAFE.max&&typeof console!=='undefined')console.warn('FXH.'+k+' 연출 오류(무시하고 계속):',e);}};g.__fxSafe=1;g.__raw=f;return g;}
for(const k of Object.keys(FXH)){let cur=fxSafe(k,FXH[k]);Object.defineProperty(FXH,k,{configurable:true,enumerable:true,get(){return cur;},set(v){cur=fxSafe(k,v);}});}
