/* ===================== 훅 레지스트리 (마일스톤 1-2) =====================
   지금까지 모듈들은 엔진 함수를 `const _t=rtTick;rtTick=function(dt){_t(dt);...}` 식으로 겹겹이 감쌌다(rtTick만 50겹 넘게).
   감싼 순서 = 파일 이름 순서라서, 어떤 일이 언제 도는지 파일 목록을 봐야만 알 수 있었다.
   이제 새 코드는 감싸지 말고 여기에 등록한다. 등록한 훅은 이름(id)과 순서(order)를 가진 '층'이 되고,
   98z-hooks.js가 맨 마지막에 그 함수(지금까지 감싼 것 전체)를 본체로 삼아 층을 한 번에 얹는다.

   regHook(name, order, id, fn)          본체가 끝난 뒤 fn(...인자)  — 예전 `_t(dt); 내 일` 꼴
   regHook(name, order, id, fn, 'pre')   본체 전에 fn(...인자)        — 예전 `내 일; return _t(dt)` 꼴
   regWrap(name, order, id, fn)          fn(next, ...인자): next(...인자)로 안쪽을 부른다(앞뒤 모두 할 때, finally 정리 등)
   runHooks(name, ...인자)               본체 없는 '사건' 훅을 순서대로 부른다
   hookList(name)                        등록된 층 [{order,id,kind}] (안쪽부터)

   순서: order가 작을수록 안쪽(본체에 가깝다). 뒤 훅(post)은 order 작은 것부터, 앞 훅(pre)은 order 큰 것부터 돈다.
   예전 감싸기와 똑같이 맞추려면 파일 번호를 order로 쓴다(09i-strag → 909). 같은 id로 다시 등록하면 바꿔 끼운다.
   훅 하나가 예외를 던지면 G.errs에 적고 나머지는 계속 돈다(감싸기 때는 바깥 층이 통째로 건너뛰어졌다).
   주의: 시뮬레이션 결과가 바뀌면 안 되는 이관은 node tools/simhash.mjs 로 전후 해시가 같은지 확인할 것. */
const HOOKS={};let _hookSeq=0;
function hookErr(name,id,e){try{if(typeof G!=='undefined'&&G)(G.errs=G.errs||[]).push(`hook ${name}/${id}: `+String(e&&e.stack||e));}catch(_){}}
function _hookSlot(name){return HOOKS[name]||(HOOKS[name]={list:[],base:null,chain:null,on:false});}
function _hookAdd(name,order,id,kind,fn){if(typeof fn!=='function')throw new Error('regHook: fn 없음 '+name+'/'+id);
  const S=_hookSlot(name);const old=S.list.find(h=>h.id===id);
  if(old){old.order=order;old.kind=kind;old.fn=fn;}else S.list.push({order,id,kind,fn,seq:_hookSeq++});
  S.list.sort((a,b)=>a.order-b.order||a.seq-b.seq);S.chain=null;return id;}
function regHook(name,order,id,fn,when){return _hookAdd(name,order,id,when==='pre'?'pre':'post',fn);}
function regWrap(name,order,id,fn){return _hookAdd(name,order,id,'wrap',fn);}
function unregHook(name,id){const S=HOOKS[name];if(!S)return false;const i=S.list.findIndex(h=>h.id===id);if(i<0)return false;S.list.splice(i,1);S.chain=null;return true;}
function hookList(name){const S=HOOKS[name];return S?S.list.map(h=>({order:h.order,id:h.id,kind:h.kind})):[];}
/* 층을 안쪽부터 쌓아 함수 하나로 만든다. 층마다 예전 감싸기 한 겹과 같은 일을 한다. */
function _hookBuild(name){const S=HOOKS[name];let f=S.base||function(){};
  for(const h of S.list){const inner=f,fn=h.fn,id=h.id;
    if(h.kind==='post')f=function(){const r=inner.apply(this,arguments);try{fn.apply(this,arguments);}catch(e){hookErr(name,id,e);}return r;};
    else if(h.kind==='pre')f=function(){try{fn.apply(this,arguments);}catch(e){hookErr(name,id,e);}return inner.apply(this,arguments);};
    else f=function(){const self=this;return fn.call(self,function(){return inner.apply(self,arguments);},...arguments);};}
  return S.chain=f;}
/* 엔진 함수에 층을 얹는다(98z-hooks.js가 부른다). 그 뒤의 등록·해제도 바로 반영된다. */
function hookOn(name){const S=_hookSlot(name);if(S.on)return;const g=typeof globalThis!=='undefined'?globalThis:window;
  if(typeof g[name]!=='function')throw new Error('hookOn: 함수 없음 '+name);
  S.base=g[name];S.on=true;S.chain=null;
  const disp=function(){return (S.chain||_hookBuild(name)).apply(this,arguments);};disp._hookBase=S.base;g[name]=disp;}
function runHooks(name,...a){const S=HOOKS[name];if(!S)return;for(const h of S.list.slice())try{h.fn(...a);}catch(e){hookErr(name,h.id,e);}}

/* AI·틱 파이프라인 단계별 조회 유틸리티 */
function aiPipeline(){const list=hookList('aiThink');const stages={plan:[],order:[],micro:[],support:[],guard:[],other:[]};
  for(const h of list){const p=String(h.id||'').split(':')[0];(stages[p]||stages.other).push(h);}
  return {count:list.length,stages,list};}
function tickPipeline(){const list=hookList('rtTick');return {count:list.length,list};}
