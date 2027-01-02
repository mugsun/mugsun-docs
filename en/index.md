---
layout: home
markdownStyles: false
pageClass: ms-landing
title: mugsun 2.0.0 · Open-source full-stack enterprise admin platform
description: mugsun 2.0.0 is an MIT-licensed full-stack admin platform with optional analytics, GIS, and AI modules, verified by 10M-row multi-DB benchmarks and GM/T security.
landing:
  ui:
    copy: Copy
    copied: Copied
    copyFailed: Not copied
    expandRepos: Show all projects
    collapseRepos: Show fewer projects
    showDemos: Show feature previews
    hideDemos: Hide feature previews
    loadError: Preview unavailable. Choose another slide.
    pause: Pause slideshow
    resume: Resume slideshow
    replay: Replay
    demo: Demo data
    facts: Verified numbers
  hero:
    badge:
      text: v2.0.0 Released · MIT License
      link: /en/guide/upgrade/
    # {track}, {gis} and {ai} are the three words in the title you can click; their text is in words
    title:
      - Open-source
      - enterprise platform with
      - "{track}, {gis} and {ai}"
    words:
      track: analytics
      gis: GIS
      ai: AI
    lead: Backend and admin console ship together, proven by 10M-row five-database benchmarks, GM/T security, and 103-route real-UI E2E. Zero-raster white-labeling works out of the box; optional modules stay trimmable.
    actions:
      - text: Create project
        link: https://start.mugsun.com/?lang=en
        theme: brand
      - text: Live admin demo
        link: https://demo.mugsun.com
        theme: alt
      - text: Try ms-ui live
        link: /en/demo#ms-ui
        theme: alt
    note: Use Git + Docker Compose to pull the GHCR images and start the full admin console locally.
    # The globe on the right of the first screen and the panel under it. The numbers come from a local demo environment.
    globe:
      hint: Drag to turn the globe
      tabs: Optional modules
      track:
        tab: Analytics
        kpis:
          - id: pv
            value: "2,123"
            label: Page views
          - id: uv
            value: "660"
            label: Visitors
          - id: ss
            value: "1,178"
            label: Sessions
          - id: ev
            value: "5,753"
            label: Events
        stream: Live events
        hint: Click the globe to send an event
      gis:
        tab: GIS and maps
        layers: Layers
        items:
          - name: Basemap
            note: land and sea
          - name: Graticule
            note: every 15°
          - name: Business layer
            note: your polygon
        draw: Draw
        drawText: Points, lines, polygons
        again: Draw again
        areaLabel: Area
        # {million} is the area in millions of square kilometres, {wan} the same in units of ten thousand
        area: about {million} million km²
        view: View
        viewText: Switches between 2D and 3D
        store: Storage
        storeText: PostGIS · WGS84
        vertex: Vertex {n}
        shape: Polygon · 6 vertices
      ai:
        tab: AI center
        app: AI app · Contract summary
        steps:
          - kind: START
            name: Start
          - kind: Knowledge base
            name: Find clauses
          - kind: LLM
            name: Summarize
          - kind: END
            name: End
        idle: Idle
        running: Running
        step: "Running: {name}"
        done: Done
        ask: Tracking · Ask data
        askHint: Try a question
        askIntro: The model picks the kind of data. The numbers come from the APIs.
        thinking: Working out which kind of data you want…
        # Text in braces is shown in bold
        questions:
          - intent: overview
            q: Last 7 days
            a: Page views {2,123} · visitors {660} · sessions {1,178} · bounce rate {44.3%}
          - intent: online
            q: Online now
            a: "{21} active sessions in the last 5 minutes"
          - intent: pages
            q: Top pages
            a: "{/} 1,178 views · {/item} 678 · {/cart} 251"
  skills:
    title: Mugsun Skills · Give AI context for your Mugsun project
    stats: 20 skills · 10 local tools · 8 recipes
    note: Highly recommended for AI coding, entirely optional for manual development
    link: /en/guide/ai-workflow
    command: npx skills add mugsun/mugsun-skills
  facts:
    - value: 19.99 ms
      label: Median P50 latency across all 103 routes on 10.07M-row PostgreSQL 16 with 100% pass rate
    - value: 5 databases
      label: PostgreSQL, MySQL, openGauss, DM8, and KingbaseES verified at 10M rows, plus Oracle & SQL Server DDL
    - value: 151 public components
      label: ms-ui v1.1.6 · 140 main components + 8 companion subcomponents + 3 compatibility components
    - value: 100%
      label: PITest mutation coverage across 13 core security classes, 0 Critical CVEs, and 103/103 real-UI E2E
  showcase:
    title: Inspect real screens, or tap live H5
    lead: Real 1440×900 @2x screenshots from a local run with light/dark switching; open Mobile components to interact with live ms-ui H5 right here.
    more: Read the docs
    list: Preview
    theme:
      label: Preview theme
      dark: Dark
      light: Light
    items:
      - title: White-label Login Stage
        text: Zero-raster frosted-glass micro-vector artwork. Edit authStage.ts and systemInfo to rebrand in one minute, auto-adapting to theme and brand color.
        src: /screenshots/pc-login.png
        dark: /screenshots/pc-login-dark.png
        alt: mugsun 2.0.0 zero-raster split-screen white-label login stage
        label: Auth / White-label Login Stage
        link: /en/guide/brand
      - title: 2:1 Modern Workbench
        text: 7-day activity trend, department user distribution, personal recent actions, unified tenant/identity header, and dockable AI assistant drawer.
        src: /screenshots/pc-workbench.png
        dark: /screenshots/pc-workbench-dark.png
        alt: mugsun 2.0.0 admin console 2:1 full-width workbench
        label: Workbench
        link: /en/pc/workbench
      - title: Analytics overview
        text: The console dogfoods the browser SDK into an isolated database — traffic trends, sources, and top pages stay strictly self-hosted.
        src: /readme/track-overview-en.png
        dark: /screenshots/track/track-overview-dark-en.png
        alt: The analytics overview page
        label: Analytics / Overview
        link: /en/track/
      - title: Mobile components (Live H5)
        text: Try ms-ui v1.1.6. The H5 home screen lists 140 of the 151 public components, counting main components only.
        src: /readme/uniappx-demo.png
        alt: Live ms-ui mobile component demo
        label: ms-ui live H5 demo
        link: /en/uniappx/
        fit: contain
        liveDemo: true
      - title: Map workspace
        text: Draw points, lines, and polygons, save scenes, and switch between 2D OpenLayers and 3D Cesium backed by PostGIS.
        src: /screenshots/gis/gis-workspace.png
        dark: /screenshots/gis/gis-workspace-dark.png
        alt: The GIS map workspace
        label: GIS / Map
        link: /en/pc/gis
      - title: AI app orchestration
        text: Wire LLMs, RAG knowledge bases, and MCP tools on a visual canvas with quota alerts and token billing.
        src: /screenshots/pc/ai-app-orchestration.png
        dark: /screenshots/pc/ai-app-orchestration-dark.png
        alt: The app orchestration canvas with node properties on the right
        label: AI Center / App orchestration
        link: /en/pc/designer#ai-app-orchestration
      - title: Menus and permissions
        text: Routes, buttons, and API scopes are served from the backend and enforced alongside 6-rule @DataScope row isolation.
        src: /readme/system-menu.png
        dark: /screenshots/pc/system-menu-dark.png
        alt: The menu management page under System
        label: System / Menus
        link: /en/boot/permissions
      - title: Code generation
        text: Import tables or model with AI, then preview Java, Vue 3, and menu SQL files individually before downloading.
        src: /screenshots/codegen/gen-preview.png
        dark: /screenshots/codegen/gen-preview-dark.png
        alt: The code generation preview dialog
        label: Low-code / Code generation
        link: /en/boot/codegen/
  # The switches for the three optional modules. The page builds the command from the switches; only the words are here.
  modules:
    title:
      - Three optional modules.
      - Use only what you need
    lead: Pick modules at Maven build time via profiles, or disable bundled modules at startup with environment variables.
    fixed: Always in
    core:
      name: Core
      code: mugsun-boot-core
      text: Accounts, RBAC, 3-mode tenancy, workflows, and GM/T security
    # short is what the module is called in the comments of the command
    items:
      - key: track
        name: Analytics
        short: analytics
        code: mugsun-boot-track
        text: Ingestion, funnels, Web Vitals, error issues, and replay
      - key: gis
        name: GIS and maps
        short: GIS
        code: mugsun-boot-gis
        text: Layers, spatial queries, vector tiles, and 3D scenes
      - key: ai
        name: AI center
        short: AI
        code: mugsun-boot-ai
        text: Spring AI, RAG knowledge bases, app canvas, and MCP server
    jar: The JAR you get
    menu: The admin console menu
    menuHint: Disabled modules return 404 and leave the menu automatically
    menuItems:
      - text: Workbench
      - text: Tracking
        mod: track
      - text: GIS
        mod: gis
      - text: System Settings
        current: true
      - text: Tenant
      - text: Open Platform
      - text: AI Center
        mod: ai
    cmd: Build command
    cmdRun: Build command and startup variable
    notes:
      all: core plus the three optional modules
      none: core only
      one: core plus {key}
      two: all three are in the JAR, {key} is off at startup
    comments:
      all: "All three modules: full is the default profile"
      none: Core only
      one: Core plus {name}
      two: For two modules, build the full package
      off: Then switch {name} off at startup
  # Six built-in features. kind picks the small diagram on the card, demo holds the words in it.
  features:
    title:
      - Enterprise essentials,
      - ready out of the box
    lead: Access control, isolation, workflows, Xinchuang, and security defenses live in one verified 2.0.0 codebase.
    items:
      - kind: perm
        title: RBAC and 6-rule data scope
        text: Menus, buttons, API paths, and six @DataScope row rules are enforced strictly on the backend.
        link: /en/boot/permissions
        demo:
          roles: [Manager, Staff]
          scope: Data scope
          scopes: [Department and sub-departments, Own data only]
      - kind: tenant
        title: 3-mode multi-tenancy
        text: Supports shared tenant_id rows, dedicated schemas, and dedicated databases with fail-closed context checks.
        link: /en/boot/tenant/
        demo:
          auto: added for you
      - kind: flow
        title: Workflows and AI review
        text: Visual Warm-Flow designer with conditions, parallel branches, countersigning, and AI pre-review nodes.
        link: /en/boot/features/workflow
        demo:
          nodes: [Start, AI review, if, Approve, End]
          parallel: parallel
      - kind: gen
        title: AI modeling and codegen
        text: Import tables or describe models in natural language, then preview backend, Vue 3, and menu SQL files.
        link: /en/boot/codegen/
      - kind: gm
        title: GM/T crypto and multi-DB
        text: SM2 transit, SM4-GCM field encryption, and HMAC-SM3 blind indexes across five 10M-row verified databases.
        link: /en/guide/xinchuang
        demo:
          rows:
            - algo: SM2
              use: transit & sign
            - algo: SM3
              use: blind index
            - algo: SM4-GCM
              use: encrypted cols
          db: [PostgreSQL, MySQL, openGauss, DM8, KingbaseES]
      - kind: open
        title: Security, Open API and MCP
        text: Bounded Argon2id, TOTP MFA, SM3+SM2 audit chains, sanitized errors, plus OAuth2, API keys, and authenticated MCP.
        link: /en/guide/security
        demo:
          again: Sent again unchanged
          replay: replayed request
  # The tech stack is written only here, in tags
  products:
    title:
      - Adopt the whole stack,
      - or just one piece
    lead: mugsun 2.0.0 is built from independent MIT repositories, each documented and usable on its own.
    docs: Read the docs
    items:
      - name: mugsun-skills
        role: Autonomous delivery
        text: Describe a feature in one sentence and let AI build it, try it on PC and App and fix visual issues.
        tags: [mugsun-autopilot, 20 skills, 10 MCP tools]
        link: /en/guide/ai-workflow
        repo: https://github.com/mugsun/mugsun-skills
      - name: mugsun-boot
        role: Backend · 2.0.0
        text: Single executable JAR with RBAC, 3-mode tenancy, read/write split, tenant audit chains, AppCDS, and 3 optional modules.
        tags: [JDK 25, Spring Boot 4, MyBatis-Flex, Sa-Token]
        link: /en/boot/
        repo: https://github.com/mugsun/mugsun-boot
      - name: mugsun-cloud
        role: Microservices · Domain-Split
        text: 6 core + 4 optional services, 8 isolated DBs, Outbox, Cell routing, AppCDS, and minimal K8s profile.
        tags: [Spring Cloud, Nacos 3, Outbox, AppCDS]
        link: /en/cloud/
        repo: https://github.com/mugsun/mugsun-cloud
      - name: mugsun-pc
        role: Admin console · 2.0.0
        text: 103 verified pages covering system administration, visual designers, GIS, AI center, and analytics.
        tags: [Vue 3, Vite 7, Element Plus, Pinia]
        link: /en/pc/
        repo: https://github.com/mugsun/mugsun-pc
      - name: "@mugsun/track-web"
        role: Analytics SDK · 1.0.0
        text: Lightweight browser SDK (core <=8 KB gzip) with inputs masked by default, replay, and Web Vitals.
        tags: [TypeScript, npm, rrweb]
        link: /en/track/
        repo: https://github.com/mugsun/mugsun-track
      - name: ms-ui
        role: Mobile UI · v1.1.6
        text: 151 public components (140 main components + 8 companion subcomponents + 3 compatibility components), plus 9 scene templates.
        tags: [uni-app x, uvue, TypeScript]
        link: /en/uniappx/
        repo: https://github.com/mugsun/mugsun-uniappx-ui
      - name: mugsun-app
        role: Mobile Starter · 2.0.0
        text: Vapor starter built on ms-ui with 12 app pages including 2 tabs, an offline queue and a local MCP server.
        tags: [uni-app x, ms-ui, TypeScript]
        link: /en/app/
      - name: mugsun-core
        role: Shared library · 2.0.0
        text: Published on Maven Central with a BOM, utilities, and 17 Starters (incl. read/write split).
        tags: [BOM, Spring Boot 4 Starter]
        link: /en/core/
        repo: https://github.com/mugsun/mugsun-core
      - name: mugsun-start
        role: Project generator · 2.0.0
        text: Swiss spec sheet at start.mugsun.com with four project types, 7 dialects, local containers, and full-canvas inspector.
        tags: [Spring Boot 4, Vue 3, CLI, Docker]
        link: /en/start/
        repo: https://github.com/mugsun/mugsun-start
  start:
    title:
      - Three commands,
      - running locally in 60 seconds
    lead: Use Git + Docker Compose to pull prebuilt GHCR images. You can skip JDK and Node installation.
    steps:
      - title: Clone and launch
        text: Pulls GHCR 2.0.0 multi-arch images and initializes the baseline schema automatically; add --build to rebuild from source.
      - title: Print the admin password
        text: The random initial password lives in an isolated volume and is revealed by the third command.
      - title: Sign in and explore
        text: Open http://127.0.0.1:8088, sign in as admin, and set a new password on first login.
    action:
      text: Source dev & troubleshooting
      link: /en/guide/getting-started
    lines:
      - comment: "Clone the backend repo (CN mirror: gitee.com/mugsun/mugsun-boot.git)"
        cmd: git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
        step: 0
      - comment: Pull GHCR prebuilt images and launch (add --build to compile from source)
        cmd: docker compose -f docker-compose.full.yml up -d
        step: 0
      - comment: Print the generated admin password
        cmd: docker compose -f docker-compose.full.yml run --rm init show
        step: 1
    open: Open http://127.0.0.1:8088 and sign in as admin
  # Six role-based reading tracks
  paths:
    label: Reading tracks
    title:
      - Start from
      - what you need right now
    lead: Skip reading cover to cover. Pick a track and reach your goal in minutes.
    items:
      - title: First time with mugsun
        text: Understand the stack, launch locally, and try the live demo.
        links:
          - text: Introduction
            link: /en/guide/introduction
          - text: Getting started
            link: /en/guide/getting-started
          - text: Build with one prompt
            link: /en/guide/ai-workflow#prompt
          - text: Architecture
            link: /en/guide/architecture
          - text: Microservices
            link: /en/cloud/
          - text: Live demo
            link: /en/demo
      - title: Evaluate performance, security & Xinchuang
        text: Verified benchmarks, compliance controls, multi-DB proofs, and white-label docs.
        links:
          - text: Benchmarks
            link: /en/guide/benchmark
          - text: Security & quality
            link: /en/guide/security
          - text: Xinchuang & multi-DB
            link: /en/guide/xinchuang
          - text: Brand & white-label
            link: /en/guide/brand
      - title: Build backend APIs
        text: Go from one endpoint to full CRUD and code generation.
        links:
          - text: Your first API
            link: /en/boot/tutorial/first-api
          - text: Your first CRUD
            link: /en/boot/tutorial/first-crud
          - text: Code generation
            link: /en/boot/codegen/
      - title: Build console & mobile UI
        text: Start the console dev server, scaffold a 5-platform app, or browse live ms-ui components.
        links:
          - text: Development
            link: /en/pc/development
          - text: UI self-check
            link: /en/pc/ui-check
          - text: mugsun-app starter
            link: /en/app/
          - text: ms-ui library
            link: /en/uniappx/
      - title: Add self-hosted analytics
        text: Install the SDK, send your first event, and verify privacy.
        links:
          - text: Install & setup
            link: /en/track/install
          - text: Your first event
            link: /en/track/first-event
          - text: Privacy
            link: /en/track/privacy
      - title: Troubleshoot or go live
        text: Search errors in seconds or verify your production checklist.
        links:
          - text: Error reference
            link: /en/guide/errors
          - text: FAQ
            link: /en/guide/faq
          - text: Configuration
            link: /en/boot/configuration
          - text: Security checklist
            link: /en/boot/security-checklist
  cta:
    title: Launch mugsun 2.0.0 on your machine
    text: Three Docker commands start the full platform locally, or jump straight into the interactive ms-ui H5 demo.
    actions:
      - text: Create project
        link: https://start.mugsun.com/?lang=en
        theme: brand
      - text: Live admin demo
        link: https://demo.mugsun.com
        theme: alt
      - text: Try ms-ui live
        link: /en/demo#ms-ui
        theme: alt
  footer:
    tagline: Open-source full-stack enterprise admin platform · 2.0.0 MIT
    columns:
      - title: Repositories
        links:
          - text: mugsun-boot
            note: Backend 2.0.0
            link: /en/boot/
          - text: mugsun-cloud
            note: Microservices
            link: /en/cloud/
          - text: mugsun-pc
            note: Console 2.0.0
            link: /en/pc/
          - text: "@mugsun/track-web"
            note: SDK 1.0.0
            link: /en/track/
          - text: ms-ui
            note: Mobile v1.1.6
            link: /en/uniappx/
          - text: mugsun-app
            note: App Starter 2.0.0
            link: /en/app/
          - text: mugsun-core
            note: Shared 2.0.0
            link: /en/core/
      - title: Docs & Proof
        links:
          - text: Getting started
            link: /en/guide/getting-started
          - text: Benchmarks
            link: /en/guide/benchmark
          - text: Security & quality
            link: /en/guide/security
          - text: Xinchuang & multi-DB
            link: /en/guide/xinchuang
          - text: Error reference
            link: /en/guide/errors
          - text: FAQ
            link: /en/guide/faq
      - title: More
        links:
          - text: Live admin demo
            link: https://demo.mugsun.com
          - text: Demos & ms-ui
            link: /en/demo
          - text: Upgrade guide
            link: /en/guide/upgrade/
          - text: Changelog
            link: /en/guide/changelog
          - text: GitHub
            link: https://github.com/mugsun
          - text: Gitee Mirror
            link: https://gitee.com/mugsun
          - text: 简体中文
            link: /
---

<HomeLanding />
