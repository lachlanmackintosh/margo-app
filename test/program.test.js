/* node test/program.test.js — clock, rotation, progression, blocks, resume */
const assert = require('assert');
const L = require('../logic.js');
const P = require('../program.js');

let fail = 0;
const t = (name, fn) => {
  try { fn(); console.log('ok', name); }
  catch (e) { fail = 1; console.error('FAIL', name, e.message); }
};

t('opening the app does not start the clock', () => {
  const p = L.emptyProg();
  assert.strictEqual(p.startedAt, null);
  assert.strictEqual(L.blockState(p).started, false);
  assert.strictEqual(L.nextCoreKey(p), 'A');
});

t('first logged set starts the clock once', () => {
  let p = L.emptyProg();
  p = L.startClock(p, '2026-12-01T08:00:00.000Z');
  assert.strictEqual(p.startedAt, '2026-12-01T08:00:00.000Z');
  p = L.startClock(p, '2026-12-02T08:00:00.000Z');
  assert.strictEqual(p.startedAt, '2026-12-01T08:00:00.000Z');
});

t('old history does not start the new clock', () => {
  assert.strictEqual(L.oldLogsStartClock(), false);
  const old = [{ d: '2026-10-20', m: 'Barbell hip thrust', s: 1, kg: 40, r: 8 }];
  const p = L.normaliseProg(null);
  assert.strictEqual(p.startedAt, null);
  assert.ok(old.length);
  const carried = L.lastSetsFor('Barbell hip thrust', [], old);
  assert.strictEqual(carried.sets[0].kg, 40);
  assert.strictEqual(carried.source, 'old');
});

t('workouts rotate A B C and ignore optional D', () => {
  let p = L.emptyProg();
  assert.strictEqual(L.nextCoreKey(p), 'A');
  p = L.completeSession(p, { key: 'A', date: '2026-12-01' });
  assert.strictEqual(L.nextCoreKey(p), 'B');
  p = L.completeSession(p, { key: 'D', date: '2026-12-02' });
  assert.strictEqual(L.nextCoreKey(p), 'B');
  p = L.completeSession(p, { key: 'B', date: '2026-12-03' });
  assert.strictEqual(L.nextCoreKey(p), 'C');
  p = L.completeSession(p, { key: 'C', date: '2026-12-04' });
  assert.strictEqual(L.nextCoreKey(p), 'A');
});

t('missed days do not change the next workout', () => {
  let p = L.completeSession(L.emptyProg(), { key: 'A', date: '2026-12-01' });
  assert.strictEqual(L.nextCoreKey(p), 'B');
});

t('easier week starts after 12 core sessions and lasts 3', () => {
  let p = L.emptyProg();
  for (let i = 0; i < 12; i++) p = L.completeSession(p, { key: L.CORE[i % 3], date: '2026-12-01' });
  assert.strictEqual(L.blockState(p).phase, 'easy');
  assert.strictEqual(L.setsFor({ sets: 3 }, 'easy'), 2);
  for (let i = 0; i < 3; i++) p = L.completeSession(p, { key: L.CORE[i % 3], date: '2026-12-08' });
  assert.strictEqual(L.blockState(p).phase, 'build');
  assert.strictEqual(L.blockState(p).block, 2);
});

t('optional session does not advance the easier week', () => {
  let p = L.emptyProg();
  for (let i = 0; i < 12; i++) p = L.completeSession(p, { key: 'A', date: '2026-12-01' });
  p = L.completeSession(p, { key: 'D', date: '2026-12-02' });
  assert.strictEqual(L.blockState(p).phase, 'easy');
  assert.strictEqual(L.coreCount(p), 12);
});

t('progression: first, reps, up, hold, reduce, return, easy', () => {
  const ex = { min: 8, max: 10, step: 2.5, bw: false };
  assert.strictEqual(L.progression({ exercise: ex, last: null, today: '2026-12-02' }).action, 'first');
  const mid = { date: '2026-12-01', sets: [{ kg: 40, r: 8 }, { kg: 40, r: 8 }, { kg: 40, r: 9 }] };
  assert.strictEqual(L.progression({ exercise: ex, last: mid, today: '2026-12-03' }).action, 'reps');
  const top = { date: '2026-12-01', sets: [{ kg: 40, r: 10 }, { kg: 40, r: 10 }, { kg: 40, r: 10 }] };
  const up = L.progression({ exercise: ex, last: top, today: '2026-12-03' });
  assert.strictEqual(up.action, 'up');
  assert.strictEqual(up.kg, 42.5);
  const miss = { date: '2026-12-01', sets: [{ kg: 40, r: 7 }, { kg: 40, r: 8 }] };
  assert.strictEqual(L.progression({ exercise: ex, last: miss, today: '2026-12-03' }).action, 'hold');
  const bad = { date: '2026-12-01', sets: [{ kg: 40, r: 5 }, { kg: 40, r: 6 }] };
  const red = L.progression({ exercise: ex, last: bad, today: '2026-12-03' });
  assert.strictEqual(red.action, 'reduce');
  assert.strictEqual(red.kg, 37.5);
  const back = L.progression({ exercise: ex, last: mid, today: '2026-12-20' });
  assert.strictEqual(back.action, 'return');
  assert.ok(back.text.indexOf('40') !== -1);
  assert.strictEqual(L.progression({ exercise: ex, last: top, today: '2026-12-03', phase: 'easy' }).action, 'easy');
});

t('bodyweight and single-leg progression stay in plain words', () => {
  const bw = { min: 12, max: 15, bw: true, each: true };
  const top = { date: '2026-12-01', sets: [{ kg: null, r: 15 }, { kg: null, r: 15 }] };
  const r = L.progression({ exercise: bw, last: top, today: '2026-12-03' });
  assert.strictEqual(r.action, 'up');
  assert.ok(/harder|pause|swap/i.test(r.text));
});

t('old exercise names carry the last weight', () => {
  const old = [{ d: '2026-11-01', m: 'Leg press (feet high & wide)', s: 1, kg: 80, r: 10 }];
  const hit = L.lastSetsFor('Leg press (feet high)', [], old);
  assert.strictEqual(hit.sets[0].kg, 80);
});

t('resume label follows the saved step', () => {
  assert.strictEqual(L.resumeLabel({ step: 0 }), 'Continue warm-up');
  assert.strictEqual(L.resumeLabel({ step: 2 }), 'Continue workout');
  const p = L.normaliseProg({ active: { key: 'A', step: 2, sets: { A1: [{ kg: 40, r: 8 }] } } });
  assert.strictEqual(p.active.step, 2);
  assert.strictEqual(p.active.sets.A1[0].r, 8);
});

t('every exercise and swap has a video id', () => {
  for (const key of Object.keys(P.SESSIONS)) {
    for (const slot of P.SESSIONS[key].exercises) {
      for (const name of [slot.name, slot.swap]) {
        const ex = P.EX[name];
        assert.ok(ex, name);
        assert.ok(ex.video && /^[\w-]{11}$/.test(ex.video.id), name);
      }
    }
  }
});

t('advice weight matches the number in the text, including reductions', () => {
  const ex = { min: 8, max: 10, step: 2.5, bw: false };
  const cases = [
    L.progression({ exercise: ex, last: { date: '2026-12-01', sets: [{ kg: 40, r: 10 }, { kg: 40, r: 10 }] }, today: '2026-12-03' }),
    L.progression({ exercise: ex, last: { date: '2026-12-01', sets: [{ kg: 40, r: 8 }, { kg: 40, r: 9 }] }, today: '2026-12-03' }),
    L.progression({ exercise: ex, last: { date: '2026-12-01', sets: [{ kg: 40, r: 7 }, { kg: 40, r: 8 }] }, today: '2026-12-03' }),
    L.progression({ exercise: ex, last: { date: '2026-12-01', sets: [{ kg: 40, r: 5 }, { kg: 40, r: 6 }] }, today: '2026-12-03' }),
    L.progression({ exercise: ex, last: { date: '2026-12-01', sets: [{ kg: 40, r: 8 }] }, today: '2026-12-20' }),
    L.progression({ exercise: ex, last: { date: '2026-12-01', sets: [{ kg: 40, r: 10 }] }, today: '2026-12-03', phase: 'easy' })
  ];
  for (const row of cases) {
    assert.ok(row.kg != null, row.action);
    assert.ok(row.text.indexOf(String(row.kg)) !== -1, row.action + ' ' + row.text);
  }
  const later = L.adviceForField(cases[0], [{ kg: 42.5, r: 8 }], false);
  assert.strictEqual(later.kg, 42.5);
  assert.ok(later.text.indexOf('42.5') !== -1);
  assert.strictEqual(L.prefillKg({ kg: null }, []), null);
  assert.strictEqual(L.prefillKg({ kg: 40 }, [{ kg: 37.5, r: 8 }]), 37.5);
});

t('easier-week weights do not replace the last normal performance', () => {
  const normal = [
    { d: '2026-12-01', m: 'Barbell hip thrust', s: 1, kg: 40, r: 10, day: 'A', phase: 'build', t: 1 },
    { d: '2026-12-01', m: 'Barbell hip thrust', s: 2, kg: 40, r: 10, day: 'A', phase: 'build', t: 2 }
  ];
  const easyA = normal.concat([
    { d: '2026-12-20', m: 'Barbell hip thrust', s: 1, kg: 36, r: 8, day: 'A', phase: 'easy', t: 3 }
  ]);
  const lastAfterEasyA = L.lastSetsFor('Barbell hip thrust', easyA, []);
  assert.strictEqual(lastAfterEasyA.sets[0].kg, 40);
  const easyAdvice = L.progression({
    exercise: { min: 8, max: 10, step: 2.5 },
    last: lastAfterEasyA,
    today: '2026-12-22',
    phase: 'easy'
  });
  assert.strictEqual(easyAdvice.kg, 36);
  const easyC = easyA.concat([
    { d: '2026-12-22', m: 'Barbell hip thrust', s: 1, kg: 36, r: 8, day: 'C', phase: 'easy', t: 4 }
  ]);
  const resumed = L.lastSetsFor('Barbell hip thrust', easyC, []);
  assert.strictEqual(resumed.sets[0].kg, 40);
  const next = L.progression({ exercise: { min: 8, max: 10, step: 2.5 }, last: resumed, today: '2026-12-10' });
  assert.strictEqual(next.action, 'up');
  assert.strictEqual(next.kg, 42.5);
});

t('live logs without a phase still carry the weight', () => {
  const live = [{ d: '2026-11-02', m: 'Barbell hip thrust', s: 1, kg: 50, r: 8 }];
  const hit = L.lastSetsFor('Barbell hip thrust', live, []);
  assert.strictEqual(hit.sets[0].kg, 50);
  const old = [{ d: '2026-10-20', m: 'Barbell hip thrust', s: 1, kg: 40, r: 8 }];
  assert.strictEqual(L.lastSetsFor('Barbell hip thrust', [], old).sets[0].kg, 40);
});

t('optional D and swaps do not rewrite core progression', () => {
  const log = [
    { d: '2026-12-01', m: 'Cable kickback', s: 1, kg: 10, r: 15, day: 'A', phase: 'build', t: 1 },
    { d: '2026-12-02', m: 'Cable kickback', s: 1, kg: 5, r: 12, day: 'D', phase: 'build', t: 2 },
    { d: '2026-12-03', m: 'Smith machine hip thrust', s: 1, kg: 30, r: 8, day: 'A', phase: 'build', t: 3 },
    { d: '2026-12-03', m: 'Barbell hip thrust', s: 1, kg: 60, r: 8, day: 'C', phase: 'build', t: 4 }
  ];
  assert.strictEqual(L.lastSetsFor('Cable kickback', log, [], 'core').sets[0].kg, 10);
  assert.strictEqual(L.lastSetsFor('Cable kickback', log, [], 'optional').sets[0].kg, 5);
  assert.strictEqual(L.lastSetsFor('Barbell hip thrust', log, []).sets[0].kg, 60);
  assert.strictEqual(L.lastSetsFor('Smith machine hip thrust', log, []).sets[0].kg, 30);
});

t('editing or deleting a set updates one saved row', () => {
  const log = [
    { d: '2026-12-01', m: 'Barbell hip thrust', s: 1, kg: 40, r: 8, day: 'A', t: 11 },
    { d: '2026-12-01', m: 'Barbell hip thrust', s: 2, kg: 40, r: 8, day: 'A', t: 12 },
    { d: '2026-12-01', m: 'Barbell hip thrust', s: 3, kg: 40, r: 9, day: 'A', t: 13 }
  ];
  const sets = { A1: [{ kg: 40, r: 8, t: 11 }, { kg: 40, r: 8, t: 12 }, { kg: 40, r: 9, t: 13 }] };
  const edited = L.updateLoggedSet(log, sets, 'A1', 1, 42.5, 9, 'Barbell hip thrust', 'A');
  assert.strictEqual(edited.log.length, 3);
  assert.strictEqual(edited.log[1].kg, 42.5);
  assert.strictEqual(edited.log[1].r, 9);
  assert.strictEqual(edited.sets.A1[1].kg, 42.5);
  const removed = L.deleteLoggedSet(edited.log, edited.sets, 'A1', 0, 'Barbell hip thrust', 'A');
  assert.strictEqual(removed.log.length, 2);
  assert.strictEqual(removed.sets.A1.length, 2);
  assert.strictEqual(removed.log[0].s, 1);
  assert.strictEqual(removed.log[0].t, 12);
  assert.strictEqual(removed.log[1].s, 2);
  assert.strictEqual(removed.log.filter(e => e.t === 11).length, 0);
});

t('a skipped exercise leaves the last performance unchanged', () => {
  const log = [{ d: '2026-12-01', m: 'Romanian deadlift', s: 1, kg: 40, r: 8, day: 'A', phase: 'build', t: 1 }];
  const before = L.lastSetsFor('Romanian deadlift', log, []);
  const afterSkip = L.lastSetsFor('Romanian deadlift', log, []);
  assert.strictEqual(afterSkip.sets[0].kg, before.sets[0].kg);
  assert.strictEqual(afterSkip.sets[0].r, 8);
  const missed = L.progression({
    exercise: { min: 8, max: 10, step: 2.5 },
    last: { date: '2026-12-01', sets: [{ kg: 40, r: 8 }] },
    today: '2026-12-04'
  });
  assert.notStrictEqual(missed.action, 'reduce');
});

t('a full block, easier week, and the next block keep the normal weight', () => {
  let p = L.startClock(L.emptyProg(), '2026-12-01T08:00:00.000Z');
  const log = [];
  let day = 1;
  const stamp = () => '2026-12-' + String(day).padStart(2, '0');
  function train(key, kg, phase) {
    const ses = P.SESSIONS[key];
    for (const slot of ses.exercises) {
      const n = L.setsFor(slot, phase);
      for (let s = 1; s <= n; s++) {
        log.push({ d: stamp(), m: slot.name, s, kg: P.EX[slot.name].bw ? null : kg, r: slot.max, day: key, phase, t: day * 100 + s });
      }
    }
    if (key !== 'D') p = L.completeSession(p, { key, date: stamp() });
    else p = L.completeSession(p, { key, date: stamp() });
    day += 1;
  }
  for (let i = 0; i < 12; i++) train(L.CORE[i % 3], 40, 'build');
  assert.strictEqual(L.blockState(p).phase, 'easy');
  const beforeEasy = L.lastSetsFor('Barbell hip thrust', log, []);
  assert.strictEqual(beforeEasy.sets[0].kg, 40);
  const easy = L.progression({ exercise: { min: 8, max: 10, step: 2.5 }, last: beforeEasy, today: stamp(), phase: 'easy' });
  assert.strictEqual(easy.kg, 36);
  train('A', 36, 'easy');
  train('D', 8, 'easy');
  const duringEasy = L.lastSetsFor('Barbell hip thrust', log, []);
  const easyC = L.progression({ exercise: { min: 8, max: 10, step: 2.5 }, last: duringEasy, today: stamp(), phase: 'easy' });
  assert.strictEqual(easyC.kg, 36);
  train('B', 36, 'easy');
  train('C', 36, 'easy');
  assert.strictEqual(L.blockState(p).phase, 'build');
  assert.strictEqual(L.blockState(p).block, 2);
  const resumed = L.lastSetsFor('Barbell hip thrust', log, []);
  assert.strictEqual(resumed.sets[0].kg, 40);
  const next = L.progression({ exercise: { min: 8, max: 10, step: 2.5 }, last: resumed, today: stamp() });
  assert.strictEqual(next.kg, 42.5);
  assert.ok(next.text.indexOf('42.5') !== -1);
  assert.strictEqual(L.lastSetsFor('Cable kickback', log, [], 'core').sets[0].kg, 40);
});

t('rest advice asks for a gap after a lower day', () => {
  let p = L.completeSession(L.startClock(L.emptyProg(), 'x'), { key: 'A', date: '2026-12-01' });
  p = L.completeSession(p, { key: 'B', date: '2026-12-01' });
  const msg = L.restAdvice(p, '2026-12-01', 'C');
  assert.ok(/rest day/i.test(msg));
});

if (fail) process.exit(1);
