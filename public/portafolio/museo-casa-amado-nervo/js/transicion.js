/* Museo Casa Amado Nervo · transición entre páginas.
   Cortina de cinco tiras con el monograma «AN»: sube al cargar y baja al salir.
   Funciona también al abrir los archivos con doble clic (file://). */
(() => {
  "use strict";
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const curtain = document.querySelector(".page-curtain");
  if (!curtain || reduce) { if (curtain) curtain.remove(); return; }

  // Al volver con «Atrás» el navegador puede traer la página congelada: se quita la cortina.
  addEventListener("pageshow", (e) => { if (e.persisted) root.classList.remove("leaving"); });

  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    let u; try { u = new URL(a.href, location.href); } catch { return; }
    if (!/^(https?|file):$/.test(u.protocol)) return;
    if (u.protocol !== "file:" && u.origin !== location.origin) return;
    if (u.pathname === location.pathname && u.search === location.search) return; // ancla en la misma página
    e.preventDefault();
    root.classList.add("leaving");
    setTimeout(() => { location.href = a.href; }, 650);
  });
})();
