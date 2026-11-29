/* Museo Casa Amado Nervo · funciones interactivas (ES / EN)
   Quiz, viaje animado por su vida, pasaporte de salas, buscador (Ctrl+K), tamaño de texto,
   contadores y efecto de inclinación. Sin dependencias; respeta prefers-reduced-motion. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lg = () => (document.documentElement.lang === "en" ? "en" : "es");
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } } };

  const X = {
    es: {
      search: "Buscar", searchPh: "Busca una sala, una obra, un horario…", searchHint: "Escribe o elige una sugerencia. Atajo: Ctrl + K", none: "No encontramos resultados. Prueba con «salas», «horario» o «Serenidad».", close: "Cerrar",
      size: "Tamaño del texto", sizeOn: "Texto grande",
      qEyebrow: "Ponte a prueba", qTitle: "¿Qué tanto aprendiste de Amado Nervo?", qLead: "Seis preguntas rápidas con las respuestas de esta guía. No hay calificaciones malas: cada respuesta explica algo.",
      qStart: "Empezar el quiz", qNext: "Siguiente pregunta", qFinish: "Ver mi resultado", qAgain: "Intentarlo de nuevo", qOf: "de", qRight: "¡Correcto!", qWrong: "No exactamente.", qScore: "Aciertos", qBest: "Tu mejor resultado",
      qR0: "Estás empezando, ¡y eso está muy bien! Lee «Amado Nervo en un minuto» y vuelve a intentarlo.", qR1: "Ya conoces lo esencial. Un recorrido por las salas te dará el resto.", qR2: "Conoces bien al poeta de Tepic. ¡Listo para visitar la casa!",
      tEyebrow: "Viaje en el tiempo", tTitle: "Sigue los pasos de Amado Nervo", tLead: "Pulsa «Reproducir» para ver su camino de Tepic a Montevideo, o toca cualquier punto del mapa.",
      tPlay: "Reproducir su viaje", tPause: "Detener", tReplay: "Ver de nuevo", tNote: "Mapa esquemático: las posiciones son aproximadas y no están a escala. Las etapas siguen las salas del museo.", tMap: "Mapa esquemático del recorrido de vida de Amado Nervo", tRoom: "Se cuenta en la sala",
      pEyebrow: "Pasaporte del visitante", pTitle: "Sella cada sala que recorras", pLead: "Marca las salas conforme las visites. Tu avance se guarda solo en este navegador.", pStamp: "Sellar sala", pStamped: "Sala sellada", pProgress: "salas selladas", pDone: "¡Recorrido completo! Ya conoces las cuatro etapas de la vida del poeta.", pReset: "Borrar mi pasaporte", pRoom: "Sala"
    },
    en: {
      search: "Search", searchPh: "Search a room, a book, opening hours…", searchHint: "Type or pick a suggestion. Shortcut: Ctrl + K", none: "No results. Try “rooms”, “hours” or “Serenidad”.", close: "Close",
      size: "Text size", sizeOn: "Large text",
      qEyebrow: "Test yourself", qTitle: "How much did you learn about Amado Nervo?", qLead: "Six quick questions based on this guide. There are no bad scores: every answer teaches something.",
      qStart: "Start the quiz", qNext: "Next question", qFinish: "See my result", qAgain: "Try again", qOf: "of", qRight: "Correct!", qWrong: "Not quite.", qScore: "Correct answers", qBest: "Your best result",
      qR0: "You're just getting started, and that's great! Read “Amado Nervo in one minute” and try again.", qR1: "You know the essentials. A walk through the rooms will give you the rest.", qR2: "You know the poet from Tepic well. Ready to visit his house!",
      tEyebrow: "Time travel", tTitle: "Follow Amado Nervo's footsteps", tLead: "Press “Play” to watch his path from Tepic to Montevideo, or tap any point on the map.",
      tPlay: "Play his journey", tPause: "Stop", tReplay: "Watch again", tNote: "Schematic map: positions are approximate and not to scale. The stages follow the museum's rooms.", tMap: "Schematic map of Amado Nervo's life journey", tRoom: "Told in room",
      pEyebrow: "Visitor passport", pTitle: "Stamp every room you explore", pLead: "Mark the rooms as you visit them. Your progress is saved only in this browser.", pStamp: "Stamp room", pStamped: "Room stamped", pProgress: "rooms stamped", pDone: "Tour complete! You now know the four stages of the poet's life.", pReset: "Clear my passport", pRoom: "Room"
    }
  };
  const x = (k) => X[lg()][k];

  /* ---------- 1. Buscador (Ctrl+K) ---------- */
  const IDX = [
    ["El museo: historia de la casa", "The museum: history of the house", "museo.html#historia", "casa natal fundación museo 1970", "birthplace house founding"],
    ["Actividades y servicios", "Activities and services", "actividades.html", "talleres servicios visitas guiadas", "workshops services guided tours"],
    ["Amado Nervo en un minuto", "Amado Nervo in one minute", "en-un-minuto.html", "quién fue resumen", "who was he summary"],
    ["Biografía de Amado Nervo", "Amado Nervo's biography", "amado-nervo.html#biografia", "poeta vida nació", "poet life born"],
    ["Línea del tiempo", "Timeline", "linea-del-tiempo.html", "fechas años", "dates years"],
    ["Viaje animado por su vida", "Animated journey through his life", "viaje.html", "mapa lugares tepic montevideo", "map places"],
    ["Quiz: ¿cuánto sabes de Nervo?", "Quiz: how much do you know?", "quiz.html", "preguntas juego trivia", "questions game trivia"],
    ["Glosario", "Glossary", "curiosidades.html", "modernismo palabras significado", "modernism words meaning"],
    ["Salas del museo", "Museum rooms", "salas.html", "cuatro salas recorrido", "four rooms route"],
    ["Sala 1 · Infancia", "Room 1 · Childhood", "sala-1.html", "tepic niñez", "tepic childhood"],
    ["Sala 2 · Jacona, Zamora y Mazatlán", "Room 2 · Jacona, Zamora and Mazatlán", "sala-2.html", "educación juventud", "education youth"],
    ["Sala 3 · Astronomía y Europa", "Room 3 · Astronomy and Europe", "sala-3.html", "parís madrid estrellas", "paris madrid stars"],
    ["Sala 4 · Diplomacia y últimos años", "Room 4 · Diplomacy and final years", "sala-4.html", "argentina uruguay murió", "argentina uruguay died"],
    ["Pasaporte del visitante", "Visitor passport", "pasaporte.html", "sellos progreso", "stamps progress"],
    ["Colección y memoria", "Collection and memory", "coleccion.html", "objetos manuscritos mobiliario", "objects manuscripts furniture"],
    ["Archivo fotográfico", "Photo archive", "galeria.html", "fotos imágenes galería", "photos images gallery"],
    ["Video del recorrido", "Video tour", "recorrido.html", "video recorrer", "video tour"],
    ["Obra literaria", "Literary work", "obras.html", "libros poemas", "books poems"],
    ["Serenidad (1914)", "Serenidad (1914)", "libro.html?obra=serenidad", "libro poemario", "book poetry"],
    ["Una pausa entre versos", "A pause between verses", "obras.html#versos", "fragmentos poemas citas", "excerpts poems quotes"],
    ["Tu primera visita", "Your first visit", "visita.html#primera-visita", "primera vez consejos", "first time tips"],
    ["Horarios y costo", "Hours and admission", "horarios.html", "abre cierra precio entrada", "open close price ticket"],
    ["Planear mi recorrido", "Plan my route", "planear.html", "generador 15 minutos", "generator 15 minutes"],
    ["Cómo llegar", "How to get there", "llegar.html", "dirección zacatecas mapa", "address map directions"],
    ["Preguntas frecuentes", "Common questions", "visita.html#preguntas", "dudas accesibilidad fotos", "doubts accessibility photos"],
    ["Contacto", "Contact", "contacto.html", "teléfono correo mensaje", "phone email message"],
    ["Fuentes", "Sources", "fuentes.html", "referencias créditos", "references credits"]
  ];
  function initSearch() {
    const bar = $(".site-header .bar"); if (!bar || $("#searchBtn")) return;
    const sw = $("#langSwitch");
    const tools = el("div", "hdr-tools");
    const sb = el("button", "tool-btn"); sb.id = "searchBtn"; sb.type = "button";
    sb.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span class="sr"></span>';
    const zb = el("button", "tool-btn zoom"); zb.id = "sizeBtn"; zb.type = "button"; zb.innerHTML = '<span aria-hidden="true">A<small>A</small></span><span class="sr"></span>';
    tools.append(sb, zb); if (window.AMN) tools.append(window.AMN.headerButton()); bar.insertBefore(tools, sw);
    const dlg = el("dialog", "search-dlg"); dlg.id = "searchDlg";
    dlg.innerHTML = '<form method="dialog" class="sd-top"><input id="sdInput" type="search" autocomplete="off" spellcheck="false"><button class="sd-x" value="close"><span aria-hidden="true">✕</span><span class="sr"></span></button></form><p class="sd-hint"></p><ul class="sd-list" id="sdList"></ul>';
    document.body.append(dlg);
    const inp = $("#sdInput"), list = $("#sdList");
    const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    let sel = 0, items = [];
    const render = () => {
      const q = norm(inp.value.trim()), l = lg() === "en" ? 1 : 0;
      const terms = q.split(/\s+/).filter(Boolean);
      items = IDX.map((r) => ({ r, hay: norm(r[0] + " " + r[1] + " " + r[3] + " " + r[4]) }))
        .filter((o) => terms.every((tt) => o.hay.includes(tt))).slice(0, 8).map((o) => o.r);
      sel = 0;
      list.replaceChildren(...(items.length ? items.map((r, i) => {
        const li = el("li"); const a = el("a", "", r[l]); a.href = r[2]; if (i === 0) a.className = "on"; li.append(a); return li;
      }) : [Object.assign(el("li", "none"), { textContent: x("none") })]));
    };
    const mark = () => $$("a", list).forEach((a, i) => a.classList.toggle("on", i === sel));
    const labels = () => {
      const s = x("search"); sb.title = s; $(".sr", sb).textContent = s; sb.setAttribute("aria-keyshortcuts", "Control+K");
      zb.title = x("size"); $(".sr", zb).textContent = x("size"); inp.placeholder = x("searchPh"); inp.setAttribute("aria-label", s);
      $(".sd-hint", dlg).textContent = x("searchHint"); $(".sd-x .sr", dlg).textContent = x("close");
    };
    const open = () => { labels(); inp.value = ""; render(); dlg.showModal(); inp.focus(); };
    sb.addEventListener("click", open);
    document.addEventListener("keydown", (e) => {
      const typing = /input|textarea|select/i.test(e.target.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); open(); }
      else if (e.key === "/" && !typing && !dlg.open) { e.preventDefault(); open(); }
    });
    inp.addEventListener("input", render);
    inp.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(sel + 1, items.length - 1); mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(sel - 1, 0); mark(); }
      else if (e.key === "Escape") { e.preventDefault(); dlg.close(); }
      else if (e.key === "Enter" && items[sel]) { e.preventDefault(); location.href = items[sel][2]; }
    });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    // tamaño de texto
    const sizes = [100, 112, 125]; let si = Math.max(0, sizes.indexOf(+store.get("amn-size")));
    const applySize = () => { document.documentElement.style.fontSize = sizes[si] + "%"; zb.setAttribute("aria-pressed", si > 0); zb.dataset.lvl = si; };
    zb.addEventListener("click", () => { si = (si + 1) % sizes.length; store.set("amn-size", sizes[si]); applySize(); });
    applySize(); labels();
    new MutationObserver(() => { labels(); if (dlg.open) render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  /* ---------- 2. Quiz con prendas ---------- */
  const QUIZ = [
    { r: "bigote", q: ["¿En qué ciudad nació Amado Nervo?", "In which city was Amado Nervo born?"], o: [["Tepic", "Tepic"], ["Zamora", "Zamora"], ["Mazatlán", "Mazatlán"], ["Montevideo", "Montevideo"]], a: 0,
      e: ["Nació en Tepic, Nayarit, el 27 de agosto de 1870. La casa donde nació es hoy el museo.", "He was born in Tepic, Nayarit, on August 27, 1870. The house where he was born is now the museum."] },
    { r: "anteojos", q: ["¿Qué libro de 1895 es una novela corta suya?", "Which 1895 book is a short novel of his?"], o: [["Serenidad", "Serenidad"], ["El bachiller", "El bachiller"], ["Elevación", "Elevación"], ["Místicas", "Místicas"]], a: 1,
      e: ["El bachiller (1895) es una novela corta. Serenidad y Elevación son poemarios posteriores (1914 y 1917).", "El bachiller (1895) is a short novel. Serenidad and Elevación are later poetry collections (1914 and 1917)."] },
    { r: "mono", q: ["«¡Vida, nada me debes! ¡Vida, estamos en paz!» es el verso final de…", "“¡Vida, nada me debes! ¡Vida, estamos en paz!” is the final line of…"], o: [["«Mi verso»", "“Mi verso”"], ["«En paz»", "“En paz”"], ["«Serenidad»", "“Serenidad”"], ["«La amada inmóvil»", "“La amada inmóvil”"]], a: 1,
      e: ["Es el verso final de «En paz», del libro Elevación.", "It is the final line of “En paz”, from the book Elevación."] },
    { r: "bombin", q: ["¿Qué trabajo desempeñó desde 1905, ya fuera de México?", "What job did he hold from 1905, living outside Mexico?"], o: [["Astrónomo", "Astronomer"], ["Diplomático", "Diplomat"], ["Médico", "Doctor"], ["Maestro de escuela", "Schoolteacher"]], a: 1,
      e: ["En 1905 inició su carrera diplomática como representante de México.", "In 1905 he began his diplomatic career as a representative of Mexico."] },
    { r: "pluma", q: ["¿En qué ciudad murió, el 24 de mayo de 1919?", "In which city did he die, on May 24, 1919?"], o: [["Tepic", "Tepic"], ["París", "Paris"], ["Madrid", "Madrid"], ["Montevideo", "Montevideo"]], a: 3,
      e: ["Murió en Montevideo, Uruguay, siendo Ministro Plenipotenciario en Argentina y Uruguay.", "He died in Montevideo, Uruguay, while serving as Minister Plenipotentiary to Argentina and Uruguay."] },
    { r: "medalla", q: ["¿Cuántos años después de su nacimiento se fundó la Casa Museo, el mismo día?", "How many years after his birth was the House Museum founded, on the same day?"], o: [["25", "25"], ["50", "50"], ["100", "100"], ["150", "150"]], a: 2,
      e: ["Nació en 1870 y la Casa Museo se fundó en 1970: cien años después, el mismo día.", "He was born in 1870 and the House Museum was founded in 1970: a hundred years later, on the same day."] }
  ];
  Object.assign(X.es, { qIntro: "Cada respuesta correcta te regala una prenda para tu avatar. Consíguelas todas y personaliza tu perfil.", qReward: "Prenda desbloqueada", qOwned: "Ya tenías esta prenda", qAtStake: "Prenda en juego", qRetry: "Vuelve a intentarlo para ganarla.", qOpen: "Abrir mi perfil", qGot: "Prendas ganadas en esta ronda", qLaurel: "¡Puntuación perfecta! Ganaste la corona de laurel." });
  Object.assign(X.en, { qIntro: "Every correct answer gives you a garment for your avatar. Collect them all and customize your profile.", qReward: "Garment unlocked", qOwned: "You already had this garment", qAtStake: "Garment at stake", qRetry: "Try again to win it.", qOpen: "Open my profile", qGot: "Garments won this round", qLaurel: "Perfect score! You won the laurel crown." });
  const itName = (id) => (window.AMN ? window.AMN.itemBy(id)[lg()] : id);
  const itPic = (id) => { const s = el("span", "rw-pic"); if (window.AMN) s.innerHTML = window.AMN.avatar(window.AMN.state, { only: id }); return s; };
  function initQuiz() {
    const root = $("#quizApp"); if (!root) return;
    let i = 0, score = 0, state = "intro", answered = null, won = [];
    const reset = () => { state = "q"; i = 0; score = 0; answered = null; won = []; draw(); };
    const draw = () => {
      const l = lg() === "en" ? 1 : 0; root.replaceChildren();
      const AMN = window.AMN;
      if (state === "intro") {
        root.append(el("p", "q-intro", x("qIntro")));
        const row = el("ul", "rw-row"); QUIZ.forEach((q) => { const li = el("li", AMN && AMN.has(q.r) ? "own" : ""); li.append(itPic(q.r), el("span", "", itName(q.r))); row.append(li); }); root.append(row);
        const b = el("button", "btn", x("qStart")); b.type = "button"; b.addEventListener("click", reset); root.append(b);
        if (AMN && AMN.best()) root.append(el("p", "muted qbest", `${x("qBest")}: ${AMN.best()}/${QUIZ.length}`)); return;
      }
      if (state === "end") {
        const r = score <= 2 ? "qR0" : score <= 4 ? "qR1" : "qR2";
        const box = el("div", "q-end"); box.append(el("p", "q-score", `${score}/${QUIZ.length}`), el("p", "q-msg", x(r)), el("p", "muted", x("qScore")));
        if (score === QUIZ.length) box.append(el("p", "q-laurel", x("qLaurel")));
        if (won.length) { const row = el("ul", "rw-row"); won.forEach((id) => { const li = el("li", "own"); li.append(itPic(id), el("span", "", itName(id))); row.append(li); }); box.append(el("p", "muted", x("qGot")), row); }
        const b = el("button", "btn", x("qAgain")); b.type = "button"; b.addEventListener("click", reset);
        const pb = el("button", "btn ghost", x("qOpen")); pb.type = "button"; pb.addEventListener("click", () => AMN && AMN.openProfile("ward"));
        box.append(b, pb); root.append(box); return;
      }
      const Q = QUIZ[i];
      const prog = el("div", "q-prog"); prog.setAttribute("role", "progressbar"); prog.setAttribute("aria-valuemin", 1); prog.setAttribute("aria-valuemax", QUIZ.length); prog.setAttribute("aria-valuenow", i + 1);
      const bar = el("i"); bar.style.width = ((i + (answered != null ? 1 : 0)) / QUIZ.length * 100) + "%"; prog.append(bar);
      const h = el("h3", "q-q", Q.q[l]); h.tabIndex = -1;
      const stake = el("p", "q-stake"); stake.append(itPic(Q.r), el("span", "", `${x("qAtStake")}: ${itName(Q.r)}`));
      const ul = el("ul", "q-opts");
      Q.o.forEach((o, k) => {
        const li = el("li"); const b = el("button", "q-opt", o[l]); b.type = "button";
        if (answered != null) { b.disabled = true; if (k === Q.a) b.classList.add("ok"); else if (k === answered) b.classList.add("bad"); }
        b.addEventListener("click", () => {
          answered = k;
          if (k === Q.a) { score++; if (AMN && AMN.unlock(Q.r)) won.push(Q.r); }
          draw();
        });
        li.append(b); ul.append(li);
      });
      root.append(el("p", "q-count", `${i + 1} ${x("qOf")} ${QUIZ.length}`), prog, h, stake, ul);
      if (answered != null) {
        const ok = answered === Q.a; const fb = el("div", "q-fb " + (ok ? "ok" : "bad")); fb.setAttribute("role", "status");
        fb.append(el("strong", "", ok ? x("qRight") : x("qWrong")), el("span", "", " " + Q.e[l]));
        const rw = el("p", "q-rw"); rw.append(itPic(Q.r));
        rw.append(el("span", "", ok ? `${won.includes(Q.r) ? x("qReward") : x("qOwned")}: ${itName(Q.r)}` : `${x("qAtStake")}: ${itName(Q.r)}. ${x("qRetry")}`)); fb.append(rw);
        const n = el("button", "btn", i === QUIZ.length - 1 ? x("qFinish") : x("qNext")); n.type = "button";
        n.addEventListener("click", () => {
          if (i === QUIZ.length - 1) { state = "end"; if (AMN) { AMN.setBest(score); if (score === QUIZ.length && AMN.unlock("laurel")) won.push("laurel"); } } else { i++; }
          answered = null; draw(); const hh = $(".q-q", root); if (hh) hh.focus({ preventScroll: true });
        });
        root.append(fb, n);
      }
    };
    draw(); new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    if (window.AMN) window.AMN.onChange(() => { if (state === "intro") draw(); });
  }

  /* ---------- 3. Viaje animado ---------- */
  /* Posiciones esquemáticas (x, y sobre un lienzo de 1000 × 560): conservan la orientación general
     —México al oeste, Europa al noreste, Uruguay al sur— pero no son coordenadas reales. */
  const STOPS = [
    { x: 215, y: 235, label: "Tepic", dx: 0, dy: 34 },
    { x: 330, y: 345, label: "Jacona · Zamora", dx: 0, dy: 34 },
    { x: 130, y: 150, label: "Mazatlán", dx: 0, dy: -20 },
    { x: 430, y: 270, label: "CDMX", dx: 0, dy: -20 },
    { x: 800, y: 130, label: "Europa", dx: 0, dy: -20 },
    { x: 590, y: 470, label: "Montevideo", dx: 0, dy: -20 }
  ];
  function initTripSVG(root) {
    const NS = "http://www.w3.org/2000/svg", W = 1000, H = 560;
    const proj = (s) => [s.x, s.y];
    const P = STOPS.map(proj);
    const svgEl = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, class: "trip-svg", role: "img" });
    for (let gx = 0; gx <= 8; gx++) svg.append(svgEl("line", { x1: 60 + gx * (W - 120) / 8, y1: 20, x2: 60 + gx * (W - 120) / 8, y2: H - 20, class: "grid" }));
    for (let gy = 0; gy <= 5; gy++) svg.append(svgEl("line", { x1: 40, y1: 40 + gy * (H - 80) / 5, x2: W - 40, y2: 40 + gy * (H - 80) / 5, class: "grid" }));
    const segs = [], lens = [];
    for (let k = 0; k < P.length - 1; k++) {
      const [ax, ay] = P[k], [bx, by] = P[k + 1];
      const cx = (ax + bx) / 2 + (by - ay) * 0.18, cy = (ay + by) / 2 - Math.abs(bx - ax) * 0.12 - 10;
      const d = `M${ax},${ay} Q${cx},${cy} ${bx},${by}`;
      svg.append(svgEl("path", { d, class: "ghost" }));
      const p = svgEl("path", { d, class: "route" }); svg.append(p); segs.push(p); lens.push(p.getTotalLength());
      p.style.strokeDasharray = lens[k]; p.style.strokeDashoffset = lens[k];
    }
    const pins = P.map((pt, k) => { const g = svgEl("g", { class: "pin", tabindex: 0, role: "button", transform: `translate(${pt[0]},${pt[1]})` });
      g.append(svgEl("circle", { r: 16, class: "halo" }), svgEl("circle", { r: 7, class: "dot" })); const tx = svgEl("text", { y: STOPS[k].dy, "text-anchor": "middle" }); tx.textContent = STOPS[k].label; g.append(tx); svg.append(g); return g; });
    const mover = svgEl("circle", { r: 9, class: "mover", cx: P[0][0], cy: P[0][1] }); svg.append(mover);

    const card = el("div", "trip-card"); card.setAttribute("aria-live", "polite");
    const ctl = el("div", "trip-ctl"); const play = el("button", "btn", ""); play.type = "button"; ctl.append(play);
    root.replaceChildren(svg, card, ctl, el("p", "note trip-note"));
    // paradas -> datos de JOURNEY (Tepic, Jacona/Zamora, Mazatlán, CDMX, Europa, Argentina/Uruguay)
    const JI = [0, 1, 2, 3, 4, 5];
    let cur = 0, timer = null, playing = false, raf = 0;
    const show = (k) => {
      cur = k; const j = JOURNEY[JI[k]]; const l = lg();
      pins.forEach((g, n) => { g.classList.toggle("on", n === k); g.classList.toggle("past", n < k); });
      segs.forEach((s, n) => { if (!playing) s.style.strokeDashoffset = n < k ? 0 : lens[n]; });
      mover.setAttribute("cx", P[k][0]); mover.setAttribute("cy", P[k][1]);
      card.replaceChildren(el("p", "tc-year", j.year || "·"), el("h3", "", j.place), el("p", "", j[l] ?? j.es));
      const a = el("a", "link-arrow", `${x("tRoom")} ${j.room}`); a.href = "sala-" + j.room + ".html"; card.append(a);
    };
    const labels = () => { svg.setAttribute("aria-label", x("tMap")); $(".trip-note", root).textContent = x("tNote"); play.textContent = playing ? x("tPause") : (cur === STOPS.length - 1 ? x("tReplay") : x("tPlay")); };
    const stop = () => { playing = false; cancelAnimationFrame(raf); labels(); };
    const run = () => {
      if (playing) { stop(); return; }
      playing = true; labels();
      let k = cur >= STOPS.length - 1 ? 0 : cur;
      if (k === 0) { segs.forEach((s, n) => { s.style.strokeDashoffset = lens[n]; }); show(0); playing = true; }
      const step = () => {
        if (!playing) return;
        if (k >= segs.length) { stop(); return; }
        const seg = segs[k], len = lens[k], dur = reduce ? 1 : 1500, t0 = performance.now();
        const tick = (now) => {
          if (!playing) return;
          const f = Math.min(1, (now - t0) / dur), pt = seg.getPointAtLength(len * f);
          seg.style.strokeDashoffset = len * (1 - f); mover.setAttribute("cx", pt.x); mover.setAttribute("cy", pt.y);
          if (f < 1) raf = requestAnimationFrame(tick); else { show(k + 1); k++; timer = setTimeout(step, reduce ? 200 : 1800); }
        };
        raf = requestAnimationFrame(tick);
      };
      step();
    };
    play.addEventListener("click", () => { clearTimeout(timer); run(); });
    pins.forEach((g, k) => { const go = () => { clearTimeout(timer); stop(); show(k); labels(); }; g.addEventListener("click", go); g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); });
    show(0); labels();
    new MutationObserver(() => { show(cur); labels(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  function initTrip() {
    const root = $("#tripApp"); if (!root) return;
    const ph = el("p", "trip-loading", lg() === "en" ? "Loading the map…" : "Cargando el mapa…"); ph.setAttribute("role", "status"); root.replaceChildren(ph);
    let started = false;
    const start = async () => {
      if (started) return; started = true;
      let real = false;
      try { real = window.AMNMap ? await window.AMNMap.init(root, JOURNEY) : false; } catch { real = false; }
      if (!real) initTripSVG(root);
    };
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: "500px" }); io.observe(root); } else start();
  }

  /* ---------- 4. Pasaporte de salas con pregunta de verificación ---------- */
  const PASS_Q = [
    [{ q: ["La sala 1 muestra los primeros años del poeta. ¿Hasta qué edad llega su relato?", "Room 1 shows the poet's early years. Up to what age does its story go?"], o: ["8", "10", "13", "18"], a: 2 },
     { q: ["¿En qué ciudad nació Amado Nervo, según la sala 1?", "In which city was Amado Nervo born, according to room 1?"], o: [["Tepic", "Tepic"], ["Mazatlán", "Mazatlán"], ["Zamora", "Zamora"], ["Madrid", "Madrid"]], a: 0 }],
    [{ q: ["¿Para qué periódico de Mazatlán colaboró en la sala 2?", "For which Mazatlán newspaper did he write, as told in room 2?"], o: [["El Imparcial", "El Imparcial"], ["El Correo de la Tarde", "El Correo de la Tarde"], ["El Universal", "El Universal"], ["La Voz de Nayarit", "La Voz de Nayarit"]], a: 1 },
     { q: ["¿A qué estado se muda su familia tras la muerte de su padre?", "To which state does his family move after his father's death?"], o: [["Michoacán", "Michoacán"], ["Jalisco", "Jalisco"], ["Sinaloa", "Sinaloa"], ["Puebla", "Puebla"]], a: 0 }],
    [{ q: ["¿Qué afición científica destaca la sala 3?", "Which scientific interest does room 3 highlight?"], o: [["Astronomía", "Astronomy"], ["Botánica", "Botany"], ["Geología", "Geology"], ["Medicina", "Medicine"]], a: 0 },
     { q: ["¿A qué escritor conoce en su primera estancia en Europa?", "Which writer does he meet during his first stay in Europe?"], o: [["Rubén Darío", "Rubén Darío"], ["Octavio Paz", "Octavio Paz"], ["Jorge Luis Borges", "Jorge Luis Borges"], ["Pablo Neruda", "Pablo Neruda"]], a: 0 }],
    [{ q: ["¿Qué obra escribe tras perder a su madre y a su pareja?", "Which work does he write after losing his mother and his partner?"], o: [["La amada inmóvil", "La amada inmóvil"], ["El bachiller", "El bachiller"], ["Perlas negras", "Perlas negras"], ["Místicas", "Místicas"]], a: 0 },
     { q: ["¿Qué cargo ocupa en Argentina y Uruguay?", "What post does he hold in Argentina and Uruguay?"], o: [["Ministro Plenipotenciario", "Minister Plenipotentiary"], ["Cónsul honorario", "Honorary consul"], ["Agregado cultural", "Cultural attaché"], ["Embajador en Francia", "Ambassador to France"]], a: 0 }]
  ];
  Object.assign(X.es, { pAsk: "Antes de sellar, una pregunta de la sala", pHonor: "Es un reto de honor: no podemos comprobar tu ubicación. Si aún no la visitas, puedes cancelar.", pOk: "¡Correcto! Sala sellada.", pBad: "No es esa. Revisa el panel de la sala y vuelve a intentarlo.", pCancel: "Cancelar", pOn: "Sellada el", pGaban: "Ganaste el gabán de viajero para tu avatar." });
  Object.assign(X.en, { pAsk: "Before stamping, one question about the room", pHonor: "It's an honor challenge: we can't check your location. If you haven't visited yet, you can cancel.", pOk: "Correct! Room stamped.", pBad: "Not that one. Check the room's panel and try again.", pCancel: "Cancel", pOn: "Stamped on", pGaban: "You won the traveler's overcoat for your avatar." });
  function initPassport() {
    const root = $("#passportApp"); if (!root || !window.AMN) return;
    const AMN = window.AMN; let asking = null, msg = null, justStamped = 0;
    const names = [["Infancia", "Childhood"], ["Jacona, Zamora y Mazatlán", "Jacona, Zamora and Mazatlán"], ["Astronomía y Europa", "Astronomy and Europe"], ["Diplomacia", "Diplomacy"]];
    const years = ["1870", "1883", "1892", "1905"]; const picked = {};
    const draw = () => {
      const l = lg() === "en" ? 1 : 0; root.replaceChildren(); const got = AMN.stamps();
      const head = el("p", "pp-count"); head.innerHTML = `<b>${got.length}</b> / 4 ${x("pProgress")}`;
      const bar = el("div", "pp-bar"); const fill = el("i"); fill.style.width = got.length * 25 + "%"; bar.append(fill);
      const grid = el("ul", "pp-grid");
      names.forEach((n, k) => {
        const room = k + 1, has = got.includes(room); const li = el("li", has ? "got" : "");
        const st = el("span", "stamp"); st.setAttribute("aria-hidden", "true"); st.innerHTML = `<b>${room}</b><i>${years[k]}</i><em>AN</em>`;
        if (justStamped === room) st.classList.add("fresh");
        li.append(st, el("h3", "", `${x("pRoom")} ${room}`), el("p", "", n[l]));
        if (has) { li.append(el("p", "pp-date", `${x("pOn")} ${AMN.stampDate(room)}`)); const b = el("button", "btn ghost", x("pStamped")); b.type = "button"; b.disabled = true; li.append(b); }
        else if (asking === room) {
          const Q = (picked[room] = picked[room] || PASS_Q[k][Math.floor(Math.random() * 2)]); const box = el("div", "pp-ask"); box.setAttribute("role", "group");
          const qt = el("p", "pp-q", Q.q[l]); box.setAttribute("aria-label", x("pAsk")); box.append(el("small", "", x("pAsk")), qt);
          const ul = el("ul", "pp-opts"); Q.o.forEach((o, idx) => { const oli = el("li"); const ob = el("button", "q-opt", Array.isArray(o) ? o[l] : o); ob.type = "button";
            ob.addEventListener("click", () => {
              if (idx === Q.a) { delete picked[room]; asking = null; msg = null; justStamped = room; const before = AMN.stamps().length; AMN.setStamp(room, true); draw(); if (before === 3 && !reduce) confetti(root); }
              else { msg = x("pBad"); draw(); }
            }); oli.append(ob); ul.append(oli); }); box.append(ul);
          if (msg) { const m = el("p", "pp-bad", msg); m.setAttribute("role", "alert"); box.append(m); }
          box.append(el("p", "pp-honor", x("pHonor")));
          const c = el("button", "link-arrow", x("pCancel")); c.type = "button"; c.addEventListener("click", () => { asking = null; msg = null; draw(); }); box.append(c); li.append(box);
        } else { const b = el("button", "btn ghost", x("pStamp")); b.type = "button"; b.addEventListener("click", () => { asking = room; msg = null; draw(); const f = $(".pp-ask .q-opt", root); if (f) f.focus(); }); li.append(b); }
        grid.append(li);
      });
      root.append(head, bar, grid);
      if (got.length === 4) { const d = el("p", "pp-done", x("pDone")); d.setAttribute("role", "status"); root.append(d, el("p", "muted", x("pGaban"))); }
      if (got.length) { const r = el("button", "link-arrow pp-reset", x("pReset")); r.type = "button"; r.addEventListener("click", () => { got.forEach((n) => AMN.setStamp(n, false)); justStamped = 0; draw(); }); root.append(r); }
      justStamped = 0;
    };
    draw(); new MutationObserver(() => { picked[0] = 0; draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  function confetti(host) {
    const box = el("div", "confetti"); box.setAttribute("aria-hidden", "true");
    const cols = ["#d6c5a3", "#44382f", "#8b847b", "#171717"];
    for (let n = 0; n < 36; n++) { const s = el("s"); s.style.cssText = `left:${Math.random() * 100}%;background:${cols[n % 4]};animation-delay:${Math.random() * .4}s;--dx:${(Math.random() - .5) * 120}px;--r:${Math.random() * 720}deg`; box.append(s); }
    host.append(box); setTimeout(() => box.remove(), 2600);
  }

  /* ---------- 5. Contadores e inclinación ---------- */
  function initCounters() {
    const nums = $$(".stats b"); if (!nums.length || reduce || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const n = e.target, end = parseInt(n.textContent, 10); if (!end) return; const t0 = performance.now(), from = end > 100 ? end - 120 : 0;
      const tick = (now) => { const f = Math.min(1, (now - t0) / 1400), v = Math.round(from + (end - from) * (1 - Math.pow(1 - f, 3))); n.textContent = v; if (f < 1) requestAnimationFrame(tick); };
      n.textContent = from; requestAnimationFrame(tick);
    }), { threshold: .6 });
    nums.forEach((n) => io.observe(n));
  }
  function initTilt() {
    const f = $(".hero-fig"); if (!f || reduce || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    const hero = $(".hero");
    hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5; f.style.transform = `perspective(900px) rotateY(${dx * 6}deg) rotateX(${-dy * 5}deg) translateZ(0)`; });
    hero.addEventListener("pointerleave", () => { f.style.transform = ""; });
  }

  const boot = () => { initSearch(); initQuiz(); initTrip(); initPassport(); initCounters(); initTilt(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
