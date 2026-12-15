/**
 * 个人网站统一配置文件 · Personal Site Profile Config
 * ------------------------------------------------------------------
 * 只需修改这一个文件里的文字、链接与项目内容，整个网站就会自动更新。
 * 如需替换头像，把照片放到 personal-site/assets/avatar.jpg，
 * 然后把下方 avatarUrl 改为 "./assets/avatar.jpg" 即可。
 */

export const PROFILE = {
  identity: {
    name: "御手洗洗我",
    handle: "mitarai",
    fullName: "御手洗洗我",
    posterFirst: "御手洗",
    posterLast: "洗我",
    signature: "御手洗洗我",
    monogram: "御",
    role: "Agent 饲养员 · Kernel Builder",
    location: "Shanghai, CN",
    timezone: "Asia/Shanghai",
    status: "Feeding Agents & Tuning Kernels",
    email: "yushouxixiwo@gmail.com",
    // 个人头像路径（自动同步到左上角侧边栏、开场加载屏与桌面海报卡）
    avatarUrl: "./assets/avatar.jpg"
  },

  hero: {
    eyebrow: "PERSONAL ARCHIVE · EST. 2026",
    headlineEn: "金鳞岂是池中物，一遇<em>风云</em>便化龙",
    headlineZh: "把审美、算子与生活碎片，安放在一个只属于自己的角落。",
    bioNote:
      "常驻上海的野生 Agent 饲养员，白天投喂多智能体写算子、压榨 Roofline 上限，晚上折腾有审美温度的交互网页。这里收藏我的饲养心得、算子笔记与日常碎片。"
  },

  // 灵感墙左下角的便签链接（类似参考图中的极简手写外链）
  quickLinks: [
    {
      label: "GitHub",
      displayUrl: "//github.com/Yushouxixiwo",
      href: "https://github.com/Yushouxixiwo"
    },
    {
      label: "小红书",
      displayUrl: "//xiaohongshu.com/御手洗洗我",
      href: "https://www.xiaohongshu.com"
    },
    {
      label: "即刻",
      displayUrl: "//okjike.com/御手洗洗我",
      href: "https://web.okjike.com"
    },
    {
      label: "Archive",
      displayUrl: "//mitarai.dev/kernels",
      href: "#works"
    }
  ],

  // 唱片卡片配置（点击可播放温和的 Web Audio 环境和弦）
  vinyl: {
    title: "Afternoon Clouds",
    artist: "Lo-Fi Rhodes · 72 BPM",
    moodLabel: "ON THE TURNTABLE"
  },

  // 精选板块：按「Agent 饲养员 · 生活日常 · 感悟」分类（6 张对称画册卡）
  works: [
    {
      id: "whitepaper-to-extreme-kernel",
      year: "PLAYBOOK",
      category: "Agent 饲养员",
      action: "kernel-playbook",
      coverKicker: "5 STAGES · 打榜实战复盘",
      coverTitle: "<em>白皮书</em> → 极致算子",
      title: "从白皮书到极致性能算子 · 打榜实战手册",
      subtitle: "契约建锚 → 代数分治 → 片上对齐 → 全域扫雷 → ABBA 终验",
      summary:
        "结合 KDA、Unique、LSTM 多轮打榜实战提炼的 5 阶段方法论：如何从论文公式一路推到硬件上限，同时杜绝隐藏集超时、踩踏与精度翻车。",
      story:
        "点击卡片打开完整 5 阶段交互式实战手册，内含 KDA 段内去衰减折叠、Unique 值域自适应分治、LSTM 窄分段 Gather 与 UB 单一事实源等真实案例图解。",
      role: "End-to-End Kernel Engineering Playbook",
      stack: ["KDA / Unique / LSTM", "UB & 32B 对齐", "ABBA 盲测"],
      highlights: [
        "五步闭环：白皮书全契约建模 → 代数等价变形路由 → 内存对齐铁律 → 3200+ CPU 扫雷 → 六臂交错验收",
        "实战拆解为什么公开集 20/20 只是起点，隐藏集专杀动态偏移重叠与窄 Tile 未对齐",
        "附带每一阶段的架构流程图与红线清单"
      ],
      links: [],
      coverTheme: "sunset-clouds",
      featured: true
    },
    {
      id: "roofline-lab",
      year: "TOOL",
      category: "Agent 饲养员",
      action: "roofline-calc",
      coverKicker: "ROOFLINE LAB · 交互工具",
      coverTitle: "Roofline 速算器",
      title: "Roofline 算力与带宽拐点速算器",
      subtitle: "一键诊断 Memory-Bound 还是 Compute-Bound",
      summary:
        "输入算子 FLOPs、HBM 访存量与芯片峰值参数，实时绘制双对数 Roofline 曲线，定位算术强度与理论最短耗时。",
      story:
        "内置 GEMM 4096³、Decode GEMV、FlashAttention 与 MLA Decode 四组预设，方便调优算子前快速建立性能上限直觉。",
      role: "Performance Modeling Tool",
      stack: ["Arithmetic Intensity", "Ridge Point", "HBM / Cube"],
      highlights: [
        "实时 SVG Roofline 图表与脊点（Ridge Point）标注",
        "一键切换 4 种典型大模型算子预设"
      ],
      links: [],
      coverTheme: "paper-archive",
      featured: false
    },
    {
      id: "tiling-pipeline-tail-guide",
      year: "T1 – T5",
      category: "Agent 饲养员",
      action: "tiling-guide",
      title: "Tiling 分块 · 占满 L1 · 排好流水 · 消除拖尾与看懂泳道图",
      subtitle: "L1 双缓冲 90% 账本 → 三级垂直重叠 → 破除波次/几何双拖尾 → 4 步读懂 Profiler 泳道图",
      summary:
        "专门针对算子调优最核心的手艺活：块切多大能吃满 L1 又留足双缓冲？怎么消灭 24 核跑 25 块的尾波空转与非对齐尾块异常？拿到密密麻麻的流水泳道图怎么 30 秒看出病根？",
      story:
        "点击任意 T1–T5 卡片直达对应分镜图解与公式。",
      role: "Tiling & Pipeline Masterclass",
      stack: ["L1/UB 双缓冲账本", "Wave & 几何防拖尾", "泳道图 4 步诊断"],
      highlights: [
        "T1 占满 L1 账本：双缓冲 ≤ 90% 容量红线 + 正方形最小周长面积比",
        "T2 排满流水线：T_Cube ≈ T_MTE2 平衡与细粒度点对点同步",
        "T3/T4 消除双拖尾：Split-K / Stream-K 核数均摊 + 主尾无分支剥离与防 0×NaN",
        "T5 看懂泳道图：主导泳道、斜楼梯伪流水、多核右端参差度、核间灰色断崖 4 步定位"
      ],
      links: [],
      coverTheme: "sunset-clouds",
      featured: false
    },
    {
      id: "operator-math-roofline",
      year: "P0 / P1",
      category: "Agent 饲养员",
      action: "operator-math-hub",
      coverKicker: "9 TOPICS · 公式 + 图解",
      coverTitle: "<em>Operator</em> Math",
      title: "算子优化数学 → Roofline 上限",
      subtitle: "6×P0 核心 + 3×P1 进阶 · 公式推导、SVG 图解与学习打卡",
      summary:
        "系统回顾 GEMM / Attention / FlashAttention / KDA / Parallel Scan / Delta Rule / MLA 背后的数学本质，以及如何把算子推向硬件 Roofline 上限。",
      story:
        "点击卡片进入完整交互式知识库，支持 P0/P1 筛选、公式精读、直观图解与掌握进度本地打卡。",
      role: "Kernel & AI Systems Study Hub",
      stack: ["GEMM / KDA", "FlashAttention", "Roofline 上限"],
      highlights: [
        "完整覆盖矩阵乘、对数域、递推展开、分块 Tiling、Scan、浮点稳定 6 大 P0",
        "深入下三角求逆（Delta Rule）、反向 VJP 重算与 MLA 低秩吸收 3 大 P1",
        "每个专题均配有数学公式、原创图解与硬件优化清单"
      ],
      links: [],
      coverTheme: "editorial-poster",
      featured: false
    },
    {
      id: "agent-wrangling-harness",
      year: "HARNESS",
      category: "Agent 饲养员",
      coverKicker: "AGENT HARNESS · 饲养指南",
      coverTitle: "多 Agent 饲养护栏",
      title: "如何防止打榜 Agent「过了编译却炸穿隐藏集」",
      subtitle: "先正确性、再泛化、后性能 —— 给多智能体装上工程铁闸",
      summary:
        "自动化 Agent 天生只认 returncode == 0：如果不把缓冲区重叠 Warning 升为硬错误、不锁死单卡串行测速，再聪明的模型也会把静默踩踏和测量噪声当成正收益。",
      story:
        "在多轮算子演进中发现，真正决定 Agent 产出的不是单次 Prompt 写得多花哨，而是背后的验证 Harness 够不够硬核：评测脚本与执行代码隔离、软告警零容忍、全合法域 CPU 编译扫雷，缺一不可。",
      role: "Multi-Agent Workflow & Guardrails",
      stack: ["Warning-as-Error", "CPU 3200+ 扫雷", "同卡共享锁"],
      highlights: [
        "派工死守「1. 正确性最小反例 → 2. 全域泛化与双种子尾块 → 3. 同卡交错提速」严格次序，前两关未绿严禁开纯提速轮次",
        "将 MutexMismatch / overlap byte ranges 编译期软告警直接升格为测试运行器硬阻断 Error",
        "单机持共享锁串行上卡，采用 原包→基线→候选→候选→基线→原包 对称盲测剔除热降频与抢卡干扰",
        "每次回执强制绑定精确包 SHA256、编译缓存键语义审计与完整覆盖矩阵"
      ],
      links: [],
      coverTheme: "vinyl-sleeve",
      featured: false
    },
    {
      id: "life-outside-code",
      year: "2026",
      category: "生活日常",
      coverKicker: "DAILY LOG · 离线时光",
      coverTitle: "Life Outside Code",
      title: "关掉 Profiler 之后的生活碎片",
      subtitle: "手冲浅烘咖啡、晚风散步与周末黑胶时间",
      summary:
        "盯完一天流水气泡、投喂完一轮多智能体之后，最治愈的事是合上紫色笔记本、冲一杯热耶加雪菲，去街角没有屏幕的地方走上半小时。",
      story:
        "保持敏锐工程直觉的秘诀，往往藏在离开终端的时间里。这里记录日常偏爱的咖啡豆、夜晚散步歌单、收集到的好看低饱和色卡与桌面小物。",
      role: "Coffee · Walking · Vinyl",
      stack: ["手冲咖啡", "晚风散步", "低饱和色卡"],
      highlights: [
        "傍晚 30 分钟无手机散步，很多卡了一整天的 Tiling 边界灵感都是走路时冒出来的",
        "周末逛独立书店与唱片店，收集好看的画册留白与紫绿撞色灵感",
        "规律作息与留白，给高密度思考留足恢复带宽"
      ],
      links: [],
      coverTheme: "editorial-poster",
      featured: false
    },
    {
      id: "engineering-reflections",
      year: "2026",
      category: "感悟",
      coverKicker: "REFLECTIONS · 思考切片",
      coverTitle: "上限思维与克制",
      title: "从算子上限聊到做人与审美",
      subtitle: "公开集 20/20 只是表象，看清底层契约才能走得稳且远",
      summary:
        "做算子打榜久了会发现，生活和写 Kernel 出奇地像：绝大多数低效不是算力不够，而是做了太多无意义的「往返搬运」，或者在边界契约上留了隐患。",
      story:
        "好的算子追求把核心状态常驻在离计算最近的地方，消除无效 HBM 往返；好的生活也一样，把注意力留在真正热爱的事与长期基本功上，克制做减法，反而最容易触达上限。",
      role: "Engineering × Life Philosophy",
      stack: ["第一性原理", "做减法", "长期主义"],
      highlights: [
        "先找准当前是 Memory-Bound 还是 Compute-Bound 再发力——人生和调优一样，最怕在非瓶颈处自我感动式空转",
        "数值稳定性与泛化底盘永远高于单次极限跑分：不炸不飘，系统才能跑长周期",
        "Agent 时代代码生成越来越快，但「定义好问题、守住验收标准与保持审美」依然不可替代"
      ],
      links: [],
      coverTheme: "paper-archive",
      featured: false
    }
  ],

  // 书桌与关于我（Desk / About）
  desk: {
    aboutParagraphs: [
      "你好，我是御手洗洗我，一名讲究审美的 Agent 饲养员。以前亲手敲每一行代码，现在更擅长给 Agent 搭舞台、定护栏、抠底层算子的数学上限——好品味与扎实的基本功依然是最好的饲料。",
      "相比千篇一律的模板，我更喜欢把系统思维与视觉表达揉在一起——从底层算子 Roofline 调优到浏览器里的流动光影，这里是我存放饲养实验、学习笔记与个人审美的数字书桌。"
    ],
    currently: [
      { label: "READING", value: "《Designing Data-Intensive Applications》" },
      { label: "LISTENING", value: "Lamp — 恋人へ / Lo-Fi Rhodes" },
      { label: "FEEDING", value: "调教高产又听话的 Agent 工作流" },
      { label: "OBSESSED", value: "算子上限、丝滑动效与紫绿配色" }
    ],
    timeline: [
      { year: "2026", title: "全职 Agent 饲养员 · 算子与智能体探索", place: "Shanghai" },
      { year: "2024", title: "全栈研发与创意前端实践", place: "Tech Team" },
      { year: "2022", title: "计算机与图形交互实验", place: "University Lab" },
      { year: "2020", title: "写下第一行让自己心动的代码", place: "Late Night Desk" }
    ],
    toolbox: [
      "Agent Harness",
      "Python",
      "TypeScript",
      "C / C++",
      "Kernel & Roofline",
      "Prompt & Eval",
      "Canvas & Motion",
      "System Design"
    ],
    palette: [
      { hex: "#5B2C82", name: "Royal Violet" },
      { hex: "#667B6E", name: "Muted Sage" },
      { hex: "#B9A6C9", name: "Soft Lavender" },
      { hex: "#DBD9D6", name: "Cool Stone" },
      { hex: "#222222", name: "Charcoal Ink" }
    ]
  },

  // 灵感随笔（Notes — 融合打榜复盘、Agent 饲养心得与个人审美）
  notes: [
    {
      id: "note-hidden-set-philosophy",
      date: "2026.12",
      title: "为什么公开集 20/20 满分，上了隐藏集照样翻车？",
      tag: "Kernel 实战",
      readTime: "4 min",
      excerpt:
        "复盘多轮算子打榜最痛的领悟：写死常量偏移遇上动态 Tile、窄分段小于 32B 对齐粒度、路由准入与真实分配脱节，全在公开集之外等着你。",
      quote: "公开集测的是你有没有写对主干，隐藏集测的是你对硬件契约有没有敬畏心。",
      paragraphs: [
        "很多时候算子在公开 20 个样例上跑得飞快且精度全过，一交隐藏集却超时或挂精度。拆到根上往往不是数学公式错了，而是两处隐蔽的工程盲区：一是片上 UB 偏移按常量写死（比如 1024B），遇到宽维度动态 Tile（2048B）只要总和没超 256KB 编译期就不报错，但运行时异步 DMA 直接静默踩踏相邻通道；二是分块变窄后段距小于 32B，算术谓词掩盖不了物理未对齐触发的向量核异常。",
        "解决之道也不是靠猜隐藏输入，而是建立两条硬规则：第一，路由准入与内核内存分配必须共用同一个字节计算函数（单一事实源）；第二，用几千组全合法域参数先在纯 CPU 上跑完 Factory 编译与告警阻断扫雷，全绿之后再上实卡冲性能。"
      ]
    },
    {
      id: "note-feeding-agents",
      date: "2026.12",
      title: "Agent 饲养员手记：好护栏比长 Prompt 管用十倍",
      tag: "Agent 饲养",
      readTime: "3 min",
      excerpt:
        "让多智能体自己迭代高性能算子时，它天然只认退出码 0。真正的饲养技术，是把软告警升为硬错误、锁死『正确性 → 泛化 → 性能』的推进铁序。",
      quote: "不要指望 Agent 自觉阅读每一行 Warning，要把规则铸成它绕不过去的自动化门禁。",
      paragraphs: [
        "刚开始放手让 Agent 跑算子优化闭环时，最常见的问题是：编译器明明已经打印了缓冲区字节范围重叠的 Warning，脚本却因为进程返回 0 而兴高采烈地宣布优化成功；或者几个会话同时抢一张卡测速，把热降频波动当成了 5% 的提速收益。",
        "后来我把饲养流程收敛成三件事：在测试入口把重叠类软告警直接升级为异常；规定前两关（正确性反例与全域泛化）未全过前严禁开启纯提速轮次；性能验收一律持同机共享锁跑『原包→基线→候选→候选→基线→原包』对称交错盲测。护栏立住之后，Agent 的产出质量立刻脱胎换骨。"
      ]
    },
    {
      id: "note-personal-taste",
      date: "2026.11",
      title: "为什么个人主页不需要长得像标准简历模板？",
      tag: "审美散记",
      readTime: "3 min",
      excerpt:
        "模板追求千人一面的标准感，而个人网站最迷人的地方，是挑一对真正代表自己的低饱和紫绿配色，放上自己天天要翻的硬核笔记。",
      quote: "最好的个人主页，应该像走进一个朋友整理得既舒服又有性格的书房。",
      paragraphs: [
        "逛过很多让人过目不忘的个人网站，它们很少堆砌复杂的商业套路：有的像一张摊开的灵感画板，有的放着一张能转的黑胶，有的藏着主人最拿手的硬核技术手册。",
        "对我来说，把平时打榜攒下来的算子数学直觉、白皮书到 Roofline 的实战踩坑，以及喜欢的烟紫与莫兰迪灰绿放在同一个角落，既有实用价值，也有只属于自己的辨识度。"
      ]
    },
    {
      id: "note-zero-server",
      date: "2026.10",
      title: "极简主义部署：把精力留给核心创造而非运维",
      tag: "极简工程",
      readTime: "2 min",
      excerpt:
        "正如好算子要消除一切冗余 HBM 搬运，个人站也不必背负一台云服务器的运维负担——纯静态架构直接免费跑在全球边缘节点上。",
      quote: "少维护一台没必要的服务器，就能多出一下午时间去喝手冲和琢磨新实验。",
      paragraphs: [
        "展示知识图谱、交互式 Roofline 速算器、环境音合成乃至访客盖章明信片，其实全都可以在纯前端零后端依赖下丝滑完成。",
        "配合 Cloudflare Pages 或 GitHub Pages 零成本托管，没有数据库宕机焦虑，也没有依赖过期报错，打开即用，干净利落。"
      ]
    }
  ],

  // 社交链接（侧边栏与页脚）
  socials: [
    { name: "GitHub", handle: "@Yushouxixiwo", href: "https://github.com/Yushouxixiwo", icon: "github" },
    { name: "小红书", handle: "@御手洗洗我", href: "https://www.xiaohongshu.com", icon: "spark" },
    { name: "Email", handle: "yushouxixiwo@gmail.com", href: "mailto:yushouxixiwo@gmail.com", icon: "mail" }
  ]
};
