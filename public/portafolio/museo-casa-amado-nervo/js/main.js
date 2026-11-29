/* Museo Casa Amado Nervo · comportamiento del sitio
   Depende de data.js, home-data.js e i18n.js (datos y textos). Sin librerías externas. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const link = (href, cls, txt) => { const a = el("a", cls, txt); a.href = href; return a; };
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAGE = document.documentElement.dataset.page;
  const D = MUSEUM_DATA;
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const webp = (f) => f.replace(/\.jpg$/, ".webp");

  /* ---------- Idioma ---------- */
  const store = {
    get() { try { return localStorage.getItem("amn-lang"); } catch { return null; } },
    set(v) { try { localStorage.setItem("amn-lang", v); } catch { /* sin almacenamiento */ } }
  };
  const known = (c) => LANGS.some((l) => l.code === c);
  let lang = known(store.get()) ? store.get() : (/^en\b/i.test(navigator.language || "") ? "en" : "es");
  const L = () => LANGS.find((l) => l.code === lang);
  const t = (k) => { const v = TEXT[lang][k] ?? TEXT.es[k]; return v === undefined ? k : v; };
  const pick = (o, base) => o[base + cap(lang)] ?? o[base + "Es"];
  const own = (o) => o[lang] ?? o.es;
  const yearOf = (b) => (lang === "en" && b.yearEn ? b.yearEn : b.year);
  const gAlt = (g) => g["alt" + cap(lang)] ?? g.altEs;
  const tagClass = (s) => /Documentad|Documented/i.test(s) ? "doc" : /Sistema|Registro|record|Institutional|Cultural Information|listing|Colección descrita|Collection described/i.test(s) ? "dir" : "pend";
  const tagLabel = (cls) => ({ doc: t("tagDoc"), dir: t("tagDir"), pend: t("tagPend"), edit: t("tagEdit") })[cls];
  const TITLE_KEY = { obras: "navWorks", museo: "navMuseum", nervo: "navNervo", salas: "navRooms", coleccion: "navCollection", galeria: "navGallery", recorrido: "navVideo", visita: "navVisit", contacto: "navContact", fuentes: "navSources" };
  const NAV_OF = { coleccion: "museo" };
  const MAP = D.map, TEL = "tel:+523112172220", MAIL = "mailto:" + CONTACT.email;

  /* Medios de las salas: solo hay fotografías aportadas para las salas 1 y 3; las demás usan un recurso editorial identificado como tal. */
  const ROOM_MEDIA = { 1: { file: "panel-infancia-jacona", g: 0, cap: "capRoom1" }, 3: { file: "panel-paris", g: 3, cap: "capRoom3" } };
  const roomMedia = (n, ratio) => {
    const m = ROOM_MEDIA[n];
    if (m) {
      const img = new Image(); img.src = `assets/images/${m.file}.webp`; img.width = GALLERY[m.g].w; img.height = GALLERY[m.g].h; img.loading = "lazy"; img.decoding = "async"; img.alt = gAlt(GALLERY[m.g]);
      return img;
    }
    const p = el("div", "editorial-panel"); p.dataset.n = "0" + n; p.setAttribute("role", "img");
    p.setAttribute("aria-label", `${t("roomLabel")} ${n}. ${t("edNote")}`);
    p.append(el("strong", "", t("edPlaces" + n) || ""), el("small", "", t("edNote")));
    return p;
  };

  function applyStatic() {
    document.documentElement.lang = lang;
    $$("[data-i]").forEach((n) => { const v = TEXT[lang][n.dataset.i] ?? TEXT.es[n.dataset.i]; if (typeof v === "string") n.textContent = v; });
    $$("[data-alt]").forEach((n) => { n.alt = t(n.dataset.alt); });
    $$("[data-aria]").forEach((n) => n.setAttribute("aria-label", t(n.dataset.aria)));
    $$("[data-i-aria]").forEach((n) => n.setAttribute("aria-label", t(n.dataset.iAria)));
    if (PAGE === "home") document.title = t("metaTitle");
    else if (PAGE === "legal") document.title = t("legalMetaTitle");
    else if (document.documentElement.dataset.titleKey || TITLE_KEY[PAGE]) document.title = `${t(document.documentElement.dataset.titleKey || TITLE_KEY[PAGE])} · Museo Casa Amado Nervo`;
    const md = $('meta[name="description"]'); if (md && PAGE === "home") md.content = t("metaDesc");
    const mb = $("#menuBtn"); if (mb) $(".sr", mb).textContent = t(mb.getAttribute("aria-expanded") === "true" ? "menuClose" : "menuOpen");
    $$(".sub-toggle").forEach((b) => { const l = t(b.dataset.label); $(".sr", b).textContent = l; b.setAttribute("aria-label", t("subToggle") + " " + l); });
    $$("#lightbox .lb-ctl .sr").forEach((s, i) => { s.textContent = t(["lbPrev", "lbClose", "lbNext"][i]); });
    const tt = $("#toTop .sr"); if (tt) tt.textContent = t("backTop");
    renderLangSwitch();
    renderAll();
  }

  /* ---------- Contenido dinámico ---------- */
  function renderAll() {
    renderFooter(); renderFacts(); renderServices(); renderCuriosities(); renderPersTimeline(); renderChapters();
    renderRegistry(); renderObserved(); renderWorks(); renderVerse(); renderGallery(); renderTimelineUI(); renderJourney();
    renderExplorer(); renderAgenda(); renderPlanner(); renderVisitor(); renderSources(); renderMailForm(); renderBookPage();
  }
  const set = (sel, nodes) => { const n = $(sel); if (n) n.replaceChildren(...nodes); return n; };

  function renderFacts() {
    set("#museumFacts", D.facts.map((f) => { const li = el("li"); li.append(el("p", "", own(f)), el("span", "tag " + tagClass(f.statusEs), pick(f, "status"))); return li; }));
  }
  function renderServices() {
    set("#servicesContainer", D.services.map((s) => { const li = el("li"); li.append(el("h3", "", pick(s, "title")), el("p", "", pick(s, "desc"))); return li; }));
  }
  function renderCuriosities() {
    set("#curiositiesContainer", D.curiosities.map((c) => { const li = el("li"); li.append(el("h3", "", pick(c, "title")), el("p", "", pick(c, "desc"))); return li; }));
  }
  function renderPersTimeline() {
    set("#persTimeline", D.timeline.filter((e) => ["1892", "1895", "1898", "1905"].includes(e.year)).map((e) => {
      const li = el("li"); li.append(el("b", "", e.year), el("p", "", own(e))); return li;
    }));
  }
  function renderChapters() {
    set("#homeChapters", D.rooms.map((r) => {
      const n = Number(r.number); const li = el("li", "chapter");
      const fig = el("figure", "ch-media"); fig.append(roomMedia(n));
      if (ROOM_MEDIA[n]) fig.append(el("figcaption", "sr", t(ROOM_MEDIA[n].cap)));
      const body = el("div", "ch-body");
      body.append(el("span", "ch-num", "0" + n), el("h3", "", pick(r, "title")), el("p", "", t("roomT" + n)), link("sala-" + n + ".html", "link-arrow", `${t("roomLink")} ${n}`));
      li.append(fig, body); return li;
    }));
  }
  function renderRegistry() {
    const mk = (full) => D.collection.map((c) => {
      const li = el("li"), box = full ? li : el("div");
      box.append(el("h3", "", pick(c, "title")), el("p", "", pick(c, "desc")));
      if (full) box.append(el("p", "muted", pick(c, "purpose")));
      box.append(el("span", "tag doc", t("kindReg")));
      if (!full) li.append(box);
      return li;
    });
    set("#homeRegistry", mk(false)); set("#collectionContainer", mk(true));
  }
  function renderObserved() {
    const items = [
      { n: 1, file: "vitrina-ediciones", w: 822, h: 1461, alt: "altVitrina" },
      { n: 2, file: "retrato-nervo-1900", w: 822, h: 1096, alt: "altPortrait" },
      { n: 3, file: "panel-paris", w: 822, h: 462, alt: null, g: 3 }
    ];
    set("#observedContainer", items.map((o) => {
      const f = el("figure", "obs-item"); const ph = el("div", "ph");
      const img = new Image(); img.src = `assets/images/${o.file}.webp`; img.width = o.w; img.height = o.h; img.loading = "lazy"; img.decoding = "async"; img.alt = o.alt ? t(o.alt) : gAlt(GALLERY[o.g]);
      ph.append(img); f.append(ph, el("h3", "", t("obs" + o.n + "T")), el("p", "", t("obs" + o.n + "D")), el("span", "tag obs", t("kindObs"))); return f;
    }));
  }

  /* Obras: índice cronológico + ficha de vista previa */
  let previewSlug = "serenidad";
  const POEMS = () => BOOKS.filter((b) => b.poem);
  function renderWorks() {
    const list = $("#worksIndex"); if (!list) return;
    list.replaceChildren(...WORKS_INDEX.map((w) => {
      const li = el("li"); const b = w.slug && BOOKS.find((x) => x.slug === w.slug);
      const kind = b ? pick(b, "kind") : (w.kindEs ? pick(w, "kind") : "");
      const row = w.slug ? link("libro.html?obra=" + w.slug, "w-row") : el("div", "w-row static");
      row.append(el("span", "y", yearOf(w)), el("span", "t", w.t), el("span", "k", kind));
      if (w.slug) {
        row.dataset.slug = w.slug; row.setAttribute("aria-label", `${t("openWork")} ${w.t}`);
        if (w.slug === previewSlug) row.classList.add("on");
        const show = () => { previewSlug = w.slug; $$(".w-row.on", list).forEach((x) => x.classList.remove("on")); row.classList.add("on"); renderPreview(); };
        row.addEventListener("mouseenter", show); row.addEventListener("focus", show);
      }
      li.append(row); return li;
    }));
    renderPreview();
  }
  function renderPreview() {
    const box = $("#workPreview"); if (!box) return;
    const i = BOOKS.findIndex((b) => b.slug === previewSlug), b = BOOKS[i];
    const cover = el("div", "cover c" + (i % 6)); cover.setAttribute("aria-hidden", "true");
    cover.append(el("span", "ck", "Amado Nervo"), el("span", "ct", b.t), el("span", "cy", yearOf(b)));
    const meta = el("div", "wp-meta");
    meta.append(el("p", "k", `${pick(b, "kind")} · ${yearOf(b)}`), el("p", "", own(b)), link("libro.html?obra=" + b.slug, "btn", t("workRead")));
    box.replaceChildren(cover, meta);
  }

  /* Fragmentos */
  let verseIdx = 0;
  function renderVerse() {
    const box = $("#verseBox"); if (!box) return;
    const b = POEMS()[verseIdx], q = el("blockquote");
    b.poem.lines.forEach((l) => q.append(el("p", l === "[…]" ? "gap" : "", l)));
    const cap_ = el("figcaption", "", `${t("versesFrom")} ${b.t} · «${b.poem.title}»`);
    box.replaceChildren(q, cap_); box.classList.remove("fade"); void box.offsetWidth; box.classList.add("fade");
    $("#verseLink").href = "libro.html?obra=" + b.slug;
    $("#verseCount").textContent = `${verseIdx + 1} ${t("versesCount")} ${POEMS().length}`;
  }

  /* Galería */
  let current = 0, opener = null;
  const galFig = (g, i, withCredit) => {
    const f = el("figure"); const b = el("button"); b.type = "button"; b.setAttribute("aria-label", `${t("lbOpen")}: ${own(g)}`);
    const img = new Image(); img.src = "assets/images/" + webp(g.file); img.width = g.w; img.height = g.h; img.loading = "lazy"; img.decoding = "async"; img.alt = gAlt(g);
    b.append(img); b.addEventListener("click", () => openBox(i, b));
    const c = el("figcaption", "", own(g)); if (withCredit) c.append(el("span", "cr", `${t("credit")}: ${t("creditText")}`));
    f.append(b, c); return f;
  };
  function renderGallery() {
    set("#gallery", GALLERY.map((g, i) => galFig(g, i, true)));
    set("#homeMosaic", [0, 3, 4, 2, 6, 7].map((i) => galFig(GALLERY[i], i, false)));
  }
  function showBox() {
    const g = GALLERY[current];
    $("#lbImg").src = "assets/images/" + webp(g.file); $("#lbImg").alt = gAlt(g);
    $("#lbCap").textContent = own(g);
    $("#lbMeta").textContent = `${current + 1} ${t("lbOf")} ${GALLERY.length} · ${t("credit")}: ${t("creditText")}`;
  }
  function openBox(i, from) { opener = from; current = i; showBox(); $("#lightbox").showModal(); $("#lbClose").focus(); }
  function stepBox(d) { current = (current + d + GALLERY.length) % GALLERY.length; showBox(); }
  function initLightbox() {
    const box = $("#lightbox"); if (!box) return;
    $("#lbPrev").addEventListener("click", () => stepBox(-1));
    $("#lbNext").addEventListener("click", () => stepBox(1));
    $("#lbClose").addEventListener("click", () => box.close());
    box.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") stepBox(-1); if (e.key === "ArrowRight") stepBox(1); });
    box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
    box.addEventListener("close", () => opener && opener.focus());
    let sx = null;
    box.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) stepBox(dx < 0 ? 1 : -1); sx = null; }, { passive: true });
  }

  /* Línea del tiempo interactiva */
  let tlIdx = 0;
  function renderTimelineUI() {
    const root = $("#timelineUI"); if (!root) return;
    const ev = D.timeline;
    const rail = el("div", "tl-rail"); rail.setAttribute("role", "tablist"); rail.setAttribute("aria-label", t("tlRail"));
    ev.forEach((e, i) => {
      const b = el("button", "", e.year); b.type = "button"; b.setAttribute("role", "tab"); b.id = "tl-t" + i; b.setAttribute("aria-controls", "tlPanel");
      b.setAttribute("aria-selected", i === tlIdx); b.tabIndex = i === tlIdx ? 0 : -1;
      b.addEventListener("click", () => selectTl(i));
      b.addEventListener("keydown", (k) => { const d = k.key === "ArrowRight" ? 1 : k.key === "ArrowLeft" ? -1 : k.key === "Home" ? -99 : k.key === "End" ? 99 : 0; if (d) { k.preventDefault(); selectTl(Math.max(0, Math.min(ev.length - 1, d === 99 ? ev.length - 1 : d === -99 ? 0 : tlIdx + d)), true); } });
      rail.append(b);
    });
    const e = ev[tlIdx];
    const panel = el("div", "tl-detail"); panel.id = "tlPanel"; panel.setAttribute("role", "tabpanel"); panel.setAttribute("aria-labelledby", "tl-t" + tlIdx); panel.setAttribute("aria-live", "polite");
    const body = el("div", "fadeIn"); body.append(el("p", "tl-text", own(e)), el("span", "tag " + tagClass(e.statusEs), pick(e, "status")));
    const ctl = el("div", "tl-ctl");
    const pv = el("button", "", "←"); pv.type = "button"; pv.setAttribute("aria-label", t("tlPrev")); pv.disabled = tlIdx === 0; pv.addEventListener("click", () => selectTl(tlIdx - 1));
    const nx = el("button", "", "→"); nx.type = "button"; nx.setAttribute("aria-label", t("tlNext")); nx.disabled = tlIdx === ev.length - 1; nx.addEventListener("click", () => selectTl(tlIdx + 1));
    ctl.append(pv, nx); body.append(ctl);
    panel.append(el("div", "tl-year fadeIn", e.year), body);
    root.replaceChildren(rail, panel);
    const sel = $('[aria-selected="true"]', rail); if (sel && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: sel.offsetLeft - rail.clientWidth / 2 + sel.clientWidth / 2 });
  }
  function selectTl(i, focus) { tlIdx = i; renderTimelineUI(); if (focus) $('#timelineUI [aria-selected="true"]').focus(); }

  /* Trayectoria */
  function renderJourney() {
    set("#journey", JOURNEY.map((j) => {
      const li = el("li"); const body = el("div");
      body.append(el("h3", "", j.place), el("p", "", own(j)), link("sala-" + j.room + ".html", "", `${t("jRoom")} ${j.room}`));
      li.append(el("span", "jy", j.year), body); return li;
    }));
  }

  /* Recorrido esquemático de salas */
  let exIdx = 0;
  function renderExplorer() {
    const root = $("#explorer"); if (!root) return;
    const nav = $(".ex-nav", root), panel = $("#exPanel");
    nav.replaceChildren(...D.rooms.map((r, i) => {
      const b = el("button"); b.type = "button"; b.id = "room-t" + i; b.setAttribute("role", "tab"); b.setAttribute("aria-controls", "exPanel"); b.setAttribute("aria-selected", i === exIdx); b.tabIndex = i === exIdx ? 0 : -1;
      b.append(el("span", "n", "0" + r.number), el("span", "l", pick(r, "title")));
      b.addEventListener("click", () => selectRoom(i));
      b.addEventListener("keydown", (k) => { const d = (k.key === "ArrowDown" || k.key === "ArrowRight") ? 1 : (k.key === "ArrowUp" || k.key === "ArrowLeft") ? -1 : 0; if (d) { k.preventDefault(); selectRoom((exIdx + d + D.rooms.length) % D.rooms.length, true); } });
      return b;
    }));
    const r = D.rooms[exIdx], n = Number(r.number);
    panel.setAttribute("aria-labelledby", "room-t" + exIdx);
    const media = el("div", "ex-media fadeIn"); media.append(roomMedia(n));
    const body = el("div", "fadeIn");
    const ctx = el("div", "ctx"); ctx.append(el("b", "", t("roomContext")), document.createTextNode(pick(r, "purpose")));
    const links = el("div", "ex-links"); links.append(link("linea-del-tiempo.html", "link-arrow", t("roomTimeline")), link("planear.html", "link-arrow", t("roomPlan")));
    body.append(el("span", "ex-n", `${t("roomLabel")} ${n}`), el("h3", "", pick(r, "title")), el("p", "", pick(r, "desc")), ctx, links);
    panel.replaceChildren(media, body);
  }
  function selectRoom(i, focus) {
    exIdx = i; renderExplorer();
    try { history.replaceState(null, "", "#sala-" + D.rooms[i].number); } catch { /* sin historial */ }
    if (focus) $('#explorer [aria-selected="true"]').focus();
  }
  function roomFromHash(scroll) {
    const ex = $("#explorer"); if (!ex) return; const m = /^#sala-(\d)$/.exec(location.hash) || (ex.dataset.start ? [0, ex.dataset.start] : null); if (!m) return;
    const i = D.rooms.findIndex((r) => r.number === m[1]); if (i < 0) return;
    exIdx = i; renderExplorer();
    if (scroll) $("#explorer").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  /* ---------- Agenda y horario ---------- */
  const mins = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const fmtTime = (hhmm) => {
    if (lang === "es") return hhmm + " h";
    if (lang !== "en") return hhmm;
    let [h, m] = hhmm.split(":").map(Number); const ap = h >= 12 ? "p.m." : "a.m."; h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, "0")} ${ap}`;
  };
  const dayName = (d) => new Date(Date.UTC(2024, 0, 7 + d)).toLocaleDateString(L().locale, { weekday: "long", timeZone: "UTC" });
  function nowInTepic() {
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: CONTACT.tz, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday), min: (Number(parts.hour) % 24) * 60 + Number(parts.minute) };
  }
  function renderAgenda() {
    const st = $("#openStatus"); if (!st) return;
    const now = nowInTepic();
    const list = $("#weekList");
    if (list) list.replaceChildren(...[1, 2, 3, 4, 5, 6, 0].map((d) => {
      const e = SCHEDULE.find((x) => x.day === d); const li = el("li", (e.open ? "" : "closed ") + (d === now.wd ? "today" : ""));
      li.append(el("span", "wd", dayName(d)), el("span", "hr", e.open ? `${fmtTime(e.open)} – ${fmtTime(e.close)}` : t("closedDay")), el("span", "tg", d === now.wd ? t("today") : ""));
      return li;
    }));
    const today = SCHEDULE.find((x) => x.day === now.wd);
    const isOpen = today.open && now.min >= mins(today.open) && now.min < mins(today.close);
    let msg;
    if (isOpen) msg = `${t("openNow")} · ${t("closesAt")} ${fmtTime(today.close)}`;
    else if (today.open && now.min < mins(today.open)) msg = `${t("closedNow")} · ${t("opensAt")} ${fmtTime(today.open)}`;
    else {
      let k = 1, nx = SCHEDULE.find((x) => x.day === (now.wd + k) % 7);
      while (!nx.open && k < 7) { k++; nx = SCHEDULE.find((x) => x.day === (now.wd + k) % 7); }
      msg = `${today.open ? t("closedNow") : t("closedToday")} · ` + (k === 1 ? `${t("opensTomorrow")} ${fmtTime(nx.open)}` : `${t("opensDay")} ${dayName(nx.day)} ${t("at")} ${fmtTime(nx.open)}`);
    }
    st.className = "status " + (isOpen ? "is-open" : "is-closed"); $("#openStatusText").textContent = msg;
  }

  /* ---------- Generador de recorridos ---------- */
  function renderPlanner() {
    const sel = $("#visitType"); if (!sel) return;
    const prev = sel.value || "general";
    sel.replaceChildren(...Object.entries(TEXT[lang].types || TEXT.es.types).map(([v, l]) => { const o = el("option", "", l); o.value = v; return o; }));
    sel.value = prev;
    const checked = new Set($$("#interests input:checked").map((i) => i.value));
    $("#interests").replaceChildren(...Object.keys(INTEREST_THEME).map((k) => {
      const lab = el("label"); const inp = el("input"); inp.type = "checkbox"; inp.value = k; inp.checked = checked.has(k);
      lab.append(inp, el("span", "", t(INTEREST_KEY[k]))); return lab;
    }));
    if ($("#routeOut").dataset.has) generateRoute(false);
  }
  function generateRoute(focus = true) {
    const out = $("#routeOut"); out.dataset.has = "1";
    const dur = Number($("#duration").value), type = $("#visitType").value;
    const wanted = $$("#interests input:checked").map((i) => INTEREST_THEME[i.value]);
    const pool = D.themes.filter((th) => th.tags.includes(type) || wanted.includes(th.id));
    out.replaceChildren();
    if (!pool.length) { out.append(el("p", "empty", t("routeEmpty"))); return; }
    pool.sort((a, b) => (wanted.includes(b.id) - wanted.includes(a.id)));
    const n = Math.max(1, Math.min(pool.length, Math.round(dur / 15)));
    const stops = pool.slice(0, n).sort((a, b) => D.themes.indexOf(a) - D.themes.indexOf(b));
    const each = Math.max(5, Math.round(dur / stops.length));
    out.append(el("h3", "", t("routeTitle")), el("p", "muted", t("routeIntro")));
    const ol = el("ol");
    stops.forEach((s) => {
      const li = el("li"); const d = el("div"); d.append(el("strong", "", own(s)), el("p", "", pick(s, "text")));
      if (THEME_ROOM[s.id]) d.append(el("span", "room", `${t("routeRoom")} ${THEME_ROOM[s.id]}`));
      li.append(d, el("span", "mins", `${each} ${t("minutes")}`)); ol.append(li);
    });
    const note = el("p", "disclaimer"); note.append(el("strong", "", t("routeNoteStrong") + " "), document.createTextNode(t("routeNote")));
    out.append(ol, el("p", "muted", `${t("routeTotal")}: ${each * stops.length} ${t("minutes")}`), note);
    if (focus) out.focus({ preventScroll: reduceMotion });
  }

  /* ---------- Información de visita, pie y fuentes ---------- */
  function renderVisitor() {
    const root = $("#visitorInfo"); if (!root) return;
    const v = D.visit;
    const row = (label, nodes, tagCls) => {
      const w = el("div"); const dd = el("dd"); nodes.forEach((n) => dd.append(n));
      dd.append(el("span", "tag " + tagCls, tagLabel(tagCls))); w.append(el("dt", "", label), dd); return w;
    };
    const p = (txt) => el("p", "", txt);
    const contact = el("p"); contact.append(document.createTextNode(t("phoneLabel") + ": "), link(TEL, "", "311 217 22 20"), document.createElement("br"), document.createTextNode(t("emailLabel") + ": "), link(MAIL, "", CONTACT.email));
    root.replaceChildren(
      row(t("address"), [p(D.address)], "dir"), row(t("hours"), [p(own(v.hours)), p(t("infoHoursPending"))], "pend"),
      row(t("cost"), [p(own(v.cost))], "pend"), row(t("contact"), [contact], "dir"), row(t("access"), [p(own(v.access))], "pend"));
  }
  function renderFooter() {
    $$("#footMap, #quickMap, #mapLink").forEach((a) => { a.href = MAP; });
    const fa = $("#footAddress"); if (fa) fa.textContent = D.address.replace(", México", "");
    const fc = $("#footContact"); if (fc) fc.replaceChildren(link(TEL, "", "311 217 22 20"), document.createElement("br"), link(MAIL, "", CONTACT.email));
  }
  function renderSources() {
    set("#sourcesList", D.sources.map((s, i) => {
      const li = el("li"); const d = el("div"); const a = link(s.url, "", own(s)); a.target = "_blank"; a.rel = "noopener noreferrer";
      const sup = el("p", "sup"); sup.append(el("strong", "", t("supports") + ": "), document.createTextNode(t(SOURCE_SUPPORT[i])));
      d.append(a, el("small", "", new URL(s.url).hostname), sup); li.append(d); return li;
    }));
  }

  /* ---------- Formulario (abre el correo) ---------- */
  function renderMailForm() {
    const sel = $("#fSubject"); if (!sel) return;
    const prev = sel.selectedIndex > -1 ? sel.selectedIndex : 0;
    sel.replaceChildren(...[1, 2, 3, 4].map((i) => { const o = el("option", "", t("fSubj" + i)); o.value = i; return o; }));
    sel.selectedIndex = prev; $("#fErr").hidden = true;
  }
  function initMailForm() {
    const f = $("#mailForm"); if (!f) return;
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = $("#fMessage").value.trim(), name = $("#fName").value.trim(), mail = $("#fEmail").value.trim(), err = $("#fErr");
      if (!msg) { err.textContent = t("fRequired"); err.hidden = false; $("#fMessage").focus(); return; }
      err.hidden = true;
      const subject = $("#fSubject").selectedOptions[0].textContent + (name ? " · " + name : "");
      const body = [t("fMsgIntro"), "", msg, ""].concat(name ? [`${t("fMsgName")}: ${name}`] : [], mail ? [`${t("fMsgReply")}: ${mail}`] : []).join("\n");
      location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  /* ---------- Página de cada obra ---------- */
  function renderBookPage() {
    if (PAGE !== "libro") return;
    const slug = new URLSearchParams(location.search).get("obra");
    let i = BOOKS.findIndex((b) => b.slug === slug); if (i < 0) i = 0;
    const b = BOOKS[i], yr = yearOf(b);
    document.title = `${b.t} · Museo Casa Amado Nervo`;
    $("#bkCover").className = "big-cover cover c" + (i % 6);
    $("#bkCrumb").textContent = b.t; $("#bkCoverT").textContent = b.t; $("#bkCoverY").textContent = yr;
    $("#bkMeta").textContent = `${pick(b, "kind")} · ${yr}`; $("#bkTitle").textContent = b.t; $("#bkDesc").textContent = own(b);
    { const ey = $(".poem-page .eyebrow"); if (ey) ey.style.display = ""; }
    if (b.poem) {
      $("#bkPoemTitle").textContent = "«" + b.poem.title + "»";
      $("#bkVerses").replaceChildren(...b.poem.lines.map((l) => el("p", l === "[…]" ? "gap" : "", l)));
      $("#bkNote").textContent = pick(b.poem, "note"); $("#bkCite").textContent = `${t("versesFrom")} ${b.t}`;
    } else {
      $("#bkPoemTitle").textContent = b.t; $("#bkVerses").replaceChildren(); $("#bkNote").textContent = t("noPoem"); $("#bkCite").textContent = "";
      const ey = $(".poem-page .eyebrow"); if (ey) ey.style.display = "none";
    }
    const pv = BOOKS[(i + BOOKS.length - 1) % BOOKS.length], nx = BOOKS[(i + 1) % BOOKS.length];
    $("#bkPrev").href = "libro.html?obra=" + pv.slug; $("#bkPrev span").textContent = "← " + pv.t;
    $("#bkNext").href = "libro.html?obra=" + nx.slug; $("#bkNext span").textContent = nx.t + " →";
  }

  /* ---------- Selector de idioma ---------- */
  function renderLangSwitch() {
    const box = $("#langSwitch"); if (!box) return;
    box.setAttribute("aria-label", t("langGroup"));
    box.replaceChildren(...LANGS.map((l) => {
      const b = el("button", "", l.label); b.type = "button"; b.lang = l.code; b.title = l.name; b.setAttribute("aria-label", l.name); b.setAttribute("aria-pressed", l.code === lang);
      b.addEventListener("click", () => { if (l.code === lang) return; lang = l.code; store.set(lang); applyStatic(); });
      return b;
    }));
  }

  /* ---------- Cabecera, menú y progreso ---------- */
  function initNav() {
    const btn = $("#menuBtn"), nav = $("#mainNav"), header = $(".site-header");
    const mobile = () => matchMedia("(max-width: 980px)").matches;
    const setMenu = (open) => {
      btn.setAttribute("aria-expanded", open); nav.classList.toggle("open", open); header.classList.toggle("nav-open", open);
      document.body.style.overflow = open && mobile() ? "hidden" : ""; $(".sr", btn).textContent = t(open ? "menuClose" : "menuOpen");
    };
    const closeSubs = () => $$(".has-sub.open").forEach((h) => { h.classList.remove("open"); $(".sub-toggle", h).setAttribute("aria-expanded", "false"); });
    btn.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
    $$(".sub-toggle").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation(); const h = b.closest(".has-sub"), open = !h.classList.contains("open"); closeSubs(); h.classList.toggle("open", open); b.setAttribute("aria-expanded", open);
    }));
    document.addEventListener("click", (e) => { if (!e.target.closest(".has-sub")) closeSubs(); });
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) { setMenu(false); closeSubs(); } });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const h = $(".has-sub.open"); if (h) { closeSubs(); $(".sub-toggle", h).focus(); } else if (btn.getAttribute("aria-expanded") === "true") { setMenu(false); btn.focus(); }
    });
    addEventListener("resize", () => { if (!mobile()) setMenu(false); });
    const cur = NAV_OF[PAGE] || PAGE;
    $$(".main-nav a[data-nav]").forEach((a) => { if (a.dataset.nav === cur) a.setAttribute("aria-current", "page"); });
    const bar = $(".progress i"), top = $("#toTop");
    let ticking = false;
    const onScroll = () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        header.classList.toggle("scrolled", scrollY > 40);
        const max = document.documentElement.scrollHeight - innerHeight; if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
        if (top) top.hidden = scrollY < 800; ticking = false;
      });
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    if (top) top.addEventListener("click", () => scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
  }

  /* ---------- Hero, videos y animaciones ---------- */
  function initHero() {
    const v = $("#heroVideo"), hero = $("#inicio"), tour = $("#heroTourLink"); if (!v) return;
    if (hero && tour) {
      hero.classList.add("go-tour");
      hero.addEventListener("click", (e) => { if (e.target.closest("a, button")) return; if (String(getSelection())) return; tour.click(); });
    }
    if (reduceMotion) return;
    const play = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => es.forEach((x) => (x.isIntersecting ? play() : v.pause())), { threshold: .2 }).observe(v); else play();
  }
  function initTourVideo() {
    const v = $("#tourVideo"); if (!v) return;
    const src = $("source", v);
    const missing = () => { v.hidden = true; const m = el("p", "muted", t("videoMissing")); v.parentNode.append(m); };
    src.addEventListener("error", missing, { once: true });
  }
  function initReveal() {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    const sel = ".sec-head,.intro-text,.intro-fig,.stats,.person-text,.person-fig,.col-text,.col-fig,.works-text,.work-preview,.invite-text,.invite-fig,.chapters,.mosaic,.archive,.explorer,.timeline-ui,.journey,.ruled-grid,.tour-box,.agenda,.planner,.facts,.obs-grid,.reg-list.wide,.mail-form,.legal-body section";
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .06, rootMargin: "0px 0px -4% 0px" });
    $$(sel).forEach((n) => { if (n.getBoundingClientRect().top < innerHeight * .9) return; n.classList.add("reveal"); io.observe(n); });
  }

  /* ---------- Inicio ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    initNav(); applyStatic(); initLightbox(); initHero(); initTourVideo(); initMailForm();
    const vn = $("#verseNext"); if (vn) vn.addEventListener("click", () => { verseIdx = (verseIdx + 1) % POEMS().length; renderVerse(); });
    const pl = $("#planner"); if (pl) pl.addEventListener("submit", (e) => { e.preventDefault(); generateRoute(); });
    roomFromHash(!!location.hash); addEventListener("hashchange", () => roomFromHash(true));
    if (location.hash && !/^#sala-\d$/.test(location.hash)) { const target = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (target) target.scrollIntoView(); }
    setInterval(renderAgenda, 60000);
    initReveal();
  });
})();
