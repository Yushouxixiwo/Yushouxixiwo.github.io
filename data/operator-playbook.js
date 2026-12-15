/**
 * 从白皮书到极致性能算子 · 打榜实战方法论（Battle-Tested Kernel Playbook）
 * 凝练自 KDA (Kimi Delta Attention)、Unique、LSTM 等真实算子冲榜与多 Agent 饲养实战
 */

export const KERNEL_PLAYBOOK_ITEMS = [
  {
    id: "stage-01-contract",
    index: "S1",
    group: "STAGE",
    badge: "STAGE 01",
    title: "白皮书拆解与全契约建锚",
    subtitle: "Contract Extraction & CPU Golden Invariants",
    boundType: "防方向跑偏 · 零特化基准",
    tagline:
      "拿到算子白皮书的第一件事不是写核函数，而是把数学定义翻译成「全合法域契约 + 可执行不变量」，彻底杜绝拿公开 20 例当全集。",
    keyFormulaTitle: "契约空间正交分解（拒绝样例过拟合）",
    formulas: [
      {
        label: "全合法域笛卡尔积建模",
        expr: `<span class="m-op">Domain</span> = <span class="m-op">Shape</span> × <span class="m-op">Rank</span> × <span class="m-op">Dtype</span> × <span class="m-op">Layout</span> × <span class="m-op">OptionalArgs</span>`,
        note: "逐项核对：连续/非连续 Stride、可选初态（如单传 h₀ 或单传 c₀）、矩形维度（Dk ≠ Dv）、非对齐尾块（1, tile−1, tile, tile+1）与特殊值（±0, ±Inf）。"
      },
      {
        label: "代数不变量校验（以 KDA 与 Unique 为例）",
        expr: `<i>H̄</i><sub><i>t</i></sub> = <span class="m-op">diag</span>(<i>e</i><sup><i>g</i><sub><i>t</i></sub></sup>)<i>H</i><sub><i>t</i>−1</sub>, <span class="m-gap"></span> <i>y</i>[<span class="m-op">inverse</span>] ≡ <i>x</i> <span class="m-dim">(严格升序 &amp; 按位重建)</span>`,
        note: "先用纯 CPU Golden 锁死输出 Shape、Dtype、精度阈值（rtol/atol）与重建不变量，任何后续激进优化都不得放宽官方判定器。"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 205" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="白皮书到全契约Golden建锚流程">
        <rect x="20" y="24" width="142" height="72" rx="12" fill="#ECEAF0"/>
        <text x="91" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#2E2D33">算子白皮书 / 文档</text>
        <text x="91" y="72" text-anchor="middle" font-size="10" fill="#666666">数学公式 · 接口签名</text>

        <line x1="168" y1="60" x2="206" y2="60" stroke="#583976" stroke-width="1.8"/>
        <polygon points="206,55 216,60 206,65" fill="#583976"/>

        <rect x="222" y="24" width="196" height="72" rx="12" fill="#583976"/>
        <text x="320" y="50" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">提取全合法域边界矩阵</text>
        <text x="320" y="70" text-anchor="middle" font-size="10" fill="#DBD9D6">极值 Shape · 尾块 · 可选空参 · 非连续</text>

        <line x1="424" y1="60" x2="462" y2="60" stroke="#667B6E" stroke-width="1.8"/>
        <polygon points="462,55 472,60 462,65" fill="#667B6E"/>

        <rect x="478" y="24" width="182" height="72" rx="12" fill="#667B6E"/>
        <text x="569" y="50" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">独立留出集 &amp; Golden</text>
        <text x="569" y="70" text-anchor="middle" font-size="10" fill="#E8EFEA">双种子 + 边界探针 (严禁调参污染)</text>

        <rect x="20" y="118" width="640" height="66" rx="12" fill="#2E2D33"/>
        <rect x="38" y="138" width="96" height="22" rx="11" fill="#B9A6C9"/>
        <text x="86" y="153" text-anchor="middle" font-size="9.5" font-family="monospace" font-weight="700" fill="#222222">IRON RULE</text>
        <text x="150" y="154" font-size="11.5" font-weight="600" fill="#F4F2F7">公开 20 例只是冒烟测试！隐藏集 80 例专打「未覆盖分支 + 尾块 + 内存越界」。</text>
      </svg>
    `,
    roofline: {
      aiFormula: "立项期先算清理论最小 HBM 读写字节数（ulsory Bytes）与有效 FLOPs，锁定算子天生的 Memory / Compute 属性。",
      bottleneck: "最昂贵的返工不是指令写慢了，而是架构定型后才发现漏了可选参数、非连续输入或宽维度导致全盘推翻。",
      pushToRoof: [
        "顶层统一设计轻量 `(ndim, dtype)` 多类懒加载分发器（Dispatcher），将签名路由与内核编译解耦。",
        "自主生成覆盖 `1 / tile-1 / tile / tile+1` 及极值维度的独立定向探针集（Directed Probes），与公开集隔离。",
        "严禁针对样例编号、固定 Seed 或特定数值做特化分支——所有分支切换必须基于物理 Shape/值域判据。"
      ]
    },
    pitfalls: "把 `h0` 和 `c0` 绑死成「要么同时传、要么都不传」，会导致隐藏集单传其中一个合法可选张量时在入口直接报错崩溃。"
  },
  {
    id: "stage-02-algebra",
    index: "S2",
    group: "STAGE",
    badge: "STAGE 02",
    title: "数学等价变形与多路径分治路由",
    subtitle: "Algebraic Reformulation & Multi-Path Dispatch",
    boundType: "算法降维 · O(N²) / 串行 → 分块高吞吐",
    tagline:
      "同一套白皮书公式在不同 Shape 与值域下的最优算法截然不同：通过代数变形把「逐元素搬运/逐拍衰减」改写为段内折叠或桶分治。",
    keyFormulaTitle: "实战代数变形范式",
    formulas: [
      {
        label: "KDA 段内去衰减折叠（Segment Decay Folding）",
        expr: `<i>Ĥ</i><sub><i>t</i></sub> = <span class="m-op">diag</span>(Λ<sub>seg,<i>t</i></sub><sup>−1</sup>) <i>H</i><sub><i>t</i></sub> <span class="m-arr">⇒</span> 段内免除逐拍衰减乘法，仅在段边界折算一次`,
        note: "配合输出 y 滞后一拍流水化，既砍掉冗余 Vector 乘法，又消除长序列逐拍乘衰减带来的 FP32 累积漂移！"
      },
      {
        label: "Unique 值域自适应分治（Span-Aware Routing）",
        expr: `<i>K</i> = <span class="m-op">max</span>(<i>x</i>) − <span class="m-op">min</span>(<i>x</i>) + 1 ≤ 212992 <span class="m-arr">⇒</span> 片上存在表 O(<i>N</i>) 直扫 <span class="m-dim">(6 launches vs 22)</span>`,
        note: "8-bit 走 256 桶直方图（3~4 次发射）；FP16/BF16 映射单调键走 65536 存在表；仅当 int32 跨度超阈值才回退基数排序。"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 215" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="按Shape与值域动态分治路由图">
        <!-- Input Dispatcher -->
        <rect x="20" y="72" width="144" height="70" rx="12" fill="#583976"/>
        <text x="92" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF">Host Shape / 值域路由</text>
        <text x="92" y="122" text-anchor="middle" font-size="10" font-family="monospace" fill="#DBD9D6">Dk, Dv, T, Span K</text>

        <!-- Branch lines -->
        <path d="M164 90 L226 44" stroke="#583976" stroke-width="1.8" fill="none"/>
        <path d="M164 107 L226 107" stroke="#667B6E" stroke-width="1.8" fill="none"/>
        <path d="M164 124 L226 170" stroke="#2E2D33" stroke-width="1.8" fill="none"/>

        <!-- Path 1 -->
        <rect x="230" y="16" width="426" height="52" rx="10" fill="#F4F1F8" stroke="#B9A6C9"/>
        <rect x="244" y="28" width="96" height="26" rx="8" fill="#583976"/>
        <text x="292" y="45" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">PATH A · 常驻核</text>
        <text x="356" y="40" font-size="11.5" font-weight="700" fill="#2E2D33">大状态 Dk &gt; 64：单核绑定 (b, h)，状态 H 全程常驻 UB</text>
        <text x="356" y="57" font-size="10.5" fill="#666666">零跨核同步 · 零中间状态 HBM 往返</text>

        <!-- Path 2 -->
        <rect x="230" y="81" width="426" height="52" rx="10" fill="#EEF3F0" stroke="#9AB0A2"/>
        <rect x="244" y="93" width="96" height="26" rx="8" fill="#667B6E"/>
        <text x="292" y="110" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">PATH B · 折叠核</text>
        <text x="356" y="105" font-size="11.5" font-weight="700" fill="#2E2D33">中小维度 Dk ≤ 64：段内去衰减 H / Λ_seg + 单 VF 整段流水</text>
        <text x="356" y="122" font-size="10.5" fill="#566B5E">大幅削减逐拍指数衰减指令与 Host 调度间隙</text>

        <!-- Path 3 -->
        <rect x="230" y="146" width="426" height="52" rx="10" fill="#ECEAE6"/>
        <rect x="244" y="158" width="96" height="26" rx="8" fill="#34323C"/>
        <text x="292" y="175" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">PATH C · 分块核</text>
        <text x="356" y="170" font-size="11.5" font-weight="700" fill="#2E2D33">非对齐宽状态 &amp; 长序列：C=16 分块前缀积 + Dk 切片</text>
        <text x="356" y="187" font-size="10.5" fill="#666666">兼顾容量上限与数值精度，杜绝长程 FP32 漂移</text>
      </svg>
    `,
    roofline: {
      aiFormula: "不要试图用一条通用 Kernel 通吃所有 Shape！窄域直方图/存在表可把发射次数从 22 次砍到 6 次（耗时 5.94ms → 2.21ms）。",
      bottleneck: "通用排序或逐步递推在常见甜点区间做了大量无效功；而激进快路径在超界输入上又会爆容量。",
      pushToRoof: [
        "构建「极速特化主路径 + 稳健分块次路径 + 100% 兜底通用路径」三级梯队。",
        "快慢路径切换处尽量减少 Device→Host 标量回读（回读一次就是一次全流水同步停顿！）。",
        "统一边界数学口径（如跨度 K = max − min + 1 必须含两端点，差 1 就会在临界值越界写坏内存）。"
      ]
    },
    pitfalls: "快路径判定失败回退慢路径时，注意核对累计同步与标量回读次数，以及关闭可选输出（如 inverse=False）时内核形参是否仍要求合法占位缓冲。"
  },
  {
    id: "stage-03-memory-hardware",
    index: "S3",
    group: "STAGE",
    badge: "STAGE 03",
    title: "片上内存铁律、32B 对齐与硬件耦合",
    subtitle: "UB/L1 Single Source of Truth & Alignment Contracts",
    boundType: "消灭静默踩踏 · 507035 · F00008",
    tagline:
      "打榜中最致命的隐藏集杀手，永远是「准入预算与真实分配两张皮」、「动态 Tile 踩穿写死偏移」以及「窄分段未对齐访存」。",
    keyFormulaTitle: "内存安全与窄分段访存准则",
    formulas: [
      {
        label: "UB / L1 偏移分配必须强绑定动态 TileType 物理尺寸",
        expr: `<span class="m-op">bytes</span>(<i>Tile</i>) = <span class="m-op">align</span><sub>32B</sub>(<i>R</i> · <i>C</i><sub>dyn</sub> · <span class="m-op">sizeof</span>(dtype)) <span class="m-arr">≠</span> <span class="m-op">const</span>(1024)`,
        note: "若偏移写死 1024B 而动态 Tile 实际扩到 [1, 512] FP32 (2048B)，只要总和未超 256KB UB，编译照过但异步 TLOAD 会静默互相踩踏！"
      },
      {
        label: "窄分段（< 32B）向量访存切换准则",
        expr: `<i>HC</i> · <span class="m-op">sizeof</span>(FP32) &lt; 32B <span class="m-dim">(即 HC ∈ {1,2,4})</span> <span class="m-arr">⇒</span> <span class="m-op">vf.gather / scatter</span>(idx<sub>u32</sub>, mask)`,
        note: "计算谓词 mask 只能屏蔽算术通道，掩盖不了 load_align 物理地址未 32B 对齐（直接触发向量核异常 507035）！"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 215" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="UB内存踩踏与窄分段Gather修复对比图">
        <!-- Left Bad Case -->
        <rect x="20" y="20" width="308" height="174" rx="12" fill="#F4EFF4" stroke="#B9A6C9"/>
        <rect x="36" y="34" width="144" height="22" rx="11" fill="#583976"/>
        <text x="108" y="49" text-anchor="middle" font-size="9.5" font-family="monospace" font-weight="700" fill="#FFFFFF">TRAP · 写死偏移踩踏</text>
        <!-- Overlapping bars -->
        <rect x="38" y="72" width="180" height="26" rx="6" fill="#583976"/>
        <text x="128" y="89" text-anchor="middle" font-size="10" fill="#FFFFFF">b1 Tile [0x000, 0x800) · 2048B</text>
        <rect x="128" y="90" width="180" height="26" rx="6" fill="#34323C" opacity="0.9"/>
        <text x="218" y="107" text-anchor="middle" font-size="10" fill="#F4F2F7">b2 起点写死 0x400 → 重叠 1KB!</text>
        <text x="38" y="142" font-size="10.5" font-weight="600" fill="#583976">后果：编译期 returncode=0 放行</text>
        <text x="38" y="162" font-size="10.5" fill="#555555">运行时异步 DMA 覆盖相邻通道，隐藏集静默挂精度！</text>

        <!-- Right Good Case -->
        <rect x="352" y="20" width="308" height="174" rx="12" fill="#EDF2EE" stroke="#9AB0A2"/>
        <rect x="368" y="34" width="156" height="22" rx="11" fill="#667B6E"/>
        <text x="446" y="49" text-anchor="middle" font-size="9.5" font-family="monospace" font-weight="700" fill="#FFFFFF">FIX · 单一事实源 + Gather</text>
        <rect x="370" y="72" width="272" height="36" rx="8" fill="#FFFFFF"/>
        <text x="506" y="94" text-anchor="middle" font-size="10.5" font-family="monospace" font-weight="700" fill="#2E2D33">_geom() ≡ kernel_alloc() 共用字节公式</text>
        <rect x="370" y="118" width="272" height="36" rx="8" fill="#667B6E"/>
        <text x="506" y="140" text-anchor="middle" font-size="10.5" font-family="monospace" font-weight="600" fill="#FFFFFF">if HC &lt; 8: vf.gather(gts, u32_idx, m)</text>
        <text x="370" y="176" font-size="10.5" font-weight="600" fill="#566B5E">搜不到合法 Tiling 时自动退避安全核，绝不硬跑默认块</text>
      </svg>
    `,
    roofline: {
      aiFormula: "贴着 256KB UB / 512KB L1 容量上限切最大合法 Tile 才能吃满复用，但前提是字节账本 1 Byte 都不能算错。",
      bottleneck: "跨硬件型号（如不同 Cube/Vector 核数配比的 950PR vs 950DT）直接照搬硬编码核数分块，会导致耗时暴涨 10×+。",
      pushToRoof: [
        "路由准入函数与内核分配器抽取同一个 `plan_memory_layout(shape, dtype)`，一处修改全局同步。",
        "搜索不到满足 L1/UB 上限的激进 Tiling 时，必须显式 `fallback` 到通用分块路径，禁止残留默认 `128×128` 触发 `F00008`。",
        "分块参数与物理核心数解耦（读取设备核数动态划分 Wave，消除尾波空转）。"
      ]
    },
    pitfalls: "Tile Scatter 的有效 lane 目标索引必须两两唯一！索引计算先在 INT32 完成偏移，再 `bit_cast` 为 UINT32 喂给 FP32 gather/scatter。"
  },
  {
    id: "stage-04-agent-harness",
    index: "S4",
    group: "STAGE",
    badge: "STAGE 04",
    title: "全域泛化扫雷与 Agent 饲养护栏",
    subtitle: "CPU Factory Sweep & Warning-as-Error Harness",
    boundType: "驯服多智能体 · 软告警硬阻断",
    tagline:
      "为什么框架明明吐了 MutexMismatch Warning，Agent 还是自信满满提交并炸穿隐藏集？因为没有把软告警升级为硬门禁！",
    keyFormulaTitle: "Agent 饲养员的三道自动化铁闸",
    formulas: [
      {
        label: "门禁 1：编译期重叠告警零容忍（Warning → Hard Error）",
        expr: `<span class="m-op">PYTHONWARNINGS</span>="error::MutexMismatch" <span class="m-gap"></span>+<span class="m-gap"></span> <span class="m-op">regex</span>("overlap byte ranges") → <span class="m-op">FAIL</span>`,
        note: "自动化 Agent 默认只认 returncode == 0；必须把缓冲区重叠、隐式截断等软告警在测试运行器层直接判死刑。"
      },
      {
        label: "门禁 2：3000+ 合法组合纯 CPU Factory 极速扫雷",
        expr: `∀ (<i>S</i>, <i>B</i>, <i>I</i>, <i>H</i>, dtype) ∈ <span class="m-op">Grid</span><sub>3211</sub> : <span class="m-op">compile_and_check_ub_l1</span>() == <span class="m-op">PASS</span>`,
        note: "无需抢占宝贵 NPU 实卡，几十秒纯 CPU 编译扫雷即可提前揪出 95% 的隐藏集超限（F00008）与路由漏网之鱼！"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 210" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Agent算子优化派工与门禁流水线">
        <!-- Gate 1 -->
        <rect x="20" y="30" width="192" height="92" rx="12" fill="#583976"/>
        <text x="116" y="56" text-anchor="middle" font-size="11" font-family="monospace" fill="#B9A6C9">PHASE 01 · 正确性</text>
        <text x="116" y="80" text-anchor="middle" font-size="12.5" font-weight="700" fill="#FFFFFF">最小反例 + 告警升错</text>
        <text x="116" y="102" text-anchor="middle" font-size="10" fill="#DBD9D6">MutexMismatch 直接阻断</text>

        <line x1="218" y1="76" x2="242" y2="76" stroke="#2E2D33" stroke-width="2"/>
        <polygon points="242,71 252,76 242,81" fill="#2E2D33"/>

        <!-- Gate 2 -->
        <rect x="256" y="30" width="192" height="92" rx="12" fill="#667B6E"/>
        <text x="352" y="56" text-anchor="middle" font-size="11" font-family="monospace" fill="#E2ECE6">PHASE 02 · 泛化扫雷</text>
        <text x="352" y="80" text-anchor="middle" font-size="12.5" font-weight="700" fill="#FFFFFF">3200+ CPU 扫雷 + 探针</text>
        <text x="352" y="102" text-anchor="middle" font-size="10" fill="#E8EFEA">双种子 · 尾块 · 极值全绿</text>

        <line x1="454" y1="76" x2="478" y2="76" stroke="#2E2D33" stroke-width="2"/>
        <polygon points="478,71 488,76 478,81" fill="#2E2D33"/>

        <!-- Gate 3 -->
        <rect x="492" y="30" width="168" height="92" rx="12" fill="#34323C"/>
        <text x="576" y="56" text-anchor="middle" font-size="11" font-family="monospace" fill="#B9A6C9">PHASE 03 · 冲榜提速</text>
        <text x="576" y="80" text-anchor="middle" font-size="12.5" font-weight="700" fill="#FFFFFF">同卡交错测速验收</text>
        <text x="576" y="102" text-anchor="middle" font-size="10" fill="#9AB0A2">任何精度回退立即打回</text>

        <!-- Bottom Harness Note -->
        <rect x="20" y="140" width="640" height="50" rx="10" fill="#ECE9E4"/>
        <text x="340" y="170" text-anchor="middle" font-size="11.5" font-weight="600" fill="#2E2D33">饲养准则：前两关未全绿前严禁开启纯提速轮次；单机持共享锁串行测卡，严禁多 Agent 抢卡污染计时！</text>
      </svg>
    `,
    roofline: {
      aiFormula: "把编译错误拦截在秒级 CPU 扫雷阶段，把实卡机时 100% 留给真正的流水 Profiling 与同卡对决。",
      bottleneck: "多 Agent 并行演进时若无锁抢占同一张 NPU 卡，测出来的时延全是噪声，甚至会把负优化当成正收益合入主干。",
      pushToRoof: [
        "严格执行 `先正确性 → 再泛化 → 后性能` 顺序派工；任何提速补丁引起精度/泛化回退立即回滚。",
        "静态 AST 检查器搞不定的动态形状偏移，用运行期 Factory 实例化编译扫描补齐。",
        "回执强制绑定精确源码 SHA256、框架版本、复现种子与失败对照包，做到每一分涨跌都可溯源。"
      ]
    },
    pitfalls: "绝不允许执行态子 Agent 自行上传打榜包或篡改判定脚本——评测门禁与实现代码必须物理隔离。"
  },
  {
    id: "stage-05-profiling-abba",
    index: "S5",
    group: "STAGE",
    badge: "STAGE 05",
    title: "流水拆解、Roofline 压榨与 ABBA 终验",
    subtitle: "Pipeline Trace, JIT Cache & Interleaved ABBA Benchmarking",
    boundType: "榨干最后一毫秒 · 科学计分",
    tagline:
      "真正的极致性能不是看单次最快跑分，而是拆清 Host / JIT / MTE / Cube / Vector 每一微秒去向，并用同卡交错盲测锁死真实净收益。",
    keyFormulaTitle: "端到端时延拆解与六臂交错盲测",
    formulas: [
      {
        label: "端到端墙钟时间五维拆解",
        expr: `<i>T</i><sub>e2e</sub> = <i>T</i><sub>JIT</sub> + <i>N</i><sub>launch</sub> · <i>T</i><sub>dispatch</sub> + <i>N</i><sub>sync</sub> · <i>T</i><sub>D2H</sub> + <span class="m-op">max</span>(<i>T</i><sub>MTE</sub>, <i>T</i><sub>Cube</sub>, <i>T</i><sub>Vec</sub>)`,
        note: "小 Shape 往往死于 Launch 次数与 Python 标量回读（T_D2H）；大 Shape 则决胜于 MTE 搬运与 Cube/Vector 双缓冲重叠率！"
      },
      {
        label: "同卡六臂对称交错实验（消除温度与频率漂移）",
        expr: `<span class="m-op">Order</span>: Base → R<sub>prev</sub> → Cand → Cand → R<sub>prev</sub> → Base <span class="m-dim">(Warmup 3 + Repeat 5)</span>`,
        note: "正序+逆序对称抵消芯片热降频漂移；只有净增益显著超过配对波动且无退化离群点，才准许替换现榜包。"
      }
    ],
    diagramSvg: `
      <svg viewBox="0 0 680 210" class="kb-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="硬件流水重叠与ABBA交错验收图解">
        <!-- Pipeline overlap -->
        <text x="24" y="30" font-size="11" font-weight="700" fill="#583976">片上理想双缓冲流水（隐藏 MTE 访存与 Vector 尾开销）：</text>
        <text x="24" y="58" font-size="10.5" font-family="monospace" fill="#666666">MTE2 (Load)</text>
        <rect x="112" y="43" width="110" height="22" rx="5" fill="#B9A6C9"/><text x="167" y="58" text-anchor="middle" font-size="9.5" font-weight="700" fill="#222222">Tile 0</text>
        <rect x="232" y="43" width="110" height="22" rx="5" fill="#B9A6C9"/><text x="287" y="58" text-anchor="middle" font-size="9.5" font-weight="700" fill="#222222">Tile 1 (Prefetch)</text>
        <rect x="352" y="43" width="110" height="22" rx="5" fill="#B9A6C9"/><text x="407" y="58" text-anchor="middle" font-size="9.5" font-weight="700" fill="#222222">Tile 2 (Prefetch)</text>

        <text x="24" y="88" font-size="10.5" font-family="monospace" fill="#666666">Cube / MatMul</text>
        <rect x="224" y="73" width="126" height="22" rx="5" fill="#583976"/><text x="287" y="88" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">Compute Tile 0</text>
        <rect x="354" y="73" width="126" height="22" rx="5" fill="#583976"/><text x="417" y="88" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">Compute Tile 1</text>
        <rect x="484" y="73" width="126" height="22" rx="5" fill="#583976"/><text x="547" y="88" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">Compute Tile 2</text>

        <text x="24" y="118" font-size="10.5" font-family="monospace" fill="#666666">Vector / Epilog</text>
        <rect x="354" y="103" width="118" height="22" rx="5" fill="#667B6E"/><text x="413" y="118" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">Norm/Act Tile 0</text>
        <rect x="484" y="103" width="118" height="22" rx="5" fill="#667B6E"/><text x="543" y="118" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">Norm/Act Tile 1</text>

        <!-- ABBA Footer -->
        <rect x="24" y="144" width="632" height="50" rx="10" fill="#34323C"/>
        <text x="340" y="166" text-anchor="middle" font-size="11" font-family="monospace" font-weight="700" fill="#9AB0A2">SIX-ARM INTERLEAVED BENCHMARK:  ORIG → BASE → CAND → CAND → BASE → ORIG</text>
        <text x="340" y="183" text-anchor="middle" font-size="10.5" fill="#DBD9D6">单变量对照 · 剔除冷编译干扰 · 不把单次极值或编译省时误算为算子稳态提速</text>
      </svg>
    `,
    roofline: {
      aiFormula: "当流水气泡被双缓冲填平后，算子实测吞吐将紧贴 `min(Peak_Compute, AI × HBM_BW)` 理论屋顶线。",
      bottleneck: "动态 Shape 若每次微变长度都触发重编译或缓存未命中，线上评测耗时会被 JIT 编译彻底拖垮。",
      pushToRoof: [
        "在语义等价前提下规范化编译缓存 Key（复用已编译二进制），同时分开记账冷启动 JIT 与热态设备时延。",
        "消灭循环内的 Host 标量回读与多余全局 Barrier，把多步小算子合并进单个整段循环。",
        "用真实硬件 Trace 说话，绝不用肉眼猜瓶颈或拿跨进程波动当收益。"
      ]
    },
    pitfalls: "修改缓存 Key 必须严格证明不同输入长度不会改变内核分支与静态边界，不能把局部三行缓存补丁当成万能动态化！"
  }
];
