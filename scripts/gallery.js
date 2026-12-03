// ==========================================
// LIGHTBOX  (#9: real button, Esc to close, dialog focus handling)
// ==========================================
export function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const closeBtn = document.getElementById("lightbox-close");

  if (!lightbox || !lightboxImg || !closeBtn) return;

  let lastFocused = null;

  function open(img) {
    lastFocused = document.activeElement;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add("active");
    closeBtn.focus();
  }

  function close() {
    if (!lightbox.classList.contains("active")) return;
    lightbox.classList.remove("active");
    if (lastFocused && lastFocused !== document.body && lastFocused.focus) {
      lastFocused.focus();
    }
  }

  document.addEventListener("click", (e) => {
    if (e.target.matches(".gallery-item img")) open(e.target);
  });

  closeBtn.addEventListener("click", close);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("active")) return;
    if (e.key === "Escape") {
      close();
    } else if (e.key === "Tab") {
      // The close button is the only focusable element: keep focus on it
      e.preventDefault();
      closeBtn.focus();
    }
  });
}

// ==========================================
// GALLERY CAROUSEL
// ==========================================
let galleryTimer = null;

export function initGalleryCarousel() {

  const viewport = document.getElementById("gallery-grid");
  const track = viewport ? viewport.querySelector(".gallery-track-inner") : null;
  const prev = document.getElementById("gallery-prev");
  const next = document.getElementById("gallery-next");

  if (!viewport || !track || !prev || !next) return;

  if (galleryTimer) clearInterval(galleryTimer);

  // setCount = how many UNIQUE photos there are (track holds 3 copies
  // back-to-back). itemStep = px width of one item including its gap.
  const setCount = parseInt(track.dataset.setCount, 10);
  const totalItems = track.children.length;
  if (!setCount || !totalItems) return;

  const itemStep = track.scrollWidth / totalItems;

  const wrapperEl = viewport.closest(".gallery-wrapper") || viewport;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const STEP_INTERVAL = 3000;  // ms between automatic steps
  const TRANSITION_MS = 600;

  // Start in the middle copy: room to step forward or backward before wrapping.
  let stepIndex = setCount;
  let resumeTimer = null;
  const pauseReasons = new Set();

  function setPaused(reason, isPaused) {
    if (isPaused) pauseReasons.add(reason);
    else pauseReasons.delete(reason);
  }

  function applyTransform(withTransition) {
    track.style.transition = (withTransition && !reduceMotion)
      ? `transform ${TRANSITION_MS}ms ease`
      : "none";
    track.style.transform = `translateX(${-stepIndex * itemStep}px)`;
  }

  // After reaching either edge of the 3-copy buffer, jump back by one full
  // set (instant, no transition) to an identical-looking position.
  function recenterIfNeeded() {
    if (stepIndex <= 0) {
      stepIndex += setCount;
      applyTransform(false);
      void track.offsetWidth; // force reflow before re-enabling transitions
    } else if (stepIndex >= setCount * 2) {
      stepIndex -= setCount;
      applyTransform(false);
      void track.offsetWidth;
    }
  }

  function step(direction) {
    stepIndex += direction;
    applyTransform(true);
    if (reduceMotion) recenterIfNeeded(); // no transitionend fires when motion is off
  }

  track.addEventListener("transitionend", recenterIfNeeded);

  function tick() {
    if (pauseReasons.size === 0) step(1);
  }

  function nudge(direction) {
    step(direction);
    setPaused("manual", true);
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => setPaused("manual", false), STEP_INTERVAL * 2);
  }

  prev.onclick = () => nudge(-1);
  next.onclick = () => nudge(1);

  wrapperEl.addEventListener("mouseenter", () => setPaused("hover", true));
  wrapperEl.addEventListener("mouseleave", () => setPaused("hover", false));
  wrapperEl.addEventListener("focusin", () => setPaused("focus", true));
  wrapperEl.addEventListener("focusout", () => setPaused("focus", false));

  document.addEventListener("visibilitychange", () => {
    setPaused("hidden", document.hidden);
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      setPaused("offscreen", !entries[0].isIntersecting);
    }).observe(wrapperEl);
  }

  applyTransform(false);
  galleryTimer = setInterval(tick, STEP_INTERVAL);
}
