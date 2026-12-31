// Mixed review: loads the quiz questions from all lesson pages and shows eight at random.
(async () => {
  const box = document.getElementById('review');
  const score = document.getElementById('score');
  const again = document.getElementById('again');
  let pool = [];
  try {
    const pages = await Promise.all(box.dataset.lessons.split(' ').map(async f => {
      const r = await fetch('lessons/' + f);
      if (!r.ok) throw new Error(f);
      return [f, new DOMParser().parseFromString(await r.text(), 'text/html')];
    }));
    pool = pages.flatMap(([f, d]) => [...d.querySelectorAll('.q')]
      .filter(q => !/From lesson \d+:/.test(q.textContent)).map(q => [f, q]));
  } catch {
    box.textContent = 'The questions could not be loaded. This page works on the website, but not when you open it as a local file.';
    again.hidden = true;
    return;
  }
  const draw = () => {
    const bag = [...pool];
    let answered = 0, right = 0;
    score.textContent = '';
    box.replaceChildren();
    for (let i = 1; i <= 8 && bag.length; i++) {
      const [file, src] = bag.splice(Math.floor(Math.random() * bag.length), 1)[0];
      const q = document.importNode(src, true);
      const p = q.querySelector('p');
      p.innerHTML = p.innerHTML.replace(/^\d+\./, i + '.');
      window.initQuiz(q);
      const link = document.createElement('a');
      link.href = 'lessons/' + file;
      link.textContent = 'Go to lesson ' + Number(file.slice(0, 4));
      link.hidden = true;
      q.append(link);
      q.addEventListener('answered', e => {
        answered++;
        if (e.detail.right) right++;
        link.hidden = false;
        score.textContent = right + ' of ' + answered + ' right on the first try.';
      });
      box.append(q);
    }
  };
  again.addEventListener('click', () => { draw(); scrollTo(0, 0); });
  draw();
})();
