document.addEventListener("DOMContentLoaded", () => {
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  // 1. Mobile Navigation Drawer (Accessible, Auto-Close on Tap/Outside/ESC)
  const menuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuBtn && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.classList.add("hidden");
      menuBtn.setAttribute("aria-expanded", "false");
    };
    const toggleMenu = () => {
      const willOpen = mobileMenu.classList.contains("hidden");
      mobileMenu.classList.toggle("hidden", !willOpen);
      menuBtn.setAttribute("aria-expanded", String(willOpen));
    };

    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMenu();
    });
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("click", (e) => {
      if (!mobileMenu.contains(e.target) && !menuBtn.contains(e.target)) {
        closeMenu();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  // 2. Top Scroll Progress Indicator (rAF-throttled)
  const progressBar = document.getElementById("scrollProgress");
  if (progressBar) {
    let ticking = false;
    const updateProgress = () => {
      ticking = false;
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateProgress);
        }
      },
      { passive: true }
    );
    updateProgress();
  }

  // 3. Lenis Smooth Momentum Scrolling (Desktop Wheel Only; Native Touch on Mobile)
  let lenis = null;
  if (!prefersReduced && finePointer && typeof window.Lenis !== "undefined") {
    lenis = new window.Lenis({
      duration: 1.0,
      smoothWheel: true,
      syncTouch: false,
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // Smooth internal #anchor scrolling routed cleanly through Lenis when active
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -88 });
      } else {
        target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
      }
    });
  });

  // 4. GSAP ScrollTrigger Staggers (Desktop >= 1024px only; instant normal scroll on mobile)
  const isDesktop = window.innerWidth >= 1024;
  const reveals = document.querySelectorAll(".reveal");
  if (isDesktop && !prefersReduced && typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
    }

    reveals.forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
        }
      );
    });
  } else {
    reveals.forEach((el) => el.classList.add("in-view"));
  }

  // 5–7. Mouse-Only Effects (Spotlight Glow, 3D Tilt, Magnetic Pull)
  // Skipped on touch devices to keep mobile scrolling silky 60 FPS with zero sticky tilt.
  if (finePointer) {
    document.querySelectorAll(".bento-card, .bento-dark, .bento-blue").forEach((card) => {
      card.addEventListener(
        "mousemove",
        (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
          card.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
        },
        { passive: true }
      );
    });

    if (!prefersReduced) {
      document.querySelectorAll("[data-tilt]").forEach((card) => {
        card.addEventListener("mousemove", (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(800px) rotateY(${x * 4.5}deg) rotateX(${-y * 4.5}deg) translateY(-4px)`;
        });
        card.addEventListener("mouseleave", () => {
          card.style.transform = "";
        });
      });

      document.querySelectorAll("[data-magnetic]").forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          const x = (e.clientX - rect.left - rect.width / 2) * 0.2;
          const y = (e.clientY - rect.top - rect.height / 2) * 0.2;
          btn.style.transform = `translate(${x}px, ${y}px)`;
        });
        btn.addEventListener("mouseleave", () => {
          btn.style.transform = "";
        });
      });
    }
  }

  // 8. Terminal Scramble Reveal on [data-scramble] elements
  if (!prefersReduced) {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_";
    document.querySelectorAll("[data-scramble]").forEach((el) => {
      const finalText = el.dataset.scramble || el.textContent;
      let frame = 0;
      const total = 18;
      const interval = setInterval(() => {
        el.textContent = finalText
          .split("")
          .map((ch, idx) => {
            if (ch === " ") return " ";
            if (idx < (frame / total) * finalText.length) return finalText[idx];
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("");
        frame++;
        if (frame > total) {
          el.textContent = finalText;
          clearInterval(interval);
        }
      }, 28);
    });
  }

  // 9. Animated Counter Tick-Ups for Company Statistics
  const counters = document.querySelectorAll("[data-counter]");
  if (counters.length) {
    const animateCounter = (el) => {
      const raw = (el.dataset.counter || el.textContent).trim();
      const match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
      if (!match) return;
      const target = parseFloat(match[1]);
      const suffix = match[2] || "";
      const decimals = match[1].includes(".") ? match[1].split(".")[1].length : 0;

      if (prefersReduced) {
        el.textContent = raw;
        return;
      }
      const duration = 1100;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = raw;
      };
      requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      const cio = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              cio.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      counters.forEach((c) => cio.observe(c));
    } else {
      counters.forEach(animateCounter);
    }
  }

  // 10. Animated "THE KAIZENTRIX WAY" Circular Orbital Wheel (Home Page)
  const wheelStage = document.getElementById("kxWheelStage");
  const detailCard = document.getElementById("principleDetailCard");
  const detailNum = document.getElementById("principleDetailNum");
  const detailTitle = document.getElementById("principleDetailTitle");
  const detailSummary = document.getElementById("principleDetailSummary");
  const wheelNodes = document.querySelectorAll("[data-kx-node]");
  const wheelLabels = document.querySelectorAll("[data-kx-label]");
  const mobileNodes = document.querySelectorAll("[data-kx-mobile]");

  const selectPrinciple = (idx, sourceEl) => {
    if (!sourceEl) return;
    wheelNodes.forEach((n) => n.classList.toggle("active", Number(n.dataset.index) === idx));
    wheelLabels.forEach((l) => l.classList.toggle("active", Number(l.dataset.kxLabel) === idx));
    mobileNodes.forEach((m) => m.classList.toggle("active", Number(m.dataset.index) === idx));

    const num = String(sourceEl.dataset.num).padStart(2, "0");
    if (detailNum) detailNum.textContent = num;
    if (detailTitle) detailTitle.textContent = sourceEl.dataset.title;
    if (detailSummary) detailSummary.textContent = sourceEl.dataset.summary;
    if (detailCard && sourceEl.dataset.gradient) {
      detailCard.style.background = sourceEl.dataset.gradient;
    }
  };

  if (wheelStage && wheelNodes.length) {
    const nodeRadius = 196;
    const labelRadius = 258;
    let currentIdx = 0;
    let paused = false;

    wheelNodes.forEach((btn, idx) => {
      const deg = parseFloat(btn.dataset.angle || "0");
      const rad = (deg * Math.PI) / 180;
      const nx = Math.cos(rad) * nodeRadius;
      const ny = Math.sin(rad) * nodeRadius;

      btn.style.setProperty("--nx", `${nx}px`);
      btn.style.setProperty("--ny", `${ny}px`);
      btn.style.transform = `translate(${nx}px, ${ny}px)`;

      const lbl = wheelStage.querySelector(`[data-kx-label="${idx}"]`);
      if (lbl) {
        const pos = btn.dataset.pos || "right";
        const lx = Math.cos(rad) * labelRadius;
        const ly = Math.sin(rad) * labelRadius;
        if (pos === "top") {
          lbl.style.textAlign = "center";
          lbl.style.transform = `translate(calc(${lx}px - 50%), calc(${ly}px - 100%))`;
        } else if (pos === "bottom") {
          lbl.style.textAlign = "center";
          lbl.style.transform = `translate(calc(${lx}px - 50%), calc(${ly}px + 4%))`;
        } else if (pos === "left") {
          lbl.style.textAlign = "right";
          lbl.style.transform = `translate(calc(${lx}px - 92%), calc(${ly}px - 50%))`;
        } else {
          lbl.style.textAlign = "left";
          lbl.style.transform = `translate(calc(${lx}px - 8%), calc(${ly}px - 50%))`;
        }
      }

      const activate = () => {
        currentIdx = idx;
        selectPrinciple(idx, btn);
      };
      if (finePointer) btn.addEventListener("mouseenter", activate);
      btn.addEventListener("click", activate);
    });

    if (finePointer) {
      wheelStage.addEventListener("mouseenter", () => (paused = true));
      wheelStage.addEventListener("mouseleave", () => (paused = false));
    }

    if (!prefersReduced) {
      setInterval(() => {
        if (paused || document.hidden) return;
        currentIdx = (currentIdx + 1) % wheelNodes.length;
        selectPrinciple(currentIdx, wheelNodes[currentIdx]);
      }, 3600);
    }
  }

  mobileNodes.forEach((btn, idx) => {
    if (idx === 0) btn.classList.add("active");
    btn.addEventListener("click", () => {
      selectPrinciple(Number(btn.dataset.index), btn);
      if (detailCard) {
        detailCard.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "nearest" });
      }
    });
  });

  // 11. Auto-dismiss flash messages after 6s
  document.querySelectorAll("[data-toast]").forEach((toast) => {
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(-8px)";
      setTimeout(() => toast.remove(), 300);
    }, 6000);
  });
});
