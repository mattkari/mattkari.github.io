// Rule checker component. Put <div class="rulecheck" data-id="WAIT-1"></div> on a page.
// It checks the FORM of a rule (keyword, reason, source, check), never whether the rule is true.
(() => {
  const KEYWORD = /\b(MUST NOT|MUST|SHOULD NOT|SHOULD|MAY)\b/g;
  const VAGUE = /\b(try|properly|appropriate(?:ly)?|good|bad|clean|nice|generally|usually|correctly|where possible|if possible|as needed)\b/i;
  const OFFICIAL = [
    ['playwright.dev', '/java/'], ['cucumber.io', '/docs/'], ['github.com', '/cucumber/'],
    ['raw.githubusercontent.com', '/cucumber/'], ['docs.junit.org', '/'], ['google.github.io', '/'],
    ['www.rfc-editor.org', '/'], ['maven.apache.org', '/'], ['docs.gitlab.com', '/']
  ];
  const words = s => s.trim().split(/\s+/).filter(Boolean).length;

  function checkSource(s) {
    if (/^team choice$/i.test(s)) return [true, 'Source: marked as Team choice.'];
    let u;
    try { u = new URL(s); } catch { return [false, 'Source: paste one full link, or write Team choice.']; }
    const hit = OFFICIAL.some(([h, p]) => u.hostname === h && u.pathname.startsWith(p));
    if (hit) return [true, 'Source: on an official site. Open it and confirm it says what you claim.'];
    return [false, u.hostname === 'playwright.dev'
      ? 'Source: this is not the Java page. Use a playwright.dev/java/ link.'
      : 'Source: not one of the official sites for this document.'];
  }
  function check(v) {
    const n = (v.rule.match(KEYWORD) || []).length;
    const vague = v.rule.match(VAGUE);
    return [
      [n === 1, n === 1 ? 'Rule: exactly one keyword in capitals.'
        : n === 0 ? 'Rule: no keyword in capitals (MUST, MUST NOT, SHOULD, SHOULD NOT, MAY).'
        : 'Rule: ' + n + ' keywords. Split it into separate rules.'],
      [!vague && words(v.rule) > 3, vague ? 'Rule: "' + vague[0] + '" means something different to each reviewer.'
        : words(v.rule) > 3 ? 'Rule: no vague words found.' : 'Rule: say who or what must do it.'],
      [words(v.why) >= 5 && !/best practice|bad practice/i.test(v.why), words(v.why) < 5
        ? 'Why: name what goes wrong when the rule is broken.'
        : /best practice|bad practice/i.test(v.why) ? 'Why: "best practice" is not a reason. Name the failure.' : 'Why: a reason is given.'],
      checkSource(v.source.trim()),
      [words(v.check) >= 3, words(v.check) >= 3 ? 'Check: someone knows how to spot a violation.'
        : 'Check: say what a reviewer or tool looks for.']
    ];
  }
  const FIELDS = [['rule', 'Rule', 2], ['why', 'Why', 2], ['source', 'Source (link, or Team choice)', 0], ['check', 'Check', 2]];

  document.querySelectorAll('.rulecheck').forEach((box, i) => {
    const els = {};
    FIELDS.forEach(([key, label, rows]) => {
      const l = document.createElement('label');
      const f = document.createElement(rows ? 'textarea' : 'input');
      if (rows) f.rows = rows;
      f.id = l.htmlFor = 'rc' + i + '-' + key;
      f.name = key;
      l.textContent = label;
      els[key] = f;
      box.append(l, f);
    });
    const go = Object.assign(document.createElement('button'), { type: 'button', className: 'go', textContent: 'Check my rule' });
    const list = document.createElement('ul');
    list.setAttribute('role', 'status');
    const md = document.createElement('pre');
    md.hidden = true;
    box.append(go, list, md);
    go.addEventListener('click', () => {
      const v = Object.fromEntries(Object.entries(els).map(([k, e]) => [k, e.value]));
      const res = check(v);
      list.replaceChildren(...res.map(([ok, text]) => {
        const li = document.createElement('li');
        li.className = ok ? 'ok' : 'no';
        li.textContent = (ok ? '✓ ' : '✗ ') + text;
        return li;
      }));
      md.hidden = !res.every(r => r[0]);
      md.textContent = '### ' + (box.dataset.id || 'RULE-1') + '\n' + v.rule.trim() + '\n\n- Why: ' + v.why.trim()
        + '\n- Source: ' + v.source.trim() + '\n- Check: ' + v.check.trim() + '\n- Good / bad example: to add';
      if (!md.hidden) {
        try {
          const mine = JSON.parse(localStorage.getItem('myRules')) || {};
          mine[box.dataset.id] = md.textContent;
          localStorage.setItem('myRules', JSON.stringify(mine));
        } catch { /* storage unavailable: the rule is still shown */ }
      }
    });
  });
})();
