/**
 * FGC Open Scorebars — Brackets, Pools, Pool Tree, Standings & Entrants Roster Broadcast Engine
 * Renders 5 mathematically ordered, dynamic broadcast tournament visualization modes inside brackets.html:
 *   1. 'top8-de'      : Double/Single Elimination Bracket (Top 8 canonical + dynamic Top 16 / Top 32 + Winners/Losers focus + Live TBD preservation)
 *   2. 'pools-groups' : Dynamic Multi-Size Pools / Groups Progress Cards (3, 4, 5, 6, 7, 8, 12, 16+ players automatically!)
 *   3. 'pool-tree'    : Ordered Single-Pool Bracket Tree (DE/SE with real prereqId wires) OR Round Robin Round-by-Round Schedule
 *   4. 'top16-table'  : Synced Broadcast Standings Leaderboard (Selectable Top 8 / Top 16 / Top 32 / Top 64 · Provisional vs Final · Pages or Scroll)
 *   5. 'entrants'     : Unlimited Entrants / Tournament Roster (16..512+ players · Multi-Column · Static or Guaranteed-Complete Smooth Auto-Scroll)
 * Zero dependencies, 100% offline.
 */
(function (global) {
  'use strict';

  const POOL_TREE_SLOTS = [
    { id: 'pqf1', zone: 'winners', col: 0, label: 'Pool Quarterfinal 1', short: 'PQF 1' },
    { id: 'pqf2', zone: 'winners', col: 0, label: 'Pool Quarterfinal 2', short: 'PQF 2' },
    { id: 'pqf3', zone: 'winners', col: 0, label: 'Pool Quarterfinal 3', short: 'PQF 3' },
    { id: 'pqf4', zone: 'winners', col: 0, label: 'Pool Quarterfinal 4', short: 'PQF 4' },
    { id: 'psf1', zone: 'winners', col: 1, label: 'Pool Semifinal 1', short: 'PSF 1' },
    { id: 'psf2', zone: 'winners', col: 1, label: 'Pool Semifinal 2', short: 'PSF 2' },
    { id: 'pwf', zone: 'winners', col: 2, label: 'Pool Winners Final', short: 'POOL WF' },
    { id: 'plqf1', zone: 'losers', col: 0, label: 'Pool Losers R1 · A', short: 'PLR1 A' },
    { id: 'plqf2', zone: 'losers', col: 0, label: 'Pool Losers R1 · B', short: 'PLR1 B' },
    { id: 'plsf', zone: 'losers', col: 1, label: 'Pool Losers Semi', short: 'PLSF' },
    { id: 'plf', zone: 'losers', col: 2, label: 'Pool Losers Final', short: 'POOL LF' }
  ];

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function cleanSeed(v) {
    const n = Number(String(v ?? '').replace(/^seed\s*/i, '').replace(/^#/, '').trim());
    return Number.isInteger(n) && n >= 1 ? n : null;
  }

  function formatOrdinal(n) {
    const num = Number(n);
    if (!Number.isFinite(num) || num <= 0) return String(n || '—');
    const mod100 = num % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${num}TH`;
    const mod10 = num % 10;
    if (mod10 === 1) return `${num}ST`;
    if (mod10 === 2) return `${num}ND`;
    if (mod10 === 3) return `${num}RD`;
    return `${num}TH`;
  }

  function emptyPlayer() {
    return { name: 'TBD', sponsor: '', flag: '', region: '', seed: '', character: '', avatar: '', handle: '', score: 0, isDq: false };
  }

  function renderIsoFlag(pl, FLAGS_MAP, showFlags, showIso) {
    if (!showFlags && !showIso) return '';
    const code = String(pl?.flag || '').toUpperCase().trim();
    const f = code && FLAGS_MAP[code] ? FLAGS_MAP[code] : null;
    const svg = showFlags && f ? `<span class="bks-flag-svg">${f.svg}</span>` : '';
    const txt = showIso ? `<span class="bks-iso-txt">${esc(code || '—')}</span>` : '';
    return `<div class="bks-iso">${svg}${txt || (svg ? '' : '<span>—</span>')}</div>`;
  }

  function renderMatchCard(slotId, m, opts) {
    const { FLAGS_MAP, showFlags, showIso, showSeeds, showSponsor, showOrigin, isPreview, selectedSlot, qualTag, nodeId } = opts;
    const isLive = m.state === 'active' || m.state === 'called';
    const p1Win = m.winnerSide === 'p1';
    const p2Win = m.winnerSide === 'p2';
    const s1 = showSeeds ? cleanSeed(m.p1?.seed) : null;
    const s2 = showSeeds ? cleanSeed(m.p2?.seed) : null;
    const isSel = isPreview && (selectedSlot === slotId || (nodeId && selectedSlot === nodeId));

    const formatScore = (pl, isWin, oppPl) => {
      if (pl?.isDq) return 'DQ';
      if (isWin && oppPl?.isDq && Number(pl?.score || 0) === 0) return '✓';
      if (m.state === 'open' && Number(pl?.score || 0) === 0 && (!pl?.name || pl.name === 'TBD')) return '—';
      return Number(pl?.score ?? 0);
    };

    const renderOriginChip = (pl) => {
      if (showOrigin === false || !pl?.origin?.verified) return '';
      const o = pl.origin;
      const lbl = `${o.poolShort || o.poolName}${o.poolRank ? `·#${o.poolRank}` : ''}`;
      const tip = `${o.poolDisplay || o.poolName}${o.poolRank ? ` · Rank #${o.poolRank}` : ''}${o.poolRecord ? ` (${o.poolRecord})` : ''}`;
      return `<span class="bks-origin-chip" title="${esc(tip)}">${esc(lbl)}</span>`;
    };

    const row = (pl, oppPl, isWin, isLose, sd) => {
      const isDqWin = Boolean(isWin && oppPl?.isDq && !pl?.isDq && Number(pl?.score || 0) === 0);
      return `
      <div class="bks-row ${isWin ? 'is-winner' : ''} ${isLose ? 'is-loser' : ''}">
        ${renderIsoFlag(pl, FLAGS_MAP, showFlags, showIso)}
        ${sd ? `<div class="bks-seed">#${sd}</div>` : ''}
        <div class="bks-name-wrap">
          ${showSponsor && pl.sponsor ? `<span class="bks-sp">${esc(pl.sponsor)}</span>` : ''}
          <span class="bks-name">${esc(pl.name || 'TBD')}</span>
        </div>
        ${renderOriginChip(pl)}
        <div class="bks-score ${pl?.isDq ? 'is-dq' : ''} ${isDqWin ? 'is-dq-win' : ''}">${formatScore(pl, isWin, oppPl)}</div>
      </div>`;
    };

    const isProgressionTag = Boolean(qualTag && String(qualTag).startsWith('→ '));
    const statusBadge = isLive
      ? '<span class="bks-live-dot">● LIVE</span>'
      : (qualTag && (m.state === 'complete' || isProgressionTag)
        ? `<span class="bks-qual-tag ${m.state === 'complete' ? '' : 'is-pending'}">${esc(qualTag)}</span>`
        : (m.state === 'complete' ? '<span>FINAL</span>' : '<span>UPCOMING</span>'));

    const idBadge = m.identifier ? `<span class="bks-id-tag">${esc(m.identifier)}</span>` : '';
    const dataAttrs = `data-bk-slot="${esc(slotId)}"${nodeId ? ` data-bk-node="${esc(nodeId)}"` : ''}`;
    const p1Obj = m.p1 || emptyPlayer();
    const p2Obj = m.p2 || emptyPlayer();

    return `
      <div class="bks-match bks-anim-item ${isLive ? 'is-active' : ''} ${isSel ? 'is-selected' : ''}" ${dataAttrs}>
        <div class="bks-match-head">
          <span class="bks-mh-left">${idBadge}${esc(m.roundText || slotId.toUpperCase())}${m.locked ? ' 🔒' : ''}</span>
          ${statusBadge}
        </div>
        ${row(p1Obj, p2Obj, p1Win, p2Win, s1)}
        ${row(p2Obj, p1Obj, p2Win, p1Win, s2)}
      </div>`;
  }

  function buildWirePath(a, b, style) {
    const midX = a.r + (b.l - a.r) * 0.5;
    if (style === 'curved') {
      const dx = Math.max(24, (b.l - a.r) * 0.55);
      return `M ${a.r.toFixed(1)} ${a.cy.toFixed(1)} C ${(a.r + dx).toFixed(1)} ${a.cy.toFixed(1)}, ${(b.l - dx).toFixed(1)} ${b.cy.toFixed(1)}, ${b.l.toFixed(1)} ${b.cy.toFixed(1)}`;
    }
    if (style === 'rounded') {
      const dy = b.cy - a.cy;
      if (Math.abs(dy) < 4) return `M ${a.r.toFixed(1)} ${a.cy.toFixed(1)} L ${b.l.toFixed(1)} ${b.cy.toFixed(1)}`;
      const rad = Math.min(12, Math.abs(dy) / 2, Math.max(4, (b.l - a.r) * 0.28));
      const sgn = dy > 0 ? 1 : -1;
      return [
        `M ${a.r.toFixed(1)} ${a.cy.toFixed(1)}`,
        `L ${(midX - rad).toFixed(1)} ${a.cy.toFixed(1)}`,
        `Q ${midX.toFixed(1)} ${a.cy.toFixed(1)} ${midX.toFixed(1)} ${(a.cy + sgn * rad).toFixed(1)}`,
        `L ${midX.toFixed(1)} ${(b.cy - sgn * rad).toFixed(1)}`,
        `Q ${midX.toFixed(1)} ${b.cy.toFixed(1)} ${(midX + rad).toFixed(1)} ${b.cy.toFixed(1)}`,
        `L ${b.l.toFixed(1)} ${b.cy.toFixed(1)}`
      ].join(' ');
    }
    return `M ${a.r.toFixed(1)} ${a.cy.toFixed(1)} L ${midX.toFixed(1)} ${a.cy.toFixed(1)} L ${midX.toFixed(1)} ${b.cy.toFixed(1)} L ${b.l.toFixed(1)} ${b.cy.toFixed(1)}`;
  }

  function drawConnectors(hostEl, pairs, style, attrName = 'data-bk-slot') {
    const wrap = hostEl.querySelector('#bks-tree-wrap');
    const svg = hostEl.querySelector('#bks-svg-lines');
    if (!wrap || !svg) return;
    const wW = wrap.scrollWidth || wrap.offsetWidth;
    const wH = wrap.scrollHeight || wrap.offsetHeight;
    if (!wW || !wH) return;
    svg.setAttribute('viewBox', `0 0 ${wW} ${wH}`);
    svg.style.width = `${wW}px`;
    svg.style.height = `${wH}px`;

    // Walk offsetParent chain to wrap so CSS entry transforms & zoom never distort wire positions!
    const getBox = (id) => {
      const el = wrap.querySelector(`[${attrName}="${CSS.escape ? CSS.escape(id) : id}"]`)
        || wrap.querySelector(`[data-bk-node="${CSS.escape ? CSS.escape(id) : id}"]`)
        || wrap.querySelector(`[data-bk-slot="${CSS.escape ? CSS.escape(id) : id}"]`);
      if (!el) return null;
      let left = 0;
      let top = 0;
      let cur = el;
      let guard = 0;
      while (cur && cur !== wrap && guard < 14) {
        left += cur.offsetLeft || 0;
        top += cur.offsetTop || 0;
        cur = cur.offsetParent;
        guard++;
      }
      if (cur !== wrap) {
        const wr = wrap.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        if (!wr.width || !wr.height) return null;
        const sx = wW / wr.width;
        const sy = wH / wr.height;
        return {
          l: (r.left - wr.left) * sx,
          r: (r.right - wr.left) * sx,
          cy: ((r.top + r.bottom) / 2 - wr.top) * sy
        };
      }
      return {
        l: left,
        r: left + el.offsetWidth,
        cy: top + el.offsetHeight / 2
      };
    };

    const paths = [];
    for (const [fromId, toId] of pairs) {
      const a = getBox(fromId);
      const b = getBox(toId);
      if (!a || !b) continue;
      // Only draw left-to-right forward progression wires
      if (b.l < a.r - 4) continue;
      paths.push(`<path d="${buildWirePath(a, b, style)}" />`);
    }
    svg.innerHTML = paths.join('');
  }

  /* =========================================================================
     DYNAMIC DATA-DRIVEN BRACKET TREE RENDERER (Top 16 / 32 / 64 & Any DE/SE Pool!)
     ========================================================================= */
  function renderDynamicBracketTree(hostEl, tree, state, opts, zoneMeta = {}) {
    const bk = state.brackets || {};
    const top8 = state.top8 || {};
    const T8E = global.FGC_TOP8_ENGINE;
    const sideFilter = zoneMeta.sideFilter || bk.bracketSide || 'both';
    const resetMode = bk.showGfReset || top8.showGfReset || 'auto';

    let winCols = Array.isArray(tree.winnersRounds) ? [...tree.winnersRounds] : [];
    const losCols = Array.isArray(tree.losersRounds) ? [...tree.losersRounds] : [];

    // Filter Grand Final Reset column cleanly according to showGfReset setting
    winCols = winCols.filter(col => {
      if (!col.isReset) return true;
      if (resetMode === 'hide') return false;
      if (resetMode === 'show') return true;
      const m = col.sets?.[0];
      return Boolean(m && ((m.p1?.name && m.p1.name !== 'TBD') || (m.p2?.name && m.p2.name !== 'TBD') || m.state === 'active' || m.state === 'complete'));
    });

    const showWin = (sideFilter === 'both' || sideFilter === 'winners') && winCols.length > 0;
    const showLos = (sideFilter === 'both' || sideFilter === 'losers') && losCols.length > 0;

    if (!showWin && !showLos) {
      hostEl.innerHTML = `<div class="bks-empty-msg">No bracket matches found for this phase / side filter. Sync from Start.gg, Challonge, or Demo.</div>`;
      return;
    }

    const maxWinMatches = showWin ? Math.max(...winCols.map(c => (c.sets || []).length), 1) : 0;
    const maxLosMatches = showLos ? Math.max(...losCols.map(c => (c.sets || []).length), 1) : 0;
    const advTarget = String(tree.advancesToPhaseName || '').trim();
    const isQualPhase = Boolean(advTarget) || (tree.hasGrandFinal === false && !zoneMeta.isPool);
    const showDestCol = Boolean(advTarget && isQualPhase && !zoneMeta.isPool);

    const effWinCols = showWin ? winCols.length + (showDestCol ? 1 : 0) : 0;
    const effLosCols = showLos ? losCols.length + (showDestCol ? 1 : 0) : 0;
    const totalCols = Math.max(effWinCols, effLosCols);
    const totalVerticalMatches = (showWin ? maxWinMatches : 0) + (showLos ? maxLosMatches : 0);

    // ALWAYS maintain crystal-clear WINNERS-ON-TOP / LOSERS-ON-BOTTOM hierarchy (matches Start.gg & Top 8)!
    // Compact qualification cuts (e.g. Top 16 -> Top 8: 4W on top + 4L on bottom, <= 3 cols) fit 1920x1080 edge-to-edge with ZERO scrolling!
    const useStackedQualFit = showWin && showLos
      && totalCols <= 4
      && maxWinMatches <= 4 && maxLosMatches <= 4
      && totalVerticalMatches > 6;

    const needsScroll = useStackedQualFit
      ? false
      : (totalCols > 4 || maxWinMatches > 4 || maxLosMatches > 2 || totalVerticalMatches > 6);
    const densityCls = (maxWinMatches >= 8 || maxLosMatches >= 8 || totalCols >= 7)
      ? 'density-xl'
      : (useStackedQualFit ? 'density-qual' : (totalCols >= 5 || totalVerticalMatches >= 5 ? 'density-md' : 'density-std'));

    // Preserve exact round names ("WINNERS QUARTER-FINAL", "LOSERS ROUND 1", "LOSERS ROUND 2") — NEVER chop "-FINAL" or round numbers!
    const cleanColHead = (rawLabel, count) => {
      let lbl = String(rawLabel || '').trim();
      if (count > 1) {
        lbl = lbl
          .replace(/\s*·\s*[A-Z0-9]+$/i, '')
          .replace(/((?:SEMI|QUARTER)-?FINALS?)\s+(?:1|2|A|B)$/i, '$1')
          .trim();
      }
      return lbl || 'ROUND';
    };

    const cardOpts = {
      ...opts,
      showFlags: bk.showFlags !== false,
      showIso: bk.showIso !== false,
      showSeeds: bk.showSeeds !== false,
      showSponsor: bk.showSponsors !== false && bk.showSponsor !== false,
      showOrigin: bk.showOrigin !== false
    };

    const resolveMatch = (m) => {
      // Honor manual overrides for canonical Top 8 slots seamlessly!
      if (zoneMeta.applyTop8Overrides && m.slotKey && T8E && top8?.manualOverrides?.[m.slotKey]) {
        const merged = T8E.resolveBracketSlot(m.slotKey, top8);
        return { ...m, ...merged, nodeId: m.nodeId, identifier: m.identifier || merged.identifier };
      }
      return m;
    };

    const extraDestEdges = [];
    const renderZone = (cols, zoneType, titleTxt) => {
      const colW = densityCls === 'density-xl' ? 276 : (densityCls === 'density-md' ? 310 : 350);
      const hasDest = showDestCol && cols.length > 0;
      const lastColSets = hasDest ? (cols[cols.length - 1].sets || []) : [];
      const colTrackCount = cols.length + (hasDest ? 1 : 0);
      // Match horizontal proportions across Winners & Losers cleanly (e.g. WQF + Dest matches LR1 + LR2 + Dest widths!)
      const gridStyle = needsScroll
        ? `grid-template-columns: repeat(${cols.length}, ${colW}px)${hasDest ? ' 240px' : ''};`
        : (hasDest
          ? `grid-template-columns: repeat(${cols.length}, minmax(0, 1fr)) minmax(200px, 0.58fr);`
          : `grid-template-columns: repeat(${colTrackCount}, minmax(0, 1fr));`);
      const maxInZone = Math.max(...cols.map(c => (c.sets || []).length), 1);
      const cardEstH = densityCls === 'density-xl' ? 88 : (densityCls === 'density-md' ? 104 : 122);
      const minZoneH = needsScroll ? Math.max(260, maxInZone * cardEstH + 54) : 0;

      const destColHtml = hasDest ? `
        <div class="bks-col bks-dest-col ${lastColSets.length >= 4 ? 'compact-4' : ''}" style="--col-i:${cols.length}">
          <div class="bks-col-head">→ ${esc(advTarget.toUpperCase())}</div>
          <div class="bks-col-cards">
            ${lastColSets.map((rawM, di) => {
        const m = resolveMatch(rawM);
        const srcNodeId = m.nodeId || m.id;
        const destNodeId = `dest-${zoneType}-${di}-${srcNodeId}`;
        extraDestEdges.push([srcNodeId, destNodeId]);
        const winPl = m.winnerSide === 'p1' ? m.p1 : (m.winnerSide === 'p2' ? m.p2 : null);
        const isResolved = Boolean(winPl && winPl.name && winPl.name !== 'TBD');
        const sd = cardOpts.showSeeds ? cleanSeed(winPl?.seed) : null;
        return `
                <div class="bks-dest-pill ${isResolved ? 'is-resolved' : 'is-pending'} is-${zoneType}" data-bk-node="${esc(destNodeId)}">
                  <div class="bks-dp-top">
                    <span class="bks-dp-tag">${zoneType === 'winners' ? '▲ WINNERS' : '▼ LOSERS'}</span>
                    <span class="bks-dp-target">→ ${esc(advTarget.toUpperCase())}</span>
                  </div>
                  <div class="bks-dp-player">
                    ${isResolved ? `${sd ? `<span class="bks-dp-seed">#${sd}</span>` : ''}${cardOpts.showSponsor && winPl.sponsor ? `<span class="bks-sp">${esc(winPl.sponsor)}</span> ` : ''}<b>${esc(winPl.name)}</b>` : '<span class="bks-dp-tbd">TBD · Awaiting Match</span>'}
                  </div>
                </div>`;
      }).join('')}
          </div>
        </div>` : '';

      return `
        <section class="bks-zone ${zoneType} ${needsScroll ? 'is-scroll-zone' : ''}" ${minZoneH ? `style="min-height:${minZoneH}px;"` : ''}>
          <div class="bks-zone-tag">${esc(titleTxt)}</div>
          <div class="bks-grid bks-dyn-grid" style="${gridStyle}">
            ${cols.map((col, ci) => {
        const sets = col.sets || [];
        const compactCls = sets.length >= 4 ? 'compact-4' : '';
        return `
                <div class="bks-col ${compactCls}" style="--col-i:${ci}">
                  <div class="bks-col-head">${esc(cleanColHead(col.label || `ROUND ${ci + 1}`, sets.length))}</div>
                  <div class="bks-col-cards">
                    ${sets.map(rawM => {
          const m = resolveMatch(rawM);
          const isLastCol = ci === cols.length - 1;
          const isFinalWin = zoneType === 'winners' && isLastCol && sets.length === 1;
          const isFinalLos = zoneType === 'losers' && isLastCol && sets.length === 1;
          let qualTag = '';
          if (zoneMeta.isPool) {
            if (zoneType === 'winners' && isLastCol) qualTag = advTarget ? `→ ${advTarget.toUpperCase()}` : '★ ADVANCES [W]';
            else if (zoneType === 'losers' && isLastCol) qualTag = advTarget ? `→ ${advTarget.toUpperCase()}` : '★ ADVANCES [L]';
          } else if (isQualPhase && isLastCol) {
            qualTag = advTarget
              ? `→ ${advTarget.toUpperCase()}`
              : (zoneType === 'winners' ? '★ QUALIFIES [W]' : '★ QUALIFIES [L]');
          } else if (isFinalWin && tree.hasGrandFinal !== false && !tree.type?.includes('pool')) {
            qualTag = '👑 CHAMPION';
          }
          return renderMatchCard(m.slotKey || m.nodeId || m.id, m, {
            ...cardOpts,
            nodeId: m.nodeId || m.id,
            qualTag
          });
        }).join('')}
                  </div>
                </div>`;
      }).join('')}
            ${destColHtml}
          </div>
        </section>`;
    };

    const zoomPct = Math.max(55, Math.min(130, Number(bk.bracketZoom ?? 100)));
    const zoomStyle = zoomPct !== 100 ? `transform:scale(${(zoomPct / 100).toFixed(2)});transform-origin:top left;` : '';

    const winTitle = zoneMeta.winTitle || `▲ ${(tree.phaseName || 'WINNERS BRACKET').toUpperCase()} · WINNERS SIDE`;
    const losTitle = zoneMeta.losTitle || `▼ ${(tree.phaseName || 'LOSERS BRACKET').toUpperCase()} · LOSERS SIDE`;

    hostEl.innerHTML = `
      <div class="bks-scroll-viewport ${needsScroll ? 'is-scrollable' : ''} ${densityCls}" id="bks-scroll-viewport">
        <div class="bks-tree-wrap ${needsScroll ? 'is-wide-tree' : ''} ${useStackedQualFit ? 'is-stacked-qual-fit' : ''}" id="bks-tree-wrap" style="${zoomStyle}">
          <svg class="bks-svg-lines" id="bks-svg-lines" aria-hidden="true"></svg>
          ${showWin ? renderZone(winCols, 'winners', winTitle) : ''}
          ${showLos ? renderZone(losCols, 'losers', losTitle) : ''}
        </div>
      </div>`;

    const vp = hostEl.querySelector('#bks-scroll-viewport');
    if (vp && needsScroll) {
      const sx = Number(bk.bracketScrollX || 0);
      const sy = Number(bk.bracketScrollY || 0);
      if (sx > 0) vp.scrollLeft = sx;
      if (sy > 0) vp.scrollTop = sy;
    }

    const edges = [...(Array.isArray(tree.edges) ? tree.edges : []), ...extraDestEdges];
    drawConnectors(hostEl, edges, opts.connectorStyle || 'orthogonal', 'data-bk-node');
    requestAnimationFrame(() => drawConnectors(hostEl, edges, opts.connectorStyle || 'orthogonal', 'data-bk-node'));
  }

  /* =========================================================================
     UNIFIED ROUND ROBIN / SWISS POOL DETAIL (Standings Table + Round-by-Round Matches)
     NEVER represents a Round Robin group as a fake elimination bracket!
     ========================================================================= */
  function renderRoundRobinPoolDetail(hostEl, poolObj, tree, state, opts) {
    const bk = state.brackets || {};
    const FLAGS_MAP = opts.FLAGS_MAP || global.FGC_FLAGS || {};
    const showFlags = bk.showFlags !== false;
    const showIso = bk.showIso !== false;
    const showSeeds = bk.showSeeds !== false;
    const showSponsor = bk.showSponsors !== false && bk.showSponsor !== false;
    const rounds = Array.isArray(tree?.rrRounds) ? tree.rrRounds : [];
    const players = Array.isArray(poolObj?.players) ? poolObj.players : [];
    const status = String(poolObj?.status || 'live').toLowerCase();
    const isFinal = status === 'complete';
    const stRibbon = isFinal ? '✓ OFFICIAL GROUP STANDINGS (FINAL)' : (status === 'upcoming' ? '⏳ UPCOMING · NO RESULTS YET' : '● LIVE GROUP · PROVISIONAL STANDINGS');
    const fmtLabel = poolObj?.formatLabel || (String(poolObj?.bracketType || '').toUpperCase() === 'SWISS' ? 'SWISS' : 'ROUND ROBIN');
    const poolTitle = poolObj?.name || tree?.poolName || 'POOL';
    const phaseLbl = poolObj?.phaseName || poolObj?.subtitle || tree?.phaseName || 'POOLS';

    const cardOpts = {
      ...opts,
      showFlags,
      showIso,
      showSeeds,
      showSponsor,
      showOrigin: false
    };

    const statusPillLabel = (p) => {
      const q = String(p.status || 'alive');
      if (q === 'winners') return p.advancesToPhaseName ? `W · ${p.advancesToPhaseName.toUpperCase()}` : 'WINNERS Q';
      if (q === 'losers') return p.advancesToPhaseName ? `L · ${p.advancesToPhaseName.toUpperCase()}` : 'LOSERS Q';
      if (q === 'qualified') return 'QUALIFIED';
      if (q === 'provisional-qual') return 'PROV. Q';
      if (q === 'out') return 'OUT';
      return 'PLAYING';
    };

    const standingsHtml = `
      <section class="bks-rr-standings-panel">
        <div class="bks-pool-head">
          <div class="bks-pool-title-wrap">
            <span class="bks-pool-code">${esc(poolTitle)}</span>
            <span class="bks-pool-cnt">${esc(fmtLabel)} · ${players.length}P</span>
            <span class="bks-pool-sub">${esc(phaseLbl)}</span>
          </div>
          <span class="bks-pool-status is-${esc(status)}">${isFinal ? '✓ FINAL' : status === 'upcoming' ? '⏳ UPCOMING' : '● LIVE'}</span>
        </div>
        <div class="bks-rr-st-ribbon is-${esc(status)}">${stRibbon}</div>
        <div class="bks-pool-cols-hdr has-diff">
          <span>#</span><span>PLAYER</span><span>W-L</span><span>±G</span><span>STATUS</span>
        </div>
        <div class="bks-pool-rows">
          ${players.length ? players.map((p, idx) => {
      const rank = Number(p.rank || (idx + 1));
      const qual = p.status || 'alive';
      const sd = showSeeds ? cleanSeed(p.seed) : null;
      const diff = Number(p.gameDiff ?? 0);
      const diffTxt = diff > 0 ? `+${diff}` : String(diff);
      return `
              <div class="bks-pool-row has-diff is-${esc(qual)}">
                <span class="bks-pr-rank">${rank}</span>
                <div class="bks-pr-player">
                  ${renderIsoFlag(p, FLAGS_MAP, showFlags, showIso)}
                  ${sd ? `<span class="bks-seed">#${sd}</span>` : ''}
                  <span class="bks-pr-name">
                    ${showSponsor && p.sponsor ? `<span class="bks-sp">${esc(p.sponsor)}</span>` : ''}
                    ${esc(p.name || `Player ${rank}`)}
                  </span>
                </div>
                <span class="bks-pr-wl">${Number(p.wins ?? 0)}-${Number(p.losses ?? 0)}</span>
                <span class="bks-pr-diff ${diff > 0 ? 'is-pos' : diff < 0 ? 'is-neg' : ''}">${diffTxt}</span>
                <span class="bks-pr-pill is-${esc(qual)}">${esc(statusPillLabel(p))}</span>
              </div>`;
    }).join('') : '<div class="bks-pool-empty">No participants seeded yet in this group.</div>'}
        </div>
      </section>`;

    const matchesHtml = rounds.length ? `
      <section class="bks-rr-matches-panel">
        <div class="bks-zone-tag">🔄 ${esc(poolTitle.toUpperCase())} · ${esc(fmtLabel)} MATCHES (${rounds.length} ROUNDS · ${Number(tree?.totalSets || 0)} SETS)</div>
        <div class="bks-rr-rounds-scroll">
          ${rounds.map((r, ri) => `
            <div class="bks-rr-round-block" style="--col-i:${ri}">
              <div class="bks-col-head">${esc(r.label || `ROUND ${r.roundNum || (ri + 1)}`)}</div>
              <div class="bks-rr-round-cards">
                ${(r.sets || []).map(m => renderMatchCard(m.id, m, { ...cardOpts, nodeId: m.id })).join('')}
              </div>
            </div>`).join('')}
        </div>
      </section>` : `
      <section class="bks-rr-matches-panel">
        <div class="bks-empty-msg">No Round Robin matches scheduled yet for ${esc(poolTitle)}.</div>
      </section>`;

    hostEl.innerHTML = `
      <div class="bks-rr-detail-grid">
        ${standingsHtml}
        ${matchesHtml}
      </div>`;
  }

  /* =========================================================================
     ROUND ROBIN ORDERED SCHEDULE RENDERER (Fallback when no Pool object attached)
     ========================================================================= */
  function renderRoundRobinSchedule(hostEl, tree, state, opts) {
    const bk = state.brackets || {};
    const poolObj = (bk.pools || []).find(p => String(p.id) === String(tree?.poolId || bk.poolTreePoolId)) || null;
    if (poolObj && Array.isArray(poolObj.players) && poolObj.players.length > 0) {
      return renderRoundRobinPoolDetail(hostEl, poolObj, tree, state, opts);
    }
    const rounds = Array.isArray(tree.rrRounds) ? tree.rrRounds : [];
    if (!rounds.length) {
      hostEl.innerHTML = `<div class="bks-empty-msg">No Round Robin matches found in ${esc(tree.poolName || 'this pool')}.</div>`;
      return;
    }
    const cardOpts = {
      ...opts,
      showFlags: bk.showFlags !== false,
      showIso: bk.showIso !== false,
      showSeeds: bk.showSeeds !== false,
      showSponsor: bk.showSponsors !== false && bk.showSponsor !== false,
      showOrigin: false
    };
    const needsScroll = rounds.length > 4 || Math.max(...rounds.map(r => (r.sets || []).length), 1) > 4;
    const colsStyle = needsScroll
      ? `grid-template-columns: repeat(${rounds.length}, 340px);`
      : `grid-template-columns: repeat(${rounds.length}, minmax(0, 1fr));`;

    hostEl.innerHTML = `
      <div class="bks-scroll-viewport ${needsScroll ? 'is-scrollable' : ''}" id="bks-scroll-viewport">
        <div class="bks-rr-wrap">
          <div class="bks-zone-tag">🔄 ${esc((tree.poolName || 'ROUND ROBIN POOL').toUpperCase())} · ORDERED ROUND-BY-ROUND MATCHES (${rounds.length} ROUNDS)</div>
          <div class="bks-rr-grid" style="${colsStyle}">
            ${rounds.map((r, ri) => `
              <div class="bks-col bks-rr-col" style="--col-i:${ri}">
                <div class="bks-col-head">${esc(r.label || `ROUND ${r.roundNum || (ri + 1)}`)}</div>
                <div class="bks-rr-matches">
                  ${(r.sets || []).map(m => renderMatchCard(m.id, m, { ...cardOpts, nodeId: m.id })).join('')}
                </div>
              </div>`).join('')}
          </div>
        </div>
      </div>`;
  }

  function normalizeBracketCut(v) {
    const n = Number(v || 8);
    if (n >= 64) return 64;
    if (n >= 32) return 32;
    if (n >= 16) return 16;
    return 8;
  }

  function resolveDisplayCutNum(bk) {
    const cut = normalizeBracketCut(bk?.bracketCut || 8);
    if (cut >= 64) {
      const fullN = Number(bk?.bracketFullCount || 0);
      if (fullN > 8 && fullN < 64) return fullN;
      return 64;
    }
    return cut;
  }

  function normTxt(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  function countResolvedSlotsInSlotsMap(slotsObj) {
    let resolved = 0;
    let tbd = 0;
    for (const m of Object.values(slotsObj || {})) {
      if (!m) continue;
      for (const pl of [m.p1, m.p2]) {
        const nm = String(pl?.name || '').trim();
        if (nm && nm.toUpperCase() !== 'TBD') resolved++;
        else tbd++;
      }
    }
    return { resolved, tbd };
  }

  function countResolvedSlotsInTree(tree) {
    let resolved = 0;
    let tbd = 0;
    const cols = [...(tree?.winnersRounds || []), ...(tree?.losersRounds || []), ...(tree?.rrRounds || [])];
    for (const c of cols) {
      for (const m of (c.sets || [])) {
        for (const pl of [m.p1, m.p2]) {
          const nm = String(pl?.name || '').trim();
          if (nm && nm.toUpperCase() !== 'TBD') resolved++;
          else tbd++;
        }
      }
    }
    return { resolved, tbd };
  }

  function buildLifecycleBannerHtml(bk, resolvedCount, tbdCount) {
    const lc = String(bk.lifecycleState || '').toLowerCase();
    const customNotice = String(bk.bracketNotice || '').trim();
    if (customNotice) {
      return `<div class="bks-status-ribbon is-${esc(lc || 'upcoming')}"><span>${esc(customNotice)}</span></div>`;
    }
    if (resolvedCount === 0 && (lc === 'upcoming' || lc === 'pools_live')) {
      const msg = lc === 'pools_live'
        ? '⏳ POOLS IN PROGRESS · AWAITING QUALIFIERS FOR THIS BRACKET CUT — ALL SLOTS LIVE-READY (TBD)'
        : '⏳ TOURNAMENT UPCOMING · NO RESULTS YET — BRACKET STRUCTURE READY (TBD)';
      return `<div class="bks-status-ribbon is-${esc(lc)}"><span>${msg}</span></div>`;
    }
    if (lc === 'finals_live' && tbdCount > 0) {
      return `<div class="bks-status-ribbon is-live"><span>● BRACKET IN PROGRESS · UPDATES LIVE ON SYNC (${tbdCount} TBD SLOTS REMAINING)</span></div>`;
    }
    return '';
  }

  /* =========================================================================
     MODE 1: BRACKET VIEW (Canonical Top 8 DE + Dynamic Top 16 / Top 32 — NO Top 64!)
     ========================================================================= */
  function renderTop8Bracket(hostEl, state, opts) {
    const bk = state.brackets || {};
    const top8 = state.top8 || {};
    const cut = normalizeBracketCut(bk.bracketCut || 8);
    const dispCut = resolveDisplayCutNum(bk);
    const side = bk.bracketSide || 'both';
    const tree = bk.bracketTree;

    // Use dynamic multi-round tree when user selects Top 16 / Top 32, a qualification phase (e.g. Top 16 -> Top 8 with no GF),
    // single-side focus, Single Elim, or Round Robin phase!
    const hasTreeSets = Boolean((tree?.winnersRounds?.length || 0) + (tree?.losersRounds?.length || 0) + (tree?.rrRounds?.length || 0));
    const isQualCutPhase = Boolean(tree && hasTreeSets && (tree.advancesToPhaseName || tree.hasGrandFinal === false));
    const useDynamic = Boolean(tree) && (
      cut > 8
      || isQualCutPhase
      || side !== 'both'
      || tree.type === 'round-robin'
      || tree.type === 'single-elim'
    );
    if (useDynamic) {
      if (tree.type === 'round-robin') return renderRoundRobinSchedule(hostEl, tree, state, opts);
      const counts = countResolvedSlotsInTree(tree);
      const banner = buildLifecycleBannerHtml(bk, counts.resolved, counts.tbd);
      const advTxt = tree.advancesToPhaseName ? ` → ${tree.advancesToPhaseName.toUpperCase()}` : '';
      renderDynamicBracketTree(hostEl, tree, state, opts, {
        sideFilter: side,
        applyTop8Overrides: !isQualCutPhase,
        isPool: false,
        winTitle: tree.advancesToPhaseName
          ? `▲ ${(tree.phaseName || `TOP ${dispCut}`).toUpperCase()} · WINNERS${advTxt}`
          : `▲ TOP ${dispCut} · WINNERS BRACKET${tree.phaseName ? ` (${tree.phaseName.toUpperCase()})` : ''}`,
        losTitle: tree.advancesToPhaseName
          ? `▼ ${(tree.phaseName || `TOP ${dispCut}`).toUpperCase()} · LOSERS${advTxt}`
          : `▼ TOP ${dispCut} · LOSERS BRACKET`
      });
      if (banner) hostEl.insertAdjacentHTML('afterbegin', banner);
      return;
    }

    // Canonical Top 8 11-slot Double Elimination Layout (100% fits 1920x1080 edge-to-edge!)
    const T8E = global.FGC_TOP8_ENGINE;
    const slots = T8E ? T8E.resolveAllBracketSlots(top8) : (top8.sourceSlots || {});
    const counts = countResolvedSlotsInSlotsMap(slots);
    const banner = buildLifecycleBannerHtml(bk, counts.resolved, counts.tbd);

    const gfr = slots.gfr || { p1: emptyPlayer(), p2: emptyPlayer(), state: 'open' };
    const gfrHasData = Boolean((gfr.p1?.name && gfr.p1.name !== 'TBD') || (gfr.p2?.name && gfr.p2.name !== 'TBD') || gfr.state === 'active' || gfr.state === 'complete');
    const resetMode = bk.showGfReset || top8.showGfReset || 'auto';
    const showReset = resetMode === 'show' || (resetMode !== 'hide' && gfrHasData);

    const cardOpts = {
      ...opts,
      showFlags: bk.showFlags !== false,
      showIso: bk.showIso !== false,
      showSeeds: bk.showSeeds !== false,
      showSponsor: bk.showSponsors !== false && bk.showSponsor !== false,
      showOrigin: bk.showOrigin !== false
    };

    hostEl.innerHTML = `
      ${banner}
      <div class="bks-tree-wrap" id="bks-tree-wrap">
        <svg class="bks-svg-lines" id="bks-svg-lines" aria-hidden="true"></svg>

        <section class="bks-zone winners">
          <div class="bks-zone-tag">▲ WINNERS BRACKET${bk.bracketPhaseName ? ` · ${esc(bk.bracketPhaseName.toUpperCase())}` : ''}</div>
          <div class="bks-grid winners-cols ${showReset ? '' : 'no-reset'}">
            <div class="bks-col" style="--col-i:0">
              <div class="bks-col-head">Winners Semifinals</div>
              ${renderMatchCard('wsf1', slots.wsf1 || {}, cardOpts)}
              ${renderMatchCard('wsf2', slots.wsf2 || {}, cardOpts)}
            </div>
            <div class="bks-col" style="--col-i:1">
              <div class="bks-col-head">Winners Final</div>
              ${renderMatchCard('wf', slots.wf || {}, cardOpts)}
            </div>
            <div class="bks-col" style="--col-i:2">
              <div class="bks-col-head">Grand Final</div>
              ${renderMatchCard('gf', slots.gf || {}, { ...cardOpts, qualTag: '👑 CHAMPION' })}
            </div>
            ${showReset ? `
            <div class="bks-col" style="--col-i:3">
              <div class="bks-col-head">Grand Final Reset</div>
              ${renderMatchCard('gfr', slots.gfr || {}, { ...cardOpts, qualTag: '👑 CHAMPION' })}
            </div>` : ''}
          </div>
        </section>

        <section class="bks-zone losers">
          <div class="bks-zone-tag">▼ LOSERS BRACKET</div>
          <div class="bks-grid losers-cols">
            <div class="bks-col" style="--col-i:0">
              <div class="bks-col-head">Losers Round 1</div>
              ${renderMatchCard('lr1_1', slots.lr1_1 || {}, cardOpts)}
              ${renderMatchCard('lr1_2', slots.lr1_2 || {}, cardOpts)}
            </div>
            <div class="bks-col" style="--col-i:1">
              <div class="bks-col-head">Losers Quarterfinals</div>
              ${renderMatchCard('lqf1', slots.lqf1 || {}, cardOpts)}
              ${renderMatchCard('lqf2', slots.lqf2 || {}, cardOpts)}
            </div>
            <div class="bks-col" style="--col-i:2">
              <div class="bks-col-head">Losers Semifinal</div>
              ${renderMatchCard('lsf', slots.lsf || {}, cardOpts)}
            </div>
            <div class="bks-col" style="--col-i:3">
              <div class="bks-col-head">Losers Final</div>
              ${renderMatchCard('lf', slots.lf || {}, cardOpts)}
            </div>
          </div>
        </section>
      </div>`;

    const pairs = [
      ['wsf1', 'wf'], ['wsf2', 'wf'], ['wf', 'gf'],
      ['lr1_1', 'lqf1'], ['lr1_2', 'lqf2'],
      ['lqf1', 'lsf'], ['lqf2', 'lsf'], ['lsf', 'lf']
    ];
    if (showReset) pairs.push(['gf', 'gfr']);
    drawConnectors(hostEl, pairs, opts.connectorStyle || 'orthogonal');
    requestAnimationFrame(() => drawConnectors(hostEl, pairs, opts.connectorStyle || 'orthogonal'));
  }

  /* =========================================================================
     MODE 2: POOLS / GROUPS (All Pools Overview OR Focused Single Pool: RR Table+Matches / DE Tree!)
     ========================================================================= */
  function renderPoolsGroups(hostEl, state, opts) {
    const bk = state.brackets || {};
    const FLAGS_MAP = opts.FLAGS_MAP || global.FGC_FLAGS || {};
    const showFlags = bk.showFlags !== false;
    const showIso = bk.showIso !== false;
    const showSeeds = bk.showSeeds !== false;
    const showSponsor = bk.showSponsors !== false && bk.showSponsor !== false;
    const pools = Array.isArray(bk.pools) && bk.pools.length ? bk.pools : [];
    if (!pools.length) {
      hostEl.innerHTML = `<div class="bks-empty-msg">No pools loaded yet. Sync a tournament with Pools / Group Stage or click <b>⚡ Demo</b>.</div>`;
      return;
    }

    // Focused Single Pool Detail View (Round Robin Table + Matches OR Elimination Pool Tree!)
    if (bk.poolView === 'detail') {
      return renderPoolTree(hostEl, state, opts);
    }

    const perPage = Math.max(1, Number(bk.poolsPerPage || 4));
    const totalPages = Math.max(1, Math.ceil(pools.length / perPage));
    const pageIdx = Math.min(totalPages - 1, Math.max(0, Number(bk.poolsPage || 0)));
    const list = pools.slice(pageIdx * perPage, pageIdx * perPage + perPage);
    const cols = list.length === 1 ? 1 : list.length === 2 ? 2 : list.length === 3 ? 3 : list.length <= 4 ? 2 : 3;

    const firstPool = list[0] || pools[0];
    const phaseName = firstPool?.phaseName || firstPool?.subtitle || 'POOLS';
    const phaseFmt = firstPool?.formatLabel || (String(firstPool?.bracketType || '').toUpperCase() === 'ROUND_ROBIN' ? 'ROUND ROBIN' : (String(firstPool?.bracketType || '').toUpperCase() === 'DOUBLE_ELIMINATION' ? 'DOUBLE ELIMINATION' : (String(firstPool?.bracketType || '').toUpperCase() === 'SINGLE_ELIMINATION' ? 'SINGLE ELIMINATION' : 'UNVERIFIED FORMAT')));
    const allComplete = pools.every(p => String(p.status || '').toLowerCase() === 'complete');
    const anyLive = pools.some(p => String(p.status || '').toLowerCase() === 'live');
    const phaseRibbonTxt = `${phaseName.toUpperCase()} · FORMAT: ${phaseFmt} · ${pools.length} POOLS · ${allComplete ? '✓ FINAL' : anyLive ? '● IN PROGRESS (PROVISIONAL)' : '⏳ UPCOMING'}`;

    const fmtStatusPill = (p, qual) => {
      if (qual === 'winners') return 'WINNERS Q';
      if (qual === 'losers') return 'LOSERS Q';
      if (qual === 'qualified') return 'QUALIFIED';
      if (qual === 'provisional-qual') return 'PROV. Q';
      if (qual === 'alive') return 'PLAYING';
      return 'OUT';
    };

    hostEl.innerHTML = `
      <div class="bks-pools-wrap">
        <div class="bks-status-ribbon is-${allComplete ? 'completed' : anyLive ? 'live' : 'upcoming'}"><span>${esc(phaseRibbonTxt)}</span></div>
        <div class="bks-pools-grid cols-${cols} count-${list.length}">
          ${list.map((pool, pi) => {
      const isSel = opts.isPreview && opts.selectedPoolId === pool.id;
      const status = String(pool.status || 'live').toLowerCase();
      const stLabel = status === 'complete' ? '✓ FINAL' : status === 'upcoming' ? '⏳ UPCOMING' : '● LIVE · PROVISIONAL';
      const advW = Number(pool.advanceWinners ?? 1);
      const advL = Number(pool.advanceLosers ?? 1);
      const rows = Array.isArray(pool.players) ? pool.players : [];
      const n = rows.length;
      const szCls = n <= 4 ? 'pool-sz-4' : n <= 6 ? 'pool-sz-6' : n <= 8 ? 'pool-sz-8' : 'pool-sz-many';
      const btRaw = String(pool.bracketType || '').toUpperCase();
      const isRR = pool.formatKind === 'round-robin' || pool.formatKind === 'swiss' || btRaw === 'ROUND_ROBIN' || btRaw === 'SWISS';
      const fmtShort = btRaw === 'ROUND_ROBIN' ? 'ROUND ROBIN' : btRaw === 'SWISS' ? 'SWISS' : btRaw === 'SINGLE_ELIMINATION' ? 'SINGLE ELIM' : (btRaw === 'DOUBLE_ELIMINATION' ? 'DOUBLE ELIM' : 'UNVERIFIED');
      const countBadge = `${fmtShort} · ${n}P`;

      return `
              <article class="bks-pool-card bks-anim-item ${szCls} ${isSel ? 'is-selected' : ''}" data-pool-id="${esc(pool.id)}" style="--col-i:${pi}">
                <header class="bks-pool-head">
                  <div class="bks-pool-title-wrap">
                    <span class="bks-pool-code">${esc(pool.name || `POOL ${pi + 1}`)}</span>
                    <span class="bks-pool-cnt">${esc(countBadge)}</span>
                    ${pool.subtitle ? `<span class="bks-pool-sub">${esc(pool.subtitle)}</span>` : ''}
                  </div>
                  <span class="bks-pool-status is-${esc(status)}">${stLabel}</span>
                </header>
                <div class="bks-pool-cols-hdr ${isRR ? 'has-diff' : ''}">
                  <span>#</span><span>PLAYER</span><span>W-L</span>${isRR ? '<span>±G</span>' : ''}<span>STATUS</span>
                </div>
                <div class="bks-pool-rows">
                  ${rows.length ? rows.map((p, ri) => {
        const rank = Number(p.rank || (ri + 1));
        const qual = p.status || (rank <= advW ? 'winners' : rank <= (advW + advL) ? 'losers' : 'out');
        const qualTxt = fmtStatusPill(p, qual);
        const sd = showSeeds ? cleanSeed(p.seed) : null;
        const diff = Number(p.gameDiff ?? 0);
        const diffTxt = diff > 0 ? `+${diff}` : String(diff);
        return `
                      <div class="bks-pool-row ${isRR ? 'has-diff' : ''} is-${esc(qual)}">
                        <span class="bks-pr-rank">${rank}</span>
                        <div class="bks-pr-player">
                          ${renderIsoFlag(p, FLAGS_MAP, showFlags, showIso)}
                          ${sd ? `<span class="bks-seed">#${sd}</span>` : ''}
                          <span class="bks-pr-name">
                            ${showSponsor && p.sponsor ? `<span class="bks-sp">${esc(p.sponsor)}</span>` : ''}
                            ${esc(p.name || `Player ${rank}`)}
                          </span>
                        </div>
                        <span class="bks-pr-wl">${Number(p.wins ?? 0)}-${Number(p.losses ?? 0)}</span>
                        ${isRR ? `<span class="bks-pr-diff ${diff > 0 ? 'is-pos' : diff < 0 ? 'is-neg' : ''}">${diffTxt}</span>` : ''}
                        <span class="bks-pr-pill is-${esc(qual)}">${qualTxt}</span>
                      </div>`;
      }).join('') : `<div class="bks-pool-empty">${pool.lazy ? 'Click this pool to load live standings & matches from Start.gg' : 'No entrants seeded yet'}</div>`}
                </div>
              </article>`;
    }).join('')}
        </div>
        ${totalPages > 1 ? `
        <div class="bks-page-strip">
          <span>POOLS PAGE ${pageIdx + 1} / ${totalPages} · ${pools.length} TOTAL POOLS</span>
          <div class="bks-page-dots">${Array.from({ length: totalPages }, (_, i) => `<i class="${i === pageIdx ? 'active' : ''}"></i>`).join('')}</div>
        </div>` : ''}
      </div>`;
  }

  /* =========================================================================
     MODE 3: ORDERED SINGLE-POOL TREE (DE / SE Bracket OR Round Robin Schedule!)
     ========================================================================= */
  function renderPoolTree(hostEl, state, opts) {
    const bk = state.brackets || {};
    const treeData = bk.poolTreeData;
    const poolTitle = bk.poolTreeTitle || treeData?.poolName || bk.activePoolName || 'POOL BRACKET';

    // Prefer real ordered poolTreeData from Start.gg / Challonge / Demo!
    if (treeData && (treeData.type === 'round-robin' || (treeData.winnersRounds && treeData.winnersRounds.length) || (treeData.losersRounds && treeData.losersRounds.length))) {
      if (treeData.type === 'round-robin') {
        return renderRoundRobinSchedule(hostEl, { ...treeData, poolName: poolTitle }, state, opts);
      }
      return renderDynamicBracketTree(hostEl, treeData, state, opts, {
        sideFilter: bk.bracketSide || 'both',
        applyTop8Overrides: false,
        isPool: true,
        winTitle: `▲ ${poolTitle.toUpperCase()} · WINNERS SIDE`,
        losTitle: `▼ ${poolTitle.toUpperCase()} · LOSERS SIDE`
      });
    }

    // Legacy fallback if user manually populated poolTreeSlots without poolTreeData
    const slots = bk.poolTreeSlots || {};
    const getM = (id, fb) => slots[id] || { id, roundText: fb, state: 'open', winnerSide: null, p1: emptyPlayer(), p2: emptyPlayer() };
    const cardOpts = {
      ...opts,
      showFlags: bk.showFlags !== false,
      showIso: bk.showIso !== false,
      showSeeds: bk.showSeeds !== false,
      showSponsor: bk.showSponsors !== false && bk.showSponsor !== false,
      showOrigin: bk.showOrigin !== false
    };

    hostEl.innerHTML = `
      <div class="bks-tree-wrap" id="bks-tree-wrap">
        <svg class="bks-svg-lines" id="bks-svg-lines" aria-hidden="true"></svg>

        <section class="bks-zone winners">
          <div class="bks-zone-tag">▲ ${esc(poolTitle)} · WINNERS SIDE</div>
          <div class="bks-grid winners-cols no-reset">
            <div class="bks-col compact-4" style="--col-i:0">
              <div class="bks-col-head">Pool Quarters</div>
              ${renderMatchCard('pqf1', getM('pqf1', 'POOL QF 1'), cardOpts)}
              ${renderMatchCard('pqf2', getM('pqf2', 'POOL QF 2'), cardOpts)}
              ${renderMatchCard('pqf3', getM('pqf3', 'POOL QF 3'), cardOpts)}
              ${renderMatchCard('pqf4', getM('pqf4', 'POOL QF 4'), cardOpts)}
            </div>
            <div class="bks-col" style="--col-i:1">
              <div class="bks-col-head">Pool Semifinals</div>
              ${renderMatchCard('psf1', getM('psf1', 'POOL SF 1'), cardOpts)}
              ${renderMatchCard('psf2', getM('psf2', 'POOL SF 2'), cardOpts)}
            </div>
            <div class="bks-col" style="--col-i:2">
              <div class="bks-col-head">Pool Winners Final</div>
              ${renderMatchCard('pwf', getM('pwf', 'POOL WINNERS FINAL'), { ...cardOpts, qualTag: '★ ADVANCES [W]' })}
            </div>
          </div>
        </section>

        <section class="bks-zone losers">
          <div class="bks-zone-tag">▼ POOL LOSERS SIDE</div>
          <div class="bks-grid losers-cols no-reset">
            <div class="bks-col" style="--col-i:0">
              <div class="bks-col-head">Pool Losers R1</div>
              ${renderMatchCard('plqf1', getM('plqf1', 'LOSERS R1 A'), cardOpts)}
              ${renderMatchCard('plqf2', getM('plqf2', 'LOSERS R1 B'), cardOpts)}
            </div>
            <div class="bks-col" style="--col-i:1">
              <div class="bks-col-head">Pool Losers Semi</div>
              ${renderMatchCard('plsf', getM('plsf', 'POOL LOSERS SEMI'), cardOpts)}
            </div>
            <div class="bks-col" style="--col-i:2">
              <div class="bks-col-head">Pool Losers Final</div>
              ${renderMatchCard('plf', getM('plf', 'POOL LOSERS FINAL'), { ...cardOpts, qualTag: '★ ADVANCES [L]' })}
            </div>
          </div>
        </section>
      </div>`;

    const pairs = [
      ['pqf1', 'psf1'], ['pqf2', 'psf1'], ['pqf3', 'psf2'], ['pqf4', 'psf2'],
      ['psf1', 'pwf'], ['psf2', 'pwf'],
      ['plqf1', 'plsf'], ['plqf2', 'plsf'], ['plsf', 'plf']
    ];
    drawConnectors(hostEl, pairs, opts.connectorStyle || 'orthogonal');
    requestAnimationFrame(() => drawConnectors(hostEl, pairs, opts.connectorStyle || 'orthogonal'));
  }

  /* =========================================================================
     MODE 4: BROADCAST STANDINGS LEADERBOARD (Selectable Top 8 / 16 / 32 / 64 · Pages or Scrollable!)
     ========================================================================= */
  function renderTop16Table(hostEl, state, opts) {
    const bk = state.brackets || {};
    const FLAGS_MAP = opts.FLAGS_MAP || global.FGC_FLAGS || {};
    const showFlags = bk.showFlags !== false;
    const showIso = bk.showIso !== false;
    const showSeeds = bk.showSeeds !== false;
    const showSponsor = bk.showSponsors !== false && bk.showSponsor !== false;

    const cut = Math.max(8, Math.min(64, Number(bk.standingsCut || 16)));
    const layout = bk.standingsLayout === 'scroll' ? 'scroll' : 'pages';
    const allRows = Array.isArray(bk.top16Rows) ? bk.top16Rows.slice(0, cut) : [];
    if (!allRows.length) {
      hostEl.innerHTML = `<div class="bks-empty-msg">No standings loaded yet. Sync tournament data and click <b>Apply Standings</b>.</div>`;
      return;
    }

    const lcState = String(bk.lifecycleState || '').toLowerCase();
    const isFinalStandings = bk.standingsStatus === 'final' || lcState === 'completed';
    const stBannerCls = isFinalStandings ? 'is-final' : (lcState === 'upcoming' ? 'is-upcoming' : 'is-provisional');
    const stBannerTxt = isFinalStandings
      ? `✓ OFFICIAL FINAL STANDINGS · TOP ${Math.min(cut, allRows.length)}`
      : lcState === 'upcoming'
        ? `⏳ PROVISIONAL SEEDING ORDER · TOURNAMENT UPCOMING (0 RESULTS YET)`
        : `● PROVISIONAL STANDINGS · TOURNAMENT IN PROGRESS (SUBJECT TO CHANGE)`;
    const statusRibbon = `<div class="bks-status-ribbon ${stBannerCls}"><span>${stBannerTxt}</span></div>`;

    const renderRow = (p, globalIdx, animIdx) => {
      const rankNum = p.place || (globalIdx + 1);
      const rankTxt = formatOrdinal(rankNum);
      let st = String(p.status || (rankNum <= 4 ? 'winners' : rankNum <= 8 ? 'losers' : 'out')).toLowerCase();
      if (isFinalStandings && rankNum === 1) st = 'winners';
      const stTxt = st === 'winners' ? (rankNum === 1 ? '👑 1ST' : 'WINNERS') : st === 'losers' ? 'LOSERS' : (st === 'alive' || st === 'in') ? 'ACTIVE' : 'OUT';
      const sd = showSeeds ? cleanSeed(p.seed) : null;
      const hasWl = (p.record && String(p.record).trim()) || (p.wins != null && p.losses != null);
      const wlTxt = (p.record && String(p.record).trim()) ? String(p.record).trim() : (hasWl ? `${Number(p.wins ?? 0)}-${Number(p.losses ?? 0)}` : '');

      return `
        <div class="bks-t16-row bks-anim-item is-${esc(st)} ${rankNum === 1 ? 'is-champ' : ''}" style="--col-i:${animIdx}">
          <span class="bks-t16-rank">${esc(rankTxt)}</span>
          ${renderIsoFlag(p, FLAGS_MAP, showFlags, showIso)}
          ${sd ? `<span class="bks-seed">#${sd}</span>` : ''}
          <div class="bks-t16-info">
            <div class="bks-t16-name">
              ${showSponsor && p.sponsor ? `<span class="bks-sp">${esc(p.sponsor)}</span>` : ''}
              ${esc(p.name || `PLAYER ${globalIdx + 1}`)}
            </div>
            ${p.character ? `<div class="bks-t16-char">${esc(p.character)}</div>` : ''}
          </div>
          ${wlTxt ? `<span class="bks-pr-wl">${esc(wlTxt)}</span>` : ''}
          <span class="bks-pr-pill is-${esc(st)}">${stTxt}</span>
        </div>`;
    };

    const renderCol = (list, startOffset, title) => `
      <div class="bks-standings-col">
        <div class="bks-col-head" style="text-align:left;padding:6px 12px;">${esc(title)}</div>
        ${list.map((p, idx) => renderRow(p, startOffset + idx, idx)).join('')}
      </div>`;

    // SCROLLABLE HUD MODE (Shows all 8 / 16 / 32 / 64 players in a smooth scrollable 2-column viewport!)
    if (layout === 'scroll' && allRows.length > 16) {
      const half = Math.ceil(allRows.length / 2);
      const left = allRows.slice(0, half);
      const right = allRows.slice(half);
      const autoScrollCls = (!opts.isPreview && !opts.isExport) ? 'is-auto-scroll' : '';
      hostEl.innerHTML = `
        ${statusRibbon}
        <div class="bks-standings-scroll-wrap ${autoScrollCls}" id="bks-standings-scroll">
          <div class="bks-t16-grid is-scroll-grid">
            ${renderCol(left, 0, `TOP ${cut} STANDINGS · #1 – #${half}`)}
            ${renderCol(right, half, `TOP ${cut} STANDINGS · #${half + 1} – #${allRows.length}`)}
          </div>
        </div>`;
      return;
    }

    // TOP 8 SPOTLIGHT (4 + 4 giant ultra-legible broadcast cards!)
    if (cut <= 8 || allRows.length <= 8) {
      const top4 = allRows.slice(0, 4);
      const bot4 = allRows.slice(4, 8);
      hostEl.innerHTML = `
        ${statusRibbon}
        <div class="bks-t16-grid is-top8-cut">
          ${renderCol(top4, 0, 'TOP 4 — PODIUM & FINALS (1ST – 4TH)')}
          ${bot4.length ? renderCol(bot4, 4, 'TOP 8 — FINALISTS (5TH – 8TH)') : ''}
        </div>`;
      return;
    }

    // PAGINATED BROADCAST VIEW (16 players per page -> 1 page for Top 16, 2 pages for Top 32, 4 pages for Top 64!)
    const perPage = 16;
    const totalPages = Math.max(1, Math.ceil(allRows.length / perPage));
    const pageIdx = Math.min(totalPages - 1, Math.max(0, Number(bk.standingsPage || 0)));
    const start = pageIdx * perPage;
    const pageRows = allRows.slice(start, start + perPage);
    const left = pageRows.slice(0, 8);
    const right = pageRows.slice(8, 16);

    const leftLabel = start === 0
      ? 'TOP 8 — FINALS & CONTENDERS (1ST – 8TH)'
      : `TOP ${cut} STANDINGS (#${start + 1} – #${start + left.length})`;
    const rightLabel = start === 0
      ? 'TOP 16 — ELIMINATION CUT (9TH – 16TH)'
      : `TOP ${cut} STANDINGS (#${start + 9} – #${start + pageRows.length})`;

    hostEl.innerHTML = `
      <div class="bks-standings-wrap">
        ${statusRibbon}
        <div class="bks-t16-grid">
          ${renderCol(left, start, leftLabel)}
          ${right.length ? renderCol(right, start + 8, rightLabel) : ''}
        </div>
        ${totalPages > 1 ? `
        <div class="bks-page-strip">
          <span>TOP ${cut} STANDINGS · PAGE ${pageIdx + 1} / ${totalPages} (${allRows.length} PLAYERS)</span>
          <div class="bks-page-dots">${Array.from({ length: totalPages }, (_, i) => `<i class="${i === pageIdx ? 'active' : ''}"></i>`).join('')}</div>
        </div>` : ''}
      </div>`;
  }

  /* =========================================================================
     MODE 5: ENTRANTS / TOURNAMENT ROSTER (Unlimited: 16..512+ · Multi-Column · Static or Smooth Auto-Scroll!)
     ========================================================================= */
  function filterAndSortEntrants(rawList, bk) {
    const seen = new Set();
    const deduped = [];
    for (const raw of (Array.isArray(rawList) ? rawList : [])) {
      if (!raw) continue;
      const name = String(raw.name || '').trim();
      const eid = raw.entrantId != null && String(raw.entrantId).trim() !== '' ? String(raw.entrantId).trim() : '';
      if (!eid && !name) continue;
      const key = eid ? `id:${eid}` : `nm:${normTxt(name)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      deduped.push(raw);
    }

    const totalAll = deduped.length;
    const poolFilter = normTxt(bk.rosterFilterPool || '');
    const statusFilter = normTxt(bk.rosterFilterStatus || 'all');
    const q = normTxt(bk.rosterSearch || '');

    let list = deduped;
    if (poolFilter) {
      list = list.filter(e => normTxt(e.poolName || '') === poolFilter || normTxt(e.poolId || '') === poolFilter);
    }
    if (statusFilter && statusFilter !== 'all') {
      list = list.filter(e => {
        const st = normTxt(e.status || 'pending');
        if (statusFilter === 'active') return st === 'active' || st === 'winners' || st === 'losers' || st === 'alive';
        if (statusFilter === 'eliminated') return st === 'eliminated' || st === 'out' || st === 'dq';
        return st === statusFilter;
      });
    }
    if (q) {
      list = list.filter(e => {
        const hay = normTxt(`${e.sponsor || ''} ${e.name || ''} ${e.poolName || ''} ${e.flag || ''} ${e.handle || ''}`);
        return hay.includes(q);
      });
    }

    const sortKey = String(bk.rosterSort || 'seed').toLowerCase();
    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortKey === 'name') {
        return String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' });
      }
      if (sortKey === 'pool') {
        const pa = String(a.poolName || 'ZZZ');
        const pb = String(b.poolName || 'ZZZ');
        const cmp = pa.localeCompare(pb, undefined, { numeric: true, sensitivity: 'base' });
        if (cmp !== 0) return cmp;
      }
      if (sortKey === 'placement') {
        const ra = a.placement != null ? Number(a.placement) : 999999;
        const rb = b.placement != null ? Number(b.placement) : 999999;
        if (ra !== rb) return ra - rb;
      }
      const sa = cleanSeed(a.seed ?? a.initialSeed) ?? 999999;
      const sb = cleanSeed(b.seed ?? b.initialSeed) ?? 999999;
      if (sa !== sb) return sa - sb;
      return String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' });
    });

    return { totalAll, list: sorted };
  }

  function resolveRosterColumns(rawCols, count, compact) {
    const n = Number(rawCols);
    if (Number.isInteger(n) && n >= 2 && n <= 6) return n;
    // Smart broadcast Auto columns for 1920x1080
    if (count <= 16) return 2;
    if (count <= 32) return 3;
    if (count <= 64) return 4;
    return compact ? 5 : 4;
  }

  function renderEntrantsRoster(hostEl, state, opts) {
    const bk = state.brackets || {};
    const FLAGS_MAP = opts.FLAGS_MAP || global.FGC_FLAGS || {};
    const showFlags = bk.showFlags !== false;
    const showIso = bk.showIso !== false;
    const showSponsor = bk.showSponsors !== false && bk.showSponsor !== false;
    const showSeed = bk.rosterShowSeed !== false && bk.showSeeds !== false;
    const showPool = bk.rosterShowPool !== false;
    const showStatus = bk.rosterShowStatus !== false;
    const showPlacement = Boolean(bk.rosterShowPlacement);
    const compact = Boolean(bk.rosterCompact);

    const { totalAll, list } = filterAndSortEntrants(bk.entrants || [], bk);
    if (!totalAll) {
      hostEl.innerHTML = `<div class="bks-empty-msg">No entrants loaded yet. Press <b>🔄 Sync Data</b> and click <b>Apply Roster</b> (or load Demo Roster) to display all participants.</div>`;
      return { totalAll: 0, totalRendered: 0, cols: 4 };
    }

    const cols = resolveRosterColumns(bk.rosterColumns, list.length, compact);
    const tierCls = compact
      ? 'roster-tier-xs'
      : list.length <= 16
        ? 'roster-tier-lg'
        : list.length <= 32
          ? 'roster-tier-md'
          : list.length <= 64
            ? 'roster-tier-sm'
            : 'roster-tier-xs';

    const lcState = String(bk.lifecycleState || '').toLowerCase();
    const lcBadgeMap = {
      upcoming: { cls: 'is-upcoming', txt: '⏳ UPCOMING' },
      pools_live: { cls: 'is-provisional', txt: '● POOLS LIVE' },
      finals_live: { cls: 'is-live', txt: '● FINALS LIVE' },
      completed: { cls: 'is-final', txt: '✓ COMPLETED' }
    };
    const lcInfo = lcBadgeMap[lcState] || null;
    const sortLabelMap = { seed: 'SEED', name: 'A–Z', pool: 'POOL', placement: 'RANK' };
    const sortLbl = sortLabelMap[String(bk.rosterSort || 'seed').toLowerCase()] || 'SEED';
    const isFiltered = list.length !== totalAll;
    const countTxt = isFiltered ? `SHOWING ${list.length} / ${totalAll} ENTRANTS` : `${totalAll} REGISTERED ENTRANTS`;

    const statusLabel = (rawSt) => {
      const s = normTxt(rawSt || 'pending');
      if (s === 'winners') return { cls: 'is-winners', txt: 'WINNERS' };
      if (s === 'losers') return { cls: 'is-losers', txt: 'LOSERS' };
      if (s === 'active' || s === 'alive') return { cls: 'is-alive', txt: 'LIVE' };
      if (s === 'eliminated' || s === 'out') return { cls: 'is-out', txt: 'OUT' };
      if (s === 'dq') return { cls: 'is-dq', txt: 'DQ' };
      return { cls: 'is-pending', txt: 'READY' };
    };

    const cardsHtml = list.length
      ? list.map((e, idx) => {
        const sd = showSeed ? cleanSeed(e.seed ?? e.initialSeed) : null;
        const stMeta = statusLabel(e.status);
        const plTxt = showPlacement && e.placement != null ? formatOrdinal(e.placement) : '';
        const poolTxt = showPool && e.poolName ? String(e.poolName).replace(/^POOL\s+/i, 'P·') : '';
        const eidAttr = e.entrantId ? ` data-entrant-id="${esc(e.entrantId)}"` : '';
        return `
          <div class="bks-roster-card ${stMeta.cls}" data-entrant-index="${idx}"${eidAttr}>
            ${sd ? `<span class="bks-rc-seed">#${sd}</span>` : `<span class="bks-rc-seed is-idx">${idx + 1}</span>`}
            ${renderIsoFlag(e, FLAGS_MAP, showFlags, showIso)}
            <div class="bks-rc-name-wrap">
              ${showSponsor && e.sponsor ? `<span class="bks-sp">${esc(e.sponsor)}</span>` : ''}
              <span class="bks-rc-name">${esc(e.name || `PLAYER ${idx + 1}`)}</span>
            </div>
            <div class="bks-rc-meta">
              ${plTxt ? `<span class="bks-rc-place">${esc(plTxt)}</span>` : ''}
              ${poolTxt ? `<span class="bks-rc-pool">${esc(poolTxt)}</span>` : ''}
              ${showStatus ? `<span class="bks-rc-status ${stMeta.cls}">${stMeta.txt}</span>` : ''}
            </div>
          </div>`;
      }).join('')
      : `<div class="bks-empty-msg" style="grid-column:1/-1;">No entrants match the active search or filter.</div>`;

    hostEl.innerHTML = `
      <div class="bks-roster-wrap ${tierCls}" data-roster-total="${list.length}" data-roster-cols="${cols}">
        <div class="bks-roster-meta-bar">
          <div class="bks-roster-meta-left">
            <span class="bks-roster-count-pill">👥 ${esc(countTxt)}</span>
            <span class="bks-roster-chip">SORT: ${esc(sortLbl)}</span>
            ${bk.rosterFilterPool ? `<span class="bks-roster-chip">POOL: ${esc(bk.rosterFilterPool)}</span>` : ''}
            ${bk.rosterFilterStatus && bk.rosterFilterStatus !== 'all' ? `<span class="bks-roster-chip">FILTER: ${esc(String(bk.rosterFilterStatus).toUpperCase())}</span>` : ''}
            ${lcInfo ? `<span class="bks-roster-chip ${lcInfo.cls}">${lcInfo.txt}</span>` : ''}
          </div>
          <div class="bks-roster-meta-right">
            <span class="bks-roster-progress" id="bks-roster-progress">STATIC VIEW</span>
          </div>
        </div>
        <div class="bks-roster-viewport" id="bks-roster-viewport">
          <div class="bks-roster-track" id="bks-roster-track">
            <div class="bks-roster-grid cols-${cols}" id="bks-roster-grid">
              ${cardsHtml}
            </div>
          </div>
        </div>
      </div>`;

    return { totalAll, totalRendered: list.length, cols };
  }

  function renderBracketsStage(hostEl, state, opts = {}) {
    if (!hostEl) return;
    const mode = opts.forcedMode || state?.brackets?.mode || 'top8-de';
    if (mode === 'pools-groups') return renderPoolsGroups(hostEl, state, opts);
    if (mode === 'pool-tree') return renderPoolTree(hostEl, state, opts);
    if (mode === 'top16-table') return renderTop16Table(hostEl, state, opts);
    if (mode === 'entrants') return renderEntrantsRoster(hostEl, state, opts);
    return renderTop8Bracket(hostEl, state, opts);
  }

  global.FGC_BRACKETS_ENGINE = {
    POOL_TREE_SLOTS,
    normalizeBracketCut,
    resolveDisplayCutNum,
    filterAndSortEntrants,
    renderBracketsStage,
    renderDynamicBracketTree,
    renderEntrantsRoster,
    drawConnectors
  };
})(typeof window !== 'undefined' ? window : globalThis);
