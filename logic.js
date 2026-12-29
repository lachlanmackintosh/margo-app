/* Pure programme logic. No DOM. Used by the app and by node tests. */
(function (root) {
  'use strict';

  const CORE = ['A', 'B', 'C'];
  const BUILD = 12; // core sessions before an easier week
  const EASY = 3;
  const CYCLE = BUILD + EASY;
  const LONG_BREAK_DAYS = 14;

  function emptyProg() {
    return { v: 2, startedAt: null, sessions: [], active: null };
  }

  function normaliseProg(raw) {
    const p = raw && typeof raw === 'object' ? raw : {};
    return {
      v: 2,
      startedAt: typeof p.startedAt === 'string' ? p.startedAt : null,
      sessions: Array.isArray(p.sessions) ? p.sessions.filter(s => s && s.key) : [],
      active: p.active && typeof p.active === 'object' ? p.active : null
    };
  }

  function isCore(key) { return CORE.indexOf(key) !== -1; }

  function coreSessions(prog) {
    return (prog.sessions || []).filter(s => isCore(s.key));
  }

  function coreCount(prog) { return coreSessions(prog).length; }

  function nextCoreKey(prog) {
    return CORE[coreCount(prog) % CORE.length];
  }

  /* Clock starts only when the new programme logs its first set. Old history is ignored. */
  function startClock(prog, when) {
    const next = normaliseProg(prog);
    if (!next.startedAt) next.startedAt = when;
    return next;
  }

  function oldLogsStartClock() { return false; }

  function blockState(prog) {
    const n = coreCount(prog);
    const inCycle = n % CYCLE;
    const easy = inCycle >= BUILD;
    return {
      started: !!prog.startedAt,
      completedCore: n,
      block: Math.floor(n / CYCLE) + 1,
      week: easy ? 5 : Math.floor(inCycle / 3) + 1,
      phase: easy ? 'easy' : 'build',
      sessionInBlock: inCycle + 1
    };
  }

  function daysBetween(fromYmd, toYmd) {
    if (!fromYmd || !toYmd) return null;
    const a = Date.parse(fromYmd + 'T12:00:00Z');
    const b = Date.parse(toYmd + 'T12:00:00Z');
    if (!isFinite(a) || !isFinite(b)) return null;
    return Math.round((b - a) / 86400000);
  }

  function lastLowerSession(prog) {
    const list = (prog.sessions || []).filter(s => s.key === 'A' || s.key === 'C' || s.key === 'D');
    return list.length ? list[list.length - 1] : null;
  }

  function restAdvice(prog, today, nextKey) {
    const last = lastLowerSession(prog);
    if (!last || !last.date) return '';
    const gap = daysBetween(last.date, today);
    const nextIsLower = nextKey === 'A' || nextKey === 'C' || nextKey === 'D';
    if (nextIsLower && gap != null && gap < 1) {
      return 'You trained legs today. Leave a rest day before the next lower-body workout if you can.';
    }
    if (nextIsLower && gap === 1) {
      return 'A rest day between lower-body workouts helps you recover. If you feel good, you can still train.';
    }
    return '';
  }

  function setsFor(exercise, phase) {
    const base = exercise.sets || 3;
    if (phase === 'easy') return Math.max(1, Math.ceil(base / 2));
    return base;
  }

  function roundKg(n) {
    return Math.round(n * 2) / 2;
  }

  const ALIAS = {
    'Leg press (feet high)': ['Leg press (feet high & wide)'],
    '45 degree glute extension': ['45° glute hyperextension', '45 degree glute hyperextension']
  };

  function namesFor(name) {
    return [name].concat(ALIAS[name] || []);
  }

  function lastSetsFor(name, newLog, oldLog) {
    const names = namesFor(name);
    const pick = (log) => {
      const rows = (log || []).filter(e => e && names.indexOf(e.m) !== -1 && e.r != null);
      if (!rows.length) return null;
      const lastDate = rows.reduce((d, e) => (e.d > d ? e.d : d), rows[0].d);
      const sets = rows.filter(e => e.d === lastDate).sort((a, b) => (a.s || 0) - (b.s || 0));
      return { date: lastDate, sets, source: log === newLog ? 'new' : 'old' };
    };
    return pick(newLog) || pick(oldLog);
  }

  function progression(opts) {
    const ex = opts.exercise || {};
    const phase = opts.phase || 'build';
    const last = opts.last || null;
    const today = opts.today || '';
    const min = ex.min;
    const max = ex.max;
    const hold = !!ex.hold;
    const bw = !!ex.bw;
    const each = !!ex.each;

    if (phase === 'easy') {
      const kg = last && last.sets[0] && last.sets[0].kg != null ? roundKg(last.sets[0].kg * 0.9) : null;
      return {
        action: 'easy',
        kg,
        text: bw
          ? 'Easier week: do the fewer sets shown, and stop well before it gets hard.'
          : (kg != null
            ? 'Easier week: use about ' + kg + ' kg, fewer sets, and stop with reps to spare.'
            : 'Easier week: go a little lighter than last time, do fewer sets, and stop with reps to spare.')
      };
    }

    if (!last || !last.sets.length) {
      return {
        action: 'first',
        kg: null,
        text: bw
          ? 'First time: do clean reps and stop with 2 or 3 good reps left.'
          : 'First time: pick a weight you can lift for the lower number of reps with 2 or 3 good reps left. Log it.'
      };
    }

    const gap = daysBetween(last.date, today);
    const kg = last.sets[0].kg;
    if (gap != null && gap >= LONG_BREAK_DAYS) {
      return {
        action: 'return',
        kg: kg == null ? null : kg,
        text: bw
          ? 'It has been a while. Do the same moves, a little easier if you feel rusty. Form first.'
          : (kg != null
            ? 'It has been a while. Use your last weight, ' + kg + ' kg, or a little lighter if that feels rusty. Form first.'
            : 'It has been a while. Use your last weight, or a little lighter if that feels rusty. Form first.')
      };
    }

    const reps = last.sets.map(s => Number(s.r));
    const missed = reps.some(r => r < min);
    const badly = reps.some(r => r < min - 2);
    const allTop = reps.every(r => r >= max);
    const side = each ? ' each leg' : '';

    if (missed && badly) {
      const lighter = kg != null ? roundKg(Math.max(0, kg - (ex.step || 2.5))) : null;
      return {
        action: 'reduce',
        kg: lighter,
        text: bw
          ? 'Last time some reps were missed. Use an easier version or fewer reps, and keep the form clean.'
          : 'Last time some reps were missed. Go a little lighter and own every rep.'
      };
    }
    if (missed) {
      return {
        action: 'hold',
        kg: kg == null ? null : kg,
        text: 'Stay at the same weight and hit every rep' + side + ' with clean form.'
      };
    }
    if (allTop) {
      if (bw || hold) {
        return {
          action: 'up',
          kg: kg == null ? null : kg,
          text: hold
            ? 'You held the top of the range with good shape. Add a few seconds next time.'
            : 'You hit the top of the range. Make it a little harder: slower reps, a longer pause, or the harder swap next time.'
        };
      }
      const step = ex.step || 2.5;
      const nextKg = kg != null ? roundKg(kg + step) : null;
      return {
        action: 'up',
        kg: nextKg,
        text: nextKg != null
          ? 'Go up by the smallest step. Try ' + nextKg + ' kg, then aim for the lower rep number again.'
          : 'Go up by the smallest step the gym has, then aim for the lower rep number again.'
      };
    }
    return {
      action: 'reps',
      kg: kg == null ? null : kg,
      text: hold
        ? 'Hold a little longer than last time, and stop while your shape is still good.'
        : (kg != null ? 'Same weight, ' + kg + ' kg. ' : 'Same as last time. ') + 'Aim for more reps' + side + ', and stop with 1 or 2 good reps left.'
    };
  }

  function completeSession(prog, session) {
    const next = normaliseProg(prog);
    next.sessions = next.sessions.concat([session]);
    next.active = null;
    return next;
  }

  function resumeLabel(active) {
    if (!active) return null;
    if (!active.step) return 'Continue warm-up';
    return 'Continue workout';
  }

  const api = {
    CORE, BUILD, EASY, CYCLE, LONG_BREAK_DAYS,
    emptyProg, normaliseProg, isCore, coreCount, nextCoreKey,
    startClock, oldLogsStartClock, blockState, daysBetween,
    lastLowerSession, restAdvice, setsFor, lastSetsFor, namesFor, progression,
    completeSession, resumeLabel, roundKg
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MargoLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
