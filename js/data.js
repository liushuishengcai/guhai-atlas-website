(function (root) {
  'use strict';

  var CATEGORIES = {
    all: '全部插件',
    kline: 'K 线算法',
    market: '市场盘面',
    research: '深度研究',
    trade: '持仓与风控'
  };

  var RISK_META = {
    tool: { label: '工具类', cls: 'tag-info', note: '展示客观数据、结构画线或执行用户自定义规则，不直接给出买卖结论。' },
    analysis: { label: '分析类', cls: 'tag-calm', note: '对市场情绪、主线或公司基本面给出结构化分析结论，仅供参考。' },
    signal: { label: '信号类', cls: 'tag-warn', note: '给出买卖点、止损位、诊断或策略调仓参考；首次使用须确认风险揭示。' }
  };

  // 真实源自 Guhai Atlas plugins/ 与 dev-plugins/ 清单（纯功能介绍，不涉及价格与计费）
  var PLUGINS = [
    // ---- K 线算法 ----
    {
      id: 'guhai-lab/chan-classic',
      name: '原著缠论',
      cat: 'kline',
      risk: 'tool',
      ai: false,
      summary: '严格按缠论原著划分分型、笔、线段与大级别，绘制笔中枢、线段中枢与 K 线中枢，并标注 MACD 力度减弱。',
      detail: '适用于月线、周线、日线、30 分钟与 5 分钟多周期；最后一笔、一段未走完时自动以虚线区分。只画客观结构，不直接给买卖结论，且支持与「缠论买卖点」图层无缝叠加。',
      periods: '月 / 周 / 日 / 30m / 5m',
      entry: 'K 线「指标」面板 · 主图图层',
      deps: '无前置依赖'
    },
    {
      id: 'amu/chan-points',
      name: '缠论买卖点',
      cat: 'kline',
      risk: 'signal',
      ai: false,
      summary: '在原著缠论结构上精准标注一买、二买、三买与对应卖点生命周期，兼顾次级别结构联动与条件选股。',
      detail: '与原著缠论共用底层结构计算与跨轮缓存，回测与信号严格采用「逐根截断」核验，杜绝未来函数。支持在条件选股与积木策略中作为结构条件直接调用。',
      periods: '月 / 周 / 日 / 30m / 5m',
      entry: 'K 线图层 · 条件选股 · 积木条件',
      deps: '自动依赖：原著缠论'
    },
    {
      id: 'guhai-lab/moer-chan',
      name: '摩尔缠论',
      cat: 'kline',
      risk: 'tool',
      ai: false,
      summary: '按摩尔缠论体系划分常规/跳空转折 K、零段断层虚线、线段与中枢结构，清晰刻画多周期走势脉络。',
      detail: '完整处理双跳空转折 K 作废回退及真/假零段规则，保留纯净结构图层（与平台常用均线解耦不重叠），为「摩尔缠论买卖点」提供底层结构底座。',
      periods: '月 / 周 / 日 / 30m / 5m',
      entry: 'K 线「指标」面板 · 主图图层',
      deps: '无前置依赖'
    },
    {
      id: 'amu/moer-points',
      name: '摩尔缠论买卖点',
      cat: 'kline',
      risk: 'signal',
      ai: false,
      summary: '标出看多与失效、进一/进二/进三/防守买点、被动/主动卖点及安全边界框，每个点附判定依据与出处。',
      detail: '与摩尔缠论画线挂载于同一图层设置面板，支持「只看买卖点不看线」。盘后全市场自动筛选各周期信号，可直接用于条件选股与持仓防守参考。',
      periods: '月 / 周 / 日 / 30m / 5m',
      entry: 'K 线图层（与摩尔缠论同面板）· 选股',
      deps: '自动依赖：摩尔缠论'
    },
    {
      id: 'amu/cps',
      name: '龙头主力操盘术',
      cat: 'kline',
      risk: 'signal',
      ai: false,
      summary: '多周期捕捉龙头与主力启动结构，支持日/周/月/季线信号标注，并独创「含本周候选」动态预判模式。',
      detail: '周线、月线、季线支持开启未走完周期的实时候选信号（浅色带「?」标记并写明数据截至日期），正式历史信号严格锁定，不改变既有回测口径。',
      periods: '季 / 月 / 周 / 日',
      entry: 'K 线图层 · 条件选股 · 积木条件',
      deps: '无前置依赖'
    },

    // ---- 市场盘面 ----
    {
      id: 'guhai-lab/decision',
      name: '今日决策',
      cat: 'market',
      risk: 'signal',
      ai: false,
      summary: '聚合指数、宏观四格、市场情绪、主线热点与风险指令，在一屏内给出「今天做不做与怎么做」的结论卡。',
      detail: '作为首页工作台聚合视图，按内容角色着色（红顶结论卡、蓝底数据事实、青底方向计划、琥珀风险提示），支持自由编辑卡片顺序与宽窄，并自带每日「择时日记」。',
      periods: '盘中实时 + 盘后定稿',
      entry: '侧栏「今日总览 → 今日决策」',
      deps: '按已装盘面插件自动增强'
    },
    {
      id: 'guhai-lab/trade-systems',
      name: '市场择时',
      cat: 'market',
      risk: 'signal',
      ai: false,
      summary: '系统化跟踪大盘多维择时信号与仓位档位，并在 K 线图上叠加「市场情绪底色」与盘中实时档位估算。',
      detail: '盘后基于全市场面板库滚动重算，盘中支持基于临时日线实时估算当前档位，为持仓价位、买点诊断与条件选股提供宏观风险闸门。',
      periods: '日线 + 盘中估算',
      entry: 'K 线情绪底色 · 涨停与情绪页嵌入',
      deps: '无前置依赖'
    },
    {
      id: 'guhai-lab/market-mood',
      name: '涨停与情绪',
      cat: 'market',
      risk: 'analysis',
      ai: false,
      summary: '刻画全市场涨跌停生态、连板高度、炸板率、晋级率与情绪温度曲线，内置「情绪九格」同屏联动。',
      detail: '覆盖近 600 个交易日历史情绪基线，盘中持续追踪短线赚钱效应与亏钱效应拐点，顶部直接集成市场择时结论与情绪九格矩阵。',
      periods: '盘中采样 + 历史序列',
      entry: '侧栏「市场盘面 → 涨停与情绪」',
      deps: '无前置依赖'
    },
    {
      id: 'guhai-lab/mood-grid',
      name: '情绪九格',
      cat: 'market',
      risk: 'signal',
      ai: false,
      summary: '将市场所处位置映射到 3×3 情绪矩阵，直观定位当前所处象限与对应策略适配度，支持盘中实时估算。',
      detail: '通过平台页面嵌入能力直接整合至「涨停与情绪」页顶部，一眼定位大盘趋势与短线情绪的共振状态。',
      periods: '日频 + 盘中估算',
      entry: '嵌入于「涨停与情绪」页顶部',
      deps: '自动依赖：市场择时'
    },
    {
      id: 'guhai-lab/themes',
      name: '主线与题材',
      cat: 'market',
      risk: 'analysis',
      ai: false,
      summary: '识别当前市场核心主线、五类角色卡、赚钱效应、拥挤度、持续性、板块热力图与跌停风险池。',
      detail: '整合行业与概念板块日线及盘中多轮采样，区分真主线与一日游轮动，追踪领涨核心、跟风梯队与拥挤过热预警。',
      periods: '盘中多轮 + 盘后复盘',
      entry: '侧栏「市场盘面 → 主线与题材」',
      deps: '自动依赖：涨停与情绪'
    },
    {
      id: 'guhai-lab/capital-flow',
      name: '资金流向',
      cat: 'market',
      risk: 'tool',
      ai: false,
      summary: '展示全行业 L2 主力净额排行、全市场大成交个股主力净额两端，以及交易时段每 10 分钟行业资金日内曲线。',
      detail: '支持按净额绝对值或净额占成交额比例排序（个股占比自动过滤成交额 ≥ 2 亿标的），剔除无变化冗余点，还原真实主力流向。',
      periods: '交易时段每 10 分钟',
      entry: '侧栏「市场盘面 → 资金流向」',
      deps: '无前置依赖'
    },
    {
      id: 'guhai-lab/longhu',
      name: '龙虎榜',
      cat: 'market',
      risk: 'tool',
      ai: false,
      summary: '每日盘后自动归档全市场龙虎榜明细，按机构席位、游资动向与净买入额结构化呈现，一键联动 K 线。',
      detail: '交易日 17:00 与 21:10 自动抓取快照并结构化归类，方便追踪机构与活跃营业部的持续介入轨迹。',
      periods: '每日 17:00 / 21:10',
      entry: '侧栏「市场盘面 → 龙虎榜」',
      deps: '无前置依赖'
    },
    {
      id: 'guhai-lab/news-ai',
      name: '消息面研判',
      cat: 'market',
      risk: 'analysis',
      ai: false,
      summary: '纯程序规则引擎实时聚合五大公开快讯源，按词表与 A 股映射自动判别类别、方向与强弱，相似事件智能合并。',
      detail: '2.0 版本全面升级为零延迟纯程序规则研判，自动降权例行券商研报、联动当日涨停原因提炼盘面热点，稳定高效且响应即时。',
      periods: '全天候快讯实时聚合',
      entry: '侧栏「信息中心」· 今日决策卡片',
      deps: '无前置依赖'
    },
    {
      id: 'guhai-lab/overseas',
      name: '海外市场',
      cat: 'market',
      risk: 'tool',
      ai: false,
      summary: '一站式追踪美股核心指数、中概股、A50 期货、离岸汇率与大宗商品夜盘表现，把握次日开盘外部映射。',
      detail: '为早盘盘前决策提供清晰的隔夜全球资产温度表，避免在多个终端之间来回切换。',
      periods: '盘前与盘中更新',
      entry: '侧栏「市场盘面 → 海外市场」',
      deps: '无前置依赖'
    },

    // ---- 深度研究 ----
    {
      id: 'guhai-lab/research',
      name: '公司研究（基本面排雷）',
      cat: 'research',
      risk: 'analysis',
      ai: false,
      summary: '基于公告日严格对齐的专业财务数据，自动完成公司基本面红黄灯排雷、核心指标体检表与历史估值分位。',
      detail: '纯程序快速输出客观财报体检与估值事实表，系统排查商誉、质押、现金流背离、应收存货异常等常见风险项。',
      periods: '按需实时生成',
      entry: '侧栏「研究中心 → 公司研究」',
      deps: '无前置依赖'
    },
    {
      id: 'guhai-lab/research-ai',
      name: '公司研究 · AI 深度版',
      cat: 'research',
      risk: 'analysis',
      ai: true,
      summary: '无缝集成于公司研究页：先由程序取证并红黄灯定级，再交由 AI 撰写结构化深度研究报告。',
      detail: '严格遵守「程序核对数字、AI 负责逻辑写作」原则，杜绝模型编造财报数据。支持使用平台内置模型，也可在「账号与设备」中绑定个人 OpenAI 兼容 API。',
      periods: '按需触发',
      entry: '集成于「公司研究」页面内',
      deps: '集成于：公司研究'
    },
    {
      id: 'guhai-lab/chain',
      name: '产业链研究',
      cat: 'research',
      risk: 'analysis',
      ai: true,
      summary: '输入行业/产品（如光模块、固态电池）或公司，AI 拆解上下游图谱，程序逐家计算「业务纯度」并输出九章取证研报。',
      detail: '通过主营构成区分真核心与伪概念，自动抓取财务景气度、合同负债、在建工程、互动问答与近一年公告，分层输出核心/弹性/预期差/伪概念名单，并支持与历史研究结果纵向对比。',
      periods: '按需触发（支持历史对比）',
      entry: '侧栏「研究中心 → 产业链」',
      deps: '自动依赖：消息面研判'
    },
    {
      id: 'guhai-lab/forecast',
      name: '业绩预告',
      cat: 'research',
      risk: 'analysis',
      ai: false,
      summary: '全市场报告期业绩预告自动扫描，按超预期与下修风险划分为「掘金池」「陷阱池」与披露分层统计。',
      detail: '覆盖一季报、中报、三季报与年报预告窗口期，快速锁定业绩拐点与增速断层标的。',
      periods: '报告期定时刷新',
      entry: '侧栏「研究中心 → 业绩预告」',
      deps: '无前置依赖'
    },
    {
      id: 'guhai-lab/restructuring',
      name: '重组拆解',
      cat: 'research',
      risk: 'analysis',
      ai: true,
      summary: '针对并购重组、资产注入与控制权变更公告，结合规则框架与大模型深度拆解交易对价、稀释效应与关键节点。',
      detail: '直击复杂公告的核心条款、业绩承诺、同业竞争与过会风险点，大幅压缩公告精读耗时；支持内置模型或个人 OpenAI 兼容接口。',
      periods: '按需触发',
      entry: '侧栏「研究中心 → 重组拆解」',
      deps: '无前置依赖'
    },
    {
      id: 'guhai-lab/reports',
      name: '每日报告',
      cat: 'research',
      risk: 'analysis',
      ai: false,
      summary: '沉淀每日盘前策略、盘后复盘与周末深度汇总报告，支持站内统一排版阅读与历史档案检索。',
      detail: '顶部自动提炼核心结论框，采用 15px 舒适阅读排版，支持一级标题目录跳转与整页打印归档。',
      periods: '盘前 / 盘后定稿',
      entry: '侧栏「信息中心 → 每日报告」',
      deps: '无前置依赖'
    },
    {
      id: 'guhai-lab/knowledge',
      name: '知识库',
      cat: 'research',
      risk: 'tool',
      ai: false,
      summary: '内置体系化交易方法论、缠论课程图谱与研究笔记库，支持全文检索、图文引用与站内双向跳转。',
      detail: '沉淀经过验证的理论口径与经典案例图谱，方便在看图与复盘过程中随时对照查阅。',
      periods: '随体系持续同步',
      entry: '侧栏「研究中心 → 知识库」',
      deps: '无前置依赖'
    },

    // ---- 持仓与风控 ----
    {
      id: 'amu/holding-levels',
      name: '持仓价位',
      cat: 'trade',
      risk: 'signal',
      ai: false,
      summary: '在「我的持仓」表中直接扩展止损位、压力位、支撑位三列，支持缠论 CPS 与摩尔缠论双算法切换。',
      detail: '综合结构价位、持仓回落止盈线及市场择时保护规则，按日线收盘执行、盘中跌破预警，让每一笔持仓的防守边界一目了然。',
      periods: '多周期联合计算',
      entry: '「我的持仓」表格扩展列',
      deps: '自动依赖：摩尔缠论 / CPS / 市场择时'
    },
    {
      id: 'amu/buy-plan',
      name: '买点诊断',
      cat: 'trade',
      risk: 'signal',
      ai: false,
      summary: '对目标股票执行多维度结构与风险硬闸体检，结合大盘择时与个股买点生命周期输出入场可行性评估。',
      detail: '在「观察池」中为每只股票扩展诊断结论列：周线、买点、买入区间、止损与压力支撑位，帮助过滤低胜率交易。',
      periods: '按需实时诊断',
      entry: '「观察池」扩展列与勾选批量诊断',
      deps: '自动依赖：算法图层 + 市场择时'
    },
    {
      id: 'amu/buy-hints',
      name: '观察池买点提示',
      cat: 'trade',
      risk: 'signal',
      ai: false,
      summary: '每个交易日 14:40 自动把观察池全量诊断一遍，按「可买 → 等待 → 其他」清晰排序，不错过跟踪标的。',
      detail: '无需每天手工翻遍几十只自选股，表格下方卡片自动聚合成简洁清单，点击直达对应周期 K 线。',
      periods: '交易日 14:40 自动汇总',
      entry: '「观察池」下方提示卡片',
      deps: '自动依赖：算法插件'
    },
    {
      id: 'amu/holding-alerts',
      name: '持仓卖出提醒',
      cat: 'trade',
      risk: 'signal',
      ai: false,
      summary: '交易日按 30 分钟 K 线节点及收盘自动巡检持仓，触发新卖点或跌破止损线即时推送站内与多渠道预警。',
      detail: '09:20 盘前补昨日日线卖点，10:02 至 14:32 每根 30 分钟收盘后 2 分钟巡检，15:10 收盘联动日线复核；默认关闭，由用户在插件设置中自主开启并选择算法。',
      periods: '盘中 30m 节点 + 收盘',
      entry: '顶栏铃铛消息 · 推送渠道',
      deps: '自动依赖：持仓价位 + 市场择时'
    },
    {
      id: 'amu/ai-diagnosis',
      name: 'AI 持仓诊断',
      cat: 'trade',
      risk: 'signal',
      ai: true,
      summary: '综合持仓成本、结构支撑阻力、大盘环境与近期事件，由 AI 生成结构化的个股持仓体检与应对预案。',
      detail: '严格经过用户授权才读取持仓，输入材料全部来自平台程序化计算出的客观技术面与估值事实，支持平台模型或个人 API。',
      periods: '按需触发 / 可选定时',
      entry: '「我的持仓」页面内诊断卡片',
      deps: '自动依赖：持仓价位'
    }
  ];

  // 市场阶段表（需求文档 10.8，上证指数 20% 客观规则）
  var MARKET_PHASES = [
    { type: '牛市', tagCls: 'tag-rise', range: '2005-06 — 2007-10', feature: '股权分置改革牛市，上证指数由约 1000 点升至 6124 点' },
    { type: '压力 · 熊市', tagCls: 'tag-fall', range: '2007-10 — 2008-10', feature: '全球金融危机系统性下跌，检验策略极端风控与回撤底线' },
    { type: '震荡下行', tagCls: 'tag-warn', range: '2009-08 — 2014-06', feature: '长期结构分化与存量震荡，小盘与大盘风格显著切换' },
    { type: '牛市', tagCls: 'tag-rise', range: '2014-07 — 2015-06', feature: '杠杆牛市加速上行，上证指数触及 5178 点' },
    { type: '压力 · 股灾', tagCls: 'tag-fall', range: '2015-06 — 2016-01', feature: '流动性骤降与熔断冲击，检验连续跌停下的止损执行力' },
    { type: '压力 · 熊市', tagCls: 'tag-fall', range: '2018-01 — 2019-01', feature: '去杠杆与外部贸易摩擦，全市场普跌环境压力检验' },
    { type: '结构牛市', tagCls: 'tag-rise', range: '2019-01 — 2021-02', feature: '核心资产与景气成长主线行情，检验趋势持仓能力' },
    { type: '压力 · 冲击', tagCls: 'tag-fall', range: '2024-01 — 2024-02', feature: '小盘流动性急跌冲击，单列暴露「小盘风格依赖」风险' },
    { type: '政策反弹', tagCls: 'tag-info', range: '2024-09 — 至今', feature: '「9·24」政策拐点放量修复，叠加最新 14:30 实盘账本校验' }
  ];

  // 自选式使用说明教程（严格对应 atlas_platform/content/help.py 与真实操作路径）
  var GUIDES = [
    {
      id: 'quick',
      label: '快速上手',
      badge: '5 分钟入门',
      title: '新手快速上手：从登录到日常使用闭环',
      summary: '按以下 5 步完成基础配置，即可建立「盘前决策 → 盘中看图与提醒 → 盘后复盘」的完整研究节奏。',
      steps: [
        {
          title: '认识动态导航与快捷搜索',
          path: '左侧导航栏 · 顶栏搜索框（Ctrl + K）',
          text: '左侧菜单按「今日总览、策略与创作、研究中心、市场盘面、交易管理、信息中心、我的」分组。K 线、持仓、观察池等基础功能常驻；其余页面随你安装的插件动态出现。按 Ctrl + K 可秒搜股票代码、拼音首字母、页面或插件。'
        },
        {
          title: '多页签切换，保留页面现场',
          path: '工作区顶部页签栏',
          text: '打开过的页面会在顶栏保留为工作区页签。切回已打开的页面时，筛选条件、列表滚动位置与未关闭抽屉都会原样保留，无需反复重新加载；点击页签上的 × 关闭后再打开才会刷新。'
        },
        {
          title: '先录入「我的持仓」与「观察池」',
          path: '交易管理 → 我的持仓 / 观察池',
          text: '在「我的持仓」点「添加持仓」，填入代码、成本价、股数与买入日（买入日决定持有天数，多项风控算法依赖此项）并填好总资产；想跟踪但未买入的标的放进「观察池」，建议备注加入来源（如「算法·买点」）方便复盘。'
        },
        {
          title: '在插件中心按需装配工具',
          path: '策略与创作 → 插件中心',
          text: '进入插件中心可按板块、工具/分析/信号、程序类/AI 类及「已安装/未安装」筛选。点「详情」确认插件功能和呈现位置后再安装，依赖插件会自动一并解决；需要定制参数（如切换算法、开关定时提醒）可在「插件中心 → 我的」里配置。'
        },
        {
          title: '日常使用节奏与页内导览',
          path: '今日决策 · 右上角「?」使用说明',
          text: '盘前先看「今日决策」把握大盘结论、情绪九格与主线热点；盘中看多周期 K 线与顶栏铃铛提醒；收盘后查阅复盘报告与策略战绩。任意页面点击右上角「?」可随时打开该页图文说明并启动「开始导览」逐步高亮指引。'
        }
      ],
      tips: [
        '顶栏支持一键切换「纯黑暗色 / 碳灰亮色」主题、「红涨绿跌 / 绿涨红跌」配色以及「标准 / 紧凑」界面密度，所有偏好自动按账号云端同步。',
        '如需自定义「今日决策」首页布局，点击页面上的「编辑卡片」即可拖拽排序或调整卡片宽窄。'
      ]
    },
    {
      id: 'kline',
      label: 'K 线与算法图层',
      badge: '核心看图',
      title: '多周期 K 线看图、指标面板与快捷操作',
      summary: '一套图表内核贯通桌面浏览器、手机端与通达信内嵌窗口，你的所有指标与图层配置按账号实时同步。',
      steps: [
        {
          title: '快速切股与同组翻页',
          path: 'K 线页左上角股票名称 · PageUp / PageDown',
          text: '点击股票名称打开切换面板，可搜代码、名称或拼音首字母，也可直接从持仓、观察池、自建池或指数分组点选；点击左右箭头或按键盘 PageUp / PageDown 可在同一分组内快速翻看上一只、下一只。'
        },
        {
          title: '切换周期与复权口径',
          path: 'K 线顶部工具栏',
          text: '支持 5 分钟、30 分钟、日线、周线、月线、季线自由切换，旁边一键切换前复权 / 不复权。所有切换即时响应，不限看图次数。'
        },
        {
          title: '配置常用指标与插件图层',
          path: '图上方「指标」按钮',
          text: '打开「指标」面板可开关 6 条自定义周期均线（每条均可单独选色）、布林带及成交量/MACD/KDJ/RSI 副图，并可设置单次加载 K 线根数；已安装的「原著缠论」「摩尔缠论」「龙头主力操盘术」「市场情绪底色」及「我的指标」均在此统一开关与设置。'
        },
        {
          title: '鼠标、键盘与手机手势交互',
          path: 'K 线主画布区域',
          text: '桌面端滚轮以光标所在 K 线为中心缩放，按住左键拖拽看历史，十字光标横线随鼠标自由移动并在价格轴实时标出读数，方向键左右移光标、上下缩放；手机端支持双指捏合缩放、长按唤出十字线以及一键横屏全屏。'
        },
        {
          title: '一键全屏与通达信同款视图',
          path: '右上角「全屏」按钮',
          text: '点击全屏即可沉浸式铺满窗口看图。你在通达信内嵌窗口中打开的轻量图表，与这里的全屏视图完全一致，自动沿用你在账号中保存的最新图层与均线设置。'
        }
      ],
      tips: [
        '「摩尔缠论」画线与「摩尔缠论买卖点」放在同一个设置组里，可以勾选「只看买卖点不看线」，保持画面清爽。',
        '「龙头主力操盘术」在周/月/季线支持开启「含本周候选」，未走完周期的实时信号会以浅色带「?」标出并注明截至日期。'
      ]
    },
    {
      id: 'trade',
      label: '持仓、观察池与选股',
      badge: '交易管理',
      title: '管好持仓、观察池、自建池与条件选股',
      summary: '把自选跟踪、条件筛选、持仓防守与操作复盘串成一条闭环，避免信息散落在多个软件里。',
      steps: [
        {
          title: '维护持仓与实时盈亏台账',
          path: '交易管理 → 我的持仓 / 持仓台账',
          text: '录入持仓后，表格内数值可直接点击修改，系统按实时报价计算今日盈亏、浮动盈亏与仓位占比。每次录入、调成本、加减仓与卖出都会自动追加进「持仓台账」（只追加不可改），亦支持手动写复盘笔记。'
        },
        {
          title: '启用持仓扩展列与卖出提醒',
          path: '我的持仓表格 · 插件中心设置',
          text: '安装「持仓价位」后，持仓表自动多出「止损、压力位、支撑位」三列（支持缠论 CPS / 摩尔缠论切换）；安装「持仓卖出提醒」并在插件设置中打开开关后，交易日每根 30 分钟 K 线收盘后 2 分钟与 15:10 自动巡检并发送预警。'
        },
        {
          title: '使用观察池与买点诊断',
          path: '交易管理 → 观察池',
          text: '安装「买点诊断」后，观察池会逐只展示周线结构、买点状态、买入区间与止损支撑位，支持勾选多只批量诊断；装上「观察池买点提示」后，交易日 14:40 自动把整个观察池按「可买 → 等待 → 其他」排好呈现。'
        },
        {
          title: '建立主题自建池与全市场条件选股',
          path: '交易管理 → 自建股票池 · 条件选股',
          text: '按行业、主线或个人体系创建「自建股票池」（一只股票可归入多个池）。在「条件选股」中自由选用你自写的选股指标或算法插件条件，选定全市场/板块/自建池一键筛选，结果勾选后直接批量加入观察池或自建池。'
        }
      ],
      tips: [
        '所有持仓、观察池、自建池、台账与配置均可在设置中随时一键导出为 CSV 或 JSON 备份，也支持同格式导入。'
      ]
    },
    {
      id: 'strategy',
      label: '策略、指标与回测',
      badge: '策略与创作',
      title: '零代码积木搭策略、写公式与看 14:30 战绩',
      summary: '不会编程也能用下拉框搭出完整策略，会写公式的用户可直接编辑文本，所有策略接受 20 年牛熊统一检验。',
      steps: [
        {
          title: '在「指标中心」编写主图 / 副图 / 选股公式',
          path: '策略与创作 → 指标中心 → 我的',
          text: '一句一行、分号结尾：「名称:=表达式;」为中间变量，「名称:表达式;」为画线输出；选股指标以最后一条输出作为选中条件。编辑器实时语法纠错并标出行号列号，也可从内置示例改起并把数字抽成可调参数。'
        },
        {
          title: '用 5 步积木搭建自己的策略',
          path: '策略与创作 → 策略中心 → 我的 → 新建',
          text: '依次配置 5 部分：股票范围（可排 ST/次新/北交所）、嵌套买入积木（全部满足/任一满足）、排序取前 N 只、卖出条件（止盈/止损/最长持有/条件卖出）与仓位大盘择时。支持从模板改起，积木与公式文本随时互转。'
        },
        {
          title: '运行 20 年全历史标准回测',
          path: '策略编辑页 → 运行回测',
          text: '2.2 秒左右即可跑完 2005 年至今约 20 年全 A（含退市股）回测。查看分阶段绩效表、4 大压力区间表现、风格暴露、分段独立回测与随机选股对照，点击交易明细可直接跳转到对应日期的 K 线买卖位置。'
        },
        {
          title: '关注策略战绩与 14:30 每日调仓',
          path: '策略中心 → 市场 / 我的 → 每天调仓',
          text: '每个上架策略拥有一本 100 万模拟账本，交易日 14:30 按全市场定格快照先卖后买、当天成交，14:40 前推送调仓明细（含成交金额、单只仓位与总仓位），19:30 归档不断档的「回测段 + 实盘段」透明战绩。'
        }
      ],
      tips: [
        '公式与积木全面禁止会改写过去行情的未来函数，所有内置函数均可在「公式函数说明」中按类别搜索查阅。',
        '自己打磨好的指标或策略可在各自「我的」列表点击「上架」，通过平台标准牛熊校验与审核后即可分享给社区（支持隐藏源码逻辑）。'
      ]
    },
    {
      id: 'pwa',
      label: '多端安装与推送',
      badge: '全平台使用',
      title: '电脑、手机安装为独立应用（PWA）与配置个人设置',
      summary: '无需通过应用商店，电脑和手机浏览器均可一键安装为桌面独立应用，并支持多渠道消息推送与个人 AI 接口配置。',
      steps: [
        {
          title: '电脑端安装为桌面独立窗口（Chrome / Edge）',
          path: '浏览器打开 https://gp.guhaivip.com',
          text: '登录后，点击浏览器地址栏最右侧的「安装股海星图（小电脑/加号）」图标，确认后即可在桌面和开始菜单生成独立图标，像原生软件一样无地址栏全屏运行。'
        },
        {
          title: '安卓手机安装（Chrome / Edge / 手机自带浏览器）',
          path: '手机浏览器菜单 → 添加到主屏幕 / 安装应用',
          text: '用手机浏览器访问并登录工作台，点击浏览器右上角或底部菜单，选择「安装应用」或「添加到主屏幕」。如从微信点开链接，请先点右上角「在浏览器中打开」再安装。'
        },
        {
          title: '苹果 iPhone / iPad 安装（Safari 16.4 及以上）',
          path: 'Safari 底部「分享」→「添加到主屏幕」',
          text: '必须使用系统自带 Safari 打开工作台，点底部中间的「分享」按钮，向下滑动点「添加到主屏幕」。注意：iOS 桌面 App 与 Safari 不共享登录状态，安装后打开桌面图标需重新登录一次即可接收 Web Push 推送。'
        },
        {
          title: '配置推送渠道、个人 AI API 与设备管理',
          path: '我的 → 账号与设备',
          text: '在「账号与设备」页面：可填入微信/群机器人/浏览器推送渠道接收盘中提醒；可填入自己的 OpenAI 兼容接口地址与密钥，系统自动列出可用模型供 AI 类插件调用；也可随时查看已登录设备并一键下线陌生设备。'
        }
      ],
      tips: [
        'PWA 仅缓存带版本号的页面外壳以实现秒开，所有行情与研究数据一律实时获取，绝不离线缓存旧行情。',
        '新版本发布时顶部会提示刷新，点一下即可平滑升级到最新版本。'
      ]
    },
    {
      id: 'oss',
      label: '开源版下载与使用',
      badge: '本地免登录',
      title: '股海星图开源版（Guhai Atlas OS）下载、建库与使用教程',
      summary: '装在自己电脑上、只给自己用、不用登录的开源单机研究框架。个人数据全存本机，可完全独立使用，也可按需连接股海星图市场扩展生态。',
      steps: [
        {
          title: '选择适合你系统的安装包：Windows / macOS / Docker / 源码',
          path: 'GitHub Releases · GHCR 镜像 · 源码仓库',
          text: 'Windows 用户直接下载 GuhaiAtlasOS-0.1.0-win64.zip 解压双击「股海星图.exe」；macOS 用户按芯片下载 Apple Silicon (arm64) 或 Intel (x86_64) 包解压双击「股海星图.app」；Linux / NAS 用户可直接 docker run 拉取 ghcr.io/liushuishengcai/guhai-atlas-os:latest；开发者也可克隆源码运行。'
        },
        {
          title: '通过首次向导选择通达信目录并建立本地 K 线库',
          path: '首次启动向导 · 自动检测通达信目录',
          text: '首次启动会自动打开浏览器进入向导并在桌面创建快捷方式。先在通达信里完成「盘后数据下载」（日线，需看分钟线再下载 5 分钟线），随后在向导中自动查找或手动选择通达信目录并点击建库（全市场首次约 1 分钟）；若没有通达信，也可安装 CSV 等数据源插件建库。'
        },
        {
          title: '日常看图、本地持仓、实时行情与手机局域网访问',
          path: 'http://127.0.0.1:17800/ · 本机设置',
          text: '所有持仓、观察池、台账与 K 线库均保存在本机 %LOCALAPPDATA%\\GuhaiAtlasOS，系统每日自动备份并支持一键导出迁移。盘中实时报价由本机直取（支持腾讯公开行情与通达信本地 TQ，可在「本机设置 → 实时行情」排序开关）；局域网访问默认打开，同 Wi-Fi 手机打开本机局域网地址并确认 6 位配对码即可使用。'
        },
        {
          title: '本地自由创作、通达信内嵌与插件开发',
          path: '策略与创作 · http://127.0.0.1:17800/tdx',
          text: '本地支持不限次编写通达信子集公式指标、搭建积木策略并运行本地回测。在通达信定制版面的网页单元填入 http://127.0.0.1:17800/tdx?code=xxxxxx&sc=##SETCODE##&tdxbk=##tdxbk## 即可免登录双向联动看图；在「插件中心 → 我的」开启开发者模式后，可用 atlas-sdk 编写本地插件并热重载调试。'
        },
        {
          title: '按需连接股海星图市场（完全可选）',
          path: '本机设置 → 连接市场 · https://gp.guhaivip.com · 邀请码 8168E48D',
          text: '开源版默认市场地址为空、不自动连网，你可以一直离线/本地使用。如需下载公开作品与官方签名插件、调用缠论/摩尔等云端远程算法、订阅 14:30 策略信号或发布本机作品，在「本机设置 → 连接市场」填入市场地址 https://gp.guhaivip.com（暂无账号可用邀请码 8168E48D 注册，审批通过赠 7 天全站插件会员体验），再用已登录账号的手机扫码或输入配对码授权即可，本地全程不触碰账号密码。'
        }
      ],
      tips: [
        '开源版默认不内置市场地址，是否连接 https://gp.guhaivip.com 完全由你自主决定，已连接设备也可随时一键解绑或吊销。',
        'macOS 首次打开若系统提示「无法验证开发者」，请右键点击「股海星图.app」选择「打开」，或在终端执行 xattr -cr "股海星图.app" 后再双击启动；停止服务双击「停止股海星图.command」。',
        'Windows 升级只需在托盘退出后覆盖解压新包，数据目录不受影响；Docker/NAS 部署只需挂载 /data 卷即可持久化全部数据。'
      ]
    }
  ];

  // 开源版下载卡片与安装步骤
  var OSS_DOWNLOADS = [
    {
      id: 'portable',
      badge: 'Windows · 推荐',
      badgeCls: 'tag-brand',
      title: 'Windows 64 位免安装包（v0.1.0）',
      meta: '内嵌 Python 3.12 + 依赖 + 完整前端 · 无需配置环境',
      filename: 'GuhaiAtlasOS-0.1.0-win64.zip',
      href: 'https://github.com/liushuishengcai/guhai-atlas-os/releases/latest/download/GuhaiAtlasOS-0.1.0-win64.zip',
      secondaryHref: 'https://github.com/liushuishengcai/guhai-atlas-os/releases/latest',
      secondaryLabel: '查看 Release 说明',
      btnLabel: '下载 Windows 包',
      desc: '下载解压后双击「股海星图.exe」即可运行，支持右下角托盘常驻、桌面快捷方式、通达信目录自动检测、开机自启开关与一键卸载（可选保留数据）。'
    },
    {
      id: 'macos',
      badge: 'macOS · 免安装 .app',
      badgeCls: 'tag-calm',
      title: 'macOS 免安装包（Apple Silicon / Intel）',
      meta: '独立 .app 应用包 · 内嵌 Python 3.12 + 前端 · 支持 M 系列与 Intel',
      filename: 'GuhaiAtlasOS-0.1.0-macos-arm64.zip',
      href: 'https://github.com/liushuishengcai/guhai-atlas-os/releases/latest/download/GuhaiAtlasOS-0.1.0-macos-arm64.zip',
      secondaryHref: 'https://github.com/liushuishengcai/guhai-atlas-os/releases/latest/download/GuhaiAtlasOS-0.1.0-macos-x86_64.zip',
      secondaryLabel: 'Intel Mac (x86_64) 下载',
      btnLabel: 'Apple Silicon (M1-M4)',
      desc: '解压后双击「股海星图.app」即可在浏览器启动（首次如提示未签名可右键→打开，或执行 xattr -cr），附带「停止股海星图.command」一键退出。'
    },
    {
      id: 'docker',
      badge: 'Docker · amd64 / arm64',
      badgeCls: 'tag-info',
      title: 'Docker 镜像（Linux / NAS / 跨平台）',
      meta: 'ghcr.io/liushuishengcai/guhai-atlas-os:latest · 支持群晖 / 飞牛 / 服务器',
      filename: 'docker-compose.yml',
      href: 'https://github.com/liushuishengcai/guhai-atlas-os/blob/main/docker-compose.yml',
      secondaryHref: 'https://github.com/liushuishengcai/guhai-atlas-os/pkgs/container/guhai-atlas-os',
      secondaryLabel: '查看 GHCR 镜像页',
      btnLabel: '查看 Compose 配置',
      desc: '单容器内置后端与前端，挂载 /data 卷即可持久化全部持仓、K 线库与备份；支持只读挂载通达信数据目录与 NAS 局域网访问环境变量。'
    },
    {
      id: 'source',
      badge: 'AGPL-3.0 + 插件例外',
      badgeCls: 'tag-info',
      title: 'GitHub 开源仓库（源码与插件 SDK）',
      meta: 'atlas-core · atlas-os · atlas-sdk · web · 4 款 MIT 示例插件',
      filename: 'liushuishengcai/guhai-atlas-os',
      href: 'https://github.com/liushuishengcai/guhai-atlas-os',
      secondaryHref: 'https://github.com/liushuishengcai/guhai-atlas-os/blob/main/docs/%E6%8F%92%E4%BB%B6%E5%BC%80%E5%8F%91%E8%80%85%E6%96%87%E6%A1%A3.md',
      secondaryLabel: '插件开发文档',
      btnLabel: '访问 GitHub 仓库',
      desc: '完整开源本地运行时、公式与回测引擎、前端双目标源码及 atlas-sdk 插件脚手架；遵循插件例外条款，独立插件可自由选择任意开源或闭源协议。'
    }
  ];

  var OSS_STEPS = [
    {
      num: '01',
      title: '按系统下载安装包或拉取 Docker 镜像',
      desc: 'Windows 解压双击「股海星图.exe」；macOS 解压双击「股海星图.app」（首次右键→打开）；Linux / NAS 运行 docker compose up -d 拉取 ghcr.io/liushuishengcai/guhai-atlas-os:latest。'
    },
    {
      num: '02',
      title: '按首次向导选择通达信目录并建库',
      desc: '先在通达信完成「盘后数据下载」，向导会自动扫描电脑上的通达信目录（也可手动选或改用插件数据源），点击建库约 1 分钟完成。'
    },
    {
      num: '03',
      title: '免登录使用 K 线、持仓、选股与本地回测',
      desc: '浏览器自动打开 http://127.0.0.1:17800/，无需登录即可管理本机持仓/观察池/台账、编写公式指标与积木策略并无限次本地回测。'
    },
    {
      num: '04',
      title: '通达信内嵌联动与手机局域网配对',
      desc: '通达信网页单元填入 http://127.0.0.1:17800/tdx?code=xxxxxx&sc=##SETCODE##&tdxbk=##tdxbk## 即可联动；同 Wi-Fi 手机打开本机局域网地址确认 6 位配对码即可同步看盘。'
    },
    {
      num: '05',
      title: '按需连接股海星图市场（可选）',
      desc: '开源版默认市场地址为空。如需使用市场插件、远程算法或订阅策略，进入「本机设置 → 连接市场」手动填入 https://gp.guhaivip.com 并扫码授权（暂无账号可用邀请码 8168E48D 注册）。'
    }
  ];

  // 通达信现成版面下载与导入步骤（源自 web/版面/ghxt.sp 与 ghxt备用.sp）
  var TDX_LAYOUT_FILES = [
    {
      id: 'primary',
      badge: '主线路 · 推荐',
      badgeCls: 'tag-brand',
      title: '股海星图（主线路版面）',
      filename: 'ghxt.sp',
      href: './版面/ghxt.sp',
      size: '7.2 KB',
      host: 'tr.guhaivip.com',
      desc: '内嵌主线路轻量单图窗口，已预置自选股、热门板块、分时/闪电图、五档盘口、筹码分布、板块龙头与 F10 等 16 个完整看盘单元，自动跟随通达信黑白皮肤。'
    },
    {
      id: 'backup',
      badge: '备用线路',
      badgeCls: 'tag-info',
      title: '股海星图（备用线路版面）',
      filename: 'ghxt备用.sp',
      href: './版面/ghxt备用.sp',
      size: '7.2 KB',
      host: 'gp.guhaivip.com',
      desc: '与主版面保持完全一致的 16 单元看盘布局，内嵌网址指向备用线路。建议与主版面一并导入，遇单线路网络波动时一键切换不中断看盘。'
    }
  ];

  var TDX_LAYOUT_UNITS = [
    { group: '核心主图', items: ['股海星图（K 线 + 算法图层）'] },
    { group: '选股列表', items: ['自选股', '热门板块'] },
    { group: '实时盘口', items: ['分时图', '闪电图', '五档盘口', '成交明细', '分价表'] },
    { group: '板块联动', items: ['所属板块', '板块龙头', '板块分时', '板块 K 线'] },
    { group: '深度资料', items: ['筹码分布', '综合资讯', 'F10 资料', '扫雷宝'] }
  ];

  var TDX_IMPORT_STEPS = [
    {
      num: '01',
      title: '下载版面文件到本地电脑',
      desc: '点击上方按钮下载 ghxt.sp（主线路），建议同时下载 ghxt备用.sp（备用线路）保存到桌面或容易找到的文件夹，无需解压。'
    },
    {
      num: '02',
      title: '打开通达信 → 进入「版面管理器」',
      desc: '启动通达信电脑客户端，在顶部菜单依次点击「功能」→「定制版面」→「版面管理器」。'
    },
    {
      num: '03',
      title: '点击「导入版面」并选中下载的 .sp 文件',
      desc: '在版面管理器窗口右侧点击「导入版面」，选择刚刚下载的 ghxt.sp 确认导入（重复一次即可把 ghxt备用.sp 也导入列表）。'
    },
    {
      num: '04',
      title: '打开「股海星图」版面并首次登录账号',
      desc: '在定制版面列表中双击「股海星图」即可进入完整 16 单元界面。首次打开时股海星图窗格会提示登录，登录一次你的账号后自动返回当前股票并保持登录态。'
    },
    {
      num: '05',
      title: '即刻体验切股秒联与自定义微调',
      desc: '在左侧自选股或通达信任意位置切换股票，股海星图主图都会 ≤ 1 秒同步刷新并自动适配通达信黑/白皮肤。若想调整窗格大小，拖动分隔线后按 Ctrl + S 即可保存。'
    }
  ];

  // 通达信内嵌配置步骤（手动嵌入已有版面，实测对应 tdx-main.jsx 与 lib/tdx.js）
  var TDX_STEPS = [
    {
      num: '01',
      title: '在上方生成并复制你的专属内嵌网址',
      desc: '按个人习惯选好「单图模式 / 完整工作台」、默认周期与黑白皮肤跟随方式，点击「一键复制网址」。推荐默认单图模式 + 自动跟随通达信配色，切股 ≤ 1 秒出图且画面与通达信融为一体。'
    },
    {
      num: '02',
      title: '打开通达信 → 进入「定制版面」新建或修改版面',
      desc: '在通达信电脑客户端顶部菜单依次点击「功能」→「定制版面」→「新建空白版面」（或在已有看盘版面空白处右键选择「修改当前版面」）。'
    },
    {
      num: '03',
      title: '切分窗口并设置单元为「浏览器 / 自定义网页」',
      desc: '在版面区域内右键，选择「左插入」或「下插入」切分出合适大小的区域；在新切出的空白窗格中右键，选择「设置单元类型」→「财经资讯」→「浏览器（或自定义网页）」。'
    },
    {
      num: '04',
      title: '粘贴网址、开启股票联动并 Ctrl + S 保存版面',
      desc: '在弹出的网页设置框里粘贴第 1 步复制的网址（确保保留 code=xxxxxx 与 sc=##SETCODE## 占位符），确认联动选项后按 Ctrl + S 保存并给版面命名（如「股海星图」）。'
    },
    {
      num: '05',
      title: '首次在通达信窗口登录一次，即享双向极速联动',
      desc: '打开保存好的版面，首次访问会自动进入登录页，输入你的股海星图账号登录后自动跳转回当前股票。登录态保留在通达信内置浏览器中：此后在通达信切任意股票自动联动出图；在工作台点击股票也会通过 treeid 协议同步切换通达信！'
    }
  ];

  var TDX_PARAMS = [
    { param: 'code=xxxxxx', desc: '通达信自动替换为当前选中标的的 6 位股票代码（如 600519）' },
    { param: 'sc=##SETCODE##', desc: '通达信自动填入市场号（0 深圳、1 上海、2 北京），已自动适配上证指数 1#999999' },
    { param: 'tdxbk=##tdxbk##', desc: '自动跟随通达信配色风格（0 为纯黑暗色主题，1 为碳灰亮色主题）' },
    { param: 'tdxbkcolor=##tdxbkcolor##', desc: '暗色模式下自动继承通达信版面背景色，视觉无缝融入客户端' },
    { param: 'period=1d / 1w / 30m / 5m', desc: '可选参数；留空时自动跟随你账号里保存的默认周期，填入则锁定启动周期' }
  ];

  var FAQS = [
    {
      q: '通达信内嵌窗口支持双向联动吗？会不会卡顿或变形？',
      a: '支持双向联动。在通达信里切换股票，内嵌窗口通过轻量入口直接拉取 K 线与算法图层，≤ 1 秒出图且无冗余外壳闪烁；在工作台列表或选股结果里点股票，也会通过通达信内置的 TDXQuery / treeid 协议同步切换通达信主窗口。前端专门做了 Chromium 81 双目标构建与真实浏览器截图门禁，确保老内核下依然清晰不乱码。'
    },
    {
      q: '在网页端调好的均线和缠论图层，通达信和手机端会自动同步吗？',
      a: '会的。图表设置（均线周期与颜色、布林带、副图指标、原著缠论/摩尔缠论/龙头操盘术图层开关与显示细节）以及主题、涨跌色、持仓、观察池全部按账号实时同步。在任意一端修改后，其他在线设备自动更新。'
    },
    {
      q: '之前老版本在通达信配好的旧链接（带 tdx=1）还能直接用吗？',
      a: '完全兼容。系统在页面入口自动识别旧版带 tdx=1、code、sc 的链接并无感重定向到新版轻量图表入口（/tdx），原有配置无需大改；如果想体验自动跟随通达信黑白皮肤，按上方「通达信内嵌教程」更新为新版网址即可。'
    },
    {
      q: 'AI 类研究插件可以使用我自己的大模型 API 吗？',
      a: '可以。在工作台「账号与设备 → AI 模型密钥」中，支持自由填写任意 OpenAI 兼容的接口地址、模型名称与 API Key，配置后系统会自动列出可用模型，供「公司研究·AI 深度版」「产业链研究」「重组拆解」「AI 持仓诊断」直接调用。'
    },
    {
      q: '策略回测为什么强调 20 年全历史和「14:30 定格」规则？',
      a: '只看近一两年行情容易陷入局部过拟合。股海星图内置 2005 年起含 314 只已退市股票的完整日线面板库，自动按上证指数 20% 规则拆分牛市、熊市、震荡与 4 大历史压力区间；并统一采用每个交易日 14:30 先卖后买当天成交的规则，使历史回测与上架后的实盘模拟账本口径一致、可对照验证。'
    },
    {
      q: '股海星图网页版（云端）和开源版（Guhai Atlas OS）有什么区别？我该怎么选？',
      a: '网页版（https://gp.guhaivip.com）开箱即用，无需本地维护行情数据，多端自动云同步；开源版（Guhai Atlas OS）装在你自己的电脑上、无需登录、持仓和策略等个人数据全部只存本机，读通达信本地盘后数据并支持无限次本地回测与自由编写本地插件。两者共用同一套界面与扩展点，开源版还支持按需连接市场使用云端远程插件与策略订阅。'
    },
    {
      q: '开源版一定要连接股海星图市场吗？个人持仓数据会上传吗？',
      a: '不需要。开源版默认市场地址留空、不自动联网，所有本地功能（K 线、持仓、观察池、台账、公式、积木策略、本地回测与本地插件）均可完全独立使用。是否填写 https://gp.guhaivip.com 连接市场完全由你决定；个人数据始终保存在本机，仅在你主动调用声明需要持仓字段的远程插件并确认授权时，才会临时附带对应字段用于当次计算。'
    },
    {
      q: '股海星图支持绑定券商实盘自动下单吗？',
      a: '不支持。股海星图定位于「投资研究工具与算法运行平台」，不接入任何券商实盘交易通道，不代用户下单。所有策略账本、买卖点标注与诊断结果仅作研究记录与算法验证参考，投资决策与交易执行完全由用户自主完成。'
    }
  ];

  // 确定性生成示例 K 线数据（日线 / 周线 / 30分），用于首屏交互式画布演示
  function buildSeries(seed, basePrice, count, stepDays) {
    var bars = [];
    var s = seed;
    function rand() {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    }
    var price = basePrice;
    var d = new Date(2026, 4, 4);
    for (var i = 0; i < count; i++) {
      var drift = 0;
      if (i < 16) drift = 0.0085;
      else if (i < 25) drift = -0.0065;
      else if (i < 38) drift = 0.0035;
      else if (i < 48) drift = -0.0042;
      else if (i < 66) drift = 0.0092;
      else drift = 0.0028;

      var vol = 0.022 + rand() * 0.014;
      var open = price * (1 + (rand() - 0.5) * 0.012);
      var close = open * (1 + drift + (rand() - 0.48) * vol);
      var high = Math.max(open, close) * (1 + rand() * 0.016);
      var low = Math.min(open, close) * (1 - rand() * 0.015);
      var volume = Math.round((85 + rand() * 140) * (Math.abs(close - open) / open > 0.016 ? 1.55 : 1));

      var y = d.getFullYear();
      var m = ('0' + (d.getMonth() + 1)).slice(-2);
      var day = ('0' + d.getDate()).slice(-2);
      var label = stepDays < 1 ? (m + '-' + day + ' ' + (i % 2 === 0 ? '10:30' : '14:30')) : (y + '-' + m + '-' + day);

      bars.push({
        idx: i,
        date: label,
        open: +open.toFixed(2),
        high: +high.toFixed(2),
        low: +low.toFixed(2),
        close: +close.toFixed(2),
        vol: volume
      });
      price = close;
      d = new Date(d.getTime() + (stepDays < 1 ? 12 * 3600 * 1000 : stepDays * 86400000));
      if (d.getDay() === 0) d = new Date(d.getTime() + 86400000);
      if (d.getDay() === 6) d = new Date(d.getTime() + 2 * 86400000);
    }
    return bars;
  }

  var SAMPLE_SERIES = {
    '1d': buildSeries(202612, 34.8, 76, 1),
    '1w': buildSeries(202688, 22.4, 76, 7),
    '30m': buildSeries(202633, 41.2, 76, 0.5)
  };

  root.GuhaiSite = root.GuhaiSite || {};
  root.GuhaiSite.DATA = {
    CATEGORIES: CATEGORIES,
    RISK_META: RISK_META,
    PLUGINS: PLUGINS,
    MARKET_PHASES: MARKET_PHASES,
    GUIDES: GUIDES,
    OSS_DOWNLOADS: OSS_DOWNLOADS,
    OSS_STEPS: OSS_STEPS,
    TDX_LAYOUT_FILES: TDX_LAYOUT_FILES,
    TDX_LAYOUT_UNITS: TDX_LAYOUT_UNITS,
    TDX_IMPORT_STEPS: TDX_IMPORT_STEPS,
    TDX_STEPS: TDX_STEPS,
    TDX_PARAMS: TDX_PARAMS,
    FAQS: FAQS,
    SAMPLE_SERIES: SAMPLE_SERIES
  };
})(window);
