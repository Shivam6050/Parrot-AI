/* ==========================================================================
   PARROT AI — Modular Frontend Entry Point (Native ES Modules, Zero Build)
   ========================================================================== */

import { syncAllSlidingSegments, initGlobalScrollAndSpotlight, initMotionControls } from "./ui/motion.js?v=20261227.2";
import { initBentoWidgets } from "./ui/bento-widgets.js?v=20261227.2";
import { initStudioEvaluator } from "./ui/studio-evaluator.js?v=20261227.2";
import { initOrbitalLoop } from "./ui/orbital-loop.js?v=20261227.2";
import { initCompetencyDeck } from "./ui/competency-deck.js?v=20261227.2";
import { initRolesAndPilot } from "./ui/roles-and-pilot.js?v=20261227.2";
import { initNavigation } from "./ui/navigation.js?v=20261227.2";



initMotionControls();
const studio = initStudioEvaluator();
initBentoWidgets({ selectStudioTab: studio.selectStudioTab });
initOrbitalLoop();
initCompetencyDeck({
  state: studio.state,
  selectStudioTab: studio.selectStudioTab,
});
const rolesPilot = initRolesAndPilot();

const nav = initNavigation({
  selectStudioTab: studio.selectStudioTab,
  focusSandboxInput: studio.focusSandboxInput,
  openSampleReportModal: rolesPilot.openSampleReportModal,
  closeSampleReportModal: rolesPilot.closeSampleReportModal,
});

document.documentElement.classList.add("js-ready");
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
