/* =============================================================
   PORTFOLIO DATA — single source for projects + art gallery.

   PROJECT fields
     id, title, status, cover (image path or null → placeholder)
     meta:     [ [label, value], ... ]  rows of the details table
     systems:  chips shown under the table
     desc:     paragraphs
     breakdown (optional): [{ label, body }] — expandable list
     links:    { play, playLabel, source, design }
   ============================================================= */

window.PORTFOLIO_DATA = {
  projects: [
    /* ─────────────────────────────────────────────
       DEEP FORGE — Unity, in development (team repo)
    ───────────────────────────────────────────── */
    {
      id: "deep-forge",
      title: "Deep Forge",
      status: "In development",
      live: true,
      cover: "assets/images/projects/thumbnails/deep-forge.png",
      meta: [
        ["Role",    "3D Art · 2D Art / UI · Sound Design"],
        ["Engine",  "Unity (URP), C#, Git / GitHub"],
        ["Team",    "8 people"],
        ["Context", "UADE seminar"]
      ],
      systems: ["Low-poly 3D", "UI system", "Smithing minigame UI", "Sound design", "Large-team workflow"],
      desc: [
        "Isometric adventure RPG with a smithing minigame, a quest system, durability-based inventory and zone combat. I own the visual and audio side of the project.",
        "Modeled and textured low-poly props and environments in Blender, designed the full UI (quest HUD, inventory, durability bar, enemy range markers, smithing minigame) and created and integrated every sound effect — from hammer strikes and metal cooling to UI feedback."
      ],
      links: {
        play: "https://zeus-agus.itch.io/deep-forge",
        playLabel: "View on itch.io",
        source: "https://github.com/TateCofran/Project-Forge",
        sourcePrivate: true,   // repo is private: shown as a card, not linked
        design: "https://www.figma.com/design/vXl5TW5OHbfcKfl0itR0NZ/Arte-3D-Project-Forge?node-id=0-1&m=draw"
      }
    },

    /* ─────────────────────────────────────────────
       URBAN LOCKDOWN — Unity FPS, enemy AI showcase
    ───────────────────────────────────────────── */
    {
      id: "urban-lockdown",
      title: "Urban Lockdown",
      status: "Prototype · AI showcase",
      cover: null,
      meta: [
        ["Role",   "Enemy AI · Level Design · Player & Weapons"],
        ["Engine", "Unity 2022.3 LTS, C#"],
        ["Team",   "2 people"],
        ["Period", "Sep – Dec 2025"]
      ],
      systems: ["Finite State Machines", "Decision Trees", "A* Pathfinding", "3D Flocking", "Line of Sight", "Steering & Avoidance", "Object Pooling"],
      desc: [
        "First-person shooter prototype built to showcase enemy AI. Four enemy archetypes, each with its own brain, share one level — and each one forces the player to play differently.",
        "Besides the AI, I built the player controller (state-based walk, sprint and jump), a modular weapon system with five weapon types, and the level layout the enemies patrol."
      ],
      breakdown: [
        { label: "Ranged guards",  body: "Finite state machine (idle, patrol, chase, attack, alert, flee) driven by a decision tree. When shot, they turn toward the threat; at low health they break off and flee." },
        { label: "Melee guards",   body: "Navigate the level with a grid-based A* pathfinder, re-planning the route only when the player drifts far enough from the last target." },
        { label: "Runners",        body: "Detect the player and run away, using a short perception memory so they don't stop the moment you leave their view." },
        { label: "Drone swarms",   body: "3D boids with separation, cohesion and alignment. They patrol in formation, chase as a group and switch to kamikaze dives with an alarm and area-damage explosion. Pooled for performance." },
        { label: "Perception",     body: "Line-of-sight checks with per-agent randomized view range and field of view, so no two guards see exactly the same." }
      ],
      links: {
        play: "https://zeus-agus.itch.io/urban-lockdo",
        playLabel: "Play on itch.io"
      }
    },

    /* ─────────────────────────────────────────────
       THE SECRET DUNGEON — Unreal Engine 5
    ───────────────────────────────────────────── */
    {
      id: "the-secret-dungeon",
      title: "The Secret Dungeon",
      status: "Published on itch.io",
      cover: "assets/images/projects/thumbnails/the-secret-dungeon.png",
      meta: [
        ["Role",   "Game Design · Programming"],
        ["Engine", "Unreal Engine 5, Blueprints"],
        ["Team",   "4 people"],
        ["Time",   "5 months"]
      ],
      systems: ["Behavior Trees", "AI Perception (sight & sound)", "Puzzle design", "Stealth & hiding"],
      desc: [
        "First-person puzzle-horror. You wake up alone in a dungeon after losing your team — solve puzzles and find a way out before the monster finds you.",
        "Designed the core loop of solve-or-hide and built the monster with Behavior Trees and a perception system that reacts to both sight and sound. Every puzzle can be interrupted and resumed, so the monster's patrol is always the real pressure."
      ],
      links: {
        play: "https://daniel1603g.itch.io/the-secret-dungeon",
        playLabel: "Play on itch.io",
        source: "https://github.com/V2Zeus-Agus/The-Secret-Dungeon"
      }
    },

    /* ─────────────────────────────────────────────
       GALACTIC DEFENDERS — Unity 2D
    ───────────────────────────────────────────── */
    {
      id: "galactic-defenders",
      title: "Galactic Defenders",
      status: "Published on itch.io",
      cover: "assets/images/projects/thumbnails/galactic-defenders.png",
      meta: [
        ["Role",   "Programming · Game Design · Level Design"],
        ["Engine", "Unity 2D, C#"],
        ["Team",   "4 people"],
        ["Year",   "2023"]
      ],
      systems: ["Charged dash with i-frames", "4 enemy types", "3 boss fights", "Score-triggered events", "Object pooling"],
      desc: [
        "2D arcade shooter inspired by Space Invaders, with free movement. Waves of kamikazes, wall formations, snipers and fly-throughs close in while meteor showers and electrical storms kick in as your score climbs.",
        "Three boss fights with distinct attack patterns, a charged dash that grants invulnerability and destroys enemies on contact, and difficulty balanced through playtesting."
      ],
      links: {
        play: "https://daniel1603g.itch.io/galactic-defender",
        playLabel: "Play on itch.io",
        source: "https://github.com/V2Zeus-Agus/Galactic-Defenders"
      }
    }
  ],

  /* ─────────────────────────────────────────────────────────────
     SOFTWARE — non-game personal projects (same card format)
  ───────────────────────────────────────────────────────────── */
  software: [
    {
      id: "comanda",
      title: "Comanda",
      status: "MVP complete",
      live: true,
      cover: null,
      coverLabel: "Restaurant management · PWA",
      meta: [
        ["Role",     "Solo developer — architecture, backend & frontend"],
        ["Stack",    ".NET 10, React 19 + TypeScript, PostgreSQL"],
        ["Workflow", "AI-assisted development with Claude Code"],
        ["Period",   "Sep 2026 – present"]
      ],
      systems: ["Modular monolith", "Event-driven (outbox)", "Offline-first PWA", "Real-time (SignalR)", "Multi-tenant (RLS)", "E-invoicing (ARCA)", "Thermal printing (ESC/POS)", "CI + E2E tests"],
      desc: [
        "Management system for restaurants and bars that keeps working when the internet goes down. It brings tables, orders, a kitchen display, cash register, payments, Argentine e-invoicing and recipe-based stock into one installable web app.",
        "Each role sees only what it needs, in real time: waiters take orders from their phone (even offline, syncing later without duplicates), the kitchen gets tickets by station, the cashier splits bills and invoices, and the owner gets reports and an audit log of every sensitive action."
      ],
      breakdownTitle: "Engineering highlights",
      breakdown: [
        { label: "Architecture",   body: "Modular monolith with vertical modules that only talk through integration events (Wolverine with transactional outbox). Architecture tests enforce the module boundaries." },
        { label: "Offline mode",   body: "Each device queues idempotent commands while disconnected and replays them on reconnect, so no order is lost or duplicated." },
        { label: "Multi-tenant",   body: "PostgreSQL row-level security isolates every business's data at the database level, with optimistic concurrency so two waiters can't overwrite the same table." },
        { label: "Quality",        body: "Unit, integration (Testcontainers), end-to-end and accessibility tests (Playwright) in CI. Load-tested at 3× peak hour with k6: p95 of 178 ms and zero errors. Security reviewed against OWASP ASVS level 2." }
      ],
      links: {
        source: "https://github.com/Daniel1603G/Proyecto-personal",
        sourcePrivate: true
      }
    },
    {
      id: "negro-hueso",
      title: "Negro Hueso",
      status: "Live demo",
      cover: "assets/images/projects/thumbnails/negro-hueso.png",
      meta: [
        ["Role",   "Design & front-end development"],
        ["Stack",  "HTML, CSS, vanilla JavaScript"],
        ["Type",   "Website template for tattoo studios"],
        ["Note",   "Fictional studio — all images generated by code"]
      ],
      systems: ["Data-driven template", "Filterable gallery", "WhatsApp booking", "FAQ accordion", "Scroll reveal", "Responsive"],
      desc: [
        "A ready-to-sell website template for tattoo studios, shown here with a fictional studio. The whole page is built from a single data file, so adapting it to a real business means swapping the name, artists, hours and photos — no code changes.",
        "Includes a portfolio filterable by tattoo style, artist profiles, a four-step booking flow that opens WhatsApp with the message pre-written, aftercare tips with an FAQ, and opening hours with a map link. The artwork is procedurally generated, so the demo uses nobody's photos or tattoos."
      ],
      links: {
        play: "https://daniel1603g.github.io/negro-hueso-demo/",
        playLabel: "Open live demo",
        source: "https://github.com/Daniel1603G/negro-hueso-demo"
      }
    }
  ],

  /* ─────────────────────────────────────────────────────────────
     ART — collapsible sections of 3D models (.glb) and clips.
     open: whether the section starts expanded.
  ───────────────────────────────────────────────────────────── */
  art: [
    {
      id: "art-enemies", title: "Enemies", sub: "Deep Forge · modeled, rigged & animated in Blender", open: true,
      items: [
        {
          type: "model3d", wide: true,
          src: "assets/Models/deep-forge/enemy-dash.glb",
          caption: "Dash enemy",
          animations: [
            ["Idle", "Idle"], ["Move", "MoveNew"], ["Spin", "Spining"], ["Attack", "Attack"],
            ["Post attack", "PostAttackNew"], ["Charge", "Idle3 O Futuro Attack"],
            ["Idle 2", "Idle2"], ["Idle 3", "Idle3"], ["Death", "Death"], ["Death 2", "Death2"], ["Death 3", "Death3"]
          ]
        }
      ]
    },
    {
      id: "art-buildings", title: "Buildings", sub: "Deep Forge · Tier 1 and Tier 2 upgrades", open: false,
      items: [
        { type: "model3d", src: "assets/Models/deep-forge/house-t1.glb",   caption: "House · Tier 1" },
        { type: "model3d", src: "assets/Models/deep-forge/house-t2.glb",   caption: "House · Tier 2" },
        { type: "model3d", src: "assets/Models/deep-forge/forge-t1.glb",   caption: "Forge · Tier 1" },
        { type: "model3d", src: "assets/Models/deep-forge/forge-t2.glb",   caption: "Forge · Tier 2" },
        { type: "model3d", src: "assets/Models/deep-forge/smithy-t1.glb",  caption: "Smithy · Tier 1" },
        { type: "model3d", src: "assets/Models/deep-forge/smithy-t2.glb",  caption: "Smithy · Tier 2" },
        { type: "model3d", src: "assets/Models/deep-forge/alchemy-t1.glb", caption: "Alchemy lab · Tier 1" },
        { type: "model3d", src: "assets/Models/deep-forge/alchemy-t2.glb", caption: "Alchemy lab · Tier 2" },
        { type: "model3d", src: "assets/Models/deep-forge/market.glb",     caption: "Market stall" },
        { type: "model3d", src: "assets/Models/deep-forge/workshop.glb",   caption: "Workshop" }
      ]
    },
    {
      id: "art-other", title: "Other work", sub: "Props, rigs and animation", open: false,
      items: [
        { type: "model3d", src: "assets/Models/CascoMandalorian.glb", caption: "Mandalorian helmet — 3D model" },
        { type: "video", src: "assets/images/gallery/BoxingAnim.mov", caption: "Boxing animation — character rig" },
        { type: "video", src: "assets/images/gallery/IdleAnim.mov",   caption: "Idle animation — character rig" },
        { type: "video", src: "assets/videos/Intro-SecretDungeon.mp4", caption: "The Secret Dungeon — intro" }
      ]
    }
  ]
};
