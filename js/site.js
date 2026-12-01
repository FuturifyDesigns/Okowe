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

  function setupCarousel(trackSelector, captionSelector, interval = 3200) {
    const track = document.querySelector(trackSelector);
    if (!track) return;
    const slides = Array.from(track.querySelectorAll("img"));
    if (!slides.length) return;
    const caption = captionSelector ? document.querySelector(captionSelector) : null;
    let index = 0;

    gsap.set(slides, { opacity: 0, scale: 1.03 });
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
        { opacity: 0, scale: 1.03 }
      );
      gsap
        .timeline()
        .to(prev, { opacity: 0, scale: 1.05, duration: 0.55, ease: "power2.inOut" }, 0)
        .fromTo(
          next,
          { opacity: 0, scale: 1.06 },
          { opacity: 1, scale: 1, duration: 0.7, ease: "power2.out" },
          0.08
        );
      if (caption) {
        caption.textContent = next.dataset.label || "";
      }
    }, interval);
  }

  if (typeof gsap === "undefined") return;

  setupCarousel("#screenTrack", "#screenCaption", 3000);
  setupCarousel("#showcaseTrack", null, 3600);

  if (typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray(".reveal").forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%" },
        }
      );
    });

    gsap.utils.toArray(".reveal-phone").forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 92%" },
        }
      );
    });

    const heroBits = gsap.utils.toArray(".hero .reveal, .hero .reveal-phone, .page-hero .reveal");
    if (heroBits.length) {
      gsap.fromTo(
        heroBits,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.75, stagger: 0.08, ease: "power2.out", delay: 0.05 }
      );
    }

    gsap.utils.toArray(".f-card").forEach((card) => {
      gsap.from(card, {
        y: 36,
        opacity: 0,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: { trigger: card, start: "top 88%" },
      });
    });
  }
})();
