// ===== Accent pulse: subtle green, editorial, not RGB party =====
(function () {
  const root = document.documentElement;

  // Respect reduced motion
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduceMotion) return;

  // Pulse params (strict and subtle)
  const baseHue = 150;     // premium green
  const hueAmp = 6;        // +- 6 degrees max (subtle)
  const baseLight = 52;    // base lightness
  const lightAmp = 4;      // +- 4% (subtle)
  const speed = 0.0007;    // lower = slower pulse

  // Glow strength also pulses slightly
  const glowA0 = 0.12;     // background glow top-right
  const glowB0 = 0.08;     // background glow bottom-left
  const glowAmp = 0.03;    // tiny intensity variation

  let start = performance.now();

  function tick(now) {
    const t = (now - start) * speed;

    // Smooth wave 0..1
    const wave = (Math.sin(t * Math.PI * 2) + 1) / 2;

    // Tiny hue drift and lightness pulse
    const hue = baseHue + (wave - 0.5) * 2 * hueAmp;
    const light = baseLight + (wave - 0.5) * 2 * lightAmp;

    // Background glow strength
    const glowA = glowA0 + (wave - 0.5) * 2 * glowAmp;
    const glowB = glowB0 + (0.5 - wave) * 2 * (glowAmp * 0.7);

    root.style.setProperty("--accent-h", hue.toFixed(2));
    root.style.setProperty("--accent-l", `${light.toFixed(2)}%`);
    root.style.setProperty("--glow-a", glowA.toFixed(3));
    root.style.setProperty("--glow-b", glowB.toFixed(3));

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();


// ===== Lightbox / Modal =====
(function () {
  const lightbox = document.getElementById("lightbox");
  const backdrop = document.getElementById("lightboxBackdrop");
  const imgEl = document.getElementById("lightboxImg");
  const captionEl = document.getElementById("lightboxCaption");
  const labelEl = document.getElementById("lightboxLabel");

  const closeBtn = document.getElementById("closeBtn");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  const clickable = Array.from(document.querySelectorAll(".shot, .tile"));
  let current = 0;
  let lastFocus = null;

  const fallbackSVG =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="1400" height="900">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#11151B"/>
            <stop offset="1" stop-color="#0B0D10"/>
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#g)"/>
        <rect x="90" y="90" width="1220" height="720" rx="26"
              fill="rgba(245,247,250,0.03)" stroke="rgba(167,176,188,0.20)"/>
        <text x="120" y="160" fill="rgba(245,247,250,0.86)" font-family="Inter, Arial" font-size="26">EDITORIAL GALLERY</text>
        <text x="120" y="205" fill="rgba(167,176,188,0.95)" font-family="Inter, Arial" font-size="16">Add data-full="img/01.jpg" to each tile.</text>
      </svg>
    `);

  clickable.forEach((el, i) => {
    el.dataset.index = String(i);
    el.addEventListener("click", () => openAt(i));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openAt(i);
      }
    });
  });

  function setModalContent(index){
    current = index;
    const el = clickable[index];

    const caption = el.getAttribute("aria-label") || `Image ${index + 1}`;
    labelEl.textContent = el.classList.contains("shot") ? "Featured" : "Gallery";
    captionEl.textContent = caption + " · ESC closes · ← → navigates";

    const url = el.dataset.full || "";
    imgEl.src = url ? url : fallbackSVG;
  }

  function openAt(index){
    lastFocus = document.activeElement;
    setModalContent(index);

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeModal(){
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function prev(){
    setModalContent((current - 1 + clickable.length) % clickable.length);
  }

  function next(){
    setModalContent((current + 1) % clickable.length);
  }

  closeBtn.addEventListener("click", closeModal);
  backdrop.addEventListener("click", closeModal);
  prevBtn.addEventListener("click", prev);
  nextBtn.addEventListener("click", next);

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  });
})();
