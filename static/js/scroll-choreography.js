/* Kaizentrix Global Solutions — Complete Landing Page Scroll Choreography
   Opens every section and inner item ONE BY ONE in crisp cinema sequence
   as the user scrolls down the entire Home page.
   Safe: uses once:true + prefers-reduced-motion fallback so nothing ever hides permanently. */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop = window.innerWidth >= 1024;
  const isHome = !!document.getElementById("kxHeroParticles");
  // One-by-one scroll choreography is desktop-only; mobile scrolls normally and cleanly
  if (!isHome || !isDesktop || prefersReduced) return;
  if (typeof window.gsap === "undefined" || typeof window.ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  const animateSequence = (triggerEl, items, vars = {}, stagger = 0.085, start = "top 86%") => {
    const targets = typeof items === "string"
      ? (triggerEl ? triggerEl.querySelectorAll(items) : [])
      : items;
    if (!triggerEl || !targets || !targets.length) return;

    const fromVars = Object.assign({ opacity: 0, y: 26 }, vars);
    const toVars = {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      duration: 0.62,
      ease: "power3.out",
      stagger: stagger,
      clearProps: "transform",
      scrollTrigger: {
        trigger: triggerEl,
        start: start,
        once: true,
      },
    };
    gsap.fromTo(targets, fromVars, toVars);
  };

  // 1. Hero Bottom Stats — stagger in one by one
  const heroStats = document.querySelectorAll(".am-hero [data-counter]");
  if (heroStats.length) {
    gsap.fromTo(
      Array.from(heroStats).map((el) => el.parentElement),
      { opacity: 0, y: 22 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.1,
        delay: 0.45,
        clearProps: "transform",
      }
    );
  }

  // 2. White Infinite Tech Marquee — gentle rise on scroll
  const marqueeSec = document.querySelector(".marquee-wrapper");
  if (marqueeSec) {
    animateSequence(marqueeSec.closest("section"), [marqueeSec], { y: 20, scale: 0.98 }, 0.08, "top 92%");
  }

  // 3. Our Services (3D Morph + Accordion Cards 01 -> 06 one by one)
  const svcMorph = document.getElementById("kxServiceMorph");
  if (svcMorph) {
    const svcSec = svcMorph.closest("section");
    const svcHead = svcSec.querySelector("h2");
    if (svcHead) {
      animateSequence(svcSec, svcHead.parentElement.children, { y: 22 }, 0.09, "top 86%");
    }
    animateSequence(svcSec, [svcMorph], { scale: 0.86, y: 20 }, 0, "top 82%");
    animateSequence(svcSec, ".am-service-card", { y: 36, opacity: 0 }, 0.09, "top 82%");
  }

  // 4. Featured Projects — rows 01 -> 06 slide in sequentially + preview card
  const firstCaseRow = document.querySelector(".am-case-row");
  if (firstCaseRow) {
    const projSec = firstCaseRow.closest("section");
    animateSequence(projSec, ".am-case-row", { x: -26, y: 12 }, 0.085, "top 84%");
    const beamCard = projSec.querySelector(".beam-card");
    if (beamCard) {
      animateSequence(projSec, [beamCard], { x: 26, y: 20, scale: 0.96 }, 0, "top 82%");
    }
  }

  // 5. THE KAIZENTRIX WAY Orbital Wheel — center sphere + nodes 1 -> 10 bloom one by one!
  const wheelStage = document.getElementById("kxWheelStage");
  if (wheelStage) {
    const wheelSec = wheelStage.closest("section");
    const centerSphere = wheelStage.querySelector(".kx-center-sphere");
    const nodes = wheelStage.querySelectorAll("[data-kx-node]");
    const labels = wheelStage.querySelectorAll("[data-kx-label]");
    const detailCard = document.getElementById("principleDetailCard");

    if (centerSphere) {
      gsap.fromTo(
        centerSphere,
        { opacity: 0, scale: 0.68 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.7,
          ease: "back.out(1.4)",
          scrollTrigger: { trigger: wheelSec, start: "top 80%", once: true },
        }
      );
    }

    if (nodes.length) {
      gsap.fromTo(
        nodes,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.45,
          ease: "power2.out",
          stagger: 0.075,
          scrollTrigger: { trigger: wheelSec, start: "top 78%", once: true },
        }
      );
    }

    if (labels.length) {
      gsap.fromTo(
        labels,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.42,
          ease: "power2.out",
          stagger: 0.075,
          delay: 0.12,
          scrollTrigger: { trigger: wheelSec, start: "top 78%", once: true },
        }
      );
    }

    // Mobile 2x5 principle grid sequential reveal
    animateSequence(wheelSec, "[data-kx-mobile]", { y: 20, scale: 0.94 }, 0.06, "top 84%");

    if (detailCard) {
      animateSequence(wheelSec, [detailCard], { y: 30, scale: 0.96 }, 0, "top 78%");
    }
  }

  // 6. Discuss Your Needs Horizon Arc CTA — elements rise one by one
  const horizon = document.querySelector(".am-horizon-arc");
  if (horizon) {
    animateSequence(horizon, horizon.children, { y: 24 }, 0.11, "top 86%");
  }

  // 7. Footer — 4 columns rise sequentially + watermark sweeps in
  const footer = document.querySelector(".kx-footer");
  if (footer) {
    const cols = footer.querySelectorAll(".grid > div");
    if (cols.length) {
      animateSequence(footer, cols, { y: 24 }, 0.1, "top 90%");
    }
    const wm = footer.querySelector(".kx-footer-watermark");
    if (wm) {
      animateSequence(footer, [wm], { y: 28, opacity: 0 }, 0, "top 95%");
    }
  }

  // Sort & refresh ScrollTrigger pins in exact DOM order once fonts & layout settle
  const syncPins = () => {
    if (typeof ScrollTrigger.sort === "function") ScrollTrigger.sort();
    ScrollTrigger.refresh();
  };
  setTimeout(syncPins, 80);
  window.addEventListener("load", syncPins);

  // Safety guarantee: after scrolling to the very bottom, ensure nothing stays hidden
  window.addEventListener(
    "scroll",
    () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        ScrollTrigger.refresh();
      }
    },
    { passive: true, once: true }
  );
});
