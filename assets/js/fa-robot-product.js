(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const faNumber = (value, decimals = 0) =>
    new Intl.NumberFormat("fa-IR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);

  /* One motion control governs the mascot and all decorative movement. */
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motionButton = $("#hero-motion");
  const mascot = $("#hero-pyramid") || $("#isoscene");
  let motionPaused = motionQuery.matches;

  function applyMotion() {
    document.body.classList.toggle("paused", motionPaused);
    if (motionButton) {
      motionButton.textContent = motionPaused ? "فعال‌کردن حرکت" : "توقف حرکت";
      motionButton.setAttribute("aria-pressed", String(motionPaused));
      motionButton.setAttribute(
        "aria-label",
        motionPaused ? "فعال‌کردن حرکت نمودار شبکه" : "توقف حرکت نمودار شبکه"
      );
    }
    if (mascot && typeof mascot.pauseAnimations === "function") {
      if (motionPaused) mascot.pauseAnimations();
      else mascot.unpauseAnimations();
    }
  }

  if (motionButton) {
    motionButton.addEventListener("click", () => {
      motionPaused = !motionPaused;
      applyMotion();
      if (motionPaused) finishCounters();
    });
  }
  applyMotion();

  /* Accessible mobile navigation. */
  const menuButton = $(".menu-toggle");
  const mainNav = $("#main-nav");
  if (menuButton && mainNav) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      mainNav.classList.toggle("open", open);
    });
    $$("#main-nav a").forEach(link => {
      link.addEventListener("click", () => {
        menuButton.setAttribute("aria-expanded", "false");
        mainNav.classList.remove("open");
      });
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        menuButton.setAttribute("aria-expanded", "false");
        mainNav.classList.remove("open");
      }
    });
  }

  /* Progressive reveal; content remains visible when observers are unavailable. */
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !motionQuery.matches) {
    document.body.classList.add("js-motion");
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("in"));
  }

  /* Four-step report walkthrough. All examples are synthetic. */
  const stages = [
    {
      kicker: "۰۱ / دریافت گزارش",
      title: "گزارش از همان گروه مجاز پیام‌رسان بله آغاز می‌شود.",
      text: "آبدار نتیجه کلرسنجی و نام محل را در گروه کاری ثبت می‌کند. ربات پیام واجد شرایط را دریافت می‌کند؛ نیازی نیست همان اطلاعات در یک فرم جداگانه دوباره وارد شود.",
      visual:
        '<div class="sample-head"><span>پیام نمونه در گروه آبداران</span><span class="sample-tag">ساختگی</span></div>' +
        '<div class="sample-message"><b>آبدار · روستای نمونه</b><br>گزارش کلرسنجی امروز: کلر باقیمانده ۰٫۶ میلی‌گرم بر لیتر.</div>' +
        '<div class="mini-message">این متن صرفاً برای نمایش مسیر پردازش ساخته شده و گزارش واقعی میدانی نیست.</div>'
    },
    {
      kicker: "۰۲ / استخراج اطلاعات",
      title: "ربات، اطلاعات قابل استخراج را از متن جدا می‌کند.",
      text: "نام محل و مقدار عددی احتمالی کلر باقیمانده از پیام استخراج می‌شود. اگر عدد، واحد یا نام محل مبهم باشد، سامانه آن را قطعی فرض نمی‌کند و برای بازبینی نگه می‌دارد.",
      visual:
        '<div class="sample-head"><span>اطلاعات استخراج‌شده</span><span class="sample-tag">نمونه ساختگی</span></div>' +
        '<div class="extract-grid">' +
          '<div class="extract-cell"><small>نام محل</small><b>روستای نمونه</b></div>' +
          '<div class="extract-cell"><small>مقدار احتمالی کلر</small><b>۰٫۶ mg/L</b></div>' +
          '<div class="extract-cell"><small>نوع داده</small><b>گزارش متنی</b></div>' +
          '<div class="extract-cell"><small>وضعیت</small><b>نیازمند کنترل قواعد</b></div>' +
        '</div>' +
        '<div class="mini-message">استخراج عدد به‌تنهایی به معنای تأیید آزمایشگاهی یا تأیید ایمنی آب نیست.</div>'
    },
    {
      kicker: "۰۳ / کنترل و محاسبه",
      title: "گزارش‌ها با قواعد مشخص بررسی و تجمیع می‌شوند.",
      text: "سامانه وضعیت عضویت و شرایط گزارش‌دهی را در محاسبه لحاظ می‌کند، گزارش‌های مستقیم و نیابتی معتبر را از هم تفکیک می‌کند و موارد فاقد مبنای قابل اتکا را از مقایسه کنار می‌گذارد. شاخص اصلی عملکرد، تداوم مستقیم گزارش‌دهی خود آبدار است.",
      visual:
        '<div class="sample-head"><span>نمونه کنترل گزارش‌دهی</span><span class="sample-tag">ساختگی</span></div>' +
        '<div class="extract-grid">' +
          '<div class="extract-cell"><small>عضویت واجد شرایط</small><b>۲۰</b></div>' +
          '<div class="extract-cell"><small>دارای گزارش معتبر</small><b>۱۷</b></div>' +
        '</div>' +
        '<div class="sample-message"><b>تداوم نمونه: ۸۵٪</b><br>۱۷ مورد دارای گزارش از ۲۰ مورد واجد شرایط.</div>' +
        '<div class="mini-message">این درصد فقط مثال محاسباتی است و به هیچ گروه واقعی مربوط نیست.</div>'
    },
    {
      kicker: "۰۴ / پیگیری و گزارش",
      title: "خروجی ربات به پیگیری عملیاتی و تصمیم مدیریتی کمک می‌کند.",
      text: "در نوبت‌های تعریف‌شده، گروه‌های دارای گزارش ناقص برای پیگیری مشخص می‌شوند. گزارش‌های روزانه و هفتگی، مقایسه گروه‌ها و شرکت‌ها و خروجی‌های مجاز مدیریتی، مسیر نظارت را منظم‌تر می‌کنند.",
      visual:
        '<div class="sample-head"><span>خروجی نمونه پایش</span><span class="sample-tag">ساختگی</span></div>' +
        '<div class="extract-grid">' +
          '<div class="extract-cell"><small>وضعیت گزارش‌دهی</small><b>۱۷ از ۲۰</b></div>' +
          '<div class="extract-cell"><small>موارد در انتظار</small><b>۳ مورد</b></div>' +
        '</div>' +
        '<div class="sample-message"><b>یادآوری هدفمند</b><br>برای موارد ثبت‌نشده، پیگیری ارسال می‌شود. اگر پوشش گزارش‌دهی ساعت ۱۸ به ۱۰۰٪ برسد و تحویل پیام تأیید شود، یادآوری ساعت ۲۱ ارسال نمی‌شود.</div>' +
        '<div class="mini-message">وضعیت ارسال پیام با انجام واقعی کلرسنجی یکسان نیست و جداگانه بررسی می‌شود.</div>'
    }
  ];

  let currentStage = 0;
  let playTimer = null;
  const playButton = $("#play");

  function setStage(index) {
    if (index < 0 || index >= stages.length) return;
    currentStage = index;
    const stage = stages[index];
    const kicker = $("#story-kicker");
    const title = $("#story-title");
    const text = $("#story-text");
    const visual = $("#story-visual");
    if (kicker) kicker.textContent = stage.kicker;
    if (title) title.textContent = stage.title;
    if (text) text.textContent = stage.text;
    if (visual) visual.innerHTML = stage.visual;
    $$("[data-stage]").forEach(button => {
      button.setAttribute("aria-pressed", String(Number(button.dataset.stage) === index));
    });
    $$("#story-progress span").forEach((bar, i) => {
      bar.classList.toggle("on", i <= index);
    });
  }

  function stopWalkthrough() {
    if (playTimer !== null) {
      window.clearInterval(playTimer);
      playTimer = null;
    }
    if (playButton) {
      playButton.textContent = "پخش مرحله‌به‌مرحله";
      playButton.setAttribute("aria-pressed", "false");
    }
  }

  $$("[data-stage]").forEach(button => {
    button.addEventListener("click", () => {
      stopWalkthrough();
      setStage(Number(button.dataset.stage));
    });
  });

  if (playButton) {
    playButton.addEventListener("click", () => {
      if (playTimer !== null) {
        stopWalkthrough();
        return;
      }
      setStage(0);
      playButton.textContent = "توقف نمایش";
      playButton.setAttribute("aria-pressed", "true");
      playTimer = window.setInterval(() => {
        if (currentStage >= stages.length - 1) stopWalkthrough();
        else setStage(currentStage + 1);
      }, 4300);
    });
  }
  setStage(0);

  /* A deliberately synthetic dashboard for explaining the monitoring logic. */
  const demoGroups = [
    { id: "N-01", region: "north", total: 22, days: [17,18,19,19,20,20,21], at18: 18, profile: "complete" },
    { id: "N-02", region: "north", total: 14, days: [9,10,10,12,12,13,12], at18: 10, profile: "incomplete" },
    { id: "C-01", region: "central", total: 18, days: [13,14,14,15,16,16,18], at18: 18, profile: "complete" },
    { id: "C-02", region: "central", total: 16, days: [9,10,11,12,13,13,14], at18: 12, profile: "complete" },
    { id: "S-01", region: "south", total: 20, days: [11,12,13,14,14,15,16], at18: 13, profile: "incomplete" },
    { id: "S-02", region: "south", total: 10, days: [4,5,5,6,6,7,8], at18: 6, profile: "missing" }
  ];

  const regionSelect = $("#region");
  const slotSelect = $("#slot");
  const demoRoot = $("#demo");
  const demoNumber = value => faNumber(value);

  function renderDemo() {
    if (!regionSelect || !slotSelect || !demoRoot) return;
    const region = regionSelect.value;
    const slot = slotSelect.value;
    const groups = demoGroups.filter(group => region === "all" || group.region === region);
    const reported = group => slot === "18" ? group.at18 : group.days[6];
    const eligible = groups.reduce((sum, group) => sum + group.total, 0);
    const reports = groups.reduce((sum, group) => sum + reported(group), 0);
    const completeProfiles = groups.filter(group => group.profile === "complete").length;
    const continuity = eligible ? reports / eligible * 100 : 0;

    const continuityEl = $("#continuity");
    const operatorsEl = $("#operators");
    const pendingEl = $("#pending");
    const profilesEl = $("#profiles");
    if (continuityEl) continuityEl.textContent = faNumber(continuity, 1) + "٪";
    if (operatorsEl) operatorsEl.textContent = demoNumber(eligible);
    if (pendingEl) pendingEl.textContent = demoNumber(eligible - reports);
    if (profilesEl) profilesEl.textContent = demoNumber(completeProfiles) + " از " + demoNumber(groups.length);

    const plot = $("#plot");
    if (plot) {
      plot.replaceChildren();
      const daily = Array.from({ length: 7 }, (_, dayIndex) => {
        const count = groups.reduce((sum, group) => {
          return sum + (dayIndex === 6 && slot === "18" ? group.at18 : group.days[dayIndex]);
        }, 0);
        return eligible ? count / eligible * 100 : 0;
      });
      daily.forEach((value, index) => {
        const cell = document.createElement("div");
        const space = document.createElement("div");
        const bar = document.createElement("div");
        const label = document.createElement("span");
        const day = document.createElement("span");
        cell.className = "barcell";
        space.className = "barspace";
        bar.className = "bar";
        bar.style.height = Math.max(2, value) + "%";
        label.className = "barval";
        label.style.bottom = value + "%";
        label.textContent = faNumber(value) + "٪";
        day.className = "day";
        day.textContent = "روز " + faNumber(index + 1);
        space.append(bar, label);
        cell.append(space, day);
        plot.append(cell);
      });
      const chart = $("#chart");
      if (chart) chart.setAttribute("aria-label", "روند هفت‌روزه گزارش‌دهی در شبیه‌سازی: " + daily.map(value => faNumber(value, 1) + " درصد").join("، "));
    }

    const rows = $("#rows");
    if (rows) {
      rows.replaceChildren();
      groups.forEach(group => {
        const count = reported(group);
        const tr = document.createElement("tr");
        const id = document.createElement("td");
        const report = document.createElement("td");
        const profile = document.createElement("td");
        const followUp = document.createElement("td");
        const pill = document.createElement("span");
        id.textContent = group.id;
        report.textContent = demoNumber(count) + " از " + demoNumber(group.total);
        pill.className = "pill" + (group.profile === "incomplete" ? " pending" : group.profile === "missing" ? " missing" : "");
        pill.textContent = group.profile === "complete" ? "کامل" : group.profile === "incomplete" ? "ناقص" : "فاقد اطلاعات";
        profile.append(pill);
        followUp.textContent = slot === "21" && group.at18 === group.total
          ? "یادآوری دوم حذف شد"
          : count === group.total ? "تکمیل گزارش" : "نیازمند پیگیری";
        tr.append(id, report, profile, followUp);
        rows.append(tr);
      });
    }

    const skipped = groups.filter(group => group.at18 === group.total).length;
    const note = $("#reminder-note");
    if (note) {
      note.textContent = slot === "18"
        ? "در این نمونه ساختگی، " + demoNumber(eligible - reports) + " عضویت واجد شرایط هنوز گزارش ثبت نکرده‌اند. این وضعیت به‌تنهایی ثابت نمی‌کند که کلرسنجی انجام نشده است."
        : "در نوبت ۲۱:۰۰، " + demoNumber(skipped) + " گروهی که تکمیل بودن گزارش ساعت ۱۸ آن‌ها در این مثال تأیید شده، یادآوری تکراری دریافت نمی‌کنند. این داشبورد به پیام‌رسان متصل نیست.";
    }
  }

  if (regionSelect) regionSelect.addEventListener("change", renderDemo);
  if (slotSelect) slotSelect.addEventListener("change", renderDemo);
  renderDemo();

  /* Count-up is only a presentation of fixed, dated aggregates. */
  const counters = $$("[data-count-target]");
  const activeCounters = new Map();

  function counterText(element, value) {
    const decimals = Number(element.dataset.countDecimals) || 0;
    const suffix = element.dataset.countSuffix || "";
    return faNumber(value, decimals) + suffix;
  }

  function finishCounter(element) {
    const frame = activeCounters.get(element);
    if (frame !== undefined) cancelAnimationFrame(frame);
    activeCounters.delete(element);
    const output = $(".count-display", element);
    if (output) output.textContent = counterText(element, Number(element.dataset.countTarget));
    element.dataset.counted = "true";
  }

  function finishCounters() {
    if (motionPaused || document.hidden || motionQuery.matches) {
      counters.forEach(element => {
        if (activeCounters.has(element)) finishCounter(element);
      });
    }
  }

  function startCounter(element) {
    if (element.dataset.counted || activeCounters.has(element)) return;
    if (motionPaused || motionQuery.matches || document.hidden) {
      finishCounter(element);
      return;
    }
    const output = $(".count-display", element);
    const target = Number(element.dataset.countTarget);
    if (!output || !Number.isFinite(target)) return;
    const duration = 1150;
    let startTime;
    output.textContent = counterText(element, 0);
    function tick(now) {
      if (motionPaused || motionQuery.matches || document.hidden) {
        finishCounter(element);
        return;
      }
      if (startTime === undefined) startTime = now;
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      output.textContent = counterText(element, target * eased);
      if (progress < 1) activeCounters.set(element, requestAnimationFrame(tick));
      else finishCounter(element);
    }
    activeCounters.set(element, requestAnimationFrame(tick));
  }

  if ("IntersectionObserver" in window && !motionQuery.matches) {
    const counterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          counterObserver.unobserve(entry.target);
          startCounter(entry.target);
        }
      });
    }, { threshold: 0.2 });
    counters.forEach(element => counterObserver.observe(element));
  } else {
    counters.forEach(startCounter);
  }

  document.addEventListener("visibilitychange", finishCounters);
  if (motionQuery.addEventListener) {
    motionQuery.addEventListener("change", event => {
      if (event.matches) {
        motionPaused = true;
        applyMotion();
        finishCounters();
      }
    });
  }

  /* Mark the current section in the primary navigation. */
  if ("IntersectionObserver" in window) {
    const sections = $$("main section[id]");
    const navLinks = $$("#main-nav a[href^='#']");
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          if (link.getAttribute("href") === "#" + entry.target.id) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    sections.forEach(section => navObserver.observe(section));
  }
})();