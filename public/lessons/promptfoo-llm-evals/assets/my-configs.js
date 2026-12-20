// Marks the lessons on the index page whose "write it yourself" task is finished
// (saved by config-check.js, localStorage key "myConfigs").
(() => {
  let mine = {};
  try { mine = JSON.parse(localStorage.getItem('myConfigs')) || {}; } catch { /* storage unavailable */ }
  document.querySelectorAll('[data-ex]').forEach(li => {
    if (mine[li.dataset.ex]) li.append(' ', Object.assign(document.createElement('span'), { className: 'done', textContent: '✓ config written' }));
  });
})();
