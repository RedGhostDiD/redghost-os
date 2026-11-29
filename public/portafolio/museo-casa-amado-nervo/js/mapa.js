/* Museo Casa Amado Nervo · mapa real animado de la vida de Amado Nervo (ES / EN)
   Usa MapLibre GL (se carga bajo demanda) con mosaicos vectoriales de OpenFreeMap (datos © OpenStreetMap),
   re-coloreados con la paleta del sitio. La cámara "viaja" de una parada a otra mientras una pantalla de
   carga muestra un dato documentado de esa época. Si no hay conexión, extras.js usa el mapa esquemático. */
(() => {
  "use strict";
  const LIB_JS = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js";
  const LIB_CSS = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css";
  const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const lg = () => (document.documentElement.lang === "en" ? "en" : "es");
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* Paradas (coordenadas aproximadas de cada ciudad) en el mismo orden que JOURNEY. */
  const STOPS = [
    { lon: -104.8946, lat: 21.5058, zoom: 9.6, bearing: 10, es: "Tepic", en: "Tepic" },
    { lon: -102.2900, lat: 19.9700, zoom: 9.8, bearing: -14, es: "Jacona y Zamora", en: "Jacona and Zamora" },
    { lon: -106.4111, lat: 23.2494, zoom: 9.6, bearing: 18, es: "Mazatlán", en: "Mazatlán" },
    { lon: -99.1332, lat: 19.4326, zoom: 9.8, bearing: -8, es: "Ciudad de México", en: "Mexico City" },
    { lon: -3.7038, lat: 40.4168, zoom: 9.2, bearing: 12, es: "Madrid, España", en: "Madrid, Spain" },
    { lon: -56.1645, lat: -34.9011, zoom: 9.6, bearing: -16, es: "Montevideo", en: "Montevideo" }
  ];
  /* Datos de época: tomados de las fuentes de la guía (línea del tiempo, salas y datos curiosos). */
  const FACTS = [
    [{ es: "27 de agosto de 1870: nace Amado Nervo en Tepic. El INEHRM explica que su padre acortó el apellido Ruiz de Nervo y quedó el nombre literario Amado Nervo.", en: "August 27, 1870: Amado Nervo is born in Tepic. INEHRM explains that his father shortened the surname Ruiz de Nervo, resulting in the literary name Amado Nervo." }],
    [{ es: "1883: tras la muerte de su padre, la familia se traslada a Michoacán para que los hijos continúen su educación.", en: "1883: after his father's death, the family moves to Michoacán so the children can continue their education." }],
    [{ es: "1892: empieza a colaborar en El Correo de la Tarde, de Mazatlán. La UNAM registra que en esos textos usó seudónimos como Román y El Duque Juan.", en: "1892: he begins writing for El Correo de la Tarde in Mazatlán. UNAM records that in those texts he used pen names such as Román and El Duque Juan." }],
    [{ es: "En la Ciudad de México convive con escritores y artistas de su época y colabora en periódicos y revistas literarias. En 1895 publica la novela corta El bachiller.", en: "In Mexico City he mixes with the writers and artists of his time and contributes to literary newspapers and magazines. In 1895 he publishes the short novel El bachiller." },
     { es: "1898: publica los libros de poemas Perlas negras y Místicas. La tercera sala del museo también menciona su afición por la astronomía.", en: "1898: he publishes the poetry collections Perlas negras and Místicas. The museum's third room also mentions his love of astronomy." }],
    [{ es: "En su primera estancia en Europa conoce a Rubén Darío y a Ana Cecilia Daillez. En 1905 inicia su carrera diplomática como representante de México.", en: "During his first stay in Europe he meets Rubén Darío and Ana Cecilia Daillez. In 1905 he begins his diplomatic career as a representative of Mexico." },
     { es: "En España vive la pérdida de su madre y de su pareja, y escribe La amada inmóvil.", en: "In Spain he suffers the loss of his mother and his partner, and writes La amada inmóvil." }],
    [{ es: "Como Ministro Plenipotenciario en Argentina y Uruguay, muere en Montevideo el 24 de mayo de 1919.", en: "As Minister Plenipotentiary to Argentina and Uruguay, he dies in Montevideo on May 24, 1919." },
     { es: "Cien años después de su nacimiento, el 27 de agosto de 1970, se funda el museo en la casa donde nació.", en: "A hundred years after his birth, on August 27, 1970, the museum is founded in the house where he was born." }]
  ];
  const T = {
    es: { map: "Mapa real animado de los lugares de la vida de Amado Nervo", playAll: "Viajar por toda su vida", stop: "Detener el viaje", again: "Viajar de nuevo", travelling: "Viajando", to: "hacia", fact: "Dato de la época", next: "Siguiente parada", prev: "Parada anterior", room: "Se cuenta en la sala", note: "Mapa real con datos de OpenStreetMap; las ubicaciones de las paradas son aproximadas. Toca un punto del mapa o de la lista para viajar hasta allí.", arrived: "Has llegado", steps: "Paradas del viaje", hint: "Arrastra para explorar" },
    en: { map: "Animated real map of the places in Amado Nervo's life", playAll: "Travel through his whole life", stop: "Stop the journey", again: "Travel again", travelling: "Traveling", to: "to", fact: "Fact from the era", next: "Next stop", prev: "Previous stop", room: "Told in room", note: "Real map with OpenStreetMap data; stop locations are approximate. Tap a point on the map or in the list to travel there.", arrived: "You have arrived", steps: "Journey stops", hint: "Drag to explore" }
  };
  const t = (k) => T[lg()][k];

  /* ---------- Geometría ---------- */
  const rad = Math.PI / 180;
  function gcPoints(a, b, n) {
    const A = [Math.cos(a[1] * rad) * Math.cos(a[0] * rad), Math.cos(a[1] * rad) * Math.sin(a[0] * rad), Math.sin(a[1] * rad)];
    const B = [Math.cos(b[1] * rad) * Math.cos(b[0] * rad), Math.cos(b[1] * rad) * Math.sin(b[0] * rad), Math.sin(b[1] * rad)];
    const dot = Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])), w = Math.acos(dot);
    if (w < 1e-6) return [a, b];
    const out = [];
    for (let i = 0; i <= n; i++) {
      const f = i / n, s1 = Math.sin((1 - f) * w) / Math.sin(w), s2 = Math.sin(f * w) / Math.sin(w);
      const x = s1 * A[0] + s2 * B[0], y = s1 * A[1] + s2 * B[1], z = s1 * A[2] + s2 * B[2];
      out.push([Math.atan2(y, x) / rad, Math.atan2(z, Math.hypot(x, y)) / rad]);
    }
    return out;
  }
  const km = (a, b) => { const dLa = (b[1] - a[1]) * rad, dLo = (b[0] - a[0]) * rad; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLo / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
  const ease = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const lerp = (a, b, f) => a + (b - a) * f;
  const line = (coords) => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: coords } });

  /* ---------- Carga de la biblioteca y del estilo ---------- */
  let libPromise;
  function loadLib() {
    if (window.maplibregl) return Promise.resolve();
    if (libPromise) return libPromise;
    libPromise = new Promise((res, rej) => {
      const css = el("link"); css.rel = "stylesheet"; css.href = LIB_CSS; document.head.append(css);
      const s = el("script"); s.src = LIB_JS; s.async = true; s.onload = () => (window.maplibregl ? res() : rej(new Error("maplibre"))); s.onerror = () => rej(new Error("maplibre-load"));
      document.head.append(s); setTimeout(() => rej(new Error("maplibre-timeout")), 12000);
    });
    return libPromise;
  }
  /** Re-colorea el estilo de OpenFreeMap con la paleta del sitio (carbón, marfil, beige, café). */
  function theme(style) {
    const LAND = "#262220", LAND2 = "#2c2823", WATER = "#12100f", LINE = "#3a342c", BOUND = "#6a6154", TEXT = "#d6c5a3";
    const HIDE = /(poi|aeroway|airport|building|ferry|rail|transit|oneway|shield|housenumber|aerialway)/i;
    style.layers = style.layers.filter((l) => l.type !== "fill-extrusion").map((l) => {
      const L = JSON.parse(JSON.stringify(l)); L.paint = L.paint || {}; L.layout = L.layout || {};
      const key = (L.id + " " + (L["source-layer"] || "")).toLowerCase();
      if (HIDE.test(key)) { L.layout.visibility = "none"; return L; }
      if (L.type === "background") L.paint["background-color"] = WATER;
      else if (L.type === "fill") { delete L.paint["fill-pattern"]; L.paint["fill-color"] = /water/.test(key) ? WATER : /(park|wood|grass|landcover|landuse|forest)/.test(key) ? LAND2 : LAND; L.paint["fill-opacity"] = 1; L.paint["fill-outline-color"] = /water/.test(key) ? WATER : LINE; }
      else if (L.type === "line") { L.paint["line-color"] = /(boundary|admin)/.test(key) ? BOUND : /water/.test(key) ? "#1c1916" : LINE; if (/(road|street|path|motorway|highway|transportation)/.test(key)) L.paint["line-opacity"] = 0.7; }
      else if (L.type === "symbol") { L.paint["text-color"] = TEXT; L.paint["text-halo-color"] = "#171717"; L.paint["text-halo-width"] = 1.4; L.paint["icon-opacity"] = 0; }
      return L;
    });
    return style;
  }
  async function getStyle() {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 9000);
    try { const r = await fetch(STYLE_URL, { signal: ctl.signal }); if (!r.ok) throw new Error("style"); return theme(await r.json()); } finally { clearTimeout(to); }
  }

  /* ---------- Inicio ---------- */
  /** Devuelve una Promise<boolean>: true si el mapa real quedó funcionando, false si hay que usar el esquemático. */
  async function init(root, J) {
    let map, run = 0, cur = 0, pos = [STOPS[0].lon, STOPS[0].lat], traveling = false, playing = false;
    try { await loadLib(); } catch { return false; }
    let style; try { style = await getStyle(); } catch { return false; }

    const wrap = el("div", "trip-wrap"); const mapDiv = el("div", "trip-map"); mapDiv.setAttribute("role", "region"); mapDiv.setAttribute("aria-label", t("map"));
    const ov = el("div", "trip-ov"); ov.setAttribute("aria-live", "polite"); ov.hidden = true;
    ov.innerHTML = '<p class="to-k"></p><p class="to-y"></p><p class="to-t"></p><p class="to-f"></p><div class="to-bar"><i></i></div>';
    wrap.append(mapDiv, ov);
    const steps = el("ol", "trip-steps"); steps.setAttribute("aria-label", t("steps"));
    const card = el("div", "trip-card"); card.setAttribute("aria-live", "polite");
    const ctl = el("div", "trip-ctl"); const prev = el("button", "btn ghost on-dark", ""); const play = el("button", "btn", ""); const next = el("button", "btn ghost on-dark", "");
    [prev, play, next].forEach((b) => { b.type = "button"; }); ctl.append(prev, play, next);
    const note = el("p", "note trip-note");
    root.replaceChildren(wrap, steps, card, ctl, note); root.classList.add("is-real");

    const ok = await new Promise((resolve) => {
      let done = false; const fin = (v) => { if (!done) { done = true; resolve(v); } };
      try {
        map = new maplibregl.Map({ container: mapDiv, style, center: [STOPS[0].lon, STOPS[0].lat], zoom: STOPS[0].zoom, pitch: 45, bearing: STOPS[0].bearing, attributionControl: false, maxPitch: 60, dragRotate: true });
        map.scrollZoom.disable(); map.touchZoomRotate.enable();
        map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
        map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");
        map.on("load", () => fin(true)); map.on("error", () => { /* teselas sueltas: se ignoran */ });
      } catch { fin(false); }
      setTimeout(() => fin(false), 10000);
    });
    if (!ok) { try { map && map.remove(); } catch { /* */ } return false; }

    /* Capas: itinerario completo (punteado) y trayecto recorrido (brillante) */
    const full = []; for (let k = 0; k < STOPS.length - 1; k++) full.push(...gcPoints([STOPS[k].lon, STOPS[k].lat], [STOPS[k + 1].lon, STOPS[k + 1].lat], 60));
    map.addSource("ghost", { type: "geojson", data: line(full) });
    map.addLayer({ id: "ghost", type: "line", source: "ghost", layout: { "line-cap": "round" }, paint: { "line-color": "#8b847b", "line-width": 2, "line-dasharray": [1.5, 2.5], "line-opacity": 0.8 } });
    map.addSource("trail", { type: "geojson", data: line([[STOPS[0].lon, STOPS[0].lat], [STOPS[0].lon, STOPS[0].lat]]) });
    map.addLayer({ id: "trail-glow", type: "line", source: "trail", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#d6c5a3", "line-width": 10, "line-blur": 8, "line-opacity": 0.55 } });
    map.addLayer({ id: "trail", type: "line", source: "trail", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#f3ebdd", "line-width": 3 } });
    const trailSrc = map.getSource("trail");
    let trailPts = [];

    /* Marcadores */
    const marks = STOPS.map((s, k) => {
      const b = el("button", "mk"); b.type = "button"; b.innerHTML = `<span class="mk-d"></span><span class="mk-l"></span>`;
      b.addEventListener("click", () => { playing = false; travelTo(k); });
      new maplibregl.Marker({ element: b, anchor: "center" }).setLngLat([s.lon, s.lat]).addTo(map); return b;
    });
    const trav = el("div", "trav"); trav.innerHTML = '<span class="trav-r"></span><span class="trav-d">AN</span>';
    const travMarker = new maplibregl.Marker({ element: trav, anchor: "center" }).setLngLat(pos).addTo(map);
    const chips = STOPS.map((s, k) => { const li = el("li"); const b = el("button", "chip"); b.type = "button"; b.addEventListener("click", () => { playing = false; travelTo(k); }); li.append(b); steps.append(li); return b; });
    const onZoom = () => mapDiv.classList.toggle("far", map.getZoom() < 6); map.on("zoom", onZoom); onZoom();

    const info = (k) => J[k] || {};
    const label = (k) => STOPS[k][lg()];
    function paint() {
      const l = lg();
      marks.forEach((b, k) => { $(".mk-l", b).textContent = label(k); b.setAttribute("aria-label", `${label(k)}${info(k).year ? " · " + info(k).year : ""}`); b.classList.toggle("on", k === cur && !traveling); b.classList.toggle("past", k < cur); });
      chips.forEach((b, k) => { b.textContent = info(k).year ? `${info(k).year} · ${label(k)}` : label(k); b.classList.toggle("on", k === cur); b.classList.toggle("past", k < cur); b.setAttribute("aria-current", k === cur ? "step" : "false"); });
      prev.textContent = "← " + t("prev"); next.textContent = t("next") + " →"; prev.disabled = cur === 0 || traveling; next.disabled = cur === STOPS.length - 1 || traveling;
      play.textContent = playing ? t("stop") : (cur === STOPS.length - 1 ? t("again") : t("playAll")); note.textContent = t("note");
      mapDiv.setAttribute("aria-label", t("map"));
      const j = info(cur); card.replaceChildren(el("p", "tc-year", j.year || "→"), el("h3", "", j.place || label(cur)), el("p", "", j[l] || j.es || ""));
      if (j.room) { const a = el("a", "link-arrow", `${t("room")} ${j.room}`); a.href = "sala-" + j.room + ".html"; card.append(a); }
    }

    /* Viaje animado: la cámara vuela por el arco entre paradas mientras la pantalla de carga muestra un dato */
    function travelTo(k) {
      if (k === cur && !traveling) { map.easeTo({ center: [STOPS[k].lon, STOPS[k].lat], zoom: STOPS[k].zoom, duration: reduce() ? 0 : 900 }); return Promise.resolve(true); }
      const id = ++run, from = pos.slice(), to = [STOPS[k].lon, STOPS[k].lat], d = km(from, to);
      const pts = gcPoints(from, to, 90), fromLabel = label(cur), start = map.getCenter();
      const z0 = map.getZoom(), z1 = STOPS[k].zoom, zOut = Math.min(z0, z1, Math.max(1.7, Math.log2(22000 / Math.max(d, 60)) + 0.6));
      const b0 = map.getBearing(), b1 = STOPS[k].bearing, p0 = map.getPitch();
      const dur = reduce() ? 0 : Math.max(2800, Math.min(8000, 2400 + d * 0.6));
      const facts = FACTS[k]; traveling = true; const goingForward = k > cur; paint();
      if (!goingForward) trailPts = [];
      return new Promise((resolve) => {
        if (dur === 0) { pos = to; travMarker.setLngLat(to); map.jumpTo({ center: to, zoom: z1, pitch: 45, bearing: b1 }); trailSrc.setData(line(pts)); cur = k; traveling = false; paint(); resolve(true); return; }
        ov.hidden = false; ov.classList.remove("out"); ov.classList.add("in");
        $(".to-k", ov).textContent = `${t("travelling")} ${t("to")} ${label(k)}`; $(".to-y", ov).textContent = `${fromLabel} → ${label(k)}`; $(".to-t", ov).textContent = `${t("fact")}${info(k).year ? " · " + info(k).year : ""}`;
        const factEl = $(".to-f", ov), bar = $(".to-bar i", ov); factEl.textContent = facts[0][lg()]; let shown = 0;
        const t0 = performance.now();
        const tick = (now) => {
          if (id !== run) { resolve(false); return; }
          const f = Math.min(1, (now - t0) / dur), e = ease(f);
          const idx = Math.min(pts.length - 1, Math.round(e * (pts.length - 1))), p = pts[idx]; pos = p;
          const base = lerp(z0, z1, e), z = base - (base - zOut) * Math.pow(Math.sin(Math.PI * e), 0.75);
          map.jumpTo({ center: [lerp(start.lng, p[0], Math.min(1, e * 4)), lerp(start.lat, p[1], Math.min(1, e * 4))], zoom: z, pitch: lerp(p0, Math.max(0, Math.min(55, (z - 6) * 11)), Math.min(1, e * 5)), bearing: lerp(b0, b1, e) });
          travMarker.setLngLat(p); trailSrc.setData(line(trailPts.concat(pts.slice(0, idx + 1)))); bar.style.width = (f * 100).toFixed(1) + "%";
          const want = facts.length > 1 && f > 0.55 ? 1 : 0; if (want !== shown) { shown = want; factEl.classList.add("swap"); setTimeout(() => { factEl.textContent = facts[want][lg()]; factEl.classList.remove("swap"); }, 250); }
          if (f < 1) requestAnimationFrame(tick);
          else {
            trailPts = trailPts.concat(pts); pos = to; cur = k; traveling = false; map.jumpTo({ center: to, zoom: z1, pitch: Math.max(0, Math.min(55, (z1 - 6) * 11)), bearing: b1 }); map.easeTo({ pitch: 52, duration: 900 }); travMarker.setLngLat(to);
            if (facts.length > 1 && shown === 0) factEl.textContent = facts[0][lg()];
            setTimeout(() => { if (id === run) { ov.classList.add("out"); setTimeout(() => { if (id === run) { ov.hidden = true; ov.classList.remove("in"); } }, 500); } }, 900);
            paint(); resolve(true);
          }
        };
        requestAnimationFrame(tick);
      });
    }
    async function playAll() {
      if (playing) { playing = false; run++; traveling = false; ov.hidden = true; paint(); return; }
      playing = true; if (cur === STOPS.length - 1) { trailPts = []; trailSrc.setData(line([[STOPS[0].lon, STOPS[0].lat], [STOPS[0].lon, STOPS[0].lat]])); pos = [STOPS[0].lon, STOPS[0].lat]; cur = 0; travMarker.setLngLat(pos); map.jumpTo({ center: pos, zoom: STOPS[0].zoom, pitch: 45, bearing: STOPS[0].bearing }); }
      paint();
      while (playing && cur < STOPS.length - 1) { const ok2 = await travelTo(cur + 1); if (!ok2 || !playing) break; await wait(reduce() ? 300 : 2600); }
      playing = false; paint();
    }
    play.addEventListener("click", playAll);
    next.addEventListener("click", () => { playing = false; if (cur < STOPS.length - 1) travelTo(cur + 1); });
    prev.addEventListener("click", () => { playing = false; if (cur > 0) travelTo(cur - 1); });
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    paint();
    window.__amnMap = { map, travelTo, get cur() { return cur; } };
    return true;
  }
  window.AMNMap = { init, STOPS, FACTS, gcPoints, theme };
})();
