/**
 * Soft Painterly Cloud Canvas Engine
 * Renders layered pastel drifting sky clouds (sunset apricot, rose mist, sky cerulean)
 */

export function createCloudCanvas(canvasEl, options = {}) {
  if (!canvasEl) return { start() {}, stop() {}, resize() {} };

  const ctx = canvasEl.getContext("2d");
  if (!ctx) return { start() {}, stop() {}, resize() {} };

  const intensity = options.intensity ?? 1;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let rafId = null;
  let running = false;
  let time = 0;

  const puffs = [
    { x: 0.18, y: 0.28, r: 0.45, vx: 0.008, vy: 0.003, color: [91, 44, 130, 0.44 * intensity] },
    { x: 0.56, y: 0.24, r: 0.48, vx: -0.006, vy: 0.004, color: [185, 166, 201, 0.8 * intensity] },
    { x: 0.82, y: 0.48, r: 0.44, vx: -0.007, vy: -0.003, color: [102, 123, 110, 0.44 * intensity] },
    { x: 0.36, y: 0.68, r: 0.52, vx: 0.005, vy: -0.004, color: [235, 234, 236, 0.92 * intensity] },
    { x: 0.68, y: 0.78, r: 0.46, vx: 0.004, vy: 0.003, color: [148, 168, 156, 0.46 * intensity] },
    { x: 0.22, y: 0.82, r: 0.38, vx: -0.004, vy: 0.002, color: [167, 138, 198, 0.62 * intensity] }
  ];

  function resize() {
    const rect = canvasEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvasEl.width = Math.round(width * dpr);
    canvasEl.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFrame();
  }

  function drawFrame() {
    if (!width || !height) return;

    // Base lavender-to-pine sky wash
    const sky = ctx.createLinearGradient(0, 0, width, height);
    sky.addColorStop(0, "#d7cae4");
    sky.addColorStop(0.52, "#ebe9ea");
    sky.addColorStop(1, "#ced9d2");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const baseScale = Math.max(width, height);

    for (let i = 0; i < puffs.length; i += 1) {
      const p = puffs[i];
      const cx = (p.x + Math.sin(time * (0.4 + i * 0.07) + i) * 0.09) * width;
      const cy = (p.y + Math.cos(time * (0.35 + i * 0.05) + i * 1.3) * 0.08) * height;
      const radius = p.r * baseScale;

      const grad = ctx.createRadialGradient(cx, cy, radius * 0.06, cx, cy, radius);
      const [r, g, b, a] = p.color;
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${a})`);
      grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${a * 0.45})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft bright cloud crest highlight
    const highlight = ctx.createRadialGradient(
      width * 0.5,
      height * 0.46,
      10,
      width * 0.5,
      height * 0.46,
      baseScale * 0.42
    );
    highlight.addColorStop(0, `rgba(255, 255, 255, ${0.42 * intensity})`);
    highlight.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = highlight;
    ctx.fillRect(0, 0, width, height);
  }

  function tick() {
    if (!running) return;
    time += 0.009;
    drawFrame();
    rafId = window.requestAnimationFrame(tick);
  }

  function start() {
    resize();
    if (prefersReducedMotion || running) return;
    running = true;
    rafId = window.requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  return { start, stop, resize };
}
