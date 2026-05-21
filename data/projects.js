/* =============================================================
   PROJECTS DATA
   Edita este archivo para agregar tus propios proyectos.

   GALLERY ITEMS — cada item puede tener:
     type: "screenshot" | "model3d" | "miro"
     - screenshot: { image, caption, project }
     - model3d:    { model, poster, caption, project }
     - miro:       { miroId OR miroUrl, caption, project }
   ============================================================= */

window.PORTFOLIO_DATA = {
  projects: [
    /* ─────────────────────────────────────────────
       PROYECTO 1 — The Secret Dungeon (Unreal)
    ───────────────────────────────────────────── */
    {
      id: "the-secret-dungeon",
      title: "The Secret Dungeon",
      year: "2024",
      engine: "Unreal",
      tags: ["Unreal", "Puzzle", "Horror", "First Person"],
      filters: ["unreal"],
      ribbon: "RELEASED",
      image: "assets/images/projects/thumbnails/the-secret-dungeon.png",
      banner: "assets/images/projects/banners/the-secret-dungeon.png",
      desc: "You wake up alone in a dungeon — your team is gone. Solve puzzles, stay hidden, and find a way out before the monster does.",
      link: "https://daniel1603g.itch.io/the-secret-dungeon",

      /* ── CASE STUDY ── */
      role: "Game Designer & Programmer — team of 3, 5 months",
      challenge: "Build a tense first-person puzzle-horror game in 5 months with a 3-person team. Core tension: the player must think clearly under pressure while an AI monster actively hunts them.",
      process: [
        { label: "Concept & GDD", body: "Defined the single loop: solve or hide. Every puzzle and room was designed around the monster's patrol range. Scope locked in week one to avoid feature creep." },
        { label: "Monster AI", body: "Built with Behavior Trees and Blueprints. Perception system uses sight and sound — player footsteps trigger alerts, hiding breaks line of sight. Iterated patrol routes across 3 playtests." },
        { label: "Puzzle Design", body: "Each puzzle has two states: safe (monster far) and dangerous (monster nearby). Designed so any puzzle can be interrupted and resumed — no soft locks." },
        { label: "Polish & Ship", body: "Final month: audio tension system (music reacts to monster proximity), low-poly art pass with the asset pack, performance profiling for stable framerate." }
      ],
      outcome: "Completed and released. 5-month production with a 3-person team. Full game loop: intro, 3 puzzle rooms, escape sequence.",
      tech: ["Unreal Engine 5", "Blueprints", "Behavior Trees", "AI Perception", "Blender", "Low-poly Asset Pack"],
      media: [],
      miroId: null,
      video: "assets/videos/Intro-SecretDungeon.mp4",
      playLink: "https://daniel1603g.itch.io/the-secret-dungeon",
      sourceLink: null
    },
    /* ─────────────────────────────────────────────
       PROYECTO 2 — Galactic Defenders (Unity)
    ───────────────────────────────────────────── */
    {
      id: "galactic-defenders",
      title: "Galactic Defenders",
      year: "2023",
      engine: "Unity",
      tags: ["unity", "c#", "arcade", "shooter", "2d"],
      filters: ["unity"],
      ribbon: "RELEASED",
      image: "assets/images/projects/thumbnails/galactic-defenders.png",
      banner: "assets/images/projects/banners/galactic-defenders.png",
      desc: "Defend Earth from waves of alien invaders. Fast-paced 2D arcade shooter with escalating difficulty, power-ups and a score system that keeps you coming back.",
      link: "https://daniel1603g.itch.io/galactic-defender",

      
      role: "Sole Developer — Programming, Game Design, Level Design",
      challenge: "Build a complete 2D arcade shooter as a first Unity project. Learn the full development pipeline: design → code → playtesting → ship.",
      process: [
        { label: "Loop Design", body: "Defined the core loop on one page: enemy waves, power-ups, limited lives. Inspired by Space Invaders but with free player movement." },
        { label: "Programming", body: "Player movement, progressive wave spawner, collision system, score and lives. State and Observer design patterns for game state management." },
        { label: "Level Design", body: "Waves designed as scalable levels — speed, density and fire patterns increase progressively. Iterative balancing with playtesters." },
        { label: "Ship", body: "Complete build, published and playable. First finished project — most important for learning the full pipeline end to end." }
      ],
      outcome: "First complete published game. Foundation for all subsequent learning in gameplay programming and systems design.",
      tech: ["Unity", "C#", "Physics 2D", "URP", "Design Patterns (State, Observer)"],
      media: [],
      miroId: null,
      video: null,
      playLink: "https://daniel1603g.itch.io/galactic-defender",
      sourceLink: null
    },

    /* ─────────────────────────────────────────────
       PROYECTO 3 — Project Forge (Unity, WIP)
    ──────────────────────────────────────────── */
    {
      id: "project-forge",
      title: "Project Forge",
      year: "2025",
      engine: "Unity",
      tags: ["unity", "rpg", "isometric", "3d", "crafting"],
      filters: ["unity"],
      ribbon: "WIP",
      image: "assets/images/projects/project-forge.jpg",
      desc: "Isometric adventure RPG with a smithing minigame, quest system, durability-based inventory and zone combat. Team project — currently in active development.",
      link: "https://github.com/TateCofran/Project-Forge",

      /* ── CASE STUDY ── */
      role: "3D Art · 2D Art / UI · Sound Design — Team project",
      challenge: "Build a cohesive low-poly isometric RPG with functional UI that communicates complex systems (inventory, quests, durability, smithing), and sound design that reinforces every mechanic.",
      process: [
        { label: "3D Art", body: "Modeled and textured props and environments in low-poly style. Ruins, terrain and world objects integrated into Unity's pipeline alongside Synty assets as a base." },
        { label: "2D Art / UI", body: "Designed the full UI system: quest HUD, inventory panel, durability bar, enemy range indicators, smithing minigame UI. Visual consistency across all game states." },
        { label: "Sound Design", body: "Created and integrated all sound effects: inventory interactions, smithing minigame (hammer, metal cooling, confirm/error), UI, player, environment." },
        { label: "Team Pipeline", body: "Collaborative work on a shared GitHub repo. Coordinated assets with programmers for clean integration of models, sprites and audio into existing systems." }
      ],
      outcome: "In active development. Isometric RPG with multiple interconnected systems: smithing, quests, zone combat, durability-based inventory and item database.",
      tech: ["Unity (URP)", "Blender", "Aseprite", "FMOD / Custom Audio", "Synty Assets", "Git / GitHub"],
      media: [],
      miroId: null,
      video: null,
      playLink: null,
      sourceLink: "https://github.com/TateCofran/Project-Forge",
      figmaLink: "https://www.figma.com/design/vXl5TW5OHbfcKfl0itR0NZ/Arte-3D-Project-Forge?node-id=0-1&m=draw"
    }
  ],

  /* ─────────────────────────────────────────────────────────────
     GALLERY
     Add screenshots, 3D models (.glb) and Miro boards here.
     Pon tus archivos en:
       assets/images/gallery/   ← screenshots
       assets/models/           ← archivos .glb / .gltf
  ───────────────────────────────────────────────────────────── */
  gallery: [
    /* ── 3D MODELS ── */
    {
      type: "model3d",
      model: "assets/Models/CascoMandalorian.glb",
      poster: "",
      caption: "Casco Mandaloriano — modelo 3D rigged",
      project: "The Secret Dungeon"
    },

    /* ── ANIMATION VIDEOS ── */
    {
      type: "video",
      video: "assets/images/gallery/BoxingAnim.mov",
      caption: "Boxing animation — character rig",
      project: "The Secret Dungeon"
    },
    {
      type: "video",
      video: "assets/images/gallery/IdleAnim.mov",
      caption: "Idle animation — character rig",
      project: "The Secret Dungeon"
    },

  ],

  builds: [
    {
      name: "The Secret Dungeon",
      platform: "WIN64 · itch.io",
      engine: "Unreal",
      icon: "SD",
      file: "https://daniel1603g.itch.io/the-secret-dungeon",
      source: null
    },
    {
      name: "Galactic Defenders",
      platform: "WIN64 · itch.io",
      engine: "Unity",
      icon: "GD",
      file: "https://daniel1603g.itch.io/galactic-defender",
      source: null
    }
  ],

  videos: [
    {
      title: "The Secret Dungeon — Intro",
      note: "2024",
      video: "assets/videos/Intro-SecretDungeon.mp4"
    }
  ]
};
