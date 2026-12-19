// Shows the rules saved by rule-check.js (localStorage key "myRules").
// <div class="myrules"> gets the full list; <li data-ex="ID"> gets a mark when that rule exists.
(() => {
  let mine = {};
  try { mine = JSON.parse(localStorage.getItem('myRules')) || {}; } catch { /* storage unavailable */ }
  document.querySelectorAll('[data-ex]').forEach(li => {
    if (mine[li.dataset.ex]) li.append(' ', Object.assign(document.createElement('span'), { className: 'done', textContent: '✓ rule written' }));
  });
  document.querySelectorAll('.myrules').forEach(box => {
    const all = Object.values(mine).join('\n\n');
    if (!all) { box.textContent = 'None yet. Finish the "Write one yourself" part of a lesson.'; return; }
    const pre = Object.assign(document.createElement('pre'), { textContent: all });
    const copy = Object.assign(document.createElement('button'), { type: 'button', className: 'go', textContent: 'Copy as Markdown' });
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(all); copy.textContent = 'Copied'; }
      catch { getSelection().selectAllChildren(pre); copy.textContent = 'Selected. Press Ctrl+C'; }
    });
    box.append(pre, copy);
  });
})();
