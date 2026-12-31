// Quiz component. Markup: <fieldset class="q"> with a <p> question and one <button> per option.
// Each button carries data-why (feedback text); the right one also has data-right.
// Fires a "answered" event on the fieldset for the first answer, with detail.right.
window.initQuiz = q => {
  const out = document.createElement('p');
  out.className = 'feedback';
  out.setAttribute('role', 'status');
  q.append(out);
  let first = true;
  q.querySelectorAll('button').forEach(b => {
    b.type = 'button';
    b.addEventListener('click', () => {
      const right = b.hasAttribute('data-right');
      q.querySelectorAll('button').forEach(x => x.classList.remove('no'));
      b.classList.add(right ? 'ok' : 'no');
      out.textContent = (right ? 'Right. ' : 'Not this one. ') + b.dataset.why;
      if (first) q.dispatchEvent(new CustomEvent('answered', { detail: { right } }));
      first = false;
    });
  });
};
document.querySelectorAll('.q').forEach(window.initQuiz);
