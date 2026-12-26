// Decision card component. Put <div class="rulecheck" data-id="PURPOSE-2"></div> on a page.
// It checks the FORM of a decision (one clear statement, reason, source, challenge), never whether it is right.
(() => {
  const VAGUE = /\b(try|properly|appropriate(?:ly)?|good|bad|clean|nice|generally|usually|correctly|where possible|if possible|as needed)\b/i;
  const TRUSTED = ['istqb.org', 'fca.org.uk', 'bankofengland.co.uk', 'playwright.dev', 'cucumber.io', 'github.com',
    'raw.githubusercontent.com', 'docs.gitlab.com', 'maven.apache.org', 'docs.junit.org', 'arxiv.org', 'doi.org',
    'cs.umd.edu', 'research.google', 'icst2022.vrain.upv.es', 'martinfowler.com', 'testing.googleblog.com', 'stevemcconnell.com', 'iso.org'];
  const words = s => s.trim().split(/\s+/).filter(Boolean).length;

  function checkSource(s) {
    if (/^team choice$/i.test(s)) return [true, 'Source: marked as Team choice.'];
    let u;
    try { u = new URL(s); } catch { return [false, 'Source: paste one full link, or write Team choice.']; }
    if (u.hostname === 'playwright.dev' && !u.pathname.startsWith('/java/')) {
      return [false, 'Source: this is not the Java page. Use a playwright.dev/java/ link.'];
    }
    const hit = TRUSTED.some(h => u.hostname === h || u.hostname.endsWith('.' + h));
    return [hit, hit ? 'Source: one of the sources of this course. Open it and confirm it says what you claim.'
      : 'Source: not one of the sources of this course.'];
  }
  function check(v) {
    const vague = v.decision.match(VAGUE);
    return [
      [words(v.decision) > 4 && !/\?/.test(v.decision), words(v.decision) > 4 && !/\?/.test(v.decision)
        ? 'Decision: a full statement.' : 'Decision: write a statement, not a topic or a question.'],
      [!vague, vague ? 'Decision: "' + vague[0] + '" means something different to each reader.' : 'Decision: no vague words found.'],
      [words(v.why) >= 5 && !/best practice/i.test(v.why), /best practice/i.test(v.why)
        ? 'Why: "best practice" is not a reason. Name what goes wrong without it.'
        : words(v.why) >= 5 ? 'Why: a reason is given.' : 'Why: name what goes wrong without it.'],
      checkSource(v.source.trim()),
      [words(v.challenge) >= 4, words(v.challenge) >= 4 ? 'Challenge: an objection is written down.' : 'Challenge: write what a sceptical colleague would say.'],
      [words(v.answer) >= 5, words(v.answer) >= 5 ? 'Answer: you have a reply ready.' : 'Answer: write what you would say back.']
    ];
  }
  const FIELDS = [['decision', 'Decision', 2], ['why', 'Why', 2], ['source', 'Source (link, or Team choice)', 0],
    ['challenge', 'Strongest objection', 2], ['answer', 'Your answer', 2]];

  document.querySelectorAll('.rulecheck').forEach((box, i) => {
    const els = {};
    FIELDS.forEach(([key, label, rows]) => {
      const l = document.createElement('label');
      const f = document.createElement(rows ? 'textarea' : 'input');
      if (rows) f.rows = rows;
      f.id = l.htmlFor = 'dc' + i + '-' + key;
      f.name = key;
      l.textContent = label;
      els[key] = f;
      box.append(l, f);
    });
    const go = Object.assign(document.createElement('button'), { type: 'button', className: 'go', textContent: 'Check my decision' });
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
      md.textContent = '### ' + box.dataset.id + '\n' + v.decision.trim() + '\n\n- Why: ' + v.why.trim()
        + '\n- Source: ' + v.source.trim() + '\n- Objection: ' + v.challenge.trim() + '\n- Answer: ' + v.answer.trim();
      if (!md.hidden) {
        try {
          const mine = JSON.parse(localStorage.getItem('sanityDecisions')) || {};
          mine[box.dataset.id] = md.textContent;
          localStorage.setItem('sanityDecisions', JSON.stringify(mine));
        } catch { /* storage unavailable: the decision is still shown */ }
      }
    });
  });
})();
