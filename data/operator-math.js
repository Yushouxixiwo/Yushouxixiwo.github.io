/**
 * 算子优化数学 → Roofline 上限 · 深度学习回顾知识库（Editorial Studio Edition）
 * 覆盖全部 9 大核心专题（6×P0 + 3×P1）：印刷级数学排版 + 极简建筑感 SVG 图解 + Roofline 逼近路径
 */

const sumOp = (sub, sup = "") =>
  `<span class="m-lim"><span class="m-sup">${sup}</span><span class="m-sym">∑</span><span class="m-sub">${sub}</span></span>`;

const prodOp = (sub, sup = "") =>
  `<span class="m-lim"><span class="m-sup">${sup}</span><span class="m-sym">∏</span><span class="m-sub">${sub}</span></span>`;

const frac = (num, den) =>
  `<span class="math-frac"><span>${num}</span><span>${den}</span></span>`;

export const OPERATOR_MATH_TOPICS = [
  {
    id: "gemm-outer-broadcast",
    index: "01",
    priority: "P0",
    title: "矩阵乘、转置、外积、广播",
    operators: "GEMM · Attention · KDA",
    boundType: "Memory → Compute-Bound",
    tagline: "把低复用率的逐元素/外积操作，重排为高计算强度的分块矩阵乘，是触达硬件算力天花板的第一法则。",
    formulas: [
      {
        label: "GEMM 计算量与算术强度 (FP16)",
        expr: `<span class="m-op">FLOPs</span> = 2<i>MNK</i>, <span class="m-gap"></span> <span class="m-op">Bytes</span> = 2(<i>MK</i> + <i>KN</i> + <i>MN</i>) <span class="m-arr">⇒</span> <i>I</i> = ${frac("<i>MNK</i>", "<i>MK</i> + <i>KN</i> + <i>MN</i>")}`,
        note: "当 M = N = K = 4096 时，I ≈ 1365 FLOPs/Byte，远超主流芯片脊点（150–300），稳居 Compute-Bound 区间。"
      },
      {
        label: "内积视角 vs 秩-1 外积累加（KDA 状态更新核心）",
        expr: `<i>C</i> = <i>AB</i> = ${sumOp("<i>k</i>=1", "<i>K</i>")} <i>a</i><sub>:,<i>k</i></sub> <i>b</i><sub><i>k</i>,:</sub><sup>⊤</sup>`,
        note: "Attention 的 QKᵀ 与 KDA 的 kₜvₜᵀ 本质都是外积累加；外积视角天然对应片上寄存器/L0C 累加器驻留。"
      },
      {
        label: "转置与广播的零拷贝视图本质",
        expr: `<i>A</i><sup>⊤</sup>[<i>i</i>, <i>j</i>] = <i>A</i>[<i>j</i>, <i>i</i>] <span class="m-dim">(Stride Swap)</span>, <span class="m-gap"></span> <span class="m-op">Broadcast</span>: <span class="m-op">stride</span><sub><i>d</i></sub> = 0`,
        note: "独立物理 Transpose 会白白消耗 2×HBM 读写；应通过硬件 DMA 随路排布转换或融合进 MatMul 读取流。"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 220" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="GEMM 外积与分块复用图解">
        <!-- Matrix A -->
        <rect x="28" y="44" width="112" height="124" rx="10" fill="#ECEAF0"/>
        <rect x="72" y="44" width="24" height="124" rx="4" fill="#5B2C82"/>
        <text x="84" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#222222">A (M × K)</text>
        <text x="84" y="190" text-anchor="middle" font-size="11" font-weight="600" fill="#5B2C82">列切片 a[:,k]</text>

        <text x="166" y="112" text-anchor="middle" font-size="18" font-weight="600" fill="#222222">×</text>

        <!-- Matrix B -->
        <rect x="192" y="56" width="136" height="100" rx="10" fill="#E6EAE7"/>
        <rect x="192" y="94" width="136" height="24" rx="4" fill="#667B6E"/>
        <text x="260" y="40" text-anchor="middle" font-size="11.5" font-weight="700" fill="#222222">B (K × N)</text>
        <text x="260" y="180" text-anchor="middle" font-size="11" font-weight="600" fill="#667B6E">行切片 b[k,:]</text>

        <!-- Flow arrow -->
        <line x1="348" y1="106" x2="398" y2="106" stroke="#222222" stroke-width="1.5"/>
        <polygon points="398,101 408,106 398,111" fill="#222222"/>
        <text x="376" y="94" text-anchor="middle" font-size="10" font-family="monospace" fill="#666666">ACCUM</text>

        <!-- Matrix C -->
        <rect x="424" y="44" width="124" height="124" rx="10" fill="#F5F3F8" stroke="#B9A6C9" stroke-width="1.5"/>
        <rect x="446" y="66" width="52" height="52" rx="8" fill="#5B2C82"/>
        <text x="472" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">TILE</text>
        <text x="486" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#222222">C (M × N) 片上驻留</text>
        <text x="486" y="190" text-anchor="middle" font-size="11" fill="#555555">单次搬入 → T 次乘加复用</text>

        <!-- Metric Pill Card -->
        <rect x="568" y="54" width="88" height="104" rx="12" fill="#222222"/>
        <text x="612" y="84" text-anchor="middle" font-size="9.5" font-family="monospace" fill="#B9A6C9">ROOFLINE</text>
        <text x="612" y="110" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF">I ∝ Tile</text>
        <rect x="582" y="124" width="60" height="20" rx="10" fill="#667B6E"/>
        <text x="612" y="138" text-anchor="middle" font-size="9.5" font-weight="600" fill="#FFFFFF">算力打满</text>
      </svg>
    `,
    roofline: {
      aiFormula: "分块尺寸为 B_M×B_N×B_K 时，片上单次载入计算强度 I ≈ B_M·B_N / (B_M + B_N)（FP16 下约等于 B/2）。",
      bottleneck: "小 Batch 或窄维度（如 Decode GEMV, M=1）时 I ≈ 1，完全受限于 HBM 带宽；独立转置/广播更是纯访存开销。",
      pushToRoof: [
        "将多步外积与广播融合进单次 MatMul（Cube / Tensor Core）流水，消除中间张量回写 HBM。",
        "Tile 形状尽量接近正方形（B_M ≈ B_N），最小化周长面积比，把片上 L1/SRAM 复用率拉到最高。",
        "利用硬件 DMA 随路转置与 Stride=0 广播视图，彻底消灭独立 Transpose/Broadcast Kernel。"
      ]
    },
    pitfalls: "非对齐尾块（Tail Tile）若盲目 Padding 或切出极窄分块，会导致 Cube 利用率断崖下跌并诱发 Bank Conflict。"
  },
  {
    id: "exp-log-properties",
    index: "02",
    priority: "P0",
    title: "指数、对数及其运算性质",
    operators: "Softmax · KDA",
    boundType: "Vector / Memory-Bound",
    tagline: "用对数把连乘变累加、用平移不变性防指数爆炸，同时压榨硬件快速超越函数单元（SFU / Vector）吞吐。",
    formulas: [
      {
        label: "Safe Softmax（平移不变性防溢出）",
        expr: `<span class="m-op">Softmax</span>(<i>x</i><sub><i>i</i></sub>) = ${frac("<i>e</i><sup><i>x</i><sub><i>i</i></sub> − <i>m</i></sup>", `${sumOp("<i>j</i>")} <i>e</i><sup><i>x</i><sub><i>j</i></sub> − <i>m</i></sup>`)}, <span class="m-gap"></span> <i>m</i> = <span class="m-op">max</span><sub><i>j</i></sub> <i>x</i><sub><i>j</i></sub>`,
        note: "减去行最大值 m 后所有指数输入 ≤ 0，彻底避免 FP16 下 x > 11.09 触发的 Inf 上溢。"
      },
      {
        label: "Log-Sum-Exp 恒等式（Online 增量合并基石）",
        expr: `<span class="m-op">LSE</span>(<i>x</i>) = <i>m</i> + <span class="m-op">log</span> ${sumOp("<i>j</i>")} <i>e</i><sup><i>x</i><sub><i>j</i></sub> − <i>m</i></sup>, <span class="m-gap"></span> <span class="m-op">log</span>(<i>e</i><sup><i>a</i></sup> + <i>e</i><sup><i>b</i></sup>) = <span class="m-op">max</span>(<i>a</i>,<i>b</i>) + <span class="m-op">log</span>(1 + <i>e</i><sup>−|<i>a</i>−<i>b</i>|</sup>)`,
        note: "FlashAttention 与 KDA 跨块状态合并均依赖此恒等式，通过缩放因子 exp(m_old − m_new) 实现单趟流式修正。"
      },
      {
        label: "KDA 门控衰减的对数域差分",
        expr: `${prodOp("<i>k</i>=<i>i</i>+1", "<i>j</i>")} <i>α</i><sub><i>k</i></sub> = <span class="m-op">exp</span>( ${sumOp("<i>k</i>=<i>i</i>+1", "<i>j</i>")} <span class="m-op">log</span> <i>α</i><sub><i>k</i></sub> ) = <span class="m-op">exp</span>(<i>g</i><sub><i>j</i></sub> − <i>g</i><sub><i>i</i></sub>)`,
        note: "一次前缀和 gₜ = ∑ log αₖ 即可 O(1) 差分求任意区间衰减，但必须在 Chunk 内做局部中心化防止大数相减丢精度。"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 210" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="对数域转换与安全指数计算流">
        <!-- Step 1 -->
        <rect x="24" y="24" width="168" height="64" rx="12" fill="#ECEAF0"/>
        <text x="108" y="50" text-anchor="middle" font-size="12" font-weight="700" fill="#222222">原始连乘  ∏ α_k</text>
        <text x="108" y="70" text-anchor="middle" font-size="10.5" fill="#666666">FP16 连乘迅速下溢归零</text>

        <line x1="198" y1="56" x2="240" y2="56" stroke="#5B2C82" stroke-width="1.6"/>
        <polygon points="240,51 250,56 240,61" fill="#5B2C82"/>

        <!-- Step 2 -->
        <rect x="256" y="24" width="188" height="64" rx="12" fill="#5B2C82"/>
        <text x="350" y="50" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">对数域前缀和  g_t = ∑ log α</text>
        <text x="350" y="70" text-anchor="middle" font-size="10.5" fill="#DBD9D6">连乘化累加 · Chunk 局部归零</text>

        <line x1="450" y1="56" x2="492" y2="56" stroke="#667B6E" stroke-width="1.6"/>
        <polygon points="492,51 502,56 492,61" fill="#667B6E"/>

        <!-- Step 3 -->
        <rect x="508" y="24" width="148" height="64" rx="12" fill="#667B6E"/>
        <text x="582" y="50" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">exp2((g_j − g_i)·log₂e)</text>
        <text x="582" y="70" text-anchor="middle" font-size="10.5" fill="#DBD9D6">硬件单指令快速还原</text>

        <!-- Bottom Architecture Strip -->
        <rect x="24" y="110" width="632" height="80" rx="12" fill="#222222"/>
        <rect x="42" y="126" width="102" height="20" rx="10" fill="#B9A6C9"/>
        <text x="93" y="140" text-anchor="middle" font-size="9.5" font-family="monospace" font-weight="700" fill="#222222">HARDWARE TIP</text>
        <text x="158" y="140" font-size="12" font-weight="700" fill="#FFFFFF">用 exp2(x · log₂e) 替代自然指数 exp(x)，并与 Cube 流水掩盖</text>
        <text x="42" y="168" font-size="11" fill="#DBD9D6">将常数 log₂e (≈1.4427) 预融合进 Attention 缩放系数 scale，省去逐元素乘法；片上融合不落盘 HBM。</text>
      </svg>
    `,
    roofline: {
      aiFormula: "独立 Softmax 需读写 2 次 HBM，计算强度 I < 2 FLOPs/Byte，属于重度 Memory-Bound。",
      bottleneck: "独立算子受限于 HBM 带宽；融合进 FlashAttention/KDA 后，高频超越函数 exp 会转而压满 Vector/SFU 流水线。",
      pushToRoof: [
        "改用硬件原生 exp2(x · log₂e)，并把 log₂e 提前乘进 Q/K 缩放因子，白省一轮 Vector 乘法。",
        "KDA 中只在每个 Chunk 内部计算相对对数前缀和，防止长序列全局累加值过大导致有效位坍塌。",
        "利用 Ping-Pong 流水让当前块的 Vector Softmax 与下一块的 Cube MatMul 并行重叠执行。"
      ]
    },
    pitfalls: "长上下文全局 cumsum(log α) 可累积到数千，低精度下直接相减会引发严重精度损失，必须按块重定基准点。"
  },
  {
    id: "sum-prod-recurrence",
    index: "03",
    priority: "P0",
    title: "求和、连乘、递推展开",
    operators: "Linear Attention · KDA",
    boundType: "Latency → Chunk Compute-Bound",
    tagline: "把串行一步步依赖的递推方程，按块展开为「块内矩阵乘 + 块间状态传递」，同时兼顾 O(N) 复杂度与高算力利用率。",
    formulas: [
      {
        label: "单步线性状态递推方程",
        expr: `<i>S</i><sub><i>t</i></sub> = <i>α</i><sub><i>t</i></sub> <i>S</i><sub><i>t</i>−1</sub> + <i>k</i><sub><i>t</i></sub> <i>v</i><sub><i>t</i></sub><sup>⊤</sup>, <span class="m-gap"></span> <i>o</i><sub><i>t</i></sub> = <i>q</i><sub><i>t</i></sub><sup>⊤</sup> <i>S</i><sub><i>t</i></sub>`,
        note: "逐 Token 串行更新有 T 步严格依赖（Latency-Bound），无法喂饱现代芯片庞大的矩阵乘单元。"
      },
      {
        label: "Chunkwise 分块展开（块内 Intra + 块间 Inter）",
        expr: `<i>O</i><sub>[<i>c</i>]</sub> = (<i>Q</i><sub>[<i>c</i>]</sub> <i>K</i><sub>[<i>c</i>]</sub><sup>⊤</sup> ⊙ <i>M</i>) <i>V</i><sub>[<i>c</i>]</sub> + (<i>Q</i><sub>[<i>c</i>]</sub> ⊙ <i>γ</i><sub>[<i>c</i>]</sub>) <i>S</i><sub><i>c</i>−1</sub>`,
        note: "取块长 C = 64 或 128：两项全部化归为高算术强度矩阵乘，串行步数直接缩短 C 倍！"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 215" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="递推展开为Chunk并行与块间状态传递">
        <!-- Serial row -->
        <rect x="24" y="18" width="632" height="42" rx="10" fill="#ECEAF0"/>
        <text x="42" y="43" font-size="11" font-weight="700" fill="#555555">串行模式：</text>
        <text x="116" y="43" font-size="11" font-family="monospace" fill="#222222">S₁ → S₂ → S₃ → ⋯ → S_T  (T 步串行依赖，Cube 单元闲置)</text>

        <!-- Chunk 1 -->
        <rect x="24" y="82" width="184" height="110" rx="12" fill="#F6F4F9" stroke="#5B2C82" stroke-width="1.5"/>
        <rect x="24" y="82" width="184" height="30" rx="12" fill="#5B2C82"/>
        <text x="116" y="101" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">CHUNK 01 · 块内并行</text>
        <text x="116" y="138" text-anchor="middle" font-size="12" font-family="monospace" font-weight="700" fill="#222222">(QKᵀ ⊙ M) · V</text>
        <text x="116" y="166" text-anchor="middle" font-size="10.5" fill="#667B6E" font-weight="600">O(C²d) 高吞吐 MatMul</text>

        <!-- State S1 -->
        <line x1="208" y1="138" x2="254" y2="138" stroke="#667B6E" stroke-width="2"/>
        <polygon points="254,133 264,138 254,143" fill="#667B6E"/>
        <rect x="218" y="114" width="36" height="18" rx="6" fill="#667B6E"/>
        <text x="236" y="126" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">S[1]</text>

        <!-- Chunk 2 -->
        <rect x="268" y="82" width="194" height="110" rx="12" fill="#F6F4F9" stroke="#5B2C82" stroke-width="1.5"/>
        <rect x="268" y="82" width="194" height="30" rx="12" fill="#5B2C82"/>
        <text x="365" y="101" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">CHUNK 02 · 块内 + 块间</text>
        <text x="365" y="138" text-anchor="middle" font-size="12" font-family="monospace" font-weight="700" fill="#222222">Intra + (Q⊙γ)·S[1]</text>
        <text x="365" y="166" text-anchor="middle" font-size="10.5" fill="#667B6E" font-weight="600">状态驻留片上寄存器</text>

        <!-- Arrow 2 -->
        <line x1="462" y1="138" x2="500" y2="138" stroke="#667B6E" stroke-width="2"/>
        <polygon points="500,133 510,138 500,143" fill="#667B6E"/>

        <!-- Roofline gain card -->
        <rect x="514" y="82" width="142" height="110" rx="12" fill="#222222"/>
        <text x="585" y="114" text-anchor="middle" font-size="10" font-family="monospace" fill="#B9A6C9">SPEEDUP</text>
        <text x="585" y="142" text-anchor="middle" font-size="15" font-weight="700" fill="#FFFFFF">T → T / C</text>
        <text x="585" y="168" text-anchor="middle" font-size="10.5" fill="#9AB0A2">激活矩阵乘峰值</text>
      </svg>
    `,
    roofline: {
      aiFormula: "Chunk 展开后状态读写频率降低 C 倍，主计算全部变成 (C × d) 矩阵乘，算术强度从 ~2 跃升至 ~C/2。",
      bottleneck: "块长 C 过小则计算强度不足；C 过大则块内二次项 O(C²) FLOPs 激增且状态挤爆片上 SRAM。",
      pushToRoof: [
        "根据硬件片上缓存容量反推甜点块长（通常 C=64 或 128），让 d×d 状态矩阵全程驻留片上不落盘。",
        "Prefill/训练阶段走 Chunkwise 并行核打满算力；单步 Decode 阶段自动切回 Recurrent 融合核省带宽。"
      ]
    },
    pitfalls: "跨块传递的状态矩阵 S 必须用 FP32 维护累加，若用 FP16 存储，长序列下截断误差会逐块累积放大。"
  },
  {
    id: "block-matrix-tiling",
    index: "04",
    priority: "P0",
    title: "分块矩阵运算（Tiling）",
    operators: "FlashAttention · GEMM",
    boundType: "HBM Bound → On-Chip SRAM Reuse",
    tagline: "分块矩阵代数是 IO-Aware 算子的数学灵魂：让庞大的 N×N 注意力矩阵永远停留在片上高速缓存。",
    formulas: [
      {
        label: "标准 Attention vs FlashAttention HBM 访存复杂度",
        expr: `<span class="m-op">IO</span><sub>std</sub> = Θ(<i>Nd</i> + <i>N</i><sup>2</sup>) <span class="m-arr">⇒</span> <span class="m-op">IO</span><sub>flash</sub> = Θ(${frac("<i>N</i><sup>2</sup><i>d</i><sup>2</sup>", "<i>M</i>")})`,
        note: "M 为片上 SRAM/UB 容量；在长序列 N = 8192 时直接削减一个数量级的 HBM 读写流量。"
      },
      {
        label: "Online Softmax 分块流式修正方程",
        expr: `<i>m</i><sup>new</sup> = <span class="m-op">max</span>(<i>m</i><sup>old</sup>, <i>m̃</i>), <span class="m-gap"></span> <i>O</i><sup>new</sup> = <span class="m-op">diag</span>(<i>e</i><sup><i>m</i><sup>old</sup> − <i>m</i><sup>new</sup></sup>) <i>O</i><sup>old</sup> + <i>P̃V</i><sub><i>j</i></sub>`,
        note: "利用分块矩阵乘法线性叠加性质，边扫 Kⱼ, Vⱼ 边动态重标定输出累加器 O，全程零 N×N 落盘。"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 215" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="HBM 与片上 SRAM 分块流水图解">
        <!-- HBM Block -->
        <rect x="24" y="24" width="166" height="168" rx="12" fill="#ECEAF0"/>
        <text x="107" y="48" text-anchor="middle" font-size="11.5" font-weight="700" fill="#222222">HBM 显存 (高容量)</text>
        <rect x="42" y="64" width="130" height="32" rx="8" fill="#5B2C82"/>
        <text x="107" y="84" text-anchor="middle" font-size="11" font-weight="600" fill="#FFFFFF">Q, K, V  (N × d)</text>
        <rect x="42" y="106" width="130" height="32" rx="8" fill="#667B6E"/>
        <text x="107" y="126" text-anchor="middle" font-size="11" font-weight="600" fill="#FFFFFF">Output O  (N × d)</text>
        <text x="107" y="168" text-anchor="middle" font-size="10" font-weight="700" fill="#5B2C82">零 N×N 矩阵落盘</text>

        <!-- IO Arrows -->
        <line x1="196" y1="80" x2="250" y2="80" stroke="#5B2C82" stroke-width="1.8"/>
        <polygon points="250,75 260,80 250,85" fill="#5B2C82"/>
        <line x1="260" y1="124" x2="206" y2="124" stroke="#667B6E" stroke-width="1.8"/>
        <polygon points="206,119 196,124 206,129" fill="#667B6E"/>

        <!-- On-Chip SRAM -->
        <rect x="268" y="24" width="388" height="168" rx="14" fill="#F5F2F8" stroke="#B9A6C9" stroke-width="1.5"/>
        <text x="462" y="48" text-anchor="middle" font-size="11.5" font-weight="700" fill="#5B2C82">ON-CHIP SRAM / UB（片上融合流水 · ~10× 带宽）</text>

        <rect x="288" y="64" width="104" height="52" rx="10" fill="#FFFFFF" stroke="#DBD9D6"/>
        <text x="340" y="86" text-anchor="middle" font-size="11" font-weight="700" fill="#5B2C82">S_ij = Q_i K_jᵀ</text>
        <text x="340" y="104" text-anchor="middle" font-size="9.5" fill="#666666">Cube MatMul</text>

        <text x="404" y="94" font-size="13" fill="#222222">→</text>

        <rect x="418" y="64" width="108" height="52" rx="10" fill="#FFFFFF" stroke="#DBD9D6"/>
        <text x="472" y="86" text-anchor="middle" font-size="11" font-weight="700" fill="#667B6E">Online Softmax</text>
        <text x="472" y="104" text-anchor="middle" font-size="9.5" fill="#666666">Vector 更新 m, l</text>

        <text x="538" y="94" font-size="13" fill="#222222">→</text>

        <rect x="552" y="64" width="84" height="52" rx="10" fill="#222222"/>
        <text x="594" y="86" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">O_i += P̃V_j</text>
        <text x="594" y="104" text-anchor="middle" font-size="9.5" fill="#B9A6C9">原地驻留</text>

        <!-- Ping-Pong Strip -->
        <rect x="288" y="132" width="348" height="42" rx="10" fill="#667B6E"/>
        <text x="462" y="157" text-anchor="middle" font-size="11" font-weight="600" fill="#FFFFFF">Ping-Pong 双缓冲：计算第 j 块同时 DMA 预取第 j+1 块，隐藏访存延迟</text>
      </svg>
    `,
    roofline: {
      aiFormula: "Q 块常驻片上、内循环流式扫 K/V（FA-2 策略），让输出 O 只在最后写回 1 次 HBM，计算强度成倍提升。",
      bottleneck: "片上 SRAM 容量决定了最大分块尺寸；分块过大会溢出缓存，分块过小又无法开启双缓冲。",
      pushToRoof: [
        "外循环按 Q 块切分到不同核并行（零原子写冲突），内循环流水遍历 K, V。",
        "开启 Ping-Pong 双缓冲（Double Buffering），让 DMA 搬运、Cube 乘加与 Vector 指数三线并发重叠。",
        "Causal Mask 场景直接跳过上三角全零分块，白捡近 2× 有效吞吐。"
      ]
    },
    pitfalls: "切勿在内循环每一步都除以 l_i；应只维护未归一化分子，待内循环结束后只做一次倒数缩放。"
  },
  {
    id: "associative-prefix-scan",
    index: "05",
    priority: "P0",
    title: "结合律与前缀扫描（Parallel Scan）",
    operators: "递归算子并行化 · SSM · KDA",
    boundType: "O(N) 串行深度 → O(log N) 并行树",
    tagline: "只要递推状态转移可构造出满足结合律的二元算子 ⊕，串行锁链就能展开为对数深度的并行归约树。",
    formulas: [
      {
        label: "一阶线性递推的仿射结合律算子 ⊕",
        expr: `(<i>a</i><sub>2</sub>, <i>b</i><sub>2</sub>) ⊕ (<i>a</i><sub>1</sub>, <i>b</i><sub>1</sub>) = (<i>a</i><sub>2</sub><i>a</i><sub>1</sub>, <span class="m-gap"></span> <i>a</i><sub>2</sub><i>b</i><sub>1</sub> + <i>b</i><sub>2</sub>)`,
        note: "对应 hₜ = aₜhₜ₋₁ + bₜ：即便不满足交换律，也严格满足结合律 (x ⊕ y) ⊕ z = x ⊕ (y ⊕ z)。"
      },
      {
        label: "Blelloch 并行扫描工作量与关键路径深度",
        expr: `<span class="m-op">Work</span> = Θ(<i>N</i>), <span class="m-gap"></span> <span class="m-op">Depth</span> = 2 <span class="m-op">log</span><sub>2</sub> <i>N</i>`,
        note: "序列长 4096 时，依赖深度从 4096 步骤降至 24 步，彻底释放 SIMD / 多核并行能力。"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 210" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Parallel Prefix Scan 树状归约图解">
        <!-- Inputs -->
        <g font-size="11" font-weight="700" text-anchor="middle">
          <rect x="36" y="26" width="76" height="32" rx="8" fill="#ECEAF0"/><text x="74" y="46" fill="#222222">x₀</text>
          <rect x="136" y="26" width="76" height="32" rx="8" fill="#ECEAF0"/><text x="174" y="46" fill="#222222">x₁</text>
          <rect x="236" y="26" width="76" height="32" rx="8" fill="#ECEAF0"/><text x="274" y="46" fill="#222222">x₂</text>
          <rect x="336" y="26" width="76" height="32" rx="8" fill="#ECEAF0"/><text x="374" y="46" fill="#222222">x₃</text>

          <!-- Level 1 -->
          <line x1="74" y1="58" x2="174" y2="92" stroke="#B9A6C9" stroke-width="1.8"/>
          <line x1="174" y1="58" x2="174" y2="92" stroke="#5B2C82" stroke-width="1.8"/>
          <rect x="122" y="92" width="104" height="34" rx="9" fill="#5B2C82"/><text x="174" y="113" fill="#FFFFFF">x₀ ⊕ x₁</text>

          <line x1="274" y1="58" x2="374" y2="92" stroke="#B9A6C9" stroke-width="1.8"/>
          <line x1="374" y1="58" x2="374" y2="92" stroke="#5B2C82" stroke-width="1.8"/>
          <rect x="322" y="92" width="104" height="34" rx="9" fill="#5B2C82"/><text x="374" y="113" fill="#FFFFFF">x₂ ⊕ x₃</text>

          <!-- Level 2 -->
          <line x1="174" y1="126" x2="374" y2="158" stroke="#667B6E" stroke-width="2"/>
          <line x1="374" y1="126" x2="374" y2="158" stroke="#667B6E" stroke-width="2"/>
          <rect x="296" y="158" width="156" height="36" rx="10" fill="#667B6E"/><text x="374" y="180" fill="#FFFFFF">x₀ ⊕ x₁ ⊕ x₂ ⊕ x₃</text>
        </g>

        <!-- Engineering Card -->
        <rect x="474" y="26" width="182" height="168" rx="14" fill="#222222"/>
        <text x="565" y="54" text-anchor="middle" font-size="10" font-family="monospace" fill="#B9A6C9">HYBRID SCAN</text>
        <text x="565" y="82" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">块内寄存器串行</text>
        <text x="565" y="102" text-anchor="middle" font-size="11" fill="#B9A6C9">+</text>
        <text x="565" y="122" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">块间树状并行 Scan</text>
        <rect x="498" y="146" width="134" height="26" rx="13" fill="#667B6E"/>
        <text x="565" y="163" text-anchor="middle" font-size="10" font-weight="600" fill="#FFFFFF">省去 50% 冗余计算</text>
      </svg>
    `,
    roofline: {
      aiFormula: "独立 Scan 算子算术强度极低（~1–2 FLOPs/Byte），必须与前后投影或门控激活融合在同一片上 Kernel。",
      bottleneck: "全树扫描会翻倍计算量并产生片上共享内存 Bank Conflict；跨核全局同步更是带宽杀手。",
      pushToRoof: [
        "采用「线程内连续子段串行 + 线程间 Warp/UB 树扫描」两级混合结构，兼具高效率与高并行度。",
        "片上共享数组索引做 Padding 偏移，彻底避开多路 Bank Conflict。",
        "扫描完成的状态直接在寄存器内喂给输出门控，不产生中间状态落盘。"
      ]
    },
    pitfalls: "浮点数加法不具备严格结合律，并行 Scan 与串行参考实现的尾数会有轻微 ULP 偏差，校验需设合理容差。"
  },
  {
    id: "float-error-stability",
    index: "06",
    priority: "P0",
    title: "浮点误差与数值稳定性",
    operators: "所有计算算子（FP16 / BF16 / FP8 / FP32）",
    boundType: "低精度高吞吐 × 高精度累加",
    tagline: "算子性能调优的铁律：用低精度传输与乘加吃满硬件 Roofline，用 FP32 主累加器守住数值底线。",
    formulas: [
      {
        label: "IEEE 754 核心格式位宽与动态范围",
        expr: `<span class="m-op">FP16</span>: 1+5+10 <span class="m-dim">(max 65504)</span> <span class="m-gap"></span>|<span class="m-gap"></span> <span class="m-op">BF16</span>: 1+8+7 <span class="m-dim">(max 3.4×10<sup>38</sup>, ε≈7.8×10<sup>−3</sup>)</span>`,
        note: "BF16 不易溢出但尾数仅 7 位（极易大数吃小数）；FP16 精度略高但指数窄，平方或指数极易 Inf。"
      },
      {
        label: "方差与长归约防灾难性相消（Catastrophic Cancellation）",
        expr: `<span class="m-op">Var</span>(<i>x</i>) = <span class="m-op">E</span>[(<i>x</i> − <i>μ</i>)<sup>2</sup>] <span class="m-arr">≠</span> <span class="m-op">E</span>[<i>x</i><sup>2</sup>] − (<span class="m-op">E</span>[<i>x</i>])<sup>2</sup>`,
        note: "当均值 μ 较大而方差较小时，E[x²] − μ² 会令有效数字瞬间归零甚至出现负方差，必须用中心化或 Welford。"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 210" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="FP32 BF16 FP16 位宽结构对比">
        <!-- FP32 -->
        <text x="28" y="44" font-size="12" font-weight="700" fill="#222222">FP32</text>
        <rect x="82" y="26" width="26" height="28" rx="6" fill="#222222"/><text x="95" y="44" text-anchor="middle" font-size="10" fill="#FFF">S</text>
        <rect x="114" y="26" width="136" height="28" rx="6" fill="#5B2C82"/><text x="182" y="44" text-anchor="middle" font-size="10.5" font-weight="600" fill="#FFF">Exponent · 8 bit</text>
        <rect x="256" y="26" width="396" height="28" rx="6" fill="#667B6E"/><text x="454" y="44" text-anchor="middle" font-size="10.5" font-weight="600" fill="#FFF">Mantissa · 23 bit（片上累加器黄金标准）</text>

        <!-- BF16 -->
        <text x="28" y="94" font-size="12" font-weight="700" fill="#222222">BF16</text>
        <rect x="82" y="76" width="26" height="28" rx="6" fill="#222222"/><text x="95" y="94" text-anchor="middle" font-size="10" fill="#FFF">S</text>
        <rect x="114" y="76" width="136" height="28" rx="6" fill="#5B2C82"/><text x="182" y="94" text-anchor="middle" font-size="10.5" font-weight="600" fill="#FFF">Exponent · 8 bit</text>
        <rect x="256" y="76" width="118" height="28" rx="6" fill="#B9A6C9"/><text x="315" y="94" text-anchor="middle" font-size="10.5" font-weight="700" fill="#222222">Mantissa · 7b</text>
        <text x="390" y="94" font-size="11" fill="#555555">动态范围同 FP32，但直接累加会严重丢尾数</text>

        <!-- FP16 -->
        <text x="28" y="144" font-size="12" font-weight="700" fill="#222222">FP16</text>
        <rect x="82" y="126" width="26" height="28" rx="6" fill="#222222"/><text x="95" y="144" text-anchor="middle" font-size="10" fill="#FFF">S</text>
        <rect x="114" y="126" width="88" height="28" rx="6" fill="#5B2C82"/><text x="158" y="144" text-anchor="middle" font-size="10.5" font-weight="600" fill="#FFF">Exp · 5b</text>
        <rect x="208" y="126" width="166" height="28" rx="6" fill="#667B6E"/><text x="291" y="144" text-anchor="middle" font-size="10.5" font-weight="600" fill="#FFF">Mantissa · 10 bit</text>
        <text x="390" y="144" font-size="11" fill="#555555">精度高于 BF16，但 >65504 立即溢出为 Inf</text>

        <!-- Bottom Golden Rule -->
        <rect x="28" y="170" width="624" height="28" rx="8" fill="#222222"/>
        <text x="340" y="188" text-anchor="middle" font-size="11" font-weight="600" fill="#FFFFFF">混合精度铁律：HBM 读写存 BF16 / FP16 / FP8 省一半带宽  +  片上累加与归约一律升 FP32</text>
      </svg>
    `,
    roofline: {
      aiFormula: "输入输出采用 16-bit 相比 FP32 直接将 HBM 流量砍半（I 翻倍），且硬件低精度 Tensor/Cube 峰值算力高出 2×~8×。",
      bottleneck: "若把 Cast(FP16↔FP32) 拆成独立算子写回 HBM，会凭空多出数倍带宽消耗。",
      pushToRoof: [
        "所有精度升降级（Cast）必须在片上寄存器/UB 随路完成，严禁把 FP32 中间态落盘 HBM。",
        "点积、Softmax 分母、RMSNorm 均方根统一使用 FP32 累加器，出口写回前一次性降精度。",
        "rsqrt(var + ε) 与 Safe Softmax 减最大值必须在升维后执行。"
      ]
    },
    pitfalls: "BF16 下大于 256 的整数累加 1.0 就可能因 7-bit 尾数对齐而直接「加不动」（大数吃小数）！"
  },
  {
    id: "triangular-solve-delta",
    index: "07",
    priority: "P1",
    title: "下三角矩阵、矩阵求逆与求解",
    operators: "Chunkwise Delta Rule · WY Transform",
    boundType: "串行前代 → 分块矩阵乘求逆",
    tagline: "Chunkwise Delta Rule 的精髓，是把块内耦合递推重写为单位下三角方程 (I + L)X = B，并用分块 GEMM 并行求逆。",
    formulas: [
      {
        label: "Delta Rule 块内单位下三角系统（WY 表示）",
        expr: `(<i>I</i> + <span class="m-op">tril</span><sub>−1</sub>(<i>βKK</i><sup>⊤</sup>)) <i>U</i> = <i>βV</i>, <span class="m-gap"></span> <i>W</i> = (<i>I</i> + <i>L</i>)<sup>−1</sup>(<i>βK</i>)`,
        note: "严格下三角矩阵 L 满足幂零性 Lᶜ = 0，故 (I + L) 恒可逆，且逆矩阵同样是单位下三角矩阵。"
      },
      {
        label: "2×2 分块递归求逆公式（彻底转化为 GEMM）",
        expr: `<i>B</i><sub>11</sub> = <i>T</i><sub>11</sub><sup>−1</sup>, <span class="m-gap"></span> <i>B</i><sub>22</sub> = <i>T</i><sub>22</sub><sup>−1</sup>, <span class="m-gap"></span> <i>B</i><sub>21</sub> = −<i>T</i><sub>22</sub><sup>−1</sup> <i>T</i><sub>21</sub> <i>T</i><sub>11</sub><sup>−1</sup>`,
        note: "将 64×64 下三角切成 16×16 子块：对角小块快速求逆后，非对角大块全部交给高速矩阵乘单元并行完成！"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 215" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="单位下三角矩阵分块求逆图解">
        <!-- Triangular Block -->
        <text x="114" y="30" text-anchor="middle" font-size="11.5" font-weight="700" fill="#222222">单位下三角  I + L (64×64)</text>
        <rect x="38" y="42" width="152" height="152" rx="10" fill="#ECEAF0"/>
        <polygon points="38,42 38,118 114,118" fill="#5B2C82"/>
        <text x="66" y="100" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFFFFF">T₁₁</text>

        <polygon points="114,118 114,194 190,194" fill="#5B2C82"/>
        <text x="142" y="176" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFFFFF">T₂₂</text>

        <rect x="38" y="118" width="76" height="76" rx="4" fill="#667B6E"/>
        <text x="76" y="160" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">T₂₁</text>
        <text x="152" y="84" text-anchor="middle" font-size="13" font-weight="600" fill="#888888">0</text>

        <!-- Arrow -->
        <line x1="212" y1="118" x2="262" y2="118" stroke="#222222" stroke-width="1.8"/>
        <polygon points="262,113 272,118 262,123" fill="#222222"/>

        <!-- Right Spec Card -->
        <rect x="284" y="42" width="372" height="152" rx="14" fill="#222222"/>
        <rect x="304" y="60" width="118" height="20" rx="10" fill="#5B2C82"/>
        <text x="363" y="74" text-anchor="middle" font-size="9.5" font-family="monospace" font-weight="700" fill="#FFFFFF">BLOCK INVERSION</text>
        <text x="304" y="106" font-size="12" font-family="monospace" fill="#FFFFFF">Step 1 · 并行求对角小块逆 T₁₁⁻¹, T₂₂⁻¹</text>
        <text x="304" y="134" font-size="12" font-family="monospace" fill="#9AB0A2">Step 2 · 矩阵乘 B₂₁ = −T₂₂⁻¹ · T₂₁ · T₁₁⁻¹</text>
        <text x="304" y="166" font-size="11" fill="#DBD9D6">消除 64 步标量依赖链，全程驻留片上 SRAM 乘出 U, W</text>
      </svg>
    `,
    roofline: {
      aiFormula: "朴素逐行前代（TRSV）是纯延迟受限标量链；分块求逆将其转为高密度小矩阵乘，算术强度跃升一个量级。",
      bottleneck: "小块对角求逆依赖 Vector 流水，且若 K 未归一化导致谱半径过大，高阶幂项可能数值发散。",
      pushToRoof: [
        "采用 16×16 基础块求逆 + 两级分块矩阵乘拼接出 64×64 逆矩阵，最大化利用 Cube/Tensor 单元。",
        "确保输入 K 经过 L2 归一化并约束学习率门控 β ∈ (0, 2)，保障下三角逆条件数良态。",
        "求得的逆矩阵不写回显存，直接在片上右乘 βV 与 βK 产出块状态。"
      ]
    },
    pitfalls: "三角矩阵求逆对舍入误差极敏感，片上求逆与矩阵连乘中间态务必使用 FP32。"
  },
  {
    id: "matrix-calculus-backward",
    index: "08",
    priority: "P1",
    title: "矩阵求导、链式法则",
    operators: "反向算子（GEMM / Attention / KDA Bwd）",
    boundType: "Activation IO → Recomputation",
    tagline: "反向传播的核心是 VJP（向量-雅可比积）：用片上极廉价的重算（Recompute），换掉昂贵的中间激活 HBM 读写。",
    formulas: [
      {
        label: "线性层 Y = XW 的反向伴随转置律",
        expr: `<i>dX</i> = <i>dY</i> · <i>W</i><sup>⊤</sup>, <span class="m-gap"></span> <i>dW</i> = <i>X</i><sup>⊤</sup> · <i>dY</i>`,
        note: "反向天然包含 2 次大矩阵乘（FLOPs 是前向的 2×），依靠维度匹配即可零失误写出转置方向。"
      },
      {
        label: "Softmax 反向 VJP 与行点积预提取技巧",
        expr: `<i>dS</i><sub><i>i</i></sub> = <i>P</i><sub><i>i</i></sub> ⊙ (<i>dP</i><sub><i>i</i></sub> − <i>D</i><sub><i>i</i></sub>), <span class="m-gap"></span> <i>D</i><sub><i>i</i></sub> = ${sumOp("<i>k</i>")} <i>O</i><sub><i>ik</i></sub> <i>dO</i><sub><i>ik</i></sub>`,
        note: "用 rowsum(O ⊙ dO) 预先算出标量 Dᵢ，结合前向保存的 LSE 片上重算 Pᵢⱼ，彻底省去 N×N 概率矩阵显存！"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 210" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="反向算子重算与梯度累加图解">
        <!-- Saved tensors -->
        <rect x="24" y="24" width="176" height="66" rx="12" fill="#5B2C82"/>
        <text x="112" y="50" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">前向仅存轻量张量</text>
        <text x="112" y="70" text-anchor="middle" font-size="10.5" font-family="monospace" fill="#DBD9D6">Q, K, V, O, LSE · O(N)</text>

        <line x1="206" y1="57" x2="246" y2="57" stroke="#222222" stroke-width="1.6"/>
        <polygon points="246,52 256,57 246,62" fill="#222222"/>

        <!-- Recompute -->
        <rect x="262" y="24" width="206" height="66" rx="12" fill="#667B6E"/>
        <text x="365" y="50" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">片上实时重算  P_ij</text>
        <text x="365" y="70" text-anchor="middle" font-size="10.5" font-family="monospace" fill="#DBD9D6">exp(Q_i K_jᵀ − LSE_i)</text>

        <line x1="474" y1="57" x2="514" y2="57" stroke="#222222" stroke-width="1.6"/>
        <polygon points="514,52 524,57 514,62" fill="#222222"/>

        <!-- Output grads -->
        <rect x="530" y="24" width="126" height="66" rx="12" fill="#222222"/>
        <text x="593" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B9A6C9">融合产出梯度</text>
        <text x="593" y="70" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">dQ, dK, dV</text>

        <!-- Tradeoff Strip -->
        <rect x="24" y="112" width="632" height="76" rx="12" fill="#F5F3F8" stroke="#B9A6C9" stroke-width="1.5"/>
        <text x="44" y="138" font-size="12" font-weight="700" fill="#5B2C82">为什么多算一次矩阵乘，反向反而更快？</text>
        <text x="44" y="160" font-size="11" fill="#333333">现代芯片算力/带宽比 > 200 FLOPs/B：从 HBM 读写庞大 N×N 激活的时间远超片上重算耗时。</text>
        <text x="44" y="176" font-size="11" fill="#667B6E" font-weight="600">用少量冗余 FLOPs 砍掉海量 HBM Bytes，算术强度直线跃升！</text>
      </svg>
    `,
    roofline: {
      aiFormula: "未融合反向受困于海量中间激活读写（重度 Memory-Bound）；片上重算大幅削减分母 Bytes，把反向推入 Compute-Bound。",
      bottleneck: "dQ（按行归约）与 dK, dV（按列归约）累加方向正交，单核同时写回易触发高昂的全局 AtomicAdd 竞争。",
      pushToRoof: [
        "主循环按 KV 分块驻留片上无冲突累加 dK, dV；对 dQ 采用 FP32 workspace 规约或独立 dQ 扫描通道。",
        "先用轻量预处理核算出 Dᵢ = rowsum(O ⊙ dO)，消除主循环内冗余归约。",
        "直接调用硬件 MatMul 的 TransA/TransB 寻址模式，避免显式生成转置权重。"
      ]
    },
    pitfalls: "低精度（FP16/BF16）全局 AtomicAdd 不仅性能极差且顺序不确定、易丢梯度，跨块梯度归约必须用 FP32。"
  },
  {
    id: "low-rank-mla",
    index: "09",
    priority: "P1",
    title: "低秩分解（Low-Rank Decomposition）",
    operators: "MLA（Multi-Head Latent Attention）",
    boundType: "Decode Bandwidth Wall 终极破局",
    tagline: "把多头 KV Cache 压缩进低秩潜空间，再用矩阵乘法结合律「权重吸收」免除推理时的解压开销。",
    formulas: [
      {
        label: "低秩 KV 联合潜向量压缩",
        expr: `<i>c</i><sub><i>t</i></sub><sup>KV</sup> = <i>W</i><sup>DKV</sup> <i>h</i><sub><i>t</i></sub> <span class="m-dim">(<i>d</i><sub><i>c</i></sub> ≪ <i>n</i><sub><i>h</i></sub><i>d</i><sub><i>h</i></sub>)</span>, <span class="m-gap"></span> <i>k</i><sub><i>t</i></sub><sup>C</sup> = <i>W</i><sup>UK</sup> <i>c</i><sub><i>t</i></sub><sup>KV</sup>, <span class="m-gap"></span> <i>v</i><sub><i>t</i></sub><sup>C</sup> = <i>W</i><sup>UV</sup> <i>c</i><sub><i>t</i></sub><sup>KV</sup>`,
        note: "HBM 中只需缓存低维潜向量 cₜᴷᵛ（如 512 维），KV Cache 显存与读取带宽骤降 90% 以上。"
      },
      {
        label: "Matrix Absorption（结合律权重吸收）",
        expr: `(<i>W</i><sup>UQ</sup><i>c</i><sub><i>q</i></sub>)<sup>⊤</sup>(<i>W</i><sup>UK</sup><i>c</i><sub>kv</sub>) = <i>c</i><sub><i>q</i></sub><sup>⊤</sup>(<i>W</i><sup>UQ⊤</sup><i>W</i><sup>UK</sup>)<i>c</i><sub>kv</sub> = <i>q</i><sub>abs</sub><sup>⊤</sup> <i>c</i><sub>kv</sub>`,
        note: "将 Wᵁᴷ 吸收到 Query 侧、Wᵁᵛ 吸收到输出 Wᴼ 侧，Decode 时所有注意力头直接共享同一份潜向量 c_kv！"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 215" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="MLA 低秩压缩与权重吸收图解">
        <!-- Standard MHA -->
        <rect x="24" y="24" width="182" height="168" rx="12" fill="#ECEAF0"/>
        <text x="115" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#222222">常规 MHA 推理</text>
        <rect x="42" y="66" width="146" height="50" rx="8" fill="#FFFFFF"/>
        <text x="115" y="88" text-anchor="middle" font-size="11" font-weight="700" fill="#222222">庞大 KV Cache</text>
        <text x="115" y="106" text-anchor="middle" font-size="10" font-family="monospace" fill="#666666">2 × n_h × d_h × L</text>
        <text x="115" y="146" text-anchor="middle" font-size="11" font-weight="700" fill="#5B2C82">HBM 带宽瞬间打满</text>
        <text x="115" y="168" text-anchor="middle" font-size="10" fill="#666666">算术强度 I ≈ 1 (GEMV)</text>

        <line x1="214" y1="108" x2="256" y2="108" stroke="#222222" stroke-width="1.8"/>
        <polygon points="256,103 266,108 256,113" fill="#222222"/>

        <!-- MLA Box -->
        <rect x="274" y="24" width="382" height="168" rx="14" fill="#F5F2F8" stroke="#5B2C82" stroke-width="1.5"/>
        <rect x="274" y="24" width="382" height="32" rx="14" fill="#5B2C82"/>
        <text x="465" y="44" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFFFFF">MLA · 低秩潜缓存 + 结合律权重吸收</text>

        <rect x="294" y="72" width="156" height="54" rx="10" fill="#B9A6C9"/>
        <text x="372" y="95" text-anchor="middle" font-size="11" font-weight="700" fill="#222222">n_h 个头共享潜向量</text>
        <text x="372" y="113" text-anchor="middle" font-size="10" font-family="monospace" fill="#222222">q_abs = q · W^UKᵀ</text>

        <text x="464" y="104" font-size="16" font-weight="700" fill="#222222">×</text>

        <rect x="480" y="72" width="156" height="54" rx="10" fill="#667B6E"/>
        <text x="558" y="95" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">极小 Latent Cache</text>
        <text x="558" y="113" text-anchor="middle" font-size="10" font-family="monospace" fill="#DBD9D6">c^KV (d_c = 512)</text>

        <rect x="294" y="140" width="342" height="36" rx="9" fill="#222222"/>
        <text x="465" y="162" text-anchor="middle" font-size="11" font-weight="600" fill="#9AB0A2">单次读取 c^KV 被全部 n_h 个头复用 → 算术强度直接放大 n_h 倍！</text>
      </svg>
    `,
    roofline: {
      aiFormula: "吸收后所有 n_h 个 Query 头对同一份 c_kv 做矩阵乘（类似 MQA 数据复用但保留 MHA 表达力），Decode 算术强度飙升至 ~n_h！",
      bottleneck: "Prefill 阶段序列长、本身已是 Compute-Bound，若仍用吸收路径会把注意力维度从 d_h 撑大到 d_c 导致 FLOPs 反增。",
      pushToRoof: [
        "双路径架构：Prefill 显式解压 K,V 跑标准小维度 FlashAttention；Decode 切换至吸收态跑 Multi-Head 潜向量 Group GEMM。",
        "解耦的小维度 RoPE 向量 kᴿ 与潜向量 cᴷᵛ 内存连续排布，单次突发访存一并读入。"
      ]
    },
    pitfalls: "注意区分训练/Prefill 与 Decode 的最优括号顺序——矩阵结合律在数学上等价，但在 Roofline 上的 FLOPs 与 Bytes 截然不同！"
  }
];

export const ROOFLINE_CHEATSHEET = {
  title: "Roofline 性能模型 · 算子上限速查与计算器",
  subtitle: "输入算子 FLOPs、访存 Bytes 与硬件参数，实时在双对数坐标系定位瓶颈与理论极限",
  defaults: {
    flopsG: 137.4,
    bytesMB: 100.6,
    peakTflops: 280,
    hbmBwGBs: 1600
  }
};
