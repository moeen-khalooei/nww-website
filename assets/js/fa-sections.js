'use strict';

// Anchor the role selector to the buildings in the field illustration.
(() => {
  const buttons = document.querySelectorAll('#ecosystem [data-actor]');
  const title = document.getElementById('actor-title');
  const copy = document.getElementById('actor-copy');
  const marker = document.getElementById('field-marker');
  const map = document.getElementById('isoscene');
  const positions = {
    village:[208,208], health:[455,94], core:[455,221],
    district:[419,326], company:[605,207], hq:[663,152]
  };

  function select(button) {
    for (const item of buttons) item.setAttribute('aria-pressed', String(button === item));
    title.textContent = button.querySelector('strong').textContent;
    copy.textContent = button.dataset.roleCopy;
    const [x, y] = positions[button.dataset.actor];
    marker.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
  }

  for (const button of buttons) {
    // A second pointer target on the map uses the same control and its accessible name.
    const spot = document.createElementNS(map.namespaceURI, 'circle');
    const [x, y] = positions[button.dataset.actor];
    spot.setAttribute('class', 'role-target');
    spot.setAttribute('cx', x);
    spot.setAttribute('cy', y);
    spot.setAttribute('r', ['company', 'hq'].includes(button.dataset.actor) ? 42 : 64);
    const hint = document.createElementNS(map.namespaceURI, 'title');
    hint.textContent = button.querySelector('strong').textContent;
    spot.append(hint);
    map.append(spot);
    spot.addEventListener('click', () => button.click());
    button.addEventListener('click', () => select(button));
    if (button.getAttribute('aria-pressed') === 'true') select(button);
  }
})();
// The router stops the walkthrough when the reader leaves this section.
const stopPlay = (() => {
  const root = document.getElementById('journey');
  const steps = [...root.querySelectorAll('[data-stage]')];
  const articles = root.querySelectorAll('.story-stage');
  const progress = root.querySelectorAll('#story-progress i');
  const previous = root.querySelector('#previous-stage');
  const next = root.querySelector('#next-stage');
  const play = root.querySelector('#play');
  const autoLabel = play.textContent;
  const nextLabel = next.querySelector('span').textContent;
  const {restart, stop} = {
    fa:{restart:'بازگشت به آغاز',stop:'توقف پخش'},
    en:{restart:'Restart',stop:'Pause'},
    ar:{restart:'العودة للبداية',stop:'إيقاف العرض'}
  }[document.documentElement.lang];
  const direction = document.documentElement.dir === 'rtl' ? 1 : -1;
  const last = steps.length - 1;
  let index = 0;
  let interval = null;

  function pause() {
    clearInterval(interval);
    interval = null;
    play.setAttribute('aria-pressed', 'false');
    play.textContent = autoLabel;
  }

  function show(i) {
    index = i;
    steps.forEach((step, n) => {
      step.setAttribute('aria-pressed', String(n === i));
      articles[n].hidden = n !== i;
      progress[n].classList.toggle('on', n <= i);
    });
    if (i === 0 && document.activeElement === previous) next.focus({preventScroll:true});
    previous.disabled = i === 0;
    next.querySelector('span').textContent = i === last ? restart : nextLabel;
    next.classList.toggle('restart', i === last);
    if (i === last) pause();
  }

  steps.forEach((step, i) => {
    step.addEventListener('click', () => { pause(); show(i); });
    step.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const target = {ArrowLeft:i+direction, ArrowRight:i-direction, Home:0, End:last}[e.key];
      if (target === undefined) return;
      e.preventDefault();
      const button = steps[(target + steps.length) % steps.length];
      button.focus();
      button.click();
    });
  });
  previous.addEventListener('click', () => { pause(); show(index - 1); });
  next.addEventListener('click', () => { pause(); show(index === last ? 0 : index + 1); });
  play.addEventListener('click', () => {
    if (interval !== null) { pause(); return; }
    if (index === last) show(0);
    play.setAttribute('aria-pressed', 'true');
    play.textContent = stop;
    interval = setInterval(() => show(index + 1), 8000);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  show(0);
  return pause;
})();
