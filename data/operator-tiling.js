/**
 * Tiling 分块 · 占满 L1 · 流水排布 · 消除拖尾 · 看懂泳道图（5 张深度实战图解卡）
 */

const frac = (num, den) =>
  `<span class="math-frac"><span>${num}</span><span>${den}</span></span>`;

export const TILING_PIPELINE_ITEMS = [
  {
    id: "tiling-01-l1-packing",
    index: "T1",
    badge: "TILING 01",
    shortLabel: "占满L1账本",
    title: "如何分块才能「占满 L1 / UB 又不爆仓」",
    subtitle: "L1 / UB Double-Buffer Packing & Square-Tile Principle",
    boundType: "容量上限 × 最大化数据复用",
    tagline:
      "好的 Tiling 不是盲目切最大块，而是在预留 Ping-Pong 双缓冲的前提下贴着 L1/UB 85%~90% 水位线走，并用接近正方形的分块把单字节复用率拉满。",
    keyFormulaTitle: "片上容量账本与黄金正方形法则",
    formulas: [
      {
        label: "双缓冲容量红线不等式（以 512KB L1 / 256KB UB 为例）",
        expr: `2 × (<span class="m-op">Bytes</span>(<i>A</i><sub>tile</sub>) + <span class="m-op">Bytes</span>(<i>B</i><sub>tile</sub>)) + <span class="m-op">Workspace</span> ≤ <span class="m-op">Cap</span><sub>L1/UB</sub>`,
        note: "开启 Ping-Pong 双缓冲意味着输入块在片上占 2 份内存！若单份占了 70% L1，开双缓冲必爆 F00008；单拍工作集应控制在总容量 42%~45% 以内。"
      },
      {
        label: "最小周长面积比（为什么正方形 Tile 最省带宽）",
        expr: `<span class="m-op">Reuse</span> ∝ ${frac("<i>B</i><sub><i>M</i></sub> · <i>B</i><sub><i>N</i></sub>", "<i>B</i><sub><i>M</i></sub> + <i>B</i><sub><i>N</i></sub>")} ≤ ${frac("<span class='m-op'>√</span>(<i>B</i><sub><i>M</i></sub><i>B</i><sub><i>N</i></sub>)", "2")} <span class="m-dim">(当 B_M = B_N 时取等号最大化！)</span>`,
        note: "同样 16384 个输出元素：切 128×128 需搬入 128+128=256 行列；若切成窄条 16×1024 则需搬入 16+1024=1040 行列，HBM 带宽浪费 4 倍！"
      },
      {
        label: "硬件物理对齐粒度（分形与 32B 边界）",
        expr: `<i>B</i><sub><i>M</i></sub>, <i>B</i><sub><i>N</i></sub>, <i>B</i><sub><i>K</i></sub> ∈ 16ℤ<sup>+</sup> <span class="m-dim">(FP16 Cube 16×16 分形)</span>, <span class="m-gap"></span> <span class="m-op">RowPitch</span> ∈ 32B · ℤ<sup>+</sup>`,
        note: "优先从 {64, 128, 256} 档位组合中选型：L1 驻留大 Base Tile（如 128×256），内层再切小步长流式喂入 L0A / L0B。"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 220" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="GM到L1双缓冲与L0C存储层级排布示意图">
        <!-- GM -->
        <rect x="18" y="34" width="112" height="152" rx="12" fill="#ECEAF0"/>
        <text x="74" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2E2D33">GM / HBM</text>
        <rect x="32" y="74" width="84" height="36" rx="7" fill="#583976"/>
        <text x="74" y="96" text-anchor="middle" font-size="10.5" font-weight="600" fill="#FFFFFF">A, B 大矩阵</text>
        <rect x="32" y="122" width="84" height="36" rx="7" fill="#667B6E"/>
        <text x="74" y="144" text-anchor="middle" font-size="10.5" font-weight="600" fill="#FFFFFF">C 输出落盘</text>

        <!-- Arrow GM -> L1 -->
        <line x1="134" y1="92" x2="168" y2="92" stroke="#583976" stroke-width="1.8"/>
        <polygon points="168,87 178,92 168,97" fill="#583976"/>
        <text x="155" y="82" text-anchor="middle" font-size="9" font-family="monospace" fill="#583976">MTE2</text>

        <!-- L1 Buffer (512KB) -->
        <rect x="182" y="22" width="212" height="176" rx="14" fill="#F4F1F8" stroke="#B9A6C9" stroke-width="1.5"/>
        <text x="288" y="44" text-anchor="middle" font-size="11.5" font-weight="700" fill="#583976">L1 Buffer (如 512 KB · 占满 88%)</text>
        <rect x="198" y="56" width="180" height="52" rx="9" fill="#583976"/>
        <text x="288" y="78" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">PING 槽 · A₀ + B₀ (~220 KB)</text>
        <text x="288" y="96" text-anchor="middle" font-size="9.5" fill="#DBD9D6">当前拍供 L0A / L0B 消费</text>

        <rect x="198" y="116" width="180" height="52" rx="9" fill="#667B6E"/>
        <text x="288" y="138" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">PONG 槽 · A₁ + B₁ (~220 KB)</text>
        <text x="288" y="156" text-anchor="middle" font-size="9.5" fill="#E5EBE7">后台并发预取下一拍数据</text>
        <text x="288" y="186" text-anchor="middle" font-size="9.5" fill="#666666">预留 ~10% 安全余量给对齐与元数据</text>

        <!-- Arrow L1 -> Cube -->
        <line x1="398" y1="92" x2="432" y2="92" stroke="#2E2D33" stroke-width="1.8"/>
        <polygon points="432,87 442,92 432,97" fill="#2E2D33"/>
        <text x="418" y="82" text-anchor="middle" font-size="9" font-family="monospace" fill="#555555">MTE1</text>

        <!-- Cube + L0C + UB -->
        <rect x="446" y="22" width="214" height="82" rx="12" fill="#34323C"/>
        <text x="553" y="48" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">L0A / L0B → Cube → L0C</text>
        <text x="553" y="70" text-anchor="middle" font-size="10" fill="#9AB0A2">128×128 正方形块驻留 FP32 累加</text>
        <text x="553" y="88" text-anchor="middle" font-size="9.5" fill="#CFC7DC">K 维循环完才吐出 1 次 L0C</text>

        <rect x="446" y="116" width="214" height="82" rx="12" fill="#E7ECE9" stroke="#9AB0A2"/>
        <text x="553" y="142" text-anchor="middle" font-size="11" font-weight="700" fill="#2E2D33">UB (256 KB) · Vector 后处理</text>
        <text x="553" y="162" text-anchor="middle" font-size="10" fill="#566B5E">随路融合 Bias / Norm / 激活 / Cast</text>
        <text x="553" y="180" text-anchor="middle" font-size="9.5" fill="#666666">MTE3 一次性突发写回 GM</text>
      </svg>
    `,
    roofline: {
      aiFormula: "当 B_M = B_N = 128 (FP16) 时，单块 A+B 仅占 64KB（若 B_K=128），双缓冲共 128KB，轻松塞进 L1 且计算强度高达 ~64 FLOPs/B。",
      bottleneck: "贪大切成单缓冲 480KB 虽然占满 L1，但丧失 Ping-Pong 并发，MTE2 搬运期间 Cube 被迫停工干等，反而亏 30%+ 吞吐！",
      pushToRoof: [
        "永远优先按「能开启双缓冲（depth=2）的最大近似正方形块」反推 B_M, B_N, B_K。",
        "若算子含共享权重或常驻状态（如 KDA 的状态矩阵 H），将常驻张量钉死在 L1/UB 静态区，仅对流式输入 Q/K/V 开双缓冲。",
        "写一个纯数学 Tiling Searcher：遍历 {32, 64, 128, 256} 候选集，过滤掉超 L1/UB 预算的组合后，选理论周期数最小的一组。"
      ]
    },
    pitfalls: "别忘了把 Vector 后处理所需的 FP32 临时 Buffer（比 FP16 大一倍！）算进 UB 账本，否则融合激活函数时会直接撑爆 256KB UB。"
  },
  {
    id: "tiling-02-pipeline-overlap",
    index: "T2",
    badge: "TILING 02",
    shortLabel: "排满流水线",
    title: "如何把流水排好：掩盖访存与消除气泡",
    subtitle: "Three-Stage Pipeline Balancing (Prologue · Steady · Epilogue)",
    boundType: "T_step = max(T_MTE, T_Cube, T_Vec)",
    tagline:
      "流水排得好的标准只有一个：进入稳态循环后，最核心的算力引擎（Cube / Vector）几乎没有一丝断档，搬运延迟被 100% 藏在计算阴影里。",
    keyFormulaTitle: "流水平衡方程与 K 维步长调优",
    formulas: [
      {
        label: "三级流水稳态吞吐耗时公式",
        expr: `<i>T</i><sub>total</sub> ≈ <i>T</i><sub>prologue</sub> + (<i>N</i><sub>steps</sub> − 1) · <span class="m-op">max</span>(<i>T</i><sub>MTE2</sub>, <i>T</i><sub>Cube</sub>, <i>T</i><sub>Vec+MTE3</sub>) + <i>T</i><sub>epilogue</sub>`,
        note: "只有当 T_Cube ≥ T_MTE2 且 T_Cube ≥ T_Vec 时，算子才真正跑在算力屋顶上；若 T_MTE2 明显更长，说明块切小了导致复用不够。"
      },
      {
        label: "归约维步长 B_K 的甜点权衡",
        expr: `<i>B</i><sub><i>K</i></sub> 过小 <span class="m-arr">⇒</span> 指令发射与同步头占比高； <span class="m-gap"></span> <i>B</i><sub><i>K</i></sub> 过大 <span class="m-arr">⇒</span> 挤占 <i>B</i><sub><i>M</i></sub>, <i>B</i><sub><i>N</i></sub> 降低空间复用`,
        note: "实战甜点通常取 B_K ∈ {64, 128}（FP16 连续 128~256 Bytes 突发访存），既打满 DMA Burst 带宽，又不挤占输出块面积。"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 225" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="单缓冲串行气泡与双缓冲满载流水对比图">
        <!-- Top: Bad Serial Pipeline -->
        <text x="20" y="24" font-size="11" font-weight="700" fill="#583976">✗ 排得差的串行/伪流水（同一时刻只有 1 个单元干活，气泡 > 50%）：</text>
        <rect x="20" y="34" width="640" height="58" rx="10" fill="#F4EFF4"/>
        <text x="32" y="54" font-size="9.5" font-family="monospace" fill="#666666">MTE2</text>
        <rect x="78" y="42" width="76" height="16" rx="4" fill="#B9A6C9"/>
        <rect x="314" y="42" width="76" height="16" rx="4" fill="#B9A6C9"/>
        <text x="32" y="76" font-size="9.5" font-family="monospace" fill="#666666">Cube</text>
        <rect x="158" y="64" width="84" height="16" rx="4" fill="#583976"/>
        <rect x="394" y="64" width="84" height="16" rx="4" fill="#583976"/>
        <rect x="246" y="42" width="64" height="38" rx="4" fill="none" stroke="#583976" stroke-dasharray="3 3"/>
        <text x="278" y="65" text-anchor="middle" font-size="9.5" font-weight="700" fill="#583976">巨大气泡!</text>

        <!-- Bottom: Good Double-Buffered Pipeline -->
        <text x="20" y="116" font-size="11" font-weight="700" fill="#566B5E">✓ 排得好的 Ping-Pong 三级重叠流水（Cube 零断档连续满载）：</text>
        <rect x="20" y="126" width="640" height="84" rx="10" fill="#EDF2EE"/>
        <text x="32" y="147" font-size="9.5" font-family="monospace" fill="#555555">MTE2</text>
        <rect x="78" y="135" width="96" height="17" rx="4" fill="#B9A6C9"/><text x="126" y="147" text-anchor="middle" font-size="9" font-weight="700" fill="#222222">Load T0</text>
        <rect x="180" y="135" width="96" height="17" rx="4" fill="#B9A6C9"/><text x="228" y="147" text-anchor="middle" font-size="9" font-weight="700" fill="#222222">Load T1</text>
        <rect x="292" y="135" width="96" height="17" rx="4" fill="#B9A6C9"/><text x="340" y="147" text-anchor="middle" font-size="9" font-weight="700" fill="#222222">Load T2</text>
        <rect x="404" y="135" width="96" height="17" rx="4" fill="#B9A6C9"/><text x="452" y="147" text-anchor="middle" font-size="9" font-weight="700" fill="#222222">Load T3</text>

        <text x="32" y="171" font-size="9.5" font-family="monospace" fill="#555555">Cube</text>
        <rect x="178" y="159" width="108" height="18" rx="4" fill="#583976"/><text x="232" y="172" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">Compute T0</text>
        <rect x="290" y="159" width="108" height="18" rx="4" fill="#583976"/><text x="344" y="172" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">Compute T1</text>
        <rect x="402" y="159" width="108" height="18" rx="4" fill="#583976"/><text x="456" y="172" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">Compute T2</text>
        <rect x="514" y="159" width="108" height="18" rx="4" fill="#583976"/><text x="568" y="172" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">Compute T3</text>

        <text x="32" y="195" font-size="9.5" font-family="monospace" fill="#555555">Vec/Out</text>
        <rect x="290" y="183" width="92" height="17" rx="4" fill="#667B6E"/><text x="336" y="195" text-anchor="middle" font-size="9" font-weight="600" fill="#FFFFFF">Epilog T0</text>
        <rect x="402" y="183" width="92" height="17" rx="4" fill="#667B6E"/><text x="448" y="195" text-anchor="middle" font-size="9" font-weight="600" fill="#FFFFFF">Epilog T1</text>
        <rect x="514" y="183" width="92" height="17" rx="4" fill="#667B6E"/><text x="560" y="195" text-anchor="middle" font-size="9" font-weight="600" fill="#FFFFFF">Epilog T2</text>
      </svg>
    `,
    roofline: {
      aiFormula: "理想流水下总耗时从 T_MTE + T_Cube + T_Vec 直接压缩至 max(T_MTE, T_Cube, T_Vec)，端到端接近 2×~2.5× 提速。",
      bottleneck: "过度使用粗粒度全局屏障（PipeBarrier_ALL）或把 Ping/Pong 两个槽绑了同一个 mutex_id，会瞬间把并行流水退化成串行楼梯！",
      pushToRoof: [
        "只用最细粒度的点对点同步（Event Flag：MTE2→MTE1→Cube→Vec→MTE3），绝不在主循环里插全局 Barrier。",
        "Ping 槽与 Pong 槽必须分配独立 mutex_id（depth=2），确保第 i+1 块预取与第 i 块计算零锁冲突。",
        "把跨步不连续的 Gather/Transpose 尽量提在 Prologue 或交由 MTE 硬件随路完成，别塞在稳态内循环卡住 Vector。"
      ]
    },
    pitfalls: "如果循环总步数 N_steps = 1（只切了 1 个巨大块），双缓冲根本没有第 2 拍可重叠，Prologue + Epilogue 开销反而白占一半时间！"
  },
  {
    id: "tiling-03-wave-tail",
    index: "T3",
    badge: "TILING 03",
    shortLabel: "消除多核拖尾",
    title: "避免拖尾 ①：消灭多核「波次拖尾（Wave Quantization）」",
    subtitle: "Core-Divisible Tiling, Split-K & Stream-K Load Balancing",
    boundType: "拒绝 1 核干活 23 核围观",
    tagline:
      "单核流水排得再满，如果 24 个核切出 25 个任务块，最后一波 23 个核空转陪跑 1 个核，整算子有效算力瞬间腰斩！",
    keyFormulaTitle: "波次效率模型与核数对齐策略",
    formulas: [
      {
        label: "多核波次量化效率公式（Wave Efficiency）",
        expr: `<i>N</i><sub>waves</sub> = ⌈ ${frac("<i>N</i><sub>tiles</sub>", "<i>N</i><sub>cores</sub>")} ⌉, <span class="m-gap"></span> <i>η</i><sub>wave</sub> = ${frac("<i>N</i><sub>tiles</sub>", "<i>N</i><sub>waves</sub> · <i>N</i><sub>cores</sub>")}`,
        note: "例：N_cores = 24，当 N_tiles = 25 时，N_waves = 2，波次效率 η = 25 / 48 = 52.1%！几乎白白丢掉一半芯片算力！"
      },
      {
        label: "Split-K / Stream-K 均摊总工作量",
        expr: `<i>N</i><sub>tiles</sub> &lt; <i>N</i><sub>cores</sub> <span class="m-arr">⇒</span> 沿归约维 <i>K</i> 切 <i>S</i><sub><i>k</i></sub> 份，使 <i>N</i><sub>tiles</sub> · <i>S</i><sub><i>k</i></sub> ≡ 0 (<span class="m-op">mod</span> <i>N</i><sub>cores</sub>)`,
        note: "输出块不够分时拆 K 维喂饱全核；或直接用 Stream-K 把总乘加块 M·N·K 除以 N_cores 等长切片分给每个物理核，所有核同一微秒下班！"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 220" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="多核Wave拖尾与Stream-K均衡收尾对比图">
        <!-- Left: Wave Tail Disaster -->
        <rect x="18" y="20" width="310" height="180" rx="12" fill="#F4EFF4" stroke="#B9A6C9"/>
        <text x="34" y="42" font-size="11" font-weight="700" fill="#583976">✗ 波次拖尾：24 核跑 25 个 Tile (耗时 2T)</text>
        <text x="34" y="68" font-size="9.5" font-family="monospace" fill="#555555">Core 00</text>
        <rect x="86" y="55" width="106" height="18" rx="4" fill="#583976"/><text x="139" y="68" text-anchor="middle" font-size="9" fill="#FFF">Wave 1 (T0)</text>
        <rect x="196" y="55" width="106" height="18" rx="4" fill="#583976"/><text x="249" y="68" text-anchor="middle" font-size="9" fill="#FFF">Wave 2 (T24)</text>

        <text x="34" y="96" font-size="9.5" font-family="monospace" fill="#555555">Core 01</text>
        <rect x="86" y="83" width="106" height="18" rx="4" fill="#583976"/>
        <rect x="196" y="83" width="106" height="18" rx="4" fill="none" stroke="#B9A6C9" stroke-dasharray="3 3"/>
        <text x="249" y="96" text-anchor="middle" font-size="9" fill="#888888">IDLE 空转等待</text>

        <text x="34" y="124" font-size="9.5" font-family="monospace" fill="#555555">Core 23</text>
        <rect x="86" y="111" width="106" height="18" rx="4" fill="#583976"/>
        <rect x="196" y="111" width="106" height="18" rx="4" fill="none" stroke="#B9A6C9" stroke-dasharray="3 3"/>
        <text x="249" y="124" text-anchor="middle" font-size="9" fill="#888888">IDLE 空转等待</text>

        <text x="173" y="162" text-anchor="middle" font-size="10.5" font-weight="700" fill="#583976">23 个核干等 1 个核 → 算力白丢 48%</text>
        <text x="173" y="182" text-anchor="middle" font-size="10" fill="#666666">Profiler 特征：仅 1~2 条核泳道突出一截长尾巴</text>

        <!-- Right: Balanced Waves -->
        <rect x="352" y="20" width="310" height="180" rx="12" fill="#EDF2EE" stroke="#9AB0A2"/>
        <text x="368" y="42" font-size="11" font-weight="700" fill="#566B5E">✓ 微调分块 / Stream-K 均摊 (耗时 1.04T!)</text>
        <text x="368" y="68" font-size="9.5" font-family="monospace" fill="#555555">Core 00</text>
        <rect x="420" y="55" width="122" height="18" rx="4" fill="#667B6E"/><text x="481" y="68" text-anchor="middle" font-size="9" fill="#FFF">均摊切片 1/24</text>

        <text x="368" y="96" font-size="9.5" font-family="monospace" fill="#555555">Core 01</text>
        <rect x="420" y="83" width="122" height="18" rx="4" fill="#667B6E"/><text x="481" y="96" text-anchor="middle" font-size="9" fill="#FFF">均摊切片 1/24</text>

        <text x="368" y="124" font-size="9.5" font-family="monospace" fill="#555555">Core 23</text>
        <rect x="420" y="111" width="122" height="18" rx="4" fill="#667B6E"/><text x="481" y="124" text-anchor="middle" font-size="9" fill="#FFF">均摊切片 1/24</text>

        <line x1="544" y1="48" x2="544" y2="136" stroke="#2E2D33" stroke-width="2"/>
        <text x="600" y="94" text-anchor="middle" font-size="10.5" font-weight="700" fill="#566B5E">全核齐平收尾!</text>

        <text x="507" y="162" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2E2D33">波次效率 η 从 52% → 98%+</text>
        <text x="507" y="182" text-anchor="middle" font-size="10" fill="#566B5E">优先选使 N_tiles 略小于 k·N_cores 的分块档位</text>
      </svg>
    `,
    roofline: {
      aiFormula: "Tiling Searcher 的目标函数不能只看单块效率，必须乘上波次效率因子 η_wave = N_tiles / (ceil(N_tiles / Cores) * Cores)！",
      bottleneck: "同一套代码从 24 核芯片迁到 32 核芯片（如 950PR → 950DT）时，原本整除的 48 个块会突然变成 1.5 波，立刻出现严重尾波！",
      pushToRoof: [
        "运行时动态查询物理核心数 `num_cores`，绝不在 Tiling 公式里把核数写死成常量。",
        "当 `N_tiles` 刚好多出 1~3 个尾巴块（如 25、49）时，微调 `B_M` 或 `B_N` 退一档（如 128→96 或 64），凑成满波次往往比大块更快！",
        "Causal Attention 等下三角负载（每行工作量递增）必须做**首尾配对绑核**（Core i 同时领第 i 行与第 N-1-i 行），消除负载偏斜拖尾。"
      ]
    },
    pitfalls: "Causal Mask 下如果按顺序把前一半行分给前一半核、后一半行分给后一半核，最后一个核的计算量是第一个核的几十倍，必出超级长尾！"
  },
  {
    id: "tiling-04-spatial-tail",
    index: "T4",
    badge: "TILING 04",
    shortLabel: "几何尾块处理",
    title: "避免拖尾 ②：非整除「几何尾块（Spatial Tail）」优雅收口",
    subtitle: "Main-Loop / Tail-Loop Separation & 32B Alignment Guard",
    boundType: "主循环零分支 + 尾块零越界",
    tagline:
      "遇到 M=19, N=1025 这种除不尽的残余尾块，既不能让边界判断拖慢 99% 的整块主循环，也不能在最后一个小块上踩穿对齐或混入 NaN。",
    keyFormulaTitle: "主尾剥离架构与 Padding 脏值防护",
    formulas: [
      {
        label: "主循环与尾块无分支剥离（Main / Epilogue Split）",
        expr: `<i>N</i> = <i>q</i> · <i>B</i> + <i>r</i> <span class="m-dim">(0 ≤ r &lt; B)</span> <span class="m-arr">⇒</span> 前 <i>q</i> 块跑无分支满速核 + 仅当 <i>r</i> &gt; 0 跑 1 次 Mask 尾块`,
        note: "绝不要在主循环内部写 `if (idx < N)` 逐拍分支判断——把前 q 个满块剥离出来全速狂飙，尾块单独收口！"
      },
      {
        label: "尾块 Padding 零污染铁律（防 IEEE 754 0 × NaN 传染）",
        expr: `0.0 × <span class="m-op">NaN</span> = <span class="m-op">NaN</span> <span class="m-arr">⇒</span> 片上尾块 Buffer 装载前必须显式清零有效区外元素`,
        note: "若尾块复用整块 Cube 矩阵乘指令，未覆盖的片上旧垃圾内存一旦残留 NaN/Inf，哪怕乘上权重 0 也会把整行输出毒化成 NaN！"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 215" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="主循环满块快路径与几何尾块安全收口图解">
        <!-- Tensor strip -->
        <text x="24" y="30" font-size="11.5" font-weight="700" fill="#2E2D33">输入总长 N = 412（按 B = 128 切分 → 3 个整块 + 1 个宽 28 的几何尾块）：</text>

        <rect x="24" y="44" width="146" height="48" rx="8" fill="#583976"/>
        <text x="97" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">Full Tile 0 (128)</text>
        <text x="97" y="83" text-anchor="middle" font-size="9.5" fill="#DBD9D6">满对齐 · 零分支流水</text>

        <rect x="178" y="44" width="146" height="48" rx="8" fill="#583976"/>
        <text x="251" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">Full Tile 1 (128)</text>
        <text x="251" y="83" text-anchor="middle" font-size="9.5" fill="#DBD9D6">满对齐 · 零分支流水</text>

        <rect x="332" y="44" width="146" height="48" rx="8" fill="#583976"/>
        <text x="405" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">Full Tile 2 (128)</text>
        <text x="405" y="83" text-anchor="middle" font-size="9.5" fill="#DBD9D6">满对齐 · 零分支流水</text>

        <!-- Tail Tile -->
        <rect x="486" y="44" width="82" height="48" rx="8" fill="#667B6E"/>
        <text x="527" y="66" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">Tail (r=28)</text>
        <text x="527" y="83" text-anchor="middle" font-size="9" fill="#E5EBE7">有效数据</text>

        <rect x="570" y="44" width="86" height="48" rx="8" fill="#ECEAE6" stroke="#9AB0A2" stroke-dasharray="4 3"/>
        <text x="613" y="66" text-anchor="middle" font-size="10" font-weight="700" fill="#566B5E">Pad 补零区</text>
        <text x="613" y="83" text-anchor="middle" font-size="9" fill="#666666">禁写回越界GM</text>

        <!-- Three Rules Cards -->
        <rect x="24" y="114" width="202" height="82" rx="10" fill="#F4F1F8"/>
        <text x="38" y="138" font-size="11" font-weight="700" fill="#583976">① 读入防越界 &amp; 补零</text>
        <text x="38" y="158" font-size="10" fill="#444444">按有效长度 r 搬运或加谓词</text>
        <text x="38" y="176" font-size="10" fill="#444444">片上对齐余数区填 0 防 NaN</text>

        <rect x="239" y="114" width="202" height="82" rx="10" fill="#EDF2EE"/>
        <text x="253" y="138" font-size="11" font-weight="700" fill="#566B5E">② 窄分段 (&lt;32B) 换 Gather</text>
        <text x="253" y="158" font-size="10" fill="#444444">若分段步长缩至 4/8/16B</text>
        <text x="253" y="176" font-size="10" fill="#444444">切 vf.gather/scatter 防 507035</text>

        <rect x="454" y="114" width="202" height="82" rx="10" fill="#34323C"/>
        <text x="468" y="138" font-size="11" font-weight="700" fill="#9AB0A2">③ 写回严守原子/字节边界</text>
        <text x="468" y="158" font-size="10" fill="#DBD9D6">MTE3 写回只落盘 r 个有效元素</text>
        <text x="468" y="176" font-size="10" fill="#DBD9D6">严禁整块写回踩坏相邻样本内存</text>
      </svg>
    `,
    roofline: {
      aiFormula: "主尾剥离后，95%+ 的整块享受 100% 硬件对齐突发带宽与零分支发射，尾块开销被摊薄到 < 2%。",
      bottleneck: "当总维度本身就很小（如 T=19, r=19 < B=64），整个算子只有 1 个尾块，此时若尾块路径写得太粗糙就会成为 100% 的耗时！",
      pushToRoof: [
        "针对小 Shape 设多级静态档位（如 B ∈ {16, 32, 64, 128}）：T=19 时选 B=32 而非 B=128，减少无用 Padding 乘加浪费。",
        "在 Softmax / Attention 尾块中，Padding 的 Key 列必须填 `-Inf`（而非 `0`！因为 `exp(0) = 1` 会分走真实概率权重！）。",
        "定向构造 `1, tile-1, tile, tile+1, 2*tile-1` 五连击探针，专门轰炸尾块读写边界。"
      ]
    },
    pitfalls: "两大经典精度惨案：MatMul Padding 没清零混入 `NaN`，以及 Attention Mask 把尾块填成 `0` 而不是 `-Inf` 导致 `e⁰=1` 算错分母！"
  },
  {
    id: "tiling-05-read-trace-diagrams",
    index: "T5",
    badge: "TILING 05",
    shortLabel: "手把手看流水图",
    title: "示意图与 Profiler 泳道图到底怎么看？（4 步读图法）",
    subtitle: "Reading Swimlane Timeline Traces Like a Veteran",
    boundType: "30 秒一眼定位真瓶颈",
    tagline:
      "拿到一张密密麻麻的 Profiler 泳道图（MindStudio / Ascend Insight / Perfetto），不用慌——按下面 ①②③④ 四个视觉特征扫一眼，30 秒就能定出下一轮改哪行代码。",
    keyFormulaTitle: "泳道图 4 大黄金视觉判据",
    formulas: [
      {
        label: "判据 ① & ②：横看「哪条泳道最满」定瓶颈，竖切「是否三层同亮」查双缓冲",
        expr: `<span class="m-op">MTE2 满而 Cube 空</span> ⇒ 访存墙 &nbsp;|&nbsp; <span class="m-op">斜向楼梯状单亮</span> ⇒ 伪流水（锁死或未开双缓冲）`,
        note: "拉一条竖直参考线切过稳态区：必须同时切中 MTE2(下一拍) + Cube(当前拍) + Vec/MTE3(上一拍) 才算真重叠！"
      },
      {
        label: "判据 ③ & ④：右看「多核收尾参差度」抓拖尾，间看「核间灰色断崖」抓同步",
        expr: `<span class="m-op">少数核长尾突出</span> ⇒ 波次/负载不均 &nbsp;|&nbsp; <span class="m-op">Kernel 间大片空白</span> ⇒ Host 发射慢 / D2H 回读 / JIT`,
        note: "遇到核间大断崖，去搜源码里的 `.item()`、`.cpu()`、多余 `synchronize()` 或未命中缓存的动态 Shape 重编译！"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 240" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Profiler泳道图四步诊断解剖示意图">
        <!-- Header ruler -->
        <rect x="16" y="12" width="648" height="22" rx="6" fill="#34323C"/>
        <text x="30" y="27" font-size="9.5" font-family="monospace" fill="#DBD9D6">TIMELINE TRACE  0.0ms ──────── 0.4ms ──────── 0.8ms ──────── 1.2ms ──────── 1.6ms</text>

        <!-- Symptom 1 & 2 Box -->
        <rect x="16" y="42" width="648" height="92" rx="10" fill="#F4EFF4" stroke="#B9A6C9"/>
        <text x="28" y="60" font-size="10.5" font-weight="700" fill="#583976">病态图特征解剖（一眼抓出 3 个 Bug）：</text>

        <text x="28" y="80" font-size="9.5" font-family="monospace" fill="#555555">Core0 MTE2</text>
        <rect x="102" y="69" width="90" height="14" rx="3" fill="#583976"/>
        <rect x="242" y="69" width="90" height="14" rx="3" fill="#583976"/>

        <text x="28" y="99" font-size="9.5" font-family="monospace" fill="#555555">Core0 Cube</text>
        <rect x="194" y="88" width="44" height="14" rx="3" fill="#667B6E"/>
        <rect x="334" y="88" width="44" height="14" rx="3" fill="#667B6E"/>

        <text x="28" y="118" font-size="9.5" font-family="monospace" fill="#555555">Core1..23</text>
        <rect x="102" y="107" width="160" height="14" rx="3" fill="#B9A6C9"/>
        <text x="272" y="118" font-size="9.5" font-weight="700" fill="#583976">← ③ 其他核早早结束，Core0 单独拖尾!</text>

        <!-- Callout annotations -->
        <text x="140" y="98" text-anchor="middle" font-size="8.5" font-weight="700" fill="#583976">① MTE长/Cube短(卡访存)</text>
        <text x="392" y="79" font-size="9" font-weight="700" fill="#583976">② 斜楼梯不重叠(双缓冲失效)</text>

        <!-- Gap symptom -->
        <rect x="536" y="64" width="66" height="58" rx="6" fill="#FFFFFF" stroke="#583976" stroke-dasharray="3 3"/>
        <text x="569" y="90" text-anchor="middle" font-size="9" font-weight="700" fill="#583976">④ 灰色断崖</text>
        <text x="569" y="104" text-anchor="middle" font-size="8.5" fill="#555555">D2H回读!</text>
        <rect x="608" y="69" width="44" height="48" rx="5" fill="#34323C"/>
        <text x="630" y="97" text-anchor="middle" font-size="8.5" fill="#FFF">Next</text>

        <!-- Healthy Target Box -->
        <rect x="16" y="144" width="648" height="84" rx="10" fill="#EDF2EE" stroke="#9AB0A2"/>
        <text x="28" y="162" font-size="10.5" font-weight="700" fill="#566B5E">健康毕业图标准（竖切三层同亮 + Cube 密不透风 + 多核右端刀切般齐平）：</text>

        <text x="28" y="181" font-size="9.5" font-family="monospace" fill="#555555">MTE2 泳道</text>
        <rect x="102" y="170" width="84" height="13" rx="3" fill="#B9A6C9"/>
        <rect x="192" y="170" width="84" height="13" rx="3" fill="#B9A6C9"/>
        <rect x="282" y="170" width="84" height="13" rx="3" fill="#B9A6C9"/>

        <text x="28" y="198" font-size="9.5" font-family="monospace" fill="#555555">Cube 泳道</text>
        <rect x="188" y="187" width="92" height="14" rx="3" fill="#583976"/>
        <rect x="282" y="187" width="92" height="14" rx="3" fill="#583976"/>
        <rect x="376" y="187" width="92" height="14" rx="3" fill="#583976"/>

        <text x="28" y="215" font-size="9.5" font-family="monospace" fill="#555555">Vec/MTE3</text>
        <rect x="282" y="204" width="80" height="13" rx="3" fill="#667B6E"/>
        <rect x="376" y="204" width="80" height="13" rx="3" fill="#667B6E"/>
        <rect x="466" y="204" width="72" height="13" rx="3" fill="#667B6E"/>

        <!-- Vertical cut line -->
        <line x1="322" y1="166" x2="322" y2="222" stroke="#2E2D33" stroke-width="2"/>
        <text x="546" y="196" font-size="9.5" font-weight="700" fill="#566B5E">← 竖切三层同亮·齐收工</text>
      </svg>
    `,
    roofline: {
      aiFormula: "看懂泳道图的本质，就是直接用肉眼读出实测 T_MTE、T_Cube、T_Vec 的比例，比盲猜改十版代码管用百倍。",
      bottleneck: "只看总耗时数字而不拉泳道图，永远分不清慢在「编译/发射」、「多核拖尾」还是「单核双缓冲没叠起来」。",
      pushToRoof: [
        "第一步先缩放到全局视角看 ④ 核间断崖与 ③ 多核右端齐平度（先治粗粒度同步和波次拖尾，收益最大）。",
        "第二步放大单个核的稳态中段，画竖线查 ② 三层垂直重叠度，修复失效的 Ping-Pong 锁或过严 Barrier。",
        "第三步对比最满的那条主导泳道耗时与理论带宽/算力极限的比值（达 75%~85%+ 即可收官打榜）。"
      ]
    },
    pitfalls: "采集 Trace 时注意 Profiler 本身的插桩开销会把极短小算子拉长；定性看泳道重叠形状用 Trace，定量算最终榜分务必关掉 Trace 跑纯净热态中位数！"
  }
];
