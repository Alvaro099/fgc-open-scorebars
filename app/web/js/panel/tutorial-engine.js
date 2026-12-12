/**
 * FGC Open Scorebars — Unified Contextual Tutorial Engine (Zero-Dependency)
 * Renders modular, bilingual (EN/ES) interactive tutorials from tutorial-content.js
 * and localized SVG OBS diagrams from tutorial-diagrams.js.
 *
 * Public API:
 *   window.FGC_TUTORIAL.open(moduleId, topicId)
 *   window.FGC_TUTORIAL.close()
 *   window.FGC_TUTORIAL.refresh()
 */
(() => {
  'use strict';

  const CHECK_KEY = 'fgc_guide_checklist_v1';
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const UI_STRINGS = {
    en: {
      modalTitle: 'FGC Open Scorebars — Interactive Tutorial Center',
      homeBtn: '🏠 Overview & All Modules',
      searchPlaceholder: '🔍 Search controls, OBS, Style Studio, 2×2, Pools, Sync Data...',
      modulesHeading: 'MODULES',
      tocHeading: 'IN THIS TUTORIAL',
      what: 'What is it?',
      purpose: 'What is it for?',
      steps: 'How to use it (Step-by-step)',
      modifies: 'What does it modify?',
      when: 'When to use it',
      controls: 'Real Controls & Submenus',
      tips: 'Tips & Best Practices',
      warnings: 'Warnings & Important Notes',
      copy: 'Copy',
      copied: 'Copied!',
      homeHeroTitle: 'Master FGC Open Scorebars Without Guesswork',
      homeHeroDesc: 'Every module below is documented directly from the live application controls — including the Complete End-to-End Tournament Playbook, OBS Studio Browser Source setup diagrams, Style Studio guides, and practical examples.',
      homePlaybookCta: '🎬 Start Here: Complete Tournament & Broadcast Playbook →',
      openModule: 'Open Tutorial →',
      searchTitle: 'Search Results',
      searchEmpty: 'No tutorial topics matched that query. Try keywords like OBS, Style Studio, Flag Fade, 2×2, Pools, Round Robin, Sync Data, or Presets.',
      clearSearch: 'Clear Search',
      backHome: '← All Tutorials',
      startTour: '🎯 Start Interactive Tour',
      prevMod: '← Previous:',
      nextMod: 'Next →',
      closeTip: 'Close Tutorial (your panel work stays untouched)',
      checkReady: 'Ready',
      topicsCount: 'topics'
    },
    es: {
      modalTitle: 'FGC Open Scorebars — Centro de Tutoriales Interactivo',
      homeBtn: '🏠 Inicio y Todos los Módulos',
      searchPlaceholder: '🔍 Buscar controles, OBS, Style Studio, 2×2, Pools, Sync Data...',
      modulesHeading: 'MÓDULOS',
      tocHeading: 'EN ESTE TUTORIAL',
      what: '¿Qué es?',
      purpose: '¿Para qué sirve?',
      steps: '¿Cómo se utiliza? (Paso a paso)',
      modifies: '¿Qué modifica?',
      when: '¿Cuándo debería utilizarlo?',
      controls: 'Controles reales y submenús',
      tips: 'Consejos y recomendaciones',
      warnings: 'Advertencias y limitaciones reales',
      copy: 'Copiar',
      copied: '¡Copiado!',
      homeHeroTitle: 'Domina FGC Open Scorebars sin adivinanzas',
      homeHeroDesc: 'Cada módulo está documentado sobre los controles reales de la aplicación: incluye la Guía Completa de Torneo de principio a fin, esquemas visuales de OBS Studio, Style Studio y ejemplos prácticos.',
      homePlaybookCta: '🎬 Empieza Aquí: Guía de Torneo y Directo Completo →',
      openModule: 'Abrir Tutorial →',
      searchTitle: 'Resultados de búsqueda',
      searchEmpty: 'No se encontraron temas con esa búsqueda. Prueba con OBS, Style Studio, Flag Fade, 2×2, Pools, Round Robin, Sync Data o Presets.',
      clearSearch: 'Limpiar búsqueda',
      backHome: '← Todos los tutoriales',
      startTour: '🎯 Iniciar Tour Interactivo',
      prevMod: '← Anterior:',
      nextMod: 'Siguiente →',
      closeTip: 'Cerrar Tutorial (tu trabajo en el panel no se pierde)',
      checkReady: 'Listo',
      topicsCount: 'apartados'
    }
  };

  let activeModule = 'home';
  let activeTopic = '';
  let searchQuery = '';

  function getLang() {
    try {
      if (window.FGC_I18N?.getLang) return window.FGC_I18N.getLang() === 'es' ? 'es' : 'en';
      return localStorage.getItem('fgc_panel_lang') === 'es' ? 'es' : 'en';
    } catch { return 'en'; }
  }

  function getUi(lang) {
    return UI_STRINGS[lang === 'es' ? 'es' : 'en'];
  }

  function getModules() {
    return window.FGC_TUTORIAL_CONTENT?.MODULES || [];
  }

  function pickLoc(val, lang) {
    if (val == null) return '';
    if (typeof val === 'string') return val;
    if (Array.isArray(val)) return val;
    return val[lang] !== undefined ? val[lang] : (val.en || val.es || '');
  }

  function getLiveHostBase() {
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      return `${location.protocol}//${location.host}`;
    }
    return 'http://localhost:8787';
  }

  function renderDiagram(id, lang) {
    const fn = window.FGC_TUTORIAL_DIAGRAMS?.[id];
    return typeof fn === 'function' ? fn(lang) : '';
  }

  function loadChecklistState() {
    try { return JSON.parse(localStorage.getItem(CHECK_KEY) || '{}'); } catch { return {}; }
  }

  function saveChecklistItem(key, val) {
    const cur = loadChecklistState();
    cur[key] = Boolean(val);
    try { localStorage.setItem(CHECK_KEY, JSON.stringify(cur)); } catch {}
  }

  function renderChecklist(items, lang, ui) {
    const saved = loadChecklistState();
    const done = items.filter(it => saved[it.id]).length;
    return `
      <div class="tut-checklist-box">
        <div class="tut-checklist-head">
          <strong>✅ ${lang === 'es' ? 'Lista de Comprobación Día de Torneo' : 'Tournament Day Readiness Checklist'}</strong>
          <span class="tut-check-badge" id="tut-check-progress">${done} / ${items.length} ${ui.checkReady}</span>
        </div>
        <div class="tut-checklist-items">
          ${items.map(it => `
            <label class="tut-check-row ${saved[it.id] ? 'is-done' : ''}">
              <input type="checkbox" data-tut-check="${esc(it.id)}" ${saved[it.id] ? 'checked' : ''} />
              <span>${esc(pickLoc(it.label, lang))}</span>
            </label>
          `).join('')}
        </div>
      </div>`;
  }

  function renderUrlList(urls, lang, ui) {
    const base = getLiveHostBase();
    return `
      <div class="tut-url-grid">
        ${urls.map(u => {
          const full = u.raw ? u.raw : `${base}${u.path}`;
          return `
            <div class="tut-url-row">
              <div class="tut-url-meta">
                <strong>${esc(pickLoc(u.label, lang))}</strong>
                <code>${esc(full)}</code>
                ${u.note ? `<small>${esc(pickLoc(u.note, lang))}</small>` : ''}
              </div>
              <button type="button" class="tut-copy-btn" data-tut-copy="${esc(full)}">📋 ${ui.copy}</button>
            </div>`;
        }).join('')}
      </div>`;
  }

  function renderMediaGallery(media, lang) {
    if (!Array.isArray(media) || !media.length) return '';
    const zoomHint = lang === 'es' ? '🔍 Clic para ampliar' : '🔍 Click to enlarge';
    return `
      <div class="tut-media-grid ${media.length === 1 ? 'is-single' : ''}">
        ${media.map(m => {
          const cap = pickLoc(m.caption, lang);
          const bdg = m.badge ? pickLoc(m.badge, lang) : (m.kind === 'gif' ? 'GIF' : '');
          return `
            <figure class="tut-media-card" data-tut-zoom-src="${esc(m.src)}" data-tut-zoom-cap="${esc(cap)}" title="${esc(zoomHint)}">
              <div class="tut-media-frame">
                ${bdg ? `<span class="tut-media-badge ${m.kind === 'gif' ? 'is-gif' : ''}">${esc(bdg)}</span>` : ''}
                <img src="${esc(m.src)}" alt="${esc(cap)}" loading="lazy" />
                <span class="tut-media-zoom-pill">${esc(zoomHint)}</span>
              </div>
              ${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}
            </figure>`;
        }).join('')}
      </div>`;
  }

  function openMediaLightbox(src, caption) {
    if (!src) return;
    let lb = document.getElementById('tut-media-lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'tut-media-lightbox';
      lb.className = 'tut-lightbox';
      lb.innerHTML = `
        <div class="tut-lightbox-inner">
          <button type="button" class="tut-lightbox-close" aria-label="Close">✕</button>
          <img id="tut-lb-img" alt="" />
          <p id="tut-lb-cap"></p>
        </div>`;
      lb.addEventListener('click', (e) => {
        if (e.target === lb || e.target.closest('.tut-lightbox-close')) lb.classList.remove('open');
      });
      document.body.appendChild(lb);
    }
    const img = lb.querySelector('#tut-lb-img');
    const cap = lb.querySelector('#tut-lb-cap');
    if (img) { img.src = src; img.alt = caption || ''; }
    if (cap) { cap.textContent = caption || ''; cap.style.display = caption ? 'block' : 'none'; }
    lb.classList.add('open');
  }

  function renderTopicCard(topic, lang, ui) {
    const title = pickLoc(topic.title, lang);
    const badge = topic.badge ? `<span class="tut-topic-badge">${esc(pickLoc(topic.badge, lang))}</span>` : '';
    const what = pickLoc(topic.what, lang);
    const purpose = pickLoc(topic.purpose, lang);
    const steps = pickLoc(topic.steps, lang);
    const modifies = pickLoc(topic.modifies, lang);
    const when = pickLoc(topic.when, lang);
    const controls = topic.controls || [];
    const tips = pickLoc(topic.tips, lang);
    const warnings = pickLoc(topic.warnings, lang);
    const diagramHtml = topic.diagram ? renderDiagram(topic.diagram, lang) : '';
    const mediaHtml = Array.isArray(topic.media) && topic.media.length ? renderMediaGallery(topic.media, lang) : '';
    const urlsHtml = Array.isArray(topic.urls) && topic.urls.length ? renderUrlList(topic.urls, lang, ui) : '';
    const checklistHtml = Array.isArray(topic.checklist) && topic.checklist.length ? renderChecklist(topic.checklist, lang, ui) : '';

    return `
      <article class="tut-topic-card ${activeTopic === topic.id ? 'is-focused' : ''}" id="tut-topic-${esc(topic.id)}" data-topic-id="${esc(topic.id)}">
        <header class="tut-topic-head">
          <h3>${topic.icon ? `<span class="tut-ic">${topic.icon}</span>` : ''}${esc(title)}</h3>
          ${badge}
        </header>

        ${(what || purpose) ? `
          <div class="tut-kv-grid">
            ${what ? `<div class="tut-kv-box"><h4>💡 ${ui.what}</h4><p>${esc(what)}</p></div>` : ''}
            ${purpose ? `<div class="tut-kv-box"><h4>🎯 ${ui.purpose}</h4><p>${esc(purpose)}</p></div>` : ''}
          </div>` : ''}

        ${diagramHtml}
        ${mediaHtml}
        ${urlsHtml}

        ${Array.isArray(steps) && steps.length ? `
          <div class="tut-block">
            <h4>🪜 ${ui.steps}</h4>
            <ol class="tut-steps-list">
              ${steps.map(s => `<li>${esc(s).replace(/\n/g, '<br/>')}</li>`).join('')}
            </ol>
          </div>` : ''}

        ${(modifies || when) ? `
          <div class="tut-kv-grid">
            ${modifies ? `<div class="tut-kv-box tut-kv-mod"><h4>🔧 ${ui.modifies}</h4><p>${esc(modifies)}</p></div>` : ''}
            ${when ? `<div class="tut-kv-box tut-kv-when"><h4>🎬 ${ui.when}</h4><p>${esc(when)}</p></div>` : ''}
          </div>` : ''}

        ${controls.length ? `
          <div class="tut-block">
            <h4>🎛 ${ui.controls}</h4>
            <div class="tut-controls-table">
              ${controls.map(c => `
                <div class="tut-ctrl-row">
                  <span class="tut-ctrl-name">${esc(pickLoc(c.name, lang))}</span>
                  <span class="tut-ctrl-desc">${esc(pickLoc(c.desc, lang))}</span>
                </div>`).join('')}
            </div>
          </div>` : ''}

        ${Array.isArray(tips) && tips.length ? `
          <div class="tut-callout tut-callout-tip">
            <h4>✨ ${ui.tips}</h4>
            <ul>${tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          </div>` : ''}

        ${Array.isArray(warnings) && warnings.length ? `
          <div class="tut-callout tut-callout-warn">
            <h4>⚠️ ${ui.warnings}</h4>
            <ul>${warnings.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          </div>` : ''}

        ${checklistHtml}
      </article>`;
  }

  function renderHomeView(modules, lang, ui) {
    const hasWorkflow = modules.some(m => m.id === 'workflow');
    return `
      <div class="tut-home-hero">
        <h2>${esc(ui.homeHeroTitle)}</h2>
        <p>${esc(ui.homeHeroDesc)}</p>
        ${hasWorkflow ? `<div style="margin-top:10px;"><button type="button" class="primary tut-hero-playbook-btn" data-tut-mod="workflow">${esc(ui.homePlaybookCta)}</button></div>` : ''}
      </div>
      <div class="tut-home-grid">
        ${modules.map(m => `
          <button type="button" class="tut-home-card ${m.id === 'workflow' ? 'is-featured-mod' : ''}" data-tut-mod="${esc(m.id)}">
            <div class="tut-hc-top">
              <span class="tut-hc-icon">${m.icon}</span>
              <span class="tut-hc-count">${m.topics.length} ${ui.topicsCount}</span>
            </div>
            <strong>${esc(pickLoc(m.title, lang))}</strong>
            <p>${esc(pickLoc(m.summary, lang))}</p>
            <div class="tut-hc-tags">
              ${m.topics.slice(0, 4).map(t => `<span>${esc(pickLoc(t.shortTitle || t.title, lang))}</span>`).join('')}
            </div>
            <span class="tut-hc-cta">${esc(ui.openModule)}</span>
          </button>`).join('')}
      </div>`;
  }

  function renderSearchView(modules, q, lang, ui) {
    const needle = q.toLowerCase().trim();
    const hits = [];
    for (const m of modules) {
      const mTitle = pickLoc(m.title, lang);
      for (const t of m.topics) {
        const parts = [
          pickLoc(t.title, lang),
          pickLoc(t.what, lang),
          pickLoc(t.purpose, lang),
          pickLoc(t.modifies, lang),
          pickLoc(t.when, lang),
          ...(Array.isArray(pickLoc(t.steps, lang)) ? pickLoc(t.steps, lang) : []),
          ...(Array.isArray(pickLoc(t.tips, lang)) ? pickLoc(t.tips, lang) : []),
          ...(Array.isArray(pickLoc(t.warnings, lang)) ? pickLoc(t.warnings, lang) : []),
          ...(t.controls || []).map(c => `${pickLoc(c.name, lang)} ${pickLoc(c.desc, lang)}`)
        ].join(' ').toLowerCase();
        if (parts.includes(needle)) {
          hits.push({ mod: m, modTitle: mTitle, topic: t });
        }
      }
    }
    if (!hits.length) {
      return `
        <div class="tut-search-empty">
          <p>${esc(ui.searchEmpty)}</p>
          <button type="button" id="btn-tut-clear-search" class="primary">${esc(ui.clearSearch)}</button>
        </div>`;
    }
    return `
      <div class="tut-search-head">
        <h3>🔍 ${esc(ui.searchTitle)} ("${esc(q)}") — ${hits.length}</h3>
        <button type="button" id="btn-tut-clear-search">${esc(ui.clearSearch)}</button>
      </div>
      <div class="tut-search-grid">
        ${hits.map(h => `
          <button type="button" class="tut-search-card" data-tut-jump="${esc(h.mod.id)}:${esc(h.topic.id)}">
            <span class="tut-sc-mod">${h.mod.icon} ${esc(h.modTitle)}</span>
            <strong>${h.topic.icon ? `${h.topic.icon} ` : ''}${esc(pickLoc(h.topic.title, lang))}</strong>
            <p>${esc(pickLoc(h.topic.what, lang) || pickLoc(h.topic.purpose, lang))}</p>
          </button>`).join('')}
      </div>`;
  }

  function renderModuleView(mod, modules, lang, ui) {
    const idx = modules.findIndex(m => m.id === mod.id);
    const prev = idx > 0 ? modules[idx - 1] : null;
    const next = idx >= 0 && idx < modules.length - 1 ? modules[idx + 1] : null;
    const hasTour = Boolean(window.FGC_TOUR?.TOURS?.[mod.id]);
    return `
      <div class="tut-mod-hero">
        <div class="tut-mod-hero-top">
          <span class="tut-mod-badge">${mod.icon} ${esc(pickLoc(mod.badge || mod.title, lang))}</span>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${hasTour ? `<button type="button" class="primary tut-launch-tour-btn" data-tut-launch-tour="${esc(mod.id)}">${esc(ui.startTour)}</button>` : ''}
            <button type="button" class="tut-back-home" data-tut-mod="home">${esc(ui.backHome)}</button>
          </div>
        </div>
        <h2>${esc(pickLoc(mod.title, lang))}</h2>
        <p>${esc(pickLoc(mod.summary, lang))}</p>
        <div class="tut-quick-jumps">
          ${mod.topics.map(t => `
            <button type="button" class="tut-qj-chip ${activeTopic === t.id ? 'active' : ''}" data-tut-scroll="${esc(t.id)}">
              ${t.icon ? `${t.icon} ` : ''}${esc(pickLoc(t.shortTitle || t.title, lang))}
            </button>`).join('')}
        </div>
      </div>

      <div class="tut-topics-stack">
        ${mod.topics.map(t => renderTopicCard(t, lang, ui)).join('')}
      </div>

      <footer class="tut-mod-footer">
        ${prev ? `<button type="button" data-tut-mod="${esc(prev.id)}">${esc(ui.prevMod)} ${prev.icon} ${esc(pickLoc(prev.title, lang))}</button>` : '<span></span>'}
        <button type="button" data-tut-mod="home">${esc(ui.homeBtn)}</button>
        ${next ? `<button type="button" class="primary" data-tut-mod="${esc(next.id)}">${esc(ui.nextMod)} ${next.icon} ${esc(pickLoc(next.title, lang))}</button>` : '<span></span>'}
      </footer>`;
  }

  function render() {
    const modal = $('tutorial-modal');
    if (!modal) return;
    const lang = getLang();
    const ui = getUi(lang);
    const modules = getModules();
    const mod = modules.find(m => m.id === activeModule) || null;

    if ($('tut-modal-title')) $('tut-modal-title').textContent = ui.modalTitle;
    if ($('tut-search-input')) {
      $('tut-search-input').placeholder = ui.searchPlaceholder;
      if ($('tut-search-input').value !== searchQuery) $('tut-search-input').value = searchQuery;
    }
    if ($('btn-close-tutorial-modal')) $('btn-close-tutorial-modal').title = ui.closeTip;

    // Sync EN/ES buttons inside modal
    modal.querySelectorAll('[data-tut-lang]').forEach(b => {
      b.classList.toggle('active-lang', b.dataset.tutLang === lang);
    });

    // Sidebar: Modules + active module TOC
    const nav = $('tut-sidebar');
    if (nav) {
      nav.innerHTML = `
        <button type="button" class="tut-nav-home ${activeModule === 'home' && !searchQuery ? 'active' : ''}" data-tut-mod="home">${esc(ui.homeBtn)}</button>
        <div class="tut-nav-sec-lbl">${esc(ui.modulesHeading)}</div>
        <div class="tut-nav-mods">
          ${modules.map(m => `
            <button type="button" class="tut-nav-mod-btn ${activeModule === m.id && !searchQuery ? 'active' : ''}" data-tut-mod="${esc(m.id)}">
              <span>${m.icon} ${esc(pickLoc(m.shortTitle || m.title, lang))}</span>
              <small>${m.topics.length}</small>
            </button>`).join('')}
        </div>
        ${mod && !searchQuery ? `
          <div class="tut-nav-sec-lbl" style="margin-top:12px;">${esc(ui.tocHeading)}</div>
          <div class="tut-nav-toc">
            ${mod.topics.map(t => `
              <button type="button" class="tut-toc-btn ${activeTopic === t.id ? 'active' : ''}" data-tut-scroll="${esc(t.id)}">
                ${t.icon ? `<span>${t.icon}</span>` : ''}<span>${esc(pickLoc(t.shortTitle || t.title, lang))}</span>
              </button>`).join('')}
          </div>` : ''}`;
    }

    // Main content
    const body = $('tut-content');
    if (body) {
      if (searchQuery.trim()) {
        body.innerHTML = renderSearchView(modules, searchQuery, lang, ui);
      } else if (mod) {
        body.innerHTML = renderModuleView(mod, modules, lang, ui);
      } else {
        body.innerHTML = renderHomeView(modules, lang, ui);
      }
      if (!activeTopic) body.scrollTop = 0;
    }
  }

  function scrollToTopic(topicId) {
    if (!topicId) return;
    activeTopic = topicId;
    const el = document.getElementById(`tut-topic-${topicId}`);
    if (!el) return;
    document.querySelectorAll('.tut-topic-card.is-focused').forEach(c => c.classList.remove('is-focused'));
    document.querySelectorAll('.tut-toc-btn, .tut-qj-chip').forEach(b => b.classList.toggle('active', b.dataset.tutScroll === topicId));
    el.classList.add('is-focused');
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function open(moduleId = 'home', topicId = '') {
    const modules = getModules();
    const valid = modules.some(m => m.id === moduleId);
    activeModule = valid ? moduleId : 'home';
    activeTopic = topicId || '';
    searchQuery = '';
    const modal = $('tutorial-modal');
    if (!modal) return;
    render();
    modal.classList.add('open');
    if (activeTopic) {
      setTimeout(() => scrollToTopic(activeTopic), 45);
    }
  }

  function close() {
    $('tutorial-modal')?.classList.remove('open');
  }

  function bindEvents() {
    const modal = $('tutorial-modal');
    if (!modal || modal.dataset.bound === '1') return;
    modal.dataset.bound = '1';

    $('btn-close-tutorial-modal')?.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) { close(); return; }

      const langBtn = e.target.closest('[data-tut-lang]');
      if (langBtn) {
        const nextLang = langBtn.dataset.tutLang === 'es' ? 'es' : 'en';
        if (window.FGC_I18N?.setLang) window.FGC_I18N.setLang(nextLang);
        render();
        return;
      }

      const modBtn = e.target.closest('[data-tut-mod]');
      if (modBtn) {
        activeModule = modBtn.dataset.tutMod || 'home';
        activeTopic = '';
        searchQuery = '';
        render();
        return;
      }

      const tourBtn = e.target.closest('[data-tut-launch-tour]');
      if (tourBtn) {
        const wsId = tourBtn.dataset.tutLaunchTour;
        close();
        if (window.FGC_TOUR?.start) window.FGC_TOUR.start(wsId, 0);
        return;
      }

      const scrollBtn = e.target.closest('[data-tut-scroll]');
      if (scrollBtn) {
        scrollToTopic(scrollBtn.dataset.tutScroll);
        return;
      }

      const jumpBtn = e.target.closest('[data-tut-jump]');
      if (jumpBtn) {
        const [mId, tId] = String(jumpBtn.dataset.tutJump || '').split(':');
        open(mId || 'home', tId || '');
        return;
      }

      const clearBtn = e.target.closest('#btn-tut-clear-search');
      if (clearBtn) {
        searchQuery = '';
        render();
        $('tut-search-input')?.focus();
        return;
      }

      const copyBtn = e.target.closest('[data-tut-copy]');
      if (copyBtn) {
        const text = copyBtn.dataset.tutCopy || '';
        const ui = getUi(getLang());
        navigator.clipboard?.writeText(text).catch(() => {});
        const orig = copyBtn.textContent;
        copyBtn.textContent = `✓ ${ui.copied}`;
        setTimeout(() => { copyBtn.textContent = orig; }, 1400);
        return;
      }

      const zoomCard = e.target.closest('[data-tut-zoom-src]');
      if (zoomCard) {
        openMediaLightbox(zoomCard.dataset.tutZoomSrc, zoomCard.dataset.tutZoomCap || '');
        return;
      }
    });

    modal.addEventListener('change', (e) => {
      const cb = e.target.closest('input[data-tut-check]');
      if (!cb) return;
      saveChecklistItem(cb.dataset.tutCheck, cb.checked);
      cb.closest('.tut-check-row')?.classList.toggle('is-done', cb.checked);
      const all = modal.querySelectorAll('input[data-tut-check]');
      const done = [...all].filter(x => x.checked).length;
      const ui = getUi(getLang());
      if ($('tut-check-progress')) $('tut-check-progress').textContent = `${done} / ${all.length} ${ui.checkReady}`;
    });

    $('tut-search-input')?.addEventListener('input', (e) => {
      searchQuery = e.target.value || '';
      activeTopic = '';
      render();
    });

    // Global delegation for ALL [data-tutorial-open] and [data-tutorial-topic] triggers across the entire Control Panel!
    document.addEventListener('click', (e) => {
      const topicEl = e.target.closest('[data-tutorial-topic]');
      if (topicEl) {
        e.preventDefault();
        e.stopPropagation();
        const [mId, tId] = String(topicEl.dataset.tutorialTopic || '').split(':');
        open(mId || 'home', tId || '');
        return;
      }
      const openEl = e.target.closest('[data-tutorial-open]');
      if (openEl) {
        e.preventDefault();
        e.stopPropagation();
        const modId = openEl.dataset.tutorialOpen || 'home';
        // Workspace TUTORIAL buttons launch the Live Interactive Spotlight Walkthrough directly over that tab!
        if (window.FGC_TOUR?.TOURS?.[modId] && window.FGC_TOUR?.start) {
          window.FGC_TOUR.start(modId, 0);
        } else {
          open(modId, '');
        }
      }
    });

    // Keep Tutorial synced when panel's main EN/ES switch is clicked
    $('seg-lang')?.addEventListener('click', () => {
      if (modal.classList.contains('open')) {
        setTimeout(() => render(), 20);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const lb = document.getElementById('tut-media-lightbox');
        if (lb && lb.classList.contains('open')) { lb.classList.remove('open'); return; }
        if (modal.classList.contains('open')) close();
      }
    });
  }

  window.FGC_TUTORIAL = {
    open,
    close,
    refresh: () => { if ($('tutorial-modal')?.classList.contains('open')) render(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindEvents);
  else bindEvents();
})();
