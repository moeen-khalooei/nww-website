(() => {
  'use strict';
  const lang = document.documentElement.lang;
  const words = {
    fa:['گزارش هفتگی کشور','آرشیو · ۱۲ تا ۱۸ دسامبر ۲۰۲۶ · اتصال زنده فعال نیست','تداوم عملکرد','گروه‌های قابل مقایسه از کل گروه‌ها','پیام‌های غیربات','مقادیر عددی کلر استخراج‌شده','منبع و روش محاسبه','آخرین به‌روزرسانی','داده‌ها به‌روز نیستند','آمار ناقص است','ارتباط برقرار نشد. آمار آرشیوی نمایش داده می‌شود.','این شاخص‌ها روند ثبت گزارش را نشان می‌دهند. ارزیابی کیفیت آب به بررسی میدانی نیاز دارد.'],
    ar:['التقرير الأسبوعي الوطني','الأرشيف · ١٢–١٨ ديسمبر ٢٠٢٦ · الاتصال المباشر غير مفعّل','استمرارية الأداء','المجموعات القابلة للمقارنة من إجمالي المجموعات','رسائل المستخدمين','قراءات الكلور الرقمية المستخرجة','المصدر وطريقة الحساب','آخر تحديث','البيانات قديمة','البيانات غير مكتملة','تعذّر الاتصال. تُعرض بيانات الأرشيف.','تصف المؤشرات انتظام الإبلاغ. يتطلب تقييم جودة المياه فحوصًا ميدانية.'],
    en:['National weekly report','Archive · 12–18 December 2026 · Live updates off','Reporting continuity','Comparable groups / total groups','Messages from people','Numeric chlorine readings extracted','Source and method','Last updated','Updates delayed','Partial data','Connection unavailable. Showing the archive.','These figures describe reporting activity. Assessing water quality requires field checks.']
  }[lang];
  const linkLanguage = () => document.querySelectorAll('[data-lang]').forEach(a => {a.hash=location.hash});
  linkLanguage();
  addEventListener('hashchange',linkLanguage);
  const panel=document.querySelector('#demo .dash');
  if(!panel||!words)return;
  function add(parent,tag,value=''){
    const el=document.createElement(tag);
    el.textContent=value;
    parent.append(el);
    return el;
  }
  const area=document.createElement('article');
  area.className='national';
  panel.before(area);
  add(area,'h3',words[0]);
  const status=add(area,'p');
  status.className='status';
  status.setAttribute('role','status');
  const list=add(area,'dl');
  const fields=words.slice(2,6).map(label=>{
    const cell=add(list,'div');
    add(cell,'dt',label);
    return add(cell,'dd');
  });
  add(area,'p',words[11]);
  const source=add(area,'a',words[6]);
  source.href='#evidence';
  const fmt=n=>n.toLocaleString(lang);
  function draw(data,text,warn=false){
    const values=[data.continuity.toLocaleString(lang,{minimumFractionDigits:2,maximumFractionDigits:2})+(lang==='en'?'%':'٪'),fmt(data.comparable)+' / '+fmt(data.groups),fmt(data.messages),fmt(data.readings)];
    fields.forEach((field,i)=>field.textContent=values[i]);
    status.toggleAttribute('data-warning',warn);
    if(status.textContent!==text)status.textContent=text;
  }
  const archive={continuity:67.38,comparable:497,groups:501,messages:117355,readings:39709};
  draw(archive,words[1]);
  // Configure only an approved public aggregate service. No credentials or personal data.
  const url=document.querySelector('meta[name="nww-public-weekly"]')?.content;
  if(!url||!url.startsWith('https://'))return;
  const keys=['version','start','end','updated','partial','continuity','comparable','groups','messages','readings'];
  const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
  function valid(x){
    return x&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))&&x.version===1&&
      validDay(x.start)&&validDay(x.end)&&Date.parse(x.end)-Date.parse(x.start)===6*86400000&&
      typeof x.updated==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(x.updated)&&
      Date.parse(x.updated)<=Date.now()+30000&&Date.parse(x.updated)>=Date.parse(x.start)-12600000&&
      typeof x.partial==='boolean'&&Number.isFinite(x.continuity)&&x.continuity>=0&&x.continuity<=100&&
      [x.comparable,x.groups,x.messages,x.readings].every(n=>Number.isSafeInteger(n)&&n>=0)&&x.comparable>0&&x.comparable<=x.groups;
  }
  let busy=false,latest=0;
  async function refresh(){
    if(busy||document.hidden||location.hash!=='#demo')return;
    busy=true;
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8000);
    try{
      const response=await fetch(url,{signal:ctrl.signal,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
      if(!response.ok)throw Error();
      const x=await response.json();
      if(!valid(x)||Date.parse(x.updated)<latest)throw Error();
      latest=Date.parse(x.updated);
      const late=Date.now()-latest>90000;
      const stamp=new Date(latest).toLocaleString(lang,{timeZone:'Asia/Tehran',timeZoneName:'short'});
      draw(x,[x.start+' – '+x.end,words[7]+' '+stamp,late&&words[8],x.partial&&words[9]].filter(Boolean).join(' · '),late||x.partial);
      source.hidden=true;
      source.style.display='none';
    }catch{
      draw(archive,words[10]+' '+words[1],true);
      source.hidden=false;
      source.style.display='';
    }finally{clearTimeout(timer);busy=false}
  }
  refresh();
  setInterval(refresh,30000);
  addEventListener('hashchange',refresh);
  document.addEventListener('visibilitychange',refresh);
})();


/* One public aggregate feed for the homepage, evidence and regional views. */
(() => {
  'use strict';
  const self=document.currentScript;
  const endpoint='https://nww-public-metrics.khalooei-nww.workers.dev/v1/metrics';
  const section=document.querySelector('#evidence');
  if(!self||!section)return;
  const lang=(document.documentElement.lang||'en').split('-')[0];
  const t=({
    fa:['وضعیت گزارش‌دهی در کشور','در حال دریافت آمار شبکه…','پیام کاربران','گروه در گزارش هفتگی','شرکت در گزارش هفتگی','','برآورد تداوم عملکرد','آخرین انتشار','داده با تأخیر','ارتباط برقرار نشد','دورهٔ گزارش','دورهٔ پیام‌ها','برآورد تداوم عملکرد در دسترس نیست.','این آمار فعالیت شبکه را نشان می‌دهد. تأیید کیفیت آب به بررسی میدانی و آزمایش نیاز دارد.'],
    ar:['المؤشرات المسجلة المباشرة','الاتصال المباشر غير مفعّل بعد.','رسائل المستخدمين المحفوظة','المجموعات في آخر تصنيف محفوظ','الشركات محددة الاسم في التصنيف','','استمرارية الأداء','آخر نشر','تأخر البيانات','تعذّر الاتصال','فترة التصنيف','فترة الرسائل','استمرارية الأداء الحالية غير متاحة بعد.','تعكس الأرقام نشاط الإبلاغ ولا تثبت سلامة المياه.'],
    en:['Online recorded indicators','Live connection is not configured yet.','Stored human messages','Groups in latest stored ranking','Named utilities in latest stored ranking','','Reporting continuity','Last published','Delayed data','Connection unavailable','Ranking period','Message period','Current reporting continuity is not available yet.','These figures describe reporting activity, not certification of water safety.']
  })[lang]||null;
  if(!t)return;
  const root=document.createElement('article');
  root.className='panel national';root.style.marginBlock='1rem';root.id='live-national-metrics';
  const add=(parent,tag,value)=>{const el=document.createElement(tag);el.textContent=value||'';parent.append(el);return el};
  add(root,'h3',t[0]);
  const status=add(root,'p',t[1]);status.setAttribute('role','status');
  const list=add(root,'dl');const cells=[...t.slice(2,5),t[6]].map(label=>{const cell=add(list,'div');add(cell,'dt',label);return add(cell,'dd','—')});
  list.hidden=true;
  const periods=add(root,'p',''),note=add(root,'p',t[12]);add(root,'p',t[13]);
  const ranges=lang==='fa'?cells.map(dd=>add(dd,'small')):[];
  if(lang==='fa'){
    const source=add(periods,'a','مشاهدهٔ داده‌های تجمیعی شبکهٔ آبداران');
    source.href=endpoint;
    source.target='_blank';
    source.rel='noopener noreferrer';
  }
  const wrap=section.querySelector('.wrap.content')||section.querySelector('.wrap')||section;
  const anchor=section.querySelector('.subheading')||section.querySelector('.evidence-grid');
  if(anchor)anchor.before(root);else wrap.append(root);
  const fmt=n=>Number.isFinite(n)?n.toLocaleString(lang):'—';
  const day=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  let latest=null,busy=false,liveConnected=false,lastError='',snapshotSource='';
  // Keep the regional publication time separate in case only national data is available.
  let regional=null;
  const regionalView=lang==='fa' && document.getElementById('k-live');
  const storageKey='nww-public-metrics-v1';
  async function get(url,timeout=15000){
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),timeout);
    try{
      const response=await fetch(url,{signal:c.signal,mode:'cors',cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
      if(!response.ok)throw Error('HTTP '+response.status);
      try{return await response.json()}catch{throw Error('JSON')}
    }catch(e){if(e.name==='AbortError')throw Error('timeout');if(e instanceof TypeError)throw Error('network/CORS');throw e}
    finally{clearTimeout(timer)}
  }
  const freshnessWords={
    fa:{live:'متصل',cached:'نسخهٔ ذخیره‌شده',saved:'نسخهٔ بایگانی',delayed:'با تأخیر',stamp:'زمان انتشار',minute:'دقیقه پیش',hour:'ساعت پیش',day:'روز پیش',now:'کمتر از یک دقیقه پیش',unavailable:'آمار جاری در دسترس نیست',clock:'اختلاف ساعت دستگاه',retry:'تلاش دوباره برای اتصال',tz:'به وقت تهران'},
    en:{live:'Connected',cached:'Last valid data; connection interrupted',saved:'Saved snapshot',delayed:'Data delayed',stamp:'Data published',minute:'min ago',hour:'hr ago',day:'days ago',now:'Less than a minute ago',unavailable:'Live data unavailable',clock:'Device clock mismatch',retry:'Retrying',tz:'Iran time'},
    ar:{live:'متصل',cached:'آخر بيانات صالحة؛ تعذّر الاتصال',saved:'آخر نسخة محفوظة',delayed:'تأخر البيانات',stamp:'وقت نشر البيانات',minute:'دقيقة مضت',hour:'ساعة مضت',day:'يوم مضى',now:'قبل أقل من دقيقة',unavailable:'البيانات المباشرة غير متاحة',clock:'اختلاف ساعة الجهاز',retry:'إعادة المحاولة',tz:'بتوقيت إيران'}
  }[lang];
  function ageLabel(stamp){
    const minutes=Math.floor((Date.now()-stamp)/60000),w=freshnessWords;
    if(minutes< -2)return w.clock;
    if(minutes<1)return w.now;
    if(minutes<60)return fmt(minutes)+' '+w.minute;
    if(minutes<1440)return fmt(Math.floor(minutes/60))+' '+w.hour;
    return fmt(Math.floor(minutes/1440))+' '+w.day;
  }
  const tehranDay=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran',calendar:'gregory'}).format;
  const stale=(stamp,end)=>Date.now()-stamp>15*60000 || (end && end<tehranDay(Date.now()));
  const errorLabel=code=>{
    if(!code||lang!=='fa')return code;
    if(code.startsWith('HTTP '))return 'پاسخی از سرویس آمار دریافت نشد';
    return ({
      'network/CORS':'ارتباط با سرویس برقرار نشد',
      'timeout':'زمان دریافت آمار به پایان رسید',
      'older snapshot':'پاسخ قدیمی‌تر از آمار موجود است',
      'clock':'زمان انتشار با ساعت دستگاه سازگار نیست'
    })[code]||'اعتبار آمار تأیید نشد';
  };
  const publicationTime=stamp=>new Date(stamp).toLocaleString(lang==='fa'?'fa-IR-u-ca-persian':lang,{timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short'})+' '+freshnessWords.tz;
  function emitRegion(){
    if(!regionalView)return;
    const {region=null,updated='',source=''}=regional||{};
    const current=region && region===latest?.regions?.kurdistan;
    const connected=!!(current && liveConnected);
    const error=lastError?errorLabel(lastError):(!current && liveConnected?'آمار معتبر کردستان دریافت نشد':'');
    window.dispatchEvent(new CustomEvent('nww:kurdistan',{detail:{
      region,updated,connected,source,error,
      stale:!region || stale(Date.parse(updated),region.end)
    }}));
  }
  function updateFreshness(){
    emitRegion();
    const w=freshnessWords;
    if(!latest){
      if(!lastError)return;
      const msg=[w.unavailable,errorLabel(lastError),w.retry].join(' · ');
      status.textContent=msg;
      heroStatus(lang==='fa'?'آمار بایگانی · '+w.unavailable:msg);
      return;
    }
    const stamp=Date.parse(latest.updated);
    const late=stale(stamp,latest.current?.end||latest.messages.end);
    const state=liveConnected?w.live:(snapshotSource==='snapshot'?w.saved:w.cached);
    const time=publicationTime(stamp);
    const line=[state,late?w.delayed:'',errorLabel(lastError),w.stamp+' '+time+' ('+ageLabel(stamp)+')'].filter(Boolean).join(' · ');
    const summary=lastError?'قطع ارتباط، '+state:(liveConnected && late?w.delayed:state);
    heroStatus(lang==='fa'?['شبکهٔ آبداران',summary,time].join(' · '):line);
    if(status.textContent!==line)status.textContent=line;
    if(kdView&&kdView.latest)kdView.state.textContent=kdText[1]+' · '+date(kdView.latest.start)+' – '+date(kdView.latest.end)+' · '+line;
  }
  const date=d=>{try{return new Intl.DateTimeFormat(lang==='fa'?'fa-IR-u-ca-persian':lang==='ar'?'ar':'en',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'))}catch{return d}};

  // Refresh the existing landing-page cards, without changing their layout.
  const heroCards = lang==='fa'
    ? [Array.from(document.querySelectorAll('.indicators .metrics-grid > a'))]
    : [Array.from(document.querySelectorAll('.cockpit-metrics > a')),Array.from(document.querySelectorAll('.proof-strip .proof-grid > .proof'))];
  const shortDate=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{timeZone:'UTC',day:'numeric',month:'long'}).format;
  const faYear=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{timeZone:'UTC',year:'numeric'}).format;
  function period(p){
    if(!p)return '—';
    if(p.start===p.end)return date(p.start);
    if(lang!=='fa')return date(p.start)+' – '+date(p.end);
    const start=Date.parse(p.start);
    const sameYear=faYear(start)===faYear(Date.parse(p.end));
    return (sameYear?shortDate(start):date(p.start))+' تا '+date(p.end);
  }
  function cardLabel(card){
    return card?.querySelector('b')||Array.from(card?.children||[]).find(el=>el.tagName==='SPAN'&&!el.classList.contains('stat-icon')&&!el.classList.contains('metric-icon'));
  }
  function setCard(card,n,label,period){
    if(!card)return;
    let strong=card.querySelector('strong');
    if(!strong)return;
    // Detach any historical animation target so an old counter cannot overwrite live data.
    if(strong.hasAttribute('data-count-target')){
      const replacement=strong.cloneNode(true);
      for(const attr of Array.from(replacement.attributes))if(attr.name.startsWith('data-count'))replacement.removeAttribute(attr.name);
      strong.replaceWith(replacement);strong=replacement;
    }
    const value=fmt(n);
    (strong.querySelector('.count-display')||strong).textContent=value;
    if(strong.hasAttribute('aria-label'))strong.setAttribute('aria-label',value);
    const title=cardLabel(card);if(title)title.textContent=label;
    const small=card.querySelector('small');
    if(small){
      if(lang==='fa')small.textContent=period;
      else {small.hidden=true;small.style.display='none'}
    }
    if(period)card.title=period;
  }
  function heroStatus(text){
    if(lang==='fa'){
      const h=document.querySelector('.indicators .metrics-heading p');if(h)h.textContent=text;
    }else{
      for(const h of document.querySelectorAll('.rail-activity .activity-header p,.proof-strip .proof-header p'))h.textContent=text;
    }
  }
  const nationalLabel=({fa:t[6],ar:'استمرارية الأداء على المستوى الوطني',en:'National reporting continuity'})[lang];
  const provisionalWord={fa:'برآورد جاری بر اساس آخرین فهرست ثبت‌شده',ar:'تقدير حالي',en:'Provisional current week'}[lang];
  const coverageWord={fa:'گروه قابل مقایسه از',ar:'مجموعة قابلة للمقارنة من',en:'comparable groups out of'}[lang];
  const rate=n=>Number.isFinite(n)?n.toLocaleString(lang,{minimumFractionDigits:2,maximumFractionDigits:2})+(lang==='en'?'%':'٪'):'—';
  function coverageText(c){
    if(!c)return t[12];
    if(lang==='fa'){
      const basis=c.method==='latest_active_roster'?'آخرین فهرست اعضای فعال':'آخرین فهرست تأییدشده';
      return 'از '+fmt(c.groups)+' گروه، '+fmt(c.comparable)+' گروه در محاسبهٔ تداوم عملکرد لحاظ شده‌اند. مبنای این برآورد '+basis+' است و آمار روز پایانی ممکن است تغییر کند.';
    }
    return provisionalWord+' · '+period(c)+' · '+fmt(c.comparable)+' '+coverageWord+' '+fmt(c.groups);
  }
  function drawHero(x){
    const msgPeriod=period(x.messages);
    const rankPeriod=period(x.report);
    for(const cards of heroCards){
      if(cards.length!==4)continue;
      setCard(cards[0],x.messages.count,t[2],msgPeriod);
      setCard(cards[1],x.report.groups,t[3],rankPeriod);
      setCard(cards[2],x.report.companies,t[4],rankPeriod);
      const c=x.current;
      setCard(cards[3],c?.overall,nationalLabel,lang==='fa'?period(c):coverageText(c));
      const target=cards[3].querySelector('strong');
      if(target){const value=rate(c?.overall);(target.querySelector('.count-display')||target).textContent=value;target.setAttribute('aria-label',value);}

    }
    const note=document.querySelector('.cockpit-note');
    if(note)note.textContent=t[11]+': '+msgPeriod+' · '+t[10]+': '+rankPeriod+(x.current?' · '+coverageText(x.current):'');
  }


  // Read-only live Kurdistan pilot, separate from fictional simulator data.
  const kdText=({
    fa:['پایش زنده آبفای کردستان','داده واقعی هفته جاری؛ برآورد موقت','تداوم عملکرد','گروه‌های قابل محاسبه','پیام انسانی','شهرستان','تداوم عملکرد','پیام‌ها','مخرج معتبر موجود نیست','داده منطقه‌ای معتبر در دسترس نیست','مرتب‌سازی','نام شهرستان','تداوم عملکرد','تعداد پیام','شاخص فقط گروه‌های قابل محاسبه را پوشش می‌دهد؛ خط تیره به معنی صفر نیست.'],
    en:['Live Kurdistan utility monitoring','Actual current-week data; provisional','Reporting continuity','Comparable groups','Human messages','District','Reporting continuity','Messages','No verified denominator','Valid regional data unavailable','Sort by','District','Reporting continuity','Messages','The rate covers comparable groups only; a dash does not mean zero.'],
    ar:['الرصد المباشر لشركة مياه كردستان','بيانات فعلية للأسبوع الحالي؛ تقدير مؤقت','استمرارية الأداء','المجموعات القابلة للمقارنة','رسائل المستخدمين','القضاء','استمرارية الأداء','الرسائل','لا يوجد مقام متحقق','البيانات الإقليمية الصالحة غير متاحة','الترتيب','القضاء','استمرارية الأداء','الرسائل','يشمل المؤشر المجموعات القابلة للمقارنة فقط؛ الشرطة لا تعني الصفر.']
  })[lang];
  const kdDash=document.querySelector('#demo .dash');
  let kdView=null;
  if(kdDash && kdText){
    const panel=document.createElement('article');panel.className='panel national';panel.id='live-kurdistan';panel.style.marginBlock='1rem';
    add(panel,'h3',kdText[0]);const state=add(panel,'p',kdText[9]);state.setAttribute('role','status');
    const content=add(panel,'div','');content.hidden=true;
    const metrics=add(content,'dl','');const vals=[2,3,4].map(i=>{const c=add(metrics,'div','');add(c,'dt',kdText[i]);return add(c,'dd','—')});
    const label=add(content,'label',kdText[10]+' ');const sort=add(label,'select','');sort.className='select';
    ['name','overall','messages'].forEach((v,i)=>{const o=add(sort,'option',kdText[11+i]);o.value=v});
    const wrap=add(content,'div','');wrap.style.overflowX='auto';
    const table=add(wrap,'table','');table.style.width='100%';
    const header=add(add(table,'thead',''),'tr','');[5,6,7].forEach(i=>{const th=add(header,'th',kdText[i]);th.scope='col'});
    const rows=add(table,'tbody','');add(content,'p',kdText[14]);
    kdDash.before(panel);kdView={state,content,vals,sort,rows,latest:null};sort.addEventListener('change',()=>renderKD(kdView.latest));
  }
  function validKD(k,c){
    const names=['بانه','بیجار','دهگلان','دیواندره','سروآباد','سقز','سنندج','قروه','مریوان','کامیاران'];
    if(!k||!c||!validCurrent(k)||k.groups!==10||!count(k.messages)||!Array.isArray(k.districts)||k.districts.length!==10||!['start','end','elapsed','method','provisional'].every(key=>k[key]===c[key]))return false;
    const seen=new Set();
    for(const d of k.districts){
      if(!d||!names.includes(d.name)||seen.has(d.name)||d.groups!==1||!count(d.comparable)||d.comparable>1||!count(d.expected_person_days)||!count(d.overall_person_days)||d.overall_person_days>d.expected_person_days||!(d.messages===null||count(d.messages)))return false;
      if(d.expected_person_days===0 ? (d.comparable!==0||d.overall!==null) : (d.comparable!==1||!Number.isFinite(d.overall)||Math.abs(d.overall-100*d.overall_person_days/d.expected_person_days)>0.00501))return false;
      seen.add(d.name);
    }
    return ['groups','comparable','expected_person_days','overall_person_days','messages'].every(key=>k[key]===k.districts.reduce((n,d)=>n+(d[key]??0),0));
  }
  function renderKD(k){
    if(!kdView||!k)return;
    kdView.latest=k;kdView.content.hidden=false;
    [rate(k.overall),fmt(k.comparable)+' / '+fmt(k.groups),fmt(k.messages)].forEach((v,i)=>kdView.vals[i].textContent=v);
    const key=kdView.sort.value;
    const rows=[...k.districts].sort((a,b)=>key==='name'?a.name.localeCompare(b.name,'fa'):((b[key]??-1)-(a[key]??-1)));
    kdView.rows.replaceChildren();
    for(const d of rows){
      const tr=add(kdView.rows,'tr','');add(tr,'td',d.name);const v=add(tr,'td',rate(d.overall));if(d.overall===null)v.title=kdText[8];add(tr,'td',fmt(d.messages));
    }
  }
  function draw(x){
    list.hidden=false;
    [x.messages.count,x.report.groups,x.report.companies].forEach((n,i)=>cells[i].textContent=fmt(n));
    cells[3].textContent=rate(x.current?.overall);
    drawHero(x);
    if(kdView){
      const k=x.regions?.kurdistan;
      if(k)renderKD(k);
      else {kdView.state.textContent=kdText[9];kdView.content.hidden=true;kdView.latest=null}
    }
    note.hidden=false;
    note.textContent=coverageText(x.current);
    if(lang==='fa'){
      [x.messages,x.report,x.report,x.current].forEach((p,i)=>{
        ranges[i].textContent=period(p);
        cells[i].append(ranges[i]);
      });
    }else periods.textContent=t[10]+': '+period(x.report)+' | '+t[11]+': '+period(x.messages);
    updateFreshness();
  }
  function validCurrent(c){
    if(!c||!day(c.start)||!day(c.end)||!Number.isInteger(c.elapsed)||c.elapsed<1||c.elapsed>7||Date.parse(c.end)-Date.parse(c.start)!==(c.elapsed-1)*86400000||new Date(c.start).getUTCDay()!==6||c.provisional!==true||!['cached_verified_census','latest_active_roster'].includes(c.method))return false;
    if(![c.groups,c.comparable,c.expected_person_days,c.overall_person_days].every(count)||c.comparable>c.groups||c.overall_person_days>c.expected_person_days)return false;
    return c.expected_person_days===0?c.comparable===0&&c.overall===null:c.comparable>0&&Number.isFinite(c.overall)&&Math.abs(c.overall-100*c.overall_person_days/c.expected_person_days)<=0.00501;
  }
  function valid(x){
    if(!x||x.version!==1||typeof x.updated!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?Z$/.test(x.updated)||
       !day(x.updated.slice(0,10))||!Number.isFinite(Date.parse(x.updated)))return false;
    const m=x.messages,r=x.report;
    const published=tehranDay(Date.parse(x.updated));
    return m&&r&&count(m.count)&&day(m.start)&&day(m.end)&&m.start<=m.end&&m.end<=published&&
      day(r.start)&&day(r.end)&&r.end<=published&&Date.parse(r.end)-Date.parse(r.start)===6*86400000&&
      count(r.groups)&&count(r.companies)&&r.companies<=r.groups&&
      (!('current' in x)||(validCurrent(x.current)&&x.current.end<=published));
  }
  // Only these fields may enter the browser cache or reach local subscribers.
  function publicSnapshot(x){
    const pick=(obj,keys)=>Object.fromEntries(keys.map(key=>[key,obj[key]]));
    const measures=['groups','comparable','expected_person_days','overall_person_days','overall'];
    const windowKeys=[...measures,'start','end','elapsed','method','provisional'];
    const data={
      version:1,updated:x.updated,
      messages:pick(x.messages,['count','start','end']),
      report:pick(x.report,['start','end','groups','companies'])
    };
    if(x.current)data.current=pick(x.current,windowKeys);
    const k=x.regions?.kurdistan;
    if(validKD(k,x.current)){
      const region=pick(k,[...windowKeys,'messages']);
      region.districts=k.districts.map(d=>pick(d,[...measures,'name','messages']));
      data.regions={kurdistan:region};
    }
    return data;
  }
  async function boot(){
    const fallbackUrl=new URL('../data/live-metrics-fallback.json',self.src);
    let config={endpoint,refreshSeconds:60};
    try{const c=await get(new URL('../data/live-metrics-config.json',self.src),5000);if(c?.endpoint===endpoint)config=c}catch{}
    const url=new URL(config.endpoint);
    function accept(x,source){
      if(!valid(x))throw Error('schema');
      const stamp=Date.parse(x.updated);
      if(stamp>Date.now()+60000)throw Error('clock');
      const saved=publicSnapshot(x);
      const region=saved.regions?.kurdistan;
      // A dated fallback can fill a missing region, but cannot regress either view.
      if(latest&&stamp<=Date.parse(latest.updated)&&source==='snapshot'){
        if(region&&(!regional||stamp>Date.parse(regional.updated))){
          regional={region,updated:saved.updated,source};
          emitRegion();
        }
        return;
      }
      if(latest&&stamp<Date.parse(latest.updated))throw Error('older snapshot');
      if(region)regional={region,updated:saved.updated,source};
      latest=saved;snapshotSource=source;liveConnected=source==='api';
      if(liveConnected)lastError='';
      if(source!=='snapshot'){
        try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{}
      }
      draw(saved);
    }
    try{
      const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
      if(saved)accept(saved,'browser');
    }catch{
      try{localStorage.removeItem(storageKey)}catch{}
    }
    get(fallbackUrl,8000).then(x=>accept(x,'snapshot')).catch(()=>{});
    let failures=0,retryTimer=null;
    async function refresh(){
      if(busy||document.hidden)return;
      busy=true;
      try{
        const x=await get(url);
        accept(x,'api');failures=0;
        if(retryTimer!==null){clearTimeout(retryTimer);retryTimer=null}
      }catch(e){
        liveConnected=false;lastError=String(e?.message||'network').slice(0,48);failures++;
        console.warn('[NWW live metrics]',lastError);
        updateFreshness();
        if(retryTimer===null){retryTimer=setTimeout(()=>{retryTimer=null;refresh()},Math.min(60000,10000*failures))}
      }finally{busy=false}
    }
    refresh();setInterval(refresh,Math.max(30,Math.min(300,Number(config.refreshSeconds)||60))*1000);
    setInterval(updateFreshness,30000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){updateFreshness();refresh()}});
    window.addEventListener('online',refresh);
    if(regionalView)window.addEventListener('nww:refresh',refresh);
  }
  boot();
})();
