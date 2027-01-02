---
layout: home
markdownStyles: false
pageClass: ms-landing
title: mugsun 2.0.0 · 开源企业级全栈中后台平台
description: mugsun 2.0.0 是一套 MIT 许可的开源中后台平台，后端与管理后台配套，含埋点、GIS 与 AI 可选模块，经五库千万级压测与国密等保实证。
landing:
  ui:
    copy: 复制
    copied: 已复制
    copyFailed: 没复制成
    expandRepos: 展开全部项目
    collapseRepos: 收起项目列表
    showDemos: 展开功能演示
    hideDemos: 收起功能演示
    loadError: 预览加载失败，请选择其他页面。
    pause: 暂停轮播
    resume: 继续轮播
    replay: 重播
    demo: 演示数据
    facts: 实测指标
  hero:
    badge:
      text: v2.0.0 正式发布 · MIT 开源
      link: /guide/upgrade/
    # {track}、{gis} 和 {ai} 是标题里可以点的三个词，字写在 words 里
    title:
      - 自带{track}、{gis} 和 {ai} 的
      - 开源全栈中后台平台
    words:
      track: 埋点
      gis: GIS
      ai: AI
    lead: 后端与管理后台配套交付，千万级五库压测、国密等保与 103 页真 UI E2E 实证。零位图白标体系开箱即换，埋点、GIS 与 AI 按需打包或热关闭。
    actions:
      - text: 创建工程
        link: https://start.mugsun.com/
        theme: brand
      - text: 在线演示管理后台
        link: https://demo.mugsun.com
        theme: alt
      - text: 在线体验 ms-ui
        link: /demo#ms-ui
        theme: alt
    note: 准备 Git + Docker Compose，拉取 GHCR 多架构镜像，在本机启动完整管理后台。
    # 首屏右侧的地球和它下面的面板。数字取自本地演示环境。
    globe:
      hint: 拖动可以转动地球
      tabs: 可选模块
      track:
        tab: 埋点分析
        kpis:
          - id: pv
            value: "2,123"
            label: 浏览量
          - id: uv
            value: "660"
            label: 访客
          - id: ss
            value: "1,178"
            label: 会话
          - id: ev
            value: "5,753"
            label: 事件
        stream: 实时事件流
        hint: 点一下地球，发一条事件
      gis:
        tab: GIS 与地图
        layers: 图层
        items:
          - name: 底图
            note: 海陆轮廓
          - name: 经纬网
            note: 每 15°
          - name: 业务图层
            note: 画出来的面
        draw: 绘制
        drawText: 点、线、面
        again: 重画一遍
        areaLabel: 面积
        # {wan} 是按万平方公里算的数，{million} 是按百万平方公里算的数
        area: 约 {wan} 万 km²
        view: 视图
        viewText: 二维和三维可以切换
        store: 存储
        storeText: PostGIS · WGS84
        vertex: 顶点 {n}
        shape: 面 · 6 个顶点
      ai:
        tab: AI 中心
        app: 应用编排 · 合同摘要
        steps:
          - kind: START
            name: 开始
          - kind: 知识库
            name: 检索条款
          - kind: 大模型
            name: 生成摘要
          - kind: END
            name: 结束
        idle: 待运行
        running: 运行中
        step: 运行中：{name}
        done: 已完成
        ask: 埋点分析 · 问数据
        askHint: 点一个问题试试
        askIntro: 问一句中文查埋点数据。模型只判断你想看哪一类，数字来自分析接口。
        thinking: 正在判断你想看哪类数据…
        # 答案里花括号括起来的字会加粗
        questions:
          - intent: overview
            q: 最近 7 天概览
            a: 近 7 天：浏览量 {2,123}，访客 {660}，会话 {1,178}，跳出率 {44.3%}
          - intent: online
            q: 今日在线人数
            a: 近 5 分钟活跃会话 {21} 个
          - intent: pages
            q: 热门页面
            a: "{/} 1,178 次，{/item} 678 次，{/cart} 251 次"
  skills:
    title: Mugsun Skills · 让 AI 懂你的 Mugsun 项目
    stats: 20 套技能 · 10 个本地工具 · 8 套配方
    note: AI 编程用户强烈推荐，传统开发完全可选
    link: /guide/ai-workflow
    command: npx skills add mugsun/mugsun-skills
  facts:
    - value: 19.99 ms
      label: PG 16 在 1,007 万行全 103 页下实测 P50 延迟，业务码 100% 通过
    - value: 5 大数据库
      label: PG、MySQL、openGauss、达梦与金仓千万级压测零报错，另含 Oracle 与 SQL Server 方言
    - value: 151 个公开组件
      label: ms-ui v1.1.6 · 140 个主组件 + 8 个伴生子组件 + 3 个兼容组件
    - value: 100%
      label: 13 个核心安全类 PITest 变异测试通过率，0 严重 CVE 与 103 页真 UI E2E
  showcase:
    title: 先看看真实界面，再点开 H5 试试
    lead: 截图均按 1440×900 @2x 取自本地运行环境，支持亮暗双主题切换；切到「移动端组件」可直接在窗口里操作 ms-ui。
    more: 查看文档
    list: 界面预览
    theme:
      label: 截图主题
      dark: 深色
      light: 浅色
    items:
      - title: 白标登录舞台
        text: 零位图毛玻璃微立体矢量插画，改写 authStage.ts 与 systemInfo 一分钟换品牌，亮暗与主色自适应。
        src: /screenshots/pc-login.png
        dark: /screenshots/pc-login-dark.png
        alt: mugsun 2.0.0 零位图左右分屏白标登录舞台
        label: 认证 / 白标登录舞台
        link: /guide/brand
      - title: 2:1 现代工作台
        text: 聚合七日活跃趋势、部门用户分布、个人最近操作、统一租户身份头与右侧 AI 助手抽屉。
        src: /screenshots/pc-workbench.png
        dark: /screenshots/pc-workbench-dark.png
        alt: mugsun 2.0.0 管理后台 2:1 全宽工作台
        label: 系统工作台
        link: /pc/workbench
      - title: 数据概览
        text: 后台自身接入埋点 SDK 并写入独立库，访问趋势、来源与热门页面集中展示，数据不出内网。
        src: /readme/track-overview.png
        dark: /screenshots/track/track-overview-dark.png
        alt: 埋点分析的数据概览页
        label: 埋点分析 / 数据概览
        link: /track/
      - title: 移动端组件（实时 H5）
        text: ms-ui v1.1.6 共 151 个公开组件，H5 首页展示其中 140 个主组件。
        src: /readme/uniappx-demo.png
        alt: ms-ui 移动端组件库实时演示
        label: ms-ui 实时 H5 演示
        link: /uniappx/
        fit: contain
        liveDemo: true
      - title: 地图工作台
        text: 在地图上绘制点、线、面，保存场景并叠加业务图层，支持二维 OpenLayers 与三维 Cesium 切换。
        src: /screenshots/gis/gis-workspace.png
        dark: /screenshots/gis/gis-workspace-dark.png
        alt: GIS 地图工作台
        label: 地理信息 / 地图
        link: /pc/gis
      - title: AI 应用编排
        text: 在画布上串联大模型、RAG 知识库与 MCP 工具，内置配额预警与 Token 账单追踪。
        src: /screenshots/pc/ai-app-orchestration.png
        dark: /screenshots/pc/ai-app-orchestration-dark.png
        alt: AI 应用编排画布与节点属性面板
        label: AI 中心 / 应用编排
        link: /pc/designer#ai-应用编排
      - title: 菜单与权限
        text: 路由、按钮与接口三层权限均在后台配置并由服务端下发，配合六级 @DataScope 行级拦截。
        src: /readme/system-menu.png
        dark: /screenshots/pc/system-menu-dark.png
        alt: 系统管理的菜单管理页
        label: 系统管理 / 菜单管理
        link: /boot/permissions
      - title: 代码生成
        text: 支持表导入与 AI 辅助建模，生成前逐文件预览 Java、Vue 3 与菜单 SQL 产物。
        src: /screenshots/codegen/gen-preview.png
        dark: /screenshots/codegen/gen-preview-dark.png
        alt: 代码生成的预览窗口
        label: 低代码 / 代码生成
        link: /boot/codegen/
  # 三个可选模块的开关。打包命令由页面按开关拼出来，这里只写说明文字。
  modules:
    title:
      - 三个可选模块，
      - 用不到的可以不带
    lead: 打包时用 Maven Profile 决定哪些模块进 JAR，启动时还可按环境变量热关闭。点击开关查看命令变化。
    fixed: 必带
    core:
      name: 核心
      code: mugsun-boot-core
      text: 账号权限、三模式多租户、工作流与国密安全
    # short 是写进命令注释里的叫法
    items:
      - key: track
        name: 埋点分析
        short: 埋点分析
        code: mugsun-boot-track
        text: 埋点接收、趋势漏斗、性能错误与会话回放
      - key: gis
        name: GIS 与地图
        short: GIS
        code: mugsun-boot-gis
        text: 图层管理、空间查询、矢量瓦片与三维场景
      - key: ai
        name: AI 中心
        short: AI
        code: mugsun-boot-ai
        text: Spring AI 接入、知识库、编排画布与 MCP 服务
    jar: 打出来的 JAR
    menu: 管理后台的菜单
    menuHint: 关掉的模块，接口返回 404 且菜单自动隐藏
    menuItems:
      - text: 工作台
      - text: 埋点分析
        mod: track
      - text: 地理信息
        mod: gis
      - text: 系统管理
        current: true
      - text: 租户运营
      - text: 开放平台
      - text: AI 中心
        mod: ai
    cmd: 打包命令
    cmdRun: 打包命令和启动变量
    notes:
      all: core 加三个可选模块
      none: 只有 core
      one: core 加 {key}
      two: 三个模块都在 JAR 里，启动时关掉 {key}
    comments:
      all: 三个模块都带。默认的 Profile 就是 full，不用写
      none: 只要核心功能
      one: 核心加{name}
      two: 只带两个模块时，先打完整的包
      off: 启动时把{name}关掉
  # 六项内置功能。kind 决定卡片上画哪一张小图，demo 是图里的字。
  features:
    title:
      - 企业级中后台刚需，
      - 全部开箱即用
    lead: 权限、隔离、流程、信创与安全防线都内置在同一套 2.0.0 代码库中，每一项均有实测验证。
    items:
      - kind: perm
        title: 权限与六级数据范围
        text: 菜单、按钮、接口路径与六级 @DataScope 行级权限全部在后端强制拦截。
        link: /boot/permissions
        demo:
          roles: [部门主管, 普通员工]
          scope: 数据范围
          scopes: [本部门及子部门, 仅本人数据]
      - kind: tenant
        title: 三模式多租户
        text: 支持共享表 tenant_id、独立 Schema 与独立数据库三档隔离，缺失上下文自动拒绝。
        link: /boot/tenant/
        demo:
          auto: 自动加上
      - kind: flow
        title: 工作流与 AI 预审
        text: 基于 Warm-Flow 在线画流程，支持条件、并行与会签，审批节点可接入 AI 预审。
        link: /boot/features/workflow
        demo:
          nodes: [发起, AI 预审, 条件, 审批, 结束]
          parallel: 并行
      - kind: gen
        title: AI 建模与代码生成
        text: 导入表或自然语言建模，一键预览并下载后端代码、Vue 3 页面与菜单 SQL。
        link: /boot/codegen/
      - kind: gm
        title: 国密全链路与信创多库
        text: SM2 传输、SM4-GCM 全量字段加密与 HMAC-SM3 盲索引，五库千万级实测通过。
        link: /guide/xinchuang
        demo:
          rows:
            - algo: SM2
              use: 传输签名
            - algo: SM3
              use: 摘要盲索引
            - algo: SM4-GCM
              use: 字段加密
          db: [PostgreSQL, MySQL, openGauss, 达梦, 金仓]
      - kind: open
        title: 安全防线、开放平台与 MCP
        text: Argon2id、TOTP MFA、SM3 审计哈希链、收敛报错防泄漏与 OAuth2 / API Key / MCP 鉴权。
        link: /guide/security
        demo:
          again: 原样再发一次
          replay: 重放请求
  # 技术栈只写在这里的 tags 里
  products:
    title:
      - 整套落地，
      - 或按需选用单个仓库
    lead: mugsun 2.0.0 由多个独立 MIT 仓库协同组成，每个仓库均可独立构建与查阅文档。
    docs: 阅读文档
    items:
      - name: mugsun-skills
        role: AI 自主交付
        text: 一句话说清需求，AI 完成开发，走通 PC 和 App 流程，再逐像素检查并修复界面。
        tags: [mugsun-autopilot, 20 套技能, 10 个 MCP 工具]
        link: /guide/ai-workflow
        repo: https://github.com/mugsun/mugsun-skills
      - name: mugsun-boot
        role: 后端 · 2.0.0
        text: 单体模块化 JAR，内置权限、多租户、读写分离、按租户分链审计、AppCDS 与三大可选模块。
        tags: [JDK 25, Spring Boot 4, MyBatis-Flex, Sa-Token]
        link: /boot/
        repo: https://github.com/mugsun/mugsun-boot
      - name: mugsun-cloud
        role: 微服务 · 领域自治
        text: 6 核心必选 + 4 可选服务、默认 8 物理分库、Outbox、Cell 单元化、AppCDS 与极简 K8s。
        tags: [Spring Cloud, Nacos 3, Outbox, AppCDS]
        link: /cloud/
        repo: https://github.com/mugsun/mugsun-cloud
      - name: mugsun-pc
        role: 管理后台 · 2.0.0
        text: 覆盖 103 个实测页面，含工作台、系统管理、设计器、GIS、AI 与埋点分析看板。
        tags: [Vue 3, Vite 7, Element Plus, Pinia]
        link: /pc/
        repo: https://github.com/mugsun/mugsun-pc
      - name: "@mugsun/track-web"
        role: 埋点 SDK · 1.0.0
        text: 轻量浏览器采集 SDK（核心 <=8 KB），默认遮罩全部输入框，支持回放与性能监控。
        tags: [TypeScript, npm, rrweb]
        link: /track/
        repo: https://github.com/mugsun/mugsun-track
      - name: ms-ui
        role: 移动端组件库 · v1.1.6
        text: 151 个公开组件（140 个主组件 + 8 个伴生子组件 + 3 个兼容组件），另有 9 套场景模板。
        tags: [uni-app x, uvue, TypeScript]
        link: /uniappx/
        repo: https://github.com/mugsun/mugsun-uniappx-ui
      - name: mugsun-app
        role: 跨端应用基座 · 2.0.0
        text: 基于蒸汽模式与 ms-ui，提供 12 个业务页（含 2 个底部标签页）、离线队列与本地 MCP 服务。
        tags: [uni-app x, ms-ui, TypeScript]
        link: /app/
      - name: mugsun-core
        role: 公共库 · 2.0.0
        text: 已发布 Maven Central，提供统一响应、异常、缓存、锁与读写分离等 17 套 Starter。
        tags: [BOM, Spring Boot 4 Starter]
        link: /core/
        repo: https://github.com/mugsun/mugsun-core
      - name: mugsun-start
        role: 项目生成器 · 2.0.0
        text: 瑞士规格单界面 start.mugsun.com，支持四形态、七库方言、本地容器与源码检视。
        tags: [Spring Boot 4, Vue 3, CLI, Docker]
        link: /start/
        repo: https://github.com/mugsun/mugsun-start
  start:
    title:
      - 三条命令，
      - 60 秒在本机跑起来
    lead: 准备 Git + Docker Compose，无需安装 JDK 或 Node。默认拉取 GHCR 多架构预构建镜像。
    steps:
      - title: 克隆并一键启动
        text: 直接拉取 GHCR 2.0.0 多架构镜像并完成数据库基线初始化；改源码可追加 --build 重建。
      - title: 打印管理员口令
        text: 随机初始口令保存在隔离卷里，执行第三条命令即可查看。
      - title: 登录并体验
        text: 打开 http://127.0.0.1:8088，用 admin 登录并完成首次改密。
    action:
      text: 查看源码启动与排障
      link: /guide/getting-started
    # step 是这条命令对应上面第几步，从 0 数
    lines:
      - comment: 克隆后端仓库（国内可用 gitee.com/mugsun/mugsun-boot.git）
        cmd: git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
        step: 0
      - comment: 拉取 GHCR 预构建镜像并启动（改源码可加 --build）
        cmd: docker compose -f docker-compose.full.yml up -d
        step: 0
      - comment: 查看自动生成的管理员口令
        cmd: docker compose -f docker-compose.full.yml run --rm init show
        step: 1
    open: 打开 http://127.0.0.1:8088，用 admin 登录
  # 六条阅读路线，按角色与任务直达
  paths:
    label: 阅读路线
    title:
      - 按你要做的事
      - 直接进入
    lead: 不用从头翻目录。按当前目标选一条路线，几分钟拿到结果。
    items:
      - title: 第一次上手 mugsun
        text: 看清组成，5 分钟跑起环境并理解架构。
        links:
          - text: 介绍
            link: /guide/introduction
          - text: 快速开始
            link: /guide/getting-started
          - text: 一句话让 AI 开发
            link: /guide/ai-workflow#prompt
          - text: 架构
            link: /guide/architecture
          - text: 微服务架构
            link: /cloud/
          - text: 在线演示
            link: /demo
      - title: 评估性能、安全与信创
        text: 选型评审必看的压测、等保、多库与单点白标实证。
        links:
          - text: 性能压测基准
            link: /guide/benchmark
          - text: 安全与工程质量
            link: /guide/security
          - text: 信创与多数据库
            link: /guide/xinchuang
          - text: 品牌与白标定制
            link: /guide/brand
      - title: 开发后端接口
        text: 从第一个接口写到权限、多租户与代码生成。
        links:
          - text: 第一个接口
            link: /boot/tutorial/first-api
          - text: 第一个 CRUD
            link: /boot/tutorial/first-crud
          - text: 代码生成
            link: /boot/codegen/
      - title: 开发管理后台与移动端
        text: 跑起前端开发服务，搭建跨端应用基座或直接挑组件。
        links:
          - text: 本地开发
            link: /pc/development
          - text: UI 自检
            link: /pc/ui-check
          - text: mugsun-app 应用基座
            link: /app/
          - text: ms-ui 组件库
            link: /uniappx/
      - title: 接入自托管埋点
        text: 装上 SDK，5 分钟发出首条事件并核对隐私。
        links:
          - text: 安装与初始化
            link: /track/install
          - text: 第一个事件
            link: /track/first-event
          - text: 隐私与合规
            link: /track/privacy
      - title: 遇到报错或准备上线
        text: 按错误码 2 秒检索，上线前核对生产安全清单。
        links:
          - text: 报错速查
            link: /guide/errors
          - text: 常见问题
            link: /guide/faq
          - text: 配置参考
            link: /boot/configuration
          - text: 安全清单
            link: /boot/security-checklist
  cta:
    title: 现在就在本机跑起来看看
    text: 三条 Docker 命令即可体验全套 2.0.0 平台，也可以先在浏览器点开 ms-ui 实时演示。
    actions:
      - text: 创建工程
        link: https://start.mugsun.com/
        theme: brand
      - text: 在线演示管理后台
        link: https://demo.mugsun.com
        theme: alt
      - text: 在线体验 ms-ui
        link: /demo#ms-ui
        theme: alt
  footer:
    tagline: 开源企业级全栈中后台平台 · 2.0.0 MIT
    columns:
      - title: 仓库
        links:
          - text: mugsun-boot
            note: 后端 2.0.0
            link: /boot/
          - text: mugsun-cloud
            note: 微服务
            link: /cloud/
          - text: mugsun-pc
            note: 管理后台 2.0.0
            link: /pc/
          - text: "@mugsun/track-web"
            note: 埋点 SDK 1.0.0
            link: /track/
          - text: ms-ui
            note: 移动端 v1.1.6
            link: /uniappx/
          - text: mugsun-app
            note: 应用基座 2.0.0
            link: /app/
          - text: mugsun-core
            note: 公共库 2.0.0
            link: /core/
      - title: 文档与实证
        links:
          - text: 快速开始
            link: /guide/getting-started
          - text: 性能压测基准
            link: /guide/benchmark
          - text: 安全与工程质量
            link: /guide/security
          - text: 信创与多数据库
            link: /guide/xinchuang
          - text: 报错速查
            link: /guide/errors
          - text: 常见问题
            link: /guide/faq
      - title: 更多
        links:
          - text: 在线演示（只读管理后台）
            link: https://demo.mugsun.com
          - text: 在线演示与 ms-ui
            link: /demo
          - text: 升级指南
            link: /guide/upgrade/
          - text: 更新日志
            link: /guide/changelog
          - text: GitHub
            link: https://github.com/mugsun
          - text: Gitee 镜像
            link: https://gitee.com/mugsun
          - text: English
            link: /en/
---

<HomeLanding />
