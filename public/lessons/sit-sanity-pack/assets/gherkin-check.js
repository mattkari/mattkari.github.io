// Scenario checker component. <div class="rulecheck gherkin"></div> gets a text field for one Gherkin scenario.
// It checks the FORM: tags, title, number of steps, one action, wording. It never judges the content.
(() => {
  const STEP = /^\s*(Given|When|Then|And|But|\*)\s+(.+)$/;
  const UI = /\b(click|press|enter|fill|scroll|select|button|field|drop-?down|checkbox|browser|url|xpath|css)\b/i;
  const TECH = /\b(wait|sleep|screenshot|trace)\b|\d+ seconds?/i;

  function check(text) {
    const lines = text.split('\n');
    const tags = text.match(/@[\w-]+/g) || [];
    const title = (text.match(/^\s*(?:Scenario|Example):\s*(.*)$/m) || [])[1] || '';
    let kind = '';
    const steps = lines.map(l => l.match(STEP)).filter(Boolean).map(([, word, rest]) => {
      if (/Given|When|Then/.test(word)) kind = word;
      return { kind, rest, plain: rest.replace(/"[^"]*"/g, '') };
    });
    const count = k => steps.filter(s => s.kind === k).length;
    const bad = re => steps.find(s => re.test(s.plain));
    const ui = bad(UI), tech = bad(TECH), joined = bad(/\band\b/i);
    const scenarios = (text.match(/^\s*(Scenario|Example)( Outline)?:/gm) || []).length;
    return [
      [scenarios === 1, scenarios === 1 ? 'One scenario.' : 'Found ' + scenarios + ' scenarios. Write exactly one.'],
      [tags.includes('@sanity') && /@sanity-stage[12]\b/.test(text) && /@S\d+\b/.test(text), 'Tags: the pack (@sanity), the stage (@sanity-stage1 or 2) and the ID (such as @S08).'],
      [title.split(/\s+/).length > 3 && !/^(test|check|verify)\b/i.test(title), 'Title: names the result, and does not start with test, check or verify.'],
      [steps.length >= 3 && steps.length <= 5, steps.length + ' steps. Aim for 3 to 5.'],
      [count('When') === 1, count('When') + ' action steps (When). Aim for 1.'],
      [count('Then') >= 1 && count('Then') <= 3, count('Then') + ' checks (Then). Aim for 1 to 3.'],
      [!ui, ui ? 'Describes the screen: "' + ui.rest + '". Say what the user wants.' : 'No clicks or fields.'],
      [!tech, tech ? 'Belongs in code or hooks: "' + tech.rest + '".' : 'No waiting, screenshots or traces.'],
      [!joined, joined ? 'Two things in one step: "' + joined.rest + '".' : 'No joined steps.']
    ];
  }

  document.querySelectorAll('.gherkin').forEach((box, i) => {
    const label = Object.assign(document.createElement('label'), { textContent: 'Your scenario', htmlFor: 'gk' + i });
    const area = Object.assign(document.createElement('textarea'), { id: 'gk' + i, rows: 9, spellcheck: false });
    const go = Object.assign(document.createElement('button'), { type: 'button', className: 'go', textContent: 'Check my scenario' });
    const list = document.createElement('ul');
    list.setAttribute('role', 'status');
    box.append(label, area, go, list);
    go.addEventListener('click', () => list.replaceChildren(...check(area.value).map(([ok, text]) =>
      Object.assign(document.createElement('li'), { className: ok ? 'ok' : 'no', textContent: (ok ? '✓ ' : '✗ ') + text }))));
  });
})();
