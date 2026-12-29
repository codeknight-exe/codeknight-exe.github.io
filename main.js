(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isHome = Boolean(document.getElementById("arch-stage"));

  /* ========================================================================
     1. Scroll Reveal for Case Study Pages
     ======================================================================== */
  const revealTargets = document.querySelectorAll(
    ".section-header, .feature-card, .case-band .band-label, .case-band .band-heading, .case-band .prose, .table-wrap, .arch-grid > div, .build-steps > div"
  );

  if (reduced) {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  } else {
    revealTargets.forEach((el, i) => {
      el.classList.add("reveal");
      if (el.classList.contains("feature-card")) {
        el.style.transitionDelay = `${(i % 4) * 55}ms`;
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          } else if (entry.boundingClientRect.top > window.innerHeight * 0.92) {
            entry.target.classList.remove("is-visible");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     2. Scroll Progress + Pinned Hero Tuck + Sticky Poster Deck + Live Index
     ======================================================================== */
  const bar = document.querySelector(".scroll-progress");
  const heroInner = document.querySelector(".hero-inner");
  const archStage = document.getElementById("arch-stage");
  const workSection = document.getElementById("projects");
  const cards = Array.from(document.querySelectorAll(".projects-stack .poster-card"));
  const railStatus = document.getElementById("rail-status");
  const mobileStatus = document.getElementById("mobile-status");
  let ticking = false;

  const setStatus = (label) => {
    if (railStatus && railStatus.textContent !== label) railStatus.textContent = label;
    if (mobileStatus && mobileStatus.textContent !== label) mobileStatus.textContent = label;
  };

  const updateScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    const vh = window.innerHeight || 1;
    const max = document.documentElement.scrollHeight - vh;

    if (bar && !reduced) {
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
    }

    if (isHome && !reduced) {
      if (heroInner && workSection) {
        const workTop = workSection.getBoundingClientRect().top;
        const tuckProgress = Math.min(1, Math.max(0, (vh - workTop) / (vh * 0.9)));
        const scale = 1 - tuckProgress * 0.05;
        const ty = tuckProgress * -26;
        const op = 1 - tuckProgress * 0.72;
        heroInner.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        heroInner.style.opacity = op.toFixed(3);
      }

      if (archStage) {
        const flight = Math.min(1, y / 480);
        archStage.style.transform = `translate3d(0, ${(-42 * flight).toFixed(1)}px, 0)`;
        archStage.style.opacity = (1 - 0.35 * flight).toFixed(3);
      }

      cards.forEach((card, idx) => {
        const next = cards[idx + 1];
        if (!next) {
          card.style.transform = "";
          card.style.filter = "";
          return;
        }
        const cardTop = card.getBoundingClientRect().top;
        const nextTop = next.getBoundingClientRect().top;
        const overlapSpan = Math.max(160, card.offsetHeight * 0.75);
        const cover = Math.min(1, Math.max(0, (cardTop + overlapSpan - nextTop) / overlapSpan));
        const s = 1 - cover * 0.055;
        const b = 1 - cover * 0.22;
        card.style.transform = `scale(${s.toFixed(4)})`;
        card.style.filter = `brightness(${b.toFixed(3)})`;
      });
    }

    if (isHome && cards.length === 3) {
      let label = "00 INTRO";
      const threshold = vh * 0.42;
      const labels = ["01 SNABB", "02 VISOR", "03 MELOPAIR"];
      cards.forEach((c, idx) => {
        if (c.getBoundingClientRect().top <= threshold) label = labels[idx];
      });
      setStatus(label);
    }

    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll);
      }
    },
    { passive: true }
  );

  updateScroll();
})();
