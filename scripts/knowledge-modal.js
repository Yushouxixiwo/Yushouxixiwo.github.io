import { OPERATOR_MATH_TOPICS, ROOFLINE_CHEATSHEET } from "../data/operator-math.js";
import { KERNEL_PLAYBOOK_ITEMS } from "../data/operator-playbook.js";
import { TILING_PIPELINE_ITEMS } from "../data/operator-tiling.js";

const MASTERY_STORAGE_KEY = "operator-math-mastery-v1";
const STEP_CHECK_STORAGE_KEY = "operator-step-checks-v1";

const SHORT_MATH_LABELS = [
  "矩阵乘与外积",
  "指数对数LSE",
  "递推Chunk展开",
  "分块Tiling",
  "结合律Scan",
  "浮点稳定性",
  "下三角求逆",
  "矩阵求导重算",
  "低秩分解MLA"
];

const SHORT_STAGE_LABELS = [
  "契约建锚",
  "代数分治",
  "片上对齐",
  "全域扫雷",
  "ABBA终验"
];

const ROOFLINE_PRESETS = [
  { label: "GEMM 4096³", flopsG: 137.4, bytesMB: 100.6, peakTflops: 280, hbmBwGBs: 1600 },
  { label: "Decode GEMV", flopsG: 0.034, bytesMB: 33.5, peakTflops: 280, hbmBwGBs: 1600 },
  { label: "FlashAttention", flopsG: 68.7, bytesMB: 168, peakTflops: 280, hbmBwGBs: 1600 },
  { label: "MLA Decode", flopsG: 12.8, bytesMB: 64, peakTflops: 280, hbmBwGBs: 1600 }
];

function loadSet(key) {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveSet(key, set) {
  try {
    window.localStorage.setItem(key, JSON.stringify(Array.from(set)));
  } catch {
    // Ignore storage quota errors
  }
}

export function createKnowledgeHub() {
  const backdrop = document.getElementById("kb-modal");
  const contentEl = document.getElementById("kb-modal-content");
  const closeBtn = document.getElementById("kb-modal-close");

  if (!backdrop || !contentEl) {
    return {
      openOperatorMathHub() {},
      openRooflineModal() {},
      openPlaybookModal() {},
      openTilingModal() {},
      getMasteredCount: () => 0
    };
  }

  // Hide legacy floating close btn because our 3D Deck has an integrated studio header close pill
  if (closeBtn) closeBtn.style.display = "none";

  let masterySet = loadSet(MASTERY_STORAGE_KEY);
  let checkedSteps = loadSet(STEP_CHECK_STORAGE_KEY);
  let currentMode = "playbook"; // "playbook" | "tiling" | "math" | "roofline"
  let activePriority = "ALL";
  let activeTopicId = OPERATOR_MATH_TOPICS[0].id;
  let activePlaybookId = KERNEL_PLAYBOOK_ITEMS[0].id;
  let activeTilingId = TILING_PIPELINE_ITEMS[0].id;
  let rooflineState = { ...ROOFLINE_CHEATSHEET.defaults };
  let flipDirection = "next"; // "next" | "prev" | "none"
  let lastFocused = null;

  function isOpen() {
    return backdrop.classList.contains("is-open");
  }

  function openBackdrop() {
    lastFocused = document.activeElement;
    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.classList.add("has-deck-open");
    document.body.style.overflow = "hidden";
    const internalClose = document.getElementById("deck-close-btn");
    if (internalClose) internalClose.focus();
  }

  function closeBackdrop() {
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.classList.remove("has-deck-open");
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeBackdrop();
  });

  function getActiveDeckItems() {
    if (currentMode === "playbook") return KERNEL_PLAYBOOK_ITEMS;
    if (currentMode === "tiling") return TILING_PIPELINE_ITEMS;
    if (currentMode === "math") {
      return activePriority === "ALL"
        ? OPERATOR_MATH_TOPICS
        : OPERATOR_MATH_TOPICS.filter((t) => t.priority === activePriority);
    }
    return [];
  }

  function getActiveCardId() {
    if (currentMode === "playbook") return activePlaybookId;
    if (currentMode === "tiling") return activeTilingId;
    return activeTopicId;
  }

  function setActiveCardId(id) {
    if (currentMode === "playbook") activePlaybookId = id;
    else if (currentMode === "tiling") activeTilingId = id;
    else activeTopicId = id;
  }

  function navigateDeckBy(delta) {
    if (currentMode === "roofline") return;
    const items = getActiveDeckItems();
    if (!items.length) return;
    const activeId = getActiveCardId();
    const idx = items.findIndex((x) => x.id === activeId);
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    flipDirection = delta >= 0 ? "next" : "prev";
    setActiveCardId(items[nextIdx].id);
    renderStudio();
  }

  document.addEventListener("keydown", (e) => {
    if (!isOpen()) return;
    if (e.key === "Escape") {
      closeBackdrop();
      return;
    }
    if (e.target.closest("input, textarea")) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      navigateDeckBy(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      navigateDeckBy(-1);
    } else if (/^[1-9]$/.test(e.key) && currentMode !== "roofline") {
      const items = getActiveDeckItems();
      const targetIdx = Number(e.key) - 1;
      if (items[targetIdx]) {
        const curId = getActiveCardId();
        const curIdx = items.findIndex((x) => x.id === curId);
        flipDirection = targetIdx >= curIdx ? "next" : "prev";
        setActiveCardId(items[targetIdx].id);
        renderStudio();
      }
    }
  });

  /* ========================================================================
     Unified Studio Header Bar
     ======================================================================== */

  function buildTopBarHTML() {
    const masteredCount = masterySet.size;
    return `
      <header class="deck-topbar">
        <div class="deck-mode-tabs" role="tablist" aria-label="工作台模式切换">
          <button type="button" class="deck-mode-tab ${currentMode === "playbook" ? "is-active" : ""}" data-switch-mode="playbook">
            <span>⚡ 实战打榜手册</span><small>5</small>
          </button>
          <button type="button" class="deck-mode-tab ${currentMode === "tiling" ? "is-active" : ""}" data-switch-mode="tiling">
            <span>🧩 Tiling 与排流水</span><small>5</small>
          </button>
          <button type="button" class="deck-mode-tab ${currentMode === "math" ? "is-active" : ""}" data-switch-mode="math">
            <span>📐 算子数学图谱</span><small>9</small>
          </button>
          <button type="button" class="deck-mode-tab ${currentMode === "roofline" ? "is-active" : ""}" data-switch-mode="roofline">
            <span>📈 Roofline 实验室</span>
          </button>
        </div>

        <div class="deck-top-right">
          ${
            currentMode === "math"
              ? `
            <div class="deck-prio-pills" role="group" aria-label="优先级过滤">
              <button type="button" class="deck-prio-btn ${activePriority === "ALL" ? "is-active" : ""}" data-prio="ALL">ALL</button>
              <button type="button" class="deck-prio-btn ${activePriority === "P0" ? "is-active" : ""}" data-prio="P0">P0 · 6</button>
              <button type="button" class="deck-prio-btn ${activePriority === "P1" ? "is-active" : ""}" data-prio="P1">P1 · 3</button>
            </div>
            <span class="deck-mastery-stat">已掌握 ${masteredCount} / 9</span>
          `
              : ""
          }
          <button type="button" class="deck-close-pill" id="deck-close-btn" aria-label="关闭知识库">
            <span>返回桌面</span>
            <kbd>ESC</kbd>
          </button>
        </div>
      </header>
    `;
  }

  /* ========================================================================
     3D Spatial Card Deck View (Playbook & Operator Math)
     ======================================================================== */

  function buildDeckBodyHTML() {
    const isPlaybook = currentMode === "playbook";
    const isTiling = currentMode === "tiling";
    const isGuideMode = isPlaybook || isTiling;
    const items = getActiveDeckItems();
    let activeId = getActiveCardId();
    if (!items.some((x) => x.id === activeId) && items.length) {
      activeId = items[0].id;
      setActiveCardId(activeId);
    }

    const currentIdx = Math.max(0, items.findIndex((x) => x.id === activeId));
    const item = items[currentIdx];
    const prevItem = currentIdx > 0 ? items[currentIdx - 1] : null;
    const nextItem = currentIdx < items.length - 1 ? items[currentIdx + 1] : null;

    const isMastered = !isGuideMode && masterySet.has(item.id);
    const animClass =
      flipDirection === "prev"
        ? "deck-anim-prev"
        : flipDirection === "next"
        ? "deck-anim-next"
        : "";

    const badgePrimary = isGuideMode ? item.badge : `${item.priority} CORE`;
    const badgeSecondary = isTiling
      ? "L1 容量 · 双缓冲流水 · 消除拖尾 · 读泳道图"
      : isPlaybook
      ? "KDA · Unique · LSTM 实战"
      : item.operators;
    const eqTagPrefix = isGuideMode ? "RULE" : "EQ.";
    const box1Title = isGuideMode ? "CORE LEVERAGE · 关键收益点" : "ARITHMETIC INTENSITY · 算术强度";
    const box2Title = isGuideMode ? "FAILURE MODE · 典型翻车点" : "HARDWARE BOTTLENECK · 性能瓶颈";
    const gateLabel = isGuideMode ? "HARD GATE · 红线" : "PITFALL · 避坑";

    return `
      <!-- Horizontal Filmstrip Navigation (No Stiff Left Sidebar!) -->
      <nav class="deck-filmstrip" aria-label="卡片胶片导航">
        ${items
          .map((entry, idx) => {
            let shortName = entry.shortLabel || entry.title;
            if (isPlaybook) {
              const gIdx = KERNEL_PLAYBOOK_ITEMS.indexOf(entry);
              shortName = SHORT_STAGE_LABELS[gIdx] || entry.title;
            } else if (!isTiling) {
              const gIdx = OPERATOR_MATH_TOPICS.indexOf(entry);
              shortName = SHORT_MATH_LABELS[gIdx] || entry.title;
            }
            const done = !isGuideMode && masterySet.has(entry.id);
            return `
              <button
                type="button"
                class="filmstrip-node ${entry.id === item.id ? "is-active" : ""} ${done ? "is-done" : ""}"
                data-jump-id="${entry.id}"
                data-jump-idx="${idx}"
              >
                <span class="fn-code">${entry.index}</span>
                <span class="fn-label">${shortName}</span>
                ${done ? '<span class="fn-check">✓</span>' : ""}
              </button>
            `;
          })
          .join("")}
      </nav>

      <!-- 3D Perspective Stage -->
      <div class="deck-stage-3d">
        ${
          prevItem
            ? `
          <button type="button" class="deck-ghost deck-ghost--prev" id="deck-ghost-prev" aria-label="上一张：${prevItem.title}">
            <span class="ghost-dir">← PREV</span>
            <span class="ghost-idx">${prevItem.index}</span>
            <span class="ghost-title">${prevItem.title}</span>
          </button>
        `
            : `<div class="deck-ghost-spacer"></div>`
        }

        <!-- Active Panoramic 2-Column Studio Card -->
        <article class="deck-active-card ${animClass}">
          <div class="deck-spread">
            <!-- Left Column: Visual Blueprint & Hardware Telemetry -->
            <div class="deck-col-visual">
              <div class="deck-card-meta">
                <div class="deck-badges">
                  <span class="kb-prio-badge ${!isGuideMode && item.priority === "P1" ? "kb-prio--p1" : "kb-prio--p0"}">${badgePrimary}</span>
                  <span class="kb-op-chip">${badgeSecondary}</span>
                  <span class="kb-bound-chip">${item.boundType}</span>
                </div>
                ${
                  !isGuideMode
                    ? `<button type="button" class="kb-mastery-btn ${isMastered ? "is-mastered" : ""}" id="deck-toggle-mastery">
                        ${isMastered ? "✓ 已掌握" : "○ 标记掌握"}
                      </button>`
                    : ""
                }
              </div>

              <div class="deck-title-row">
                <span class="deck-big-idx" aria-hidden="true">${item.index}</span>
                <div>
                  <h2 class="deck-main-title">${item.title}</h2>
                  <p class="deck-tagline">${item.tagline}</p>
                </div>
              </div>

              <div class="kb-diagram-box deck-artboard">
                <div class="kb-artboard-meta">
                  <span>FIG ${item.index} // ARCHITECTURAL BLUEPRINT</span>
                  <span>INTERACTIVE DECK</span>
                </div>
                ${item.diagramSvg}
              </div>

              <div class="kb-bento-top deck-telemetry-pair">
                <div class="kb-bento-stat kb-bento-stat--dark">
                  <div class="kb-bento-kicker">${box1Title}</div>
                  <div class="kb-bento-text">${item.roofline.aiFormula}</div>
                </div>
                <div class="kb-bento-stat kb-bento-stat--violet">
                  <div class="kb-bento-kicker">${box2Title}</div>
                  <div class="kb-bento-text">${item.roofline.bottleneck}</div>
                </div>
              </div>
            </div>

            <!-- Right Column: Formulas, Checkable Steps & Hard Gate -->
            <div class="deck-col-formulas">
              <div class="deck-col-section">
                <div class="kb-section-bar">
                  <span class="kb-sec-num">01</span>
                  <span class="kb-sec-label">${isGuideMode ? item.keyFormulaTitle : "MATHEMATICAL FORMULATION · 核心公式推导"}</span>
                </div>
                <div class="kb-formula-grid">
                  ${item.formulas
                    .map(
                      (f, fIdx) => `
                      <div class="kb-formula-card">
                        <div class="kb-formula-head">
                          <span class="kb-formula-label">${f.label}</span>
                          <span class="kb-eq-tag">${eqTagPrefix} 0${fIdx + 1}</span>
                        </div>
                        <div class="kb-formula-expr">${f.expr}</div>
                        <p class="kb-formula-note">${f.note}</p>
                      </div>
                    `
                    )
                    .join("")}
                </div>
              </div>

              <div class="deck-col-section">
                <div class="kb-section-bar">
                  <span class="kb-sec-num">02</span>
                  <span class="kb-sec-label">EXECUTION CHECKLIST · 点击步骤可打勾复盘</span>
                </div>
                <div class="deck-check-list">
                  ${item.roofline.pushToRoof
                    .map((stepText, sIdx) => {
                      const stepKey = `${item.id}:${sIdx}`;
                      const checked = checkedSteps.has(stepKey);
                      return `
                        <button type="button" class="deck-step-row ${checked ? "is-checked" : ""}" data-step-key="${stepKey}">
                          <span class="deck-step-box">${checked ? "✓" : `0${sIdx + 1}`}</span>
                          <span class="deck-step-copy">${stepText}</span>
                        </button>
                      `;
                    })
                    .join("")}
                </div>

                <div class="kb-pitfall-strip" style="margin-top:12px;">
                  <span class="kb-pitfall-tag">${gateLabel}</span>
                  <span class="kb-pitfall-text">${item.pitfalls}</span>
                </div>
              </div>
            </div>
          </div>
        </article>

        ${
          nextItem
            ? `
          <button type="button" class="deck-ghost deck-ghost--next" id="deck-ghost-next" aria-label="下一张：${nextItem.title}">
            <span class="ghost-dir">NEXT →</span>
            <span class="ghost-idx">${nextItem.index}</span>
            <span class="ghost-title">${nextItem.title}</span>
          </button>
        `
            : `<div class="deck-ghost-spacer"></div>`
        }
      </div>

      <!-- Tactile Bottom Deck Control Bar -->
      <footer class="deck-footbar">
        <div class="deck-shortcuts">
          <span><kbd>←</kbd> <kbd>→</kbd> 3D 翻牌切换</span>
          <span><kbd>1</kbd>–<kbd>${items.length}</kbd> 数字键直达</span>
        </div>
        <div class="deck-pager">
          <button type="button" class="kb-nav-pill" id="deck-prev-btn" ${!prevItem ? "disabled" : ""}>← 上一张</button>
          <span class="kb-reader-counter">${String(currentIdx + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}</span>
          <button type="button" class="kb-nav-pill kb-nav-pill--primary" id="deck-next-btn" ${!nextItem ? "disabled" : ""}>下一张 →</button>
        </div>
      </footer>
    `;
  }

  /* ========================================================================
     Roofline Lab View inside Unified Studio
     ======================================================================== */

  function buildRooflineBodyHTML() {
    const { flopsG, bytesMB, peakTflops, hbmBwGBs } = rooflineState;
    const bytesGB = bytesMB / 1000;
    const ai = bytesGB > 0 ? flopsG / bytesGB : 0;
    const ridgePoint = hbmBwGBs > 0 ? (peakTflops * 1000) / hbmBwGBs : 0;
    const attainableTflops = Math.min(peakTflops, (ai * hbmBwGBs) / 1000);
    const isComputeBound = ai >= ridgePoint;
    const minLatencyMs = attainableTflops > 0 ? (flopsG / (attainableTflops * 1000)) * 1000 : 0;

    const mapX = (val) => {
      const clamped = Math.min(3.4, Math.max(-0.2, Math.log10(Math.max(0.6, val))));
      return 65 + ((clamped + 0.2) / 3.6) * 530;
    };
    const mapY = (val) => {
      const clamped = Math.min(2.9, Math.max(-0.2, Math.log10(Math.max(0.6, val))));
      return 215 - ((clamped + 0.2) / 3.1) * 175;
    };

    const rx = mapX(ridgePoint);
    const ry = mapY(peakTflops);
    const startX = mapX(0.7);
    const startY = mapY((0.7 * hbmBwGBs) / 1000);
    const px = mapX(ai);
    const py = mapY(attainableTflops);

    return `
      <div class="deck-roofline-stage">
        <article class="deck-active-card deck-anim-next">
          <div class="roof-studio-head">
            <div>
              <h2 class="deck-main-title">${ROOFLINE_CHEATSHEET.title}</h2>
              <p class="deck-tagline">${ROOFLINE_CHEATSHEET.subtitle}</p>
            </div>
            <div class="roof-presets" style="margin:0;">
              ${ROOFLINE_PRESETS.map(
                (p, i) => `<button type="button" class="roof-preset-pill" data-preset="${i}">${p.label}</button>`
              ).join("")}
            </div>
          </div>

          <div class="roof-grid">
            <div class="roof-controls">
              <label class="roof-field">
                <span>算子总计算量 (GFLOPs)</span>
                <input type="number" step="0.1" min="0.001" id="rf-flops" value="${flopsG}" />
              </label>
              <label class="roof-field">
                <span>HBM 总访存量 (MB)</span>
                <input type="number" step="0.1" min="0.001" id="rf-bytes" value="${bytesMB}" />
              </label>
              <label class="roof-field">
                <span>芯片峰值算力 (TFLOPS)</span>
                <input type="number" step="10" min="1" id="rf-peak" value="${peakTflops}" />
              </label>
              <label class="roof-field">
                <span>HBM 带宽 (GB/s)</span>
                <input type="number" step="50" min="10" id="rf-bw" value="${hbmBwGBs}" />
              </label>
            </div>

            <div class="roof-visual">
              <div class="kb-diagram-box">
                <div class="kb-artboard-meta">
                  <span>LOG-LOG ROOFLINE CURVE</span>
                  <span>RIDGE I* = ${ridgePoint.toFixed(1)} FLOPs/B</span>
                </div>
                <svg viewBox="0 0 640 245" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="交互式 Roofline 图表">
                  <line x1="65" y1="75" x2="600" y2="75" stroke="#ECEAF0" stroke-width="1"/>
                  <line x1="65" y1="125" x2="600" y2="125" stroke="#ECEAF0" stroke-width="1"/>
                  <line x1="65" y1="175" x2="600" y2="175" stroke="#ECEAF0" stroke-width="1"/>
                  <line x1="65" y1="215" x2="600" y2="215" stroke="#222222" stroke-width="1.4"/>
                  <line x1="65" y1="26" x2="65" y2="215" stroke="#222222" stroke-width="1.4"/>
                  <line x1="${startX}" y1="${startY}" x2="${rx}" y2="${ry}" stroke="#5B2C82" stroke-width="3.2" stroke-linecap="round"/>
                  <line x1="${rx}" y1="${ry}" x2="600" y2="${ry}" stroke="#667B6E" stroke-width="3.2" stroke-linecap="round"/>
                  <line x1="${rx}" y1="${ry}" x2="${rx}" y2="215" stroke="#B9A6C9" stroke-dasharray="4 4" stroke-width="1.5"/>
                  <circle cx="${rx}" cy="${ry}" r="5" fill="#5B2C82"/>
                  <text x="${rx - 10}" y="${ry - 10}" text-anchor="end" font-size="10.5" font-family="monospace" font-weight="700" fill="#5B2C82">I*=${ridgePoint.toFixed(1)}</text>

                  <line x1="${px}" y1="${py}" x2="${px}" y2="215" stroke="#222222" stroke-dasharray="3 3"/>
                  <circle cx="${px}" cy="${py}" r="8" fill="${isComputeBound ? "#667B6E" : "#5B2C82"}" stroke="#FFFFFF" stroke-width="2.5"/>
                  <text x="${isComputeBound ? Math.min(480, px - 8) : px + 14}" y="${isComputeBound ? py + 22 : Math.max(46, py + 4)}" text-anchor="${isComputeBound ? "middle" : "start"}" font-size="11" font-weight="700" fill="#222222">当前算子 (I=${ai.toFixed(1)})</text>

                  <text x="332" y="238" text-anchor="middle" font-size="10" font-family="monospace" fill="#666666">ARITHMETIC INTENSITY (FLOPs / BYTE · LOG SCALE)</text>
                  <text x="24" y="124" text-anchor="middle" font-size="10" font-family="monospace" fill="#666666" transform="rotate(-90 24 124)">TFLOPS</text>
                </svg>
              </div>

              <div class="roof-metrics">
                <div class="roof-metric-card">
                  <span class="roof-m-label">ARITHMETIC INTENSITY</span>
                  <strong>${ai.toFixed(2)} FLOPs/B</strong>
                </div>
                <div class="roof-metric-card">
                  <span class="roof-m-label">RIDGE POINT I*</span>
                  <strong>${ridgePoint.toFixed(1)} FLOPs/B</strong>
                </div>
                <div class="roof-metric-card ${isComputeBound ? "roof-metric-card--green" : "roof-metric-card--violet"}">
                  <span class="roof-m-label">BOUND DIAGNOSIS</span>
                  <strong>${isComputeBound ? "Compute-Bound" : "Memory-Bound"}</strong>
                </div>
                <div class="roof-metric-card">
                  <span class="roof-m-label">ATTAINABLE / MIN LATENCY</span>
                  <strong>${attainableTflops.toFixed(1)} TF · ${minLatencyMs.toFixed(3)} ms</strong>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    `;
  }

  /* ========================================================================
     Master Render & Event Wiring
     ======================================================================== */

  function renderStudio() {
    contentEl.innerHTML = `
      <div class="deck-studio-shell">
        ${buildTopBarHTML()}
        ${currentMode === "roofline" ? buildRooflineBodyHTML() : buildDeckBodyHTML()}
      </div>
    `;

    // Close button
    const internalClose = document.getElementById("deck-close-btn");
    if (internalClose) internalClose.addEventListener("click", closeBackdrop);

    // Mode tabs
    contentEl.querySelectorAll("[data-switch-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (currentMode === btn.dataset.switchMode) return;
        currentMode = btn.dataset.switchMode;
        flipDirection = "next";
        renderStudio();
      });
    });

    // Priority filter pills (Math mode)
    contentEl.querySelectorAll("[data-prio]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activePriority = btn.dataset.prio;
        flipDirection = "next";
        renderStudio();
      });
    });

    // Filmstrip jump nodes
    contentEl.querySelectorAll("[data-jump-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const items = getActiveDeckItems();
        const curId = getActiveCardId();
        const curIdx = items.findIndex((x) => x.id === curId);
        const nextIdx = Number(btn.dataset.jumpIdx);
        if (curId === btn.dataset.jumpId) return;
        flipDirection = nextIdx >= curIdx ? "next" : "prev";
        setActiveCardId(btn.dataset.jumpId);
        renderStudio();
      });
    });

    // 3D Ghost Prev/Next & Footer Pager
    const prevGhost = document.getElementById("deck-ghost-prev");
    const nextGhost = document.getElementById("deck-ghost-next");
    const prevBtn = document.getElementById("deck-prev-btn");
    const nextBtn = document.getElementById("deck-next-btn");
    if (prevGhost) prevGhost.addEventListener("click", () => navigateDeckBy(-1));
    if (nextGhost) nextGhost.addEventListener("click", () => navigateDeckBy(1));
    if (prevBtn) prevBtn.addEventListener("click", () => navigateDeckBy(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => navigateDeckBy(1));

    // Mastery toggle
    const masteryBtn = document.getElementById("deck-toggle-mastery");
    if (masteryBtn) {
      masteryBtn.addEventListener("click", () => {
        if (masterySet.has(activeTopicId)) masterySet.delete(activeTopicId);
        else masterySet.add(activeTopicId);
        saveSet(MASTERY_STORAGE_KEY, masterySet);
        window.dispatchEvent(
          new CustomEvent("kb-mastery-updated", { detail: { count: masterySet.size } })
        );
        flipDirection = "none";
        renderStudio();
      });
    }

    // Checkable execution steps
    contentEl.querySelectorAll("[data-step-key]").forEach((row) => {
      row.addEventListener("click", () => {
        const key = row.dataset.stepKey;
        if (checkedSteps.has(key)) checkedSteps.delete(key);
        else checkedSteps.add(key);
        saveSet(STEP_CHECK_STORAGE_KEY, checkedSteps);
        const isNowChecked = checkedSteps.has(key);
        row.classList.toggle("is-checked", isNowChecked);
        const box = row.querySelector(".deck-step-box");
        if (box) {
          const idxNum = Number(key.split(":")[1]) + 1;
          box.textContent = isNowChecked ? "✓" : `0${idxNum}`;
        }
      });
    });

    // Roofline inputs & presets
    if (currentMode === "roofline") {
      const bindInput = (id, key) => {
        const inp = document.getElementById(id);
        if (!inp) return;
        inp.addEventListener("change", () => {
          const val = parseFloat(inp.value);
          if (!Number.isNaN(val) && val > 0) {
            rooflineState = { ...rooflineState, [key]: val };
            renderStudio();
          }
        });
      };
      bindInput("rf-flops", "flopsG");
      bindInput("rf-bytes", "bytesMB");
      bindInput("rf-peak", "peakTflops");
      bindInput("rf-bw", "hbmBwGBs");

      contentEl.querySelectorAll("[data-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = ROOFLINE_PRESETS[Number(btn.dataset.preset)];
          if (p) {
            rooflineState = { ...p };
            renderStudio();
          }
        });
      });
    }

    // Auto-scroll active filmstrip node into view
    const activeNode = contentEl.querySelector(".filmstrip-node.is-active");
    if (activeNode && typeof activeNode.scrollIntoView === "function") {
      activeNode.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    }
  }

  return {
    openOperatorMathHub(topicId) {
      currentMode = "math";
      if (topicId) {
        activePriority = "ALL";
        activeTopicId = topicId;
      }
      flipDirection = "next";
      renderStudio();
      openBackdrop();
    },
    openRooflineModal(presetIndex) {
      currentMode = "roofline";
      rooflineState =
        typeof presetIndex === "number" && ROOFLINE_PRESETS[presetIndex]
          ? { ...ROOFLINE_PRESETS[presetIndex] }
          : { ...ROOFLINE_CHEATSHEET.defaults };
      renderStudio();
      openBackdrop();
    },
    openPlaybookModal(stageId) {
      currentMode = "playbook";
      if (stageId) activePlaybookId = stageId;
      flipDirection = "next";
      renderStudio();
      openBackdrop();
    },
    openTilingModal(tilingId) {
      currentMode = "tiling";
      if (tilingId) activeTilingId = tilingId;
      flipDirection = "next";
      renderStudio();
      openBackdrop();
    },
    getMasteredCount() {
      return masterySet.size;
    }
  };
}
