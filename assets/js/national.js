/* National metrics and the Kurdistan dashboard share one validated public feed. */
(() => {
  'use strict';

  const self=document.currentScript;
  const endpoint='https://nww-public-metrics.khalooei-nww.workers.dev/v1/metrics';
  const rawMirror='https://raw.githubusercontent.com/moeen-khalooei/nww-website/main/assets/data/live-metrics-fallback.json';
  const profile=document.querySelector('[data-live-profile]');
  const section=document.querySelector('#evidence')||profile;
  if(!self||!section)return;
  const lang=(document.documentElement.lang||'en').split('-')[0];
  const locale={fa:'fa-IR-u-ca-persian',ar:'ar-EG-u-ca-gregory-nu-arab',en:'en-GB'}[lang];
  if(!locale)return;
  const words={
    fa:{
      title:'وضعیت گزارش‌دهی در کشور',loading:'در حال دریافت آمار شبکه…',
      labels:['پیام‌های همکاران','گروه در گزارش هفتگی','شرکت در گزارش هفتگی','برآورد تداوم عملکرد'],
      unavailable:'برآورد تداوم عملکرد در دسترس نیست.',
      scope:'این آمار فعالیت شبکه را نشان می‌دهد. تأیید کیفیت آب به بررسی میدانی و آزمایش نیاز دارد.',
      source:'مشاهدهٔ داده‌های تجمیعی شبکهٔ آبداران',network:'شبکهٔ آبداران',
      live:'متصل',cached:'نسخهٔ ذخیره‌شده',saved:'نسخهٔ بایگانی',delayed:'با تأخیر',
      stamp:'زمان انتشار',now:'کمتر از یک دقیقه پیش',tz:'به وقت تهران',
      offline:'قطع ارتباط، ',noData:'آمار جاری در دسترس نیست',retry:'تلاش دوباره برای اتصال',
      service:'پاسخی از سرویس آمار دریافت نشد',connection:'ارتباط با سرویس برقرار نشد',
      timeout:'زمان دریافت آمار به پایان رسید',older:'پاسخ قدیمی‌تر از آمار موجود است',
      clock:'زمان انتشار با ساعت دستگاه سازگار نیست',invalid:'اعتبار آمار تأیید نشد',
      noRegion:'آمار معتبر کردستان دریافت نشد',
      roster:'آخرین فهرست اعضای فعال',census:'آخرین فهرست تأییدشده',
      coverage:(all,used,basis)=>'از '+all+' گروه، '+used+' گروه در محاسبهٔ تداوم عملکرد لحاظ شده‌اند. مبنای این برآورد '+basis+' است و آمار روز پایانی ممکن است تغییر کند.'
    },
    ar:{
      title:'الإبلاغ على المستوى الوطني',loading:'جارٍ تحميل بيانات الشبكة…',
      labels:['رسائل الزملاء','مجموعات التقرير الأسبوعي','شركات التقرير الأسبوعي','تقدير انتظام الإبلاغ'],
      unavailable:'لا يتوفر تقدير لانتظام الإبلاغ.',
      scope:'تبيّن الأرقام نشاط الشبكة. ويتطلب التحقق من جودة المياه فحوصًا ميدانية ومخبرية.',
      source:'عرض البيانات المجمّعة لشبكة مشغّلي مياه الريف',network:'شبكة مشغّلي مياه الريف',
      live:'متصل',cached:'نسخة محفوظة',saved:'نسخة مؤرشفة',delayed:'تأخّر التحديث',
      stamp:'تاريخ النشر',now:'قبل أقل من دقيقة',tz:'بتوقيت طهران',
      offline:'انقطع الاتصال، ',noData:'البيانات الحالية غير متاحة',retry:'جارٍ معاودة الاتصال',
      service:'لم تستجب خدمة البيانات',connection:'تعذّر الاتصال بخدمة البيانات',
      timeout:'انتهت مهلة تحميل البيانات',older:'البيانات الواردة أقدم من البيانات المعروضة',
      clock:'وقت النشر لا يتوافق مع ساعة الجهاز',invalid:'تعذّر التحقق من البيانات',
      noRegion:'تعذّر الحصول على بيانات موثوقة لكردستان',
      roster:'أحدث قائمة للأعضاء النشطين',census:'آخر قائمة معتمدة للأعضاء',
      coverage:(all,used,basis)=>'يشمل تقدير انتظام الإبلاغ '+used+' مجموعة من أصل '+all+'، ويستند إلى '+basis+'. وقد تتغير أرقام اليوم الأخير.'
    },
    en:{
      title:'National reporting activity',loading:'Loading network data…',
      labels:['Staff messages','Groups in weekly report','Utilities in weekly report','Estimated continuity'],
      unavailable:'No estimate of reporting continuity is available.',
      scope:'These figures measure reporting activity. Water quality requires field checks and laboratory tests.',
      source:'View the network’s aggregate data',network:'Rural water network',
      live:'Connected',cached:'Saved data',saved:'Archived data',delayed:'Update delayed',
      stamp:'Published',now:'less than a minute ago',tz:'Tehran time',
      offline:'Disconnected, ',noData:'Current figures unavailable',retry:'Reconnecting',
      service:'The data service did not respond',connection:'Could not connect to the data service',
      timeout:'The request timed out',older:'The figures received are older than those shown',
      clock:'The publication time conflicts with the device clock',invalid:'Could not verify the data',
      noRegion:'Verified figures for Kurdistan are unavailable',
      roster:'the latest list of active members',census:'the most recent verified membership list',
      coverage:(all,used,basis)=>'The continuity estimate covers '+used+' of '+all+' groups and uses '+basis+'. Figures for the final day may change.'
    }
  }[lang];

  function add(parent,tag,value=''){
    const el=document.createElement(tag);
    el.textContent=value;
    parent.append(el);
    return el;
  }
  const root=document.createElement('article');
  root.className='panel national';
  root.id='live-national-metrics';
  add(root,'h3',profile?{fa:'آمار عملکرد سامانه',en:'System performance figures',ar:'إحصاءات أداء النظام'}[lang]:words.title);
  const status=add(root,'p',words.loading);
  status.setAttribute('role','status');
  const list=add(root,'dl');
  list.hidden=true;
  const heroCards=document.querySelectorAll('.indicators .metrics-grid > a');
  const heroHeading=document.querySelector('.indicators .metrics-heading p');
  const cells=words.labels.map(label=>{
    const cell=add(list,'div');
    add(cell,'dt',label);
    return add(cell,'dd','—');
  });
  const source=add(add(root,'p'),'a',words.source);
  source.href=endpoint;
  source.target='_blank';
  source.rel='noopener noreferrer';
  const note=add(root,'p');
  add(root,'p',words.scope);
  const wrap=section.querySelector('.wrap.content')||section.querySelector('.wrap')||section;
  const anchor=section.querySelector('.subheading')||section.querySelector('.evidence-grid');
  if(profile)profile.replaceChildren(root);else if(anchor)anchor.before(root);else wrap.append(root);

  const fmt=new Intl.NumberFormat(locale).format;
  const decimal=new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format;
  const rate=n=>Number.isFinite(n)?decimal(n)+(lang==='en'?'%':'٪'):'—';
  const dateFormat=options=>new Intl.DateTimeFormat(locale,{timeZone:'UTC',...options}).format;
  const date=dateFormat({day:'numeric',month:lang==='en'?'short':'long',year:'numeric'});
  const shortDate=dateFormat({day:'numeric',month:lang==='en'?'short':'long'});
  const year=dateFormat({year:'numeric'});
  const publicationTime=dateFormat({timeZone:'Asia/Tehran',dateStyle:'medium',timeStyle:'short',hourCycle:'h23'});
  const relative=new Intl.RelativeTimeFormat(locale);
  function period(p){
    if(!p)return '—';
    const first=Date.parse(p.start),last=Date.parse(p.end);
    if(first===last)return date(first);
    return (year(first)===year(last)?shortDate(first):date(first))+(lang==='fa'?' تا ':' – ')+date(last);
  }
  const day=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  let latest=null,busy=false,liveConnected=false,lastError='',snapshotSource='';
  // Keep the regional publication time separate in case only national data is available.
  let regional=null;
  const regionalView=document.getElementById('k-live');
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
  function ageLabel(stamp){
    const minutes=Math.floor((Date.now()-stamp)/60000);
    if(minutes< -2)return words.clock;
    if(minutes<1)return words.now;
    if(minutes<60)return relative.format(-minutes,'minute');
    if(minutes<1440)return relative.format(-Math.floor(minutes/60),'hour');
    return relative.format(-Math.floor(minutes/1440),'day');
  }
  const tehranDay=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran',calendar:'gregory'}).format;
  const stale=(stamp,end)=>Date.now()-stamp>15*60000 || (end && end<tehranDay(Date.now()));
  function errorLabel(code){
    if(!code)return '';
    if(code.startsWith('HTTP '))return words.service;
    return ({
      'network/CORS':words.connection,
      'timeout':words.timeout,
      'older snapshot':words.older,
      'clock':words.clock
    })[code]||words.invalid;
  }

  // The regional display can remain on an earlier, independently dated snapshot.
  function emitRegion(){
    if(!regionalView)return;
    const {region=null,updated='',source=''}=regional||{};
    const current=region && region===latest?.regions?.kurdistan;
    const connected=!!(current && liveConnected);
    const error=lastError?errorLabel(lastError):(!current && liveConnected?words.noRegion:'');
    window.dispatchEvent(new CustomEvent('nww:kurdistan',{detail:{
      region,updated,connected,source,error,
      stale:!region || stale(Date.parse(updated),region.end)
    }}));
  }
  function updateFreshness(){
    emitRegion();
    if(!latest){
      if(!lastError)return;
      status.textContent=[words.noData,errorLabel(lastError),words.retry].join(' · ');
      if(heroHeading)heroHeading.textContent=words.noData;
      return;
    }
    const stamp=Date.parse(latest.updated);
    const late=stale(stamp,latest.current?.end||latest.messages.end);
    const mirrorLabel={fa:'نسخهٔ همگام‌شدهٔ سایت',en:'Website mirror',ar:'نسخة متزامنة من الموقع'}[lang];
    const state=liveConnected?words.live:(snapshotSource==='mirror'?mirrorLabel:snapshotSource==='snapshot'?words.saved:words.cached);
    const time=publicationTime(stamp)+' '+words.tz;
    const line=[state,late?words.delayed:'',errorLabel(lastError),words.stamp+' '+time+' ('+ageLabel(stamp)+')'].filter(Boolean).join(' · ');
    const summary=lastError?words.offline+state:[state,late?words.delayed:''].filter(Boolean).join(' · ');
    if(heroHeading)heroHeading.textContent=[words.network,summary,time].join(' · ');
    if(status.textContent!==line)status.textContent=line;
  }

  function draw(x){
    const values=[fmt(x.messages.count),fmt(x.report.groups),fmt(x.report.companies),rate(x.current?.overall)];
    const periods=[x.messages,x.report,x.report,x.current].map(period);
    list.hidden=false;
    cells.forEach((cell,i)=>{
      cell.textContent=values[i];
      add(cell,'small',periods[i]);
    });
    document.querySelectorAll('[data-metric-messages]').forEach(el=>{el.textContent=values[0]});
    document.querySelectorAll('[data-metric-message-period]').forEach(el=>{el.textContent=periods[0]});
    const c=x.current;
    note.textContent=c?words.coverage(fmt(c.groups),fmt(c.comparable),
      c.method==='latest_active_roster'?words.roster:words.census):words.unavailable;
    // Keep the landing-page cards compact. The evidence view always shows dates.
    heroCards.forEach((card,i)=>{
      const strong=card.querySelector('strong');
      strong.textContent=values[i];
      strong.removeAttribute('aria-label');
      card.querySelector('b').textContent=words.labels[i];
      card.title=periods[i];
      card.setAttribute('aria-description',periods[i]);
    });
    updateFreshness();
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
      if(latest&&source!=='api'&&(stamp<Date.parse(latest.updated)||(stamp===Date.parse(latest.updated)&&(liveConnected||source==='snapshot')))){
        if(region&&(!regional||stamp>Date.parse(regional.updated))){
          regional={region,updated:saved.updated,source};
          emitRegion();
        }
        return;
      }
      if(latest&&stamp<Date.parse(latest.updated))throw Error('older snapshot');
      if(region)regional={region,updated:saved.updated,source};
      latest=saved;snapshotSource=source;liveConnected=source==='api';
      if(liveConnected||source==='mirror')lastError='';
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
    // The same-origin mirror is always available to the page if Pages has been published.
    get(fallbackUrl,8000).then(x=>accept(x,'snapshot')).catch(()=>{});
    async function refreshMirror(){
      const results=await Promise.allSettled([get(fallbackUrl,8000),get(rawMirror,10000)]);
      const candidates=results.filter(r=>r.status==='fulfilled').map(r=>r.value).filter(valid).sort((a,b)=>Date.parse(b.updated)-Date.parse(a.updated));
      for(const x of candidates){
        if(latest&&Date.parse(x.updated)<Date.parse(latest.updated))continue;
        try{accept(x,'mirror');return true}catch{}
      }
      return false;
    }
    let failures=0,retryTimer=null;
    async function refresh(){
      if(busy||document.hidden)return;
      busy=true;
      try{
        const x=await get(url);
        accept(x,'api');failures=0;
        if(stale(Date.parse(x.updated),x.current?.end||x.messages.end))await refreshMirror();
        if(retryTimer!==null){clearTimeout(retryTimer);retryTimer=null}
      }catch(e){
        liveConnected=false;lastError=String(e?.message||'network').slice(0,48);failures++;
        console.warn('[NWW live metrics]',lastError);
        await refreshMirror();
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
