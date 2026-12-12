/* Beanpoles — la sfera del Miscuglio nell'hero (e nel caricamento: è sempre la stessa).
   Stesso disegno del pentolone dell'app (massa e bagliore): massa con contorno
   ondulato (forma di beanpole.js), gradiente radiale chiaro in alto a sinistra e scuro in basso, una corrente
   di colore per ogni agente che gira dentro, bollicine che salgono, riflesso, bagliore attorno. Il respiro e
   la tensione sono quelli dell'app con cinque ingredienti scelti. Nessun motore 3D: un canvas 2D.
   La sfera è appena traslucida: i fili nascono dal suo cuore (opacità 0) e la attraversano, condensandosi
   man mano. Nessuna interazione col mouse.
   Espone window.BeanMiscuglio = { centro(), entra(), colori } per i fili (pagina.js). */

(() => {
  const tela = document.getElementById("miscuglio");
  if (!tela) return;
  const ctx = tela.getContext("2d");
  const hero = tela.parentElement;
  const RIDOTTO = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // i cinque agenti: gli stessi colori delle tessere della frase
  const COLORI = ["#fb923c", "#22d3ee", "#a78bfa", "#a3e635", "#f472b6"];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rgba = (c, a) => "rgba(" + c.map(Math.round).join(",") + "," + a + ")";
  const cols = COLORI.map(rgb);
  // la media aritmetica di cinque colori vivi esce grigia su fondo chiaro: la massa prende il viola del vault
  // (VIOLA di pentolone.js, schiarito) e i colori degli agenti vivono nelle correnti
  const meta = rgb("#a78bfa");
  const RITMO = 1.4 + 5 * 0.3, TENSIONE = 0.025 + 5 * 0.009;   // pentolone.js con 5 ingredienti

  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, P = 100, t = 0, prima = 0, visibile = true;
  let cuore = 1, cuoreV = 0;   // visibile da subito: l'entrata dà solo un piccolo rimbalzo

  const bordo = (a, r) => r * (1 + TENSIONE * (Math.sin(a * 3 + t * 1.7) * 0.5 + Math.sin(a * 5 - t * 2.3) * 0.3 + Math.sin(a * 7 + t * 3.1) * 0.2));

  function forma(x, y, r) {   // beanpole.js: tre armoniche che scorrono sul bordo
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2, R = bordo(a, r);
      ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * R, y + Math.sin(a) * R);
    }
    ctx.closePath();
  }

  function misura() {
    W = hero.clientWidth; H = hero.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
    const telefono = W <= 820;
    cx = W / 2; cy = H * (telefono ? 0.27 : 0.3);
    P = Math.max(58, Math.min(W, H) * (telefono ? 0.17 : 0.18));
  }

  function disegna() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const r = P * cuore * (1 + Math.sin(t * RITMO) * 0.035);
    // bagliore: alone del colore medio, come nell'app
    const bg = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 3.2);
    bg.addColorStop(0, rgba(meta, 0.34)); bg.addColorStop(0.5, rgba(rgb("#f472b6"), 0.08)); bg.addColorStop(1, rgba(meta, 0));
    ctx.fillStyle = bg; ctx.fillRect(cx - r * 3.2, cy - r * 3.2, r * 6.4, r * 6.4);
    // la massa, appena traslucida: i fili dietro si intravedono dal cuore
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r * 1.1);
    g.addColorStop(0, rgba(meta.map((x) => Math.min(255, x + 70)), 1));
    g.addColorStop(0.55, rgba(meta, 1));
    g.addColorStop(1, rgba(meta.map((x) => x * 0.62), 1));
    ctx.save();
    ctx.globalAlpha = 0.9;
    forma(cx, cy, r);
    ctx.fillStyle = g; ctx.fill();
    ctx.clip();
    // correnti: ogni agente gira dentro col suo colore
    cols.forEach((c, i) => {
      const a = t * (0.6 + i * 0.13) + (i / cols.length) * 6.28, d = r * 0.42;
      const bx = cx + Math.cos(a) * d, by = cy + Math.sin(a * 1.3) * d * 0.8;
      const gg = ctx.createRadialGradient(bx, by, 0, bx, by, r * 0.55);
      gg.addColorStop(0, rgba(c, 0.9)); gg.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(bx, by, r * 0.55, 0, 6.28); ctx.fill();
    });
    // bollicine che salgono
    for (let i = 0; i < 7; i++) {
      const u = (t * 0.35 + i / 7) % 1, bx = cx + Math.sin(i * 7.3 + t) * r * 0.5, by = cy + r * 0.7 - u * r * 1.4;
      ctx.fillStyle = "rgba(255,255,255," + (0.5 * Math.sin(u * Math.PI)) + ")";
      ctx.beginPath(); ctx.arc(bx, by, (2 + (i % 3)) * r / 110, 0, 6.28); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = "rgba(255,255,255,0.28)";   // riflesso
    ctx.beginPath(); ctx.ellipse(cx - r * 0.35, cy - r * 0.42, r * 0.28, r * 0.13, -0.5, 0, 6.28); ctx.fill();
  }

  function giro(ora) {
    requestAnimationFrame(giro);
    const dt = Math.min(0.05, (ora - (prima || ora)) / 1000);
    prima = ora;
    if (!visibile) return;
    t += dt;
    // molla del cuore (pentolone.js): un rimbalzo quando la pagina entra
    cuoreV += (200 * (1 - cuore) - 12 * cuoreV) * dt;
    cuore += cuoreV * dt;
    disegna();
  }

  misura();
  new ResizeObserver(() => { misura(); if (RIDOTTO) disegna(); }).observe(hero);
  if (RIDOTTO) t = 1.3;
  disegna();   // primo fotogramma subito, senza aspettare requestAnimationFrame
  if (!RIDOTTO) {
    new IntersectionObserver(([e]) => { visibile = e.isIntersecting; }).observe(hero);
    requestAnimationFrame(giro);
  }

  window.BeanMiscuglio = {
    colori: COLORI,
    // centro e raggio in coordinate della pagina
    centro: () => { const b = hero.getBoundingClientRect(); return { x: b.left + scrollX + cx, y: b.top + scrollY + cy, r: P }; },
    entra: () => { cuoreV += 2.2; }
  };
})();
