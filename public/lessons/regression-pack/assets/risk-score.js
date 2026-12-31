// Risk score component. <div class="riskscore" data-journeys="Login|Search"></div> gets a table with
// likelihood and impact menus, and shows the score and the decision band of this course (a team choice).
(() => {
  const band = (l, i) => {
    const s = l * i;
    if (s >= 15) return 'Candidate for the core';
    if (s >= 8) return i === 5 ? 'Not a candidate by score, but discuss it' : 'In the pack, not in the core';
    return 'In the pack, not in the core';
  };
  document.querySelectorAll('.riskscore').forEach(box => {
    const table = document.createElement('table');
    const head = table.insertRow();
    ['Journey', 'Likelihood', 'Impact', 'Score', 'Decision'].forEach(t => head.append(Object.assign(document.createElement('th'), { textContent: t })));
    box.dataset.journeys.split('|').forEach(name => {
      const row = table.insertRow();
      row.insertCell().textContent = name;
      const menus = ['Likelihood', 'Impact'].map(kind => {
        const s = document.createElement('select');
        s.setAttribute('aria-label', kind + ' for ' + name);
        ['', 1, 2, 3, 4, 5].forEach(n => s.add(new Option(n || '-', n)));
        row.insertCell().append(s);
        return s;
      });
      const score = row.insertCell(), decision = row.insertCell();
      decision.setAttribute('role', 'status');
      menus.forEach(m => m.addEventListener('change', () => {
        const [l, i] = menus.map(x => Number(x.value));
        score.textContent = l && i ? l * i : '';
        decision.textContent = l && i ? band(l, i) : '';
      }));
    });
    const wide = Object.assign(document.createElement('div'), { className: 'wide' });
    wide.append(table);
    box.append(wide);
  });
})();
