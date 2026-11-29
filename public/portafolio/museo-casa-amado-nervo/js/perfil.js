/* Museo Casa Amado Nervo · perfil del visitante, avatar y armario (ES / EN)
   Todo se guarda localmente en el navegador (localStorage): no hay cuentas, servidor ni base de datos. */
(() => {
  "use strict";
  const KEY = "amn-profile-v1";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const lg = () => (document.documentElement.lang === "en" ? "en" : "es");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* */ } } };

  const SKIN = ["#f1d3b3", "#e0b48f", "#b98560", "#7d5338"];
  const HAIR = ["#171717", "#44382f", "#8b847b", "#d6c5a3", "#7a3f22"];
  const BG = ["#d6c5a3", "#44382f", "#8b847b", "#c9b58c", "#2f3a33", "#7a2e22"];
  const WORKS = ["El bachiller", "Perlas negras", "Místicas", "Serenidad", "Elevación", "La amada inmóvil"];

  /* ---------- Prendas ---------- */
  const ITEMS = [
    { id: "bigote", slot: "mustache", es: "Bigote de poeta", en: "Poet's mustache", whyEs: "Responde bien dónde nació Nervo (pregunta 1 del quiz).", whyEn: "Answer where Nervo was born (quiz question 1)." },
    { id: "anteojos", slot: "glasses", es: "Anteojos de bachiller", en: "Scholar's glasses", whyEs: "Responde bien la pregunta 2 del quiz (El bachiller).", whyEn: "Answer quiz question 2 (El bachiller)." },
    { id: "mono", slot: "neck", es: "Moño sereno", en: "Serene bow tie", whyEs: "Responde bien la pregunta 3 del quiz («En paz»).", whyEn: "Answer quiz question 3 (“En paz”)." },
    { id: "bombin", slot: "hat", es: "Bombín diplomático", en: "Diplomat's bowler hat", whyEs: "Responde bien la pregunta 4 del quiz (su cargo desde 1905).", whyEn: "Answer quiz question 4 (his post from 1905)." },
    { id: "pluma", slot: "hand", es: "Pluma de viajero", en: "Traveler's quill", whyEs: "Responde bien la pregunta 5 del quiz (Montevideo).", whyEn: "Answer quiz question 5 (Montevideo)." },
    { id: "medalla", slot: "chest", es: "Medalla del centenario", en: "Centenary medal", whyEs: "Responde bien la pregunta 6 del quiz (1870 → 1970).", whyEn: "Answer quiz question 6 (1870 → 1970)." },
    { id: "laurel", slot: "hat", es: "Corona de laurel", en: "Laurel crown", whyEs: "Consigue 6 de 6 en el quiz.", whyEn: "Score 6 out of 6 in the quiz." },
    { id: "gaban", slot: "body", es: "Gabán de viajero", en: "Traveler's overcoat", whyEs: "Sella las cuatro salas en el pasaporte del visitante.", whyEn: "Stamp all four rooms in the visitor passport." }
  ];

  const P = {
    es: { me: "Mi perfil", close: "Cerrar", tabLook: "Aspecto", tabWard: "Armario", tabGoals: "Logros", name: "Tu nombre o apodo", namePh: "Visitante", fav: "Obra favorita", favNone: "Aún no elijo", bg: "Fondo", skin: "Tono de piel", hair: "Cabello", hairStyle: "Peinado", hs0: "Corto", hs1: "Ondulado", hs2: "Sin cabello", hairColor: "Color de cabello",
      wear: "Ponerme", wearing: "Puesta", take: "Quitar", locked: "Bloqueada", how: "Cómo conseguirla", stamps: "Salas selladas", quiz: "Mejor resultado del quiz", items: "Prendas", visitor: "Visitante de la guía del Museo Casa Amado Nervo", card: "Descargar mi tarjeta", reset: "Borrar mis datos", sure: "¿Borrar nombre, avatar, prendas y sellos de este navegador?", yes: "Sí, borrar", cancel: "Cancelar",
      local: "Tu perfil vive solo en este navegador (almacenamiento local). No se envía a ningún servidor; si borras los datos del navegador, se pierde.", unlocked: "Prenda desbloqueada", seeIt: "Verla en mi perfil", owned: "Ya la tenías", of: "de", defaultName: "Visitante", since: "Desde", empty: "—" },
    en: { me: "My profile", close: "Close", tabLook: "Look", tabWard: "Wardrobe", tabGoals: "Achievements", name: "Your name or nickname", namePh: "Visitor", fav: "Favorite work", favNone: "Not chosen yet", bg: "Background", skin: "Skin tone", hair: "Hair", hairStyle: "Hairstyle", hs0: "Short", hs1: "Wavy", hs2: "Bald", hairColor: "Hair color",
      wear: "Wear", wearing: "Wearing", take: "Take off", locked: "Locked", how: "How to unlock", stamps: "Rooms stamped", quiz: "Best quiz score", items: "Garments", visitor: "Visitor of the Amado Nervo House Museum guide", card: "Download my card", reset: "Erase my data", sure: "Erase name, avatar, garments and stamps from this browser?", yes: "Yes, erase", cancel: "Cancel",
      local: "Your profile lives only in this browser (local storage). It is not sent to any server; if you clear browser data, it is lost.", unlocked: "Garment unlocked", seeIt: "See it in my profile", owned: "You already had it", of: "of", defaultName: "Visitor", since: "Since", empty: "—" }
  };
  Object.assign(P.es, { fig: "Persona", fig0: "Hombre", fig1: "Mujer", hs3: "Recogido" });
  Object.assign(P.en, { fig: "Character", fig0: "Man", fig1: "Woman", hs3: "Updo" });
  const p = (k) => P[lg()][k];

  /* ---------- Estado ---------- */
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const fresh = () => ({ name: "", bg: 0, skin: 1, hairStyle: 0, hairColor: 1, figure: 0, fav: "", unlocked: [], worn: {}, stamps: {}, quizBest: 0, created: today() });
  let S = fresh();
  try { const raw = ls.get(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); else {
    // migración desde la versión anterior (sellos y mejor resultado del quiz)
    try { (JSON.parse(ls.get("amn-passport") || "[]") || []).forEach((n) => { S.stamps[n] = S.created; }); } catch { /* */ }
    S.quizBest = +ls.get("amn-quiz-best") || 0;
  } } catch { S = fresh(); }
  const listeners = [];
  const save = () => { ls.set(KEY, JSON.stringify(S)); listeners.forEach((f) => f()); };
  const has = (id) => S.unlocked.includes(id);
  const itemBy = (id) => ITEMS.find((i) => i.id === id);

  /* ---------- Avatar SVG ---------- */
  let uid = 0;
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = (v) => Math.max(0, Math.min(255, Math.round(v * f))); return "#" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => c(v).toString(16).padStart(2, "0")).join(""); };
  const laurel = () => { let s = ""; for (let k = 0; k < 7; k++) { const a = (-62 + k * 20) * Math.PI / 180; [-1, 1].forEach((sd) => { const x = 100 + sd * (44 * Math.cos(a) + 6), y = 78 + 44 * Math.sin(a) - 22; s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="4" fill="#6b7f45" stroke="#44552b" stroke-width="1" transform="rotate(${(sd * (a * 180 / Math.PI + 90) * 0.9).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }); } return `<g>${s}</g>`; };
  const LAYER = {
    gaban: () => '<path d="M12 210C14 156 56 142 100 142s86 14 88 68z" fill="#5a4a3b"/><path d="M78 144 100 196 122 144 136 152 100 212 64 152z" fill="#44382f"/><path d="M86 146 100 170 114 146z" fill="#f3ebdd"/>',
    mono: () => '<g fill="#7a2e22"><path d="M100 152 82 141v22z"/><path d="M100 152 118 141v22z"/><rect x="94" y="145" width="12" height="13" rx="3"/></g>',
    medalla: () => '<path d="M91 152 100 178 109 152z" fill="#7a2e22"/><circle cx="100" cy="184" r="10" fill="#d6b24a" stroke="#8a6d1a" stroke-width="2"/><path d="m100 178 2.2 4.4 4.8.7-3.5 3.4.8 4.8-4.3-2.3-4.3 2.3.8-4.8-3.5-3.4 4.8-.7z" fill="#8a6d1a"/>',
    bigote: (c) => `<path d="M83 109Q92 102 100 107Q108 102 117 109Q108 116 100 112Q92 116 83 109z" fill="${c.hair}"/>`,
    anteojos: () => '<g fill="rgba(255,255,255,.12)" stroke="#171717" stroke-width="2.6"><circle cx="86" cy="88" r="11"/><circle cx="114" cy="88" r="11"/><path d="M97 88h6M75 86 63 82M125 86l12-4" fill="none"/></g>',
    bombin: () => '<ellipse cx="100" cy="55" rx="51" ry="9" fill="#171717"/><path d="M65 55C62 16 138 16 135 55z" fill="#171717"/><path d="M65.5 47h69" stroke="#44382f" stroke-width="6"/>',
    laurel: () => laurel(),
    pluma: () => '<g transform="rotate(22 160 160)"><path d="M160 196V118" stroke="#44382f" stroke-width="3.5" stroke-linecap="round"/><path d="M160 120c18 8 20 40 0 58-11-18-11-44 0-58z" fill="#f3ebdd" stroke="#171717" stroke-width="1.6"/><path d="M160 124v50" stroke="#8b847b" stroke-width="1.2"/></g>'
  };
  const ORDER = ["body", "neck", "chest", "mustache", "glasses", "hat", "hand"];
  /** Devuelve el SVG de un avatar. opts.only: dibuja solo esa prenda; opts.worn: prendas puestas. */
  function avatar(prof = S, opts = {}) {
    const id = "av" + (++uid), c = { skin: SKIN[prof.skin] || SKIN[1], hair: HAIR[prof.hairColor] || HAIR[1], bg: BG[prof.bg] || BG[0] };
    const sk2 = shade(c.skin, .86), worn = opts.only ? { [itemBy(opts.only).slot]: opts.only } : (prof.worn || {});
    const fem = prof.figure === 1; let hairBack = "";
    let hair = prof.hairStyle === 1 ? `<path d="M56 104C44 52 80 32 100 32c24 0 56 20 44 72 0-26-14-44-44-44s-44 18-44 44z" fill="${c.hair}"/>`
      : prof.hairStyle === 2 ? "" : `<path d="M62 84C58 48 82 38 100 38c20 0 42 10 38 46-8-18-20-26-38-26S70 66 62 84z" fill="${c.hair}"/>`;
    if (fem) {
      const hs = prof.hairStyle === 2 ? 3 : prof.hairStyle;
      if (hs === 1) { hairBack = `<path d="M52 92C40 132 44 170 58 192H142C156 170 160 132 148 92C140 38 60 38 52 92z" fill="${c.hair}"/>`; hair = `<path d="M60 92C58 52 82 36 100 36s44 16 40 56c-6-24-18-36-40-36S66 68 60 92z" fill="${c.hair}"/>`; }
      else if (hs === 3) { hairBack = `<circle cx="100" cy="30" r="17" fill="${c.hair}"/>`; hair = `<path d="M61 88C58 50 80 36 100 36s44 14 39 52c-7-22-19-32-39-32S68 66 61 88z" fill="${c.hair}"/>`; }
      else { hairBack = `<path d="M54 96C48 52 76 33 100 33s52 19 46 63c-1 20-4 36-10 44H64c-6-8-9-24-10-44z" fill="${c.hair}"/>`; hair = `<path d="M60 90C56 54 80 38 100 38s46 16 40 52c-8-18-22-28-40-28S68 72 60 90z" fill="${c.hair}"/>`; }
    }
    const femFace = fem ? `<path d="M81 85l-4-3M86 84l-1-4M91 85l2-3M109 85l-2-3M114 84l1-4M119 85l4-3" stroke="#171717" stroke-width="1.6" stroke-linecap="round" fill="none"/><circle cx="62" cy="106" r="3.2" fill="#d6b24a"/><circle cx="138" cy="106" r="3.2" fill="#d6b24a"/><ellipse cx="80" cy="102" rx="6" ry="3.5" fill="#d98b7b" opacity=".35"/><ellipse cx="120" cy="102" rx="6" ry="3.5" fill="#d98b7b" opacity=".35"/>` : "";
    const mouth = fem ? '<path d="M90 117Q100 126 110 117Q100 121 90 117z" fill="#b5524a"/>' : '<path d="M91 117Q100 122 109 117" stroke="#7a3f3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    const layers = ORDER.map((slot) => (worn[slot] && LAYER[worn[slot]] ? LAYER[worn[slot]](c) : "")).join("");
    const body = worn.body ? "" : fem ? '<path d="M18 210C20 160 60 146 100 146s80 14 82 64z" fill="#7a2e22"/><path d="M78 147 100 178 122 147z" fill="#f3ebdd"/><circle cx="100" cy="184" r="5" fill="#d6b24a" stroke="#8a6d1a" stroke-width="1.5"/>' : '<path d="M18 210C20 160 60 146 100 146s80 14 82 64z" fill="#2b2724"/><path d="M84 146 100 170 116 146z" fill="#f3ebdd"/>';
    const lbl = (S.name || p("defaultName"));
    return `<svg class="avatar" viewBox="0 0 200 200" role="img" aria-label="${lbl.replace(/[<&"]/g, "")}" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${id}"><circle cx="100" cy="100" r="100"/></clipPath></defs><g clip-path="url(#${id})"><rect width="200" height="200" fill="${c.bg}"/>${hairBack}${body}<rect x="86" y="116" width="28" height="34" rx="10" fill="${sk2}"/><ellipse cx="62" cy="92" rx="7" ry="11" fill="${c.skin}"/><ellipse cx="138" cy="92" rx="7" ry="11" fill="${c.skin}"/><ellipse cx="100" cy="88" rx="38" ry="46" fill="${c.skin}"/>${hair}<ellipse cx="86" cy="88" rx="3.2" ry="3.8" fill="#171717"/><ellipse cx="114" cy="88" rx="3.2" ry="3.8" fill="#171717"/><path d="M77 79Q86 74 95 79M105 79Q114 74 123 79" stroke="${c.hair}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M100 92Q95 104 101 106" stroke="${sk2}" stroke-width="2.2" fill="none" stroke-linecap="round"/>${mouth}${femFace}${layers}</g></svg>`;
  }

  /* ---------- Premios ---------- */
  function unlock(id) {
    if (has(id)) return false;
    S.unlocked.push(id); const it = itemBy(id);
    if (!S.worn[it.slot]) S.worn[it.slot] = id; // se la pone sola la primera vez
    save(); toast(id); return true;
  }
  function toast(id) {
    const it = itemBy(id), l = lg(); document.querySelectorAll(".amn-toast").forEach((n) => n.remove());
    const t = el("div", "amn-toast"); t.setAttribute("role", "status");
    const pic = el("span", "tt-pic"); pic.innerHTML = avatar(S, { only: id });
    const tx = el("span", "tt-tx"); tx.append(el("small", "", p("unlocked")), el("strong", "", it[l]));
    const b = el("button", "tt-b", p("seeIt")); b.type = "button"; b.addEventListener("click", () => { t.remove(); openProfile("ward"); });
    t.append(pic, tx, b); document.body.append(t);
    requestAnimationFrame(() => t.classList.add("in")); setTimeout(() => { t.classList.remove("in"); setTimeout(() => t.remove(), 500); }, 7000);
  }

  /* ---------- Perfil (diálogo) ---------- */
  let dlg, tab = "look";
  function sw(list, cur, onPick, labelKey) {
    const w = el("div", "pf-sw"); w.setAttribute("role", "radiogroup"); w.setAttribute("aria-label", p(labelKey));
    list.forEach((c, i) => { const b = el("button", "sw" + (i === cur ? " on" : "")); b.type = "button"; b.style.background = c; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", i === cur); b.setAttribute("aria-label", c); b.addEventListener("click", () => onPick(i)); w.append(b); });
    return w;
  }
  function field(label, ctl) { const f = el("div", "pf-f"); const l = el("label", "", label); if (ctl.id) l.htmlFor = ctl.id; f.append(l, ctl); return f; }
  function renderProfile() {
    if (!dlg) return; const l = lg();
    const keepFocus = document.activeElement && document.activeElement.id;
    dlg.innerHTML = "";
    const close = el("button", "pf-x"); close.type = "button"; close.innerHTML = `<span aria-hidden="true">✕</span><span class="sr">${p("close")}</span>`; close.addEventListener("click", () => dlg.close());
    const left = el("div", "pf-left"); const av = el("div", "pf-av"); av.innerHTML = avatar(S);
    const nm = el("p", "pf-name", S.name || p("defaultName")); const sub = el("p", "pf-sub", `${p("since")} ${S.created}`);
    const st = el("ul", "pf-stats"); const nst = Object.keys(S.stamps).length;
    [[p("stamps"), `${nst} ${p("of")} 4`], [p("quiz"), `${S.quizBest} ${p("of")} 6`], [p("items"), `${S.unlocked.length} ${p("of")} ${ITEMS.length}`]].forEach(([k, v]) => { const li = el("li"); li.append(el("span", "", k), el("b", "", v)); st.append(li); });
    const dl = el("button", "btn", p("card")); dl.type = "button"; dl.addEventListener("click", downloadCard);
    left.append(av, nm, sub, st, dl);
    const right = el("div", "pf-right"); const tabs = el("div", "pf-tabs"); tabs.setAttribute("role", "tablist");
    [["look", "tabLook"], ["ward", "tabWard"], ["goals", "tabGoals"]].forEach(([id, k]) => { const b = el("button", "pf-tab" + (tab === id ? " on" : ""), p(k)); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", tab === id); b.addEventListener("click", () => { tab = id; renderProfile(); }); tabs.append(b); });
    const body = el("div", "pf-body"); body.setAttribute("role", "tabpanel");
    if (tab === "look") {
      const inp = el("input"); inp.id = "pfName"; inp.type = "text"; inp.maxLength = 20; inp.value = S.name; inp.placeholder = p("namePh"); inp.autocomplete = "nickname";
      inp.addEventListener("input", () => { S.name = inp.value.trim().slice(0, 20); save(); nm.textContent = S.name || p("defaultName"); });
      const fav = el("select"); fav.id = "pfFav"; fav.append(Object.assign(el("option"), { value: "", textContent: p("favNone") })); WORKS.forEach((w) => fav.append(Object.assign(el("option"), { value: w, textContent: w, selected: S.fav === w }))); fav.addEventListener("change", () => { S.fav = fav.value; save(); });
      const hs = el("div", "pf-seg"); (S.figure === 1 ? [0, 1, 3] : [0, 1, 2]).forEach((i) => { const b = el("button", S.hairStyle === i ? "on" : "", p("hs" + i)); b.type = "button"; b.setAttribute("aria-pressed", S.hairStyle === i); b.addEventListener("click", () => { S.hairStyle = i; save(); }); hs.append(b); });
      const fg = el("div", "pf-seg"); [0, 1].forEach((i) => { const on = (S.figure || 0) === i; const b = el("button", on ? "on" : "", p("fig" + i)); b.type = "button"; b.setAttribute("aria-pressed", on); b.addEventListener("click", () => { S.figure = i; if (i === 1 && S.hairStyle === 2) S.hairStyle = 3; if (i === 0 && S.hairStyle === 3) S.hairStyle = 0; save(); }); fg.append(b); });
      body.append(field(p("name"), inp), field(p("fig"), fg), field(p("fav"), fav), field(p("bg"), sw(BG, S.bg, (i) => { S.bg = i; save(); }, "bg")), field(p("skin"), sw(SKIN, S.skin, (i) => { S.skin = i; save(); }, "skin")), field(p("hairStyle"), hs), field(p("hairColor"), sw(HAIR, S.hairColor, (i) => { S.hairColor = i; save(); }, "hairColor")));
    } else if (tab === "ward") {
      const g = el("ul", "pf-ward");
      ITEMS.forEach((it) => {
        const own = has(it.id), on = S.worn[it.slot] === it.id; const li = el("li", own ? "own" : "lock");
        const pic = el("span", "w-pic"); pic.innerHTML = avatar({ ...S, worn: {} }, { only: it.id });
        const b = el("button", "btn ghost", own ? (on ? p("take") : p("wear")) : p("locked")); b.type = "button"; b.disabled = !own; if (own) b.setAttribute("aria-pressed", on);
        b.addEventListener("click", () => { if (on) delete S.worn[it.slot]; else S.worn[it.slot] = it.id; save(); });
        li.append(pic, el("h3", "", it[l]), el("p", "", own ? (on ? p("wearing") : "") : it[l === "en" ? "whyEn" : "whyEs"]), b); g.append(li);
      });
      body.append(g);
    } else {
      const ul = el("ul", "pf-goals");
      [[p("stamps"), `${nst} ${p("of")} 4`, nst / 4], [p("quiz"), `${S.quizBest} ${p("of")} 6`, S.quizBest / 6], [p("items"), `${S.unlocked.length} ${p("of")} ${ITEMS.length}`, S.unlocked.length / ITEMS.length]].forEach(([k, v, f]) => { const li = el("li"); li.append(el("span", "", k), el("b", "", v)); const bar = el("i"); bar.style.setProperty("--f", Math.round(f * 100) + "%"); li.append(bar); ul.append(li); });
      const rs = el("button", "link-arrow pf-reset", p("reset")); rs.type = "button";
      rs.addEventListener("click", () => { if (confirm(p("sure"))) { ls.del(KEY); ls.del("amn-passport"); ls.del("amn-quiz-best"); S = fresh(); save(); } });
      body.append(ul, rs);
    }
    right.append(tabs, body, el("p", "pf-note", p("local")));
    const wrap = el("div", "pf-grid"); wrap.append(left, right); dlg.append(close, wrap);
    if (keepFocus) { const n = document.getElementById(keepFocus); if (n && n.focus) n.focus(); }
  }
  function openProfile(t) { buildDialog(); if (t) tab = t === "ward" ? "ward" : t; renderProfile(); if (!dlg.open) dlg.showModal(); }
  function buildDialog() { if (dlg) return; dlg = el("dialog", "prof-dlg"); dlg.setAttribute("aria-label", p("me")); document.body.append(dlg); dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); }

  /* ---------- Tarjeta descargable ---------- */
  function downloadCard() {
    const W = 900, H = 520, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
    x.fillStyle = "#f3ebdd"; x.fillRect(0, 0, W, H); x.strokeStyle = "#171717"; x.lineWidth = 3; x.strokeRect(18, 18, W - 36, H - 36); x.strokeStyle = "#d6c5a3"; x.lineWidth = 1; x.strokeRect(30, 30, W - 60, H - 60);
    const img = new Image(); const svg = avatar(S).replace("<svg ", '<svg width="400" height="400" ');
    img.onload = () => {
      x.drawImage(img, 70, 100, 320, 320); x.fillStyle = "#171717"; x.font = "600 15px sans-serif"; x.textBaseline = "alphabetic";
      x.fillText("MUSEO CASA AMADO NERVO · TEPIC", 430, 112); x.font = "italic 400 54px Georgia, serif"; x.fillText(S.name || p("defaultName"), 430, 190);
      x.font = "400 20px Georgia, serif"; x.fillStyle = "#44382f"; x.fillText(p("visitor"), 430, 226, 420);
      x.font = "400 24px Georgia, serif"; x.fillStyle = "#171717";
      [[p("stamps"), `${Object.keys(S.stamps).length} ${p("of")} 4`], [p("quiz"), `${S.quizBest} ${p("of")} 6`], [p("items"), `${S.unlocked.length} ${p("of")} ${ITEMS.length}`]].forEach(([k, v], i) => { x.fillText(`${k}: ${v}`, 430, 290 + i * 42); });
      if (S.fav) { x.font = "italic 20px Georgia, serif"; x.fillStyle = "#7a2e22"; x.fillText(`${p("fav")}: ${S.fav}`, 430, 430, 420); }
      x.font = "13px sans-serif"; x.fillStyle = "#8b847b"; x.fillText("Guía académica independiente · no es el sitio oficial del museo", 70, H - 52);
      cv.toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "mi-tarjeta-amado-nervo.png"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* ---------- Botón del encabezado ---------- */
  function headerButton() {
    const b = el("button", "tool-btn me-btn"); b.id = "profileBtn"; b.type = "button";
    const paint = () => { b.innerHTML = `<span class="me-av" aria-hidden="true">${avatar(S)}</span><span class="sr">${p("me")}</span>`; b.title = p("me"); };
    paint(); listeners.push(paint); b.addEventListener("click", () => openProfile());
    new MutationObserver(() => { paint(); if (dlg && dlg.open) renderProfile(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return b;
  }
  listeners.push(() => { if (dlg && dlg.open) renderProfile(); });

  window.AMN = {
    ITEMS, avatar, unlock, has, itemBy, headerButton, openProfile, toast,
    get state() { return S; },
    stamps: () => Object.keys(S.stamps).map(Number), stampDate: (n) => S.stamps[n],
    setStamp(n, on) { if (on) S.stamps[n] = today(); else delete S.stamps[n]; save(); if (Object.keys(S.stamps).length === 4) unlock("gaban"); },
    setBest(n) { if (n > S.quizBest) { S.quizBest = n; save(); } }, best: () => S.quizBest, onChange: (f) => listeners.push(f), reduce
  };
})();
