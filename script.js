function applySiteConfig() {
  const cfg = window.GYM_SITE_CONFIG;
  if (!cfg) return;
  document.documentElement.style.setProperty("--accent", cfg.accentColor);
  document.querySelectorAll("[data-brand-name]").forEach((el) => {
    el.textContent = cfg.brandName;
  });
  document.querySelectorAll("[data-brand-short]").forEach((el) => {
    el.textContent = cfg.brandShort;
  });
  document.querySelectorAll("[data-brand-sub]").forEach((el) => {
    el.textContent = cfg.brandTagline;
  });
  const badgeEl = document.getElementById("hero-badge-text");
  if (badgeEl) badgeEl.textContent = cfg.heroBadge;

  const contactLink = document.getElementById("contact-email-link");
  const footerLink = document.getElementById("footer-email-link");
  if (contactLink && cfg.contactEmail) {
    contactLink.textContent = cfg.contactEmail;
    contactLink.href = `mailto:${cfg.contactEmail}`;
  }
  if (footerLink && cfg.contactEmail) {
    footerLink.textContent = cfg.contactEmail;
    footerLink.href = `mailto:${cfg.contactEmail}`;
  }
}

// Scroll-Scrubbed Real Studio Photo Sequence:
// Phase 0 (0.00 - 0.36): Dumbbell curl close-up with kinetic zoom-in
// Phase 1 (0.36 - 0.72): Camera pull-back stepping away from rack
// Phase 2 (0.72 - 1.00): Classic Physique / Bodybuilder stance reveal
function initScrollPhotoMotion() {
  const section = document.getElementById("motion");
  const fCurl = document.getElementById("frame-curl");
  const fStep = document.getElementById("frame-stepback");
  const fPose = document.getElementById("frame-pose");
  const fillEl = document.getElementById("scrub-fill");
  const pctEl = document.getElementById("scrub-pct");
  const phaseLabelEl = document.getElementById("stage-phase-label");
  const phaseButtons = document.querySelectorAll(".phase-item[data-phase]");
  if (!section || !fCurl || !fStep || !fPose) return;

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function smoothstep(e0, e1, x) {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  let targetP = 0;
  let currentP = 0;

  function onScroll() {
    const rect = section.getBoundingClientRect();
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    targetP = clamp01(-rect.top / scrollable);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  phaseButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.phase);
      const targets = [0.14, 0.54, 0.9];
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const top = section.offsetTop + targets[idx] * scrollable;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });

  function render() {
    currentP += (targetP - currentP) * 0.12;
    const p = currentP;

    const toStep = smoothstep(0.28, 0.46, p);
    const toPose = smoothstep(0.62, 0.82, p);

    const opCurl = 1 - toStep;
    const opStep = toStep * (1 - toPose);
    const opPose = toPose;

    const scaleCurl = lerp(1.24, 1.08, smoothstep(0, 0.42, p));
    const yCurl = Math.sin(p * Math.PI * 3) * -6;
    fCurl.style.opacity = opCurl.toFixed(3);
    fCurl.style.transform = `scale(${scaleCurl.toFixed(3)}) translateY(${yCurl.toFixed(1)}px)`;

    const scaleStep = lerp(1.18, 1.02, smoothstep(0.32, 0.76, p));
    fStep.style.opacity = opStep.toFixed(3);
    fStep.style.transform = `scale(${scaleStep.toFixed(3)})`;

    const scalePose = lerp(1.14, 1.0, smoothstep(0.64, 1.0, p));
    fPose.style.opacity = opPose.toFixed(3);
    fPose.style.transform = `scale(${scalePose.toFixed(3)})`;

    const pct = Math.round(p * 100);
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (pctEl) pctEl.textContent = `${pct}%`;

    const activeIdx = p < 0.36 ? 0 : p < 0.72 ? 1 : 2;
    phaseButtons.forEach((btn, idx) => btn.classList.toggle("active", idx === activeIdx));

    if (phaseLabelEl) {
      const labels = [
        "<strong>Phase 01:</strong> Dumbbell Curl",
        "<strong>Phase 02:</strong> Stepping Back",
        "<strong>Phase 03:</strong> Bodybuilder Pose",
      ];
      phaseLabelEl.innerHTML = labels[activeIdx];
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

// Smooth Hero Parallax & Progress Bar
function initScrollChoreography() {
  const progressBar = document.getElementById("scroll-progress");
  const heroBgImg = document.getElementById("hero-bg-img");

  window.addEventListener("scroll", () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;
    if (heroBgImg && window.scrollY < window.innerHeight * 1.2) {
      const scale = 1.04 + (window.scrollY / window.innerHeight) * 0.08;
      heroBgImg.style.transform = `scale(${scale.toFixed(3)}) translateY(${(window.scrollY * 0.14).toFixed(1)}px)`;
    }
  }, { passive: true });

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.from(".hero h1, .hero-lead, .hero-cta", {
      y: 20,
      duration: 0.7,
      stagger: 0.08,
      ease: "power3.out",
      clearProps: "transform",
    });

    document.querySelectorAll(".anim-card").forEach((card, idx) => {
      window.gsap.from(card, {
        y: 22,
        duration: 0.55,
        delay: (idx % 4) * 0.05,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: card,
          start: "top 92%",
          once: true,
        },
      });
    });
  }
}

function animateCounters() {
  document.querySelectorAll("[data-count-to]").forEach((el) => {
    const target = Number(el.dataset.countTo);
    const suffix = el.dataset.suffix || "";
    const duration = 900;
    const start = performance.now();

    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(target * eased);
      el.textContent = `${val.toLocaleString()}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  });
}

const toastEl = document.getElementById("toast");
let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3600);
}

// Macro Calculator
const weightInput = document.getElementById("calc-weight");
const heightInput = document.getElementById("calc-height");
const goalSelect = document.getElementById("calc-goal");
const outCalories = document.getElementById("out-calories");
const outProtein = document.getElementById("out-protein");
const outBmi = document.getElementById("out-bmi");

function updateMacros() {
  const weight = Math.max(35, Math.min(220, Number(weightInput.value) || 72));
  const heightCm = Math.max(120, Math.min(230, Number(heightInput.value) || 175));
  const goal = goalSelect.value;

  const baseMaintenance = Math.round(weight * 31.5);
  const goalDelta = goal === "cut" ? -420 : goal === "bulk" ? 320 : 0;
  const calories = baseMaintenance + goalDelta;
  const protein = Math.round(weight * (goal === "cut" ? 2.1 : 1.85));
  const bmi = (weight / Math.pow(heightCm / 100, 2)).toFixed(1);

  outCalories.textContent = `${calories.toLocaleString()} kcal`;
  outProtein.textContent = `${protein} g`;
  outBmi.textContent = bmi;
}

[weightInput, heightInput, goalSelect].forEach((el) => {
  el.addEventListener("input", updateMacros);
});

// Contact Email Handling
const contactForm = document.getElementById("contact-form");
const contactStatus = document.getElementById("contact-status");
const copyEmailBtn = document.getElementById("copy-email-btn");

if (copyEmailBtn) {
  copyEmailBtn.addEventListener("click", async () => {
    const email = (window.GYM_SITE_CONFIG && window.GYM_SITE_CONFIG.contactEmail) || "info@gymdemowebsite.com";
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email} to clipboard.`);
    } catch {
      showToast(`Email: ${email}`);
    }
  });
}

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const cfg = window.GYM_SITE_CONFIG || {};
    const targetEmail = cfg.contactEmail || "info@gymdemowebsite.com";
    const name = document.getElementById("contact-name").value.trim();
    const senderEmail = document.getElementById("contact-sender-email").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (cfg.formEndpoint) {
      contactStatus.textContent = "Sending inquiry...";
      try {
        const res = await fetch(cfg.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name, email: senderEmail, message, to: targetEmail }),
        });
        if (!res.ok) throw new Error("Failed");
        contactForm.reset();
        contactStatus.textContent = `Message sent to ${targetEmail}. We will reply to ${senderEmail}.`;
        showToast("Your email inquiry was sent!");
        return;
      } catch {
        contactStatus.textContent = "Direct endpoint unavailable — opening email draft instead.";
      }
    }

    const subject = encodeURIComponent(`Gym Inquiry from ${name} (${senderEmail})`);
    const body = encodeURIComponent(`Name: ${name}\nReply Email: ${senderEmail}\n\nMessage:\n${message}`);
    window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
    contactStatus.textContent = `Prepared email draft from ${senderEmail} to ${targetEmail}.`;
    showToast(`Opening email to ${targetEmail} from ${senderEmail}.`);
  });
}

// Mobile Menu
const menuBtn = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
menuBtn.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(isOpen));
});
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  });
});

applySiteConfig();
initScrollPhotoMotion();
initScrollChoreography();
animateCounters();
updateMacros();
