/* The model uses one coordinate space for the platforms and flow paths. */
(() => {
  'use strict';
  const find = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const diagram = find('#hero-pyramid');
  const connectionLayer = find('#connections');
  const card = find('#hero-organization-card');
  const picker = find('#hero-actor-select');
  const back = find('#hero-camera-back');
  const motion = find('#hero-motion');
  const network = find('.network');
  const actors = all('#hero-pyramid [data-actor]');
  const flows = all('[data-flow-mode]');
  const caption = find('.route-note');
  const trace = find('#hero-actor-trace');
  const menu = find('#main-nav');
  const toggle = find('.menu-toggle');
  const more = menu.querySelector('details');
  const pages = all('main > section[id]');
  const homeTitle = document.title;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const svg = find('#isoscene');
  const fieldMotion = find('#motion');
  let paused = reduced.matches;
  let active = 'top';
  let trigger = picker;

  function svgNode(tag, attributes, parent) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  }

  const defs = svgNode('defs', {}, connectionLayer);
  // Each route uses anchors on the actual ledges. The return path stays
  // outside the architecture, leaving the central aisle for reports.
  const stages = [[393,345],[304,234],[198,118]];
  // [SVG path, anchor X, anchor Y], in the same units as the SVG viewBox.
  const routes = {
    report: [
      ['M613 82H729', 613,82],
      ['M648 181H668Q676 181 676 173Q676 165 684 165H729', 648,181],
      ['M681 283H686Q695 283 695 273V269Q695 259 705 259H729', 681,283],
      ['M679 380H688Q696 380 696 371V354Q696 345 705 345H729', 679,380],
      ['M602 443H729', 602,443]
    ],
    feedback: [
      ['M615 95H662Q676 95 676 110V141Q676 155 662 155H660Q648 155 648 174', 615,95],
      ['M650 194H675Q689 194 689 208V231Q689 244 676 244H674Q662 244 662 257V273', 650,194],
      ['M682 297H695Q709 297 709 312V321Q709 333 697 333H682Q670 333 670 346V368', 682,297],
      ['M729 466H594', 729,466]
    ],
    quarterly: [['M254 131H360Q377 131 377 114V104Q377 93 390 93', 377,112]],
    health: [['M228 371Q259 375 266 391Q271 404 292 404', 265,389]]
  };
  function marker(key) {
    const head = svgNode('marker', {
      id:'tip-'+key, viewBox:'0 0 14 14', refX:12, refY:7,
      markerWidth:15, markerHeight:15, markerUnits:'userSpaceOnUse', orient:'auto-start-reverse'
    }, defs);
    svgNode('path', {d:'M2 2L11 7L2 12', fill:'none', stroke:'var(--'+(key==='health'?'joint':key)+')',
      'stroke-width':4, 'stroke-linejoin':'round', 'stroke-linecap':'round'}, head);
  }
  marker('chain');
  for (const d of ['M205 166V180','M205 270V293']) {
    svgNode('path', {d, class:'side-route chain', 'marker-end':'url(#tip-chain)'}, connectionLayer);
  }
  for (const [mode, segments] of Object.entries(routes)) {
    marker(mode);
    for (const [path, x, y] of segments) drawPath(mode, path, x, y);
  }
  for (const [bottom, top] of stages) {
    drawPath('report', 'M500 '+bottom+'V'+top, 500, bottom, true);
    drawPath('feedback', 'M500 '+top+'V'+bottom, 500, top, true);
  }
  function drawPath(key, d, cx, cy, center = false) {
    const parent = svgNode('g', {
      class:center ? 'center-route' : 'side-route',
      'data-route':key
    }, connectionLayer);
    svgNode('path', {d, class:'underlay'}, parent);
    const line = svgNode('path', {d, class:'path', 'marker-end':'url(#tip-'+key+')'}, parent);
    if (key === 'health' || key === 'quarterly') line.setAttribute('marker-start','url(#tip-'+key+')');
    svgNode('path', {d, class:'pulse'}, parent);
    svgNode('circle', {cx, cy, r:center ? 11 : 8, class:'light'}, parent);
    svgNode('circle', {cx, cy, r:center ? 5 : 4, class:'junction'}, parent);
  }

  function setFlow(mode) {
    diagram.dataset.flow = mode;
    flows.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.flowMode === mode)));
    caption.hidden = mode === 'all';
    find('#flow-description').textContent = flowDescriptions[mode];
  }

  function ensureVisible() {
    if (active !== 'top') return;
    const rect = network.getBoundingClientRect();
    const offset = find('.masthead').offsetHeight + 8;
    if (rect.top < offset || rect.top > innerHeight * .38) {
      window.scrollBy({top:rect.top - offset, behavior:'instant'});
    }
  }

  function overview(restore = true) {
    const selected = !card.hidden;
    diagram.dataset.focus = 'overview';
    diagram.hidden = false;
    card.hidden = back.hidden = true;
    picker.value = 'overview';
    network.classList.remove('inspecting');
    actors.forEach(el => el.classList.remove('active', 'lit'));
    if (restore && selected) trigger.focus({preventScroll:true});
    syncMotion();
  }

  // Crops are defined in the original vector coordinate system. The selected
  // tier is rendered by reference so its zoomed view retains the same artwork.
  const boxes = {
    hq:'379 -5 242 159', company:'344 86 312 181',
    district:'311 185 378 200', village:'268 296 464 221'
  };
  function showArt(key) {
    const art = find('.selected-art');
    const source = find('#hero-pyramid [data-actor="'+key+'"]');
    art.replaceChildren();
    if (key === 'core') {
      art.append(source.querySelector('img').cloneNode());
    } else {
      const image = svgNode('svg', {viewBox:boxes[key] || '0 0 110 96'}, art);
      image.append(source.querySelector('use').cloneNode());
    }
  }
  function inspect(key, from) {
    if (key === 'overview') { overview(); return; }
    const data = organizationCards[key];
    if (!data) return;
    trigger = from;
    setFlow('all');
    diagram.dataset.focus = key;
    actors.forEach(el => el.classList.toggle('active', el.dataset.actor === key));
    picker.value = key;
    network.classList.add('inspecting');
    diagram.hidden = true;
    card.hidden = back.hidden = false;
    card.dataset.kind = data.group;
    showArt(key);
    find('#hero-actor-kind').textContent = data.kind;
    find('#hero-actor-title').textContent = data.title;
    find('#hero-actor-copy').textContent = data.copy;
    find('#hero-actor-context').textContent = data.context;
    const facts = card.querySelector('dl');
    facts.replaceChildren();
    for (const [label,value] of data.facts) {
      const term = document.createElement('dt');
      const definition = document.createElement('dd');
      term.textContent = label;
      definition.textContent = value;
      facts.append(term, definition);
    }
    const [start, end, arrow, interval] = organizationExchange[key];
    card.querySelector('.exchange').textContent = [start,arrow,end,'·',interval].join(' ');
    card.querySelector('details').open = false;
    const link = find('#hero-actor-more');
    link.textContent = data.more;
    link.href = data.link;
    trace.dataset.route = data.flow;
    if (from !== picker) back.focus({preventScroll:true});
    syncMotion();
    ensureVisible();
  }

  for (const el of actors) {
    el.addEventListener('click', () => inspect(el.dataset.actor, el));
    if (el.matches('[role="button"]')) el.addEventListener('keydown', e => {
      if (['Enter',' '].includes(e.key)) { e.preventDefault(); inspect(el.dataset.actor, el); }
    });
    const hover = on => {
      const key = el.dataset.actor;
      actors.filter(x => x.dataset.actor === key).forEach(x => x.classList.toggle('lit', on));
    };
    el.addEventListener('pointerenter', () => hover(true));
    el.addEventListener('pointerleave', () => hover(false));
    el.addEventListener('focus', () => hover(true));
    el.addEventListener('blur', () => hover(false));
  }
  picker.addEventListener('change', () => inspect(picker.value, picker));
  back.addEventListener('click', () => overview());
  card.addEventListener('click', e => {
    if (e.target === card || e.target.closest('.selected-art')) overview();
  });
  function chooseFlow(mode, focus = false) {
    const oldMode = diagram.dataset.flow;
    if (!card.hidden) overview(false);
    setFlow(mode === oldMode ? 'all' : mode);
    if (focus || mode === 'all') {
      find('[data-flow-mode="'+(mode === 'all' ? oldMode : mode)+'"]').focus({preventScroll:true});
    }
    ensureVisible();
  }
  flows.forEach(b => b.addEventListener('click', () => chooseFlow(b.dataset.flowMode)));
  trace.addEventListener('click', () => chooseFlow(trace.dataset.route, true));
  find('.quarterly').addEventListener('click', () => chooseFlow('quarterly', true));

  function syncMotion() {
    document.body.classList.toggle('paused', paused);
    fieldMotion.textContent = paused ? 'ادامهٔ حرکت' : 'توقف حرکت';
    fieldMotion.setAttribute('aria-pressed', String(paused));
    motion.setAttribute('aria-pressed', String(paused));
    motion.title = paused ? 'ادامه حرکت نمودار' : 'توقف حرکت نمودار';
    motion.setAttribute('aria-label', motion.title);
    diagram.classList.toggle('still', paused || active !== 'top' || document.hidden || !card.hidden || !inView);
    if (paused || active !== 'ecosystem' || document.hidden) svg.pauseAnimations?.();
    else svg.unpauseAnimations?.();
  }
  let inView = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncMotion();
    }).observe(network);
  }
  for (const control of [motion, fieldMotion]) {
    control.addEventListener('click', () => { paused = !paused; syncMotion(); });
  }
  reduced.addEventListener?.('change', e => { paused = e.matches; syncMotion(); });
  document.addEventListener('visibilitychange', syncMotion);

  function toggleMenu(open) {
    menu.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open ? 'بستن منوی اصلی' : 'باز کردن منوی اصلی');
    if (!open) more.open = false;
  }
  toggle.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!more.contains(e.target) || e.target.closest('a')) more.open = false;
    if (!toggle.contains(e.target) && (!menu.contains(e.target) || e.target.closest('a'))) toggleMenu(false);
  });
  menu.addEventListener('focusout', e => {
    if (!more.contains(e.relatedTarget)) more.open = false;
    if (!menu.contains(e.relatedTarget) && !toggle.contains(e.relatedTarget)) toggleMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (more.open) { more.open = false; more.querySelector('summary').focus(); }
    else if (menu.classList.contains('open')) { toggleMenu(false); toggle.focus(); }
    else if (active === 'top' && !card.hidden) overview();
    else if (active === 'top' && diagram.dataset.flow !== 'all') chooseFlow('all');
  });

  function focusPage() {
    const page = find('#'+active);
    page.tabIndex = -1;
    page.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  }
  function route(event) {
    const target = pages.find(el => '#'+el.id === location.hash)?.id || 'top';
    if (active !== target) {
      if (active === 'journey' && typeof stopPlay === 'function') stopPlay();
      if (active === 'top') { overview(false); setFlow('all'); }
    }
    active = target;
    const label = find('#' + active + ' .crumb span');
    document.title = label ? label.textContent + ' | NWW Intelligence' : homeTitle;
    pages.forEach(page => {
      page.hidden = page.id !== active;
    });
    find('.indicators').hidden = active !== 'top';
    menu.querySelectorAll('a').forEach(link => {
      if (link.hash === '#'+active) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    toggleMenu(false);
    syncMotion();
    if (event) focusPage();
  }
  find('.skip').addEventListener('click', e => {
    e.preventDefault();
    focusPage();
  });
  document.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (e.target.closest('a')?.getAttribute('href') === '#' + active) {
      e.preventDefault();
      focusPage();
    }
  });
  window.addEventListener('hashchange', route);
  picker.value = 'overview';
  setFlow('all');
  route();
  /* Count up only documented, dated aggregates; never simulate incoming live data. */
  const metricCounters=[...document.querySelectorAll("[data-count-target]")];
  const runningCounters=new Map();
  function countText(el,n){
    const digits=Number(el.dataset.countDecimals)||0;
    return new Intl.NumberFormat(document.documentElement.lang==="fa"?"fa-IR":"en-US",{minimumFractionDigits:digits,maximumFractionDigits:digits}).format(n)+(el.dataset.countSuffix||"");
  }
  function completeCounter(el){
    const token=runningCounters.get(el);if(token!==undefined)cancelAnimationFrame(token);
    runningCounters.delete(el);el.querySelector(".count-display").textContent=countText(el,Number(el.dataset.countTarget));el.dataset.counted="true";
  }
  function startCounter(el){
    if(el.dataset.counted||runningCounters.has(el))return;
    if(reduced.matches||paused){completeCounter(el);return}
    const out=el.querySelector(".count-display"),target=Number(el.dataset.countTarget),duration=1450;
    out.textContent=countText(el,0);
    let t0;
    function tick(now){
      if(reduced.matches||paused||document.hidden){completeCounter(el);return}
      if(t0===undefined)t0=now;
      const p=Math.min(1,(now-t0)/duration);
      out.textContent=countText(el,target*(1-Math.pow(1-p,3)));
      if(p<1)runningCounters.set(el,requestAnimationFrame(tick));else completeCounter(el);
    }
    runningCounters.set(el,requestAnimationFrame(tick));
  }
  const countObserver=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(entries=>{
   entries.forEach(entry=>{if(entry.isIntersecting){countObserver.unobserve(entry.target);startCounter(entry.target)}});
  },{threshold:.25}):null;
  metricCounters.forEach(el=>{if(countObserver)countObserver.observe(el);else if(!el.closest("[hidden]"))startCounter(el)});
  function finishActiveCounters(){if(reduced.matches||paused||document.hidden)for(const el of runningCounters.keys())completeCounter(el)}
  document.addEventListener("visibilitychange",finishActiveCounters);
  if(reduced.addEventListener)reduced.addEventListener("change",finishActiveCounters);
  motion.addEventListener("click",finishActiveCounters);
  if(!countObserver)window.addEventListener("hashchange",()=>metricCounters.filter(el=>!el.closest("[hidden]")).forEach(startCounter));

})();
