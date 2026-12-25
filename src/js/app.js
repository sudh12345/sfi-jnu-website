/* ==========================================================================
   SFI JNU Unit — Phase 3 Interactivity Only
   No carousel, no marquee, no scroll animations, no hardcoded copy.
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
  const CHAPTERS = DATA.history?.chapters || [];
  const CHARTER = DATA.charter || {};
  const UI = DATA.ui || {};

  const getCategoryLabel = (catId) => {
    const match = (DATA.campaigns?.categories || []).find((c) => c.id === catId);
    return match ? (match.fullLabel || match.label) : catId;
  };

  /* ---------------- Toast & Clipboard ---------------- */
  let toastTimer = null;
  function showToast(msg) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2800);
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

  /* ---------------- Mobile Menu ---------------- */
  const menuToggle = $("#menu-toggle");
  const mobileMenu = $("#mobile-menu");
  if (menuToggle && mobileMenu) {
    const setMenu = (open) => {
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.textContent = open
        ? (DATA.navigation?.menuCloseLabel || "Close")
        : (DATA.navigation?.menuOpenLabel || "Menu");
      mobileMenu.hidden = !open;
    };
    menuToggle.addEventListener("click", () => setMenu(mobileMenu.hidden));
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setMenu(false));
    });
  }

  /* ---------------- Modal Reader ---------------- */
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
    modalEyebrow.hidden = !eyebrow;
    modalTitle.textContent = title || "";
    modalMeta.textContent = meta || "";
    modalMeta.hidden = !meta;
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
        if (act.href.startsWith("http")) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        a.className = act.className || "btn btn-outline btn-sm";
        a.textContent = act.label;
        modalActions.appendChild(a);
      } else {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = act.className || "btn btn-outline btn-sm";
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
    lastFocused?.focus();
  }

  modalClose?.addEventListener("click", closeModal);
  modalBackdrop?.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  $("#open-charter-btn")?.addEventListener("click", () => {
    openModal({
      title: CHARTER.title,
      meta: CHARTER.meta,
      paragraphs: CHARTER.paragraphs || [],
      bullets: CHARTER.bullets || [],
      actions: [
        {
          label: CHARTER.copyLabel,
          className: "btn btn-outline btn-sm",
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
    const c = CAMPAIGNS.find((item) => item.id === id);
    if (!c) return;
    const actions = [];
    if (DATA.contacts?.whatsappUrl) {
      actions.push({
        label: DATA.campaigns?.modalCtaLabel,
        className: "btn btn-outline btn-sm",
        href: DATA.contacts.whatsappUrl
      });
    }
    openModal({
      eyebrow: getCategoryLabel(c.category),
      title: c.title,
      meta: DATA.campaigns?.modalMeta,
      paragraphs: [c.summary],
      bullets: c.details || [],
      actions
    });
  }

  /* ---------------- Statements Filtering & Modal ---------------- */
  const statementRows = $$("#statement-list .statement-row");
  $$("#statement-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#statement-filters .filter-chip").forEach((c) => c.classList.remove("is-active"));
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
          label: DATA.statements?.viewImageLabel,
          className: "btn btn-outline btn-sm",
          onClick: () => {
            closeModal();
            openLightbox(gIdx, GALLERY);
          }
        });
      }
    }
    actions.push({
      label: DATA.statements?.copySummaryLabel,
      className: "btn btn-outline btn-sm",
      onClick: () => copyText(`${p.title} — ${p.summary}`, DATA.statements?.copiedToast || UI.copyFallbackToast)
    });
    if (p.externalUrl) {
      actions.push({
        label: p.externalLabel || DATA.statements?.defaultExternalLabel,
        className: "btn btn-outline btn-sm",
        href: p.externalUrl
      });
    }

    const paragraphs = [...(p.body || [])];
    if (p.includeContactNote && DATA.contacts) {
      const obs = (DATA.contacts.officeBearers || [])
        .map((ob) => `${ob.role} ${ob.name} (${ob.phone})`)
        .join(" · ");
      paragraphs.push(`${DATA.contacts.email}${obs ? " · " + obs : ""}`);
    }

    openModal({
      eyebrow: [p.displayDate || p.date, p.topic].filter(Boolean).join(" · "),
      title: p.title,
      meta: DATA.statements?.modalMeta,
      paragraphs,
      actions
    });
  }

  /* ---------------- History Filtering & Copy ---------------- */
  const historyCards = $$("#history-list .chapter-card");
  const historyCount = $("#history-count");
  $$("#history-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$("#history-filters .filter-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      const era = chip.dataset.era;
      historyCards.forEach((card) => {
        card.hidden = !(era === "all" || card.dataset.era === era);
      });
      if (historyCount) {
        if (era === "all") {
          historyCount.textContent = formatTpl(DATA.history?.countAllTemplate, {
            count: CHAPTERS.length,
            range: DATA.history?.chronicleRange || ""
          });
        } else {
          const idx = CHAPTERS.findIndex((ch) => ch.id === era);
          const ch = CHAPTERS[idx];
          if (ch) {
            historyCount.textContent = formatTpl(DATA.history?.countOneTemplate, {
              num: idx + 1,
              total: CHAPTERS.length,
              year: ch.year
            });
          }
        }
      }
    });
  });

  $("#copy-chronicle-btn")?.addEventListener("click", () => {
    const fullText = [
      DATA.history?.copyChronicleTitle || "",
      "",
      ...CHAPTERS.map((ch) => `## ${ch.title} (${ch.year})\n\n${(ch.paragraphs || []).join("\n\n")}`)
    ].join("\n\n");
    copyText(fullText, DATA.history?.copyChronicleToast || UI.copyFallbackToast);
  });

  /* ---------------- Upcoming Events (auto-hide past/empty) ---------------- */
  const STORAGE_KEY = "sfi_jnu_rsvps_v2";
  let rsvps = {};
  try { rsvps = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { rsvps = {}; }
  let activeEventFilter = "all";
  const eventsSection = $("#events");
  const eventRows = $$("#event-list .event-row");
  const savedEventCount = $("#saved-event-count");

  function todayIsoIST() {
    const ist = new Date(Date.now() + (5 * 60 + 30) * 60 * 1000);
    return ist.toISOString().slice(0, 10);
  }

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
    if (!eventsSection) return;
    const today = todayIsoIST();
    let upcomingTotal = 0;
    let savedTotal = 0;

    eventRows.forEach((row) => {
      const id = row.dataset.eventId;
      const d = row.dataset.eventDate;
      const isUpcoming = !d || d >= today;
      if (!isUpcoming) {
        row.hidden = true;
        return;
      }
      upcomingTotal += 1;
      const going = Boolean(rsvps[id]);
      if (going) savedTotal += 1;

      const match =
        activeEventFilter === "all" ||
        (activeEventFilter === "saved" ? going : row.dataset.organiser === activeEventFilter);
      row.hidden = !match;

      const btn = row.querySelector(`[data-rsvp-btn="${id}"]`);
      if (btn) {
        btn.classList.toggle("is-active", going);
        btn.setAttribute("aria-pressed", String(going));
        btn.textContent = going ? (DATA.events?.savedLabel || "Saved") : (DATA.events?.saveLabel || "Save");
      }
    });

    if (savedEventCount) savedEventCount.textContent = String(savedTotal);
    eventsSection.hidden = upcomingTotal === 0;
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

  /* ---------------- Gallery Filter, Search & Lightbox ---------------- */
  const galleryGrid = $("#gallery-grid");
  const galleryCards = $$("#gallery-grid .gallery-card");
  const galleryCount = $("#gallery-count");
  const gallerySearch = $("#gallery-search");
  const gallerySearchClear = $("#gallery-search-clear");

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

  let activeGalleryFilter = "all";
  let activeGalleryQuery = "";
  let activeGalleryItems = GALLERY;
  let lightboxIndex = 0;
  let isZoomed = false;

  function updateGalleryVisibility() {
    const q = activeGalleryQuery.trim().toLowerCase();
    const matched = [];
    galleryCards.forEach((card) => {
      const item = GALLERY[Number(card.dataset.galleryIndex)];
      if (!item) return;
      const catOk = activeGalleryFilter === "all" || item.category === activeGalleryFilter;
      const queryOk = !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.caption || "").toLowerCase().includes(q) ||
        (item.tag || "").toLowerCase().includes(q);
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
        emptyEl = document.createElement("p");
        emptyEl.className = "gallery-empty";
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

  gallerySearch?.addEventListener("input", () => {
    activeGalleryQuery = gallerySearch.value;
    if (gallerySearchClear) gallerySearchClear.hidden = !activeGalleryQuery;
    updateGalleryVisibility();
  });

  gallerySearchClear?.addEventListener("click", () => {
    if (gallerySearch) {
      gallerySearch.value = "";
      gallerySearch.focus();
    }
    activeGalleryQuery = "";
    gallerySearchClear.hidden = true;
    updateGalleryVisibility();
  });

  function setLightboxZoom(zoom) {
    isZoomed = zoom;
    lightboxStage?.classList.toggle("is-zoomed", zoom);
    if (lightboxZoomBtn) {
      lightboxZoomBtn.setAttribute("aria-pressed", String(zoom));
      lightboxZoomBtn.textContent = zoom
        ? (UI.lightbox?.zoomOutLabel || "Fit")
        : (UI.lightbox?.zoomInLabel || "Zoom");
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
    const countText = `${lightboxIndex + 1} / ${activeGalleryItems.length}`;
    lightboxCounter.textContent = item.tag ? `${countText} · ${item.tag}` : countText;
    lightboxDownload.href = item.src;
    lightboxDownload.download = item.src.split("/").pop();
    if (item.url) {
      lightboxLink.href = item.url;
      lightboxLink.textContent = item.linkLabel || UI.lightbox?.sourceLabel || "Source";
      lightboxLink.hidden = false;
    } else {
      lightboxLink.hidden = true;
    }
    lightboxBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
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

  /* ---------------- Delegated Clicks & Keys ---------------- */
  document.addEventListener("click", (e) => {
    const copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) {
      copyText(copyBtn.dataset.copy, formatTpl(UI.copyToastTemplate, { label: copyBtn.dataset.copyLabel || UI.copyDefaultLabel }));
      return;
    }
    const card = e.target.closest("[data-gallery-index]");
    if (card) {
      const item = GALLERY[Number(card.dataset.galleryIndex)];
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
      const idx = CHAPTERS.findIndex((ch) => ch.id === chapterBtn.dataset.chapterId);
      const ch = CHAPTERS[idx];
      if (ch) {
        copyText(`${ch.title} (${ch.year})\n\n${(ch.paragraphs || []).join("\n\n")}`, formatTpl(DATA.history?.copyChapterToastTemplate, { num: idx + 1 }));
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
      showToast(rsvps[id] ? formatTpl(DATA.events?.savedToastTemplate, { title: ev.title }) : (DATA.events?.removedToast || ""));
      return;
    }
    const icsBtn = e.target.closest("[data-ics-btn]");
    if (icsBtn) {
      const ev = EVENTS.find((item) => item.id === icsBtn.dataset.icsBtn);
      if (ev) downloadICS(ev);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeLightbox();
    } else if (lightboxBackdrop && !lightboxBackdrop.hidden) {
      if (e.key === "ArrowLeft") openLightbox(lightboxIndex - 1);
      if (e.key === "ArrowRight") openLightbox(lightboxIndex + 1);
    }
  });
})();
