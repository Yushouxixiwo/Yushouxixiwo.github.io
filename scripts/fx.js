/**
 * Entrance Boot Sequence & Nano Banana Latent-Diffusion Image Reveal FX
 */

const BOOT_STEPS = [
  "BOOT // PERSONAL_ARCHIVE.SYS",
  "MOUNT // CREATIVE_KERNEL_V3",
  "DIFFUSE // LATENT_VISUAL_ASSETS",
  "READY // RENDERING 60FPS"
];

export function createNanoBananaVeilHTML() {
  return `
    <div class="nb-veil" aria-hidden="true">
      <div class="nb-aura nb-aura--1"></div>
      <div class="nb-aura nb-aura--2"></div>
      <div class="nb-aura nb-aura--3"></div>
      <div class="nb-noise"></div>
      <div class="nb-sweep"></div>
      <div class="nb-sparkles">
        <span class="nb-spark nb-spark--1">✦</span>
        <span class="nb-spark nb-spark--2">✧</span>
        <span class="nb-spark nb-spark--3">✦</span>
      </div>
      <span class="nb-badge">✦ GENERATING</span>
    </div>
  `;
}

export function initFXController({ monogram = "御", name = "御手洗洗我", avatarUrl = "" } = {}) {
  const loaderEl = document.getElementById("intro-loader");
  const pctEl = document.getElementById("loader-pct");
  const barEl = document.getElementById("loader-bar-fill");
  const statusEl = document.getElementById("loader-status");
  const monoEl = document.getElementById("loader-monogram");
  const nameEl = document.getElementById("loader-name");

  if (monoEl) {
    if (avatarUrl) {
      monoEl.classList.add("has-avatar");
      monoEl.innerHTML = `<img src="${avatarUrl}" alt="${name}" class="badge-avatar-img" />`;
    } else {
      monoEl.textContent = monogram;
    }
  }
  if (nameEl) nameEl.textContent = name;

  let revealObserver = null;
  let activeTimers = [];
  let introRaf = null;

  function clearTimers() {
    activeTimers.forEach((id) => window.clearTimeout(id));
    activeTimers = [];
    if (introRaf !== null) {
      window.cancelAnimationFrame(introRaf);
      introRaf = null;
    }
  }

  function scheduleReveal(target, delayMs = 750) {
    if (!target || target.dataset.nbState === "done") return;
    target.dataset.nbState = "resolving";

    const img = target.querySelector("img");
    const finalize = () => {
      const t = window.setTimeout(() => {
        target.classList.remove("is-loading");
        target.classList.add("is-revealed");
        target.dataset.nbState = "done";
      }, delayMs);
      activeTimers.push(t);
    };

    if (img && !img.complete) {
      img.addEventListener("load", finalize, { once: true });
      img.addEventListener("error", finalize, { once: true });
    } else {
      finalize();
    }
  }

  function observeNanoBananaReveals(container = document, baseDelay = 680) {
    const targets = Array.from(container.querySelectorAll(".nb-reveal"));
    if (!targets.length) return;

    // Ensure every target starts in loading shimmer state
    targets.forEach((el) => {
      if (!el.querySelector(".nb-veil")) {
        el.insertAdjacentHTML("beforeend", createNanoBananaVeilHTML());
      }
      el.classList.remove("is-revealed");
      el.classList.add("is-loading");
      el.dataset.nbState = "waiting";
    });

    if (revealObserver) {
      revealObserver.disconnect();
    }

    if ("IntersectionObserver" in window) {
      let visibleBatchIndex = 0;
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.target.dataset.nbState === "waiting") {
              const stagger = (visibleBatchIndex % 5) * 180;
              visibleBatchIndex += 1;
              scheduleReveal(entry.target, baseDelay + stagger);
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      targets.forEach((el) => revealObserver.observe(el));
    } else {
      targets.forEach((el, idx) => scheduleReveal(el, baseDelay + idx * 180));
    }
  }

  function triggerHeroEntrance() {
    document.body.classList.remove("is-entered");
    // Force reflow so replay restarts CSS transitions cleanly
    void document.body.offsetWidth;
    document.body.classList.add("is-entered");
  }

  function runIntroSequence({ skipLoader = false } = {}) {
    clearTimers();

    if (skipLoader || !loaderEl) {
      if (loaderEl) {
        loaderEl.classList.add("is-hidden");
        loaderEl.setAttribute("aria-hidden", "true");
      }
      triggerHeroEntrance();
      observeNanoBananaReveals(document, 620);
      return;
    }

    // Reset all revealables to glowing Nano Banana shimmer before curtain lifts
    document.querySelectorAll(".nb-reveal").forEach((el) => {
      el.classList.remove("is-revealed");
      el.classList.add("is-loading");
      el.dataset.nbState = "waiting";
    });

    document.body.classList.remove("is-entered");
    loaderEl.classList.remove("is-exiting", "is-hidden");
    loaderEl.setAttribute("aria-hidden", "false");

    const duration = 1220;
    const startTime = performance.now();

    const finishLoader = () => {
      if (introRaf !== null) {
        window.cancelAnimationFrame(introRaf);
        introRaf = null;
      }
      if (pctEl) pctEl.textContent = "100%";
      if (barEl) barEl.style.width = "100%";
      if (statusEl) statusEl.textContent = BOOT_STEPS[BOOT_STEPS.length - 1];

      loaderEl.classList.add("is-exiting");
      triggerHeroEntrance();

      // Start Nano Banana materialization slightly after curtain opens so user sees the shimmer resolve
      const revealTimer = window.setTimeout(() => {
        observeNanoBananaReveals(document, 720);
      }, 220);
      activeTimers.push(revealTimer);

      const hideTimer = window.setTimeout(() => {
        loaderEl.classList.add("is-hidden");
        loaderEl.setAttribute("aria-hidden", "true");
      }, 720);
      activeTimers.push(hideTimer);
    };

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth ease-out curve
      const eased = 1 - Math.pow(1 - t, 3);
      const pct = Math.min(99, Math.floor(eased * 100));

      if (pctEl) pctEl.textContent = `${String(pct).padStart(2, "0")}%`;
      if (barEl) barEl.style.width = `${pct}%`;
      if (statusEl) {
        const idx = Math.min(BOOT_STEPS.length - 1, Math.floor(t * BOOT_STEPS.length));
        statusEl.textContent = BOOT_STEPS[idx];
      }

      if (t < 1) {
        introRaf = window.requestAnimationFrame(step);
      } else {
        finishLoader();
      }
    };

    // Allow clicking loader to skip immediately
    loaderEl.onclick = finishLoader;
    introRaf = window.requestAnimationFrame(step);
  }

  return {
    runIntroSequence,
    observeNanoBananaReveals,
    replayAllFX: () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      runIntroSequence({ skipLoader: false });
    }
  };
}
