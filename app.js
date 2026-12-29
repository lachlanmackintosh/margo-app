/* Margo — guided glute training. Plain JS. Programme data in program.js and logic.js. */
(() => {
'use strict';

const LS = {
  oldLog: 'margo.log.v1',
  log: 'margo.log.v2',
  prog: 'margo.prog.v2',
  timer: 'margo.timer.v1',
  food: 'margo.food.v2',
  track: 'margo.track.v1'
};
const L = window.MargoLogic;
const P = window.MargoProgram;
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

function foodState() {
  let stored = load(LS.food, null);
  const st = loadFoodState(stored || {});
  if (!stored || stored.v !== 4) {
    try {
      if (stored && !localStorage.getItem('margo.food.v2.bak')) localStorage.setItem('margo.food.v2.bak', JSON.stringify(stored));
    } catch (e) { /* storage full or blocked */ }
    saveFood(st);
  }
  return st;
}
function foodDayCutoff() {
  const d = today();
  d.setDate(d.getDate() - 400);
  return ymd(d);
}
function saveFood(st) {
  const min = foodDayCutoff();
  const picks = normalisePicks(st && st.picks);
  const days = {};
  for (const k of Object.keys((st && st.days) || {})) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && k >= min) days[k] = normaliseFoodDay(st.days[k], picks);
  }
  save(LS.food, { v: 4, picks, checks: (st && st.checks) || {}, days });
}

let prog = L.normaliseProg(load(LS.prog, null));
let log = Array.isArray(load(LS.log, [])) ? load(LS.log, []) : [];
const oldLog = () => { const v = load(LS.oldLog, []); return Array.isArray(v) ? v : []; };
function saveProg() { save(LS.prog, prog); }
function saveLog() { save(LS.log, log); }

const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
function today() {
  const q = new URLSearchParams(location.search).get('today');
  if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return parseYmd(q);
  return parseYmd(brisbaneYmd());
}
const todayStr = () => ymd(today());
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fmt = s => { const d = parseYmd(s); return `${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`; };

function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.add('hidden'), 2200);
}

function sessionOf(key) { return P.SESSIONS[key]; }
function chosenName(slot, active) {
  return active && active.swap && active.swap[slot.id] ? slot.swap : slot.name;
}
function exOf(name) { return P.EX[name]; }

function adviceFor(slot, active) {
  const name = chosenName(slot, active);
  const ex = exOf(name);
  const block = L.blockState(prog);
  const since = active && active.since;
  const prior = since ? log.filter(e => !e.t || e.t < since) : log;
  const scope = active && active.key === 'D' ? 'optional' : 'core';
  const last = L.lastSetsFor(name, prior, oldLog(), scope);
  return L.progression({
    exercise: { min: slot.min, max: slot.max, step: ex.step, bw: ex.bw, each: ex.each, hold: ex.hold },
    phase: block.phase,
    last,
    today: todayStr()
  });
}

let editing = null;

function renderToday() {
  const block = L.blockState(prog);
  const next = L.nextCoreKey(prog);
  const ses = sessionOf(next);
  const active = prog.active;
  const started = !!prog.startedAt;
  let main;
  if (active) {
    const s = sessionOf(active.key);
    main = `<div class="card hero">
      <div class="kicker">In progress</div>
      <div class="cardtitle">${esc(s.title)}</div>
      <p class="subt">${esc(L.resumeLabel(active))}</p>
      <a class="btn big" href="#/workout">Continue</a>
    </div>`;
  } else if (!started) {
    main = `<div class="card hero">
      <div class="kicker">Welcome</div>
      <div class="cardtitle">Start your first workout</div>
      <p class="subt">The plan starts when you log your first set. There is no start date to remember.</p>
      <button type="button" class="btn big" data-act="start" data-key="A">Start Glutes</button>
    </div>`;
  } else {
    const rest = L.restAdvice(prog, todayStr(), next);
    main = `<div class="card hero">
      <div class="kicker">${block.phase === 'easy' ? 'Easier week' : 'Next workout'}</div>
      <div class="cardtitle">${esc(ses.title)}</div>
      <p class="subt">${esc(ses.minutes)}. ${block.phase === 'easy' ? 'Fewer sets, a little lighter.' : 'One exercise at a time.'}</p>
      ${rest ? `<p class="note">${esc(rest)}</p>` : '<p class="note">Leave a rest day between lower-body workouts when you can. If you miss days, just do this next one.</p>'}
      <button type="button" class="btn big" data-act="start" data-key="${next}">Start ${esc(ses.title)}</button>
    </div>`;
  }
  const optional = started && !active ? `<button type="button" class="btn ghost" data-act="start" data-key="D">Optional short glutes · 20 min</button>` : '';
  const done = prog.sessions.length ? `<p class="muted small">${prog.sessions.length} workout${prog.sessions.length === 1 ? '' : 's'} logged. <a href="#/history">See history</a></p>` : `<p class="muted small"><a href="#/history">History</a></p>`;
  $('#view').innerHTML = `<h1>Today</h1><p class="subt">Grow your glutes. Do the next thing.</p>${main}${optional}${done}
    <details class="card fold"><summary>How the week works</summary>
      <p class="small">Workouts go Glutes, Upper body, Glutes again, then repeat. Train when you can. Missed days do not reset anything.</p>
      <p class="small">After 12 main workouts there is an easier stretch of 3 workouts, then the next block starts.</p>
    </details>`;
}

function startWorkout(key) {
  if (prog.active) { location.hash = '#/workout'; return; }
  const ses = sessionOf(key);
  if (!ses) return;
  prog.active = { key, date: todayStr(), step: 0, swap: {}, sets: {}, skipped: {}, warm: false, since: Date.now() };
  editing = null;
  saveProg();
  location.hash = '#/workout';
}

function renderWorkout() {
  const active = prog.active;
  if (!active) { location.hash = '#/home'; return; }
  const ses = sessionOf(active.key);
  const block = L.blockState(prog);
  if (!active.step) {
    $('#view').innerHTML = `<a class="back" href="#/home">Today</a>
      <div class="kicker">${esc(ses.title)} · warm-up</div>
      <h1>Warm up first</h1>
      <p class="subt">About 5 minutes. Then the first exercise.</p>
      <ol class="steps">${ses.warmup.map(w => `<li>${esc(w)}</li>`).join('')}</ol>
      <button type="button" class="btn big" data-act="warm-done">Warm-up done</button>`;
    return;
  }
  if (active.step > ses.exercises.length) {
    $('#view').innerHTML = `<h1>Workout done</h1>
      <p class="subt">Nice work. Eat a proper meal with protein, then rest.</p>
      <button type="button" class="btn big" data-act="finish">Save and finish</button>
      <button type="button" class="linkbtn" data-act="prev-ex">Previous exercise</button>`;
    return;
  }
  const slot = ses.exercises[active.step - 1];
  const name = chosenName(slot, active);
  const ex = exOf(name);
  const sets = L.setsFor(slot, block.phase);
  const loggedSets = active.sets[slot.id] || [];
  const doneSets = loggedSets.length;
  const advice = L.adviceForField(adviceFor(slot, active), loggedSets, !!ex.bw);
  const nextSlot = ses.exercises[active.step];
  const nextName = nextSlot ? chosenName(nextSlot, active) : null;
  const vid = ex.video;
  const img = vid && vid.id ? `<img class="thumb" src="https://i.ytimg.com/vi/${esc(vid.id)}/hqdefault.jpg" alt="">` : '';
  const target = ex.hold
    ? 'Target: ' + ex.holdMin + '–' + ex.holdMax + ' seconds'
    : 'Target: ' + slot.min + '–' + slot.max + ' reps' + (ex.each ? ' each side' : '');
  const setRows = [];
  for (let i = 1; i <= sets; i++) {
    const logged = loggedSets[i - 1];
    const current = i === doneSets + 1;
    if (logged && editing && editing.slot === slot.id && editing.index === i - 1) {
      setRows.push(`<div class="setlog">
        <div class="setno">Edit set ${i}</div>
        ${ex.bw ? '' : `<label class="fld">Weight kg<input id="edit-kg" inputmode="decimal" value="${logged.kg != null ? esc(logged.kg) : ''}"></label>`}
        <label class="fld">${ex.hold ? 'Seconds' : 'Reps'}<input id="edit-reps" inputmode="numeric" value="${esc(logged.r)}"></label>
        <button type="button" class="btn big" data-act="save-edit">Save set ${i}</button>
        <button type="button" class="linkbtn" data-act="cancel-edit">Cancel</button>
      </div>`);
    } else if (logged) {
      setRows.push(`<div class="setline done">Set ${i}: ${logged.kg != null ? esc(logged.kg) + ' kg · ' : ''}${esc(logged.r)}${ex.hold ? ' sec' : ' reps'}
        <span class="quietacts"><button type="button" class="linkbtn" data-act="edit-set" data-i="${i - 1}">Edit</button>
        <button type="button" class="linkbtn" data-act="delete-set" data-i="${i - 1}">Delete</button></span></div>`);
    } else if (current && !editing) {
      const kgVal = advice.kg != null ? advice.kg : '';
      setRows.push(`<div class="setlog">
        <div class="setno">Set ${i} of ${sets}</div>
        <p class="targetline">${esc(target)}. Type the reps you did.</p>
        ${ex.bw ? '' : `<label class="fld">Weight kg<input id="kg" inputmode="decimal" value="${kgVal}"></label>`}
        <label class="fld">${ex.hold ? 'Seconds' : (ex.each ? 'Reps each side' : 'Reps')}<input id="reps" inputmode="numeric" value=""></label>
        <button type="button" class="btn big" data-act="log-set">Log set ${i}</button>
      </div>`);
    } else {
      setRows.push(`<div class="setline">Set ${i}</div>`);
    }
  }
  const allDone = doneSets >= sets;
  const anyLogged = Object.keys(active.sets || {}).some(k => (active.sets[k] || []).length);
  $('#view').innerHTML = `<a class="back" href="#/home">Today</a>
    <div class="kicker">${esc(ses.title)} · ${active.step} of ${ses.exercises.length}${block.phase === 'easy' ? ' · easier week' : ''}</div>
    <h1>${esc(name)}</h1>
    <p class="feel">Feel it in: ${esc(ex.feel)}</p>
    <div class="demo vid" id="demo">${img}<button type="button" class="play" data-act="play" data-yt="${esc(vid.id)}" aria-label="Play demo"><span class="pbtn">▶</span><span class="ptxt">Watch the demo</span></button></div>
    <p class="demo-cap"><a class="yt" href="https://www.youtube.com/watch?v=${esc(vid.id)}" target="_blank" rel="noopener">Open the demo on YouTube</a></p>
    <p class="muted small">If the video does not play here, use Open the demo on YouTube.</p>
    ${vid.note ? `<p class="muted small">${esc(vid.note)}</p>` : ''}
    <p class="setup"><b>Setup.</b> ${esc(ex.setup)}</p>
    <ol class="steps">${ex.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <div class="card"><b>Today</b><p>${esc(advice.text)}</p>
      <p class="small muted">${sets} set${sets === 1 ? '' : 's'} · ${esc(target.replace('Target: ', ''))}. Stop with 1 or 2 good reps left. Form first.</p>
    </div>
    ${setRows.join('')}
    ${allDone ? `<button type="button" class="btn big" data-act="next-ex">${nextName ? 'Next: ' + esc(nextName) : 'Finish workout'}</button>` : ''}
    <div class="quiet">
      ${active.step > 1 ? '<button type="button" class="linkbtn" data-act="prev-ex">Previous exercise</button>' : ''}
      <button type="button" class="linkbtn" data-act="skip-ex">Skip this exercise</button>
      ${anyLogged ? '<button type="button" class="linkbtn" data-act="end-early">End and save</button>' : ''}
      <button type="button" class="linkbtn" data-act="swap">${active.swap[slot.id] ? 'Use ' + esc(slot.name) : 'Swap to ' + esc(slot.swap)}</button>
    </div>
    <p class="muted small">Rest ${slot.rest} seconds after each set. You can leave and come back. Nothing is lost.</p>`;
}

function logSet() {
  const active = prog.active;
  if (!active || !active.step) return;
  const ses = sessionOf(active.key);
  const slot = ses.exercises[active.step - 1];
  const name = chosenName(slot, active);
  const ex = exOf(name);
  const repsEl = $('#reps');
  const kgEl = $('#kg');
  const r = repsEl && repsEl.value !== '' ? Number(repsEl.value) : NaN;
  if (!isFinite(r) || r <= 0) { toast(ex.hold ? 'Enter the seconds' : 'Enter the reps'); return; }
  let kg = null;
  if (!ex.bw) {
    kg = kgEl && kgEl.value !== '' ? Number(kgEl.value) : NaN;
    if (!isFinite(kg) || kg < 0) { toast('Enter the weight'); return; }
  }
  const n = ((active.sets[slot.id] || []).length) + 1;
  const stamp = Date.now();
  const phase = L.blockState(prog).phase;
  active.sets[slot.id] = (active.sets[slot.id] || []).concat([{ kg, r, t: stamp }]);
  prog = L.startClock(prog, new Date().toISOString());
  prog.active = active;
  log.push({ d: todayStr(), m: name, s: n, kg, r, day: active.key, phase, t: stamp });
  saveLog();
  saveProg();
  startRest(slot.rest, name);
  renderWorkout();
}

function currentSlot() {
  const active = prog.active;
  if (!active || !active.step) return null;
  const ses = sessionOf(active.key);
  if (!ses || active.step > ses.exercises.length) return null;
  return ses.exercises[active.step - 1];
}

function saveEdit() {
  const active = prog.active;
  const slot = currentSlot();
  if (!active || !slot || !editing) return;
  const name = chosenName(slot, active);
  const ex = exOf(name);
  const repsEl = $('#edit-reps');
  const kgEl = $('#edit-kg');
  const r = repsEl && repsEl.value !== '' ? Number(repsEl.value) : NaN;
  if (!isFinite(r) || r <= 0) { toast(ex.hold ? 'Enter the seconds' : 'Enter the reps'); return; }
  let kg = null;
  if (!ex.bw) {
    kg = kgEl && kgEl.value !== '' ? Number(kgEl.value) : NaN;
    if (!isFinite(kg) || kg < 0) { toast('Enter the weight'); return; }
  }
  const next = L.updateLoggedSet(log, active.sets, slot.id, editing.index, kg, r, name, active.key);
  log = next.log;
  active.sets = next.sets;
  editing = null;
  saveLog();
  saveProg();
  renderWorkout();
}

function deleteSet(index) {
  const active = prog.active;
  const slot = currentSlot();
  if (!active || !slot) return;
  const name = chosenName(slot, active);
  const next = L.deleteLoggedSet(log, active.sets, slot.id, index, name, active.key);
  log = next.log;
  active.sets = next.sets;
  editing = null;
  saveLog();
  saveProg();
  renderWorkout();
}

function skipExercise() {
  const active = prog.active;
  const slot = currentSlot();
  if (!active || !slot) return;
  active.skipped = active.skipped || {};
  active.skipped[slot.id] = true;
  const ses = sessionOf(active.key);
  active.step = active.step >= ses.exercises.length ? ses.exercises.length + 1 : active.step + 1;
  editing = null;
  saveProg();
  renderWorkout();
}

function prevExercise() {
  const active = prog.active;
  if (!active || active.step <= 1) return;
  const ses = sessionOf(active.key);
  active.step = active.step > ses.exercises.length ? ses.exercises.length : active.step - 1;
  editing = null;
  saveProg();
  renderWorkout();
}

function finishWorkout() {
  const active = prog.active;
  if (!active) return;
  const ses = sessionOf(active.key);
  const any = Object.keys(active.sets || {}).some(k => (active.sets[k] || []).length);
  if (!any) { toast('Log at least one set first'); return; }
  prog = L.completeSession(prog, { key: active.key, date: active.date || todayStr(), at: new Date().toISOString() });
  saveProg();
  stopRest();
  toast('Workout saved');
  location.hash = '#/home';
}

/* rest timer */
let timer = load(LS.timer, null);
let timerIv = null;
function startRest(sec, label) {
  timer = { end: Date.now() + sec * 1000, total: sec, label: label || 'Rest' };
  save(LS.timer, timer);
  runTimer();
}
function stopRest() {
  timer = null;
  localStorage.removeItem(LS.timer);
  clearInterval(timerIv);
  timerIv = null;
  $('#timer').classList.add('hidden');
  document.body.classList.remove('timer-on');
}
function runTimer() {
  const box = $('#timer');
  if (!timer) return;
  box.classList.remove('hidden');
  document.body.classList.add('timer-on');
  $('#timer-label').textContent = timer.label || 'Rest';
  const tick = () => {
    if (!timer) return;
    const left = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000));
    $('#timer-time').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
    $('#timer-fill').style.width = Math.max(0, (left / timer.total) * 100) + '%';
    if (left <= 0) { stopRest(); toast('Rest done. Next set.'); }
  };
  clearInterval(timerIv);
  tick();
  timerIv = setInterval(tick, 250);
}

function playVideo(btn) {
  const id = btn.dataset.yt;
  if (!id) return;
  const box = btn.closest('.demo');
  box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1" title="Exercise demo" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe><button type="button" class="closevid" data-act="closevid" aria-label="Close video">×</button>`;
  const cap = box.parentElement && box.parentElement.querySelector('.demo-cap .yt');
  if (cap) cap.textContent = 'Video not playing? Open on YouTube';
}
function closeVideo() { renderWorkout(); }

/* food */
const PLAN = {
  breakfast: [
    { id: 'm1_egg', title: 'Egg and sourdough', portion: '3 eggs, 1 slice of sourdough, a little avocado and tomato' },
    { id: 'b_berry', title: 'Berry yoghurt bowl', portion: 'A big bowl of Greek yoghurt, berries, and a scoop of protein if you use it' },
    { id: 'm1_eggsalad', title: 'Eggs and chopped salad', portion: '3 eggs, sourdough, and a chopped salad with dill' }
  ],
  lunch: [
    { id: 'l_beefbowl', title: 'Beef and rice bowl', portion: 'A palm of beef, a fist of rice, broccoli and salad' },
    { id: 'l_greek', title: 'Greek chicken bowl', portion: 'A palm of chicken, rice, yoghurt sauce and chopped salad with dill' }
  ],
  dinner: [
    { id: 'd1', title: 'Chicken traybake and salad', portion: 'Chicken thighs, potato, and a big chopped salad with dill' },
    { id: 'd4', title: 'Steak, potato and salad', portion: 'A steak, potato, broccoli and chopped salad' },
    { id: 's1', title: 'Slow cooker beef and veg', portion: 'Beef chuck, potato, carrot and greens. Cook once, eat twice.' }
  ],
  snacks: [
    { id: 's_yog', title: 'Yoghurt cup' },
    { id: 's_eggs', title: '2 boiled eggs' },
    { id: 's_berries', title: 'A handful of berries' },
    { id: 's_kiwi', title: 'A kiwi' }
  ]
};

function mealLogged(st, meal) {
  const day = st.days && st.days[todayStr()];
  return day && day.sel ? day.sel[meal] : '';
}
function snackOn(st, id) {
  const day = st.days && st.days[todayStr()];
  return !!(day && day.items && day.items.some(i => i.opt === id));
}

function renderFood() {
  const st = foodState();
  const pick = (meal, list) => list.map(o => {
    const on = meal === 'snacks' ? snackOn(st, o.id) : mealLogged(st, meal) === o.id;
    return `<button type="button" class="pick${on ? ' on' : ''}" data-act="${meal === 'snacks' ? (on ? 'snack-off' : 'snack-on') : 'meal'}" data-opt="${esc(o.id)}" data-meal="${meal}">
      <b>${esc(o.title)}</b>${o.portion ? `<span>${esc(o.portion)}</span>` : ''}
    </button>`;
  }).join('');
  const logged = [];
  const chosen = [
    ['Breakfast', mealLogged(st, 'yoghurt'), PLAN.breakfast],
    ['Lunch', mealLogged(st, 'egg'), PLAN.lunch],
    ['Dinner', mealLogged(st, 'bowl'), PLAN.dinner]
  ];
  chosen.forEach(([label, id, list]) => {
    const hit = list.find(o => o.id === id);
    if (hit) logged.push(label + ': ' + hit.title);
  });
  PLAN.snacks.forEach(o => { if (snackOn(st, o.id)) logged.push(o.title); });
  $('#view').innerHTML = `<h1>Food</h1>
    <p class="subt">Eat enough to grow. Protein at every meal. Meals you can share with Lockie.</p>
    <div class="card"><b>Breakfast</b><div class="picks">${pick('yoghurt', PLAN.breakfast)}</div></div>
    <div class="card"><b>Lunch</b><div class="picks">${pick('egg', PLAN.lunch)}</div></div>
    <div class="card"><b>Dinner</b><div class="picks">${pick('bowl', PLAN.dinner)}</div></div>
    <div class="card"><b>Snacks</b><div class="picks">${pick('snacks', PLAN.snacks)}</div></div>
    <details class="card fold"><summary>Before and after training</summary>
      <p class="small">Before: a normal meal, or yoghurt and fruit if the meal was a while ago.</p>
      <p class="small">After: eat a meal with protein and carbs. Do not train on an empty stomach if you feel flat.</p>
    </details>
    <details class="card fold"><summary>Batch cooking</summary>
      <p class="small">Cook the chicken traybake or slow cooker beef once. Pack lunch boxes with the same food, plus a chopped salad with dill, cucumber, tomato and herbs.</p>
    </details>
    <details class="card fold"><summary>If lifts stall</summary>
      <p class="small">If weights stop going up for a couple of weeks and you feel flat, add a bit more food: an extra potato, rice, fruit, or a bigger dinner. Keep protein at each meal. Do not cut food to chase a look.</p>
    </details>
    <details class="card fold"><summary>Chopped salad</summary>
      <p class="small">Cos, cucumber, tomato, capsicum, red onion, lots of dill, olive oil and lemon. Have it with lunch and dinner.</p>
    </details>
    ${logged.length ? `<p class="muted small">Logged today: ${esc(logged.join(', '))}</p>` : ''}
    <details class="card fold"><summary>More</summary>
      <button type="button" class="btn ghost" data-act="eo-open">Log a meal out</button>
      <p class="small muted">Your older food log is still saved on this phone.</p>
    </details>`;
}

function renderGuide() {
  const track = load(LS.track, { photos: '', hip: '' });
  $('#view').innerHTML = `<h1>How to grow</h1>
    <p class="subt">A few things that matter. Tap for the rest.</p>
    ${guide('Train', 'Muscle grows when you lift, recover, and come back. Show up for the next workout.')}
    ${guide('Get stronger over time', 'Add reps, then a little weight, while the reps still look clean. The app tells you what to do today.')}
    ${guide('Eat enough', 'Growth needs enough food. Eat regular meals with protein. If progress stalls, eat a bit more.')}
    ${guide('Protein', 'Have a protein food at breakfast, lunch and dinner: eggs, yoghurt, meat, fish or similar.')}
    ${guide('Sleep and rest', 'Sleep is when you recover. Leave a rest day between hard lower-body days when you can.')}
    ${guide('Consistency', 'Months of steady training beat a perfect week. Missed days are fine. Do the next workout.')}
    ${guide('Timeframes', 'You can feel stronger in a few weeks. Visible change usually takes months. Genetics affect shape.')}
    ${guide('Soreness', 'Soreness is not the goal. A little is normal. Sharp pain is not.')}
    ${guide('Your cycle', 'Train by how you feel. Some days you will want it easier. That is allowed. There is no special cycle programme here.')}
    ${guide('Pain', 'Stop for sharp pain, dizziness, or pain that changes how you move. See a doctor or physio.')}
    <details class="card fold"><summary>Optional tracking</summary>
      <p class="small">Photos and a hip measurement stay only on this phone. Nothing is uploaded.</p>
      <label class="fld">Hip measurement, if you want one<input id="hip" value="${esc(track.hip || '')}" placeholder="e.g. tape around the hips"></label>
      <label class="fld">Photo note<input id="photo-note" value="${esc(track.photos || '')}" placeholder="e.g. photo taken this morning"></label>
      <button type="button" class="btn" data-act="save-track">Save on this phone</button>
    </details>
    <details class="card fold"><summary>Sources</summary>
      <p class="small">Plotkin and colleagues, 2023, hip thrust and squat both grew the glutes in trained lifters.</p>
      <p class="small">Schoenfeld and colleagues: more weekly sets tend to help, training a muscle about twice a week helps, and sets taken close to failure work across a range of loads.</p>
      <p class="small">Going to failure is not required. Stopping with a rep or two left still builds muscle.</p>
      <p class="small">Research supports eating enough protein across the day. This app does not set a number for you.</p>
      <p class="small">Coach tips from people like Bret Contreras are useful practice, not the same thing as a study.</p>
    </details>
    <details class="card fold"><summary>Backup</summary>
      <button type="button" class="btn ghost" data-act="export">Export my data</button>
      <button type="button" class="btn ghost" data-act="import">Import a backup</button>
    </details>`;
}
function guide(title, text) {
  return `<details class="card fold"><summary>${esc(title)}</summary><p class="small">${esc(text)}</p></details>`;
}

function renderHistory() {
  const rows = prog.sessions.slice().reverse().map(s => {
    const ses = sessionOf(s.key);
    return `<div class="ex-mini"><b>${esc(ses ? ses.title : s.key)}</b><div class="muted small">${esc(fmt(s.date))}</div></div>`;
  }).join('') || '<p class="muted">No new workouts yet.</p>';
  const oldN = oldLog().length;
  $('#view').innerHTML = `<a class="back" href="#/home">Today</a><h1>History</h1>${rows}
    ${oldN ? `<p class="muted small">Your earlier workout log is still saved (${oldN} sets). It does not start this plan.</p>` : ''}`;
}

/* eaten out, numbers stay off the screen */
const EO_LS = { key: 'margo.openai.key', model: 'margo.openai.model' };
const EO_PERSON = 'Margo, adult woman who trains. Assume a typical adult portion of what is described.';
const eo = { est: null, text: '', busy: false, err: '' };
const eoKey = () => { try { return cleanEatoutKey(localStorage.getItem(EO_LS.key) || ''); } catch (e) { return ''; } };
const eoModel = () => { try { return cleanEatoutModel(localStorage.getItem(EO_LS.model) || EATOUT_MODEL); } catch (e) { return EATOUT_MODEL; } };
let sheetOpt = null;
function showSheet(html) {
  let el = $('#sheet');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sheet';
    el.className = 'sheetwrap';
    document.body.appendChild(el);
  }
  el.innerHTML = `<div class="sheet">${html}</div>`;
  el.classList.remove('hidden');
  document.body.classList.add('sheet-on');
}
function closeSheet() {
  const el = $('#sheet');
  if (el) el.classList.add('hidden');
  document.body.classList.remove('sheet-on');
  sheetOpt = null;
}
function openEatout() {
  sheetOpt = 'eatout';
  const est = eo.est;
  let body;
  if (!est) {
    body = `${eoKey() ? '' : '<p class="small">Add your OpenAI key in settings if you want an estimate. It stays on this phone.</p>'}
      <textarea id="eo-text" class="eo-text" rows="4" maxlength="1500" placeholder="What did you eat?">${esc(eo.text)}</textarea>
      ${eo.err ? `<div class="eo-err small">${esc(eo.err)}</div>` : ''}
      <button type="button" class="btn" data-act="eo-estimate"${eo.busy ? ' disabled' : ''}>${eo.busy ? 'Checking…' : 'Check the meal'}</button>
      <button type="button" class="linkbtn" data-act="eo-settings">Settings</button>`;
  } else {
    const rows = est.items.map((it, i) => `<div class="irow"><b>${esc(it.name)}</b><div class="muted small">${esc(it.portion)}</div>
      <button type="button" class="linkbtn" data-act="eo-rm" data-i="${i}">Remove</button></div>`).join('');
    body = `${rows}<button type="button" class="btn" data-act="eo-log">Log it</button>
      <button type="button" class="btn ghost" data-act="eo-back">Start again</button>`;
  }
  showSheet(`<div class="row between"><b>Eaten out</b><button type="button" class="linkbtn" data-act="sheet-close">Close</button></div>${body}`);
}
function openEatoutSettings() {
  showSheet(`<div class="row between"><b>Key</b><button type="button" class="linkbtn" data-act="sheet-close">Close</button></div>
    <p class="small">Saved only on this phone.</p>
    <input id="eo-key" class="keyin" type="password" autocomplete="off" value="${esc(eoKey())}">
    <button type="button" class="btn" data-act="eo-key-save">Save</button>`);
}
async function eoAction(act, b) {
  if (act === 'eo-open') { openEatout(); return; }
  if (act === 'eo-settings') { openEatoutSettings(); return; }
  if (act === 'eo-key-save') {
    const k = cleanEatoutKey($('#eo-key') && $('#eo-key').value || '');
    try { if (k) localStorage.setItem(EO_LS.key, k); else localStorage.removeItem(EO_LS.key); } catch (e) {}
    openEatout();
    return;
  }
  if (act === 'eo-estimate') {
    eo.text = ($('#eo-text') && $('#eo-text').value || '').trim();
    eo.err = ''; eo.busy = true; openEatout();
    try { eo.est = await estimateEatout(eo.text, EO_PERSON, eoKey(), null, eoModel()); }
    catch (e) { eo.err = e.message || 'Something went wrong. Try again.'; }
    eo.busy = false;
    if (sheetOpt === 'eatout') openEatout();
    return;
  }
  if (act === 'eo-rm') { eo.est.items.splice(Number(b.dataset.i), 1); if (!eo.est.items.length) eo.est = null; openEatout(); return; }
  if (act === 'eo-back') { eo.est = null; openEatout(); return; }
  if (act === 'eo-log') {
    const res = addEatoutEntry(foodState(), todayStr(), eo.est);
    if (res.changed) { saveFood(res.state); toast('Meal logged'); eo.est = null; eo.text = ''; closeSheet(); renderFood(); }
    else toast(res.skip || 'Nothing to log');
  }
}

function exportData() {
  const blob = new Blob([JSON.stringify({
    prog, log, oldLog: oldLog(), food: load(LS.food, null), track: load(LS.track, null)
  })], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'margo-backup.json';
  a.click();
}
function importData() {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'application/json';
  inp.onchange = () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        if (d.prog) { prog = L.normaliseProg(d.prog); saveProg(); }
        if (Array.isArray(d.log)) { log = d.log; saveLog(); }
        if (Array.isArray(d.oldLog)) save(LS.oldLog, d.oldLog);
        if (d.food) save(LS.food, d.food);
        if (d.track) save(LS.track, d.track);
        toast('Backup restored');
        route();
      } catch (e) { toast('That file could not be read'); }
    };
    r.readAsText(f);
  };
  inp.click();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  if (act === 'start') startWorkout(b.dataset.key);
  else if (act === 'warm-done') { prog.active.step = 1; prog.active.warm = true; saveProg(); renderWorkout(); }
  else if (act === 'log-set') logSet();
  else if (act === 'edit-set') { editing = { slot: currentSlot() && currentSlot().id, index: Number(b.dataset.i) }; renderWorkout(); }
  else if (act === 'save-edit') saveEdit();
  else if (act === 'cancel-edit') { editing = null; renderWorkout(); }
  else if (act === 'delete-set') deleteSet(Number(b.dataset.i));
  else if (act === 'skip-ex') skipExercise();
  else if (act === 'prev-ex') prevExercise();
  else if (act === 'end-early') finishWorkout();
  else if (act === 'next-ex') {
    const ses = sessionOf(prog.active.key);
    prog.active.step = prog.active.step >= ses.exercises.length ? ses.exercises.length + 1 : prog.active.step + 1;
    editing = null;
    saveProg();
    renderWorkout();
  }
  else if (act === 'swap') {
    const ses = sessionOf(prog.active.key);
    const slot = ses.exercises[prog.active.step - 1];
    if ((prog.active.sets[slot.id] || []).length) { toast('Finish this exercise, or keep going'); return; }
    prog.active.swap[slot.id] = !prog.active.swap[slot.id];
    saveProg();
    renderWorkout();
  }
  else if (act === 'finish') finishWorkout();
  else if (act === 'play') playVideo(b);
  else if (act === 'closevid') closeVideo();
  else if (act === 'timer-skip') stopRest();
  else if (act === 'timer-add') { if (timer) { timer.end += Number(b.dataset.v) * 1000; save(LS.timer, timer); runTimer(); } }
  else if (act === 'meal') {
    const st = foodState();
    const meal = b.dataset.meal;
    const on = mealLogged(st, meal) === b.dataset.opt;
    const applied = applyFoodActions(st, [{ op: on ? 'unselect_option' : 'select_option', option: b.dataset.opt }], todayStr());
    if (applied.changed) saveFood(applied.state);
    renderFood();
  }
  else if (act === 'snack-on' || act === 'snack-off') {
    const op = act === 'snack-on' ? 'select_option' : 'unselect_option';
    const applied = applyFoodActions(foodState(), [{ op, option: b.dataset.opt }], todayStr());
    if (applied.changed) saveFood(applied.state);
    renderFood();
  }
  else if (act === 'save-track') {
    save(LS.track, { hip: ($('#hip') && $('#hip').value) || '', photos: ($('#photo-note') && $('#photo-note').value) || '' });
    toast('Saved on this phone');
  }
  else if (act === 'export') exportData();
  else if (act === 'import') importData();
  else if (act === 'sheet-close') closeSheet();
  else if (act.indexOf('eo-') === 0) eoAction(act, b);
});
document.addEventListener('click', e => { if (e.target && e.target.id === 'sheet') closeSheet(); });

function route() {
  const h = location.hash.replace(/^#\/?/, '') || 'home';
  const p = h.split('/')[0];
  const tab = { home: 'home', workout: 'home', food: 'food', guide: 'guide', history: 'home' }[p] || 'home';
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  if (p === 'workout') renderWorkout();
  else if (p === 'food') renderFood();
  else if (p === 'guide') renderGuide();
  else if (p === 'history') renderHistory();
  else renderToday();
  scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
if (timer && timer.end > Date.now()) runTimer(); else if (timer) { timer = null; localStorage.removeItem(LS.timer); }

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
})();
