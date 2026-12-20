/* Kaizentrix Global Solutions — Agency-Level Interactions
   1. Smooth Custom Fluid Cursor with Context Labels
   2. Dynamic Navbar Elevation on Scroll
   3. Raycast/Vercel-Style Ctrl+K Command Palette
   4. Live Terminal Typewriter Status */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  // -------------------------------------------------------
  // 1. Custom Fluid Cursor with Adaptive Background Shadow Aura
  // -------------------------------------------------------
  if (finePointer && !prefersReduced) {
    const aura = document.createElement("div");
    aura.className = "kx-cursor-aura";
    const dot = document.createElement("div");
    dot.className = "kx-cursor-dot";
    const ring = document.createElement("div");
    ring.className = "kx-cursor-ring";
    document.body.appendChild(aura);
    document.body.appendChild(ring);
    document.body.appendChild(dot);

    let mx = -200, my = -200;
    let rx = -200, ry = -200;
    let ax = -200, ay = -200;

    const updateSurfaceTheme = (target) => {
      if (!target || typeof target.closest !== "function") return;
      const onBlue = !!target.closest(".bento-blue, .am-service-card.active, .am-student-card.active");
      const onDark = !onBlue && !!target.closest(".am-hero, .dark-grid, .bento-dark, .beam-card, .htd3d-step.active, footer, .bg-\\[\\#050508\\], .bg-slate-950");

      [aura, dot, ring].forEach((el) => {
        el.classList.toggle("on-blue", onBlue);
        el.classList.toggle("on-dark", onDark);
      });
    };

    document.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;
      aura.style.opacity = "1";
      dot.style.opacity = "1";
      ring.style.opacity = "1";
      updateSurfaceTheme(e.target);
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      aura.style.opacity = "0";
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    });

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ax += (mx - ax) * 0.08;
      ay += (my - ay) * 0.08;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      aura.style.left = `${ax}px`;
      aura.style.top = `${ay}px`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    const bindHoverTargets = () => {
      document.querySelectorAll("a, button, [data-tilt], .kx-node-btn, .am-case-row, .kx-pipe-card, .am-service-card, .am-student-card, .htd-deck-card, .htd3d-step").forEach((el) => {
        el.addEventListener("mouseenter", () => {
          ring.textContent = "";
          ring.classList.add("is-hover");
          ring.classList.remove("is-label");
        });
        el.addEventListener("mouseleave", () => {
          ring.textContent = "";
          ring.classList.remove("is-hover", "is-label");
        });
      });
    };
    bindHoverTargets();
  }

  // -------------------------------------------------------
  // 2. Dynamic Navbar Elevation on Scroll
  // -------------------------------------------------------
  const nav = document.querySelector(".glass-nav");
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // -------------------------------------------------------
  // 3. Ctrl+K / Cmd+K Command Palette Quick Navigator
  // -------------------------------------------------------
  const backdrop = document.getElementById("cmdPaletteBackdrop");
  const input = document.getElementById("cmdPaletteInput");
  const items = document.querySelectorAll(".cmd-item");
  const openBtns = document.querySelectorAll("[data-open-cmd]");
  const closeBtn = document.getElementById("cmdPaletteClose");

  const openCmd = () => {
    if (!backdrop) return;
    backdrop.classList.remove("hidden");
    backdrop.classList.add("flex");
    if (input) {
      input.value = "";
      items.forEach((i) => (i.style.display = ""));
      setTimeout(() => input.focus(), 40);
    }
  };
  const closeCmd = () => {
    if (!backdrop) return;
    backdrop.classList.add("hidden");
    backdrop.classList.remove("flex");
  };

  openBtns.forEach((b) => b.addEventListener("click", openCmd));
  if (closeBtn) closeBtn.addEventListener("click", closeCmd);
  if (backdrop) {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeCmd();
    });
  }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (backdrop && !backdrop.classList.contains("hidden")) closeCmd();
      else openCmd();
    } else if (e.key === "Escape") {
      closeCmd();
    }
  });

  if (input) {
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      items.forEach((item) => {
        const text = (item.dataset.search || item.textContent).toLowerCase();
        item.style.display = text.includes(q) ? "" : "none";
      });
    });
  }

  // -------------------------------------------------------
  // 4. Live Typewriter Line inside Featured Terminal Card
  // -------------------------------------------------------
  const termEl = document.getElementById("liveTermLine");
  if (termEl && !prefersReduced) {
    const phrases = [
      "kx deploy --env production --region global",
      "kx agent init --guardrails zero-trust",
      "kx cloud audit --sla 99.9 --status ok",
      "kx talent match --track ai-ml --within 48h",
    ];
    let pIdx = 0;
    let cIdx = 0;
    let deleting = false;

    const tick = () => {
      const phrase = phrases[pIdx];
      if (!deleting) {
        cIdx++;
        termEl.textContent = phrase.slice(0, cIdx);
        if (cIdx === phrase.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 42);
      } else {
        cIdx--;
        termEl.textContent = phrase.slice(0, cIdx);
        if (cIdx === 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 22);
      }
    };
    tick();
  }
});

// Live Bengaluru IST Clock in Footer + Interactive Accordion & Hover List
document.addEventListener("DOMContentLoaded", () => {
  const clockEl = document.getElementById("kxLiveClock");
  if (clockEl) {
    const tickClock = () => {
      try {
        clockEl.textContent = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }).format(new Date()).toUpperCase();
      } catch {
        clockEl.textContent = new Date().toLocaleTimeString();
      }
    };
    tickClock();
    setInterval(tickClock, 1000);
  }

  const finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  // Our Services: Expandable Accordion Cards + Three.js Morph Trigger
  // Desktop (>= 1024px): Scroll-Pinned one-by-one (01 Cloud -> 02 Security -> ... -> 06 Internships)
  const servicesSection = document.getElementById("servicesSection");
  const deckCards = document.querySelectorAll(".am-service-card");
  if (deckCards.length) {
    let lastSvcIdx = -1;
    const activateCard = (card) => {
      deckCards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      const shape = card.dataset.shape;
      if (shape && typeof window.setKaizentrixMorph === "function") {
        window.setKaizentrixMorph(shape);
      }
    };

    const isDesktopPin =
      window.innerWidth >= 1024 &&
      !document.hidden &&
      !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) &&
      typeof window.gsap !== "undefined" &&
      typeof window.ScrollTrigger !== "undefined";

    if (servicesSection && isDesktopPin) {
      gsap.registerPlugin(ScrollTrigger);
      const svcST = ScrollTrigger.create({
        trigger: servicesSection,
        start: "top 72px",
        end: () => `+=${window.innerHeight * 2.8}`,
        pin: true,
        pinSpacing: true,
        scrub: 0.35,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = Math.max(0, Math.min(0.9999, self.progress));
          const idx = Math.floor(p * deckCards.length);
          if (idx !== lastSvcIdx) {
            lastSvcIdx = idx;
            activateCard(deckCards[idx]);
          }
        },
      });

      deckCards.forEach((card, idx) => {
        card.addEventListener("click", (e) => {
          if (e.target.closest("a")) return;
          const targetY = svcST.start + ((idx + 0.35) / deckCards.length) * (svcST.end - svcST.start);
          window.scrollTo({ top: targetY, behavior: "smooth" });
        });
        if (finePointer) {
          card.addEventListener("mouseenter", () => {
            lastSvcIdx = idx;
            activateCard(card);
          });
        }
      });
    } else {
      deckCards.forEach((card) => {
        if (finePointer) card.addEventListener("mouseenter", () => activateCard(card));
        card.addEventListener("click", () => activateCard(card));
      });
    }
  }

  // Student & AI Studio: Expandable Accordion Cards + 3D Morph Trigger
  const studentCards = document.querySelectorAll(".am-student-card");
  if (studentCards.length) {
    const activateStudent = (card) => {
      studentCards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      const shape = card.dataset.shape;
      if (shape && typeof window.setKaizentrixStudentMorph === "function") {
        window.setKaizentrixStudentMorph(shape);
      }
    };
    studentCards.forEach((card) => {
      if (finePointer) card.addEventListener("mouseenter", () => activateStudent(card));
      card.addEventListener("click", () => activateStudent(card));
    });
  }

  // Case Studies / Featured Projects Interactive Hover + Scroll-Pinned Progression
  const projectsSection = document.getElementById("projectsSection");
  const caseRows = document.querySelectorAll(".am-case-row");
  const pvNum = document.getElementById("amPvNum");
  const pvCat = document.getElementById("amPvCat");
  const pvTitle = document.getElementById("amPvTitle");
  const pvSummary = document.getElementById("amPvSummary");
  const pvMetric = document.getElementById("amPvMetric");
  const pvMetricLabel = document.getElementById("amPvMetricLabel");
  const pvTech = document.getElementById("amPvTech");

  if (caseRows.length && pvTitle) {
    let lastProjIdx = -1;
    const activateRow = (row) => {
      caseRows.forEach((r) => r.classList.remove("active"));
      row.classList.add("active");
      if (pvNum) pvNum.textContent = row.dataset.num || "";
      if (pvCat) pvCat.textContent = row.dataset.cat || "";
      pvTitle.textContent = row.dataset.title || "";
      if (pvSummary) pvSummary.textContent = row.dataset.summary || "";
      if (pvMetric) pvMetric.textContent = row.dataset.metric || "";
      if (pvMetricLabel) pvMetricLabel.textContent = row.dataset.metriclabel || "";
      if (pvTech) {
        pvTech.innerHTML = (row.dataset.tech || "")
          .split(",")
          .filter(Boolean)
          .map((t) => `<span class="px-2.5 py-1 rounded-md text-[11px] font-mono bg-white/10 text-blue-200 border border-white/10">${t.trim()}</span>`)
          .join("");
      }
    };

    const isDesktopPinProj =
      window.innerWidth >= 1024 &&
      !document.hidden &&
      !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) &&
      typeof window.gsap !== "undefined" &&
      typeof window.ScrollTrigger !== "undefined";

    if (projectsSection && isDesktopPinProj) {
      gsap.registerPlugin(ScrollTrigger);
      const projST = ScrollTrigger.create({
        trigger: projectsSection,
        start: "top 72px",
        end: () => `+=${window.innerHeight * 2.6}`,
        pin: true,
        pinSpacing: true,
        scrub: 0.35,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = Math.max(0, Math.min(0.9999, self.progress));
          const idx = Math.floor(p * caseRows.length);
          if (idx !== lastProjIdx) {
            lastProjIdx = idx;
            activateRow(caseRows[idx]);
          }
        },
      });

      caseRows.forEach((row, idx) => {
        row.addEventListener("click", () => {
          const targetY = projST.start + ((idx + 0.35) / caseRows.length) * (projST.end - projST.start);
          window.scrollTo({ top: targetY, behavior: "smooth" });
        });
        if (finePointer) {
          row.addEventListener("mouseenter", () => {
            lastProjIdx = idx;
            activateRow(row);
          });
        }
      });

      window.addEventListener("load", () => ScrollTrigger.refresh());
    } else {
      caseRows.forEach((row) => {
        if (finePointer) row.addEventListener("mouseenter", () => activateRow(row));
        row.addEventListener("click", () => activateRow(row));
      });
    }
  }
});

// Continuous Pipeline: Auto-Cycle & Hover Sync (Hire -> Train -> Build -> Deploy)
document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".kx-pipe-card");
  const statusTag = document.getElementById("pipeStatusTag");
  const statusTitle = document.getElementById("pipeStatusTitle");
  const statusDesc = document.getElementById("pipeStatusDesc");
  if (!cards.length) return;

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let current = 0;
  let paused = false;

  const setActive = (idx) => {
    current = idx;
    cards.forEach((c, i) => c.classList.toggle("active", i === idx));
    const el = cards[idx];
    if (statusTag) statusTag.textContent = el.dataset.tag || "";
    if (statusTitle) statusTitle.textContent = el.dataset.title || "";
    if (statusDesc) statusDesc.textContent = el.dataset.desc || "";
  };

  const finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  cards.forEach((card, idx) => {
    if (finePointer) {
      card.addEventListener("mouseenter", () => {
        paused = true;
        setActive(idx);
      });
      card.addEventListener("mouseleave", () => {
        paused = false;
      });
    }
    card.addEventListener("click", () => setActive(idx));
  });

  if (!prefersReduced) {
    setInterval(() => {
      if (paused || document.hidden) return;
      setActive((current + 1) % cards.length);
    }, 3400);
  }
});

// Light-Mode Hire · Train · Build · Deploy Expanding Deck + 3D Morph Sync
document.addEventListener("DOMContentLoaded", () => {
  const deckCards = document.querySelectorAll(".htd-deck-card");
  if (!deckCards.length) return;

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  let current = 0;
  let paused = false;

  const activate = (idx) => {
    current = idx;
    deckCards.forEach((c, i) => c.classList.toggle("active", i === idx));
    const shape = deckCards[idx].dataset.shape;
    if (shape && typeof window.setKaizentrixHtdMorph === "function") {
      window.setKaizentrixHtdMorph(shape);
    }
  };

  deckCards.forEach((card, idx) => {
    if (finePointer) {
      card.addEventListener("mouseenter", () => {
        paused = true;
        activate(idx);
      });
      card.addEventListener("mouseleave", () => {
        paused = false;
      });
    }
    card.addEventListener("click", () => activate(idx));
  });

  if (!prefersReduced) {
    setInterval(() => {
      if (paused || document.hidden) return;
      activate((current + 1) % deckCards.length);
    }, 4000);
  }
});

// 3D Isometric Command Stage: Hire · Train · Deploy · Model
// Desktop (>= 1024px): True Scroll-Pinned step-by-step progression (GSAP ScrollTrigger)
//   Scroll down -> 01 Hire -> 02 Train -> 03 Deploy -> 04 Model -> Next section!
//   Scroll up   -> Rewinds smoothly 04 -> 03 -> 02 -> 01!
// Mobile (< 1024px): Smooth tap & auto-cycle (never traps touch scroll)
document.addEventListener("DOMContentLoaded", () => {
  const section = document.getElementById("htdSection");
  const steps = document.querySelectorAll(".htd3d-step");
  const scenes = document.querySelectorAll(".htd3d-scene");
  const camera = document.getElementById("htd3dCamera");
  const viewport = document.getElementById("htd3dViewport");
  const badgeEl = document.getElementById("htd3dBadge");
  const hintEl = document.getElementById("htd3dScrollHint");
  if (!section || !steps.length || !scenes.length) return;

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  const isDesktopPin = window.innerWidth >= 1024 && !prefersReduced &&
    typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  let current = 0;
  let timer = null;
  let scrollTriggerInstance = null;

  const labels = [
    "3D STAGE 01 / 04 · HIRE",
    "3D STAGE 02 / 04 · TRAIN",
    "3D STAGE 03 / 04 · DEPLOY",
    "3D STAGE 04 / 04 · MODEL",
  ];

  const activate = (idx, autoBar = false, customFillPct = null) => {
    current = idx;
    steps.forEach((s, i) => {
      const isAct = i === idx;
      s.classList.toggle("active", isAct);
      s.classList.toggle("is-auto", isAct && autoBar && !prefersReduced);
      const bar = s.querySelector(".htd3d-bar");
      if (bar) {
        if (customFillPct !== null) {
          bar.style.animation = "none";
          bar.style.width = isAct ? `${customFillPct}%` : i < idx ? "100%" : "0%";
        } else if (isAct && autoBar && !prefersReduced) {
          bar.style.width = "";
          bar.style.animation = "none";
          void bar.offsetWidth;
          bar.style.animation = "";
        } else {
          bar.style.animation = "none";
          bar.style.width = isAct ? "100%" : i < idx ? "100%" : "0%";
        }
      }
    });
    scenes.forEach((sc, i) => sc.classList.toggle("active", i === idx));
    if (badgeEl) badgeEl.textContent = labels[idx] || "";
  };

  if (isDesktopPin) {
    // Desktop: Pin section and open steps one-by-one as user scrolls!
    gsap.registerPlugin(ScrollTrigger);
    if (hintEl) hintEl.textContent = "Scroll down to advance: 01 → 02 → 03 → 04";

    const totalScroll = window.innerHeight * 2.2;
    scrollTriggerInstance = ScrollTrigger.create({
      trigger: section,
      start: "top 72px",
      end: `+=${totalScroll}`,
      pin: true,
      pinSpacing: true,
      scrub: 0.35,
      anticipatePin: 1,
      onUpdate: (self) => {
        const p = Math.max(0, Math.min(0.9999, self.progress));
        const idx = Math.floor(p * steps.length);
        const localPct = Math.round(((p * steps.length) - idx) * 100);
        activate(idx, false, localPct);
      },
    });

    // Clicking a step scrolls smoothly right to that step inside the pinned timeline
    steps.forEach((step, idx) => {
      step.addEventListener("click", () => {
        if (!scrollTriggerInstance) return;
        const start = scrollTriggerInstance.start;
        const end = scrollTriggerInstance.end;
        const targetY = start + ((idx + 0.35) / steps.length) * (end - start);
        window.scrollTo({ top: targetY, behavior: "smooth" });
      });
    });

    activate(0, false, 10);
    window.addEventListener("load", () => ScrollTrigger.refresh());
  } else {
    // Mobile / Tablet / Reduced-Motion: Tap + gentle auto-cycle
    let paused = false;
    const startAuto = () => {
      clearInterval(timer);
      if (prefersReduced) return;
      timer = setInterval(() => {
        if (paused || document.hidden) return;
        activate((current + 1) % steps.length, true, null);
      }, 4200);
    };

    steps.forEach((step, idx) => {
      step.addEventListener("click", () => {
        paused = true;
        activate(idx, true, null);
        startAuto();
        setTimeout(() => (paused = false), 5000);
      });
    });

    activate(0, !prefersReduced, null);
    startAuto();
  }

  // Subtle 3D camera tilt following desktop cursor inside stage viewport
  if (finePointer && !prefersReduced && viewport && camera) {
    viewport.addEventListener(
      "mousemove",
      (e) => {
        const r = viewport.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        camera.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 10}deg)`;
      },
      { passive: true }
    );
    viewport.addEventListener("mouseleave", () => {
      camera.style.transform = "";
    });
  }
});

// Smooth Back-to-Top button inside Footer
document.addEventListener("DOMContentLoaded", () => {
  const topBtn = document.getElementById("backToTopBtn");
  if (topBtn) {
    topBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
});

// Floating Scroll-to-Top Progress Ring Button
document.addEventListener("DOMContentLoaded", () => {
  const floatTop = document.getElementById("kxFloatTop");
  const ring = document.getElementById("kxTopProgressRing");
  if (!floatTop) return;

  const circumference = 138.23; // 2 * PI * 22
  let ticking = false;

  const updateFloatTop = () => {
    ticking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0;

    floatTop.classList.toggle("visible", scrollTop > 260);
    if (ring) {
      ring.style.strokeDashoffset = String(circumference * (1 - pct));
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateFloatTop);
      }
    },
    { passive: true }
  );

  floatTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  updateFloatTop();
});
