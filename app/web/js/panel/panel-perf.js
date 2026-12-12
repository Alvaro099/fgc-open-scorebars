/**
 * FGC Open Scorebars — Panel Performance & Lazy Preview Hydrator
 * Defers loading hidden preview iframes (VS Splash, Brackets, Results) until their
 * workspace tab actually becomes active, cutting initial Control Panel load from
 * ~58 MB / 165 HTTP requests down to a tiny fraction (critical on Mobile LAN QR!).
 *
 * Zero changes to panel-app.js needed: panel-app.js already binds load listeners
 * on all preview iframes to push live state, fonts & history automatically on load.
 */
(() => {
  'use strict';

  const LAZY_PANES = [
    { paneId: 'ws-vs', frameId: 'vs-preview-frame' },
    { paneId: 'ws-brackets', frameId: 'brackets-preview-frame' },
    { paneId: 'ws-results', frameId: 'results-preview-frame' }
  ];

  function hydratePane(paneId, frameId) {
    const pane = document.getElementById(paneId);
    const frame = document.getElementById(frameId);
    if (!pane || !frame) return false;
    if (!pane.classList.contains('active')) return false;
    const lazySrc = frame.getAttribute('data-lazy-src');
    if (!lazySrc) return true;
    frame.removeAttribute('data-lazy-src');
    frame.setAttribute('src', lazySrc);
    return true;
  }

  function hydrateAllActive() {
    for (const item of LAZY_PANES) {
      hydratePane(item.paneId, item.frameId);
    }
  }

  function init() {
    hydrateAllActive();

    const obs = new MutationObserver(() => {
      let remaining = 0;
      for (const item of LAZY_PANES) {
        const frame = document.getElementById(item.frameId);
        if (frame && frame.hasAttribute('data-lazy-src')) {
          if (!hydratePane(item.paneId, item.frameId)) remaining++;
        }
      }
      if (remaining === 0) obs.disconnect();
    });

    for (const item of LAZY_PANES) {
      const pane = document.getElementById(item.paneId);
      if (pane) obs.observe(pane, { attributes: true, attributeFilter: ['class'] });
    }

    // Also hydrate proactively on workspace button click for instant start
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-ws]');
      if (!btn) return;
      const ws = btn.dataset.ws;
      const match = LAZY_PANES.find(x => x.paneId === `ws-${ws}`);
      if (match) {
        const frame = document.getElementById(match.frameId);
        const lazySrc = frame?.getAttribute('data-lazy-src');
        if (frame && lazySrc) {
          frame.removeAttribute('data-lazy-src');
          frame.setAttribute('src', lazySrc);
        }
      }
    }, true);
  }

  window.FGC_PANEL_PERF = { hydrateAllActive };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
