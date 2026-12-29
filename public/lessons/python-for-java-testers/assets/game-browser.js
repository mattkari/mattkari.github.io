// The website version of the game: rules, progress and code boxes. game-worker.js runs the tests.
// The rules are the same as in practice/game.py. Progress is stored only in this browser.
const GAPS = [2, 7, 21]; // days after clearing a level
const RETRY = 2; // days until a lost boss returns
const LIMIT = 30; // seconds for one check
const r = await fetch(new URL('exercises.json', import.meta.url));
const { shared, levels: LEVELS } = await r.json();
const NUMBERS = Object.keys(LEVELS).sort();

// --- Storage ---

const memory = {}; // used when the browser refuses storage
const read = (key, empty) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? empty; } catch { return memory[key] ?? empty; }
};
const write = (key, value) => {
  memory[key] = value;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
};
const load = () => read('pyGame', { levels: {}, active: null, last_fight: null });
const save = state => write('pyGame', state);
const drafts = () => read('pyGameCode', {});
const codeOf = n => Object.fromEntries(
  LEVELS[n].files.map(f => [f.path, drafts()[n]?.[f.path] ?? f.start]));

// --- Rules ---

const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
const after = (day, days) => {
  const [y, m, d] = day.split('-').map(Number);
  return iso(new Date(y, m - 1, d + days));
};

export const nextTask = (state, today) => {
  if (state.last_fight !== today) { // one boss per evening at most
    const due = Object.entries(state.levels).filter(([, l]) => l.due && l.due <= today)
      .map(([n, l]) => `${l.due} ${n}`).sort();
    if (due.length) return { kind: 'boss', level: due[0].split(' ')[1] };
  }
  const level = NUMBERS.find(n => !state.levels[n]);
  return level ? { kind: 'level', level } : null;
};

const nextBoss = (state, today) => {
  const dates = Object.values(state.levels).map(l => l.due).filter(Boolean).sort();
  if (!dates.length) return null;
  return dates[0] > after(today, 1) ? dates[0] : after(today, 1);
};

export const recordLevel = (state, n, peeked, today) => {
  state.levels[n] = { status: peeked ? 'assisted' : 'cleared', wins: 0, due: after(today, peeked ? 1 : GAPS[0]) };
  state.active = null;
};

export const recordFight = (state, n, won, today) => {
  const l = state.levels[n];
  if (!won) {
    l.due = after(today, RETRY);
  } else if (l.status === 'assisted') { // this win clears the level, then the normal bosses follow
    l.status = 'cleared';
    l.due = after(today, GAPS[0]);
  } else {
    l.wins += 1;
    l.due = l.wins < GAPS.length ? after(today, GAPS[l.wins] - GAPS[l.wins - 1]) : null;
  }
  state.last_fight = today;
  state.active = null;
};

// --- The judge ---

let worker = null;
let loaded = false;
export const ready = () => loaded;

const judge = n => new Promise((resolve, reject) => {
  let timer;
  const stop = error => {
    clearTimeout(timer);
    worker.terminate(); // the only way to end an endless loop
    worker = null;
    loaded = false;
    reject(new Error(error));
  };
  const startClock = () => {
    timer = setTimeout(() => stop(`Stopped after ${LIMIT} seconds. Do you have an endless loop?`), LIMIT * 1000);
  };
  worker ??= new Worker(new URL('game-worker.js', import.meta.url), { type: 'module' });
  worker.onerror = () => stop('Python could not be loaded. Check your connection, then try again.');
  worker.onmessage = ({ data }) => {
    if (data.ready) {
      loaded = true;
      startClock();
    } else if (data.error) {
      stop(data.error);
    } else {
      clearTimeout(timer);
      resolve(data);
    }
  };
  if (loaded) startClock();
  const { tests, files, needed } = LEVELS[n];
  worker.postMessage({
    level: n, needed,
    files: { ...shared, ...tests, ...codeOf(n) },
    original: Object.fromEntries(files.map(f => [f.path, f.start])),
  });
});

// --- What game.js uses ---

const view = (state, today) => ({
  levels: NUMBERS.map(n => ({
    level: n, title: LEVELS[n].title, url: LEVELS[n].url, goal: LEVELS[n].goal,
    ...(state.levels[n] ?? { status: 'open', wins: 0, due: null }),
  })),
  bosses: GAPS.length,
  active: state.active,
  next: state.active ? null : nextTask(state, today),
  next_boss: nextBoss(state, today),
});

export const call = async (path, body) => {
  const today = iso(new Date());
  let result = {};
  if (path === 'check') {
    const task = load().active;
    if (!task) throw new Error('The game has moved on. Reload the page.');
    result = await judge(task.level);
    const state = load(); // another tab may have changed it during the check
    if (state.active?.level !== task.level) throw new Error('The game has moved on. Reload the page.');
    if (result.passed && body.peeked !== undefined) {
      if (task.kind === 'boss') recordFight(state, task.level, !body.peeked, today);
      else recordLevel(state, task.level, body.peeked, today);
      save(state);
    }
  } else if (path === 'start') {
    const state = load();
    const task = state.active ? null : nextTask(state, today);
    if (task) {
      const code = drafts();
      delete code[task.level]; // a boss starts from the original file
      write('pyGameCode', code);
      state.active = task;
      save(state);
    }
  } else if (path === 'give-up') {
    const state = load();
    if (state.active?.kind === 'boss') {
      recordFight(state, state.active.level, false, today);
      save(state);
    }
  }
  const game = view(load(), today);
  return path === 'game' ? game : { ...result, game };
};

const keys = e => {
  const box = e.target;
  if (e.key === 'Escape') { box.dataset.leave = 'yes'; return; } // Escape, then Tab, leaves the box
  if (e.key === 'Tab' && !e.shiftKey && !box.dataset.leave) {
    e.preventDefault();
    box.setRangeText('    ', box.selectionStart, box.selectionEnd, 'end');
  } else if (e.key === 'Enter' && !e.isComposing) {
    const line = box.value.slice(0, box.selectionStart).split('\n').pop();
    e.preventDefault();
    box.setRangeText('\n' + line.match(/^ */)[0] + (/:\s*$/.test(line) ? '    ' : ''),
      box.selectionStart, box.selectionEnd, 'end');
  } else {
    if (e.key !== 'Tab') delete box.dataset.leave;
    return;
  }
  box.dispatchEvent(new Event('input'));
};

export const editor = n => {
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const nodes = [make('p', { textContent: 'Write your code here. Tab indents. Press Escape, then Tab, to leave the box.' })];
  for (const [path, text] of Object.entries(codeOf(n))) {
    const label = make('label', { textContent: path });
    const box = make('textarea', { value: text, spellcheck: false, autocapitalize: 'off', autocomplete: 'off' });
    box.setAttribute('autocorrect', 'off');
    const fit = () => { box.rows = Math.max(5, box.value.split('\n').length + 1); };
    box.addEventListener('input', () => {
      fit();
      const code = drafts();
      code[n] = { ...code[n], [path]: box.value };
      write('pyGameCode', code);
    });
    box.addEventListener('keydown', keys);
    fit();
    label.append(box);
    nodes.push(label);
  }
  for (const [path, text] of Object.entries(LEVELS[n].tests)) {
    const more = make('details', {});
    more.append(make('summary', { textContent: `Show ${path}` }), make('pre', { textContent: text }));
    nodes.push(more);
  }
  return nodes;
};
