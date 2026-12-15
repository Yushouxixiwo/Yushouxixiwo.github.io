/**
 * 120fps GPU-Composited Moodboard Drag Controller
 * Uses translate3d() + requestAnimationFrame during drag (zero layout reflow!)
 * and commits left/top coordinates cleanly on pointer release.
 */

export function initMoodboard(stageAreaEl, resetBtnEl) {
  if (!stageAreaEl) return;

  const cards = Array.from(stageAreaEl.querySelectorAll(".desk-card"));
  if (!cards.length) return;

  let topZ = 12;
  let activeDrag = null;
  let rafId = null;
  const desktopBreakpoint = 860;

  function isDesktop() {
    return window.innerWidth >= desktopBreakpoint;
  }

  function clearInlinePositions() {
    cards.forEach((card) => {
      card.style.left = "";
      card.style.top = "";
      card.style.right = "";
      card.style.bottom = "";
      card.style.zIndex = "";
      card.style.transform = "";
    });
  }

  function renderDragFrame() {
    rafId = null;
    if (!activeDrag) return;
    const { card, currentDx, currentDy, tilt } = activeDrag;
    card.style.transform = `translate3d(${currentDx}px, ${currentDy}px, 0) rotate(${tilt.toFixed(2)}deg) scale(1.02)`;
  }

  function onPointerDown(event) {
    if (!isDesktop()) return;
    if (event.button !== 0) return;
    if (event.target.closest("a, button")) return;

    const card = event.currentTarget;
    const areaRect = stageAreaEl.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    topZ += 1;
    card.style.zIndex = String(topZ);

    const startLeft = cardRect.left - areaRect.left;
    const startTop = cardRect.top - areaRect.top;

    card.style.left = `${startLeft}px`;
    card.style.top = `${startTop}px`;
    card.style.right = "auto";
    card.style.bottom = "auto";
    card.style.transform = "translate3d(0, 0, 0) rotate(0deg) scale(1.02)";
    card.classList.remove("is-resetting");
    card.classList.add("is-dragging");

    activeDrag = {
      card,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      startLeft,
      startTop,
      currentDx: 0,
      currentDy: 0,
      tilt: 0,
      minDx: -startLeft,
      maxDx: Math.max(0, areaRect.width - cardRect.width) - startLeft,
      minDy: -startTop,
      maxDy: Math.max(0, areaRect.height - cardRect.height) - startTop
    };

    card.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function onPointerMove(event) {
    if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;

    const rawDx = event.clientX - activeDrag.startX;
    const rawDy = event.clientY - activeDrag.startY;
    const velocityX = event.clientX - activeDrag.lastX;
    activeDrag.lastX = event.clientX;

    activeDrag.currentDx = Math.min(Math.max(activeDrag.minDx, rawDx), activeDrag.maxDx);
    activeDrag.currentDy = Math.min(Math.max(activeDrag.minDy, rawDy), activeDrag.maxDy);
    activeDrag.tilt = Math.max(-4.5, Math.min(4.5, velocityX * 0.18));

    if (rafId === null) {
      rafId = window.requestAnimationFrame(renderDragFrame);
    }
  }

  function endDrag(event) {
    if (!activeDrag || event.pointerId !== activeDrag.pointerId) return;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }

    const { card, startLeft, startTop, currentDx, currentDy } = activeDrag;
    card.style.left = `${(startLeft + currentDx).toFixed(1)}px`;
    card.style.top = `${(startTop + currentDy).toFixed(1)}px`;
    card.style.transform = "";
    card.classList.remove("is-dragging");

    if (card.hasPointerCapture(event.pointerId)) {
      card.releasePointerCapture(event.pointerId);
    }
    activeDrag = null;
  }

  cards.forEach((card) => {
    card.addEventListener("pointerdown", onPointerDown);
    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerup", endDrag);
    card.addEventListener("pointercancel", endDrag);
  });

  if (resetBtnEl) {
    resetBtnEl.addEventListener("click", () => {
      cards.forEach((card) => card.classList.add("is-resetting"));
      clearInlinePositions();
      topZ = 12;
      window.setTimeout(() => {
        cards.forEach((card) => card.classList.remove("is-resetting"));
      }, 620);
    });
  }

  window.addEventListener("resize", () => {
    if (!isDesktop()) {
      clearInlinePositions();
    }
  });
}
