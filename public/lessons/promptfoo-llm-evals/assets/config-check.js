// Config checker component. Markup: <div class="rulecheck" data-id="EVAL-1" data-rows="9"> with a
// <script type="application/json"> list of checks: {re, yes, no, not?}. "not" means: must NOT match.
// It checks the FORM of the YAML only. The real test is running it with promptfoo.
(() => {
  document.querySelectorAll('.rulecheck').forEach((box, i) => {
    const checks = JSON.parse(box.querySelector('script').textContent);
    const label = Object.assign(document.createElement('label'), { textContent: box.dataset.label || 'Your YAML', htmlFor: 'cc' + i });
    const area = Object.assign(document.createElement('textarea'), { id: 'cc' + i, rows: Number(box.dataset.rows) || 9, spellcheck: false });
    area.setAttribute('autocapitalize', 'off');
    const go = Object.assign(document.createElement('button'), { type: 'button', className: 'go', textContent: 'Check my config' });
    const list = document.createElement('ul');
    list.setAttribute('role', 'status');
    box.append(label, area, go, list);
    const read = () => { try { return JSON.parse(localStorage.getItem('myConfigs')) || {}; } catch { return {}; } };
    area.value = read()[box.dataset.id] || '';
    go.addEventListener('click', () => {
      const text = area.value;
      const res = checks.map(c => {
        const ok = new RegExp(c.re, 'im').test(text) !== Boolean(c.not);
        return [ok && text.trim() !== '', ok ? c.yes : c.no];
      });
      res.push([!/\t/.test(text), /\t/.test(text) ? 'Tabs found. YAML allows only spaces for indentation.' : 'No tabs.']);
      list.replaceChildren(...res.map(([ok, t]) => Object.assign(document.createElement('li'), {
        className: ok ? 'ok' : 'no', textContent: (ok ? '✓ ' : '✗ ') + t
      })));
      if (text.trim() && res.every(r => r[0])) {
        try { localStorage.setItem('myConfigs', JSON.stringify({ ...read(), [box.dataset.id]: text })); } catch { /* storage unavailable */ }
      }
    });
  });
})();
