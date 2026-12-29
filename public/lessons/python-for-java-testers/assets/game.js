// The game on the course pages: the map, tonight's task and the check button.
// On the website, game-browser.js keeps the progress and runs the tests in the browser.
// On the Pi, practice/game_web.py sets GAME_SERVER, and does both with the files in play/.
(async () => {
  const ROOT = new URL('..', import.meta.url);
  const link = path => new URL(path, ROOT).href;
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const server = async (path, body) => {
    const r = await fetch('/api/' + path, body && {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error);
    return data;
  };
  const browser = window.GAME_SERVER ? null : await import('./game-browser.js');
  const call = browser ? browser.call : server;
  const button = (text, action, plain) => {
    const b = el('button', { type: 'button', className: plain ? 'go plain' : 'go', textContent: text });
    b.addEventListener('click', action);
    return b;
  };

  const list = document.querySelector('ol.lessons');
  const own = document.querySelector('.passed')?.dataset.id; // this lesson's number
  if (!list && !own) return;
  let game = await call('game');
  const find = n => game.levels.find(l => l.level === n);

  const board = el('section', { className: 'game' });
  const map = el('div', { className: 'map' });
  const score = el('p', { className: 'soft' });
  const task = el('div', { className: 'task' });
  const message = el('p', { className: 'message' });
  message.setAttribute('role', 'status');
  const output = el('pre', { hidden: true });
  if (list) {
    board.append(el('h2', { textContent: 'Your game' }),
      el('p', { textContent: "Solve a lesson's exercise to open the next level. Old exercises come back as boss fights " +
        'after 2, 7 and 21 days: you solve them again from memory.' +
        (browser ? ' Your code and your progress stay in this browser.' : '') }), score, map);
    list.previousElementSibling.before(board);
  } else {
    document.querySelector('details').before(board);
  }
  board.append(task, message, output);

  const run = async (path, body, waiting) => {
    board.querySelectorAll('button').forEach(b => { b.disabled = true; });
    message.textContent = waiting;
    output.hidden = true;
    try {
      const r = await call(path, body);
      game = r.game;
      message.textContent = '';
      draw();
      return r;
    } catch (e) {
      draw();
      message.textContent = !browser && e instanceof TypeError
        ? 'The game server does not answer. Start it again: uv run game_web.py' : e.message;
    }
  };

  const check = async () => {
    const boss = game.active.kind === 'boss';
    const r = await run('check', {}, browser && !browser.ready()
      ? 'Loading Python into your browser. The first check takes a while…' : 'Running your tests…');
    if (!r) return;
    output.textContent = r.output;
    output.hidden = false;
    if (!r.passed) {
      message.textContent = 'Not yet. Read the test output, change your code, and check again.';
      return;
    }
    const answer = async peeked => {
      const done = await run('check', { peeked }, 'Saving…');
      if (!done) return;
      if (!done.passed) message.textContent = 'Your code changed, and the tests fail now. Check again.';
      else if (boss) message.textContent = peeked ? 'This one goes to the boss. It returns in 2 days.' : 'Boss beaten!';
      else message.textContent = peeked ? 'Level assisted. Beat its boss tomorrow to clear it.' : 'Level cleared!';
    };
    message.textContent = 'All tests pass.';
    task.replaceChildren(
      el('p', { textContent: boss ? 'Did you open the sample answer or your old code?' : 'Did you open the sample answer?' }),
      button('No, I wrote it myself', () => answer(false)), ' ', button('Yes, I looked', () => answer(true), true));
  };

  const drawTask = () => {
    const now = game.active;
    const next = game.next;
    const name = t => (t.kind === 'boss' ? 'Boss fight ' : 'Level ') + Number(t.level) + ': ' + find(t.level).title;
    if (now && (list || now.level === own)) {
      const l = find(now.level);
      task.replaceChildren(
        el('h3', { textContent: name(now) }),
        now.kind === 'boss'
          ? el('p', { textContent: 'Solve it again from memory. Do not open the sample answer.' })
          : list ? el('p', {}, '1. Read ', el('a', { href: link(l.url), textContent: 'the lesson' }), '.') : '',
        ...(browser ? browser.editor(l.level) : [
          el('p', { textContent: 'Write your code in your editor, in ' + (l.files.length > 1 ? 'these files:' : 'this file:') }),
          el('ul', {}, ...l.files.map(f => el('li', {}, el('code', { textContent: f }))))]),
        el('p', { textContent: 'Goal: ' + l.goal + '.' }),
        button('Check my code', check));
      if (now.kind === 'boss') {
        task.append(' ', button('Give up', async () => {
          if (!confirm('Lose this fight? The boss returns in 2 days.')) return;
          if (await run('give-up', {}, 'Saving…')) message.textContent = 'The boss wins this time. It returns in 2 days.';
        }, true));
      }
    } else if (now) {
      task.replaceChildren(el('p', {}, 'You are playing ',
        el('a', { href: link(now.kind === 'boss' ? 'index.html' : find(now.level).url), textContent: name(now) }), '.'));
    } else if (next && (list || next.level === own && next.kind === 'level')) {
      task.replaceChildren(el('h3', { textContent: 'Next: ' + name(next) }),
        button(next.kind === 'boss' ? 'Fight the boss' : 'Start level ' + Number(next.level),
          () => run('start', {}, 'Setting up your files…')));
    } else if (next) {
      task.replaceChildren(el('p', {}, 'Next: ', el('a', { href: link('index.html'), textContent: name(next) }), '.'));
    } else {
      task.replaceChildren(el('p', { textContent: game.next_boss
        ? 'Nothing more tonight. Next boss: ' + game.next_boss + '.'
        : 'You won the game: 12 levels cleared, every boss beaten.' }));
    }
  };

  const drawMap = () => {
    const wins = game.levels.reduce((sum, l) => sum + l.wins, 0);
    const cleared = game.levels.filter(l => l.status === 'cleared').length;
    score.textContent = `${cleared} of ${game.levels.length} levels cleared, ` +
      `${wins} of ${game.levels.length * game.bosses} bosses won`;
    map.replaceChildren(...game.levels.map(l => {
      const active = game.active?.level === l.level;
      const next = game.next?.level === l.level;
      const word = active ? (game.active.kind === 'boss' ? 'boss fight' : 'playing')
        : next ? (game.next.kind === 'boss' ? 'boss waits' : 'next') : l.status === 'open' ? 'locked' : l.status;
      return el('a', { href: link(l.url), className: `tile ${l.status}${active || next ? ' now' : ''}` },
        el('strong', { textContent: Number(l.level) }),
        el('span', { className: 'name', textContent: l.title }),
        el('span', { className: 'state', textContent: word }),
        el('span', { className: 'pips', textContent: `Bosses ${l.wins}/${game.bosses}` }));
    }));
  };

  const draw = () => { if (list) drawMap(); drawTask(); };
  draw();
})();
