/* ================================================================
   Daniel Gutierrez — portfolio
   Renders projects + art from data/projects.js, handles collapsible
   project cards, scroll reveal, nav scrollspy and background particles.
   ================================================================ */

(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA || { projects: [], art: [] };
  const STORE_KEY = 'dg-collapsed';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ext = href => `href="${esc(href)}" target="_blank" rel="noopener"`;

  /* ── collapsed state (per-viewer convenience only) ── */
  function loadCollapsed() {
    try { return new Set(JSON.parse(localStorage.getItem(STORE_KEY)) || []); }
    catch { return new Set(); }
  }
  function saveCollapsed(set) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify([...set])); } catch { /* storage unavailable */ }
  }
  const collapsed = loadCollapsed();

  const ART_KEY = 'dg-art-open';
  let artState = {};
  try { artState = JSON.parse(localStorage.getItem(ART_KEY)) || {}; } catch { /* storage unavailable */ }
  function saveArtState() {
    try { localStorage.setItem(ART_KEY, JSON.stringify(artState)); } catch { /* storage unavailable */ }
  }

  /* ── PROJECTS ── */
  function coverHTML(p) {
    const engine = p.coverLabel || (p.meta.find(m => m[0] === 'Engine') || ['', ''])[1].split(',')[0];
    const inner = p.cover
      ? `<img src="${esc(p.cover)}" alt="${esc(p.title)} cover" loading="lazy" />`
      : `<div class="proj-cover-ph"><strong>${esc(p.title)}</strong><span>${esc(engine)}</span></div>`;
    const cta = p.links.play ? `<span class="proj-cover-cta">▶ ${esc(p.links.playLabel || 'Play')}</span>` : '';
    return p.links.play
      ? `<a class="proj-cover" ${ext(p.links.play)} aria-label="${esc(p.links.playLabel || 'Play')}: ${esc(p.title)}">${inner}${cta}</a>`
      : `<div class="proj-cover">${inner}</div>`;
  }

  function projectHTML(p) {
    const isCollapsed = collapsed.has(p.id);
    const rows = p.meta.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
    const systems = p.systems && p.systems.length
      ? `<tr><th scope="row">Systems</th><td><div class="chips">${p.systems.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div></td></tr>`
      : '';
    const desc = p.desc.map(d => `<p>${esc(d)}</p>`).join('');
    const breakdown = p.breakdown
      ? `<details class="breakdown"><summary>${esc(p.breakdownTitle || 'AI breakdown')} — ${p.breakdown.length} ${p.breakdownTitle ? 'points' : 'systems'}</summary><dl>${
          p.breakdown.map(b => `<dt>${esc(b.label)}</dt><dd>${esc(b.body)}</dd>`).join('')
        }</dl></details>`
      : '';
    const L = p.links;
    const links = [
      L.play   && `<a ${ext(L.play)}>${esc(L.playLabel || 'Play')} →</a>`,
      L.design && `<a ${ext(L.design)}>Design files (Figma) →</a>`
    ].filter(Boolean).join('');
    const repo = repoSlug(L.source);
    const repoCard = repo && L.sourcePrivate ? `
      <div class="repo repo--private">
        <svg class="repo-icon" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 7V5a4 4 0 118 0v2h1v8H3V7h1zm2 0h4V5a2 2 0 10-4 0v2z"/></svg>
        <span class="repo-main">
          <span class="repo-name">${esc(repo)}</span>
          <span class="repo-commit">Private repository · code available on request</span>
        </span>
      </div>` : repo ? `
      <a class="repo" ${ext(L.source)} data-repo="${esc(repo)}">
        <svg class="repo-icon" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
        <span class="repo-main">
          <span class="repo-name">${esc(repo)}</span>
          <span class="repo-commit" data-field="commit">View source code on GitHub</span>
        </span>
        <span class="repo-stats" data-field="stats"></span>
        <span class="repo-arrow" aria-hidden="true">↗</span>
      </a>` : '';
    const statusDot = p.live ? '<span class="dot" aria-hidden="true"></span>' : '';

    return `
      <article class="proj reveal${isCollapsed ? ' collapsed' : ''}" id="${esc(p.id)}">
        ${coverHTML(p)}
        <div class="proj-panel">
          <button class="proj-head" type="button" aria-expanded="${!isCollapsed}" aria-controls="${esc(p.id)}-body">
            <span class="proj-caret" aria-hidden="true">▼</span>
            <span class="proj-title">${esc(p.title)}</span>
            <span class="proj-status">${statusDot}${esc(p.status)}</span>
          </button>
          <div class="proj-body" id="${esc(p.id)}-body">
            <div class="proj-body-inner">
              ${repoCard}
              <table class="proj-meta"><tbody>${rows}${systems}</tbody></table>
              <div class="proj-desc">${desc}</div>
              ${breakdown}
              ${links ? `<div class="proj-links">${links}</div>` : ''}
            </div>
          </div>
        </div>
      </article>`;
  }

  function renderProjects() {
    const list = document.getElementById('proj-list');
    const jump = document.getElementById('proj-jump');
    if (!list) return;
    list.innerHTML = DATA.projects.map(projectHTML).join('');
    jump.innerHTML = DATA.projects.map(p => `<a href="#${esc(p.id)}">${esc(p.title)}</a>`).join('');

    const soft = document.getElementById('software-list');
    if (soft) soft.innerHTML = (DATA.software || []).map(projectHTML).join('');

    const onHeadClick = e => {
      const head = e.target.closest('.proj-head');
      if (!head) return;
      setCollapsed(head.closest('.proj'), head.getAttribute('aria-expanded') === 'true');
      saveCollapsed(collapsed);
      syncToggleAll();
    };
    list.addEventListener('click', onHeadClick);
    if (soft) soft.addEventListener('click', onHeadClick);

    // jumping to a collapsed project opens it
    jump.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a) return;
      const card = document.querySelector(a.getAttribute('href'));
      if (card && card.classList.contains('collapsed')) {
        setCollapsed(card, false);
        saveCollapsed(collapsed);
        syncToggleAll();
      }
    });

    const toggleAll = document.getElementById('toggle-all');
    toggleAll.addEventListener('click', () => {
      const collapse = toggleAll.getAttribute('aria-pressed') !== 'true';
      document.querySelectorAll('#proj-list .proj').forEach(card => setCollapsed(card, collapse));
      saveCollapsed(collapsed);
      syncToggleAll();
    });
    syncToggleAll();
  }

  /* ── GITHUB REPO CARDS ──
     Public API, no auth (60 req/h per visitor IP); cached per session.
     On failure the card stays a plain link. */
  function repoSlug(url) {
    const m = url && url.match(/github\.com\/([^/]+\/[^/#?]+)/);
    return m ? m[1].replace(/\.git$/, '') : null;
  }

  function timeAgo(iso) {
    const s = (Date.now() - new Date(iso)) / 1000;
    const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
    for (const [u, sec] of units) {
      const n = Math.floor(s / sec);
      if (n >= 1) return `${n} ${u}${n > 1 ? 's' : ''} ago`;
    }
    return 'just now';
  }

  async function fetchRepo(slug) {
    const key = 'dg-repo:' + slug;
    try { const hit = sessionStorage.getItem(key); if (hit) return JSON.parse(hit); } catch { /* ignore */ }
    const gh = path => fetch(`https://api.github.com/repos/${slug}${path}`, { headers: { Accept: 'application/vnd.github+json' } });
    const [r, c] = await Promise.all([gh(''), gh('/commits?per_page=1')]);
    if (!r.ok) throw new Error(r.status);
    const repo = await r.json();
    const commits = c.ok ? await c.json() : [];
    const info = {
      stars: repo.stargazers_count,
      lang: repo.language,
      commit: commits[0] ? commits[0].commit.message.split('\n')[0] : null,
      date: commits[0] ? commits[0].commit.author.date : repo.pushed_at
    };
    try { sessionStorage.setItem(key, JSON.stringify(info)); } catch { /* ignore */ }
    return info;
  }

  function hydrateRepos() {
    document.querySelectorAll('.repo[data-repo]').forEach(async card => {
      try {
        const info = await fetchRepo(card.dataset.repo);
        const msg = info.commit ? `“${info.commit.length > 60 ? info.commit.slice(0, 60) + '…' : info.commit}”` : 'Last update';
        card.querySelector('[data-field="commit"]').textContent = `${msg} · ${timeAgo(info.date)}`;
        card.querySelector('[data-field="stats"]').innerHTML =
          (info.lang ? `<span>${esc(info.lang)}</span>` : '') + `<span>★ ${info.stars}</span>`;
      } catch { /* keep static fallback */ }
    });
  }

  function setCollapsed(card, value) {
    card.classList.toggle('collapsed', value);
    card.querySelector('.proj-head').setAttribute('aria-expanded', String(!value));
    if (value) collapsed.add(card.id); else collapsed.delete(card.id);
  }

  function syncToggleAll() {
    const btn = document.getElementById('toggle-all');
    if (!btn) return;
    const all = document.querySelectorAll('#proj-list .proj').length;
    const allCollapsed = all > 0 && document.querySelectorAll('#proj-list .proj.collapsed').length === all;
    btn.setAttribute('aria-pressed', String(allCollapsed));
    btn.textContent = allCollapsed ? 'Expand all' : 'Collapse all';
  }

  /* ── ART ── */
  function renderArt() {
    const grid = document.getElementById('art-grid');
    if (!grid) return;
    const item = a => {
      const anim = a.animations ? ` animation-name="${esc(a.animations[0][1])}" autoplay` : '';
      const media = a.type === 'model3d'
        ? `<model-viewer src="${esc(a.src)}" alt="${esc(a.caption)}" camera-controls auto-rotate auto-rotate-delay="0" rotation-per-second="20deg" interaction-prompt="none" shadow-intensity="1" exposure="1.1" loading="lazy"${anim}></model-viewer>`
        : `<video src="${esc(a.src)}" muted loop playsinline preload="metadata" controls></video>`;
      const buttons = a.animations
        ? `<div class="anim-btns" role="group" aria-label="Animations">${a.animations.map(([label, clip], i) =>
            `<button type="button" class="anim-btn" data-clip="${esc(clip)}" aria-pressed="${i === 0}">${esc(label)}</button>`).join('')}</div>`
        : '';
      return `<figure class="art-item${a.wide ? ' art-item--wide' : ''}">${media}${buttons}<figcaption>${esc(a.caption)}</figcaption></figure>`;
    };

    // each section starts at its data default; a viewer's own toggles win
    const isOpen = g => (artState[g.id] !== undefined ? artState[g.id] : !!g.open);
    grid.innerHTML = DATA.art.map(g => `
      <section class="art-sec reveal${isOpen(g) ? '' : ' collapsed'}" id="${esc(g.id)}">
        <button class="art-head" type="button" aria-expanded="${isOpen(g)}" aria-controls="${esc(g.id)}-body">
          <span class="proj-caret" aria-hidden="true">▼</span>
          <span class="art-head-text">
            <span class="art-title">${esc(g.title)}</span>
            <span class="art-sub">${esc(g.sub || '')}</span>
          </span>
          <span class="art-count">${g.items.length} ${g.items.length === 1 ? 'item' : 'items'}</span>
        </button>
        <div class="art-body" id="${esc(g.id)}-body">
          <div class="art-body-inner"><div class="art-items">${g.items.map(item).join('')}</div></div>
        </div>
      </section>`).join('');

    grid.addEventListener('click', e => {
      const head = e.target.closest('.art-head');
      if (head) {
        const sec = head.closest('.art-sec');
        const open = sec.classList.contains('collapsed');
        sec.classList.toggle('collapsed', !open);
        head.setAttribute('aria-expanded', String(open));
        artState[sec.id] = open;
        saveArtState();
        return;
      }
      const btn = e.target.closest('.anim-btn');
      if (!btn) return;
      const fig = btn.closest('.art-item');
      const mv = fig.querySelector('model-viewer');
      mv.animationName = btn.dataset.clip;
      mv.currentTime = 0;
      mv.play();
      fig.querySelectorAll('.anim-btn').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    });

    // autoplay muted clips only while visible
    if (!reduceMotion && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) en.target.play().catch(() => {});
          else en.target.pause();
        });
      }, { threshold: .4 });
      grid.querySelectorAll('video').forEach(v => io.observe(v));
    }
  }

  /* ── REVEAL ── */
  function setupReveal() {
    const els = document.querySelectorAll('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
      });
    }, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
  }

  /* ── NAV SCROLLSPY ── */
  function setupScrollspy() {
    const links = [...document.querySelectorAll('.nav-links a')];
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => a.classList.remove('active'));
        map.get(en.target.id)?.classList.add('active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ── BACKGROUND FLOW FIELD ──
     Particles follow a slowly shifting angle field and leave fading
     trails, like wind lines over the drifting blobs behind them. */
  function setupParticles() {
    const cv = document.getElementById('bg-particles');
    if (!cv || reduceMotion) return;
    const ctx = cv.getContext('2d');
    let w, h, pts;
    const spawn = p => { p.x = Math.random() * w; p.y = Math.random() * h; p.life = 200 + Math.random() * 300; return p; };
    const resize = () => {
      w = cv.width = window.innerWidth;
      h = cv.height = window.innerHeight;
      const n = Math.round(Math.min(260, (w * h) / 6500));
      pts = Array.from({ length: n }, () => spawn({}));
    };
    let t = 0;
    const angle = (x, y) =>
      Math.sin(x * .0016 + t) * 1.6 + Math.cos(y * .0021 - t * .7) * 1.4 + Math.sin((x + y) * .0009) * .8;
    const tick = () => {
      t += .0018;
      // fade previous frame instead of clearing → trails
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.06)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 1;
      for (const p of pts) {
        const a = angle(p.x, p.y);
        const nx = p.x + Math.cos(a) * .9, ny = p.y + Math.sin(a) * .9;
        ctx.strokeStyle = `rgba(200,208,216,${Math.min(.22, p.life / 900)})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
        p.x = nx; p.y = ny;
        if (--p.life <= 0 || p.x < 0 || p.x > w || p.y < 0 || p.y > h) spawn(p);
      }
      requestAnimationFrame(tick);
    };
    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(tick);
  }

  /* ── INIT ── */
  document.getElementById('year').textContent = new Date().getFullYear();
  renderProjects();
  hydrateRepos();
  renderArt();
  setupReveal();
  setupScrollspy();
  setupParticles();
})();
