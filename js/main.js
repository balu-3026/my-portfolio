/**
 * ============================================================================
 * BALU PASUPULETI PORTFOLIO — MAIN INTERACTIONS & ANIMATIONS
 * ============================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  const config = window.PORTFOLIO_CONFIG || {};
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Initialize Lucide Icons
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }

  // 2. Apply Config & Placeholder Bindings
  applyPortfolioConfig(config);
  setupHeroParticles();
  setupPortraitInteraction();

  // 3. Toast Notification System
  const showToast = createToastController();

  // 4. Intercept Placeholder Links Safely
  setupPlaceholderLinks(showToast);

  // 5. Email Copy Interaction
  setupCopyEmail(config.email || "balupasupuleti3026@gmail.com", showToast);

  // 6. Hero Typing Animation
  setupTypingEffect(
    config.typingRoles || ["Full-Stack Developer", "Generative AI Builder"],
    prefersReducedMotion
  );

  // 7. Glass Card Cursor Spotlight
  setupSpotlightCards();

  // 8. Navbar Scroll State, Active Section Spy, Progress Bar, Mobile Drawer
  setupNavigation();

  // 9. GSAP + ScrollTrigger Choreography
  setupAnimations(prefersReducedMotion);

  // 10. Current Footer Year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});

function setupHeroParticles() {
  const effects = document.querySelector(".hero-effects");
  if (!effects || effects.querySelector(".hero-particle-generated")) return;

  const colors = [
    { color: "rgba(0, 212, 255, 0.95)", glow: "rgba(0, 212, 255, 0.72)" },
    { color: "rgba(139, 92, 246, 0.95)", glow: "rgba(139, 92, 246, 0.72)" },
    { color: "rgba(59, 130, 246, 0.95)", glow: "rgba(59, 130, 246, 0.72)" }
  ];
  const sizes = [2, 3, 4, 5, 3, 6];
  const particleCount = 24;
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < particleCount; index += 1) {
    const angle = (index / particleCount) * Math.PI * 2;
    const x = 50 + Math.cos(angle) * 44;
    const y = 50 + Math.sin(angle) * 43;
    const particle = document.createElement("span");
    const color = colors[index % colors.length];

    particle.className = "hero-particle hero-particle-generated";
    particle.setAttribute("aria-hidden", "true");
    particle.dataset.anchorX = String(x);
    particle.dataset.anchorY = String(y);
    particle.style.setProperty("--particle-x", `${x}%`);
    particle.style.setProperty("--particle-y", `${y}%`);
    particle.style.setProperty("--particle-size", `${sizes[index % sizes.length]}px`);
    particle.style.setProperty("--particle-color", color.color);
    particle.style.setProperty("--particle-glow", color.glow);
    particle.style.setProperty("--particle-duration", `${5 + (index % 7) * 0.55}s`);
    particle.style.setProperty("--particle-delay", `${-((index % 8) * 0.4)}s`);
    particle.style.setProperty("--particle-drift-x", `${Math.round(Math.cos(angle) * 10)}px`);
    particle.style.setProperty("--particle-drift-y", `${Math.round(Math.sin(angle) * 12)}px`);
    fragment.appendChild(particle);
  }

  effects.appendChild(fragment);
}

function setupPortraitInteraction() {
  const hoverCapability = window.matchMedia("(hover: hover) and (pointer: fine)");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!hoverCapability.matches) return;

  const stage = document.querySelector(".orbital-stage");
  const visual = document.querySelector(".hero-visual");
  const effects = stage && stage.querySelector(".hero-effects");
  const photo = document.getElementById("profile-photo");
  if (!stage || !visual || !effects || !photo) return;

  const particles = Array.from(effects.querySelectorAll(".hero-particle-generated")).map((element) => ({
    element,
    anchorX: Number(element.dataset.anchorX),
    anchorY: Number(element.dataset.anchorY),
    x: 0,
    y: 0
  }));
  const current = {
    spotlightX: 50,
    spotlightY: 45,
    blueAlpha: 0.1,
    purpleAlpha: 0.08,
    tiltX: 0,
    tiltY: 0
  };
  const target = {
    ...current,
    pointerActive: false,
    pointerX: 0,
    pointerY: 0
  };
  let animationFrame = 0;

  function updateInteraction() {
    animationFrame = 0;
    let needsAnotherFrame = false;
    const ease = (value, destination) => value + (destination - value) * 0.16;

    current.spotlightX = ease(current.spotlightX, target.spotlightX);
    current.spotlightY = ease(current.spotlightY, target.spotlightY);
    current.blueAlpha = ease(current.blueAlpha, target.blueAlpha);
    current.purpleAlpha = ease(current.purpleAlpha, target.purpleAlpha);
    current.tiltX = ease(current.tiltX, target.tiltX);
    current.tiltY = ease(current.tiltY, target.tiltY);

    effects.style.setProperty("--spotlight-x", `${current.spotlightX.toFixed(2)}%`);
    effects.style.setProperty("--spotlight-y", `${current.spotlightY.toFixed(2)}%`);
    effects.style.setProperty("--spotlight-blue-alpha", current.blueAlpha.toFixed(3));
    effects.style.setProperty("--spotlight-purple-alpha", current.purpleAlpha.toFixed(3));
    photo.style.setProperty("--portrait-tilt-x", `${current.tiltX.toFixed(2)}deg`);
    photo.style.setProperty("--portrait-tilt-y", `${current.tiltY.toFixed(2)}deg`);

    const stageRect = stage.getBoundingClientRect();
    const responseRange = Math.min(stageRect.width, stageRect.height) * 0.32;
    particles.forEach((particle) => {
      let targetX = 0;
      let targetY = 0;
      if (target.pointerActive && responseRange > 0) {
        const dx = (particle.anchorX / 100) * stageRect.width - target.pointerX;
        const dy = (particle.anchorY / 100) * stageRect.height - target.pointerY;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < responseRange) {
          const force = ((responseRange - distance) / responseRange) * 7;
          targetX = (dx / distance) * force;
          targetY = (dy / distance) * force;
        }
      }

      particle.x = ease(particle.x, targetX);
      particle.y = ease(particle.y, targetY);
      particle.element.style.setProperty("--particle-response-x", `${particle.x.toFixed(2)}px`);
      particle.element.style.setProperty("--particle-response-y", `${particle.y.toFixed(2)}px`);
      if (Math.abs(particle.x - targetX) > 0.03 || Math.abs(particle.y - targetY) > 0.03) {
        needsAnotherFrame = true;
      }
    });

    if (
      Math.abs(current.spotlightX - target.spotlightX) > 0.02 ||
      Math.abs(current.spotlightY - target.spotlightY) > 0.02 ||
      Math.abs(current.blueAlpha - target.blueAlpha) > 0.002 ||
      Math.abs(current.purpleAlpha - target.purpleAlpha) > 0.002 ||
      Math.abs(current.tiltX - target.tiltX) > 0.02 ||
      Math.abs(current.tiltY - target.tiltY) > 0.02 ||
      needsAnotherFrame
    ) {
      animationFrame = window.requestAnimationFrame(updateInteraction);
    }
  }

  function scheduleUpdate() {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(updateInteraction);
    }
  }

  function resetInteraction() {
    if (!target.pointerActive && !visual.classList.contains("is-interacting")) return;

    target.pointerActive = false;
    target.pointerX = 0;
    target.pointerY = 0;
    target.spotlightX = 50;
    target.spotlightY = 45;
    target.blueAlpha = 0.1;
    target.purpleAlpha = 0.08;
    target.tiltX = 0;
    target.tiltY = 0;
    visual.classList.remove("is-interacting");
    scheduleUpdate();
  }

  stage.addEventListener("pointermove", (event) => {
    if (
      event.pointerType !== "mouse" ||
      motionPreference.matches ||
      !hoverCapability.matches
    ) {
      resetInteraction();
      return;
    }

    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
    const normalizedX = (x / rect.width - 0.5) / 0.58;
    const normalizedY = (y / rect.height - 0.5) / 0.72;
    const proximity = 1 - Math.min(1, Math.hypot(normalizedX, normalizedY));

    target.pointerActive = true;
    target.pointerX = x;
    target.pointerY = y;
    target.spotlightX = (x / rect.width) * 100;
    target.spotlightY = (y / rect.height) * 100;
    target.blueAlpha = 0.12 + proximity * 0.48;
    target.purpleAlpha = 0.1 + proximity * 0.34;
    target.tiltY = (x / rect.width - 0.5) * 13;
    target.tiltX = (0.5 - y / rect.height) * 11;
    visual.classList.add("is-interacting");
    scheduleUpdate();
  }, { passive: true });

  stage.addEventListener("pointerleave", resetInteraction, { passive: true });
  stage.addEventListener("pointercancel", resetInteraction, { passive: true });
  window.addEventListener("blur", resetInteraction);

  const resetIfUnavailable = () => {
    if (motionPreference.matches || !hoverCapability.matches) {
      resetInteraction();
    }
  };
  motionPreference.addEventListener("change", resetIfUnavailable);
  hoverCapability.addEventListener("change", resetIfUnavailable);
}

/**
 * Hydrates replaceable text, profile image, and dynamic links from js/config.js.
 */
function applyPortfolioConfig(config) {
  // Simple text fields via [data-config]
  document.querySelectorAll("[data-config]").forEach((el) => {
    const key = el.getAttribute("data-config");
    if (key && config[key]) {
      el.textContent = config[key];
    }
  });

  // Profile image swap across Hero and About sections if provided in config
  if (config.profileImage && config.profileImage.trim() !== "") {
    const placeholder = document.getElementById("profile-placeholder");
    const photo = document.getElementById("profile-photo");
    if (placeholder && photo) {
      photo.src = config.profileImage;
      photo.classList.remove("is-hidden");
      placeholder.classList.add("is-hidden");
    }
    document.querySelectorAll("[data-profile-img]").forEach((imgEl) => {
      imgEl.setAttribute("src", config.profileImage);
      imgEl.classList.remove("is-hidden");
    });
  }

  // Email mailto bindings
  const email = config.email || "balupasupuleti3026@gmail.com";
  const emailLink = document.getElementById("contact-email-link");
  const mailtoBtn = document.getElementById("contact-mailto-btn");
  const socialEmailIcon = document.getElementById("social-email-icon");

  if (emailLink) {
    emailLink.textContent = email;
    emailLink.href = `mailto:${email}`;
  }
  if (mailtoBtn) {
    mailtoBtn.href = `mailto:${email}?subject=${encodeURIComponent(
      "Campus Placement / Developer Opportunity - Balu Pasupuleti"
    )}`;
  }
  if (socialEmailIcon) {
    socialEmailIcon.href = `mailto:${email}`;
  }

  // Resolve nested link keys like "projects.tourmate.github" or "github"
  document.querySelectorAll("[data-link]").forEach((anchor) => {
    const path = anchor.getAttribute("data-link");
    const url = resolveConfigPath(config, path);
    if (url && url !== "#") {
      anchor.setAttribute("href", url);
      anchor.setAttribute("target", "_blank");
      anchor.setAttribute("rel", "noopener noreferrer");
    }
  });
}

function resolveConfigPath(obj, path) {
  if (!obj || !path) return null;
  return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : null), obj);
}

/**
 * Toast helper for user feedback on copies and placeholder links.
 */
function createToastController() {
  const toastEl = document.getElementById("toast");
  const msgEl = document.getElementById("toast-message");
  let hideTimer = null;

  return function showToast(message) {
    if (!toastEl || !msgEl) return;
    msgEl.textContent = message;
    toastEl.classList.add("is-visible");
    toastEl.setAttribute("aria-hidden", "false");

    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      toastEl.setAttribute("aria-hidden", "true");
    }, 3400);
  };
}

/**
 * Prevents dead jumps on placeholder "#" links and informs the user where to replace them.
 */
function setupPlaceholderLinks(showToast) {
  document.querySelectorAll("[data-link]").forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const href = anchor.getAttribute("href") || "";
      if (href === "#" || href.startsWith("#")) {
        event.preventDefault();
        const label =
          anchor.getAttribute("data-project-name") ||
          anchor.textContent.trim() ||
          "Link";
        showToast(`${label} is a placeholder link — update it easily in js/config.js.`);
      }
    });
  });
}

/**
 * Copies the configured email address to clipboard with tactile UI feedback.
 */
function setupCopyEmail(email, showToast) {
  const copyBtn = document.getElementById("copy-email-btn");
  if (!copyBtn) return;

  copyBtn.addEventListener("click", async () => {
    const labelSpan = copyBtn.querySelector("span");
    try {
      await navigator.clipboard.writeText(email);
      if (labelSpan) labelSpan.textContent = "Copied!";
      showToast(`Copied ${email} to clipboard.`);
      setTimeout(() => {
        if (labelSpan) labelSpan.textContent = "Copy";
      }, 2000);
    } catch {
      showToast(`Email: ${email}`);
    }
  });
}

/**
 * Smooth typewriter loop for Hero developer roles.
 */
function setupTypingEffect(roles, prefersReducedMotion) {
  const target = document.getElementById("typed-role");
  if (!target || !roles.length) return;

  if (prefersReducedMotion) {
    target.textContent = roles[0];
    return;
  }

  let roleIndex = 0;
  let charIndex = roles[0].length;
  let isDeleting = true;

  function tick() {
    const currentRole = roles[roleIndex];

    if (isDeleting) {
      charIndex -= 1;
      target.textContent = currentRole.slice(0, charIndex);
    } else {
      charIndex += 1;
      target.textContent = currentRole.slice(0, charIndex);
    }

    let delay = isDeleting ? 42 : 78;

    if (!isDeleting && charIndex === currentRole.length) {
      isDeleting = true;
      delay = 1800; // Pause on full role
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 360;
    }

    setTimeout(tick, delay);
  }

  setTimeout(tick, 1400);
}

/**
 * Tracks cursor position on .spotlight-card elements for radial glow.
 */
function setupSpotlightCards() {
  const cards = document.querySelectorAll(".spotlight-card");
  cards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    });
  });
}

/**
 * Handles scroll progress bar, navbar glass state, active link spy, and mobile menu.
 */
function setupNavigation() {
  const navbar = document.getElementById("navbar");
  const progressBar = document.getElementById("scroll-progress");
  const mobileToggle = document.getElementById("mobile-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  function closeMobileMenu() {
    if (!mobileToggle || !mobileMenu) return;
    mobileToggle.classList.remove("is-open");
    mobileMenu.classList.remove("is-open");
    mobileToggle.setAttribute("aria-expanded", "false");
    mobileMenu.setAttribute("aria-hidden", "true");
  }

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.toggle("is-open");
      mobileToggle.classList.toggle("is-open", isOpen);
      mobileToggle.setAttribute("aria-expanded", String(isOpen));
      mobileMenu.setAttribute("aria-hidden", String(!isOpen));
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });
  }

  function updateOnScroll() {
    const scrollY = window.scrollY;

    if (navbar) {
      navbar.classList.toggle("scrolled", scrollY > 32);
    }

    if (progressBar) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    }

    // Active nav highlight
    let currentId = "";
    sections.forEach((section) => {
      const top = section.offsetTop - 160;
      const height = section.offsetHeight;
      if (scrollY >= top && scrollY < top + height) {
        currentId = section.getAttribute("id") || "";
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      link.classList.toggle("active", href === `#${currentId}`);
    });
  }

  window.addEventListener("scroll", updateOnScroll, { passive: true });
  updateOnScroll();
}

/**
 * GSAP + ScrollTrigger entrance and staggered reveal animations.
 * Uses gsap.from(..., { immediateRender: false }) so content stays visible if scrolled fast or offline.
 */
function setupAnimations(prefersReducedMotion) {
  if (prefersReducedMotion || typeof window.gsap === "undefined") {
    return;
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  // Hero entrance choreography
  gsap.from(".hero-anim", {
    y: 28,
    opacity: 0,
    duration: 0.85,
    stagger: 0.1,
    ease: "power3.out",
    clearProps: "transform,opacity"
  });

  gsap.from("#profile-photo", {
    y: 22,
    opacity: 0,
    duration: 1,
    delay: 0.18,
    ease: "power3.out",
    clearProps: "transform,opacity"
  });

  if (!ScrollTrigger) return;

  // Generic section headers & Bento cards reveal
  document.querySelectorAll(".reveal-up").forEach((el) => {
    gsap.from(el, {
      y: 34,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      immediateRender: false,
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: el,
        start: "top 86%",
        once: true
      }
    });
  });

  // Staggered Project Cards reveal
  gsap.from(".project-card", {
    y: 42,
    opacity: 0,
    duration: 0.8,
    stagger: 0.16,
    ease: "power3.out",
    immediateRender: false,
    clearProps: "transform,opacity",
    scrollTrigger: {
      trigger: ".projects-grid",
      start: "top 84%",
      once: true
    }
  });
}
