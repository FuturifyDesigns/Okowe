(() => {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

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

  // Card hover tilt (works without GSAP)
  document.querySelectorAll(".f-card, .step, .region-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 8;
      const y = ((e.clientY - r.top) / r.height - 0.5) * -8;
      card.style.transform = `perspective(800px) rotateY(${x}deg) rotateX(${y}deg) translateY(-4px)`;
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

  // Immediate hero / page hero entrance
  const intro = gsap.utils.toArray(
    ".hero .reveal, .hero .reveal-phone, .page-hero .reveal, .coming-soon.reveal, .coming-soon .reveal"
  );
  if (intro.length) {
    gsap.fromTo(
      intro,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", clearProps: "transform" }
    );
  }

  // Scroll reveals (skip already handled intro nodes)
  const introSet = new Set(intro);
  gsap.utils.toArray(".reveal, .reveal-phone").forEach((el) => {
    if (introSet.has(el)) return;
    if (
      el.classList.contains("f-card") ||
      el.classList.contains("step") ||
      el.classList.contains("region-card") ||
      el.classList.contains("photo-banner") ||
      el.classList.contains("coming-soon")
    ) {
      return;
    }
    gsap.fromTo(
      el,
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 92%",
          toggleActions: "play none none none",
        },
      }
    );
  });

  // Feature / content cards stagger
  document.querySelectorAll(".feature-cards").forEach((grid) => {
    const cards = grid.querySelectorAll(".f-card");
    gsap.fromTo(
      cards,
      { opacity: 0, y: 40, scale: 0.97 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: grid,
          start: "top 88%",
          toggleActions: "play none none none",
        },
      }
    );
  });

  // Process steps with numbered fill animation
  const steps = gsap.utils.toArray(".step");
  if (steps.length) {
    gsap.fromTo(
      steps,
      { opacity: 0, y: 36 },
      {
        opacity: 1,
        y: 0,
        duration: 0.65,
        stagger: 0.15,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: ".steps", start: "top 85%" },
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

  // Process progress bar on how page
  const process = document.querySelector(".process-track");
  if (process) {
    gsap.fromTo(
      ".process-fill",
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: process,
          start: "top 80%",
          end: "bottom 40%",
          scrub: true,
        },
      }
    );
  }

  // Region cards
  gsap.utils.toArray(".region-card").forEach((card) => {
    gsap.fromTo(
      card,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: card, start: "top 90%" },
      }
    );
  });

  // Photo banner parallax-ish reveal
  gsap.utils.toArray(".photo-banner").forEach((banner) => {
    gsap.fromTo(
      banner,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: banner, start: "top 90%" },
      }
    );
  });

  // Country cards on regions page
  const countryCards = gsap.utils.toArray(".country-card");
  if (countryCards.length) {
    gsap.fromTo(
      countryCards,
      { opacity: 0, y: 36 },
      {
        opacity: 1,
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

  // Nav CTA pulse once
  gsap.fromTo(
    ".nav-cta",
    { scale: 1 },
    { scale: 1.04, duration: 0.7, yoyo: true, repeat: 1, ease: "power1.inOut", delay: 1.2 }
  );
})();
