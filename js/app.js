/* ================================================================
   Daniel Gutierrez — game dev portfolio · app.js
   - Custom cursor (dot + ring) with hover / click / text states
   - Render: projects (grid), builds (divs), videos
   - Filters, scrollspy, clock, form mailto
   - PreviewModal: click project card or build row → preview window
   - IntersectionObserver reveal animations with stagger
   - Nav scrolled state
   - Konami easter egg
   ================================================================ */

(function () {
  'use strict';

  /* ──────────────────────────────────────
     PRELOADER
  ────────────────────────────────────── */
  const Preloader = {
    steps: [
      { pct: 15,  msg: 'LOADING ASSETS…'       },
      { pct: 35,  msg: 'COMPILING SHADERS…'     },
      { pct: 55,  msg: 'SPAWNING ENTITIES…'     },
      { pct: 75,  msg: 'RUNNING GAME LOOP…'     },
      { pct: 92,  msg: 'ALMOST THERE…'          },
      { pct: 100, msg: 'READY'                  },
    ],

    init() {
      this.$el     = document.getElementById('preloader');
      this.$bar    = document.getElementById('pre-bar');
      this.$status = document.getElementById('pre-status');
      if (!this.$el) return;
      this._run(0);
    },

    _run(i) {
      if (i >= this.steps.length) { this._done(); return; }
      const s = this.steps[i];
      const delay = i === 0 ? 120 : 280 + Math.random() * 180;
      setTimeout(() => {
        this.$bar.style.width    = s.pct + '%';
        this.$status.textContent = s.msg;
        this._run(i + 1);
      }, delay);
    },

    _done() {
      setTimeout(() => {
        this.$el.classList.add('done');
        document.body.style.overflow = '';
      }, 320);
    }
  };

  /* ──────────────────────────────────────
     SCROLL PROGRESS
  ────────────────────────────────────── */
  const ScrollProgress = {
    init() {
      this.$bar = document.getElementById('scroll-progress');
      if (!this.$bar) return;
      window.addEventListener('scroll', () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
        this.$bar.style.width = pct + '%';
      }, { passive: true });
    }
  };

  /* ──────────────────────────────────────
     AVAILABLE BANNER
  ────────────────────────────────────── */
  const AvailBanner = {
    init() {
      this.$el = document.getElementById('avail-banner');
      if (!this.$el) return;
      // show after hero scrolls past
      const hero = document.getElementById('home');
      const io   = new IntersectionObserver(([e]) => {
        this.$el.classList.toggle('visible', !e.isIntersecting);
      }, { threshold: 0.1 });
      if (hero) io.observe(hero);
    }
  };

  /* ──────────────────────────────────────
     FAVICON ANIMATION (tab visible/hidden)
  ────────────────────────────────────── */
  const FaviconAnim = {
    frames: ['▶', '◀', '■'],
    _idx:   0,
    _orig:  null,
    _timer: null,

    init() {
      const link = document.querySelector('link[rel="icon"]');
      if (!link) return;
      this._orig = link.href;
      this._link = link;

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this._startAnim();
        } else {
          this._stopAnim();
        }
      });
    },

    _makeSvg(char) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
        <rect width="32" height="32" fill="#111314"/>
        <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle"
              font-size="18" fill="#e6edf3" font-family="monospace">${char}</text>
      </svg>`;
      return 'data:image/svg+xml,' + encodeURIComponent(svg);
    },

    _startAnim() {
      this._timer = setInterval(() => {
        this._link.href = this._makeSvg(this.frames[this._idx % this.frames.length]);
        this._idx++;
      }, 700);
    },

    _stopAnim() {
      clearInterval(this._timer);
      this._idx = 0;
      this._link.href = this._orig;
    }
  };

  /* ──────────────────────────────────────
     GITHUB — "Currently Building" widget
  ────────────────────────────────────── */
  const GitHubWidget = {
    repo:  'TateCofran/Project-Forge',

    async init() {
      this.$name     = document.getElementById('building-name');
      this.$desc     = document.getElementById('building-desc');
      this.$commits  = document.getElementById('building-commits');
      this.$link     = document.getElementById('building-link');
      this.$progress = document.getElementById('building-progress');
      if (!this.$desc) return;

      try {
        const [repoRes, commitsRes] = await Promise.all([
          fetch(`https://api.github.com/repos/${this.repo}`, { headers: { 'Accept': 'application/vnd.github+json' } }),
          fetch(`https://api.github.com/repos/${this.repo}/commits?per_page=1`, { headers: { 'Accept': 'application/vnd.github+json' } }),
        ]);

        if (!repoRes.ok) throw new Error('repo not found');
        const repo    = await repoRes.json();
        const commits = commitsRes.ok ? await commitsRes.json() : [];

        this.$desc.textContent    = repo.description || 'No description yet.';
        this.$link.href           = repo.html_url;
        if (commits[0]) {
          const msg = commits[0].commit.message.split('\n')[0];
          this.$commits.textContent = `Last: "${msg.slice(0, 48)}${msg.length > 48 ? '…' : ''}"`;
        }

        // Fake % progress from open issues vs total (or stars as proxy)
        const pct = Math.min(100, 20 + (repo.stargazers_count * 5) + (repo.open_issues_count > 0 ? 30 : 60));
        setTimeout(() => { this.$progress.style.width = pct + '%'; }, 600);

      } catch {
        this.$desc.textContent = 'In active development — check GitHub.';
        setTimeout(() => { this.$progress.style.width = '40%'; }, 600);
      }
    }
  };

  /* ──────────────────────────────────────
     HERO PARTICLE CANVAS
  ────────────────────────────────────── */
  const HeroCanvas = {
    init() {
      this.canvas = document.getElementById('hero-canvas');
      if (!this.canvas) return;
      this.ctx    = this.canvas.getContext('2d');
      this.pts    = [];
      this._resize();
      this._spawn();
      this._loop();
      window.addEventListener('resize', () => this._resize(), { passive: true });
    },

    _resize() {
      const hero = this.canvas.parentElement;
      this.W = this.canvas.width  = hero.offsetWidth;
      this.H = this.canvas.height = hero.offsetHeight;
      // respawn on resize
      if (this.pts.length) this._spawn();
    },

    _spawn() {
      const count = Math.floor((this.W * this.H) / 14000);
      this.pts = Array.from({ length: Math.max(40, count) }, () => this._mkPt());
    },

    _mkPt() {
      return {
        x:  Math.random() * this.W,
        y:  Math.random() * this.H,
        vx: (Math.random() - .5) * .4,
        vy: (Math.random() - .5) * .4,
        r:  Math.random() * 1.2 + .3,
      };
    },

    _loop() {
      const ctx = this.ctx;
      const W   = this.W, H = this.H;
      const pts = this.pts;
      const CONN = 120; // max connection distance px

      ctx.clearRect(0, 0, W, H);

      // update + draw dots
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(200,205,210,.5)';
        ctx.fill();
      }

      // draw connections
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const d  = Math.sqrt(dx * dx + dy * dy);
          if (d < CONN) {
            const alpha = (1 - d / CONN) * 0.25;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = `rgba(200,205,210,${alpha})`;
            ctx.lineWidth   = .5;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(() => this._loop());
    }
  };

  /* ──────────────────────────────────────
     CUSTOM CURSOR
  ────────────────────────────────────── */
  const Cursor = {
    dot:  null,
    ring: null,

    init() {
      this.dot  = document.querySelector('.cursor-dot');
      this.ring = document.querySelector('.cursor-ring');
      if (!this.dot || !this.ring) return;
      this._bind();
    },

    _bind() {
      // position tracking — dot is instant, ring uses CSS transition
      document.addEventListener('mousemove', e => {
        const x = e.clientX, y = e.clientY;
        this.dot.style.left  = x + 'px';
        this.dot.style.top   = y + 'px';
        this.ring.style.left = x + 'px';
        this.ring.style.top  = y + 'px';
      });

      // hover state
      const hoverTargets = 'a, button, .project-card, .build-row, .chip, .stat-cell, .num-card, .glass-panel, .video-card, .btn, [data-hover]';
      document.addEventListener('mouseover', e => {
        if (e.target.closest(hoverTargets)) document.body.classList.add('cursor-hover');
      });
      document.addEventListener('mouseout', e => {
        if (e.target.closest(hoverTargets)) document.body.classList.remove('cursor-hover');
      });

      // text cursor state
      const textTargets = 'input, textarea, [contenteditable]';
      document.addEventListener('mouseover', e => {
        if (e.target.matches(textTargets)) document.body.classList.add('cursor-text');
      });
      document.addEventListener('mouseout', e => {
        if (e.target.matches(textTargets)) document.body.classList.remove('cursor-text');
      });

      // click state
      document.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
      document.addEventListener('mouseup',   () => document.body.classList.remove('cursor-click'));

      // hide cursor when leaving window
      document.addEventListener('mouseleave', () => {
        this.dot.style.opacity  = '0';
        this.ring.style.opacity = '0';
      });
      document.addEventListener('mouseenter', () => {
        this.dot.style.opacity  = '1';
        this.ring.style.opacity = '1';
      });
    }
  };

  /* ──────────────────────────────────────
     PREVIEW MODAL
  ────────────────────────────────────── */
  const PreviewModal = {
    items: [], idx: 0, type: 'project',

    init() {
      this.$back    = document.getElementById('preview-backdrop');
      this.$close   = document.getElementById('pm-close');
      this.$prev    = document.getElementById('pm-prev');
      this.$next    = document.getElementById('pm-next');
      this.$media   = document.getElementById('pm-media');
      this.$body    = document.getElementById('pm-body');
      this.$title   = document.getElementById('pm-title');
      this.$engine  = document.getElementById('pm-engine');
      this.$year    = document.getElementById('pm-year');
      this.$type    = document.getElementById('pm-type');
      this.$name    = document.getElementById('pm-name');
      this.$desc    = document.getElementById('pm-desc');
      this.$tags    = document.getElementById('pm-tags');
      this.$actions = document.getElementById('pm-actions');
      this.$counter = document.getElementById('pm-counter');
      if (!this.$back) return;
      this._bind();
    },

    _bind() {
      this.$close.addEventListener('click', () => this.close());
      this.$back.addEventListener('click', e => { if (e.target === this.$back) this.close(); });
      this.$prev.addEventListener('click', () => this.go(this.idx - 1));
      this.$next.addEventListener('click', () => this.go(this.idx + 1));

      document.addEventListener('keydown', e => {
        if (!this.$back.classList.contains('open')) return;
        if (e.key === 'Escape')     this.close();
        if (e.key === 'ArrowLeft')  this.go(this.idx - 1);
        if (e.key === 'ArrowRight') this.go(this.idx + 1);
      });

      // Click build row (delegated) — project cards now open case study
      document.addEventListener('click', e => {
        const row = e.target.closest('.build-row');
        if (row && !e.target.closest('a, button')) {
          const data = ((window.PORTFOLIO_DATA || {}).builds || []);
          const idx  = +row.dataset.idx;
          this.openBuild(data, isNaN(idx) ? 0 : idx);
        }
      });
    },

    openProject(items, idx) { this.items = items; this.idx = idx; this.type = 'project'; this._render(); this._open(); },
    openBuild  (items, idx) { this.items = items; this.idx = idx; this.type = 'build';   this._render(); this._open(); },

    _open() {
      this.$back.classList.add('open');
      this.$back.removeAttribute('aria-hidden');
      document.body.style.overflow = 'hidden';
      this.$close.focus();
    },
    close() {
      this.$back.classList.remove('open');
      this.$back.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      this.$media.innerHTML = '';
    },

    go(n) {
      if (n < 0 || n >= this.items.length) return;
      this.idx = n;
      this.$media.classList.add('switching');
      this.$body.classList.add('switching');
      this.$media.innerHTML = '';
      setTimeout(() => {
        this.$media.classList.remove('switching');
        this.$body.classList.remove('switching');
        this._render();
      }, 80);
    },

    _render() {
      const it = this.items[this.idx]; if (!it) return;
      this.$title.textContent   = it.title || it.name || '—';
      this.$counter.textContent = `${this.idx + 1} / ${this.items.length}`;
      this.$prev.disabled = this.idx === 0;
      this.$next.disabled = this.idx === this.items.length - 1;
      this.type === 'project' ? this._project(it) : this._build(it);
    },

    _project(p) {
      if (p.image) {
        const wrap = document.createElement('div');
        wrap.style.cssText = 'position:relative;width:100%;height:100%;';
        const img = new Image();
        img.src = p.image; img.alt = p.title;
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
        img.onerror = () => { wrap.innerHTML = `<div class="pm-media-placeholder">${p.title}</div>`; };
        wrap.appendChild(img);
        if (p.ribbon) {
          const r = document.createElement('span');
          r.className = 'pm-ribbon-overlay'; r.textContent = p.ribbon;
          wrap.appendChild(r);
        }
        const eng = document.createElement('span');
        eng.className = 'pm-engine-overlay mono'; eng.textContent = p.engine;
        wrap.appendChild(eng);
        this.$media.appendChild(wrap);
      } else {
        this.$media.innerHTML = `<div class="pm-media-placeholder">${p.title}</div>`;
      }
      this.$engine.textContent = p.engine || '—';
      this.$year.textContent   = p.year   || '—';
      this.$type.textContent   = 'PROJECT';
      this.$name.textContent   = p.title;
      this.$desc.textContent   = p.desc   || '';
      this.$tags.innerHTML = (p.tags || []).map(t => `<span>#${t}</span>`).join('');
      this.$actions.innerHTML = p.link
        ? `<a class="btn btn-primary" href="${p.link}" target="_blank" rel="noopener">Ver proyecto →</a>`
        : '';
    },

    _build(b) {
      this.$media.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;gap:32px;
                    padding:48px 24px;background:var(--c-surface-2);flex-wrap:wrap;">
          <div class="build-icon" style="width:72px;height:72px;font-size:18px;">${b.icon}</div>
          <div>
            <div style="font-family:var(--f-mono);font-size:9px;letter-spacing:.16em;
                        text-transform:uppercase;color:var(--c-text-3);margin-bottom:10px;">Build Ready</div>
            <div style="font-size:20px;font-weight:700;letter-spacing:-.02em;color:var(--c-text);">${b.name}</div>
            <div style="font-family:var(--f-mono);font-size:10px;color:var(--c-text-3);margin-top:6px;">${b.platform}</div>
          </div>
        </div>`;
      this.$engine.textContent = b.engine   || '—';
      this.$year.textContent   = b.platform || '—';
      this.$type.textContent   = 'BUILD';
      this.$name.textContent   = b.name;
      this.$desc.textContent   = `Plataforma: ${b.platform} · Motor: ${b.engine}`;
      this.$tags.innerHTML     = '';
      let act = `<a class="btn btn-primary" href="${b.file}" target="_blank" rel="noopener">Play on itch.io ↗</a>`;
      if (b.source) act += `<a class="btn btn-secondary" href="${b.source}" target="_blank" rel="noopener">Source code ↗</a>`;
      this.$actions.innerHTML = act;
    }
  };

  /* ──────────────────────────────────────
     LIGHTBOX  (screenshot fullscreen)
  ────────────────────────────────────── */
  const Lightbox = {
    init() {
      // Create backdrop lazily on first call
      this.$back = null;
    },

    _build() {
      if (this.$back) return;
      this.$back = document.createElement('div');
      this.$back.className = 'lightbox-backdrop';
      this.$back.setAttribute('aria-hidden', 'true');
      this.$back.innerHTML = `
        <div class="lightbox-inner">
          <button class="lightbox-close" aria-label="Cerrar">ESC / click to close</button>
          <img id="lb-img" src="" alt="" />
          <p class="lightbox-caption" id="lb-caption"></p>
        </div>`;
      document.body.appendChild(this.$back);

      this.$back.addEventListener('click', e => {
        if (e.target === this.$back || e.target.classList.contains('lightbox-close')) this.close();
      });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && this.$back?.classList.contains('open')) this.close();
      });
    },

    open(src, caption) {
      this._build();
      this.$back.querySelector('#lb-img').src = src;
      this.$back.querySelector('#lb-caption').textContent = caption || '';
      this.$back.classList.add('open');
      this.$back.removeAttribute('aria-hidden');
      document.body.style.overflow = 'hidden';
    },

    close() {
      if (!this.$back) return;
      this.$back.classList.remove('open');
      this.$back.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  };

  /* ──────────────────────────────────────
     APP
  ────────────────────────────────────── */
  const App = {
    init() {
      // block scroll until preloader done
      document.body.style.overflow = 'hidden';

      this.cacheDom();
      Preloader.init();
      ScrollProgress.init();
      FaviconAnim.init();
      HeroCanvas.init();
      this.renderProjects();
      this.renderGallery();
      this.renderBuilds();
      this.renderVideos();
      this.bindEvents();
      this.scrollSpy();
      this.navScroll();
      this.tickClock();
      this.setDate();
      this.revealOnScroll();
      this.setupKonami();
      Cursor.init();
      PreviewModal.init();
      Lightbox.init();
      CaseStudy.init();
      AvailBanner.init();
      GitHubWidget.init();
      if (this.$year) this.$year.textContent = new Date().getFullYear();
    },

    cacheDom() {
      this.$grid        = document.getElementById('projects-grid');
      this.$gallery     = document.getElementById('gallery-grid');
      this.$galFilters  = document.getElementById('gallery-filter-row');
      this.$builds      = document.getElementById('builds-grid');
      this.$videos      = document.getElementById('videos-grid');
      this.$filters     = document.getElementById('filter-row');
      this.$clock       = document.getElementById('clock-now');
      this.$date        = document.getElementById('current-date');
      this.$formSt      = document.getElementById('form-status');
      this.$year        = document.getElementById('year');
      this.$konami      = document.getElementById('konami');
      this.$nav         = document.getElementById('nav');
    },

    bindEvents() {
      // Filter chips
      if (this.$filters) {
        this.$filters.addEventListener('click', e => {
          const chip = e.target.closest('.chip');
          if (!chip) return;
          this.$filters.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          this.filterProjects(chip.dataset.filter);
        });
      }

      // Smooth scroll
      document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
          const href = a.getAttribute('href');
          if (href.length < 2) return;
          const el = document.querySelector(href);
          if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        });
      });

      // Gallery filters
      if (this.$galFilters) {
        this.$galFilters.addEventListener('click', e => {
          const chip = e.target.closest('.chip');
          if (!chip || !chip.dataset.gfilter) return;
          this.$galFilters.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          this.filterGallery(chip.dataset.gfilter);
        });
      }

      // Email → clipboard
      document.querySelectorAll('.email-copy').forEach(el => {
        el.addEventListener('click', e => {
          e.preventDefault();
          const email = el.dataset.email || el.textContent.trim();
          navigator.clipboard?.writeText(email).then(() => {
            el.classList.add('copied');
            setTimeout(() => el.classList.remove('copied'), 2200);
          });
        });
      });

      // Konami close
      if (this.$konami) {
        this.$konami.addEventListener('click', () => this.deactivateKonami());
        document.addEventListener('keydown', e => {
          if (e.key === 'Escape' && this.$konami.classList.contains('active')) this.deactivateKonami();
        });
      }
    },

    /* ── HERO FLOATING PATHS (BackgroundPaths port) ── */
    /* ── HERO LETTER-BY-LETTER ANIMATION ── */
    initHeroLetters() {
      const title = document.querySelector('.hero-title');
      if (!title) return;

      // Walk text nodes and wrap each letter in .hero-letter span
      // Preserve existing child elements (em, strong, br)
      let letterIndex = 0;

      const wrapTextNode = (node, wordIndex) => {
        const text  = node.textContent;
        const frag  = document.createDocumentFragment();
        for (let li = 0; li < text.length; li++) {
          const ch = text[li];
          if (ch === ' ') {
            frag.appendChild(document.createTextNode(' '));
          } else {
            const span = document.createElement('span');
            span.className = 'hero-letter';
            span.textContent = ch;
            // delay: wordIndex * 100ms + letterIndex * 30ms
            span.style.setProperty('--ld', (wordIndex * 80 + letterIndex * 28) + 'ms');
            letterIndex++;
            frag.appendChild(span);
          }
        }
        return frag;
      };

      // Process children — track word groups by top-level elements
      let wordIdx = 0;
      const children = Array.from(title.childNodes);
      children.forEach(child => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = wrapTextNode(child, wordIdx);
          title.replaceChild(frag, child);
          if (child.textContent.trim()) wordIdx++;
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          // Recurse into em/strong — wrap letters inside
          const inner = Array.from(child.childNodes);
          inner.forEach(ic => {
            if (ic.nodeType === Node.TEXT_NODE) {
              const frag = wrapTextNode(ic, wordIdx);
              child.replaceChild(frag, ic);
            }
          });
          wordIdx++;
        }
      });

      // Remove the fade-up CSS animation on the title itself (letters handle their own entry)
      title.style.animation = 'none';
      title.style.opacity   = '1';
      title.style.transform = 'none';
    },

    /* ── NAV SCROLL STATE ── */
    navScroll() {
      if (!this.$nav) return;
      const update = () => {
        this.$nav.classList.toggle('scrolled', window.scrollY > 20);
      };
      window.addEventListener('scroll', update, { passive: true });
      update();
    },

    /* ── RENDER PROJECTS ── */
    renderProjects() {
      if (!this.$grid) return;
      const data = ((window.PORTFOLIO_DATA || {}).projects) || [];
      const el = document.getElementById('proj-count');
      if (el) el.textContent = data.length;

      this.$grid.innerHTML = data.map((p, i) => {
        // ribbon class mapping
        let ribbonClass = 'ribbon-released';
        if (p.filters && p.filters.includes('jam'))                       ribbonClass = 'ribbon-jam';
        else if (p.ribbon === 'WIP')                                      ribbonClass = 'ribbon-wip';
        else if (p.ribbon === 'DEMO')                                     ribbonClass = 'ribbon-demo';
        else if (p.ribbon === 'PROTO' || p.ribbon === 'PROTOTYPE')        ribbonClass = 'ribbon-proto';
        else if (p.ribbon === 'NEW' || p.ribbon === 'RELEASED')           ribbonClass = 'ribbon-released';

        return `
        <article class="project-card reveal" data-delay="${(i % 3) + 1}" data-filters="${p.filters.join(' ')}" data-id="${p.id}" title="Click para previsualizar">
          <div class="card-media">
            <div class="card-media-placeholder">${p.title}</div>
            <img src="${p.image}" alt="${p.title}" loading="lazy" onerror="this.remove()"/>
            ${p.ribbon ? `<span class="ribbon ${ribbonClass}">${p.ribbon}</span>` : ''}
            <span class="engine-badge">${p.engine}</span>
            <span class="card-view-hint">Case Study →</span>
          </div>
          <div class="card-body">
            <h3>${p.title}<span class="year">${p.year}</span></h3>
            <p>${p.desc}</p>
            <div class="card-tags">${p.tags.map(t => `<span>#${t}</span>`).join('')}</div>
          </div>
        </article>`;
      }).join('');

      // re-run reveal observer for injected cards
      this.revealOnScroll();
    },

    filterProjects(filter) {
      document.querySelectorAll('.project-card').forEach(card => {
        const filters = (card.dataset.filters || '').split(' ');
        card.classList.toggle('hidden', filter !== 'all' && !filters.includes(filter));
      });
    },

    /* ── RENDER GALLERY ── */
    renderGallery() {
      if (!this.$gallery) return;
      const data = ((window.PORTFOLIO_DATA || {}).gallery) || [];
      if (!data.length) {
        this.$gallery.innerHTML = '<p style="padding:40px;font-family:var(--f-mono);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--c-text-3);">No gallery items yet — add them to data/projects.js</p>';
        return;
      }

      this.$gallery.innerHTML = data.map((item, i) => {
        const delay = (i % 3) + 1;
        const proj  = item.project ? `<span class="gi-caption-project">${item.project}</span>` : '';

        if (item.type === 'screenshot') {
          return `
          <div class="gallery-item gi-screenshot reveal" data-delay="${delay}" data-gtype="screenshot"
               data-src="${item.image}" data-caption="${item.caption || ''}">
            <div class="gi-media">
              <img src="${item.image}" alt="${item.caption || ''}" loading="lazy" onerror="this.closest('.gi-media').innerHTML='<div class=gi-model-placeholder>${item.caption||'Screenshot'}</div>'"/>
            </div>
            <div class="gi-caption">
              <span class="gi-caption-text">${item.caption || ''}</span>
              ${proj}
            </div>
            <span class="gi-hint">↗ View full</span>
          </div>`;
        }

        if (item.type === 'model3d') {
          const posterAttr = item.poster ? `poster="${item.poster}"` : '';
          return `
          <div class="gallery-item gi-model3d reveal" data-delay="${delay}" data-gtype="model3d">
            <div class="gi-media">
              <model-viewer
                src="${item.model}"
                ${posterAttr}
                alt="${item.caption || '3D model'}"
                camera-controls
                auto-rotate
                shadow-intensity="0"
                environment-image="neutral"
                loading="lazy"
                style="width:100%;aspect-ratio:4/3;">
                <div class="gi-model-placeholder" slot="poster">Loading 3D…</div>
              </model-viewer>
              <span class="gi-3d-badge">3D</span>
            </div>
            <div class="gi-caption">
              <span class="gi-caption-text">${item.caption || ''}</span>
              ${proj}
            </div>
          </div>`;
        }

        if (item.type === 'video') {
          return `
          <div class="gallery-item gi-video reveal" data-delay="${delay}" data-gtype="video">
            <div class="gi-media">
              <video src="${item.video}" controls preload="metadata"
                onerror="this.closest('.gi-media').innerHTML='<div class=gi-model-placeholder>${item.caption||'Video'}</div>'"
                style="width:100%;aspect-ratio:16/9;background:#000;display:block;"></video>
            </div>
            <div class="gi-caption">
              <span class="gi-caption-text">${item.caption || ''}</span>
              ${proj}
            </div>
          </div>`;
        }

        if (item.type === 'miro') {
          // Build embed src — Miro public embed format
          const miroSrc = item.miroUrl
            ? item.miroUrl
            : `https://miro.com/app/live-embed/${item.miroId}/?moveToViewport=-1000,-1000,3000,2000&embedId=portfolio`;
          const isPlaceholder = !item.miroId || item.miroId.startsWith('REEMPLAZA');
          return `
          <div class="gallery-item gi-miro reveal" data-delay="${delay}" data-gtype="miro"
               ${!isPlaceholder ? `data-miro-href="https://miro.com/app/board/${item.miroId}/"` : ''}>
            <div class="gi-media">
              ${isPlaceholder
                ? `<div class="gi-miro-placeholder">
                     <span class="gi-miro-icon">⬜</span>
                     <span>Miro board — add your ID</span>
                   </div>`
                : `<iframe src="${miroSrc}" allowfullscreen loading="lazy" title="${item.caption || 'Miro board'}"></iframe>
                   <div class="gi-media-overlay"></div>`
              }
            </div>
            <div class="gi-caption">
              <span class="gi-caption-text">${item.caption || ''}</span>
              ${proj}
            </div>
            ${!isPlaceholder ? '<span class="gi-hint">↗ Open Miro</span>' : ''}
          </div>`;
        }

        return ''; // unknown type
      }).join('');

      // Click handlers
      this.$gallery.addEventListener('click', e => {
        // Screenshot → lightbox
        const ss = e.target.closest('.gi-screenshot');
        if (ss) {
          Lightbox.open(ss.dataset.src, ss.dataset.caption);
          return;
        }
        // Miro → open board in new tab
        const miro = e.target.closest('.gi-miro');
        if (miro && miro.dataset.miroHref) {
          window.open(miro.dataset.miroHref, '_blank', 'noopener');
        }
      });

      this.revealOnScroll();
    },

    filterGallery(type) {
      document.querySelectorAll('.gallery-item').forEach(item => {
        item.classList.toggle('g-hidden', type !== 'all' && item.dataset.gtype !== type);
      });
    },

    /* ── RENDER BUILDS (flex divs) ── */
    renderBuilds() {
      if (!this.$builds) return;
      const data = ((window.PORTFOLIO_DATA || {}).builds) || [];
      this.$builds.innerHTML = data.map((b, i) => `
        <div class="build-row reveal" data-delay="${(i % 3) + 1}" data-idx="${i}" title="Click para previsualizar">
          <div class="build-icon">${b.icon}</div>
          <div>
            <div class="build-name">${b.name}</div>
            <div class="build-sub">${b.engine}</div>
          </div>
          <div class="build-platform">${b.platform}</div>
          <div class="build-actions">
            <a class="dl-btn dl-btn-primary" href="${b.file}" target="_blank" rel="noopener">↓ Download</a>
            ${b.source ? `<a class="dl-btn dl-btn-ghost" href="${b.source}" target="_blank" rel="noopener">↗ Source</a>` : ''}
          </div>
        </div>`).join('');
    },

    /* ── RENDER VIDEOS ── */
    renderVideos() {
      if (!this.$videos) return;
      const data = ((window.PORTFOLIO_DATA || {}).videos) || [];
      this.$videos.innerHTML = data.map(v => {
        const frame = v.youtube
          ? `<iframe src="https://www.youtube.com/embed/${v.youtube}" title="${v.title}"
               allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
               allowfullscreen loading="lazy"></iframe>`
          : `<span class="video-placeholder">${v.title}</span>
             <video src="${v.video}" controls preload="metadata" onerror="this.remove()"></video>
             <div class="play-ico" aria-hidden="true">▶</div>`;
        return `
          <article class="video-card reveal">
            <div class="video-frame">${frame}</div>
            <div class="video-info">
              <h3>${v.title}</h3>
              <p>${v.note}</p>
            </div>
          </article>`;
      }).join('');
    },

    /* ── SCROLL SPY ── */
    scrollSpy() {
      const links    = Array.from(document.querySelectorAll('.nav-links a'));
      const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
      if (!sections.length) return;
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (!en.isIntersecting) return;
          links.forEach(a => a.classList.remove('active'));
          const m = document.querySelector(`.nav-links a[href="#${en.target.id}"]`);
          if (m) m.classList.add('active');
        });
      }, { rootMargin: '-35% 0px -55% 0px' });
      sections.forEach(s => io.observe(s));
    },

    /* ── REVEAL ON SCROLL ── */
    revealOnScroll() {
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('visible');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.07, rootMargin: '0px 0px -40px 0px' });

      const sel = '.reveal:not(.visible), .reveal-left:not(.visible), .reveal-right:not(.visible), .reveal-scale:not(.visible), .reveal-clip:not(.visible)';
      document.querySelectorAll(sel).forEach(el => io.observe(el));
    },

    /* ── CLOCK ── */
    tickClock() {
      const update = () => {
        if (!this.$clock) return;
        const d = new Date();
        this.$clock.textContent =
          `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
      };
      update();
      setInterval(update, 15000);
    },

    setDate() {
      if (!this.$date) return;
      const d = new Date();
      const m = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
      this.$date.textContent = `${m[d.getMonth()]} ${d.getFullYear()}`;
    },

    /* ── FORM ── */
    sendMessage(e) {
      e.preventDefault();
      const fd      = new FormData(e.target);
      const subject = encodeURIComponent(`[Portfolio] Mensaje de ${fd.get('name')}`);
      const body    = encodeURIComponent(`${fd.get('msg')}\n\n— ${fd.get('name')} (${fd.get('email')})`);
      if (this.$formSt) {
        this.$formSt.textContent = '→ Abriendo cliente de correo…';
        setTimeout(() => { if (this.$formSt) this.$formSt.textContent = ''; }, 4000);
      }
      setTimeout(() => { window.location.href = `mailto:daniel.augusto.gutierrez@gmail.com?subject=${subject}&body=${body}`; }, 350);
      return false;
    },

    /* ── KONAMI ── */
    setupKonami() {
      const CODE = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
      let pos = 0;
      document.addEventListener('keydown', e => {
        if (document.getElementById('preview-backdrop')?.classList.contains('open')) return;
        const k = e.key;
        if (k.toLowerCase() === 'k' && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) {
          this.activateKonami(); return;
        }
        pos = k === CODE[pos] ? pos + 1 : (k === CODE[0] ? 1 : 0);
        if (pos === CODE.length) { this.activateKonami(); pos = 0; }
      });
    },
    activateKonami()   { if (this.$konami) this.$konami.classList.add('active'); },
    deactivateKonami() { if (this.$konami) this.$konami.classList.remove('active'); }
  };

  /* ──────────────────────────────────────
     CASE STUDY PANEL
     Full-screen slide-in for individual project deep-dives.
     URL hash: #project/the-secret-dungeon — shareable & back-button aware.
  ────────────────────────────────────── */
  const CaseStudy = {
    _open: false,

    init() {
      this.$back     = document.getElementById('cs-backdrop');
      this.$panel    = document.getElementById('cs-panel');
      this.$scroll   = document.getElementById('cs-scroll');
      this.$backBtn  = document.getElementById('cs-back');
      if (!this.$back) return;

      this._bindClose();
      this._bindCards();
      this._handleHash(); // handle direct link on load
    },

    _bindClose() {
      // back button
      this.$backBtn.addEventListener('click', () => this.close());
      // click outside panel
      this.$back.addEventListener('click', e => {
        if (e.target === this.$back) this.close();
      });
      // ESC key
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && this._open) this.close();
      });
      // browser back button
      window.addEventListener('popstate', () => this._handleHash());
    },

    _bindCards() {
      document.addEventListener('click', e => {
        const card = e.target.closest('.project-card');
        if (!card || e.target.closest('a, button')) return;
        const id = card.dataset.id;
        if (!id) return;
        history.pushState({ caseStudy: id }, '', `#project/${id}`);
        this.openById(id);
      });
    },

    _handleHash() {
      const hash = window.location.hash; // e.g. "#project/pixel-knight"
      const m    = hash.match(/^#project\/(.+)$/);
      if (m) {
        this.openById(m[1], /* pushState= */ false);
      } else if (this._open) {
        this._doClose();
      }
    },

    openById(id, pushState = false) {
      const data = ((window.PORTFOLIO_DATA || {}).projects || []);
      const p    = data.find(x => x.id === id);
      if (!p) return;
      if (pushState) history.pushState({ caseStudy: id }, '', `#project/${id}`);
      this._render(p);
      this._doOpen();
    },

    _doOpen() {
      this._open = true;
      this.$back.classList.add('open');
      this.$back.removeAttribute('aria-hidden');
      this.$scroll.scrollTop = 0;
      document.body.style.overflow = 'hidden';
      // trigger reveal for injected elements
      setTimeout(() => CaseStudy._triggerReveal(), 80);
    },

    close() {
      // pop state so back button returns to main page
      if (window.location.hash.startsWith('#project/')) {
        history.pushState({}, '', window.location.pathname + window.location.search);
      }
      this._doClose();
    },

    _doClose() {
      this._open = false;
      this.$back.classList.remove('open');
      this.$back.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    },

    _triggerReveal() {
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
        });
      }, { threshold: 0.05, root: this.$scroll });
      this.$panel.querySelectorAll('.reveal:not(.visible)').forEach(el => io.observe(el));
    },

    _render(p) {
      // topbar
      document.getElementById('cs-topbar-id').textContent = `${p.engine} · ${p.year}`;

      // hero image — use banner if available, fallback to thumbnail
      const img = document.getElementById('cs-img');
      const ph  = document.getElementById('cs-hero-placeholder');
      ph.textContent = p.title;
      const heroSrc = p.banner || p.image || null;
      if (heroSrc) {
        img.src   = heroSrc;
        img.alt   = p.title;
        img.style.display = '';
        img.onerror = () => { img.style.display = 'none'; };
      } else {
        img.style.display = 'none';
      }

      // ribbon
      const rib = document.getElementById('cs-ribbon');
      rib.textContent = p.ribbon || '';
      rib.className   = 'cs-ribbon';
      if (p.ribbon) {
        const cls = p.filters?.includes('jam') ? 'cs-ribbon-jam'
          : p.ribbon === 'WIP'       ? 'cs-ribbon-wip'
          : p.ribbon === 'DEMO'      ? 'cs-ribbon-demo'
          : p.ribbon === 'PROTOTYPE' ? 'cs-ribbon-proto'
          : 'cs-ribbon-released';
        rib.classList.add(cls);
      }

      document.getElementById('cs-engine').textContent = p.engine || '';
      document.getElementById('cs-year').textContent   = p.year   || '';
      document.getElementById('cs-title').textContent  = p.title;
      document.getElementById('cs-desc').textContent   = p.desc   || '';

      // challenge
      document.getElementById('cs-challenge').textContent = p.challenge || '—';
      document.getElementById('cs-role').textContent      = p.role      || '—';

      // process steps
      const procEl = document.getElementById('cs-process');
      procEl.innerHTML = (p.process || []).map((step, i) => `
        <li class="cs-step">
          <div class="cs-step-num mono">${String(i + 1).padStart(2, '0')}</div>
          <div class="cs-step-body">
            <strong>${step.label}</strong>
            <p>${step.body}</p>
          </div>
        </li>`).join('');

      // outcome
      document.getElementById('cs-outcome').textContent = p.outcome || '—';

      // tech stack
      const techEl = document.getElementById('cs-tech');
      techEl.innerHTML = (p.tech || []).map(t => `<li>${t}</li>`).join('');

      // miro board
      const miroWrap  = document.getElementById('cs-miro-wrap');
      const miroFrame = document.getElementById('cs-miro-frame');
      if (p.miroId) {
        miroWrap.style.display = '';
        const src = `https://miro.com/app/live-embed/${p.miroId}/?moveToViewport=-800,-600,2500,1800&embedId=cs-${p.id}`;
        miroFrame.innerHTML = `<iframe src="${src}" allowfullscreen loading="lazy" title="Process board — ${p.title}"></iframe>`;
      } else {
        miroWrap.style.display = 'none';
        miroFrame.innerHTML = '';
      }

      // topbar action links
      const linksEl = document.getElementById('cs-topbar-links');
      const linkParts = [];
      if (p.playLink)   linkParts.push(`<a class="cs-topbar-btn" href="${p.playLink}" target="_blank" rel="noopener">↗ Play on itch.io</a>`);
      if (p.sourceLink) linkParts.push(`<a class="cs-topbar-btn cs-topbar-ghost" href="${p.sourceLink}" target="_blank" rel="noopener">↗ Source</a>`);
      if (p.figmaLink)  linkParts.push(`<a class="cs-topbar-btn cs-topbar-figma" href="${p.figmaLink}" target="_blank" rel="noopener">✦ Design Files</a>`);
      linksEl.innerHTML = linkParts.join('');

      // sidebar actions (same, but full buttons)
      const actEl = document.getElementById('cs-actions');
      const actParts = [];
      if (p.playLink)   actParts.push(`<a class="btn btn-primary" href="${p.playLink}" target="_blank" rel="noopener">↗ Play on itch.io</a>`);
      if (p.sourceLink) actParts.push(`<a class="btn btn-secondary" href="${p.sourceLink}" target="_blank" rel="noopener">↗ View Source</a>`);
      if (p.figmaLink)  actParts.push(`<a class="btn btn-secondary" href="${p.figmaLink}" target="_blank" rel="noopener" style="border-color:var(--c-accent);color:var(--c-accent);">✦ Design Files ↗</a>`);
      if (!actParts.length) actParts.push(`<span class="cs-no-link">No public build yet.</span>`);
      actEl.innerHTML = actParts.join('');

      // media grid
      const mediaSec  = document.getElementById('cs-media-section');
      const mediaGrid = document.getElementById('cs-media-grid');
      const media     = p.media || [];
      if (media.length) {
        mediaSec.style.display = '';
        mediaGrid.innerHTML = media.map(m => {
          if (m.type === 'screenshot') {
            return `
              <div class="cs-media-item cs-media-img" data-src="${m.src}" data-caption="${m.caption || ''}">
                <img src="${m.src}" alt="${m.caption || ''}" loading="lazy" onerror="this.closest('.cs-media-item').style.display='none'" />
                <span class="cs-media-caption">${m.caption || ''}</span>
              </div>`;
          }
          if (m.type === 'video') {
            return `
              <div class="cs-media-item cs-media-vid">
                <video src="${m.src}" controls preload="metadata" onerror="this.closest('.cs-media-item').style.display='none'"></video>
                <span class="cs-media-caption">${m.caption || ''}</span>
              </div>`;
          }
          if (m.type === 'youtube') {
            return `
              <div class="cs-media-item cs-media-yt">
                <iframe src="https://www.youtube.com/embed/${m.src}" title="${m.caption || 'Video'}"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowfullscreen loading="lazy"></iframe>
                <span class="cs-media-caption">${m.caption || ''}</span>
              </div>`;
          }
          return '';
        }).join('');

        // screenshot → lightbox inside CS panel
        mediaGrid.addEventListener('click', e => {
          const item = e.target.closest('.cs-media-img');
          if (item) Lightbox.open(item.dataset.src, item.dataset.caption);
        });
      } else {
        mediaSec.style.display = 'none';
      }

      // reset reveal state on newly injected elements
      this.$panel.querySelectorAll('.reveal').forEach(el => el.classList.remove('visible'));
    }
  };

  window.App = App;
  document.addEventListener('DOMContentLoaded', () => App.init());
})();
