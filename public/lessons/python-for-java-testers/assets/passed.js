// Marks an exercise as passing. Stored only in this browser (localStorage key "pyPassed").
// <div class="passed" data-id="01"> gets a button; <li data-ex="01"> gets a mark on the index page.
(() => {
  let done = {};
  try { done = JSON.parse(localStorage.getItem('pyPassed')) || {}; } catch { /* storage unavailable */ }
  const mark = el => el.append(' ', Object.assign(document.createElement('span'), { className: 'done', textContent: '✓ test passing' }));
  document.querySelectorAll('[data-ex]').forEach(li => { if (done[li.dataset.ex]) mark(li); });
  document.querySelectorAll('.passed').forEach(box => {
    if (done[box.dataset.id]) { mark(box); return; }
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'go', textContent: 'My test passes' });
    b.addEventListener('click', () => {
      done[box.dataset.id] = true;
      try { localStorage.setItem('pyPassed', JSON.stringify(done)); } catch { /* storage unavailable */ }
      b.remove();
      mark(box);
    });
    box.append(b);
  });
})();
