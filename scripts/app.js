import { PROFILE } from "../data/profile.js";
import { OPERATOR_MATH_TOPICS } from "../data/operator-math.js";
import { KERNEL_PLAYBOOK_ITEMS } from "../data/operator-playbook.js";
import { TILING_PIPELINE_ITEMS } from "../data/operator-tiling.js";
import { createCloudCanvas } from "./cloud-canvas.js";
import { createVinylAudio } from "./audio-vinyl.js";
import { initMoodboard } from "./moodboard.js";
import { initFXController } from "./fx.js";
import { createKnowledgeHub } from "./knowledge-modal.js";

let fxController = null;
let knowledgeHub = null;

const THEME_STORAGE_KEY = "personal-site-theme-v2";
const STAMP_STORAGE_KEY = "personal-site-stamps-v1";
const STAMP_CHOICES = ["✦", "☕", "✿", "♪", "♡"];

const el = (id) => document.getElementById(id);

function showToast(message) {
  const toast = el("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
}

/* ==========================================================================
   1. Hydrate Identity, Hero & Moodboard
   ========================================================================== */

function renderEditorialSilhouetteSVG() {
  return `
    <svg class="poster-portrait-svg" viewBox="0 0 140 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="极简艺术人像剪影">
      <defs>
        <linearGradient id="portraitShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2D2B33" />
          <stop offset="100%" stop-color="#1A1A1E" />
        </linearGradient>
      </defs>
      <!-- Hair & Head Silhouette -->
      <path d="M40 62C40 34 54 18 71 18C89 18 102 34 102 62C102 82 96 95 96 104H45C45 95 40 82 40 62Z" fill="url(#portraitShade)"/>
      <!-- Face Highlight -->
      <ellipse cx="71" cy="61" rx="20" ry="24" fill="#F3F1F4"/>
      <!-- Minimalist Bangs & Features -->
      <path d="M51 54C56 41 68 38 82 40C88 41 91 48 91 54C83 49 67 48 51 54Z" fill="#222222"/>
      <circle cx="63" cy="62" r="2.2" fill="#222222"/>
      <circle cx="79" cy="62" r="2.2" fill="#222222"/>
      <path d="M66 72C69 75 73 75 76 72" stroke="#222222" stroke-width="1.8" stroke-linecap="round"/>
      <!-- Soft Lavender Blush -->
      <ellipse cx="58" cy="67" rx="3.8" ry="2" fill="#B9A6C9" opacity="0.85"/>
      <ellipse cx="84" cy="67" rx="3.8" ry="2" fill="#B9A6C9" opacity="0.85"/>
      <!-- Neck & Minimalist Collar -->
      <rect x="64" y="83" width="14" height="16" rx="6" fill="#E8E5EA"/>
      <path d="M24 160C25 123 44 100 71 100C98 100 116 123 118 160H24Z" fill="#222222"/>
      <path d="M58 101L71 116L84 101" stroke="#F8F7FA" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}

function hydrateIdentityAndHero() {
  const { identity, hero, quickLinks, vinyl, socials } = PROFILE;

  document.title = `${identity.fullName} · Personal Archive`;

  function mountBadgeAvatar(badgeEl, avatarUrl, fallbackText, altText) {
    if (!badgeEl) return;
    if (avatarUrl) {
      badgeEl.classList.add("has-avatar");
      const img = document.createElement("img");
      img.src = avatarUrl;
      img.alt = altText;
      img.className = "badge-avatar-img";
      img.onerror = () => {
        badgeEl.classList.remove("has-avatar");
        badgeEl.textContent = fallbackText;
      };
      badgeEl.replaceChildren(img);
    } else {
      badgeEl.classList.remove("has-avatar");
      badgeEl.textContent = fallbackText;
    }
  }

  mountBadgeAvatar(el("rail-monogram"), identity.avatarUrl, identity.monogram, identity.fullName);
  el("rail-name").textContent = identity.fullName;
  el("rail-role").textContent = identity.role.split("·")[0].trim();
  el("rail-status").textContent = identity.status;

  // Social chips in rail
  const railSocials = el("rail-socials");
  railSocials.innerHTML = socials
    .map(
      (s) =>
        `<a class="social-chip" href="${s.href}" target="${s.href.startsWith("http") ? "_blank" : "_self"}" rel="noopener noreferrer">${s.name}</a>`
    )
    .join("");

  // Hero text
  el("hero-eyebrow").textContent = hero.eyebrow;
  el("hero-headline").innerHTML = hero.headlineEn;
  el("hero-sub-zh").textContent = hero.headlineZh;

  // Card 1: Bio Note
  el("bio-location").textContent = identity.location.toUpperCase();
  el("bio-role-title").textContent = identity.role;
  el("bio-note-body").textContent = hero.bioNote;

  // Card 2: Cloud signature
  el("cloud-signature").textContent = identity.signature;

  // Card 3: Poster Cutout
  el("poster-first").textContent = identity.posterFirst;
  el("poster-last").textContent = identity.posterLast;
  el("poster-role-mini").textContent = identity.location.toUpperCase();
  el("poster-handle").textContent = `@${identity.handle || identity.name}`;

  const portraitWrap = el("poster-portrait-wrap");
  if (identity.avatarUrl) {
    const img = document.createElement("img");
    img.src = identity.avatarUrl;
    img.alt = identity.fullName;
    img.className = "poster-portrait-img";
    img.onerror = () => {
      portraitWrap.innerHTML = renderEditorialSilhouetteSVG();
    };
    portraitWrap.replaceChildren(img);
  } else {
    portraitWrap.innerHTML = renderEditorialSilhouetteSVG();
  }

  // Card 4: Quick Links
  el("quick-links-list").innerHTML = quickLinks
    .map((item) => {
      const external = item.href.startsWith("http");
      return `<li class="link-slip-item">
        <a href="${item.href}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ""}>${item.displayUrl}</a>
      </li>`;
    })
    .join("");

  // Card 5: Vinyl info
  el("vinyl-kicker").textContent = vinyl.moodLabel;
  el("vinyl-title").textContent = vinyl.title;
  el("vinyl-artist").textContent = vinyl.artist;

  // Contact email
  const emailLink = el("contact-email-link");
  emailLink.textContent = identity.email;
  emailLink.href = `mailto:${identity.email}`;
  el("mailto-btn").href = `mailto:${identity.email}`;
  el("colophon-left").textContent = `© ${new Date().getFullYear()} ${identity.fullName} · Personal Archive`;
}

/* ==========================================================================
   2. Asymmetric Interactive Editorial Bento Showcase (Section 02)
   ========================================================================== */

let activeCategory = "All";

const SHORT_TOPIC_NAMES = [
  "矩阵乘与外积",
  "指数对数与LSE",
  "递推Chunk展开",
  "分块Tiling流水",
  "结合律并行Scan",
  "浮点数值稳定性",
  "下三角分块求逆",
  "矩阵求导与重算",
  "低秩分解与MLA"
];

const SHORT_STAGE_NAMES = ["契约建锚", "代数分治", "片上对齐", "全域扫雷", "ABBA终验"];

function renderBentoCard(work) {
  // 1. Flagship 5-Stage Playbook Card (7 cols)
  if (work.id === "whitepaper-to-extreme-kernel") {
    return `
      <article class="work-card bento-card bento-span-7 bento-card--playbook nb-reveal" data-work-id="${work.id}" tabindex="0" role="button" aria-label="${work.title}">
        <div class="bento-inner nb-media">
          <div class="bento-top-row">
            <span class="bento-eyebrow">✦ FLAGSHIP PLAYBOOK · ${work.category}</span>
            <span class="bento-badge-light">5 STAGES</span>
          </div>
          <h3 class="bento-hero-title">${work.title}</h3>
          <p class="bento-hero-desc">${work.summary}</p>

          <div class="playbook-stepper" aria-label="点击任一阶段直达手册对应章节">
            ${KERNEL_PLAYBOOK_ITEMS.map(
              (st, idx) => `
              <button type="button" class="pb-step-chip" data-open-stage="${st.id}" title="直达 ${st.badge}：${st.title}">
                <span class="pb-step-code">${st.index}</span>
                <span class="pb-step-name">${SHORT_STAGE_NAMES[idx] || st.title}</span>
              </button>
            `
            ).join("")}
          </div>

          <div class="bento-foot-row">
            <div class="bento-inline-tags">
              ${work.stack.map((t) => `<span class="bento-dark-tag">${t}</span>`).join("")}
            </div>
            <span class="bento-cta-pill">展开 5 阶段手册 ↗</span>
          </div>
        </div>
      </article>
    `;
  }

  // 2. Live Mini-Roofline Curve Widget Card (5 cols)
  if (work.id === "roofline-lab") {
    return `
      <article class="work-card bento-card bento-span-5 bento-card--roofline nb-reveal" data-work-id="${work.id}" tabindex="0" role="button" aria-label="${work.title}">
        <div class="bento-inner nb-media">
          <div class="bento-top-row">
            <span class="bento-kicker-muted">INTERACTIVE LAB · ${work.category}</span>
            <span class="bento-chip-sage">LIVE SVG</span>
          </div>
          <h3 class="bento-card-title">${work.title}</h3>

          <div class="mini-roofline-box">
            <svg viewBox="0 0 360 132" class="mini-roofline-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <line x1="28" y1="110" x2="342" y2="110" stroke="#CFCBC6" stroke-width="1.2"/>
              <line x1="28" y1="16" x2="28" y2="110" stroke="#CFCBC6" stroke-width="1.2"/>
              <!-- Memory Roof -->
              <line x1="36" y1="104" x2="176" y2="34" stroke="#5E3D7E" stroke-width="2.8" stroke-linecap="round"/>
              <!-- Compute Roof -->
              <line x1="176" y1="34" x2="336" y2="34" stroke="#667B6E" stroke-width="2.8" stroke-linecap="round"/>
              <!-- Ridge Dashed -->
              <line x1="176" y1="34" x2="176" y2="110" stroke="#B9A6C9" stroke-dasharray="3 3" stroke-width="1.3"/>
              <circle cx="176" cy="34" r="4" fill="#5E3D7E"/>
              <text x="172" y="24" text-anchor="end" font-size="9.5" font-family="monospace" font-weight="700" fill="#5E3D7E">Ridge I*=175</text>
              <!-- Sample Workload Points -->
              <circle cx="76" cy="84" r="5.5" fill="#5E3D7E" stroke="#FFFFFF" stroke-width="1.8"/>
              <text x="86" y="88" font-size="9" font-family="monospace" fill="#45434C">GEMV (Mem)</text>
              <circle cx="276" cy="34" r="5.5" fill="#667B6E" stroke="#FFFFFF" stroke-width="1.8"/>
              <text x="276" y="52" text-anchor="middle" font-size="9" font-family="monospace" fill="#566B5E">GEMM 4096³</text>
            </svg>
          </div>

          <div class="roof-quick-row">
            <button type="button" class="roof-mini-preset" data-open-preset="0">GEMM 4096³</button>
            <button type="button" class="roof-mini-preset" data-open-preset="1">Decode GEMV</button>
            <button type="button" class="roof-mini-preset" data-open-preset="2">FlashAttn</button>
            <button type="button" class="roof-mini-preset" data-open-preset="3">MLA</button>
          </div>
        </div>
      </article>
    `;
  }

  // 2.5 Panoramic 12-Col Tiling, L1, Pipeline, Anti-Tail & Swimlane Reader Card
  if (work.id === "tiling-pipeline-tail-guide") {
    const subHints = [
      "双缓冲容量 ≤90% · 正方形法则",
      "MTE2/Cube/Vec 三层垂直重叠",
      "防 24核25块空转 · Stream-K",
      "主尾剥离 · 窄块Gather · 防0×NaN",
      "看泳道 · 抓斜楼梯 · 抓右端长尾"
    ];
    return `
      <article class="work-card bento-card bento-span-12 bento-card--tiling nb-reveal" data-work-id="${work.id}" tabindex="0" role="button" aria-label="${work.title}">
        <div class="bento-inner nb-media">
          <div class="tiling-bento-head">
            <div>
              <span class="bento-kicker-sage">🧩 TILING &amp; PIPELINE MASTERCLASS · 分块、流水与防拖尾专题</span>
              <h3 class="bento-card-title" style="margin-top:4px;">${work.title}</h3>
              <p class="bento-compact-desc" style="max-width:78ch;">${work.summary}</p>
            </div>
            <span class="bento-cta-pill">打开 5 张深度图解 ↗</span>
          </div>

          <div class="tiling-five-grid" aria-label="点击直达对应 Tiling 与看流水图专题">
            ${TILING_PIPELINE_ITEMS.map(
              (item, idx) => `
              <button type="button" class="tiling-mini-card" data-open-tiling="${item.id}">
                <div class="tmc-top">
                  <span class="tmc-idx">${item.index}</span>
                  <span class="tmc-tag">${item.shortLabel}</span>
                </div>
                <div class="tmc-title">${item.title}</div>
                <div class="tmc-hint">${subHints[idx] || item.boundType}</div>
              </button>
            `
            ).join("")}
          </div>
        </div>
      </article>
    `;
  }

  // 3. 9-Topic Operator Math Clickable Matrix Card (8 cols)
  if (work.id === "operator-math-roofline") {
    const mastered = knowledgeHub ? knowledgeHub.getMasteredCount() : 0;
    return `
      <article class="work-card bento-card bento-span-8 bento-card--math nb-reveal" data-work-id="${work.id}" tabindex="0" role="button" aria-label="${work.title}">
        <div class="bento-inner nb-media">
          <div class="bento-top-row">
            <div>
              <span class="bento-kicker-muted">KNOWLEDGE MATRIX · 6×P0 + 3×P1</span>
              <h3 class="bento-card-title" style="margin-top:4px;">${work.title}</h3>
            </div>
            <span class="bento-mastery-pill" id="bento-mastery-pill">已掌握 ${mastered} / 9</span>
          </div>

          <div class="math-chip-matrix" aria-label="点击任一专题直达对应公式与图解">
            ${OPERATOR_MATH_TOPICS.map(
              (t, idx) => `
              <button type="button" class="math-matrix-cell" data-open-topic="${t.id}">
                <div class="mm-cell-top">
                  <span class="mm-idx">${t.index}</span>
                  <span class="mm-prio mm-prio--${t.priority.toLowerCase()}">${t.priority}</span>
                </div>
                <div class="mm-title">${SHORT_TOPIC_NAMES[idx] || t.title}</div>
                <div class="mm-ops">${t.operators.split("·")[0].trim()}</div>
              </button>
            `
            ).join("")}
          </div>

          <div class="bento-foot-row" style="margin-top:14px;">
            <span class="bento-foot-hint">点击上方任意模块可直接跳至对应公式推导与 SVG 图解</span>
            <span class="work-open-cue">进入完整图谱 →</span>
          </div>
        </div>
      </article>
    `;
  }

  // 4. Dark Terminal Agent Harness Monitor Card (4 cols)
  if (work.id === "agent-wrangling-harness") {
    return `
      <article class="work-card bento-card bento-span-4 bento-card--terminal nb-reveal" data-work-id="${work.id}" tabindex="0" role="button" aria-label="${work.title}">
        <div class="bento-inner nb-media">
          <div class="term-window-bar">
            <div class="term-dots" aria-hidden="true"><span></span><span></span><span></span></div>
            <span class="term-file">harness_guard.sh</span>
          </div>

          <div class="term-log-box">
            <div class="term-line"><span class="t-tag t-tag--err">BLOCK</span><span>MutexMismatch → Error</span></div>
            <div class="term-line"><span class="t-tag t-tag--ok">SWEEP</span><span>3,211 CPU Cases PASS</span></div>
            <div class="term-line"><span class="t-tag t-tag--ok">ORDER</span><span>Correct → Gen → Perf</span></div>
            <div class="term-line"><span class="t-tag t-tag--lock">ABBA</span><span>6-Arm Shared GPU Lock</span></div>
          </div>

          <div>
            <h3 class="term-card-title">${work.title}</h3>
            <p class="term-card-desc">给多智能体装上软告警阻断与全域扫雷铁闸。</p>
          </div>

          <div class="bento-foot-row">
            <span class="term-foot-meta">HARNESS SPEC</span>
            <span class="term-open-cue">阅读护栏细节 →</span>
          </div>
        </div>
      </article>
    `;
  }

  // 5. Lifestyle Zine Polaroid Card (5 cols)
  if (work.id === "life-outside-code") {
    return `
      <article class="work-card bento-card bento-span-5 bento-card--lifestyle nb-reveal" data-work-id="${work.id}" tabindex="0" role="button" aria-label="${work.title}">
        <div class="bento-inner nb-media">
          <div class="life-zine-layout">
            <div class="life-polaroid" aria-hidden="true">
              <svg viewBox="0 0 120 100" class="life-illo-svg" xmlns="http://www.w3.org/2000/svg">
                <rect width="120" height="100" rx="8" fill="#F6F4F0"/>
                <!-- Steam waves -->
                <path d="M48 28 C45 20, 52 18, 49 11" stroke="#B9A6C9" stroke-width="2" stroke-linecap="round" fill="none"/>
                <path d="M60 26 C57 18, 64 16, 61 9" stroke="#667B6E" stroke-width="2" stroke-linecap="round" fill="none"/>
                <!-- Pour-over Mug -->
                <rect x="36" y="36" width="42" height="36" rx="8" fill="#5E3D7E"/>
                <path d="M78 44 H86 C90 44, 90 60, 86 60 H78" stroke="#5E3D7E" stroke-width="4" fill="none"/>
                <ellipse cx="57" cy="74" rx="28" ry="5" fill="#CFCBC6"/>
                <circle cx="92" cy="24" r="9" fill="#9AB0A2" opacity="0.55"/>
              </svg>
              <div class="life-polaroid-cap">18:45 · Yirgacheffe</div>
            </div>

            <div class="life-copy">
              <span class="bento-kicker-muted">OFF-SCREEN · ${work.category}</span>
              <h3 class="bento-card-title">${work.title}</h3>
              <p class="bento-compact-desc">${work.summary}</p>
            </div>
          </div>

          <div class="bento-foot-row">
            <div class="work-tags">
              ${work.stack.map((t) => `<span class="tag-pill">${t}</span>`).join("")}
            </div>
            <span class="work-open-cue">日常切片 →</span>
          </div>
        </div>
      </article>
    `;
  }

  // 6. Editorial Pull-Quote Reflections Card (7 cols)
  if (work.id === "engineering-reflections") {
    return `
      <article class="work-card bento-card bento-span-7 bento-card--quote nb-reveal" data-work-id="${work.id}" tabindex="0" role="button" aria-label="${work.title}">
        <div class="bento-inner nb-media">
          <div class="bento-top-row">
            <span class="bento-kicker-sage">PHILOSOPHY · ${work.category}</span>
            <span class="bento-kicker-sage">${work.year}</span>
          </div>

          <blockquote class="bento-pull-quote">
            <span class="bento-quote-mark" aria-hidden="true">“</span>
            公开集 20/20 只是表象；消除无意义的往返搬运，把注意力常驻在离热爱最近的地方，才最容易触达自己的 Roofline 上限。
          </blockquote>

          <div class="bento-foot-row">
            <div>
              <div class="quote-card-title">${work.title}</div>
              <div class="work-tags" style="margin-top:6px;">
                ${work.stack.map((t) => `<span class="tag-pill tag-pill--sage">${t}</span>`).join("")}
              </div>
            </div>
            <span class="work-open-cue">阅读感悟 →</span>
          </div>
        </div>
      </article>
    `;
  }

  // Fallback extensible card
  return `
    <article class="work-card bento-card bento-span-6 nb-reveal" data-work-id="${work.id}" tabindex="0" role="button" aria-label="${work.title}">
      <div class="bento-inner nb-media">
        <div class="work-meta"><span>${work.category}</span><span>${work.year}</span></div>
        <h3 class="bento-card-title">${work.title}</h3>
        <p class="bento-compact-desc">${work.summary}</p>
      </div>
    </article>
  `;
}

function renderWorksSection() {
  const categories = ["All", ...new Set(PROFILE.works.map((w) => w.category))];
  const filtersEl = el("works-filters");
  const gridEl = el("works-grid");

  filtersEl.innerHTML = categories
    .map(
      (cat) =>
        `<button type="button" class="filter-pill ${cat === activeCategory ? "is-active" : ""}" data-cat="${cat}">${cat === "All" ? "全部" : cat}</button>`
    )
    .join("");

  filtersEl.querySelectorAll(".filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      renderWorksSection();
    });
  });

  const filtered =
    activeCategory === "All"
      ? PROFILE.works
      : PROFILE.works.filter((w) => w.category === activeCategory);

  gridEl.classList.toggle("is-single-card", filtered.length === 1);
  gridEl.innerHTML = filtered.map((work) => renderBentoCard(work)).join("");

  // Deep-link buttons inside Bento cards (Stage chips, Math topic cells, Roofline presets)
  gridEl.querySelectorAll("[data-open-stage]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (knowledgeHub) knowledgeHub.openPlaybookModal(btn.dataset.openStage);
    });
  });

  gridEl.querySelectorAll("[data-open-topic]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (knowledgeHub) knowledgeHub.openOperatorMathHub(btn.dataset.openTopic);
    });
  });

  gridEl.querySelectorAll("[data-open-preset]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (knowledgeHub) knowledgeHub.openRooflineModal(Number(btn.dataset.openPreset));
    });
  });

  gridEl.querySelectorAll("[data-open-tiling]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (knowledgeHub) knowledgeHub.openTilingModal(btn.dataset.openTiling);
    });
  });

  // Whole-card click fallback
  gridEl.querySelectorAll(".work-card").forEach((card) => {
    const open = () => {
      const work = PROFILE.works.find((w) => w.id === card.dataset.workId);
      if (!work) return;
      if (work.action === "kernel-playbook" && knowledgeHub) {
        knowledgeHub.openPlaybookModal();
      } else if (work.action === "tiling-guide" && knowledgeHub) {
        knowledgeHub.openTilingModal();
      } else if (work.action === "operator-math-hub" && knowledgeHub) {
        knowledgeHub.openOperatorMathHub();
      } else if (work.action === "roofline-calc" && knowledgeHub) {
        knowledgeHub.openRooflineModal();
      } else {
        openWorkModal(work);
      }
    };
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });

  if (fxController) {
    fxController.observeNanoBananaReveals(gridEl, 480);
  }
}

window.addEventListener("kb-mastery-updated", (e) => {
  const pill = el("bento-mastery-pill");
  if (pill && e.detail) {
    pill.textContent = `已掌握 ${e.detail.count} / 9`;
  }
});

/* ==========================================================================
   3. Desk & Notes Sections
   ========================================================================== */

function renderDeskSection() {
  const { desk } = PROFILE;

  el("desk-prose").innerHTML = desk.aboutParagraphs.map((p) => `<p>${p}</p>`).join("");

  el("desk-timeline").innerHTML = desk.timeline
    .map(
      (item) => `
      <div class="timeline-row">
        <span class="timeline-year">${item.year}</span>
        <span class="timeline-title">${item.title}</span>
        <span class="timeline-place">${item.place}</span>
      </div>
    `
    )
    .join("");

  el("currently-grid").innerHTML = desk.currently
    .map(
      (item) => `
      <div class="currently-item">
        <div class="currently-label">${item.label}</div>
        <div class="currently-value">${item.value}</div>
      </div>
    `
    )
    .join("");

  el("palette-strip").innerHTML = desk.palette
    .map(
      (sw) => `
      <div class="swatch-chip" title="${sw.hex}">
        <span class="swatch-dot" style="background:${sw.hex}"></span>
        <span>${sw.name}</span>
      </div>
    `
    )
    .join("");

  el("toolbox-wrap").innerHTML = desk.toolbox
    .map((tool) => `<span class="toolbox-pill">${tool}</span>`)
    .join("");
}

function renderNotesSection() {
  const listEl = el("notes-list");
  listEl.innerHTML = PROFILE.notes
    .map(
      (note) => `
      <button type="button" class="note-row" data-note-id="${note.id}">
        <span class="note-date">${note.date}</span>
        <div>
          <div class="note-main-title">${note.title}</div>
          <p class="note-excerpt">${note.excerpt}</p>
        </div>
        <div class="note-meta-right">
          <span class="tag-pill">${note.tag}</span>
          <span>${note.readTime} →</span>
        </div>
      </button>
    `
    )
    .join("");

  listEl.querySelectorAll(".note-row").forEach((row) => {
    row.addEventListener("click", () => {
      const note = PROFILE.notes.find((n) => n.id === row.dataset.noteId);
      if (note) openNoteModal(note);
    });
  });
}

/* ==========================================================================
   4. Accessible Detail Modal
   ========================================================================== */

let lastFocusedBeforeModal = null;

function openModal({ kicker, title, bodyHtml }) {
  const backdrop = el("detail-modal");
  lastFocusedBeforeModal = document.activeElement;
  el("modal-kicker").textContent = kicker;
  el("modal-title").textContent = title;
  el("modal-body").innerHTML = bodyHtml;

  backdrop.classList.add("is-open");
  backdrop.setAttribute("aria-hidden", "false");
  el("modal-close-btn").focus();
}

function closeModal() {
  const backdrop = el("detail-modal");
  backdrop.classList.remove("is-open");
  backdrop.setAttribute("aria-hidden", "true");
  if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
    lastFocusedBeforeModal.focus();
  }
}

function openWorkModal(work) {
  openModal({
    kicker: `${work.category} · ${work.year} · ${work.role}`,
    title: work.title,
    bodyHtml: `
      <p style="margin-top:0;font-weight:500;">${work.subtitle}</p>
      <div class="modal-prose">
        <p>${work.story}</p>
      </div>
      <div class="panel-heading" style="margin-top:18px;">Highlights</div>
      <ul class="modal-highlights">
        ${work.highlights.map((h) => `<li>${h}</li>`).join("")}
      </ul>
      <div class="work-tags" style="margin-top:16px;">
        ${work.stack.map((s) => `<span class="tag-pill">${s}</span>`).join("")}
      </div>
    `
  });
}

function openNoteModal(note) {
  openModal({
    kicker: `${note.date} · ${note.tag} · ${note.readTime}`,
    title: note.title,
    bodyHtml: `
      ${note.quote ? `<blockquote class="modal-quote">“${note.quote}”</blockquote>` : ""}
      <div class="modal-prose">
        ${note.paragraphs.map((p) => `<p>${p}</p>`).join("")}
      </div>
    `
  });
}

function initModalEvents() {
  const backdrop = el("detail-modal");
  el("modal-close-btn").addEventListener("click", closeModal);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
      closeModal();
    }
  });
}

/* ==========================================================================
   5. Stamp Pad Guestbook (localStorage persisted)
   ========================================================================== */

function initStampPad() {
  const pickerEl = el("stamp-picker");
  const canvasEl = el("stamp-canvas");
  const countEl = el("stamp-count");
  const placeholderEl = el("stamp-placeholder");
  const clearBtn = el("stamp-clear-btn");

  let selectedSymbol = STAMP_CHOICES[0];

  const defaultSeeds = [
    { symbol: "✦", x: 18, y: 36, rot: -12 },
    { symbol: "☕", x: 52, y: 64, rot: 8 },
    { symbol: "✿", x: 82, y: 38, rot: -6 }
  ];

  function loadStamps() {
    try {
      const raw = window.localStorage.getItem(STAMP_STORAGE_KEY);
      if (!raw) return [...defaultSeeds];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [...defaultSeeds];
    } catch {
      return [...defaultSeeds];
    }
  }

  function saveStamps(list) {
    try {
      window.localStorage.setItem(STAMP_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota errors
    }
  }

  let stamps = loadStamps();

  function renderPicker() {
    pickerEl.innerHTML = STAMP_CHOICES.map(
      (sym) =>
        `<button type="button" class="stamp-choice ${sym === selectedSymbol ? "is-selected" : ""}" data-symbol="${sym}" aria-label="印章 ${sym}">${sym}</button>`
    ).join("");

    pickerEl.querySelectorAll(".stamp-choice").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedSymbol = btn.dataset.symbol;
        renderPicker();
      });
    });
  }

  function renderStamps() {
    canvasEl.querySelectorAll(".stamp-mark").forEach((node) => node.remove());
    placeholderEl.style.display = stamps.length ? "none" : "grid";

    stamps.forEach((st) => {
      const span = document.createElement("span");
      span.className = "stamp-mark";
      span.textContent = st.symbol;
      span.style.left = `${st.x}%`;
      span.style.top = `${st.y}%`;
      span.style.setProperty("--srot", `${st.rot}deg`);
      canvasEl.appendChild(span);
    });

    countEl.textContent = `${stamps.length} stamps collected locally`;
  }

  canvasEl.addEventListener("click", (e) => {
    const rect = canvasEl.getBoundingClientRect();
    const x = Math.min(94, Math.max(6, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(88, Math.max(12, ((e.clientY - rect.top) / rect.height) * 100));
    const rot = Math.round((Math.random() - 0.5) * 32);

    stamps.push({ symbol: selectedSymbol, x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), rot });
    saveStamps(stamps);
    renderStamps();
  });

  clearBtn.addEventListener("click", () => {
    stamps = [];
    saveStamps(stamps);
    renderStamps();
    showToast("明信片已清空，点击空白处可重新盖章");
  });

  renderPicker();
  renderStamps();
}

/* ==========================================================================
   6. Theme Switcher, Live Clock, Scroll-Spy & Vinyl
   ========================================================================== */

function initThemeSwitcher(bgCloud) {
  const buttons = document.querySelectorAll("[data-theme-btn]");
  const saved = (() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) || "dusk";
    } catch {
      return "dusk";
    }
  })();

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    buttons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.themeBtn === theme);
    });
    if (theme === "cloud") {
      bgCloud.start();
    } else {
      bgCloud.stop();
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.themeBtn));
  });

  applyTheme(saved);
}

function initClock() {
  const clockEl = el("live-clock");
  const { location, timezone } = PROFILE.identity;
  const city = location.split(",")[0].trim();

  function update() {
    try {
      const formatted = new Intl.DateTimeFormat("zh-CN", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(new Date());
      clockEl.textContent = `${city} · ${formatted}`;
    } catch {
      const now = new Date();
      clockEl.textContent = `${city} · ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    }
  }

  update();
  window.setInterval(update, 30000);
}

function initNavigation() {
  const menuBtn = el("mobile-menu-btn");
  const drawer = el("mobile-drawer");
  const navLinks = document.querySelectorAll("[data-nav]");
  const dockNav = el("dock-nav");
  const glider = el("dock-glider");
  const dockLinks = dockNav ? Array.from(dockNav.querySelectorAll(".dock-link")) : [];

  let activeSectionId = "intro";

  function moveGliderToLink(targetLink) {
    if (!glider || !targetLink || !dockNav) return;
    if (dockNav.offsetParent === null) return;
    glider.style.width = `${targetLink.offsetWidth}px`;
    glider.style.transform = `translate3d(${targetLink.offsetLeft}px, 0, 0)`;
  }

  function syncActiveGlider() {
    const activeDockLink = dockLinks.find((a) => a.dataset.nav === activeSectionId) || dockLinks[0];
    moveGliderToLink(activeDockLink);
  }

  dockLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => moveGliderToLink(link));
    link.addEventListener("focus", () => moveGliderToLink(link));
  });

  if (dockNav) {
    dockNav.addEventListener("mouseleave", syncActiveGlider);
  }

  // Mobile menu toggle
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const isOpen = drawer.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Agent Wrangler Lanyard ID Pass Popover + Interactive Feed Widget
  const idTrigger = el("dock-id-trigger");
  const idCard = el("agent-id-card");
  const feedBtn = el("agent-feed-btn");
  const feedLog = el("agent-pet-log");
  const feedCountEl = el("agent-feed-count");
  const FEED_KEY = "mitarai-agent-feed-count";

  const feedReactions = [
    "⚡ 投喂成功！Agent 正在把 KDA 衰减折进段边界…",
    "🛡️ 警报拦截：Agent 揪出 1 条 MutexMismatch 重叠隐患！",
    "📐 3,211 组纯 CPU Factory 扫雷全绿，准备上实卡！",
    "🚀 MTE-Cube 双缓冲流水对齐，直逼 Roofline 上限！",
    "🎯 窄分段 HC<8 自动切入 vf.gather，507035 退散！",
    "☕ 六臂 ABBA 交错盲测净收益达标，饲养员去冲咖啡啦～"
  ];

  let feedCount = (() => {
    try {
      return Number(window.localStorage.getItem(FEED_KEY) || 0);
    } catch {
      return 0;
    }
  })();

  if (feedCountEl) {
    feedCountEl.textContent = `已投喂 ${feedCount} 次`;
  }

  if (feedBtn) {
    feedBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      feedCount += 1;
      try {
        window.localStorage.setItem(FEED_KEY, String(feedCount));
      } catch {
        // Ignore storage quota errors
      }
      if (feedCountEl) feedCountEl.textContent = `已投喂 ${feedCount} 次`;
      if (feedLog) {
        feedLog.textContent = feedReactions[(feedCount - 1) % feedReactions.length];
      }
    });
  }

  function closeIdCard() {
    if (!idCard || !idTrigger) return;
    idCard.classList.remove("is-open");
    idCard.setAttribute("aria-hidden", "true");
    idTrigger.setAttribute("aria-expanded", "false");
  }

  if (idTrigger && idCard) {
    idTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !idCard.classList.contains("is-open");
      idCard.classList.toggle("is-open", willOpen);
      idCard.setAttribute("aria-hidden", String(!willOpen));
      idTrigger.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", (e) => {
      if (idCard.classList.contains("is-open") && !e.target.closest("#agent-id-card, #dock-id-trigger")) {
        closeIdCard();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && idCard.classList.contains("is-open")) {
        closeIdCard();
      }
    });
  }

  // Quick Playbook Trigger + Global Ctrl+K / Cmd+K Shortcut
  const dockPlaybookBtn = el("dock-playbook-btn");
  if (dockPlaybookBtn) {
    dockPlaybookBtn.addEventListener("click", () => {
      if (knowledgeHub) knowledgeHub.openPlaybookModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (knowledgeHub) knowledgeHub.openPlaybookModal();
    }
  });

  // Scroll Progress Ring & Left Magazine Spine Fill
  const ringBar = el("dock-ring-bar");
  const ringPct = el("dock-ring-pct");
  const spineFill = el("spine-fill");
  const circumference = 2 * Math.PI * 14; // r=14 => ~87.96
  let scrollTicking = false;

  function updateScrollProgress() {
    scrollTicking = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const pct = Math.round(ratio * 100);

    if (ringBar) {
      ringBar.style.strokeDasharray = `${circumference.toFixed(2)}`;
      ringBar.style.strokeDashoffset = `${(circumference * (1 - ratio)).toFixed(2)}`;
    }
    if (ringPct) ringPct.textContent = `${pct}%`;
    if (spineFill) spineFill.style.height = `${pct}%`;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollProgress);
      }
    },
    { passive: true }
  );
  updateScrollProgress();

  // Scroll-Spy IntersectionObserver
  const sections = ["intro", "works", "desk", "notes", "contact"]
    .map((id) => el(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            activeSectionId = entry.target.id;
            navLinks.forEach((a) => {
              a.classList.toggle("is-active", a.dataset.nav === activeSectionId);
            });
            syncActiveGlider();
          }
        });
      },
      { rootMargin: "-26% 0px -55% 0px", threshold: 0.01 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  window.requestAnimationFrame(syncActiveGlider);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncActiveGlider);
  }
  window.addEventListener("resize", syncActiveGlider);
}

function initVinylWidget() {
  const card = el("vinyl-card");
  const btn = el("vinyl-toggle-btn");
  const icon = el("vinyl-btn-icon");
  const text = el("vinyl-btn-text");
  const player = createVinylAudio();

  btn.addEventListener("click", () => {
    const playing = player.toggle();
    card.classList.toggle("is-playing", playing);
    icon.textContent = playing ? "❚❚" : "▶";
    text.textContent = playing ? "Playing" : "Play Ambient";
  });
}

function initEmailCopy() {
  const copyBtn = el("copy-email-btn");
  copyBtn.addEventListener("click", async () => {
    const email = PROFILE.identity.email;
    try {
      await navigator.clipboard.writeText(email);
      showToast(`已复制邮箱：${email}`);
    } catch {
      const temp = document.createElement("input");
      temp.value = email;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      temp.remove();
      showToast(`已复制邮箱：${email}`);
    }
  });
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */

function bootstrap() {
  knowledgeHub = createKnowledgeHub();
  hydrateIdentityAndHero();

  ["hero-open-kb-btn", "desk-open-kb-btn"].forEach((btnId) => {
    const btn = el(btnId);
    if (btn) {
      btn.addEventListener("click", () => knowledgeHub.openOperatorMathHub());
    }
  });

  const heroTilingBtn = el("hero-open-tiling-btn");
  if (heroTilingBtn) {
    heroTilingBtn.addEventListener("click", () => knowledgeHub.openTilingModal());
  }
  renderWorksSection();
  renderDeskSection();
  renderNotesSection();
  initModalEvents();
  initStampPad();
  initClock();
  initNavigation();
  initVinylWidget();
  initEmailCopy();

  // Initialize draggable moodboard
  initMoodboard(el("moodboard-canvas-area"), el("reset-moodboard"));

  // Initialize Cloud Canvases
  const cardCloud = createCloudCanvas(el("card-cloud-canvas"), { intensity: 1 });
  const bgCloud = createCloudCanvas(el("bg-cloud-canvas"), { intensity: 0.65 });
  cardCloud.start();
  initThemeSwitcher(bgCloud);

  // Initialize Entrance Preloader & Nano Banana Image Reveal FX
  fxController = initFXController({
    monogram: PROFILE.identity.monogram,
    name: PROFILE.identity.fullName,
    avatarUrl: PROFILE.identity.avatarUrl
  });
  fxController.runIntroSequence();

  const replayBtn = el("replay-fx-btn");
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      fxController.replayAllFX();
    });
  }

  window.addEventListener("resize", () => {
    cardCloud.resize();
    if (document.documentElement.getAttribute("data-theme") === "cloud") {
      bgCloud.resize();
    }
  });
}

bootstrap();
