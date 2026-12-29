/* ==========================================================================
   PARROT AI — Shared Motion, Segmented Pills, Swipes, Downloads & Toasts
   ========================================================================== */

const inertBefore = new Map();
export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

export function animatePanel(el) {
  if (!el || motionIsPaused()) return;
  el.classList.remove("is-transitioning");
  void el.offsetWidth;
  el.classList.add("is-transitioning");
}

export function syncSlidingSegment(container) {
  if (!container) return;
  const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
  tabs.forEach((t) => {
    t.tabIndex = t.getAttribute("aria-selected") === "true" ? 0 : -1;
  });
  if (!container.dataset.tablistKeys && container.getAttribute("role") === "tablist") {
    container.dataset.tablistKeys = "1";
    container.addEventListener("keydown", (e) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
      const items = Array.from(container.querySelectorAll('[role="tab"]'));
      const curIdx = items.indexOf(document.activeElement);
      if (curIdx === -1 || items.length < 2) return;
      e.preventDefault();
      e.stopPropagation();
      let nextIdx = curIdx;
      if (e.key === "ArrowRight") nextIdx = (curIdx + 1) % items.length;
      else if (e.key === "ArrowLeft") nextIdx = (curIdx - 1 + items.length) % items.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = items.length - 1;
      items[nextIdx].focus();
      items[nextIdx].click();
    });
  }
  const pill = container.querySelector(".sliding-pill-bg");
  const activeBtn = container.querySelector('[aria-selected="true"]');
  if (!pill || !activeBtn) return;
  pill.style.width = `${activeBtn.offsetWidth}px`;
  pill.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
}

export function syncAllSlidingSegments() {
  document.querySelectorAll("[data-sliding-seg]").forEach(syncSlidingSegment);
}

export function syncModalScrollLock() {
  const cmd = document.getElementById("cmdModal");
  const rep = document.getElementById("sampleReportModal");
  const nav = document.getElementById("primaryNav");
  const anyOpen =
    Boolean(cmd && !cmd.hidden) ||
    Boolean(rep && !rep.hidden) ||
    Boolean(nav && nav.classList.contains("is-open"));

  const activeModal = rep && !rep.hidden ? rep : cmd && !cmd.hidden ? cmd : null;
  for (const [el, previous] of inertBefore) el.inert = previous;
  inertBefore.clear();
  if (activeModal) for (const el of document.body.children) {
    if (el !== activeModal && !["SCRIPT", "STYLE"].includes(el.tagName) && el.id !== "toastViewport") {
      inertBefore.set(el, el.inert); el.inert = true;
    }
  }
  if (!activeModal && anyOpen) {
    for (const el of document.querySelectorAll("main,footer,.skip-link,header a,header button")) {
      if (nav.contains(el) || el.id === "mobileMenuBtn" || el.id === "navScrim") continue;
      inertBefore.set(el, el.inert);
      el.inert = true;
    }
  }
  if (anyOpen) {
    const sbw = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    if (sbw > 0 && document.body.style.overflow !== "hidden") {
      document.body.style.paddingRight = `${sbw}px`;
    }
    document.body.style.overflow = "hidden";
  } else {
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
  }
}

const toastViewport = document.getElementById("toastViewport");
const MAX_VISIBLE_TOASTS = 3;

export function showToast(title, subtext) {
  if (!toastViewport) return;
  while (toastViewport.children.length >= MAX_VISIBLE_TOASTS) {
    toastViewport.removeChild(toastViewport.firstElementChild);
  }
  const item = document.createElement("div");
  item.className = "toast-item";

  const dot = document.createElement("span");
  dot.className = "toast-dot";
  dot.setAttribute("aria-hidden", "true");

  const bodyWrap = document.createElement("div");
  const strong = document.createElement("strong");
  strong.style.cssText = "display:block; font-size:0.82rem; color:var(--ink-on-dark);";
  strong.textContent = String(title || "");
  bodyWrap.appendChild(strong);

  if (subtext) {
    const sub = document.createElement("span");
    sub.style.cssText = "color:var(--ink-on-dark-muted); font-size:0.75rem;";
    sub.textContent = String(subtext);
    bodyWrap.appendChild(sub);
  }

  item.appendChild(dot);
  item.appendChild(bodyWrap);
  toastViewport.appendChild(item);

  setTimeout(() => {
    item.classList.add("is-leaving");
    setTimeout(() => {
      if (item.parentNode) item.parentNode.removeChild(item);
    }, 240);
  }, 2900);
}

export function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

export function bindDeckSwipeAndKeys(containerEl, onStep) {
  if (!containerEl) return;
  let startX = null;
  let startY = null;

  containerEl.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target && e.target.closest && e.target.closest("button, a, select, input")) return;
      startX = e.clientX;
      startY = e.clientY;
    },
    { passive: true }
  );

  containerEl.addEventListener(
    "pointerup",
    (e) => {
      if (startX === null || startY === null) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      startX = null;
      startY = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        onStep(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  containerEl.addEventListener("pointercancel", () => {
    startX = null;
    startY = null;
  });
}

export function initGlobalScrollAndSpotlight({ onScroll, onResize } = {}) {
  const animatedGroups = document.querySelectorAll(".problem-grid, .designer-deck-stack");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle("motion-offscreen", !entry.isIntersecting)), { rootMargin: "100px" });
    animatedGroups.forEach(el => observer.observe(el));
  }
  const syncVisibility = () => document.documentElement.classList.toggle("page-hidden", document.hidden);
  document.addEventListener("visibilitychange", syncVisibility);
  syncVisibility();
  let rafSpot = false;
  document.addEventListener(
    "pointermove",
    (e) => {
      if (motionIsPaused() || rafSpot) return;
      rafSpot = true;
      window.requestAnimationFrame(() => {
        const card = e.target && e.target.closest ? e.target.closest(".elevated-card") : null;
        if (card) {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
          card.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
        }
        rafSpot = false;
      });
    },
    { passive: true }
  );

  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  if ("IntersectionObserver" in window && !motionIsPaused()) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Pause hero's infinite SVG turn-taking keyframes when scrolled completely off-screen
  const heroStageDuet = document.querySelector(".hero__stage-duet");
  if (heroStageDuet && "IntersectionObserver" in window) {
    const heroPauseIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          heroStageDuet.classList.toggle("is-offscreen", !entry.isIntersecting);
        });
      },
      { threshold: 0 }
    );
    heroPauseIo.observe(heroStageDuet);
  }

  const progressBar = document.getElementById("scrollProgressBar");
  const siteHeader = document.getElementById("siteHeader");
  const appBezel = document.getElementById("workspace");
  let cachedMaxScroll = 1;
  let cachedWideViewport = window.innerWidth > 840;

  function recomputeScrollBounds() {
    cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    cachedWideViewport = window.innerWidth > 840;
  }

  function applyScrollFrame() {
    const y = window.scrollY || 0;
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", y > 14);
    }
    const ratio = Math.max(0, Math.min(1, y / cachedMaxScroll));
    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (appBezel && !motionIsPaused() && cachedWideViewport && y <= 380) {
      const heroProgress = Math.max(0, Math.min(1, y / 340));
      const tilt = ((1 - heroProgress) * 2.2).toFixed(2);
      const lift = ((1 - heroProgress) * 6).toFixed(1);
      appBezel.style.setProperty("--hero-tilt", `${tilt}deg`);
      appBezel.style.setProperty("--hero-lift", `${lift}px`);
    }
    if (onScroll) onScroll(y);
  }

  let scrollRaf = false;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollRaf) return;
      scrollRaf = true;
      window.requestAnimationFrame(() => {
        applyScrollFrame();
        scrollRaf = false;
      });
    },
    { passive: true }
  );

  recomputeScrollBounds();
  applyScrollFrame();

  document.querySelectorAll("details.faq-item").forEach((det) => {
    det.addEventListener("toggle", () => {
      recomputeScrollBounds();
      if (onResize) onResize();
    });
  });

  if ("ResizeObserver" in window && document.body) {
    let roRaf = false;
    const bodyRo = new ResizeObserver(() => {
      if (roRaf) return;
      roRaf = true;
      window.requestAnimationFrame(() => {
        recomputeScrollBounds();
        if (onResize) onResize();
        applyScrollFrame();
        roRaf = false;
      });
    });
    bodyRo.observe(document.body);
  }

  let resizeRaf = false;
  window.addEventListener("resize", () => {
    if (resizeRaf) return;
    resizeRaf = true;
    window.requestAnimationFrame(() => {
      recomputeScrollBounds();
      syncAllSlidingSegments();
      if (onResize) onResize();
      applyScrollFrame();
      resizeRaf = false;
    });
  });
}

export function motionIsPaused() { return reducedMotion.matches || document.documentElement.classList.contains("motion-paused"); }
export function initMotionControls() {
  const button = document.getElementById("motionToggle"); if (!button) return;
  const sync = () => { button.setAttribute("aria-pressed", String(motionIsPaused())); button.textContent = reducedMotion.matches ? "Motion reduced by device" : motionIsPaused() ? "Resume motion" : "Pause motion"; button.disabled = reducedMotion.matches;
    button.title = button.textContent;
    button.setAttribute("aria-label",button.textContent); };
  button.addEventListener("click", () => { document.documentElement.classList.toggle("motion-paused"); sync(); document.dispatchEvent(new Event("parrot:motionchange")); });
  reducedMotion.addEventListener("change", () => { sync(); document.dispatchEvent(new Event("parrot:motionchange")); });
  sync();
}

// A fast navigation can finish before the cards above the destination have loaded.
// Keep the requested section in view only until the user takes control again.
let pendingJump;
function cancelJump() {
  pendingJump?.listeners.abort();
  pendingJump = null;
}
function documentTop(el) {
  return el.getBoundingClientRect().top + window.scrollY;
}
const loadingWidget = "[data-widget]:not(.widget-ready):not(.widget-unavailable)";
export function settleSectionJump() {
  if (!pendingJump) return;
  const { anchor, top } = pendingJump;
  const next = documentTop(anchor);
  if (Math.abs(next - top) > 1 && anchor.contains(document.activeElement)) {
    anchor.scrollIntoView({ behavior: "instant", block: "start" });
    pendingJump.top = next;
  }
  if (!document.querySelector(loadingWidget)) cancelJump();
}
export function goToSection(id) {
  cancelJump();
  const section = document.getElementById(id);
  if (!section) return;
  const anchor = id === "pilot" ? section.querySelector(".form-shell") : section;
  const target = id === "workspace" ? section.querySelector('[data-studio-tab][aria-selected="true"]') :
    id === "pilot" && !document.querySelector("#pilotFields").disabled ? document.getElementById("schoolName") :
    anchor.querySelector("h1,h2,h3") || anchor;
  if (target && !target.matches("input,button,a")) target.tabIndex = -1;
  target?.focus({preventScroll:true});
  if (document.querySelector(loadingWidget)) {
    const listeners = new AbortController();
    pendingJump = { anchor, top: documentTop(anchor), listeners };
    for (const event of ["wheel","touchstart","pointerdown","keydown","popstate"]) {
      window.addEventListener(event, cancelJump, { signal:listeners.signal, capture:true, passive:true });
    }
  }
  anchor.scrollIntoView({behavior:motionIsPaused() ? "instant" : "smooth",block:"start"});
}
