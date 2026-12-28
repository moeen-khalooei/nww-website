// Current public figures and a separate, reviewed two-week Kurdistan report.
(() => {
  'use strict';
  const root = document.getElementById('demo');
  const get = id => document.getElementById('k-' + id);
  const panel = root.querySelector('.k-dashboard');
  const area = get('area'), sort = get('sort'), bars = get('bars');
  const slots = root.querySelectorAll('[data-slot]');
  const periods = ['current', 'previous'];
  const series = ['daily', 'at18', 'at21'];
  // Keep the approved district names as stable data keys across all locales.
  const archiveUrl=new URL('../data/kurdistan.json',document.currentScript.src);
  const lang=document.documentElement.lang.split('-')[0];
  const locale={fa:'fa-IR-u-ca-persian',ar:'ar-EG-u-ca-gregory-nu-arab',en:'en-GB'}[lang];
  const advance=document.documentElement.dir==='rtl'?'ArrowLeft':'ArrowRight';
  const districts={
    'بانه':     {en:'Baneh',      ar:'بانه'},
    'بیجار':    {en:'Bijar',      ar:'بيجار'},
    'دهگلان':   {en:'Dehgolan',   ar:'دهغلان'},
    'دیواندره': {en:'Divandarreh',ar:'ديواندره'},
    'سروآباد':  {en:'Sarvabad',   ar:'سروآباد'},
    'سقز':      {en:'Saqqez',     ar:'سقز'},
    'سنندج':    {en:'Sanandaj',   ar:'سنندج'},
    'قروه':     {en:'Qorveh',     ar:'قروه'},
    'مریوان':   {en:'Marivan',    ar:'مريوان'},
    'کامیاران': {en:'Kamyaran',   ar:'كامياران'}
  };
  const words={
    fa:{
      all:'کل کردستان',province:'کل کردستان',district:name=>'امور '+name,
      coverage:(n,total)=>n+' از '+total+' امور قابل مقایسه',
      baseline:rate=>'تداوم استان '+rate,
      noBase:'مبنای محاسبه برای این محدوده در دسترس نیست.',
      gap:n=>n+' نفرروز بدون ثبت فعالیت',equal:'، هم‌سطح استان',
      difference:(n,higher)=>'. تداوم این امور '+n+' واحد درصد '+(higher?'بالاتر':'پایین‌تر')+' از استان است.',
      continuity:'تداوم عملکرد',messages:'تعداد پیام',
      live:'به‌روز',delayed:'با تأخیر',saved:'نسخهٔ ذخیره‌شده',missing:'آمار در دسترس نیست',
      checking:'در حال بررسی…',waiting:'در انتظار پاسخ',
      published:time=>'انتشار '+time+' به وقت تهران',
      noData:'برای بررسی داده‌های ثبت‌شده، گزارش هفتگی آرشیو را انتخاب کنید.',
      provisional:'برآورد موقت',
      roster:'مبنای محاسبه، آخرین فهرست عضویت‌های فعال پس از حذف مدیران است. این فهرست برای تمام روزهای سپری‌شده از شنبه به کار می‌رود. با تغییر فهرست، برآورد روزهای قبل هم ممکن است تغییر کند.',
      census:'مبنای محاسبه آخرین فهرست تأییدشدهٔ اعضای واجد شرایط در گروه‌های قابل مقایسه است.',
      memberships:(n,total)=>n+' از '+total+' عضویت',
      days:(n,total)=>n+' از '+total+' روز مورد انتظار',
      full:rate=>rate+' از عضویت‌ها',
      volume:n=>'هفتهٔ قبل '+n+' پیام',
      output:place=>'خروجی هفتگی '+place,
      noChange:'بدون تغییر',
      change:(n,higher)=>n+' واحد درصد '+(higher?'رشد':'کاهش'),
      weeklyChange:change=>change+' در عضویت‌های دارای فعالیت',
      prior:rate=>'هفتهٔ قبل با همین فهرست اعضا، نسبت عضویت‌های دارای فعالیت '+rate+' بود.',
      active:(n,total)=>n+' از '+total+' عضویت فعال',
      lastDay:(date,rate)=>date+'، هفتهٔ قبل '+rate,
      point:(date,rate,previous)=>date+'، '+rate+'، هفتهٔ قبل '+previous,
      report:name=>'گزارش امور '+name,
      loading:'در حال دریافت گزارش کردستان…',
      failed:'گزارش کردستان در دسترس نیست. اتصال را بررسی کنید و دوباره تلاش کنید.',
      origin:date=>'منبع این گزارش، خروجی هفتگی ربات برای ۱۰ گروه آبفای کردستان و نسخهٔ پشتیبان پیام‌هاست. فهرست واجدان شرایط در '+date+' تهیه شده است. این گزارش آرشیوی با تغییر نمای جاری به‌روزرسانی نمی‌شود.'
    },
    ar:{
      all:'كل كردستان',province:'كردستان',district:name=>'دائرة '+name,
      coverage:(n,total)=>'تشمل المقارنة '+n+' من أصل '+total+' دوائر',
      baseline:rate=>'انتظام الإبلاغ في المحافظة '+rate,
      noBase:'لا تتوفر بيانات كافية لحساب النسبة في هذه المنطقة.',
      gap:n=>'أيام العضوية بلا نشاط مسجّل '+n,equal:'. النسبة مماثلة لنسبة المحافظة.',
      difference:(n,higher)=>'. نسبة الدائرة '+(higher?'أعلى':'أقل')+' من نسبة المحافظة بمقدار '+n+' نقطة مئوية.',
      continuity:'انتظام الإبلاغ',messages:'عدد الرسائل',
      live:'محدّث',delayed:'تأخّر التحديث',saved:'نسخة محفوظة',missing:'البيانات غير متاحة',
      checking:'جارٍ التحقق…',waiting:'في انتظار الرد',
      published:time=>'نُشرت البيانات في '+time+' بتوقيت طهران',
      noData:'اختر التقرير الأسبوعي من الأرشيف للاطّلاع على البيانات السابقة.',
      provisional:'تقدير أولي',
      roster:'يستند التقدير إلى أحدث قائمة للعضويات النشطة بعد استبعاد المشرفين. تُطبّق القائمة نفسها على جميع الأيام منذ السبت، لذا قد يتغيّر تقدير الأيام السابقة عند تحديثها.',
      census:'يستند التقدير إلى آخر قائمة معتمدة للأعضاء المؤهلين في المجموعات القابلة للمقارنة.',
      memberships:(n,total)=>n+' من أصل '+total+' عضوية',
      days:(n,total)=>n+' من أصل '+total+' يوم عضوية متوقع',
      full:rate=>rate+' من العضويات',
      volume:n=>'الأسبوع السابق '+n+' رسالة',
      output:place=>'نتائج الأسبوع في '+place,
      noChange:'دون تغيير',
      change:(n,higher)=>(higher?'زيادة':'انخفاض')+' بمقدار '+n+' نقطة مئوية',
      weeklyChange:change=>'نسبة العضويات النشطة · '+change,
      prior:rate=>'باستخدام قائمة الأعضاء نفسها، بلغت النسبة '+rate+' في الأسبوع السابق.',
      active:(n,total)=>'العضويات النشطة '+n+' من أصل '+total,
      lastDay:(date,rate)=>'الأسبوع السابق، '+date+' · '+rate,
      point:(date,rate,previous)=>date+'، '+rate+'، الأسبوع السابق '+previous,
      report:name=>'تقرير دائرة '+name,
      loading:'جارٍ تحميل تقرير كردستان…',
      failed:'تعذّر تحميل تقرير كردستان. تحقّق من الاتصال وأعد المحاولة.',
      origin:date=>'يعتمد هذا التقرير على الملخّص الأسبوعي الآلي لمجموعات شركة مياه كردستان العشر وعلى نسخة محفوظة من الرسائل. أُعدّت قائمة الأعضاء المؤهلين في '+date+'. تبقى أرقام الأرشيف ثابتة عند تحديث البيانات الحالية.'
    },
    en:{
      all:'All Kurdistan',province:'Kurdistan',district:name=>name+' district',
      coverage:(n,total)=>n+' of '+total+' districts comparable',
      baseline:rate=>'Provincial continuity '+rate,
      noBase:'There is no verified basis for calculating the rate in this area.',
      gap:n=>n+' member-day'+(n==='1'?'':'s')+' without recorded activity',
      equal:'. Continuity matches the provincial rate.',
      difference:(n,higher)=>'. Continuity is '+n+' percentage points '+(higher?'above':'below')+' the provincial rate.',
      continuity:'Reporting continuity',messages:'Messages',
      live:'Up to date',delayed:'Update delayed',saved:'Saved data',missing:'Data unavailable',
      checking:'Checking…',waiting:'Awaiting response',
      published:time=>'Published '+time+' Tehran time',
      noData:'Open the weekly archive to view past reports.',
      provisional:'Provisional estimate',
      roster:'The estimate uses the latest list of active memberships, excluding administrators. It applies the same list to each day since Saturday. Changes to the list may affect earlier estimates.',
      census:'The estimate uses the most recent verified list of eligible members in comparable groups.',
      memberships:(n,total)=>n+' of '+total+' memberships',
      days:(n,total)=>n+' of '+total+' expected member-days',
      full:rate=>rate+' of memberships',
      volume:n=>n+' message'+(n==='1'?'':'s')+' last week',
      output:place=>'Weekly results for '+place,
      noChange:'No change',
      change:(n,higher)=>(higher?'Up ':'Down ')+n+' percentage points',
      weeklyChange:change=>'Active share · '+change,
      prior:rate=>'Using the same membership list, the previous week’s share was '+rate+'.',
      active:(n,total)=>n+' of '+total+' memberships active',
      lastDay:(date,rate)=>'Previous week, '+date+' · '+rate,
      point:(date,rate,previous)=>date+', '+rate+', previous week '+previous,
      report:name=>name+' district report',
      loading:'Loading the Kurdistan report…',
      failed:'Could not load the Kurdistan report. Check your connection and try again.',
      origin:date=>'This archived report uses the bot’s weekly report for the ten Kurdistan water utility groups and a backup of their messages. The list of eligible members dates from '+date+'. Updates to current figures do not affect the archive.'
    }
  }[lang];
  const nameOf=key=>key?(districts[key]?.[lang]||key):words.province;
  const byName=(a,b)=>nameOf(a).localeCompare(nameOf(b),lang);
  const option=name=>new Option(words.district(nameOf(name)),name);
  const number=new Intl.NumberFormat(locale).format;
  const decimal=new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format;
  const pct=n=>decimal(n)+(lang==='en'?'%':'٪');
  const calendar=options=>new Intl.DateTimeFormat(locale,{timeZone:'UTC',...options}).format;
  const short=calendar({day:'numeric',month:lang==='en'?'short':'long'});
  const long=calendar({day:'numeric',month:'long',year:'numeric'});
  const year=calendar({year:'numeric'});
  const weekday=calendar({weekday:'long'});
  const dayLabel=calendar({weekday:lang==='en'?'short':'long'});
  const stamp=calendar({timeZone:'Asia/Tehran',day:'numeric',month:lang==='en'?'short':'long',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function range(first,last,withYear=true) {
    if(first.getTime()===last.getTime())return long(first);
    const sameYear=year(first)===year(last);
    return (sameYear?short(first):long(first))+(lang==='fa'?' تا ':' – ')+(withYear||!sameYear?long(last):short(last));
  }
  const ratio = (n,d) => n * 100 / d;
  const sum = values => values.reduce((a,b) => a+b,0);
  const set = (id, value) => { get(id).textContent = value; };
  let snapshot, company, loading = false, day = 6, slot = 'daily';
  const date = offset => new Date(Date.parse(snapshot.start) + offset * 86400000);
  const selected = () => snapshot.units.find(u => u.name === area.value) || company;
  const percentActive = u => ratio(u.current.participants, u.eligible);
  const continuity = u => ratio(sum(u.current.daily), 7*u.eligible);
  const gain = u => ratio(u.current.participants - u.previous.participants, u.eligible);
  const change = n => Math.abs(n)<0.005 ? words.noChange : words.change(decimal(Math.abs(n)),n>0);

  // The national client validates the public totals and sends the approved region only.
  const currentArea=get('current-area'), currentSort=get('live-sort');
  const archive=get('archive'), live=get('live'), archiveButton=get('history'), now=get('now');
  const display=n=>Number.isFinite(n)?number(n):'—';
  const rate=n=>Number.isFinite(n)?pct(n):'—';
  let region, district='', selectedReport='now', refreshTimer;

  function summarize() {
    const item=region.districts.find(item=>item.name===district) || region;
    const known=Number.isFinite(item.overall);
    const present=item.overall_person_days, expected=item.expected_person_days;
    currentArea.value=district;
    set('live-title',district?words.district(nameOf(district)):words.all);
    set('live-rate',rate(item.overall));
    const ring=root.querySelector('.k-radial');
    ring.style.setProperty('--fill',(item.overall||0)+'%');
    set('done',known?number(present):'—');
    set('expected',known?number(expected):'—');
    set('total',display(item.messages));
    const coverage=words.coverage(number(region.comparable),number(region.groups));
    const diff=district&&known&&region.overall!==null
      ? ratio(present,expected)-ratio(region.overall_person_days,region.expected_person_days) : null;
    set('baseline',district?words.baseline(rate(region.overall)):coverage);
    let message=words.noBase;
    if(known){
      message=words.gap(number(expected-present));
      if(diff!==null) message+=Math.abs(diff)<0.005?words.equal:words.difference(decimal(Math.abs(diff)),diff>0);
    }
    set('insight',message);
    root.querySelectorAll('#k-live-rows button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.name===district)));
  }

  function showRankings() {
    const list=get('live-rows');
    const focused=list.contains(document.activeElement)?document.activeElement.dataset.name:null;
    const key=currentSort.value;
    const units=region.districts.slice().sort((a,b)=>{
      const k=key==='messages'?'messages':'overall';
      if(key!=='name'){
        if((a[k]===null)!==(b[k]===null)) return a[k]===null?1:-1;
        if(a[k]!==b[k])return key==='least'?a[k]-b[k]:b[k]-a[k];
      }
      return byName(a.name,b.name);
    });
    list.replaceChildren(...units.map(d=>{
      const b=document.createElement('button');
      b.type='button';
      b.dataset.name=d.name;
      b.innerHTML='<b></b><span class="k-track" aria-hidden="true"><i></i></span><span class="sr-only"></span><strong dir="ltr"></strong><span class="sr-only"></span><span></span>';
      b.firstChild.textContent=nameOf(d.name);
      const [label,count]=b.querySelectorAll('.sr-only');
      label.textContent=words.continuity;
      count.textContent=words.messages;
      b.style.setProperty('--fill',(d.overall||0)+'%');
      b.querySelector('strong').textContent=rate(d.overall);
      b.lastChild.textContent=display(d.messages);
      b.addEventListener('click',()=>{
        district=district===d.name?'':d.name;
        summarize();
        if(matchMedia('(max-width:900px)').matches) {
          currentArea.focus({preventScroll:true});
          root.querySelector('.k-overview').scrollIntoView({block:'start'});
        }
      });
      return b;
    }));
    if(focused)[...list.children].find(b=>b.dataset.name===focused)?.focus({preventScroll:true});
    summarize();
  }

  function drawLive(detail){
    const {connected,stale,updated,error}=detail;
    clearTimeout(refreshTimer);
    get('refresh').disabled=false;
    const key=connected&&!stale?'live':connected?'delayed':detail.region?'saved':'missing';
    const state=words[key];
    const time=updated?words.published(stamp(new Date(updated))):'';
    get('connection').dataset.state=key;
    if(get('state').textContent!==state)set('state',state);
    if(get('time').textContent!==time)set('time',time);
    const note=error || (!detail.region?words.noData:'');
    get('alert').hidden=!note;
    if(get('alert').textContent!==note)set('alert',note);
    if(!detail.region) return;
    if(region===detail.region)return;
    region=detail.region;
    const names=region.districts.map(d=>d.name).sort(byName);
    if(!currentArea.options.length)currentArea.replaceChildren(new Option(words.all,''),...names.map(option));
    set('dates',range(new Date(region.start),new Date(region.end))+' · '+words.provisional);
    set('roster',region.method==='latest_active_roster'?words.roster:words.census);
    get('current-grid').hidden=false;
    showRankings();
  }
  function period(weekly) {
    selectedReport=weekly?'archive':'now';
    live.hidden=weekly;
    archive.hidden=!weekly;
    get('connection').hidden=weekly;
    get('refresh').hidden=weekly;
    archiveButton.setAttribute('aria-pressed',String(weekly));
    now.setAttribute('aria-pressed',String(!weekly));
    if(weekly) {
      if(snapshot){ area.value=district; render(); }
      else load();
    } else if(region) summarize();
  }
  window.addEventListener('nww:kurdistan',e=>drawLive(e.detail));
  currentArea.addEventListener('change',()=>{district=currentArea.value;summarize();});
  currentSort.addEventListener('change',showRankings);
  now.addEventListener('click',()=>period(false));
  archiveButton.addEventListener('click',()=>period(true));
  get('refresh').addEventListener('click',()=>{
    get('refresh').disabled=true;
    set('state',words.checking);
    refreshTimer=setTimeout(()=>{get('refresh').disabled=false;set('state',words.waiting);},17000);
    window.dispatchEvent(new CustomEvent('nww:refresh'));
  });

  function valid(data) {
    const count = n => Number.isSafeInteger(n) && n >= 0;
    const iso = s => typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
      Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s;
    if (data.version!==1 || !iso(data.start) || !iso(data.rosterDate) ||
        new Date(data.start).getUTCDay()!==6 || Date.parse(data.rosterDate)-Date.parse(data.start)<7*86400000 ||
        !Array.isArray(data.units) || data.units.length!==10 ||
        new Set(data.units.map(u=>u.name)).size!==10) return false;
    return data.units.every(u => typeof u.name==='string' && Object.hasOwn(districts,u.name) &&
      count(u.eligible) && u.eligible>0 && count(u.readings) && count(u.joint) &&
      periods.every(key => {
        const w=u[key];
        return count(w.participants) && w.participants<=u.eligible &&
          count(w.messages) && count(w.fullWeek) && w.fullWeek<=w.participants &&
          series.every(k=> Array.isArray(w[k]) && w[k].length===7 &&
            w[k].every(n=>count(n) && n<=w.participants)) &&
          w.daily.every((n,i)=>n>=w.fullWeek && n>=w.at21[i] && w.at21[i]>=w.at18[i]) &&
          sum(w.daily)>=w.participants;
      }));
  }

  // Sum memberships and membership-days first. An average of unit rates is biased.
  function aggregate(units) {
    const total = {name:''};
    for (const k of ['eligible','readings','joint']) total[k] = sum(units.map(u=>u[k]));
    for (const key of periods) {
      const w = total[key] = {};
      for (const k of ['participants','messages','fullWeek']) w[k] = sum(units.map(u=>u[key][k]));
      for (const k of series) w[k] = Array.from({length:7},(_,i)=>sum(units.map(u=>u[key][k][i])));
    }
    return total;
  }

  function drawMetrics(u) {
    const now = u.current, before = u.previous;
    set('participation',pct(percentActive(u)));
    set('participation-note',words.memberships(number(now.participants),number(u.eligible)));
    set('continuity',pct(continuity(u)));
    set('continuity-note',words.days(number(sum(now.daily)),number(u.eligible*7)));
    set('full',number(now.fullWeek));
    set('full-note',words.full(pct(ratio(now.fullWeek,u.eligible))));
    set('volume',number(now.messages));
    set('volume-note',words.volume(number(before.messages)));
    set('place',nameOf(u.name));
    set('out-title',words.output(nameOf(u.name)));
    set('readings',number(u.readings));
    set('joint',number(u.joint));
    set('growth',words.weeklyChange(change(gain(u))));
    get('growth').dataset.sign = Math.sign(gain(u));
    set('prior',words.prior(pct(ratio(before.participants,u.eligible))));
  }

  function showDay(index) {
    day=index;
    const u=selected();
    const n = u.current[slot][day], previous = u.previous[slot][day];
    [...bars.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===day)));
    set('day',weekday(date(day))+' '+short(date(day)));
    set('count',words.active(number(n),number(u.eligible)));
    set('last-day',words.lastDay(short(date(day-7)),pct(ratio(previous,u.eligible))));
    set('rate',pct(ratio(n,u.eligible)));
    set('delta',change(ratio(n-previous,u.eligible)));
  }

  function drawChart(u) {
    for (const b of slots) b.setAttribute('aria-pressed',String(b.dataset.slot===slot));
    bars.replaceChildren(...Array.from({length:7},(_,i) => {
      const label=dayLabel(date(i));
      const current=ratio(u.current[slot][i],u.eligible);
      const prev=ratio(u.previous[slot][i],u.eligible);
      const b=document.createElement('button');
      b.type='button';
      b.dataset.percent=pct(current);
      b.setAttribute('aria-label',words.point(label+' '+short(date(i)),pct(current),pct(prev)));
      b.innerHTML='<span class="k-point"><i></i><i></i></span><span class="k-weekday"></span>';
      b.style.setProperty('--current',current+'%');
      b.style.setProperty('--last',prev+'%');
      b.lastChild.textContent=label;
      b.addEventListener('click',()=>showDay(i));
      b.addEventListener('keydown',e=>{
        if(e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        const next=(i+(e.key===advance?1:6))%7;
        bars.children[next].focus();
        showDay(next);
      });
      return b;
    }));
    showDay(day);
  }

  function choose(name) {
    area.value=name;
    render();
    if(window.matchMedia('(max-width:1000px)').matches) {
      area.focus({preventScroll:true});
      root.querySelector('.k-tools').scrollIntoView({block:'start'});
    }
  }
  function drawTable() {
    const units=[...snapshot.units];
    const by={participation:percentActive,continuity,gain}[sort.value];
    if (by) units.sort((a,b)=>by(b)-by(a));
    get('rows').replaceChildren(...units.map(u=>{
      const tr=document.createElement('tr');
      const th=document.createElement('th');
      th.scope='row';
      const button=document.createElement('button');
      button.type='button';
      button.textContent=nameOf(u.name);
      button.dataset.unit=u.name;
      button.setAttribute('aria-label',words.report(nameOf(u.name)));
      th.append(button);
      tr.append(th);
      const ratioCell=tr.insertCell();
      ratioCell.dir='ltr';
      ratioCell.textContent=number(u.current.participants)+' / '+number(u.eligible);
      const cell=tr.insertCell();
      const value=document.createElement('bdi');
      value.dir='ltr';
      value.textContent=pct(percentActive(u));
      const gauge=document.createElement('span');
      gauge.className='k-meter';
      gauge.style.setProperty('--rate',percentActive(u)+'%');
      cell.append(gauge,value);
      tr.insertCell().textContent=pct(continuity(u));
      const delta=tr.insertCell();
      const diff=gain(u);
      delta.dir='ltr';
      delta.className='k-diff';
      delta.dataset.sign=Math.sign(diff);
      delta.textContent=(diff>0?'+':diff<0?'−':'')+decimal(Math.abs(diff));
      tr.addEventListener('click',()=>choose(u.name));
      return tr;
    }));
    highlight();
  }

  function highlight() {
    get('rows').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.unit===area.value)));
    get('all').disabled=area.value==='';
  }

  function render() {
    district=area.value;
    const u=selected();
    drawMetrics(u);
    drawChart(u);
    highlight();
  }

  async function load() {
    if (loading || snapshot || selectedReport!=="archive" || location.hash!=='#demo') return;
    loading=true;
    get('retry').hidden=true;
    set('status',words.loading);
    try {
      const res=await fetch(archiveUrl,{credentials:'omit',signal:AbortSignal.timeout(12000)});
      if(!res.ok) throw Error();
      const data=await res.json();
      if(!valid(data)) throw Error();
      data.units.sort((a,b)=>byName(a.name,b.name));
      company=aggregate(data.units);
      snapshot=data;
      area.replaceChildren(new Option(words.all,''),...data.units.map(u=>option(u.name)));
      area.value=district;
      set('week',range(date(0),date(6)));
      set('window',range(date(0),date(6),false));
      set('before',range(date(-7),date(-1),false));
      set('origin',words.origin(long(new Date(data.rosterDate))));
      drawTable();
      render();
      get('status').hidden=true;
      panel.hidden=false;
    } catch {
      snapshot=null;
      set('status',words.failed);
      get('retry').hidden=false;
    } finally { loading=false; }
  }
  get('retry').addEventListener('click',load);
  get('all').addEventListener('click',()=>choose(''));
  area.addEventListener('change',render);
  sort.addEventListener('change',drawTable);
  for (const b of slots) b.addEventListener('click',()=>{slot=b.dataset.slot;drawChart(selected());});
  window.addEventListener('hashchange',load);
  load();
})();
