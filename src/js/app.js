/* ==========================================================================
   SFI JNU Unit — Layout & Interactivity Only
   All content, labels, categories, and links come from content/*.json
   via the build-time #site-data JSON payload.
   ========================================================================== */

(() => {
  "use strict";

  const dataEl = document.getElementById("site-data");
  const DATA = dataEl ? JSON.parse(dataEl.textContent) : null;
  if (!DATA) return;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const formatTpl = (tpl, vars = {}) =>
    String(tpl || "").replace(/\{(\w+)\}/g, (_, k) =>
      vars[k] !== undefined ? String(vars[k]) : ""
    );

  const GALLERY = DATA.gallery?.items || [];
  const CAMPAIGNS = DATA.campaigns?.items || [];
  const STATEMENTS = DATA.statements?.items || [];
  const EVENTS = DATA.events?.items || [];
  const HISTORY_CHAPTERS = DATA.history?.chapters || [];
  const HERO_SLIDES = DATA.hero?.slides || [];
  const CHARTER = DATA.charter || {};
  const UI = DATA.ui || {};

  const getCategoryLabel = (catId, useFull = true) => {
    const match = (DATA.campaigns?.categories || []).find((c) => c.id === catId);
    if (!match) return catId;
    return useFull && match.fullLabel ? match.fullLabel : match.label;
  };

  /* ---------------- Toast & Clipboard ---------------- */
  let toastTimer = null;
  function showToast(msg) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  function fallbackCopy(value, label) {
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch {}
    ta.remove();
    showToast(label);
  }

  function copyText(value, label = UI.copyFallbackToast || "") {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value)
        .then(() => showToast(label))
        .catch(() => fallbackCopy(value, label));
    } else {
      fallbackCopy(value, label);
    }
  }

  /* ---------------- Scroll Progress & Header Spy ---------------- */
  const header = $("#site-header");
  const scrollProgress = $("#scroll-progress");
  const navLinks = $$("#primary-nav .nav-link");
  const observedSections = navLinks
    .map((a) => {
      const href = a.getAttribute("href") || "";
      return href.startsWith("#") ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  function handleScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (scrollProgress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
      scrollProgress.style.width = `${pct}%`;
    }

    let activeId = "";
    const marker = y + 180;
    observedSections.forEach((sec) => {
      if (sec.offsetTop <= marker) activeId = sec.id;
    });
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === `#${activeId}`);
    });
  }
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* ---------------- Full-Screen Index Drawer ---------------- */
  const mobileToggle = $("#mobile-toggle");
  const indexDrawer = $("#index-drawer");
  const toggleLabel = mobileToggle ? $(".toggle-label", mobileToggle) : null;

  function setDrawerOpen(open) {
    if (!mobileToggle || !indexDrawer) return;
    mobileToggle.setAttribute("aria-expanded", String(open));
    indexDrawer.hidden = !open;
    if (toggleLabel) {
      toggleLabel.textContent = open
        ? (DATA.navigation?.toggleCloseLabel || "")
        : (DATA.navigation?.toggleOpenLabel || "");
    }
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (mobileToggle && indexDrawer) {
    mobileToggle.addEventListener("click", () => setDrawerOpen(indexDrawer.hidden));
    indexDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });
  }

  /* ---------------- Hero Carousel ---------------- */
  const hero = $(".hero");
  const slides = $$(".hero-slide");
  const heroTabs = $$(".hero-tab");
  const heroToggle = $("#hero-toggle");
  const heroKicker = $("#hero-kicker");
  const heroTitle = $("#hero-title");
  const heroSubline = $("#hero-subline");
  const heroLead = $("#hero-lead");
  const heroPrimaryCta = $("#hero-primary-cta");
  const heroSecondaryCta = $("#hero-secondary-cta");

  let activeSlide = 0;
  let heroPaused = false;
  let heroInterval = null;
  const SLIDE_DURATION = DATA.hero?.autoPlayMs || 7000;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function renderHeroTitle(target, slide) {
    if (!target) return;
    target.textContent = "";
    target.appendChild(document.createTextNode(`${slide.titleLine1 || ""} `));
    if (slide.titleAccent) {
      const amp = document.createElement("span");
      amp.className = "hero-amp";
      amp.textContent = slide.titleAccent;
      target.appendChild(amp);
    }
    if (slide.titleLine2) {
      target.appendChild(document.createElement("br"));
      target.appendChild(document.createTextNode(slide.titleLine2));
    }
  }

  function applyLinkAttrs(el, href, label, isExternal) {
    if (!el) return;
    el.textContent = formatTpl(label, { galleryCount: GALLERY.length });
    el.href = href || "#";
    if (isExternal) {
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    } else {
      el.removeAttribute("target");
      el.removeAttribute("rel");
    }
  }

  function setSlide(index) {
    if (!slides.length) return;
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === activeSlide));
    heroTabs.forEach((tab, i) => {
      const isActive = i === activeSlide;
      tab.classList.remove("is-active");
      void tab.offsetWidth;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    const data = HERO_SLIDES[activeSlide];
    if (data) {
      if (heroKicker) heroKicker.textContent = data.kicker || "";
      renderHeroTitle(heroTitle, data);
      if (heroSubline) heroSubline.textContent = data.subline || "";
      if (heroLead) heroLead.textContent = data.lead || "";
      applyLinkAttrs(heroPrimaryCta, data.primaryHref, data.primaryLabel, data.primaryExternal);
      applyLinkAttrs(heroSecondaryCta, data.secondaryHref, data.secondaryLabel, data.secondaryExternal);
    }
  }

  function startHeroAuto() {
    clearInterval(heroInterval);
    if (!hero || slides.length < 2) return;
    hero.classList.toggle("is-paused", heroPaused);
    if (heroPaused || prefersReduced) return;
    heroInterval = setInterval(() => setSlide(activeSlide + 1), SLIDE_DURATION);
  }

  heroTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setSlide(Number(tab.dataset.slideTarget));
      startHeroAuto();
    });
  });

  $("#hero-prev")?.addEventListener("click", () => {
    setSlide(activeSlide - 1);
    startHeroAuto();
  });

  $("#hero-next")?.addEventListener("click", () => {
    setSlide(activeSlide + 1);
    startHeroAuto();
  });

  if (heroToggle) {
    heroToggle.addEventListener("click", () => {
      heroPaused = !heroPaused;
      heroToggle.setAttribute("aria-pressed", String(heroPaused));
      heroToggle.setAttribute(
        "aria-label",
        heroPaused ? (DATA.hero?.playLabel || "") : (DATA.hero?.pauseLabel || "")
      );
      heroToggle.innerHTML = heroPaused ? "&#9654;" : "&#10074;&#10074;";
      startHeroAuto();
    });
  }

  const heroVisual = $("#hero-visual");
  if (heroVisual && slides.length > 1) {
    let heroTouchStartX = 0;
    heroVisual.addEventListener("touchstart", (e) => {
      heroTouchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    heroVisual.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - heroTouchStartX;
      if (Math.abs(dx) > 48) {
        setSlide(activeSlide + (dx < 0 ? 1 : -1));
        startHeroAuto();
      }
    }, { passive: true });
  }
  startHeroAuto();

  /* ---------------- Count-Up Stats & Scroll Reveal ---------------- */
  function parseStatText(raw) {
    const str = String(raw || "").trim();
    const m = str.match(/^([^0-9]*)([0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?)(.*)$/);
    if (!m) return null;
    const prefix = m[1];
    const numStr = m[2];
    const suffix = m[3];
    const target = parseFloat(numStr.replace(/,/g, ""));
    if (Number.isNaN(target)) return null;
    const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
    const useCommas = numStr.includes(",");
    const isYear = !prefix && !suffix && decimals === 0 && target >= 1900 && target <= 2100;
    return { raw: str, prefix, target, decimals, useCommas, suffix, isYear };
  }

  function formatStatNum(val, parsed) {
    const fixed = parsed.decimals > 0 ? val.toFixed(parsed.decimals) : String(Math.round(val));
    if (!parsed.useCommas) return fixed;
    const [intPart, fracPart] = fixed.split(".");
    const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return fracPart !== undefined ? `${withCommas}.${fracPart}` : withCommas;
  }

  function animateCounter(el) {
    const parsed = parseStatText(el.textContent);
    if (!parsed || prefersReduced) return;
    const start = parsed.isYear ? Math.max(0, parsed.target - 70) : 0;
    const duration = 1100;
    const t0 = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = start + (parsed.target - start) * eased;
      el.textContent = p >= 1
        ? parsed.raw
        : `${parsed.prefix}${formatStatNum(val, parsed)}${parsed.suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    $$("[data-count-value]").forEach((el) => counterObserver.observe(el));
  }

  if (!prefersReduced && "IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach((el) => revealObs.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------------- Vision / About Tabs ---------------- */
  const edTabs = $$(".ed-tab");
  const edPanels = $$(".ed-panel");
  edTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.getAttribute("aria-controls");
      edTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      edPanels.forEach((panel) => {
        const show = panel.id === targetId;
        panel.hidden = !show;
        panel.classList.toggle("is-active", show);
      });
    });
  });

  /* ---------------- Modal Reader / Charter ---------------- */
  const modalBackdrop = $("#modal-backdrop");
  const modalClose = $("#modal-close");
  const modalEyebrow = $("#modal-eyebrow");
  const modalTitle = $("#modal-title");
  const modalMeta = $("#modal-meta");
  const modalBody = $("#modal-body");
  const modalActions = $("#modal-actions");
  let lastFocused = null;

  function openModal({ eyebrow, title, meta, paragraphs = [], bullets = [], actions = [] }) {
    if (!modalBackdrop) return;
    lastFocused = document.activeElement;
    modalEyebrow.textContent = eyebrow || "";
    modalTitle.textContent = title || "";
    modalMeta.textContent = meta || "";
    modalBody.innerHTML = "";
    paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      modalBody.appendChild(p);
    });
    if (bullets.length) {
      const ul = document.createElement("ul");
      bullets.forEach((b) => {
        const li = document.createElement("li");
        li.textContent = b;
        ul.appendChild(li);
      });
      modalBody.appendChild(ul);
    }
    modalActions.innerHTML = "";
    actions.forEach((act) => {
      if (act.href) {
        const a = document.createElement("a");
        a.href = act.href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.className = act.className || "btn btn-outline-dark";
        a.textContent = act.label;
        modalActions.appendChild(a);
      } else {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = act.className || "btn btn-outline-dark";
        btn.textContent = act.label;
        btn.addEventListener("click", act.onClick);
        modalActions.appendChild(btn);
      }
    });
    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose?.focus();
  }

  function closeModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  modalClose?.addEventListener("click", closeModal);
  modalBackdrop?.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  $("#open-charter-btn")?.addEventListener("click", () => {
    openModal({
      eyebrow: CHARTER.eyebrow,
      title: CHARTER.title,
      meta: CHARTER.meta,
      paragraphs: CHARTER.paragraphs || [],
      bullets: CHARTER.bullets || [],
      actions: [
        {
          label: CHARTER.joinLabel,
          className: "btn btn-primary",
          onClick: () => {
            closeModal();
            document.getElementById("join")?.scrollIntoView({ behavior: "smooth" });
          }
        },
        {
          label: CHARTER.copyLabel,
          className: "btn btn-outline-dark",
          onClick: () => {
            const text = (CHARTER.bullets || []).map((b, i) => `${i + 1}. ${b}`).join("\n");
            copyText(text, CHARTER.copiedToast || UI.copyFallbackToast);
          }
        }
      ]
    });
  });

  /* ---------------- Campaigns Filtering & Modal ---------------- */
  const campaignCards = $$("#campaign-grid .campaign-card");
  $$("#campaign-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#campaign-filters .filter-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      const filter = chip.dataset.filter;
      campaignCards.forEach((card) => {
        card.hidden = !(filter === "all" || card.dataset.category === filter);
      });
    });
  });

  function openCampaignModal(id) {
    const idx = CAMPAIGNS.findIndex((c) => c.id === id);
    if (idx === -1) return;
    const c = CAMPAIGNS[idx];
    const gIdx = GALLERY.findIndex((g) => g.src === c.thumb);
    const actions = [];
    if (DATA.contacts?.whatsappUrl) {
      actions.push({
        label: DATA.campaigns?.modalCtaLabel,
        className: "btn btn-primary",
        href: DATA.contacts.whatsappUrl
      });
    }
    if (gIdx !== -1) {
      actions.push({
        label: DATA.campaigns?.inspectPlateLabel,
        className: "btn btn-outline-dark",
        onClick: () => {
          closeModal();
          openLightbox(gIdx, GALLERY);
        }
      });
    }
    openModal({
      eyebrow: `${DATA.campaigns?.modalEyebrowPrefix || ""} ${String(idx + 1).padStart(2, "0")} · ${getCategoryLabel(c.category, true)}`,
      title: c.title,
      meta: DATA.campaigns?.modalMeta,
      paragraphs: [c.summary],
      bullets: c.details || [],
      actions
    });
  }

  /* ---------------- History Filtering, Survey Bars & Copy ---------------- */
  const historyTimeline = $("#history-timeline");
  const historyCards = $$("#history-timeline .chronicle-card");
  const historyCount = $("#history-count");

  function animateSurveyBars() {
    if (prefersReduced || !historyTimeline) return;
    $$(".survey-fill", historyTimeline).forEach((bar) => {
      const target = bar.dataset.barPct;
      bar.style.width = "0%";
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          bar.style.width = `${target}%`;
        });
      });
    });
  }

  $$("#history-filters .era-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#history-filters .era-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      const era = chip.dataset.era;
      historyCards.forEach((card) => {
        card.hidden = !(era === "all" || card.dataset.era === era);
      });
      if (historyCount) {
        if (era === "all") {
          historyCount.textContent = formatTpl(DATA.history?.countAllTemplate, {
            count: HISTORY_CHAPTERS.length,
            range: DATA.history?.chronicleRange || ""
          });
        } else {
          const idx = HISTORY_CHAPTERS.findIndex((ch) => ch.id === era);
          const ch = HISTORY_CHAPTERS[idx];
          if (ch) {
            historyCount.textContent = formatTpl(DATA.history?.countOneTemplate, {
              num: String(idx + 1).padStart(2, "0"),
              total: HISTORY_CHAPTERS.length,
              year: ch.year
            });
          }
        }
      }
      if (era === "scholarships") animateSurveyBars();
    });
  });

  if (historyTimeline && !prefersReduced && "IntersectionObserver" in window) {
    const surveyObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateSurveyBars();
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    const surveyTarget = $("#history-scholarships");
    if (surveyTarget) surveyObs.observe(surveyTarget);
  }

  $("#copy-chronicle-btn")?.addEventListener("click", () => {
    const fullText = [
      DATA.history?.copyChronicleTitle || "",
      "",
      ...HISTORY_CHAPTERS.map((ch, i) =>
        `## ${String(i + 1).padStart(2, "0")}. ${ch.title} (${ch.year})\n\n${(ch.paragraphs || []).join("\n\n")}`
      )
    ].join("\n\n");
    copyText(fullText, DATA.history?.copyChronicleToast || UI.copyFallbackToast);
  });

  /* ---------------- Gallery Filter, Search, View Toggle & Lightbox ---------------- */
  const galleryGrid = $("#gallery-grid");
  const galleryCards = $$("#gallery-grid .poster-card");
  const galleryCount = $("#gallery-count");
  const gallerySearch = $("#gallery-search");
  const gallerySearchClear = $("#gallery-search-clear");
  const viewButtons = $$(".view-toggle button");

  const lightboxBackdrop = $("#lightbox-backdrop");
  const lightboxStage = $("#lightbox-stage");
  const lightboxImg = $("#lightbox-img");
  const lightboxTitle = $("#lightbox-title");
  const lightboxCaption = $("#lightbox-caption");
  const lightboxLink = $("#lightbox-link");
  const lightboxDownload = $("#lightbox-download");
  const lightboxCounter = $("#lightbox-counter");
  const lightboxZoomBtn = $("#lightbox-zoom");
  const lightboxCopyLink = $("#lightbox-copy-link");
  const lightboxFilmstrip = $("#lightbox-filmstrip");

  let activeGalleryFilter = "all";
  let activeGalleryQuery = "";
  let activeGalleryItems = GALLERY;
  let lightboxIndex = 0;
  let isZoomed = false;

  function updateGalleryVisibility() {
    const q = activeGalleryQuery.trim().toLowerCase();
    const matched = [];
    galleryCards.forEach((card) => {
      const idx = Number(card.dataset.galleryIndex);
      const item = GALLERY[idx];
      if (!item) return;
      const catOk = activeGalleryFilter === "all" || item.category === activeGalleryFilter;
      const queryOk = !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.caption || "").toLowerCase().includes(q) ||
        (item.tag || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q);
      const show = catOk && queryOk;
      card.hidden = !show;
      if (show) matched.push(item);
    });

    activeGalleryItems = matched;
    if (galleryCount) {
      galleryCount.textContent = formatTpl(DATA.gallery?.countTemplate, {
        shown: matched.length,
        total: GALLERY.length
      });
    }

    let emptyEl = galleryGrid ? $(".gallery-empty", galleryGrid) : null;
    if (!matched.length && galleryGrid) {
      if (!emptyEl) {
        emptyEl = document.createElement("div");
        emptyEl.className = "gallery-empty";
        emptyEl.style.columnSpan = "all";
        galleryGrid.appendChild(emptyEl);
      }
      emptyEl.textContent = formatTpl(DATA.gallery?.emptyTemplate, { query: q });
    } else if (emptyEl) {
      emptyEl.remove();
    }
  }

  $$("#gallery-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#gallery-filters .filter-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      activeGalleryFilter = chip.dataset.gfilter;
      updateGalleryVisibility();
    });
  });

  if (gallerySearch) {
    gallerySearch.addEventListener("input", () => {
      activeGalleryQuery = gallerySearch.value;
      if (gallerySearchClear) gallerySearchClear.hidden = !activeGalleryQuery;
      updateGalleryVisibility();
    });
  }

  if (gallerySearchClear) {
    gallerySearchClear.addEventListener("click", () => {
      if (gallerySearch) {
        gallerySearch.value = "";
        gallerySearch.focus();
      }
      activeGalleryQuery = "";
      gallerySearchClear.hidden = true;
      updateGalleryVisibility();
    });
  }

  viewButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.dataset.view;
      viewButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      galleryGrid?.classList.toggle("is-sheet", view === "sheet");
    });
  });

  function setLightboxZoom(zoom) {
    isZoomed = zoom;
    lightboxStage?.classList.toggle("is-zoomed", zoom);
    if (lightboxZoomBtn) {
      lightboxZoomBtn.setAttribute("aria-pressed", String(zoom));
      lightboxZoomBtn.textContent = zoom
        ? (UI.lightbox?.zoomOutLabel || "")
        : (UI.lightbox?.zoomInLabel || "");
    }
    if (!zoom && lightboxStage) {
      lightboxStage.scrollTop = 0;
      lightboxStage.scrollLeft = 0;
    }
  }

  function renderFilmstrip() {
    if (!lightboxFilmstrip) return;
    lightboxFilmstrip.innerHTML = "";
    activeGalleryItems.forEach((item, idx) => {
      const thumb = document.createElement("button");
      thumb.type = "button";
      thumb.className = `film-thumb ${idx === lightboxIndex ? "is-active" : ""}`;
      thumb.setAttribute("aria-label", `${UI.lightbox?.jumpToPrefix || ""}${item.title}`);
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = "";
      thumb.appendChild(img);
      thumb.addEventListener("click", () => openLightbox(idx, activeGalleryItems));
      lightboxFilmstrip.appendChild(thumb);
    });
    const activeThumb = lightboxFilmstrip.children[lightboxIndex];
    if (activeThumb?.scrollIntoView) {
      activeThumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  function openLightbox(idx, items = activeGalleryItems) {
    if (!lightboxBackdrop) return;
    activeGalleryItems = items.length ? items : GALLERY;
    if (!activeGalleryItems.length) return;
    lightboxIndex = (idx + activeGalleryItems.length) % activeGalleryItems.length;
    const item = activeGalleryItems[lightboxIndex];
    setLightboxZoom(false);
    lightboxImg.src = item.src;
    lightboxImg.alt = item.title || "";
    lightboxTitle.textContent = item.title || "";
    lightboxCaption.textContent = item.caption || "";
    const countText = `${String(lightboxIndex + 1).padStart(2, "0")} / ${String(activeGalleryItems.length).padStart(2, "0")}`;
    lightboxCounter.textContent = item.tag ? `${countText} · ${item.tag}` : countText;
    lightboxDownload.href = item.src;
    lightboxDownload.download = item.src.split("/").pop();
    if (item.url) {
      lightboxLink.href = item.url;
      lightboxLink.textContent = item.linkLabel || UI.lightbox?.sourceLabel || "";
      lightboxLink.hidden = false;
    } else {
      lightboxLink.hidden = true;
    }
    lightboxBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    renderFilmstrip();
  }

  function closeLightbox() {
    if (!lightboxBackdrop || lightboxBackdrop.hidden) return;
    setLightboxZoom(false);
    lightboxBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  $("#lightbox-close")?.addEventListener("click", closeLightbox);
  $("#lightbox-prev")?.addEventListener("click", () => openLightbox(lightboxIndex - 1));
  $("#lightbox-next")?.addEventListener("click", () => openLightbox(lightboxIndex + 1));
  lightboxZoomBtn?.addEventListener("click", () => setLightboxZoom(!isZoomed));
  lightboxImg?.addEventListener("click", () => setLightboxZoom(!isZoomed));
  lightboxCopyLink?.addEventListener("click", () => {
    const item = activeGalleryItems[lightboxIndex];
    if (item?.url) copyText(item.url, UI.lightbox?.sourceCopiedToast || UI.copyFallbackToast);
  });
  lightboxBackdrop?.addEventListener("click", (e) => {
    if (e.target === lightboxBackdrop) closeLightbox();
  });

  if (lightboxStage) {
    let lbTouchStartX = 0;
    lightboxStage.addEventListener("touchstart", (e) => {
      if (!isZoomed) lbTouchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    lightboxStage.addEventListener("touchend", (e) => {
      if (isZoomed) return;
      const dx = e.changedTouches[0].clientX - lbTouchStartX;
      if (Math.abs(dx) > 54) openLightbox(lightboxIndex + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* ---------------- Statements / Parchas Filtering & Modal ---------------- */
  const statementRows = $$("#parcha-list .parcha-row");
  $$("#pamphlet-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#pamphlet-filters .filter-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      const filter = chip.dataset.pfilter;
      statementRows.forEach((row) => {
        row.hidden = !(filter === "all" || row.dataset.topic === filter);
      });
    });
  });

  function openStatementModal(id) {
    const p = STATEMENTS.find((item) => item.id === id);
    if (!p) return;
    const actions = [];
    if (p.imageSrc && p.id !== "st-56-years") {
      const gIdx = GALLERY.findIndex((g) => g.src === p.imageSrc);
      if (gIdx !== -1) {
        actions.push({
          label: DATA.statements?.inspectOriginalLabel,
          className: "btn btn-primary",
          onClick: () => {
            closeModal();
            openLightbox(gIdx, GALLERY);
          }
        });
      }
    }
    actions.push({
      label: DATA.statements?.copySummaryLabel,
      className: "btn btn-outline-dark",
      onClick: () => copyText(`${p.title} — ${p.summary}`, DATA.statements?.copiedToast || UI.copyFallbackToast)
    });
    if (p.externalUrl) {
      if (p.externalUrl.startsWith("#")) {
        actions.push({
          label: p.externalLabel || DATA.statements?.defaultJumpLabel,
          className: "btn btn-outline-dark",
          onClick: () => {
            closeModal();
            document.querySelector(p.externalUrl)?.scrollIntoView({ behavior: "smooth" });
          }
        });
      } else {
        actions.push({
          label: p.externalLabel || DATA.statements?.defaultExternalLabel,
          className: "btn btn-outline-dark",
          href: p.externalUrl
        });
      }
    }

    const paragraphs = [...(p.body || [])];
    if (p.includeContactNote && DATA.contacts) {
      const obs = (DATA.contacts.officeBearers || [])
        .map((ob) => `${ob.role} ${ob.name} (${ob.phone})`)
        .join(" · ");
      paragraphs.push(`${DATA.contacts.email}${obs ? " · " + obs : ""}`);
    }

    openModal({
      eyebrow: `${p.date} · ${p.topic}`,
      title: p.title,
      meta: DATA.statements?.modalMeta,
      paragraphs,
      actions
    });
  }

  /* ---------------- Campus Events Filtering, Saved State & .ics Export ---------------- */
  const STORAGE_KEY = "sfi_jnu_rsvps_v2";
  let rsvps = {};
  try { rsvps = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { rsvps = {}; }
  let activeEventFilter = "all";
  const eventList = $("#event-list");
  const eventRows = $$("#event-list .event-row");
  const savedEventCount = $("#saved-event-count");

  function downloadICS(ev) {
    const clean = (s) => (s || "").replace(/[,;]/g, "\\$&").replace(/\n/g, " ");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      `PRODID:${DATA.events?.icsProdId || ""}`,
      "BEGIN:VEVENT",
      `UID:${ev.id}@sfijnuunit`,
      `DTSTART:${ev.isoDate}`,
      `DTEND:${ev.isoEnd}`,
      `SUMMARY:${clean(ev.title)}`,
      `LOCATION:${clean(ev.venue)}`,
      `DESCRIPTION:${clean(ev.description)}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ev.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(formatTpl(DATA.events?.icsToastTemplate, { id: ev.id }));
  }

  function syncEvents() {
    const savedTotal = EVENTS.filter((ev) => Boolean(rsvps[ev.id])).length;
    if (savedEventCount) savedEventCount.textContent = String(savedTotal);

    let shown = 0;
    eventRows.forEach((row) => {
      const id = row.dataset.eventId;
      const ev = EVENTS.find((item) => item.id === id);
      if (!ev) return;
      const going = Boolean(rsvps[id]);
      const match =
        activeEventFilter === "all" ||
        (activeEventFilter === "saved" ? going : row.dataset.organiser === activeEventFilter);
      row.hidden = !match;
      if (match) shown += 1;

      const countEl = row.querySelector(`[data-rsvp-count="${id}"]`);
      if (countEl) {
        countEl.textContent = `${(Number(ev.baseCount) || 0) + (going ? 1 : 0)} ${DATA.events?.interestedSuffix || ""}`;
      }
      const btn = row.querySelector(`[data-rsvp-btn="${id}"]`);
      if (btn) {
        btn.classList.toggle("is-going", going);
        btn.setAttribute("aria-pressed", String(going));
        btn.textContent = going ? (DATA.events?.savedLabel || "") : (DATA.events?.saveLabel || "");
      }
    });

    if (eventList) {
      let emptyEl = $(".event-empty-msg", eventList);
      if (!shown) {
        if (!emptyEl) {
          emptyEl = document.createElement("div");
          emptyEl.className = "event-empty-msg";
          emptyEl.style.cssText = "padding:2.5rem 0;font-family:var(--font-mono);font-size:0.84rem;color:var(--text-ink-muted);";
          eventList.appendChild(emptyEl);
        }
        emptyEl.textContent = activeEventFilter === "saved"
          ? (DATA.events?.emptySaved || "")
          : (DATA.events?.emptyAll || "");
      } else if (emptyEl) {
        emptyEl.remove();
      }
    }
  }
  syncEvents();

  $$("#event-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#event-filters .filter-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      activeEventFilter = chip.dataset.efilter;
      syncEvents();
    });
  });

  /* ---------------- Delegated Click & Keyboard Actions ---------------- */
  document.addEventListener("click", (e) => {
    const copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) {
      const val = copyBtn.dataset.copy;
      const lbl = copyBtn.dataset.copyLabel || UI.copyDefaultLabel || "";
      copyText(val, formatTpl(UI.copyToastTemplate, { label: lbl }));
      return;
    }

    const inspectEl = e.target.closest("[data-inspect-src]");
    if (inspectEl) {
      const src = inspectEl.dataset.inspectSrc;
      const idx = GALLERY.findIndex((item) => item.src === src);
      if (idx !== -1) openLightbox(idx, GALLERY);
      return;
    }

    const posterCard = e.target.closest("[data-gallery-index]");
    if (posterCard) {
      const item = GALLERY[Number(posterCard.dataset.galleryIndex)];
      const idx = item ? activeGalleryItems.indexOf(item) : -1;
      if (idx !== -1) openLightbox(idx, activeGalleryItems);
      return;
    }

    const campaignBtn = e.target.closest("[data-open-campaign]");
    if (campaignBtn) {
      openCampaignModal(campaignBtn.dataset.openCampaign);
      return;
    }

    const statementBtn = e.target.closest("[data-open-statement]");
    if (statementBtn) {
      openStatementModal(statementBtn.dataset.openStatement);
      return;
    }

    const chapterBtn = e.target.closest("[data-chapter-id]");
    if (chapterBtn) {
      const idx = HISTORY_CHAPTERS.findIndex((ch) => ch.id === chapterBtn.dataset.chapterId);
      const ch = HISTORY_CHAPTERS[idx];
      if (ch) {
        const text = `${ch.title} (${ch.year})\n\n${(ch.paragraphs || []).join("\n\n")}`;
        copyText(text, formatTpl(DATA.history?.copyChapterToastTemplate, { num: String(idx + 1).padStart(2, "0") }));
      }
      return;
    }

    const rsvpBtn = e.target.closest("[data-rsvp-btn]");
    if (rsvpBtn) {
      const id = rsvpBtn.dataset.rsvpBtn;
      const ev = EVENTS.find((item) => item.id === id);
      if (!ev) return;
      rsvps[id] = !rsvps[id];
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rsvps)); } catch {}
      syncEvents();
      showToast(
        rsvps[id]
          ? formatTpl(DATA.events?.savedToastTemplate, { title: ev.title })
          : (DATA.events?.removedToast || "")
      );
      return;
    }

    const icsBtn = e.target.closest("[data-ics-btn]");
    if (icsBtn) {
      const ev = EVENTS.find((item) => item.id === icsBtn.dataset.icsBtn);
      if (ev) downloadICS(ev);
      return;
    }

    const jumpFilter = e.target.closest("[data-jump-event-filter]");
    if (jumpFilter) {
      const target = jumpFilter.dataset.jumpEventFilter;
      activeEventFilter = target;
      $$("#event-filters .filter-chip").forEach((chip) => {
        chip.classList.toggle("is-active", chip.dataset.efilter === target);
      });
      syncEvents();
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-inspect-src]:not(button):not(a)")) {
      e.preventDefault();
      const idx = GALLERY.findIndex((item) => item.src === e.target.dataset.inspectSrc);
      if (idx !== -1) openLightbox(idx, GALLERY);
      return;
    }

    if (e.key === "Escape") {
      setDrawerOpen(false);
      closeModal();
      closeLightbox();
    } else if (lightboxBackdrop && !lightboxBackdrop.hidden) {
      if (e.key === "ArrowLeft") openLightbox(lightboxIndex - 1);
      if (e.key === "ArrowRight") openLightbox(lightboxIndex + 1);
      if (e.key === "+" || e.key === "=") setLightboxZoom(true);
      if (e.key === "-") setLightboxZoom(false);
    }
  });
})();
