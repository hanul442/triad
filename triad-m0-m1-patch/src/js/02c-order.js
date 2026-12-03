/* ===================== ORDER: 기본 명령 구조 & ROE/SOP 파이프라인 =====================
   플레이어·사전준비 예약·AI 제대·무전 지연/기만이 모두 통과하는 단일 명령 스키마.
   유닛 조종수에서 제대 의도(Intent)·교전수칙(ROE)·표준작전절차(SOP) 설정자로 전환한다. */
const ROE = { hold: 'hold', return: 'return', free: 'free' };
const ORDER_SOP_DEF = {
  onContact: 'cover_report', // 'cover_report' | 'smoke_break' | 'push'
  cqbStance: 'deliberate',   // 'deliberate' | 'dynamic'
  autoResupplyAt: 0.3,
};

let ORDER_ID = 1;

function createOrder(spec) {
  spec = spec || {};
  return {
    id: spec.id || ORDER_ID++,
    nat: spec.nat ?? 0,
    echelon: spec.echelon || 'squad',     // 'battalion' | 'company' | 'platoon' | 'squad'
    targets: Array.isArray(spec.targets) ? spec.targets.slice() : [],
    kind: spec.kind || 'move',            // 'move' | 'attack' | 'defend' | 'fire' | 'supply' | 'evac'
    mode: spec.mode || 'tactical',        // 'march' | 'tactical' | 'deliberate' | 'dynamic'
    pos: spec.pos ? spec.pos.slice() : null,
    ref: spec.ref ?? null,                // TRP / LRP / CCP / OBJ id
    syncAt: spec.syncAt ?? null,          // null이면 즉시, 숫자면 작전 경과(초) 도달 시 실행
    via: spec.via || 'direct',            // 'direct' | 'radio' | 'runner' | 'spoof'
    roe: spec.roe || ROE.free,
    sop: Object.assign({}, ORDER_SOP_DEF, spec.sop || {}),
    status: spec.status || 'queued',      // 'planned' | 'transmitting' | 'active' | 'done'
  };
}

function orderUnits(o) {
  if (!G || !G.units) return [];
  const ids = new Set(o.targets);
  return G.units.filter(u => u.nat === o.nat && (ids.has(u.id) || (u.pq != null && ids.has(u.pq))));
}

function execOrder(o) {
  if (!G || !o) return false;
  o.status = 'active';
  const us = orderUnits(o);
  for (const u of us) {
    u.roe = o.roe;
    u.sop = Object.assign({}, ORDER_SOP_DEF, o.sop);
    u.ordMode = o.mode;
    u._ordId = o.id;
  }
  if ((o.kind === 'move' || o.kind === 'supply' || o.kind === 'evac') && o.pos && us.length) {
    if (typeof orderGroupMove === 'function') orderGroupMove(us, o.pos[0], o.pos[1]);
    else if (typeof orderMove === 'function') {
      const r = Math.floor(o.pos[1]), c = Math.floor(o.pos[0]);
      for (const u of us) orderMove(u, r, c);
    }
  } else if (o.kind === 'attack' && o.pos && us.length) {
    if (typeof orderGroupMove === 'function') orderGroupMove(us, o.pos[0], o.pos[1]);
    for (const u of us) u.hold = false;
  } else if (o.kind === 'defend') {
    for (const u of us) { u.hold = true; if (typeof orderStop === 'function') orderStop(u); }
  }
  return true;
}

function issueOrder(spec) {
  const o = spec && spec.id && spec.status ? spec : createOrder(spec);
  if (!G) return o;
  G.orders = G.orders || [];
  G.orders.push(o);
  const now = G.time || 0;
  if (o.syncAt != null && o.syncAt > now) {
    o.status = 'planned';
    return o;
  }
  execOrder(o);
  return o;
}

function orderTick() {
  if (!G || !G.orders || !G.orders.length) return;
  const now = G.time || 0;
  for (const o of G.orders) {
    if (o.status === 'planned' && o.syncAt != null && now >= o.syncAt) {
      execOrder(o);
    }
  }
}

if (typeof regHook === 'function') {
  regHook('rtTick', 15, 'order-sync', () => orderTick());
}
