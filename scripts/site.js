(() => {
  "use strict";

  const SPREADSHEET_ID = "1eQdi_cnIBEg2jKa5_eMP4ndlofyYtHKYhBT_W-izMEo";
  const csvUrl = (gid) =>
    `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${gid}`;
  const SHEETS = {
    media:   csvUrl("1203661633"),
    sermons: csvUrl("116420441"),
    events:  csvUrl("684579540"),
  };

  const STRIP_LIMIT = 3;
  const SERMON_LIMIT = 6;

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isFeatured = (o) => {
    const f = (o.featured || "").toLowerCase();
    return f === "" || f === "yes" || f === "true" || f === "1";
  };

  const burger = $("#burger");
  const overlay = $("#overlay");
  if (burger) burger.addEventListener("click", () => document.body.classList.toggle("menu-open"));
  if (overlay) $$("a", overlay).forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu-open")));

  const nav = $(".nav");
  if (nav) {
    const onScroll = () => { nav.style.paddingTop = scrollY > 40 ? "12px" : "22px"; };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
  }

  let revealObserver = null;
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); revealObserver.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
  }
  const observeReveal = (root = document) => {
    const els = $$(".reveal:not(.in)", root);
    if (!revealObserver) { els.forEach((el) => el.classList.add("in")); return; }
    els.forEach((el) => revealObserver.observe(el));
  };
  observeReveal();

  const FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycbxi-lflaYVhoExcknjEJxgN37twboBjrAIFCzBwV5TiiMbdnFLhHnMjK34SfEvdxib-cQ/exec";
  $$("form[data-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const btn = form.querySelector("button[type=submit]");
      const payload = { form: form.dataset.form };
      $$("input, textarea", form).forEach((el) => {
        if (!el.name) return;
        if (el.type === "checkbox") { if (el.checked) (payload[el.name] = payload[el.name] || []).push(el.value); return; }
        payload[el.name] = (el.value || "").trim();
      });
      let note = form.querySelector(".form-status");
      if (!note) { note = document.createElement("p"); note.className = "form-status"; form.appendChild(note); }
      const setNote = (html, ok) => { note.innerHTML = html; note.style.color = ok ? "var(--sage)" : "var(--clay)"; };
      const label = btn ? btn.textContent : "";
      if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
      setNote("Sending&hellip;", true);
      fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) })
        .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json().catch(() => ({ ok: true })); })
        .then((res) => {
          if (res && res.ok === false) throw new Error(res.error || "error");
          form.reset();
          setNote("Thank you. Your message is on its way, and we'll be in touch soon.", true);
        })
        .catch((err) => {
          console.warn("[stlukes] form submit failed:", err);
          setNote('Something went wrong. Please email us at <a href="mailto:churchoffice@stlukeslutheranchurch.org">churchoffice@stlukeslutheranchurch.org</a>.', false);
        })
        .finally(() => { if (btn) { btn.disabled = false; btn.textContent = label || "Send"; } });
    });
  });

  const parseCSV = (text) => {
    const rows = [];
    let row = [], field = "", inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQuotes) {
        if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (c === '"') inQuotes = false;
        else field += c;
      } else if (c === '"') inQuotes = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = "";
      } else field += c;
    }
    if (field !== "" || row.length > 0) { row.push(field); rows.push(row); }
    return rows;
  };

  const rowsToObjects = (rows) => {
    if (!rows.length) return [];
    const headers = rows[0].map((h) => h.trim());
    return rows.slice(1)
      .filter((r) => r.some((cell) => cell && cell.trim() !== ""))
      .map((r) => {
        const obj = {};
        headers.forEach((h, i) => { obj[h] = (r[i] ?? "").trim(); });
        return obj;
      });
  };

  const fetchSheet = (url) =>
    fetch(url, { cache: "no-store" })
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
      .then((csv) => rowsToObjects(parseCSV(csv)));

  const escapeHTML = (s) => String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  // drive share links don't return image bytes, point them at the thumbnail endpoint
  const escapeURL = (s) => {
    let v = String(s ?? "").trim();
    if (!/^(https?:)?\/\//i.test(v)) return "";
    const drive =
      v.match(/^https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i) ||
      v.match(/^https?:\/\/drive\.google\.com\/(?:open|uc)\?[^#]*[?&]?id=([a-zA-Z0-9_-]+)/i);
    if (drive) v = `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w2000`;
    return v.replace(/'/g, "%27").replace(/"/g, "%22");
  };

  const PIN_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
  const ARROW = `<span class="arr">&rarr;</span>`;
  const CROSS_WATERMARK = `<svg class="cross-watermark" viewBox="0 0 24 36"><path d="M10 0h4v11h10v4H14v21h-4V15H0v-4h10z" fill="currentColor"/></svg>`;
  const ARROW_IC = `<span class="ic"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>`;
  const EVENTS_BY_ID = {};
  let EVT_SEQ = 0;

  const setStatus = (el, msg) => { if (el) el.innerHTML = `<p class="grid-status">${escapeHTML(msg)}</p>`; };

  const renderSermons = (el, rows) => {
    const list = rows.filter(isFeatured).slice(0, SERMON_LIMIT);
    if (!list.length) { setStatus(el, "New messages will be posted here soon."); return; }
    el.innerHTML = list.map((s) => {
      const href = (s.link || s.video_url || "").trim();
      const isVideo = !s.link && !!s.video_url;
      const cta = isVideo ? "Watch the message" : "Read the message";
      const ext = /^https?:\/\//i.test(href) ? ` target="_blank" rel="noopener"` : "";
      const tag = href ? "a" : "div";
      const hrefAttr = href ? ` href="${escapeHTML(href)}"${ext}` : "";
      return `
        <${tag} class="sermon reveal"${hrefAttr}>
          ${s.date ? `<span class="date">${escapeHTML(s.date)}</span>` : ""}
          <h3>${escapeHTML(s.title || "")}</h3>
          ${s.excerpt ? `<p>${escapeHTML(s.excerpt)}</p>` : `<p></p>`}
          ${href ? `<span class="more">${cta} ${ARROW}</span>` : ""}
        </${tag}>`;
    }).join("");
    observeReveal(el);
  };

  const eventCard = (ev) => {
    const id = "evt" + (++EVT_SEQ);
    EVENTS_BY_ID[id] = ev;
    const img = escapeURL(ev.image_url);
    const when = displayWhen(ev);
    const media = img
      ? `<div class="event-card-img" style="background-image:url('${img}')"></div>`
      : `<div class="event-card-img">${CROSS_WATERMARK}</div>`;
    return `
      <article class="event-card reveal has-link" data-evt-id="${id}" role="button" tabindex="0" aria-label="${escapeHTML(ev.title || "Event")}, view details">
        ${media}
        <div class="event-card-body">
          ${when ? `<div class="event-when">${when}</div>` : ""}
          <h3>${escapeHTML(ev.title || "")}</h3>
          ${ev.location ? `<div class="event-loc">${PIN_SVG}<span>${escapeHTML(ev.location)}</span></div>` : ""}
          ${ev.description ? `<p class="desc">${escapeHTML(ev.description)}</p>` : ""}
          <span class="more">More details ${ARROW}</span>
        </div>
      </article>`;
  };

  // repeats: blank/"once" drops off after it passes, "yearly" rolls to the next future year
  const pad2 = (n) => String(n).padStart(2, "0");
  const parseDT = (s) => {
    const m = String(s || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/);
    return m ? { Y: +m[1], M: +m[2], D: +m[3], h: m[4] != null ? +m[4] : null, mi: m[5] != null ? +m[5] : 0, timed: m[4] != null } : null;
  };
  const todayMid = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const dateFromParsed = (s, year) => new Date(year != null ? year : s.Y, s.M - 1, s.D, s.h || 0, s.mi || 0);
  const isYearly = (ev) => (ev.repeats || "").trim().toLowerCase() === "yearly";

  // Date, null (past one-time, hidden) or "tbd" (undated, shown last)
  const nextOccurrence = (ev) => {
    const s = parseDT(ev.start);
    if (!s) return "tbd";
    const t = todayMid().getTime();
    if (isYearly(ev)) {
      let k = 0;
      while (dateFromParsed(s, s.Y + k).getTime() < t) k++;
      return dateFromParsed(s, s.Y + k);
    }
    const d = dateFromParsed(s);
    return d.getTime() < t ? null : d;
  };

  const visibleEvents = (rows) => rows
    .map((ev, i) => ({ ev, i, next: nextOccurrence(ev) }))
    .filter((x) => x.next !== null)
    .sort((a, b) => {
      const ka = a.next === "tbd" ? Infinity : a.next.getTime();
      const kb = b.next === "tbd" ? Infinity : b.next.getTime();
      return (ka - kb) || (a.i - b.i);
    })
    .map((x) => x.ev);

  const displayWhen = (ev) => {
    const s = parseDT(ev.start);
    if (!s) return escapeHTML((ev.date || "").trim() || "Date to be announced");
    const next = nextOccurrence(ev);
    const showYear = next.getFullYear() !== new Date().getFullYear();
    const dateLabel = next.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", ...(showYear ? { year: "numeric" } : {}) });
    const timeLabel = s.timed ? next.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "";
    return [dateLabel, timeLabel].filter(Boolean).map(escapeHTML).join(`<span class="sep" aria-hidden="true"></span>`);
  };

  const gcalDates = (ev) => {
    const s = parseDT(ev.start);
    if (!s) return null;
    const next = nextOccurrence(ev);
    if (next === null || next === "tbd") return null;
    const Y = next.getFullYear(), M = next.getMonth() + 1, D = next.getDate();
    if (s.timed) {
      const startStr = `${Y}${pad2(M)}${pad2(D)}T${pad2(s.h)}${pad2(s.mi)}00`;
      const e = parseDT(ev.end);
      const end = (e && e.timed) ? new Date(Y, e.M - 1, e.D, e.h, e.mi) : new Date(Y, M - 1, D, s.h + 1, s.mi);
      const endStr = `${end.getFullYear()}${pad2(end.getMonth() + 1)}${pad2(end.getDate())}T${pad2(end.getHours())}${pad2(end.getMinutes())}00`;
      return { dates: `${startStr}/${endStr}`, ctz: "America/Chicago" };
    }
    const nd = new Date(Y, M - 1, D + 1); // all-day end is exclusive (next day)
    return { dates: `${Y}${pad2(M)}${pad2(D)}/${nd.getFullYear()}${pad2(nd.getMonth() + 1)}${pad2(nd.getDate())}`, ctz: "" };
  };
  const gcalUrl = (ev) => {
    const g = gcalDates(ev);
    if (!g) return "";
    const loc = ev.location
      ? `${ev.location}, 1210 W Belt Line Rd, Richardson, TX 75080`
      : "St. Luke's Lutheran Church, 1210 W Belt Line Rd, Richardson, TX 75080";
    const p = new URLSearchParams({ action: "TEMPLATE", text: ev.title || "Event", details: ev.description || "", location: loc, dates: g.dates });
    if (g.ctz) p.set("ctz", g.ctz);
    return "https://calendar.google.com/calendar/render?" + p.toString();
  };

  let modalEl = null;
  let closeTimer = null;
  const closeModal = () => {
    if (!modalEl) return;
    modalEl.classList.remove("is-open");
    closeTimer = setTimeout(() => modalEl.setAttribute("hidden", ""), 350);
  };
  const buildModal = () => {
    modalEl = document.createElement("div");
    modalEl.className = "modal-overlay";
    modalEl.setAttribute("hidden", "");
    modalEl.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="evt-modal-title">
        <button class="modal-close" type="button" aria-label="Close">&times;</button>
        <div class="modal-img" data-m="img" hidden></div>
        <span class="eyebrow">Event</span>
        <h2 class="serif" id="evt-modal-title" data-m="title"></h2>
        <div class="modal-when" data-m="when"></div>
        <div class="modal-where" data-m="where"></div>
        <p class="modal-desc" data-m="desc"></p>
        <div class="modal-actions" data-m="actions"></div>
      </div>`;
    document.body.appendChild(modalEl);
    modalEl.addEventListener("click", (e) => { if (e.target === modalEl) closeModal(); });
    modalEl.querySelector(".modal-close").addEventListener("click", closeModal);
  };
  const openEventModal = (ev) => {
    if (!ev) return;
    if (!modalEl) buildModal();
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    const q = (k) => modalEl.querySelector(`[data-m="${k}"]`);
    const imgUrl = escapeURL(ev.image_url);
    const imgEl = q("img");
    if (imgUrl) { imgEl.style.backgroundImage = `url('${imgUrl}')`; imgEl.removeAttribute("hidden"); }
    else { imgEl.setAttribute("hidden", ""); }
    q("title").textContent = ev.title || "Event";
    const when = displayWhen(ev);
    q("when").innerHTML = when; q("when").style.display = when ? "" : "none";
    if (ev.location) {
      const mapHref = `https://maps.google.com/?q=${encodeURIComponent(ev.location + ", 1210 W Belt Line Rd, Richardson, TX 75080")}`;
      q("where").innerHTML = `${PIN_SVG}<span>${escapeHTML(ev.location)} &middot; <a href="${mapHref}" target="_blank" rel="noopener">Get directions</a></span>`;
      q("where").style.display = "";
    } else q("where").style.display = "none";
    q("desc").textContent = ev.description || ""; q("desc").style.display = ev.description ? "" : "none";
    const gcal = gcalUrl(ev);
    const actions = gcal ? `<a class="btn btn-dark" href="${gcal}" target="_blank" rel="noopener">Add to Google Calendar ${ARROW_IC}</a>` : "";
    q("actions").innerHTML = actions; q("actions").style.display = actions ? "" : "none";
    modalEl.removeAttribute("hidden");
    requestAnimationFrame(() => modalEl.classList.add("is-open"));
  };
  const activateCard = (e) => {
    const card = e.target.closest("[data-evt-id]");
    if (!card) return;
    if (e.type === "keydown") { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); }
    openEventModal(EVENTS_BY_ID[card.dataset.evtId]);
  };
  document.addEventListener("click", activateCard);
  document.addEventListener("keydown", activateCard);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  const renderEventStrip = (el, rows) => {
    const list = visibleEvents(rows.filter(isFeatured)).slice(0, STRIP_LIMIT);
    if (!list.length) { setStatus(el, "No upcoming events right now. Join us Sunday at 10:00 AM."); return; }
    el.innerHTML = list.map(eventCard).join("");
    observeReveal(el);
  };

  const renderEventsFull = (el, rows) => {
    const list = visibleEvents(rows);
    if (!list.length) { setStatus(el, "No upcoming events right now. Check back soon, or join us Sunday at 10:00 AM."); return; }
    el.innerHTML = list.map(eventCard).join("");
    observeReveal(el);
  };

  const applyMedia = (rows) => {
    const m = {};
    rows.forEach((r) => { if (r.key) m[r.key.trim()] = (r.value || "").trim(); });

    const hero = $(".hero");
    if (hero) {
      const video = m.hero_video_url;
      const image = escapeURL(m.hero_image_url);
      const bg = hero.querySelector(".hero-bg");
      let media = null;
      if (video && /^https?:\/\//i.test(video)) {
        media = document.createElement("video");
        media.className = "hero-media";
        media.src = video;
        media.autoplay = media.muted = media.loop = media.playsInline = true;
        media.setAttribute("playsinline", "");
      } else if (image) {
        media = document.createElement("img");
        media.className = "hero-media";
        media.alt = "";
        media.src = image;
      }
      if (media && bg) {
        // sheet media replaces the hard-coded default
        hero.querySelectorAll(".hero-media").forEach((n) => n.remove());
        hero.insertBefore(media, bg);
        hero.classList.add("has-media");
      }
    }

    const portrait = $("#pastor-portrait");
    const photo = escapeURL(m.pastor_photo_url);
    if (portrait && photo) {
      portrait.style.backgroundImage = `url('${photo}')`;
      portrait.classList.add("has-photo");
    }
  };

  const sermonEl = $("#sermon-grid");
  const stripEl  = $("#event-strip");
  const fullEl   = $("#events-list");

  if (sermonEl) {
    fetchSheet(SHEETS.sermons)
      .then((rows) => renderSermons(sermonEl, rows))
      .catch((err) => { console.warn("[stlukes] sermons fetch failed:", err); setStatus(sermonEl, "Messages are temporarily unavailable."); });
  }

  if (stripEl) {
    fetchSheet(SHEETS.events)
      .then((rows) => renderEventStrip(stripEl, rows))
      .catch((err) => { console.warn("[stlukes] events fetch failed:", err); setStatus(stripEl, "Events are temporarily unavailable."); });
  }

  if (fullEl) {
    fetchSheet(SHEETS.events)
      .then((rows) => renderEventsFull(fullEl, rows))
      .catch((err) => { console.warn("[stlukes] events fetch failed:", err); setStatus(fullEl, "Events are temporarily unavailable. Please check back shortly."); });
  }

  if ($(".hero") || $("#pastor-portrait")) {
    fetchSheet(SHEETS.media)
      .then(applyMedia)
      .catch((err) => console.warn("[stlukes] media fetch failed:", err));
  }
})();
