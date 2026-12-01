(() => {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Hard-remove any leftover floating credit badges from older deploys / cache
  document.querySelectorAll(".built-float").forEach((el) => el.remove());

  const header = document.querySelector(".site-header");
  const menuBtn = document.querySelector(".menu-btn");
  const mobileNav = document.querySelector(".mobile-nav");

  const onScroll = () => header?.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  menuBtn?.addEventListener("click", () => {
    const open = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-expanded", String(!open));
    if (mobileNav) mobileNav.hidden = open;
  });

  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuBtn?.setAttribute("aria-expanded", "false");
      if (mobileNav) mobileNav.hidden = true;
    });
  });

  document.querySelectorAll(".feature-cards .f-card, .step, .region-card, .tree-node").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 7;
      const y = ((e.clientY - r.top) / r.height - 0.5) * -7;
      card.style.transform = `perspective(900px) rotateY(${x}deg) rotateX(${y}deg) translateY(-3px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  if (typeof gsap === "undefined") {
    document.documentElement.classList.add("no-gsap");
    return;
  }

  document.documentElement.classList.add("gsap-on");
  gsap.registerPlugin(ScrollTrigger);

  function setupCarousel(trackSelector, captionSelector, interval = 3000) {
    const track = document.querySelector(trackSelector);
    if (!track) return;
    const slides = Array.from(track.querySelectorAll("img"));
    if (!slides.length) return;
    const caption = captionSelector ? document.querySelector(captionSelector) : null;
    let index = 0;

    gsap.set(slides, { opacity: 0, scale: 1.04 });
    gsap.set(slides[0], { opacity: 1, scale: 1 });
    slides[0].classList.add("is-active");
    if (caption) caption.textContent = slides[0].dataset.label || "";

    window.setInterval(() => {
      const prev = slides[index];
      index = (index + 1) % slides.length;
      const next = slides[index];
      slides.forEach((img) => img.classList.remove("is-active"));
      next.classList.add("is-active");
      gsap.set(
        slides.filter((s) => s !== prev && s !== next),
        { opacity: 0, scale: 1.04 }
      );
      gsap
        .timeline()
        .to(prev, { opacity: 0, scale: 1.06, duration: 0.5, ease: "power2.inOut" }, 0)
        .fromTo(
          next,
          { opacity: 0, scale: 1.08 },
          { opacity: 1, scale: 1, duration: 0.65, ease: "power2.out" },
          0.05
        );
      if (caption) caption.textContent = next.dataset.label || "";
    }, interval);
  }

  setupCarousel("#screenTrack", "#screenCaption", 2800);
  setupCarousel("#showcaseTrack", null, 3400);

  const intro = gsap.utils.toArray(
    ".hero .reveal, .hero .reveal-phone, .page-hero .reveal, .coming-soon.reveal, .coming-soon .reveal"
  );
  if (intro.length) {
    const isGetApp = Boolean(document.querySelector(".coming-soon"));
    gsap.fromTo(
      intro,
      { opacity: 0, x: isGetApp ? 0 : -28, y: isGetApp ? 18 : 12 },
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.85,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform",
      }
    );
  }

  const introSet = new Set(intro);
  gsap.utils.toArray(".reveal, .reveal-phone").forEach((el, i) => {
    if (introSet.has(el)) return;
    if (
      el.classList.contains("f-card") ||
      el.classList.contains("step") ||
      el.classList.contains("region-card") ||
      el.classList.contains("photo-banner") ||
      el.classList.contains("coming-soon") ||
      el.classList.contains("tree-node")
    ) {
      return;
    }
    const fromLeft = i % 2 === 0;
    gsap.fromTo(
      el,
      { opacity: 0, x: fromLeft ? -40 : 40, y: 16 },
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          toggleActions: "play none none none",
        },
      }
    );
  });

  // Home / remaining feature-card grids (if any)
  document.querySelectorAll(".feature-cards").forEach((grid) => {
    const cards = grid.querySelectorAll(".f-card");
    const section = grid.closest(".section") || grid;
    gsap.from(cards, {
      x: -28,
      y: 10,
      duration: 0.55,
      stagger: 0.06,
      ease: "power3.out",
      clearProps: "transform",
      scrollTrigger: {
        trigger: section,
        start: "top 88%",
        toggleActions: "play none none none",
      },
    });
  });

  // Home tools showcase — automatic one-by-one card marquee
  const showcase = document.querySelector("#toolsShowcase");
  if (showcase) {
    const track = showcase.querySelector(".card-showcase-track");
    const slides = Array.from(showcase.querySelectorAll(".showcase-slide"));
    const dotsWrap = showcase.querySelector(".card-showcase-dots");
    const prevBtn = showcase.querySelector(".showcase-prev");
    const nextBtn = showcase.querySelector(".showcase-next");
    let index = 0;
    let timer = null;
    const AUTO_MS = 3400;

    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", `Show tool ${i + 1}`);
      if (i === 0) dot.classList.add("is-active");
      dot.addEventListener("click", () => goTo(i, true));
      dotsWrap?.appendChild(dot);
    });

    const dots = Array.from(dotsWrap?.querySelectorAll("button") || []);

    const layout = () => {
      if (!track || !slides.length) return;
      const viewport = showcase.querySelector(".card-showcase-viewport");
      const slide = slides[0];
      const slideWidth = slide.getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(track).gap || "16") || 16;
      const viewportWidth = viewport.getBoundingClientRect().width;
      const offset = Math.max((viewportWidth - slideWidth) / 2, 0);
      gsap.set(track, {
        x: offset - index * (slideWidth + gap),
      });
    };

    const sync = () => {
      slides.forEach((slide, i) => slide.classList.toggle("is-active", i === index));
      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
    };

    const goTo = (next, user = false) => {
      if (!slides.length) return;
      index = (next + slides.length) % slides.length;
      sync();
      const slide = slides[0];
      const viewport = showcase.querySelector(".card-showcase-viewport");
      const slideWidth = slide.getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(track).gap || "16") || 16;
      const viewportWidth = viewport.getBoundingClientRect().width;
      const offset = Math.max((viewportWidth - slideWidth) / 2, 0);
      gsap.to(track, {
        x: offset - index * (slideWidth + gap),
        duration: 0.7,
        ease: "power3.inOut",
      });
      if (user) restart();
    };

    const next = () => goTo(index + 1);
    const prev = () => goTo(index - 1, true);

    const stop = () => {
      if (timer) window.clearInterval(timer);
      timer = null;
    };

    const start = () => {
      stop();
      timer = window.setInterval(next, AUTO_MS);
    };

    const restart = () => {
      stop();
      start();
    };

    nextBtn?.addEventListener("click", () => {
      goTo(index + 1, true);
    });
    prevBtn?.addEventListener("click", prev);

    showcase.addEventListener("pointerenter", stop);
    showcase.addEventListener("pointerleave", start);

    layout();
    sync();
    start();
    window.addEventListener("resize", () => {
      layout();
    });

    gsap.from(showcase, {
      opacity: 0,
      y: 18,
      duration: 0.7,
      ease: "power3.out",
      scrollTrigger: { trigger: showcase, start: "top 90%" },
    });
  }

  // Features page tree — alternate left / right on scroll
  const treeNodes = gsap.utils.toArray(".tree-node");
  if (treeNodes.length) {
    const treeMm = gsap.matchMedia();
    treeMm.add("(min-width: 900px)", () => {
      treeNodes.forEach((node) => {
        const fromLeft = node.classList.contains("tree-left");
        gsap.fromTo(
          node,
          { opacity: 0, x: fromLeft ? -80 : 80, y: 28 },
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: node,
              start: "top 86%",
              toggleActions: "play none none none",
            },
          }
        );
      });
    });
    treeMm.add("(max-width: 899px)", () => {
      treeNodes.forEach((node) => {
        gsap.fromTo(
          node,
          { opacity: 0, x: -40, y: 24 },
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: node,
              start: "top 90%",
              toggleActions: "play none none none",
            },
          }
        );
      });
    });
  }

  const steps = gsap.utils.toArray(".step");
  if (steps.length) {
    gsap.fromTo(
      steps,
      { opacity: 0, x: -30, y: 20 },
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: ".steps", start: "top 88%" },
      }
    );

    steps.forEach((step, i) => {
      const num = step.querySelector(".step-num");
      if (!num) return;
      gsap.fromTo(
        num,
        { scale: 0.6, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          delay: 0.1 * i,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: step, start: "top 90%" },
        }
      );
    });
  }

  // Enrolment flow — autoplay process animation (not scroll scrub)
  const processRoot = document.querySelector("#enrolmentProcess");
  const processFill = processRoot?.querySelector(".process-fill");
  const processLabels = processRoot
    ? Array.from(processRoot.querySelectorAll(".process-labels span"))
    : [];

  if (processFill && processLabels.length) {
    const setActive = (index) => {
      processLabels.forEach((label, i) => {
        label.classList.toggle("is-active", i === index);
      });
    };

    gsap.set(processFill, { scaleX: 0 });
    setActive(0);

    const playProcess = () => {
      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 0.55,
      });

      tl.to(processFill, {
        scaleX: 1 / 3,
        duration: 1.05,
        ease: "power2.inOut",
        onStart: () => setActive(0),
      })
        .to(processFill, {
          scaleX: 2 / 3,
          duration: 1.05,
          ease: "power2.inOut",
          onStart: () => setActive(1),
        })
        .to(processFill, {
          scaleX: 1,
          duration: 1.05,
          ease: "power2.inOut",
          onStart: () => setActive(2),
        })
        .to({}, { duration: 0.7 })
        .to(processFill, {
          scaleX: 0,
          duration: 0.45,
          ease: "power1.in",
          onStart: () => setActive(0),
        });
    };

    ScrollTrigger.create({
      trigger: processRoot,
      start: "top 90%",
      once: true,
      onEnter: playProcess,
    });
  }

  gsap.utils.toArray(".region-card").forEach((card, i) => {
    gsap.fromTo(
      card,
      { opacity: 0, x: i % 2 === 0 ? -40 : 40, y: 24 },
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: card, start: "top 90%" },
      }
    );
  });

  gsap.utils.toArray(".photo-banner").forEach((banner) => {
    gsap.fromTo(
      banner,
      { opacity: 0, x: -30, y: 20 },
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: banner, start: "top 92%" },
      }
    );
  });

  const countryCards = gsap.utils.toArray(".country-card");
  if (countryCards.length) {
    gsap.fromTo(
      countryCards,
      { opacity: 0, x: -36, y: 24 },
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: ".country-grid", start: "top 90%" },
      }
    );
  }

  document.querySelectorAll(".country-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 6;
      const y = ((e.clientY - r.top) / r.height - 0.5) * -6;
      card.style.transform = `perspective(900px) rotateY(${x}deg) rotateX(${y}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  gsap.fromTo(
    ".nav-cta",
    { scale: 1 },
    { scale: 1.04, duration: 0.7, yoyo: true, repeat: 1, ease: "power1.inOut", delay: 1.2 }
  );

  ScrollTrigger.refresh();
})();
