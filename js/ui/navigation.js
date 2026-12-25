/* ==========================================================================
   PARROT AI — Sticky Capsule Navigation, Scroll-Spy, Mobile Drawer & Ctrl+K
   ========================================================================== */

export function initNavigation({ selectStudioTab, focusSandboxInput }) {
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileMenuLabel = document.getElementById("mobileMenuLabel");
const primaryNav = document.getElementById("primaryNav");
const navScrim = document.getElementById("navScrim");
const navDockTrack = document.getElementById("navDockTrack");
const navHoverPill = document.getElementById("navHoverPill");
const navActivePill = document.getElementById("navActivePill");
const navLinks = Array.from(document.querySelectorAll(".site-nav__link"));

function setDrawerOpen(open) {
  if (!primaryNav || !mobileMenuBtn) return;
  primaryNav.classList.toggle("is-open", open);
  mobileMenuBtn.setAttribute("aria-expanded", String(open));
  if (mobileMenuLabel) mobileMenuLabel.textContent = open ? "Close" : "Menu";
  if (navScrim) navScrim.hidden = !open;
}

if (mobileMenuBtn && primaryNav) {
  mobileMenuBtn.addEventListener("click", () => {
    setDrawerOpen(!primaryNav.classList.contains("is-open"));
  });
  primaryNav.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => setDrawerOpen(false))
  );
}

if (navScrim) {
  navScrim.addEventListener("click", () => setDrawerOpen(false));
}

const drawerSandboxBtn = document.getElementById("drawerSandboxBtn");
if (drawerSandboxBtn) {
  drawerSandboxBtn.addEventListener("click", () => {
    setDrawerOpen(false);
    selectStudioTab("custom", true);
    document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => {
      focusSandboxInput();
    }, 320);
  });
}

const drawerPilotLink = document.getElementById("drawerPilotLink");
if (drawerPilotLink) {
  drawerPilotLink.addEventListener("click", () => setDrawerOpen(false));
}

window.matchMedia("(min-width: 1061px)").addEventListener("change", (e) => {
  if (e.matches) setDrawerOpen(false);
});

// Sync Gliding Active Pill to Currently Active Link
function syncNavActivePill() {
  if (!navActivePill) return;
  const visibleLinks = navLinks.filter((l) => l.offsetParent !== null);
  if (!visibleLinks.length) return;
  const current =
    visibleLinks.find((l) => l.getAttribute("aria-current") === "location") || visibleLinks[0];
  if (!current) return;
  navActivePill.style.width = `${current.offsetWidth}px`;
  navActivePill.style.transform = `translateX(${current.offsetLeft}px)`;
}

// Magnetic Hover Ghost Pill inside Capsule Track
if (navDockTrack && navHoverPill) {
  navLinks.forEach((link) => {
    const moveHover = () => {
      navHoverPill.style.width = `${link.offsetWidth}px`;
      navHoverPill.style.transform = `translateX(${link.offsetLeft}px)`;
      navHoverPill.style.opacity = "1";
    };
    link.addEventListener("pointerenter", moveHover);
    link.addEventListener("focus", moveHover);
    link.addEventListener("click", () => {
      navLinks.forEach((l) => {
        if (l === link) l.setAttribute("aria-current", "location");
        else l.removeAttribute("aria-current");
      });
      syncNavActivePill();
    });
  });

  navDockTrack.addEventListener("pointerleave", () => {
    navHoverPill.style.opacity = "0";
  });
  navDockTrack.addEventListener("focusout", (e) => {
    if (!navDockTrack.contains(e.relatedTarget)) {
      navHoverPill.style.opacity = "0";
    }
  });
}

// Continuous Full-Document Scroll-Spy (Zero Top Blind Spot)
const spyTargets = navLinks
  .map((link) => {
    const id = link.getAttribute("data-nav-target");
    // Map 'workspace' to #top hero container so top-of-page always highlights Product cleanly
    const sec = document.getElementById(id === "workspace" ? "top" : id);
    return sec ? { link, sec } : null;
  })
  .filter(Boolean);

function updateScrollSpy() {
  const threshold = 155;
  const isDesktop = window.innerWidth > 1060;
  let activeItem = spyTargets[0];
  for (const item of spyTargets) {
    if (isDesktop && item.link.classList.contains("site-nav__link--drawer-only")) continue;
    const rect = item.sec.getBoundingClientRect();
    if (rect.top <= threshold) {
      activeItem = item;
    }
  }
  if (!activeItem) return;
  let changed = false;
  navLinks.forEach((l) => {
    const isMatch = l === activeItem.link;
    const hadAttr = l.getAttribute("aria-current") === "location";
    if (isMatch && !hadAttr) {
      l.setAttribute("aria-current", "location");
      changed = true;
    } else if (!isMatch && hadAttr) {
      l.removeAttribute("aria-current");
      changed = true;
    }
  });
  if (changed) syncNavActivePill();
}

window.addEventListener("scroll", updateScrollSpy, { passive: true });

const openCmdBtn = document.getElementById("openCmdBtn");
const closeCmdBtn = document.getElementById("closeCmdBtn");
const cmdModal = document.getElementById("cmdModal");
const cmdInput = document.getElementById("cmdInput");
const cmdResults = document.getElementById("cmdResults");
const cmdShortcutBadge = document.getElementById("cmdShortcutBadge");

if (cmdShortcutBadge && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "")) {
  cmdShortcutBadge.textContent = "⌘ K";
}

function openCmdModal() {
  if (!cmdModal || !cmdInput) return;
  cmdModal.hidden = false;
  cmdInput.value = "";
  renderCmdList("");
  cmdInput.focus();
}

function closeCmdModal({ restoreFocus = true } = {}) {
  if (!cmdModal || cmdModal.hidden) return;
  cmdModal.hidden = true;
  if (restoreFocus && openCmdBtn) {
    openCmdBtn.focus();
  }
}

const COMMANDS = [
  {
    label: "Try Live Communication Rubric Evaluator With Custom Text",
    tag: "Try Live",
    action: () => {
      selectStudioTab("custom", true);
      document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        focusSandboxInput();
      }, 300);
    },
  },
  {
    label: "Preview Walkthrough → Primary School (Year 5 Sample)",
    tag: "Primary",
    action: () => {
      selectStudioTab("primary", true);
      document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
    },
  },
  {
    label: "Preview Walkthrough → Middle School (Year 8 Sample)",
    tag: "Middle",
    action: () => {
      selectStudioTab("middle", true);
      document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
    },
  },
  {
    label: "Preview Walkthrough → Senior School (Year 12 Sample)",
    tag: "Senior",
    action: () => {
      selectStudioTab("senior", true);
      document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
    },
  },
  {
    label: "Explore Interactive Bento Capabilities Showcase",
    tag: "Capabilities",
    action: () => document.getElementById("capabilities").scrollIntoView({ behavior: "smooth" }),
  },
  {
    label: "Inspect 5-Process Continuous Learning Loop",
    tag: "How It Works",
    action: () => document.getElementById("how-it-works").scrollIntoView({ behavior: "smooth" }),
  },
  {
    label: "View 8-Competency K–12 Curriculum Cards",
    tag: "Competencies",
    action: () => document.getElementById("competencies").scrollIntoView({ behavior: "smooth" }),
  },
  {
    label: "Review Zero-Bias Scoring Boundaries & Minor Privacy",
    tag: "Safeguards",
    action: () => document.getElementById("safeguards").scrollIntoView({ behavior: "smooth" }),
  },
  {
    label: "Switch Teacher, Principal & Student School Workflows",
    tag: "For Schools",
    action: () => document.getElementById("roles").scrollIntoView({ behavior: "smooth" }),
  },
  {
    label: "Compare Parrot AI vs. ESL Apps & Ad-Hoc Rubrics",
    tag: "Compare",
    action: () => document.getElementById("comparison").scrollIntoView({ behavior: "smooth" }),
  },
  {
    label: "Read Institutional Leadership FAQ",
    tag: "FAQ",
    action: () => document.getElementById("faq").scrollIntoView({ behavior: "smooth" }),
  },
  {
    label: "Book a Demo Session",
    tag: "Demo",
    action: () => {
      document.getElementById("pilot").scrollIntoView({ behavior: "smooth" });
      document.getElementById("schoolName").focus();
    },
  },
];

let filteredCmds = COMMANDS;
let activeCmdIdx = 0;

function syncActiveCmdHighlight() {
  const btns = Array.from(cmdResults.querySelectorAll(".cmd-btn"));
  btns.forEach((btn, idx) => {
    const active = idx === activeCmdIdx;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
    if (active) btn.scrollIntoView({ block: "nearest" });
  });
}

function renderCmdList(q = "") {
  const query = q.trim().toLowerCase();
  filteredCmds = COMMANDS.filter(
    (c) => !query || c.label.toLowerCase().includes(query) || c.tag.toLowerCase().includes(query)
  );
  activeCmdIdx = 0;
  cmdResults.textContent = "";

  if (filteredCmds.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "cmd-empty";
    emptyLi.textContent = "No matching sections or actions found.";
    cmdResults.appendChild(emptyLi);
    return;
  }

  filteredCmds.forEach((item, idx) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cmd-btn${idx === 0 ? " is-active" : ""}`;
    btn.setAttribute("aria-selected", String(idx === 0));

    const labelSpan = document.createElement("span");
    labelSpan.textContent = item.label;
    const tagSpan = document.createElement("span");
    tagSpan.className = "cmd-btn__tag";
    tagSpan.textContent = item.tag;
    btn.appendChild(labelSpan);
    btn.appendChild(tagSpan);

    btn.addEventListener("pointerenter", () => {
      activeCmdIdx = idx;
      syncActiveCmdHighlight();
    });
    btn.addEventListener("click", () => {
      closeCmdModal({ restoreFocus: false });
      item.action();
    });
    li.appendChild(btn);
    cmdResults.appendChild(li);
  });
}

if (openCmdBtn) openCmdBtn.addEventListener("click", openCmdModal);
if (closeCmdBtn) closeCmdBtn.addEventListener("click", () => closeCmdModal({ restoreFocus: true }));
cmdModal.addEventListener("click", (e) => {
  if (e.target === cmdModal) closeCmdModal({ restoreFocus: true });
});
cmdInput.addEventListener("input", () => renderCmdList(cmdInput.value));
cmdInput.addEventListener("keydown", (e) => {
  if (!filteredCmds.length) return;
  if (e.key === "ArrowDown") {
    e.preventDefault();
    activeCmdIdx = (activeCmdIdx + 1) % filteredCmds.length;
    syncActiveCmdHighlight();
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    activeCmdIdx = (activeCmdIdx - 1 + filteredCmds.length) % filteredCmds.length;
    syncActiveCmdHighlight();
  } else if (e.key === "Enter") {
    e.preventDefault();
    const chosen = filteredCmds[activeCmdIdx];
    if (chosen) {
      closeCmdModal({ restoreFocus: false });
      chosen.action();
    }
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (cmdModal.hidden) openCmdModal();
    else closeCmdModal({ restoreFocus: true });
  } else if (e.key === "Tab" && !cmdModal.hidden) {
    const focusables = Array.from(
      cmdModal.querySelectorAll('input, button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    );
    if (focusables.length > 0) {
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  } else if (e.key === "Escape") {
    if (!cmdModal.hidden) {
      e.preventDefault();
      closeCmdModal({ restoreFocus: true });
    } else if (primaryNav && primaryNav.classList.contains("is-open")) {
      setDrawerOpen(false);
      if (mobileMenuBtn) mobileMenuBtn.focus();
    }
  }
});

  return { updateScrollSpy, syncNavActivePill };
}
