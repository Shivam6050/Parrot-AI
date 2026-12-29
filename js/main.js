/* ==========================================================================
   PARROT AI — Modular Frontend Entry Point (Native ES Modules, Zero Build)
   ========================================================================== */

import { settleSectionJump, syncAllSlidingSegments, initGlobalScrollAndSpotlight, initMotionControls } from "./ui/motion.js?v=20261229.2";
import { initStudioEvaluator } from "./ui/studio-evaluator.js?v=20261229.2";
import { initRolesAndPilot } from "./ui/roles-and-pilot.js?v=20261229.2";
import { initNavigation } from "./ui/navigation.js?v=20261229.2";



initMotionControls();
const studio = initStudioEvaluator();
const rolesPilot = initRolesAndPilot();

const nav = initNavigation({
  selectStudioTab: studio.selectStudioTab,
  focusSandboxInput: studio.focusSandboxInput,
  openSampleReportModal: rolesPilot.openSampleReportModal,
  closeSampleReportModal: rolesPilot.closeSampleReportModal,
});

document.documentElement.classList.add("js-ready");
if (location.hash === "#student-report") {
  rolesPilot.openSampleReportModal("middle",document.getElementById("heroReport"));
}
initGlobalScrollAndSpotlight({
  onScroll: (y) => {
    nav.updateScrollSpy(y);
  },
  onResize: () => {
    nav.refreshScrollSpyMetrics();
    nav.updateScrollSpy();
    nav.syncNavActivePill();
  },
});

studio.renderStudio(false);
nav.refreshScrollSpyMetrics();
nav.updateScrollSpy();

window.requestAnimationFrame(() => {
  syncAllSlidingSegments();
  nav.refreshScrollSpyMetrics();
  nav.syncNavActivePill();
});

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    syncAllSlidingSegments();
    nav.refreshScrollSpyMetrics();
    nav.updateScrollSpy();
    nav.syncNavActivePill();
  });
}

// The example, report, navigation and enquiry flow work independently of the lower-page decks.
function enhance(name, load) {
  const section = document.querySelector(`[data-widget="${name}"]`);
  load().then(() => {
    section.classList.add("widget-ready");
  }).catch(() => {
    section.classList.add("widget-unavailable");
    console.warn("Optional preview unavailable:",name);
  }).finally(() => {
    settleSectionJump();
    nav.refreshScrollSpyMetrics();
    nav.updateScrollSpy();
  });
}
requestAnimationFrame(() => {
  enhance("activities", async () => {
    const {initBentoWidgets} = await import("./ui/bento-widgets.js?v=20261229.2");
    initBentoWidgets({selectStudioTab:studio.selectStudioTab});
  });
  enhance("loop", async () => {
    const {initOrbitalLoop} = await import("./ui/orbital-loop.js?v=20261229.2");
    initOrbitalLoop();
  });
  enhance("skills", async () => {
    const {initCompetencyDeck} = await import("./ui/competency-deck.js?v=20261229.2");
    initCompetencyDeck({state:studio.state,selectStudioTab:studio.selectStudioTab});
  });
});
