/* ==========================================================================
   PARROT AI — Sticky Capsule Navigation, Scroll-Spy, Mobile Drawer & Ctrl+K
   ========================================================================== */

import { syncModalScrollLock } from "./motion.js?v=20261227.2";

export function initNavigation({
  selectStudioTab,
  focusSandboxInput,
  openSampleReportModal,
  closeSampleReportModal,
}) {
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
    syncModalScrollLock();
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
      selectStudioTab("speaking", true);
      document.getElementById("workspace").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" });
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

  // Sync Gliding Active Pill to Currently Active Link (fades out cleanly while in Hero stage)
  function syncNavActivePill() {
    if (!navActivePill) return;
    const visibleLinks = navLinks.filter((l) => l.offsetParent !== null);
    if (!visibleLinks.length) return;
    const current = visibleLinks.find((l) => l.getAttribute("aria-current") === "location");
    if (!current) {
      navActivePill.style.opacity = "0";
      return;
    }
    navActivePill.style.width = `${current.offsetWidth}px`;
    navActivePill.style.transform = `translateX(${current.offsetLeft}px)`;
    navActivePill.style.opacity = "1";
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

  // Zero-Reflow Cached Section Offsets for Continuous Scroll-Spy
  const spyTargets = navLinks
    .map((link) => {
      const id = link.getAttribute("data-nav-target");
      const sec = document.getElementById(id);
      return sec ? { link, sec, top: 0 } : null;
    })
    .filter(Boolean);

  const safeguardsSec = document.getElementById("safeguards");
  const pilotSec = document.getElementById("pilot");
  let isDesktopNav = window.innerWidth > 1060;
  let desktopSpyEndTop = Infinity;
  let mobileSpyEndTop = Infinity;

  function refreshScrollSpyMetrics() {
    const scrollY = window.scrollY || 0;
    isDesktopNav = window.innerWidth > 1060;
    for (const item of spyTargets) {
      item.top = item.sec.getBoundingClientRect().top + scrollY;
    }
    desktopSpyEndTop = safeguardsSec
      ? safeguardsSec.getBoundingClientRect().top + scrollY
      : Infinity;
    mobileSpyEndTop = pilotSec
      ? pilotSec.getBoundingClientRect().top + scrollY
      : Infinity;
  }

  function updateScrollSpy(scrollY = window.scrollY || 0) {
    const triggerLine = scrollY + 165;
    const endBoundary = isDesktopNav ? desktopSpyEndTop : mobileSpyEndTop;
    let activeItem = null;
    if (triggerLine < endBoundary) {
      for (const item of spyTargets) {
        if (isDesktopNav && item.link.classList.contains("site-nav__link--drawer-only")) continue;
        if (item.top <= triggerLine) {
          activeItem = item;
        }
      }
    }
    let changed = false;
    navLinks.forEach((l) => {
      const isMatch = Boolean(activeItem && l === activeItem.link);
      const hadAttr = l.getAttribute("aria-current") === "location";
      if (isMatch && !hadAttr) {
        l.setAttribute("aria-current", "location");
        changed = true;
      } else if (!isMatch && hadAttr) {
        l.removeAttribute("aria-current");
        changed = true;
      }
    });
    if (changed || !activeItem) syncNavActivePill();
  }

  refreshScrollSpyMetrics();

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
    if (closeSampleReportModal) closeSampleReportModal({ restoreFocus: false });
    if (primaryNav && primaryNav.classList.contains("is-open")) {
      setDrawerOpen(false);
    }
    cmdModal.hidden = false;
    syncModalScrollLock();
    cmdInput.value = "";
    renderCmdList("");
    cmdInput.focus();
  }

  function closeCmdModal({ restoreFocus = true } = {}) {
    if (!cmdModal || cmdModal.hidden) return;
    cmdModal.hidden = true;
    syncModalScrollLock();
    if (restoreFocus && openCmdBtn) {
      openCmdBtn.focus();
    }
  }

  const COMMANDS = [
    {
      label: "Inspect Full Sample Student Communication Report (Grades 5, 8 & 11)",
      tag: "Sample Report",
      action: () => {
        if (openSampleReportModal) openSampleReportModal("middle");
      },
    },
    {
      label: "Activity Preview → Speaking on a Topic",
      tag: "Speaking",
      action: () => {
        selectStudioTab("speaking", true);
        document.getElementById("workspace").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" });
      },
    },
    {
      label: "Activity Preview → 1-on-1 Guided Interview",
      tag: "Interview",
      action: () => {
        selectStudioTab("interview", true);
        document.getElementById("workspace").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" });
      },
    },
    {
      label: "Activity Preview → Collaborative Group Discussion",
      tag: "Group GD",
      action: () => {
        selectStudioTab("gd", true);
        document.getElementById("workspace").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" });
      },
    },
    {
      label: "Activity Preview → Reading & Short Writing",
      tag: "Read & Write",
      action: () => {
        selectStudioTab("reading", true);
        document.getElementById("workspace").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" });
      },
    },
    {
      label: "Why Schools Need Parrot AI (The Problem)",
      tag: "Why",
      action: () => document.getElementById("why-parrot").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" }),
    },
    {
      label: "What Parrot AI Does (Activities → Report & Plan)",
      tag: "What",
      action: () => document.getElementById("solution").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" }),
    },
    {
      label: "How It Works (5-Step Continuous Growth Loop)",
      tag: "How",
      action: () => document.getElementById("how-it-works").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" }),
    },
    {
      label: "Explore 8 Core Communication Skill Cards",
      tag: "8 Skills",
      action: () => document.getElementById("competencies").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" }),
    },
    {
      label: "Why Schools Buy — Principals, Teachers & Parents",
      tag: "ROI",
      action: () => document.getElementById("roles").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" }),
    },
    {
      label: "Compare Parrot AI vs. English Apps & Class Speeches",
      tag: "Compare",
      action: () => document.getElementById("comparison").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" }),
    },
    {
      label: "Fairness, Accent Neutrality & Student Privacy",
      tag: "Privacy",
      action: () => document.getElementById("safeguards").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" }),
    },
    {
      label: "Read Quick School Leadership FAQ",
      tag: "FAQ",
      action: () => document.getElementById("faq").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" }),
    },
    {
      label: "Book a School Demo",
      tag: "Demo",
      action: () => {
        document.getElementById("pilot").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused") ? "instant" : "smooth" });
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
    } else if (e.key === "Tab" && primaryNav && primaryNav.classList.contains("is-open")) {
      const drawerNodes = [
        ...Array.from(primaryNav.querySelectorAll('a[href], button:not([disabled])')).filter(
          (el) => el.offsetParent !== null
        ),
        ...(mobileMenuBtn && mobileMenuBtn.offsetParent !== null ? [mobileMenuBtn] : []),
      ];
      if (drawerNodes.length > 0) {
        const first = drawerNodes[0];
        const last = drawerNodes[drawerNodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!primaryNav.contains(document.activeElement) && document.activeElement !== mobileMenuBtn) {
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

  return { updateScrollSpy, refreshScrollSpyMetrics, syncNavActivePill };
}
