// Run picker component. <div class="runpicker"></div> shows the areas of the practice project.
// Tick areas as they would be on a ticket, and see the run that select_run.py would choose.
// The numbers belong to practice/src/test/resources/features. Update them when the pack changes.
(() => {
  const AREAS = [['Navigation', 2, 0], ['Search', 3, 1], ['Catalogue', 4, 0], ['Product', 3, 0], ['Cart', 5, 2],
    ['Checkout', 2, 1], ['Account', 4, 1], ['Contact', 2, 0], ['Rentals', 0, 0], ['Chekout (misspelt)', null, 0]];
  const CORE = 5, ALL = 25;

  function run(ticked) {
    const unknown = ticked.filter(a => a[1] === null), empty = ticked.filter(a => a[1] === 0);
    if (!ticked.length) return ['The whole pack', 'The ticket names no area.', ALL];
    if (unknown.length) return ['The whole pack', 'Unknown area. One is enough, even next to a known one.', ALL];
    if (empty.length) return ['The whole pack', 'Rentals has no scenarios. Nobody tests it: check it by hand.', ALL];
    const inside = ticked.reduce((sum, a) => sum + a[1], 0), shared = ticked.reduce((sum, a) => sum + a[2], 0);
    return ['The areas on the ticket, plus the core',
      inside + ' in the areas + ' + CORE + ' in the core - ' + shared + ' that are in both.', inside + CORE - shared];
  }

  document.querySelectorAll('.runpicker').forEach(box => {
    const boxes = AREAS.map(area => {
      const label = document.createElement('label');
      const input = Object.assign(document.createElement('input'), { type: 'checkbox' });
      label.append(input, ' ' + area[0]);
      box.append(label);
      return input;
    });
    const out = document.createElement('p');
    out.setAttribute('role', 'status');
    box.append(out);
    const show = () => {
      const [what, why, expected] = run(AREAS.filter((_, i) => boxes[i].checked));
      out.replaceChildren(Object.assign(document.createElement('strong'), { textContent: what + '. ' }),
        why + ' Expected: ' + expected + ' of ' + ALL + '.');
    };
    boxes.forEach(input => input.addEventListener('change', show));
    show();
  });
})();
