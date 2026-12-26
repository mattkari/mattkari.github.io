// Shortlist checker component. <div class="rulecheck shortlist" data-inventory="../practice/inventory/"></div>
// Reads scenarios.csv and model/decisions.csv, and checks a list of test IDs against them.
// It names the criterion to look at again, never the right answer.
(() => {
  const HINT = {
    RISK: 'C2: what does its journey score?', C1: 'C1: would its failure stop testing?',
    C4: 'C4: does a better test already cover this?', C5: 'C5: is this one main path, or a variation?',
    C6: 'C6: read the title again. What does a pass prove?', C8: 'C8: compare its history with the triage log.',
    C9: 'C9: could it run alone?', C10: 'C10: how much of the ten minutes does it use?'
  };
  const csv = text => {
    const [head, ...rows] = text.trim().split('\n').map(line =>
      [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map(m => m[1].replace(/^"|"$/g, '').replaceAll('""', '"')));
    return rows.map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
  };
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');

  document.querySelectorAll('.shortlist').forEach(async (box, i) => {
    const load = async f => {
      const r = await fetch(box.dataset.inventory + f);
      if (!r.ok) throw new Error(f);
      return csv(await r.text());
    };
    let tests, model;
    try {
      [tests, model] = await Promise.all([load('scenarios.csv'), load('model/decisions.csv')]);
    } catch {
      box.textContent = 'The checker could not load the inventory. It works on the website, but not when you open this page as a local file.';
      return;
    }
    const byId = Object.fromEntries(tests.map(t => [t.id, t]));
    const verdict = Object.fromEntries(model.map(m => [m.id, m]));
    const critical = [...new Set(model.filter(m => m.decision === 'in').map(m => m.journey))];
    const label = Object.assign(document.createElement('label'), { textContent: 'Your test IDs, for example T01, T03', htmlFor: 'sl' + i });
    const area = Object.assign(document.createElement('textarea'), { id: 'sl' + i, rows: 3, spellcheck: false });
    try { area.value = localStorage.getItem('sanityShortlist') || ''; } catch { /* storage unavailable */ }
    const go = Object.assign(document.createElement('button'), { type: 'button', className: 'go', textContent: 'Check my shortlist' });
    const list = document.createElement('ul');
    list.setAttribute('role', 'status');
    box.append(label, area, go, list);
    go.addEventListener('click', () => {
      try { localStorage.setItem('sanityShortlist', area.value); } catch { /* storage unavailable */ }
      const ids = [...new Set([...area.value.matchAll(/T?(\d+)\b/gi)].map(m => 'DEMO-T' + m[1].padStart(2, '0')))];
      const known = ids.filter(id => byId[id]);
      const seconds = known.reduce((sum, id) => sum + Number(byId[id].run_time_s), 0);
      const covered = new Set(known.filter(id => verdict[id].decision === 'in').map(id => verdict[id].journey));
      const missing = critical.filter(j => !covered.has(j));
      const res = [
        [known.length >= 10 && known.length <= 15, plural(known.length, 'test') + '. The limit is 10 to 15.'],
        [known.length > 0 && seconds < 600, Math.floor(seconds / 60) + ' min ' + seconds % 60 + ' s. The limit is 10 minutes.'],
        ...ids.filter(id => !byId[id]).map(id => [false, id + ' is not in the inventory.']),
        ...known.filter(id => verdict[id].decision === 'out').map(id => [false, id + ' ' + byId[id].scenario + '. ' + HINT[verdict[id].stopped_by]]),
        [missing.length === 0, missing.length ? 'No convincing test yet for ' + plural(missing.length, 'journey') + ': ' + missing.join(', ') + '.' : 'Every journey in the model answer has a test.']
      ];
      list.replaceChildren(...res.map(([ok, text]) => Object.assign(document.createElement('li'), {
        className: ok ? 'ok' : 'no', textContent: (ok ? '✓ ' : '✗ ') + text
      })));
    });
  });
})();
