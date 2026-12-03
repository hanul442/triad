/* ===================== HOOKS: 명시적 실행 우선순위 레지스트리 =====================
   기존 54중 rtTick / 23중 aiThink 몽키패치를 점진적으로 해체하기 위한 경량 훅 파이프라인.
   신규 모듈은 전역 함수를 덮어쓰지 말고 regHook(name, order, id, fn)으로 등록한다. */
const HOOKS = {
  rtTick: [],
  aiThink: [],
  rtShoot: [],
  newGame: [],
  canHit: [],
  harm: [],
  kill: [],
};

function regHook(name, order, id, fn) {
  const list = HOOKS[name] || (HOOKS[name] = []);
  const i = list.findIndex(h => h.id === id);
  if (i >= 0) list[i] = { order, id, fn };
  else list.push({ order, id, fn });
  list.sort((a, b) => a.order - b.order);
}

function runHooks(name, ...args) {
  const list = HOOKS[name];
  if (!list || !list.length) return;
  for (let i = 0; i < list.length; i++) {
    list[i].fn(...args);
  }
}
