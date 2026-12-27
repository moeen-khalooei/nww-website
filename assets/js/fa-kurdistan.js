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
  const weekdays = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
  const number = new Intl.NumberFormat('fa-IR').format;
  const decimal = new Intl.NumberFormat('fa-IR', {minimumFractionDigits:2, maximumFractionDigits:2}).format;
  const pct = n => decimal(n) + '٪';
  const ratio = (n,d) => n * 100 / d;
  const sum = values => values.reduce((a,b) => a+b,0);
  const calendar = options => new Intl.DateTimeFormat('fa-IR-u-ca-persian', {timeZone:'UTC', ...options}).format;
  const short = calendar({day:'numeric', month:'long'});
  const long = calendar({day:'numeric', month:'long', year:'numeric'});
  const set = (id, value) => { get(id).textContent = value; };
  let snapshot, company, loading = false, day = 6, slot = 'daily';
  const date = offset => new Date(Date.parse(snapshot.start) + offset * 86400000);
  const selected = () => snapshot.units.find(u => u.name === area.value) || company;
  const percentActive = u => ratio(u.current.participants, u.eligible);
  const continuity = u => ratio(sum(u.current.daily), 7*u.eligible);
  const gain = u => ratio(u.current.participants - u.previous.participants, u.eligible);
  const change = n => Math.abs(n)<0.005 ? 'بدون تغییر' :
    decimal(Math.abs(n)) + ' واحد درصد ' + (n>0 ? 'رشد' : 'کاهش');

  // The national client validates the public totals and sends the approved region only.
  const currentArea=get('current-area'), currentSort=get('live-sort');
  const archive=get('archive'), live=get('live'), archiveButton=get('history'), now=get('now');
  const stamp=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{
    timeZone:'Asia/Tehran',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'
  }).format;
  const display=n=>Number.isFinite(n)?number(n):'—';
  const rate=n=>Number.isFinite(n)?pct(n):'—';
  let region, district='', selectedReport='now', refreshTimer;

  function summarize() {
    const item=region.districts.find(item=>item.name===district) || region;
    const known=Number.isFinite(item.overall);
    const present=item.overall_person_days, expected=item.expected_person_days;
    currentArea.value=district;
    set('live-title',district?'امور '+district:'کل کردستان');
    set('live-rate',rate(item.overall));
    const ring=root.querySelector('.k-radial');
    ring.style.setProperty('--fill',(item.overall||0)+'%');
    set('done',known?number(present):'—');
    set('expected',known?number(expected):'—');
    set('total',display(item.messages));
    const coverage=number(region.comparable)+' از '+number(region.groups)+' امور قابل مقایسه';
    const diff=district&&known&&region.overall!==null
      ? ratio(present,expected)-ratio(region.overall_person_days,region.expected_person_days) : null;
    set('baseline',district?'تداوم استان '+rate(region.overall):coverage);
    let message='مبنای محاسبه برای این محدوده در دسترس نیست.';
    if(known){
      message=number(expected-present)+' نفرروز بدون ثبت فعالیت';
      if(diff!==null) message+=Math.abs(diff)<0.005?'، هم‌سطح استان':'. تداوم این امور '+decimal(Math.abs(diff))+
        ' واحد درصد '+(diff>0?'بالاتر':'پایین‌تر')+' از استان است.';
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
      return a.name.localeCompare(b.name,'fa');
    });
    list.replaceChildren(...units.map(d=>{
      const b=document.createElement('button');
      b.type='button';
      b.dataset.name=d.name;
      b.innerHTML='<b></b><span class="k-track" aria-hidden="true"><i></i></span><span class="sr-only">تداوم عملکرد</span><strong dir="ltr"></strong><span class="sr-only">تعداد پیام</span><span></span>';
      b.firstChild.textContent=d.name;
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
    const state={live:'به‌روز',delayed:'با تأخیر',saved:'نسخهٔ ذخیره‌شده',missing:'آمار در دسترس نیست'}[key];
    const time=updated?'انتشار '+stamp(new Date(updated))+' به وقت تهران':'';
    get('connection').dataset.state=key;
    if(get('state').textContent!==state)set('state',state);
    if(get('time').textContent!==time)set('time',time);
    const note=error || (!detail.region?'برای بررسی داده‌های ثبت‌شده، گزارش هفتگی آرشیو را انتخاب کنید.':'');
    get('alert').hidden=!note;
    if(get('alert').textContent!==note)set('alert',note);
    if(!detail.region) return;
    if(region===detail.region)return;
    region=detail.region;
    const names=region.districts.map(d=>d.name).sort((a,b)=>a.localeCompare(b,'fa'));
    if(!currentArea.options.length)currentArea.replaceChildren(new Option('کل کردستان',''),...names.map(n=>new Option('امور '+n,n)));
    const dateText=region.start===region.end?long(new Date(region.start)):
      short(new Date(region.start))+' تا '+long(new Date(region.end));
    set('dates',dateText+' · برآورد موقت');
    set('roster',region.method==='latest_active_roster'?
      'مبنای محاسبه، آخرین فهرست عضویت‌های فعال پس از حذف مدیران است. این فهرست برای تمام روزهای سپری‌شده از شنبه به کار می‌رود. با تغییر فهرست، برآورد روزهای قبل هم ممکن است تغییر کند.':
      'مبنای محاسبه آخرین فهرست تأییدشدهٔ اعضای واجد شرایط در گروه‌های قابل مقایسه است.');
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
    set('state','در حال بررسی…');
    refreshTimer=setTimeout(()=>{get('refresh').disabled=false;set('state','در انتظار پاسخ');},17000);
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
    return data.units.every(u => typeof u.name==='string' && u.name.trim() &&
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
    const total = {name:'کل کردستان'};
    for (const k of ['eligible','readings','joint']) total[k] = sum(units.map(u=>u[k]));
    for (const key of periods) {
      const w = total[key] = {};
      for (const k of ['participants','messages','fullWeek']) w[k] = sum(units.map(u=>u[key][k]));
      for (const k of series) w[k] = weekdays.map((_,i)=>sum(units.map(u=>u[key][k][i])));
    }
    return total;
  }

  function drawMetrics(u) {
    const now = u.current, before = u.previous;
    set('participation',pct(percentActive(u)));
    set('participation-note',number(now.participants)+' از '+number(u.eligible)+' عضویت');
    set('continuity',pct(continuity(u)));
    set('continuity-note',number(sum(now.daily))+' از '+number(u.eligible*7)+' روز مورد انتظار');
    set('full',number(now.fullWeek));
    set('full-note',pct(ratio(now.fullWeek,u.eligible))+' از عضویت‌ها');
    set('volume',number(now.messages));
    set('volume-note','هفتهٔ قبل '+number(before.messages)+' پیام');
    set('place',u.name);
    set('out-title','خروجی هفتگی '+u.name);
    set('readings',number(u.readings));
    set('joint',number(u.joint));
    set('growth',Math.abs(gain(u))<0.005 ? 'بدون تغییر در عضویت‌های دارای فعالیت' : change(gain(u))+' در عضویت‌های دارای فعالیت');
    get('growth').dataset.sign = Math.sign(gain(u));
    set('prior','هفتهٔ قبل با همین فهرست اعضا، نسبت عضویت‌های دارای فعالیت '+pct(ratio(before.participants,u.eligible))+' بود.');
  }

  function showDay(index) {
    day=index;
    const u=selected();
    const n = u.current[slot][day], previous = u.previous[slot][day];
    [...bars.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===day)));
    set('day',weekdays[day]+' '+short(date(day)));
    set('count',number(n)+' از '+number(u.eligible)+' عضویت فعال');
    set('last-day',short(date(day-7))+'، هفتهٔ قبل '+pct(ratio(previous,u.eligible)));
    set('rate',pct(ratio(n,u.eligible)));
    set('delta',change(ratio(n-previous,u.eligible)));
  }

  function drawChart(u) {
    for (const b of slots) b.setAttribute('aria-pressed',String(b.dataset.slot===slot));
    bars.replaceChildren(...weekdays.map((label,i) => {
      const current=ratio(u.current[slot][i],u.eligible);
      const prev=ratio(u.previous[slot][i],u.eligible);
      const b=document.createElement('button');
      b.type='button';
      b.dataset.percent=pct(current);
      b.setAttribute('aria-label',label+' '+short(date(i))+'، '+pct(current)+'، هفتهٔ قبل '+pct(prev));
      b.innerHTML='<span class="k-point"><i></i><i></i></span><span class="k-weekday"></span>';
      b.style.setProperty('--current',current+'%');
      b.style.setProperty('--last',prev+'%');
      b.lastChild.textContent=label;
      b.addEventListener('click',()=>showDay(i));
      b.addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        const next=(i+(e.key==='ArrowLeft'?1:6))%7;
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
      button.textContent=u.name;
      button.dataset.unit=u.name;
      button.setAttribute('aria-label','گزارش امور '+u.name);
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
    set('status','در حال دریافت گزارش کردستان…');
    try {
      const res=await fetch('../assets/data/kurdistan.json',{credentials:'omit',signal:AbortSignal.timeout(12000)});
      if(!res.ok) throw Error();
      const data=await res.json();
      if(!valid(data)) throw Error();
      company=aggregate(data.units);
      snapshot=data;
      area.replaceChildren(new Option(company.name,''),...data.units.map(u=>new Option('امور '+u.name,u.name)));
      area.value=district;
      set('week',short(date(0))+' تا '+long(date(6)));
      set('window',short(date(0))+' تا '+short(date(6)));
      set('before',short(date(-7))+' تا '+short(date(-1)));
      set('origin','منبع این گزارش، خروجی هفتگی ربات برای ۱۰ گروه آبفای کردستان و نسخهٔ پشتیبان پیام‌هاست. فهرست واجدان شرایط در '+long(new Date(data.rosterDate))+' تهیه شده است. این گزارش آرشیوی با تغییر نمای جاری به‌روزرسانی نمی‌شود.');
      drawTable();
      render();
      get('status').hidden=true;
      panel.hidden=false;
    } catch {
      snapshot=null;
      set('status','گزارش کردستان در دسترس نیست. اتصال را بررسی کنید و دوباره تلاش کنید.');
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
