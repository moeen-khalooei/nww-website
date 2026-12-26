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
  const last = steps.length - 1;
  let index = 0;
  let interval = null;

  function pause() {
    clearInterval(interval);
    interval = null;
    play.setAttribute('aria-pressed', 'false');
    play.textContent = 'پخش خودکار';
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
    next.querySelector('span').textContent = i === last ? 'بازگشت به آغاز' : 'مرحلهٔ بعد';
    next.classList.toggle('restart', i === last);
    if (i === last) pause();
  }

  steps.forEach((step, i) => {
    step.addEventListener('click', () => { pause(); show(i); });
    step.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const target = {ArrowLeft:i+1, ArrowRight:i-1, Home:0, End:last}[e.key];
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
    play.textContent = 'توقف پخش';
    interval = setInterval(() => show(index + 1), 8000);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  show(0);
  return pause;
})();
// These six fictional groups never feed the separate national report.
(() => {
  const demo = document.getElementById('demo');
  const get = id => demo.querySelector('#' + id);
  const national = demo.querySelector('.national');
  if (national) {
    demo.querySelector('.dash').after(national);
    if (!document.querySelector('meta[name="nww-public-weekly"]')) {
      national.querySelector('.status').textContent = 'آرشیو · ۲۱ تا ۲۷ آذر ۱۴۰۵ · اتصال زنده فعال نیست';
    }
  }

  // The series contains six earlier days and day seven at 21:00.
  const groups = [
    {id:'N-01', region:'north',   eligible:22, series:[17,18,19,19,20,20,21], at18:18, profile:'complete'},
    {id:'N-02', region:'north',   eligible:14, series:[9,10,10,12,12,13,12],  at18:10, profile:'partial'},
    {id:'C-01', region:'central', eligible:18, series:[13,14,14,15,16,16,18], at18:18, profile:'complete', confirmed18:true},
    {id:'C-02', region:'central', eligible:16, series:[9,10,11,12,13,13,14],  at18:12, profile:'complete'},
    {id:'S-01', region:'south',   eligible:20, series:[11,12,13,14,14,15,16], at18:13, profile:'partial'},
    {id:'S-02', region:'south',   eligible:10, series:[4,5,5,6,6,7,8],        at18:6,  profile:'missing'}
  ];
  const labels = {complete:'کامل', partial:'ناقص', missing:'فاقد شناسنامه'};
  const number = new Intl.NumberFormat('fa-IR', {maximumFractionDigits:1});
  const fmt = number.format;
  const percent = n => fmt(n) + '٪';
  const ratio = (n, total) => fmt(n) + ' / ' + fmt(total);
  const region = get('region'), slot = get('slot');

  function drawChart(values, time) {
    const text = 'شش روز گذشته و روز هفتم تا ساعت ' + time;
    get('chart-explanation').textContent = text;
    get('chart').setAttribute('aria-label', 'پوشش گزارش‌دهی، ' + text + '، به‌ترتیب ' + values.map(percent).join('، '));
    get('plot').replaceChildren(...values.map((value, i) => {
      const cell = document.createElement('div');
      cell.className = 'barcell';
      cell.style.setProperty('--level', value + '%');
      const bar = document.createElement('div');
      bar.className = 'bar';
      const label = document.createElement('span');
      label.className = 'barval';
      label.textContent = percent(value);
      const day = document.createElement('span');
      day.className = 'day';
      day.textContent = 'روز ' + fmt(i + 1);
      cell.append(bar, label, day);
      return cell;
    }));
  }

  function renderDemo() {
    const active = groups.filter(g => region.value === 'all' || g.region === region.value);
    const evening = slot.value === '21';
    const reports = g => evening ? g.series[6] : g.at18;
    const skipReminder = g => evening && g.at18 === g.eligible && g.confirmed18;
    const sum = field => active.reduce((total, g) => total + field(g), 0);
    const eligible = sum(g => g.eligible);
    const reported = sum(reports);
    const profiles = active.filter(g => g.profile === 'complete').length;
    const trend = Array.from({length:7}, (_, day) =>
      100 * (day === 6 ? reported : sum(g => g.series[day])) / eligible
    );
    get('continuity').textContent = percent(trend[6]);
    get('operators').textContent = fmt(eligible);
    get('pending').textContent = fmt(eligible - reported);
    get('profiles').textContent = ratio(profiles, active.length);
    drawChart(trend, slot.selectedOptions[0].textContent);

    get('rows').replaceChildren(...active.map(group => {
      const row = document.createElement('tr');
      const name = document.createElement('th');
      name.scope = 'row';
      name.dir = 'ltr';
      name.translate = false;
      name.textContent = group.id;
      row.append(name);
      const count = row.insertCell();
      count.dir = 'ltr';
      count.textContent = ratio(reports(group), group.eligible);
      const profile = document.createElement('span');
      profile.className = 'profile ' + group.profile;
      profile.textContent = labels[group.profile];
      row.insertCell().append(profile);
      const action = row.insertCell();
      if (skipReminder(group)) action.textContent = 'حذف یادآوری دوم';
      else action.textContent = reports(group) === group.eligible ? 'تکمیل شده' : 'نیازمند پیگیری';
      return row;
    }));

    const skipped = active.filter(skipReminder).length;
    let note = 'برای ' + fmt(reported) + ' عضویت از ' + fmt(eligible) + ' عضویت واجد شرایط، گزارش ثبت شده است. ';
    if (!evening) note += 'اگر همهٔ اعضای واجد شرایط یک گروه گزارش داده باشند و ارسال پیام ساعت ۱۸ تأیید شود، یادآوری ساعت ۲۱ آن گروه حذف می‌شود.';
    else if (skipped) note += 'یادآوری ساعت ۲۱ برای ' + fmt(skipped) + ' گروه حذف شد چون همهٔ گزارش‌ها تا ساعت ۱۸ ثبت و ارسال پیام آن نوبت تأیید شده بود.';
    else note += 'در این منطقه هیچ گروهی شرایط حذف یادآوری ساعت ۲۱ را نداشت.';
    get('reminder-note').textContent = note;
  }
  region.addEventListener('change', renderDemo);
  slot.addEventListener('change', renderDemo);
  renderDemo();
})();
