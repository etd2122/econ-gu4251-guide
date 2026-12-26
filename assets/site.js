// Flashcards (flashcards.html) and the exam checklist (exam.html).
{
  const key = location.pathname.split('/')[1] || 'site';
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(key + k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(key + k, JSON.stringify(v)); } catch {} };

  const card = document.getElementById('card');
  if (card && window.CARDS) {
    const $ = id => document.getElementById(id);
    const known = new Set(load(':known', []));
    let deck = [], i = 0, back = false;
    const show = () => {
      const c = deck[i];
      card.classList.toggle('back', back);
      card.disabled = !c;
      $('know').disabled = $('next').disabled = $('prev').disabled = !c;
      if (window.MathJax?.typesetClear) MathJax.typesetClear([card]);
      card.innerHTML = c ? `<span>${back ? c.back : c.front}</span><small>${back ? 'Click to see the front' : 'Click to flip'}</small>`
                         : '<span>All done here</span><small>Show known cards or pick another topic to keep going</small>';
      if (window.MathJax?.typesetPromise) MathJax.typesetPromise([card]);
      $('know').textContent = c && known.has(c.front) ? 'Mark as not known' : 'I know this';
      $('count').textContent = c ? `${i + 1} of ${deck.length}` : `${known.size} known`;
    };
    const build = () => {
      const t = $('topic').value;
      deck = CARDS.filter(c => (!t || c.topic === t) && ($('all').checked || !known.has(c.front)));
      i = 0; back = false; show();
    };
    const move = d => { if (deck.length) { i = (i + d + deck.length) % deck.length; back = false; show(); } };
    card.onclick = () => { back = !back; show(); };
    $('next').onclick = () => move(1);
    $('prev').onclick = () => move(-1);
    $('shuffle').onclick = () => {
      for (let a = deck.length - 1; a > 0; a--) { const b = Math.floor(Math.random() * (a + 1)); [deck[a], deck[b]] = [deck[b], deck[a]]; }
      i = 0; back = false; show();
    };
    $('know').onclick = () => {
      const f = deck[i].front;
      known.has(f) ? known.delete(f) : known.add(f);
      save(':known', [...known]);
      if (known.has(f) && !$('all').checked) { deck.splice(i, 1); if (i >= deck.length) i = 0; back = false; }
      show();
    };
    $('topic').onchange = $('all').onchange = build;
    addEventListener('keydown', e => {
      if (e.target.matches('select,input')) return;
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    });
    build();
  }

  const done = load(':review', {});
  document.querySelectorAll('.todo input').forEach(b => {
    b.checked = !!done[b.value];
    b.onchange = () => { done[b.value] = b.checked; save(':review', done); };
  });
  const open = document.getElementById('open');
  if (open) open.onclick = () => {
    const all = [...document.querySelectorAll('details')], show = all.some(d => !d.open);
    all.forEach(d => d.open = show);
    open.textContent = show ? 'Hide all answers' : 'Show all answers';
  };
}
