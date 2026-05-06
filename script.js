/**
 * サイト共通のインタラクション（静的1ページ想定）
 * 挙動・数値・文言は従来実装と同一に保つ。
 */

// --- DOM ---------------------------------------------------------------------

const root = document.body;
const menuButton = document.querySelector(".menu-toggle");
const themeButton = document.querySelector(".theme-toggle");
const heroBg = document.querySelector(".hero__bg");
const motionButtons = document.querySelectorAll(".button, .outline-link, .pill-link");

// --- 定数（元コードのマジックナンバー／文言をそのまま保持） ------------------------

const REVEAL_THRESHOLD = 0.16;
const REVEAL_DELAY_STEP_MS = 45;
const REVEAL_DELAY_MAX_MS = 360;

const COUNT_THRESHOLD = 0.7;
const COUNT_DURATION_MS = 900;

const SCROLL_SCROLLED_CLASS_THRESHOLD_PX = 4;
const HERO_PARALLAX_SCROLL_FACTOR = 0.08;
const HERO_PARALLAX_SCALE = 1.035;

const BUTTON_TILT_X_FACTOR = 0.12;
const BUTTON_TILT_Y_FACTOR = 0.18;

const MENU_ARIA_LABEL_OPEN = "メニューを開く";
const MENU_ARIA_LABEL_CLOSE = "メニューを閉じる";

// --- ユーティリティ -----------------------------------------------------------

/**
 * モバイルメニューを閉じ、トグルボタンのARIAを既定状態へ戻す。
 * Esc / アンカー移動の双方から呼ぶ。
 */
const closeMenu = () => {
  root.classList.remove("is-menu-open");
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.setAttribute("aria-label", MENU_ARIA_LABEL_OPEN);
};

// --- 機能ごとの初期化 ---------------------------------------------------------

const initRevealAnimations = () => {
  const revealTargets = document.querySelectorAll("[data-reveal]");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: REVEAL_THRESHOLD }
  );

  revealTargets.forEach((target, index) => {
    target.style.transitionDelay = `${Math.min(index * REVEAL_DELAY_STEP_MS, REVEAL_DELAY_MAX_MS)}ms`;
    revealObserver.observe(target);
  });
};

const initStatCounters = () => {
  const counters = document.querySelectorAll("[data-count]");
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const element = entry.target;
        const target = Number(element.dataset.count);
        const duration = COUNT_DURATION_MS;
        const start = performance.now();

        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          element.textContent = Math.round(target * eased);

          if (progress < 1) {
            requestAnimationFrame(tick);
          }
        };

        requestAnimationFrame(tick);
        countObserver.unobserve(element);
      });
    },
    { threshold: COUNT_THRESHOLD }
  );

  counters.forEach((counter) => countObserver.observe(counter));
};

const initThemeToggle = () => {
  themeButton?.addEventListener("click", () => {
    root.classList.toggle("is-dark");
  });
};

const initMobileMenu = () => {
  menuButton?.addEventListener("click", () => {
    const isOpen = root.classList.toggle("is-menu-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? MENU_ARIA_LABEL_CLOSE : MENU_ARIA_LABEL_OPEN);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeMenu();
  });
};

const initButtonMotion = () => {
  motionButtons.forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * BUTTON_TILT_X_FACTOR;
      const y = (event.clientY - rect.top - rect.height / 2) * BUTTON_TILT_Y_FACTOR;
      button.style.setProperty("--btn-x", `${x.toFixed(1)}px`);
      button.style.setProperty("--btn-y", `${y.toFixed(1)}px`);
    });

    button.addEventListener("pointerleave", () => {
      button.style.setProperty("--btn-x", "0px");
      button.style.setProperty("--btn-y", "0px");
      button.classList.remove("is-pressed");
    });

    button.addEventListener("pointerdown", () => {
      button.classList.add("is-pressed");
    });

    button.addEventListener("pointerup", () => {
      button.classList.remove("is-pressed");
    });
  });
};

const initScrollEffects = () => {
  const updateScrollState = () => {
    if (window.scrollY > SCROLL_SCROLLED_CLASS_THRESHOLD_PX) {
      root.classList.add("is-scrolled");
    } else {
      root.classList.remove("is-scrolled");
    }
  };

  updateScrollState();

  window.addEventListener(
    "scroll",
    () => {
      updateScrollState();
      if (!heroBg) return;
      const offset = window.scrollY * HERO_PARALLAX_SCROLL_FACTOR;
      heroBg.style.transform = `translate3d(0, ${offset}px, 0) scale(${HERO_PARALLAX_SCALE})`;
    },
    { passive: true }
  );
};

const initTestimonialSlider = () => {
  const testimonialSlider = document.querySelector(".testimonial-slider");
  const testimonialTrack = testimonialSlider?.querySelector(".testimonial-track");
  const testimonialCards = testimonialTrack?.querySelectorAll(".testimonial-card") ?? [];
  const testimonialPrev = testimonialSlider?.querySelector(".testimonial-arrow--prev");
  const testimonialNext = testimonialSlider?.querySelector(".testimonial-arrow--next");

  if (!testimonialSlider || !testimonialTrack || !testimonialCards.length) return;

  const total = testimonialCards.length;

  if (total <= 1) {
    testimonialSlider.dataset.single = "true";
  }

  let currentIndex = 0;

  const updateTestimonial = () => {
    testimonialTrack.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
    testimonialCards.forEach((card, index) => {
      card.setAttribute("aria-hidden", index === currentIndex ? "false" : "true");
    });
  };

  const pulse = (button) => {
    if (!button) return;
    button.classList.remove("is-pulsing");
    void button.offsetWidth;
    button.classList.add("is-pulsing");
    button.addEventListener("animationend", () => button.classList.remove("is-pulsing"), {
      once: true,
    });
  };

  testimonialPrev?.addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + total) % total;
    updateTestimonial();
    pulse(testimonialPrev);
  });

  testimonialNext?.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % total;
    updateTestimonial();
    pulse(testimonialNext);
  });

  document.addEventListener("keydown", (event) => {
    if (
      !testimonialSlider.matches(":hover") &&
      document.activeElement !== testimonialPrev &&
      document.activeElement !== testimonialNext
    ) {
      return;
    }
    if (event.key === "ArrowLeft") {
      testimonialPrev?.click();
    } else if (event.key === "ArrowRight") {
      testimonialNext?.click();
    }
  });

  updateTestimonial();
};

const initInPageAnchorLinks = () => {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;

      const target = document.querySelector(id);
      if (!target) return;

      event.preventDefault();
      closeMenu();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
};

const initBlogArticleWebpFallback = () => {
  const normalizeBlogArticleSrc = (src) => {
    if (typeof src !== "string") return src;
    if (!src.includes("assets/blog-articles/")) return src;
    return src.replace(/\.png(\?.*)?$/i, ".webp$1");
  };

  document.querySelectorAll('img[src*="assets/blog-articles/"]').forEach((img) => {
    const current = img.getAttribute("src");
    const normalized = normalizeBlogArticleSrc(current);
    if (normalized && normalized !== current) {
      img.setAttribute("src", normalized);
    }
  });
};

// --- 起動 --------------------------------------------------------------------

initRevealAnimations();
initStatCounters();
initThemeToggle();
initMobileMenu();
initButtonMotion();
initScrollEffects();
initTestimonialSlider();
initInPageAnchorLinks();
initBlogArticleWebpFallback();
