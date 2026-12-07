/**
 * FGC Open Scorebars — TEAM BATTLE MODE Control Panel Controller (Rework v2.8.1)
 * Shared single source of truth across Scorebars, Round Control, AND VS Splash:
 *   - Persisted in Layer 1 (data/team-battle.json via /api/team-battle/*)
 *   - 100% Real-Time Live OBS Sync across Scorebars & VS Splash (zero Publish buttons)
 *   - Adapts ALL 48 existing VS Splash Designs + 6 dedicated Team Battle architectures
 *   - Animated Team Flag Backdrop (5 layouts, Fade In/Out/Both/Static/Off, independent Team A & B)
 *   - Real Card Scale, Geometry & Direct Drag-and-Drop on Preview
 *   - Global Custom PC Fonts (.TTF/.OTF/.WOFF/.WOFF2 upload + Local PC font detection + per-element typography)
 *   - Dedicated Scorebars Submenu (#tab-tb-scoreboard) with 6 structured categories & 7 Anchors (incl. Bottom Center)
 *   - Round Control operational integration (#rc-tb-box): Plaque Show/Hide + Auto/Manual Team Match Point
 *   - Zero blocking dialogs (no window.prompt / window.confirm — OBS Dock CEF safe)
 */
(() => {
  'use strict';

  const P = window.__FGC_PANEL__;
  if (!P) return;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const isEs = () => window.FGC_I18N?.getLang?.() === 'es';
  const L = (en, es) => (isEs() ? es : en);

  const BASE_FONT_LIST = [
    'Russo One', 'Oswald', 'Barlow Condensed', 'Anton', 'Orbitron',
    'Chakra Petch', 'Black Ops One', 'Bebas Neue', 'Teko', 'Montserrat', 'Exo 2', 'Rajdhani', 'Cinzel'
  ];

  let tbState = null;
  let sbPreviewTb = false;
  let sbInitHydrated = false;
  let vsPreviewTb = false;
  let activeSubTab = 'match';       // 'match' | 'teams' | 'history' | 'style'
  let activeStyleSub = 'theme';     // 'theme' | 'flagbg' | 'geometry' | 'typography' | 'mp-presets'
  let activeElemPosKey = 'header';  // 'header' | 'teamA' | 'teamB' | 'score' | 'cardsA' | 'cardsB' | 'footer'
  let activeTextKey = 'teamA';      // 'teamA' | 'teamB' | 'players' | 'scores' | 'header' | 'vs'
  let designCatFilter = 'all';      // 'all' | 'national' | 'regional' | 'crew'
  let advanceMode = 'next-order';   // 'next-order' | 'winner-stays' | 'keep'
  let editingHistoryId = '';
  let editingPlayerKey = '';
  let subbingPlayerKey = '';
  let selectedCanvasEl = '';
  let armedConfirmKey = '';
  let armedConfirmTimer = null;
  let lastFontCheckMsg = null;      // { ok: boolean, family: string }
  const addModeByTeam = { teamA: 'manual', teamB: 'manual' };      // 'manual' | 'db'
  const dbSearchByTeam = { teamA: '', teamB: '' };
  const dbFilterByTeam = { teamA: 'all', teamB: 'all' };           // 'all' | 'region' | 'flag'
  const selectedDbDraftByTeam = { teamA: null, teamB: null };
  let editSelectedDbDraft = null;
  let subSelectedDbDraft = null;
  let floatPopCtx = null; // { kind: 'player'|'char', mode: 'add'|'edit'|'sub'|'am', teamKey, pid, side, inputEl }
  let floatPopOpenedAt = 0;
  const amArtUiPref = { A: 'character', B: 'character' };

  const normKey = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const getPlayersDbList = () => Array.isArray(P.getPlayersDb?.()) ? P.getPlayersDb() : [];
  const getActiveCharList = () => Array.isArray(P.getActiveCharacters?.()) ? P.getActiveCharacters() : [];

  function formatAvatarSrc(raw) {
    const u = String(raw || '').trim();
    if (!u) return '';
    if (/^https?:\/\//i.test(u) && P.isHttp) return `/api/avatar-proxy?url=${encodeURIComponent(u)}`;
    return u;
  }

  function filterDbPlayers(teamKey, query, filterMode = 'all') {
    const db = getPlayersDbList();
    const team = tbState?.[teamKey] || {};
    const q = normKey(query);
    return db.filter(p => {
      if (!p || !p.name) return false;
      if (filterMode === 'region' && team.region) {
        if (String(p.region || '').toUpperCase() !== String(team.region).toUpperCase()) return false;
      } else if (filterMode === 'flag' && team.flag) {
        if (String(p.flag || '').toUpperCase() !== String(team.flag).toUpperCase()) return false;
      }
      if (!q) return true;
      const hay = normKey(`${p.name} ${p.sponsor || ''} ${p.flag || ''} ${p.region || ''} ${p.character || ''}`);
      return hay.includes(q);
    });
  }

  function buildDbPlayerRowsHtml(teamKey, list, mode = 'db') {
    const rosterNames = new Set((tbState?.[teamKey]?.roster || []).map(p => normKey(p.name)));
    const flags = window.FGC_FLAGS || {};
    if (!list.length) {
      return `<div style="font-size:10.5px;color:var(--muted);padding:8px;text-align:center;">${L('No matching players in database.', 'No hay jugadores coincidentes en la base de datos.')}</div>`;
    }
    const isFloat = mode === 'add' || mode === 'edit' || mode === 'sub' || mode === 'am';
    return list.slice(0, 60).map(p => {
      const inRoster = rosterNames.has(normKey(p.name));
      const f1 = p.flag && flags[String(p.flag).toUpperCase()]?.svg ? flags[String(p.flag).toUpperCase()].svg : '';
      const f2 = p.region && flags[String(p.region).toUpperCase()]?.svg ? flags[String(p.region).toUpperCase()].svg : '';
      const flagsHtml = (f1 || f2) ? `<span class="tb-db-flags">${f1}${f2}</span>` : '';
      const avSrc = formatAvatarSrc(p.avatar);
      const avHtml = avSrc ? `<img class="tb-db-av" src="${esc(avSrc)}" alt="" loading="lazy" />` : '';
      const subParts = [p.character, [p.flag, p.region].filter(Boolean).join(' / ')].filter(Boolean).join(' · ');
      const infoAct = isFloat
        ? `data-tb-fp-player="${esc(p.name)}"`
        : `data-tb-act="add-db-player" data-team="${teamKey}" data-db-name="${esc(p.name)}"`;
      let rightHtml = '';
      if (mode === 'db' || mode === 'add') {
        rightHtml = inRoster
          ? `<span class="tb-db-added-pill">✓ ${L('In team', 'En equipo')}</span>`
          : `<button type="button" class="primary" ${mode === 'add' ? `data-tb-fp-add="${esc(p.name)}"` : `data-tb-act="add-db-player" data-team="${teamKey}" data-db-name="${esc(p.name)}"`} style="font-size:10px;padding:3px 8px;flex-shrink:0;">+ ${mode === 'add' ? '' : L('Add', 'Añadir')}</button>`;
      } else {
        rightHtml = `<span style="font-size:10px;color:#93c5fd;font-weight:800;flex-shrink:0;">${L('Select', 'Elegir')}</span>`;
      }
      return `
        <div class="tb-db-row">
          <div class="tb-db-row-info" ${infoAct} title="${isFloat ? L('Click to fill fields', 'Clic para rellenar los campos') : L('Click to add to team', 'Clic para añadir al equipo')}">
            ${avHtml}${flagsHtml}
            <div class="tb-db-meta">
              <div class="tb-db-name">${p.sponsor ? `<span style="color:#fde047;">${esc(p.sponsor)}</span> ` : ''}${esc(p.name)}</div>
              ${subParts ? `<div class="tb-db-sub">${esc(subParts)}</div>` : ''}
            </div>
          </div>
          ${rightHtml}
        </div>
      `;
    }).join('');
  }

  function ensureFloatPopover() {
    let pop = document.getElementById('tb-float-popover');
    if (pop) return pop;
    pop = document.createElement('div');
    pop.id = 'tb-float-popover';
    pop.className = 'tb-float-popover';
    pop.addEventListener('mousedown', (ev) => {
      // Keep focus / prevent premature blur before click fires
      ev.preventDefault();
    });
    pop.addEventListener('click', async (ev) => {
      if (!floatPopCtx) return;
      const ctx = floatPopCtx;

      // 1. Instant-add DB player from Add-Player popover
      const addBtn = ev.target.closest('[data-tb-fp-add]');
      if (addBtn) {
        const name = addBtn.dataset.tbFpAdd;
        const found = getPlayersDbList().find(p => p.name === name);
        if (found) {
          closeAllAddPopovers();
          try {
            await apiPost('/api/team-battle/roster/add', {
              teamKey: ctx.teamKey,
              player: {
                name: found.name,
                sponsor: found.sponsor || '',
                character: found.character || '',
                flag: found.flag || tbState?.[ctx.teamKey]?.flag || '',
                region: found.region || tbState?.[ctx.teamKey]?.region || '',
                avatar: found.avatar || ''
              }
            });
            P.toast?.(`➕ ${found.name} (${L('from DB', 'de BD')})`);
          } catch (err) {
            P.toast?.(`⚠️ ${err.message}`, true);
          }
        }
        return;
      }

      // 2. Fill DB player into Add / Edit / Substitute form
      const pickP = ev.target.closest('[data-tb-fp-player]');
      if (pickP) {
        const found = getPlayersDbList().find(p => p.name === pickP.dataset.tbFpPlayer);
        if (found && ctx.inputEl) {
          if (ctx.mode === 'add') {
            const card = ctx.inputEl.closest('.tb-team-editor');
            selectedDbDraftByTeam[ctx.teamKey] = found;
            const nInp = card?.querySelector(`[data-tb-add-name="${ctx.teamKey}"]`);
            const sInp = card?.querySelector(`[data-tb-add-sponsor="${ctx.teamKey}"]`);
            const cInp = card?.querySelector(`[data-tb-add-char="${ctx.teamKey}"]`);
            if (nInp) nInp.value = found.name || '';
            if (sInp) sInp.value = found.sponsor || '';
            if (cInp) cInp.value = found.character || '';
          } else if (ctx.mode === 'edit') {
            const row = ctx.inputEl.closest('.tb-roster-row');
            editSelectedDbDraft = found;
            const nInp = row?.querySelector('[data-tb-ep-name]');
            const sInp = row?.querySelector('[data-tb-ep-sponsor]');
            const cInp = row?.querySelector('[data-tb-ep-char]');
            const fBtn = row?.querySelector('[data-tb-act="pick-player-flag"]');
            if (nInp) nInp.value = found.name || '';
            if (sInp) sInp.value = found.sponsor || '';
            if (cInp) cInp.value = found.character || '';
            const flagLbl = [found.flag, found.region].filter(Boolean).join(' / ');
            if (fBtn && flagLbl) fBtn.textContent = `🏳️ ${L('Flag', 'Bandera')} (${flagLbl})`;
          } else if (ctx.mode === 'sub') {
            const row = ctx.inputEl.closest('.tb-roster-row');
            subSelectedDbDraft = found;
            const nInp = row?.querySelector('[data-tb-sub-name]');
            const cInp = row?.querySelector('[data-tb-sub-char]');
            if (nInp) nInp.value = found.name || '';
            if (cInp) cInp.value = found.character || '';
          } else if (ctx.mode === 'am' && ctx.pid) {
            closeAllAddPopovers();
            try {
              await apiPost('/api/team-battle/roster/update', {
                teamKey: ctx.teamKey,
                playerId: ctx.pid,
                patch: {
                  name: found.name || 'PLAYER',
                  sponsor: found.sponsor || '',
                  character: found.character || '',
                  flag: found.flag || tbState?.[ctx.teamKey]?.flag || '',
                  region: found.region || tbState?.[ctx.teamKey]?.region || '',
                  avatar: found.avatar || ''
                }
              });
              P.toast?.(`⚡ ${found.sponsor ? `[${found.sponsor}] ` : ''}${found.name}`);
            } catch (err) {
              P.toast?.(`⚠️ ${err.message}`, true);
            }
            return;
          }
        }
        closeAllAddPopovers();
        return;
      }

      // 3. Pick character (or clear) from Styled Dark Character Popover
      const pickC = ev.target.closest('[data-tb-fp-char]');
      if (pickC) {
        const pickedChar = pickC.dataset.tbFpChar || '';
        if (ctx.inputEl) {
          ctx.inputEl.value = pickedChar;
        }
        closeAllAddPopovers();
        if (ctx.mode === 'am' && ctx.pid) {
          const isB = ctx.side === 'B';
          amArtUiPref[isB ? 'B' : 'A'] = 'character';
          try {
            if (tbState?.style?.[isB ? 'amP2CustomArt' : 'amP1CustomArt']) {
              await apiPost('/api/team-battle/update', { style: { [isB ? 'amP2CustomArt' : 'amP1CustomArt']: '' } });
            }
            await apiPost('/api/team-battle/roster/update', {
              teamKey: ctx.teamKey,
              playerId: ctx.pid,
              patch: { character: pickedChar }
            });
          } catch (err) {
            P.toast?.(`⚠️ ${err.message}`, true);
          }
        }
        return;
      }

      // 4. Clear input & show full list
      const clearInpBtn = ev.target.closest('[data-tb-fp-clear-input]');
      if (clearInpBtn) {
        if (ctx.inputEl) {
          ctx.inputEl.value = '';
          if (ctx.kind === 'player') {
            openPlayerFloatPopover(ctx.inputEl, { mode: ctx.mode, teamKey: ctx.teamKey, pid: ctx.pid, side: ctx.side, showAll: true });
          } else {
            openCharFloatPopover(ctx.inputEl, ctx.teamKey, { mode: ctx.mode, pid: ctx.pid, side: ctx.side, showAll: true });
          }
        }
        return;
      }
    });
    document.body.appendChild(pop);
    return pop;
  }

  function positionFloatPopover(anchorEl, minWidth = 250, maxWidth = 440) {
    const pop = ensureFloatPopover();
    const r = anchorEl.getBoundingClientRect();
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const w = Math.min(vw - 20, Math.max(minWidth, Math.min(maxWidth, Math.round(r.width))));
    const left = Math.max(10, Math.min(vw - w - 10, Math.round(r.left)));
    const spaceBelow = vh - r.bottom - 12;
    const spaceAbove = r.top - 12;
    const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;
    const maxH = Math.max(150, Math.min(300, openUp ? spaceAbove - 6 : spaceBelow - 6));

    pop.style.width = `${w}px`;
    pop.style.left = `${left}px`;
    pop.style.maxHeight = `${maxH}px`;
    if (openUp) {
      pop.style.top = 'auto';
      pop.style.bottom = `${Math.round(vh - r.top + 5)}px`;
    } else {
      pop.style.bottom = 'auto';
      pop.style.top = `${Math.round(r.bottom + 5)}px`;
    }
    pop.classList.add('open');
    floatPopOpenedAt = Date.now();
  }

  function closeAllAddPopovers() {
    floatPopCtx = null;
    const pop = document.getElementById('tb-float-popover');
    if (pop) pop.classList.remove('open');
    document.querySelectorAll('.tb-add-popover.open').forEach(p => p.classList.remove('open'));
  }

  function openPlayerFloatPopover(inputEl, { mode = 'add', teamKey = 'teamA', pid = '', side = '', showAll = false } = {}) {
    if (!inputEl) return;
    const pop = ensureFloatPopover();
    const curVal = String(inputEl.value || '').trim();
    const query = showAll ? '' : curVal;
    const list = filterDbPlayers(teamKey, query, 'all');
    floatPopCtx = { kind: 'player', mode, teamKey, pid, side, inputEl };
    const hint = mode === 'add'
      ? L('Click = fill · + = instant add', 'Clic = rellenar · + = añadir')
      : L('Click to fill profile + flags', 'Clic para rellenar perfil y banderas');
    const clearBtn = (mode !== 'add' && curVal)
      ? `<button type="button" class="tb-fp-clear" data-tb-fp-clear-input="1" title="${L('Clear name to search', 'Limpiar para buscar')}">✕ ${L('Clear', 'Limpiar')}</button>`
      : '';
    const hdr = `<div class="tb-fp-head">
      <span>📋 ${L(`Players DB (${list.length})`, `Base de Datos (${list.length})`)}</span>
      <div style="display:flex;align-items:center;gap:6px;">
        <span class="tb-fp-hint">${hint}</span>
        ${clearBtn}
      </div>
    </div>`;
    pop.innerHTML = hdr + `<div class="tb-fp-body">${buildDbPlayerRowsHtml(teamKey, list, mode)}</div>`;
    positionFloatPopover(inputEl, 320, 440);
  }

  function openCharFloatPopover(inputEl, teamKey = 'teamA', { mode = 'char', pid = '', side = '', showAll = false } = {}) {
    if (!inputEl) return;
    const pop = ensureFloatPopover();
    const chars = getActiveCharList();
    const curVal = String(inputEl.value || '').trim();
    const curNorm = normKey(curVal);
    const q = showAll ? '' : curNorm;
    const filtered = q ? chars.filter(c => normKey(c).includes(q)) : chars;
    floatPopCtx = { kind: 'char', mode, teamKey, pid, side, inputEl };

    const clearBtn = curVal
      ? `<button type="button" class="tb-fp-clear" data-tb-fp-char="">✕ ${L('Clear', 'Limpiar')}</button>`
      : '';
    const hdr = `<div class="tb-fp-head">
      <span>🥊 ${L(`Characters (${filtered.length})`, `Personajes (${filtered.length})`)}</span>
      ${clearBtn}
    </div>`;
    const bodyHtml = filtered.length
      ? filtered.map(c => {
          const active = curNorm.length > 0 && normKey(c) === curNorm;
          return `<button type="button" class="tb-char-row ${active ? 'is-active' : ''}" data-tb-fp-char="${esc(c)}">
            <span>${esc(c)}</span>
            ${active ? '<span class="tb-char-chk">✓</span>' : ''}
          </button>`;
        }).join('')
      : `<div style="font-size:10.5px;color:var(--muted);padding:10px;text-align:center;">${L('No matching characters. You can still type any custom name.', 'Sin coincidencias. Puedes escribir cualquier nombre manualmente.')}</div>`;

    pop.innerHTML = hdr + `<div class="tb-fp-body tb-fp-chars">${bodyHtml}</div>`;
    positionFloatPopover(inputEl, 250, 340);
    const activeBtn = pop.querySelector('.tb-char-row.is-active');
    if (activeBtn) activeBtn.scrollIntoView({ block: 'nearest' });
  }

  function armConfirm(key) {
    if (armedConfirmKey === key) {
      armedConfirmKey = '';
      clearTimeout(armedConfirmTimer);
      return true;
    }
    armedConfirmKey = key;
    clearTimeout(armedConfirmTimer);
    armedConfirmTimer = setTimeout(() => {
      armedConfirmKey = '';
      renderAllMounts();
    }, 3500);
    renderAllMounts();
    return false;
  }

  async function apiPost(url, body = {}) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    if (data.teamBattle) {
      tbState = data.teamBattle;
      if (data.state && P.applyServerStateSnapshot) {
        P.applyServerStateSnapshot(data.state);
      } else {
        renderAllMounts();
        pushLocalPreviews();
      }
    }
    return data;
  }

  function computeLocalNextMatch(tb) {
    if (!tb || tb.status === 'completed') return null;
    const poolA = (tb.teamA?.roster || []).filter(p => p.status !== 'subbed');
    const poolB = (tb.teamB?.roster || []).filter(p => p.status !== 'subbed');
    if (!poolA.length || !poolB.length) return null;
    const curAId = tb.currentMatch?.playerAId || poolA[0]?.id || '';
    const curBId = tb.currentMatch?.playerBId || poolB[0]?.id || '';
    const ov = tb.nextMatchOverride || {};
    const pickNext = (pool, curId, ovId) => {
      if (ovId) {
        const hit = pool.find(p => p.id === ovId);
        if (hit) return { player: hit, index: pool.indexOf(hit), isOverride: true, isNew: hit.id !== curId };
      }
      const curIdx = pool.findIndex(p => p.id === curId);
      for (let i = Math.max(0, curIdx + 1); i < pool.length; i++) {
        if (pool[i].status === 'ready') return { player: pool[i], index: i, isOverride: false, isNew: true };
      }
      const anyReady = pool.findIndex(p => p.id !== curId && p.status === 'ready');
      if (anyReady >= 0) return { player: pool[anyReady], index: anyReady, isOverride: false, isNew: true };
      if (curIdx >= 0 && curIdx + 1 < pool.length) return { player: pool[curIdx + 1], index: curIdx + 1, isOverride: false, isNew: true };
      return null;
    };
    const nextA = pickNext(poolA, curAId, ov.playerAId);
    const nextB = pickNext(poolB, curBId, ov.playerBId);
    if (!nextA && !nextB) return null;
    const curAIdx = Math.max(0, poolA.findIndex(p => p.id === curAId));
    const curBIdx = Math.max(0, poolB.findIndex(p => p.id === curBId));
    const effA = nextA || { player: poolA[curAIdx], index: curAIdx, isOverride: false, isNew: false };
    const effB = nextB || { player: poolB[curBIdx], index: curBIdx, isOverride: false, isNew: false };
    const nextNum = Math.max(2, Number(tb.currentMatch?.matchNumber || 1) + 1);
    return {
      matchNumber: nextNum,
      roundLabel: `MATCH ${nextNum}`,
      format: tb.currentMatch?.format || tb.rules?.matchFormat || 'FT3',
      playerA: structuredClone(effA.player),
      playerB: structuredClone(effB.player),
      orderA: effA.index + 1,
      orderB: effB.index + 1,
      isNewA: effA.isNew,
      isNewB: effB.isNew,
      isOverride: Boolean(effA.isOverride || effB.isOverride),
      remainingA: poolA.filter(p => p.status === 'ready').length,
      remainingB: poolB.filter(p => p.status === 'ready').length
    };
  }

  function buildLocalSnapshot() {
    if (!tbState) return null;
    const cm = tbState.currentMatch || {};
    const pA = (tbState.teamA?.roster || []).find(p => p.id === cm.playerAId) || (tbState.teamA?.roster || [])[0] || {
      id: '', name: 'PLAYER A', sponsor: tbState.teamA?.abbr || '', flag: tbState.teamA?.flag || '', region: tbState.teamA?.region || '', character: '', avatar: ''
    };
    const pB = (tbState.teamB?.roster || []).find(p => p.id === cm.playerBId) || (tbState.teamB?.roster || [])[0] || {
      id: '', name: 'PLAYER B', sponsor: tbState.teamB?.abbr || '', flag: tbState.teamB?.flag || '', region: tbState.teamB?.region || '', character: '', avatar: ''
    };
    return {
      ...structuredClone(tbState),
      activePlayerA: structuredClone(pA),
      activePlayerB: structuredClone(pB),
      nextMatch: computeLocalNextMatch(tbState)
    };
  }

  function pushLocalPreviews() {
    P.pushPreviewConfig?.();
  }

  function transformScorebarPreviewState(baseState) {
    // CRITICAL: When Team Battle is OFF in Scorebars preview, ALWAYS force scorebarMode='normal'
    // so an older published state.json never leaks a ghost Team Battle plaque while disabled!
    if (!sbPreviewTb || !tbState) {
      if (baseState && baseState.scorebarMode === 'team-battle') {
        return { ...baseState, scorebarMode: 'normal' };
      }
      return baseState;
    }
    const snap = buildLocalSnapshot();
    // Preserve baseState.p1 / p2 / round / format directly so Preview === Live OBS 1:1
    // whether the operator types players in the Scorebar cockpit OR picks them from Team Battle!
    return {
      ...baseState,
      scorebarMode: 'team-battle',
      teamBattleLive: {
        ...(baseState.teamBattleLive || {}),
        scorebar: snap
      }
    };
  }

  function transformVsPreviewState(baseState) {
    if (!tbState) return baseState;
    const snap = buildLocalSnapshot();
    if (!vsPreviewTb) {
      if (baseState?.scorebarMode === 'team-battle') {
        return {
          ...baseState,
          teamBattleLive: {
            ...(baseState.teamBattleLive || {}),
            vs: snap
          }
        };
      }
      return baseState;
    }
    return {
      ...baseState,
      vs: {
        ...(baseState.vs || {}),
        viewMode: 'team-battle'
      },
      teamBattleLive: {
        ...(baseState.teamBattleLive || {}),
        vs: snap
      }
    };
  }

  function buildFontOptionsHtml(selectedVal, mode = 'theme') {
    const firstOpt = mode === 'inherit'
      ? ['inherit', L('— Inherit Global Font —', '— Heredar Fuente Global —')]
      : ['theme', L('— From Active Design —', '— Del Diseño Activo —')];
    const baseOpts = [firstOpt, ...BASE_FONT_LIST.map(f => [f, f])];
    const rawHtml = window.FGC_CUSTOM_FONTS?.buildSelectOptionsHtml
      ? window.FGC_CUSTOM_FONTS.buildSelectOptionsHtml(baseOpts)
      : baseOpts.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('');
    const selEsc = esc(String(selectedVal || firstOpt[0]));
    const replaced = rawHtml.replace(`value="${selEsc}"`, `value="${selEsc}" selected`);
    if (selectedVal && selectedVal !== firstOpt[0] && !replaced.includes('selected')) {
      return `${replaced}<option value="${selEsc}" selected>🖥️ ${esc(selectedVal)}</option>`;
    }
    return replaced;
  }

  function checkSystemFontAvailable(familyName) {
    const fam = String(familyName || '').trim().replace(/["']/g, '');
    if (!fam) return false;
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return true;
      const sample = 'mmmmmmmmmmlliWMQ1234567890@#%';
      const bases = ['monospace', 'serif', 'sans-serif'];
      for (const base of bases) {
        ctx.font = `72px ${base}`;
        const baseW = ctx.measureText(sample).width;
        ctx.font = `72px "${fam}", ${base}`;
        const testW = ctx.measureText(sample).width;
        if (Math.abs(testW - baseW) > 0.5) return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async function handleCustomFontUpload(autoApplyField = null) {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2';
    inp.onchange = async () => {
      const f = inp.files?.[0];
      if (!f) return;
      try {
        const reader = new FileReader();
        const dataUrl = await new Promise((resolve, reject) => {
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(f);
        });
        const res = await fetch('/api/fonts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'upload', filename: f.name, dataUrl })
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Font upload failed');
        if (Array.isArray(data.fonts)) window.FGC_CUSTOM_FONTS?.setFonts(data.fonts);
        const fontKey = data.font ? window.FGC_CUSTOM_FONTS?.getFontKey(data.font) : '';
        if (fontKey && autoApplyField) {
          if (autoApplyField === 'textCfg') {
            await apiPost('/api/team-battle/update', { style: { textCfg: { [activeTextKey]: { font: fontKey } } } });
          } else {
            await apiPost('/api/team-battle/update', { style: { [autoApplyField]: fontKey } });
          }
        }
        P.toast?.(`📁 ${L('PC Font uploaded & ready', 'Fuente del PC subida y lista')}: ${data.font?.name || f.name}`);
        renderAllMounts();
        pushLocalPreviews();
      } catch (err) {
        P.toast?.(`⚠️ ${err.message}`, true);
      }
    };
    inp.click();
  }

  async function handleAddSystemFont(familyRaw, autoApplyField = null) {
    const family = String(familyRaw || '').trim();
    if (!family) {
      P.toast?.(L('⚠️ Enter a local PC font name (e.g. Georgia, Impact, Segoe UI)', '⚠️ Escribe el nombre de una fuente instalada en tu PC (ej. Georgia, Impact, Segoe UI)'), true);
      return;
    }
    const available = checkSystemFontAvailable(family);
    lastFontCheckMsg = { ok: available, family };
    try {
      const res = await fetch('/api/fonts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add-system', family, name: family })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Failed to save system font');
      if (Array.isArray(data.fonts)) window.FGC_CUSTOM_FONTS?.setFonts(data.fonts);
      const fontKey = `sys:${family}`;
      if (autoApplyField === 'textCfg') {
        await apiPost('/api/team-battle/update', { style: { textCfg: { [activeTextKey]: { font: fontKey } } } });
      } else if (autoApplyField) {
        await apiPost('/api/team-battle/update', { style: { [autoApplyField]: fontKey } });
      } else {
        renderAllMounts();
      }
      if (!available) {
        P.toast?.(L(
          `⚠️ "${family}" was NOT detected on this PC — upload its .TTF/.OTF file for guaranteed rendering!`,
          `⚠️ "${family}" NO se detectó instalada en este PC — sube su archivo .TTF/.OTF para garantizar que se muestre.`
        ), true);
      } else {
        P.toast?.(`🖥️ ${L('System PC font ready', 'Fuente del sistema lista')}: ${family}`);
      }
    } catch (err) {
      P.toast?.(`⚠️ ${err.message}`, true);
    }
  }

  function syncScorebarModeButtons() {
    const ws = $('ws-scorebars');
    if (ws) ws.classList.toggle('tb-mode-active', sbPreviewTb);
    // Auto-show full 16:9 Scorebar preview when Team Battle plaque is active & sits at bottom/middle/corners so user ALWAYS sees it!
    if (sbPreviewTb && tbState?.style && tbState.style.scorebarVisible !== false) {
      const anc = tbState.style.scorebarAnchor || (tbState.style.scorebarPosition === 'bottom-strip' ? 'bottom-center' : 'bottom-center');
      if (!anc.startsWith('top')) {
        $('preview-wrap')?.classList.remove('cropped');
        $('btn-crop-hud')?.classList.remove('active-chip');
      }
    }
  }

  function syncVsSubModeBar() {
    const subBar = $('seg-vs-tb-submode');
    const sub = tbState?.style?.vsSubMode === 'active-match' ? 'active-match' : 'overview';
    if (subBar) {
      subBar.style.display = vsPreviewTb ? 'inline-flex' : 'none';
      subBar.querySelectorAll('button[data-tb-sub]').forEach(b => {
        b.classList.toggle('active-chip', b.dataset.tbSub === sub);
      });
    }
    const jumps = $('vs-tb-sel-jumps');
    if (jumps) {
      const wantMode = sub;
      if (jumps.dataset.amMode !== wantMode) {
        jumps.dataset.amMode = wantMode;
        if (sub === 'active-match') {
          jumps.innerHTML = `
            <button type="button" data-tb-jump="tb-backdrop">🖼️ ${L('Backdrop & 48 VS', 'Fondo y 48 VS')}</button>
            <button type="button" data-tb-jump="tb-header">🏆 ${L('Header', 'Cabecera')}</button>
            <button type="button" data-tb-jump="tb-score">📊 ${L('Team Score', 'Marcador')}</button>
            <button type="button" data-tb-jump="tb-am-p1">🧑 ${L('Fighter A', 'Luchador A')}</button>
            <button type="button" data-tb-jump="tb-am-p2">🧑 ${L('Fighter B', 'Luchador B')}</button>
            <button type="button" data-tb-jump="tb-am-plates">🏷️ ${L('Plates', 'Placas')}</button>
            <button type="button" data-tb-jump="tb-am-vs">⚔️ ${L('VS Center', 'Centro VS')}</button>
          `;
        } else {
          jumps.innerHTML = `
            <button type="button" data-tb-jump="tb-backdrop">🖼️ ${L('Backdrop & 48 VS', 'Fondo y 48 VS')}</button>
            <button type="button" data-tb-jump="tb-header">🏆 ${L('Header', 'Cabecera')}</button>
            <button type="button" data-tb-jump="tb-team-a">🛡️ ${L('Team A', 'Equipo A')}</button>
            <button type="button" data-tb-jump="tb-team-b">🛡️ ${L('Team B', 'Equipo B')}</button>
            <button type="button" data-tb-jump="tb-score">📊 ${L('Team Score', 'Marcador')}</button>
            <button type="button" data-tb-jump="tb-cards">🃏 ${L('Cards & Shapes', 'Tarjetas')}</button>
            <button type="button" data-tb-jump="tb-footer">📝 ${L('Footer', 'Pie')}</button>
          `;
        }
      }
      jumps.querySelectorAll('button[data-tb-jump]').forEach(b => {
        b.classList.toggle('active-chip', b.dataset.tbJump === selectedCanvasEl);
      });
    }
  }

  function setScorebarPreviewMode(isTb) {
    sbPreviewTb = Boolean(isTb);
    syncScorebarModeButtons();
    renderAllMounts();
    pushLocalPreviews();
  }

  function setVsPreviewMode(isTb) {
    vsPreviewTb = Boolean(isTb);
    syncVsSubModeBar();
    renderAllMounts();
    pushLocalPreviews();
  }

  function openSubTab(tabKey) {
    if (!['match', 'teams', 'history', 'style'].includes(tabKey)) return;
    activeSubTab = tabKey;
    renderAllMounts();
  }

  function openStyleSub(subKey) {
    if (!['active-match', 'theme', 'flagbg', 'geometry', 'typography', 'mp-presets'].includes(subKey)) return;
    if ($('ws-vs')?.classList.contains('active')) {
      const tbPaneBtn = $('vs-insp-tabs')?.querySelector('button[data-vspane="teambattle"]');
      if (tbPaneBtn && !tbPaneBtn.classList.contains('active-chip')) tbPaneBtn.click();
    }
    activeSubTab = 'style';
    activeStyleSub = subKey;
    renderAllMounts();
  }

  function openScoreboardStudio(sectionKey = '') {
    const btn = $('bottom-tabs')?.querySelector('button[data-tab="tb-scoreboard"]');
    btn?.click();
    renderScoreboardStudio();
    setTimeout(() => {
      const mount = $('tb-sb-studio-mount');
      const target = sectionKey ? mount?.querySelector(`[data-tb-sb-sec="${sectionKey}"]`) : mount;
      if (target) {
        if (sectionKey) {
          target.classList.remove('tb-box-pulse');
          void target.offsetWidth;
          target.classList.add('tb-box-pulse');
        }
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 30);
  }

  function getObsSyncStatus() {
    const st = P.getState?.() || {};
    const liveSb = st.scorebarMode === 'team-battle' && st.teamBattleLive?.scorebarPublishedAt > 0;
    const liveVs = st.vs?.viewMode === 'team-battle' && st.teamBattleLive?.vsPublishedAt > 0;
    const updatedAt = Number(tbState?.updatedAt || 0);
    const sbSynced = liveSb && Number(st.teamBattleLive?.scorebarPublishedAt || 0) >= updatedAt;
    const vsSynced = liveVs && Number(st.teamBattleLive?.vsPublishedAt || 0) >= updatedAt;
    return { liveSb, liveVs, sbSynced, vsSynced };
  }

  function flagThumbHtml(code) {
    const c = String(code || '').toUpperCase().trim();
    const entry = c ? (window.FGC_FLAGS || {})[c] : null;
    if (!entry || !entry.svg) return `<span style="font-size:10px;opacity:.6;">${esc(c || '—')}</span>`;
    return entry.svg;
  }

  function renderTeamBadgeHtml(team) {
    const mode = team.emblemMode || 'auto';
    const fCode = (team.type === 'regional' && team.region) ? team.region : (team.flag || team.region);
    const parts = [];
    if (team.logoUrl && (mode === 'logo' || mode === 'both' || mode === 'auto')) {
      parts.push(`<img class="tb-col-logo" src="${esc(team.logoUrl)}" alt="" />`);
    }
    if (fCode && mode !== 'logo' && mode !== 'none') {
      parts.push(`<span class="tb-col-flag">${flagThumbHtml(fCode)}</span>`);
    }
    return parts.join('');
  }

  async function applyVsDesignToTeamBattle(vsDesignId, vsName) {
    try {
      await apiPost('/api/team-battle/update', {
        style: {
          design: 'sync-vs',
          syncedVsDesign: vsDesignId || ''
        }
      });
      P.toast?.(L(
        `⚔️ Adapted VS Design "${vsName || vsDesignId}" to Team Battle!`,
        `⚔️ Diseño VS "${vsName || vsDesignId}" adaptado a Team Battle`
      ));
    } catch (err) {
      P.toast?.(`⚠️ ${err.message}`, true);
    }
  }

  async function handleVsDragPatch(elemKey, pos, commit) {
    if (!tbState || !elemKey || !pos) return;
    if (!tbState.style) tbState.style = {};
    if (!tbState.style.vsElemPos) tbState.style.vsElemPos = {};
    tbState.style.vsElemPos[elemKey] = {
      x: Math.round(Number(pos.x || 0)),
      y: Math.round(Number(pos.y || 0)),
      scale: Math.max(50, Math.min(180, Number(pos.scale ?? 100)))
    };
    activeElemPosKey = elemKey;
    if (commit) {
      try {
        await apiPost('/api/team-battle/update', {
          style: { vsElemPos: { [elemKey]: tbState.style.vsElemPos[elemKey] } }
        });
      } catch (err) {
        P.toast?.(`⚠️ ${err.message}`, true);
      }
    }
  }

  async function handleAmArtPatch(side, patch, commit) {
    if (!tbState || !patch || typeof patch !== 'object') return;
    if (!tbState.style) tbState.style = {};
    Object.assign(tbState.style, patch);
    // Sync any currently visible Active Match sliders & readouts in real time without tearing down DOM
    const vsMount = $('tb-vs-mount');
    if (vsMount) {
      for (const [k, v] of Object.entries(patch)) {
        const inp = vsMount.querySelector(`[data-tb-style-num="${k}"]`);
        if (inp) {
          inp.value = String(v);
          const lbl = inp.closest('.slider-box')?.querySelector('.slider-head b');
          if (lbl) lbl.textContent = k.endsWith('Zoom') ? `${Math.round(Number(v))}%` : `${Math.round(Number(v))}px`;
        }
      }
    }
    if (commit) {
      try {
        await apiPost('/api/team-battle/update', { style: patch });
      } catch (err) {
        P.toast?.(`⚠️ ${err.message}`, true);
      }
    }
  }

  async function handleSbDragPatch(offsetX, offsetY, commit) {
    if (!tbState) return;
    if (!tbState.style) tbState.style = {};
    const nx = Math.round(Number(offsetX || 0));
    const ny = Math.round(Number(offsetY || 0));
    tbState.style.scorebarOffsetX = nx;
    tbState.style.scorebarOffsetY = ny;
    if (commit) {
      try {
        await apiPost('/api/team-battle/update', {
          style: { scorebarOffsetX: nx, scorebarOffsetY: ny }
        });
      } catch (err) {
        P.toast?.(`⚠️ ${err.message}`, true);
      }
    }
  }

  function selectElement(elKey, label) {
    selectedCanvasEl = elKey || '';
    if (selectedCanvasEl === 'tb-sb-banner') {
      openScoreboardStudio('layout');
      return;
    }
    const vsSelLbl = $('vs-sel-label');
    const vsClearBtn = $('btn-vs-clear-sel');
    if (vsSelLbl) {
      vsSelLbl.dataset.tbPinned = selectedCanvasEl ? '1' : '';
      vsSelLbl.textContent = selectedCanvasEl
        ? `🎯 ${L('Selected', 'Seleccionado')}: ${label || selectedCanvasEl}`
        : L('🎯 Click or drag any Team Battle element above to edit it directly', '🎯 Clica o arrastra cualquier elemento del Team Battle arriba para editarlo');
    }
    if (vsClearBtn) vsClearBtn.style.display = selectedCanvasEl ? 'inline-flex' : 'none';
    $('vs-tb-sel-jumps')?.querySelectorAll('button[data-tb-jump]').forEach(b => {
      b.classList.toggle('active-chip', b.dataset.tbJump === selectedCanvasEl);
    });
    const vsFrame = $('vs-preview-frame');
    vsFrame?.contentWindow?.postMessage({ type: 'vs-tb-highlight', element: selectedCanvasEl }, '*');

    let targetTab = 'style';
    let targetStyleSub = activeStyleSub;
    let sectionKey = 'tb-colors';
    const isAm = tbState?.style?.vsSubMode === 'active-match';
    if (selectedCanvasEl === 'tb-team-a') { targetTab = 'teams'; sectionKey = 'tb-team-a'; }
    else if (selectedCanvasEl === 'tb-team-b') { targetTab = 'teams'; sectionKey = 'tb-team-b'; }
    else if (selectedCanvasEl === 'tb-backdrop') { targetTab = 'style'; targetStyleSub = 'flagbg'; sectionKey = 'tb-flagbg'; }
    else if (selectedCanvasEl === 'tb-cards') { targetTab = 'style'; targetStyleSub = 'geometry'; sectionKey = 'tb-shapes'; }
    else if (selectedCanvasEl === 'tb-am-p1') { targetTab = 'style'; targetStyleSub = 'active-match'; sectionKey = 'tb-am-p1'; }
    else if (selectedCanvasEl === 'tb-am-p2') { targetTab = 'style'; targetStyleSub = 'active-match'; sectionKey = 'tb-am-p2'; }
    else if (selectedCanvasEl === 'tb-am-plates' || selectedCanvasEl === 'tb-am-plate-a' || selectedCanvasEl === 'tb-am-plate-b') {
      targetTab = 'style'; targetStyleSub = 'active-match'; sectionKey = 'tb-am-plates';
    } else if (selectedCanvasEl === 'tb-am-vs' || (isAm && selectedCanvasEl === 'tb-vs-emblem')) {
      targetTab = 'style'; targetStyleSub = 'active-match'; sectionKey = 'tb-am-vs';
    } else if (selectedCanvasEl === 'tb-header' || selectedCanvasEl === 'tb-score' || selectedCanvasEl === 'tb-vs-emblem') {
      targetTab = 'style'; targetStyleSub = 'theme'; sectionKey = 'tb-colors';
    } else if (selectedCanvasEl === 'tb-footer') {
      if (isAm) { targetTab = 'style'; targetStyleSub = 'active-match'; sectionKey = 'tb-am-global'; }
      else { targetTab = 'match'; sectionKey = 'tb-match-cockpit'; }
    }

    const needsRender = activeSubTab !== targetTab || (targetTab === 'style' && activeStyleSub !== targetStyleSub);
    activeSubTab = targetTab;
    if (targetTab === 'style') activeStyleSub = targetStyleSub;
    if ($('ws-vs')?.classList.contains('active')) {
      const tbPaneBtn = $('vs-insp-tabs')?.querySelector('button[data-vspane="teambattle"]');
      if (tbPaneBtn && !tbPaneBtn.classList.contains('active-chip')) tbPaneBtn.click();
    }
    if (needsRender) renderAllMounts();

    setTimeout(() => {
      const activeWs = $('ws-vs')?.classList.contains('active') ? $('tb-vs-mount') : $('tb-sb-mount');
      const box = activeWs?.querySelector(`[data-tb-section="${sectionKey}"]`);
      if (box) {
        box.classList.remove('tb-box-pulse');
        void box.offsetWidth;
        box.classList.add('tb-box-pulse');
        box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 30);
  }

  /* =========================================================================
     ROUND CONTROL OPERATIONAL INTEGRATION (#rc-tb-box)
     - Show/Hide TEAM BATTLE SCOREBOARD (without losing scores or disabling TB)
     - Independent TEAM A / TEAM B MATCH POINT (Auto | Manual | Off)
     ========================================================================= */
  function renderRoundControlBox() {
    const host = $('rc-tb-box');
    if (!host) return;
    if (!tbState) {
      host.innerHTML = '';
      return;
    }
    const tb = tbState;
    const st = { ...(window.FGC_TB_DEFAULT_STYLE || {}), ...(tb.style || {}) };
    const mp = tb.matchPoint || { mode: 'auto', manualA: false, manualB: false, autoA: false, autoB: false, activeA: false, activeB: false };
    const sync = getObsSyncStatus();
    const plaqueVisible = st.scorebarVisible !== false;
    // SINGLE SOURCE OF TRUTH: checked strictly matches whether Team Battle Scoreboard is ON in preview!
    const isPlaqueOn = Boolean(sbPreviewTb && plaqueVisible);
    const tAName = tb.teamA?.abbr || tb.teamA?.name || 'TEAM A';
    const tBName = tb.teamB?.abbr || tb.teamB?.name || 'TEAM B';
    const tACol = tb.teamA?.color1 || '#dc2626';
    const tBCol = tb.teamB?.color1 || '#2563eb';
    const scA = Number(tb.score?.teamA ?? 0);
    const scB = Number(tb.score?.teamB ?? 0);

    host.classList.toggle('is-inactive', !isPlaqueOn);
    host.innerHTML = `
      <div class="rc-tb-head">
        <span class="rc-tb-title">🛡️ ${L('TEAM BATTLE', 'TEAM BATTLE')}</span>
        <span class="rc-tb-score-pill" data-rc-tb-score>${esc(tAName)} ${scA} — ${scB} ${esc(tBName)}</span>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
        <label class="toggle-item" style="font-size:11px;padding:4px 8px;flex:1;min-width:165px;" title="${L('Activate or hide Team Battle Scoreboard on the Scorebar (preserves team scores & history)', 'Activa u oculta la Placa de Team Battle en el Scorebar (conserva puntos e historial)')}">
          <input type="checkbox" id="chk-rc-tb-visible" data-rc-act="toggle-plaque" ${isPlaqueOn ? 'checked' : ''} />
          <span>${L('Team Battle Scoreboard', 'Placa Team Battle')}</span>
        </label>
        <button type="button" data-rc-act="open-sb-studio" style="font-size:10.5px;padding:4px 8px;" title="${L('Open dedicated Team Battle Scoreboard studio tab', 'Abrir pestaña dedicada para diseñar y mover la placa')}">⚙️ ${L('Edit Plaque', 'Editar Placa')}</button>
      </div>
      ${isPlaqueOn ? `
        <div class="rc-tb-quick-scores">
          <div class="rc-tb-qs-side">
            <button type="button" class="rc-tb-qs-minus" data-rc-act="team-score" data-team="teamA" data-delta="-1" ${scA <= 0 ? 'disabled' : ''} title="${L('Remove 1 point from Team A', 'Quitar 1 punto a ' + tAName)}">−1</button>
            <button type="button" class="rc-tb-qs-plus" data-rc-act="team-score" data-team="teamA" data-delta="1" style="--rc-tcol:${esc(tACol)};" title="${L('Add 1 point to ' + tAName, 'Sumar 1 punto a ' + tAName)}">+1 ${esc(tAName)}</button>
          </div>
          <div class="rc-tb-qs-side">
            <button type="button" class="rc-tb-qs-plus" data-rc-act="team-score" data-team="teamB" data-delta="1" style="--rc-tcol:${esc(tBCol)};" title="${L('Add 1 point to ' + tBName, 'Sumar 1 punto a ' + tBName)}">+1 ${esc(tBName)}</button>
            <button type="button" class="rc-tb-qs-minus" data-rc-act="team-score" data-team="teamB" data-delta="-1" ${scB <= 0 ? 'disabled' : ''} title="${L('Remove 1 point from Team B', 'Quitar 1 punto a ' + tBName)}">−1</button>
          </div>
        </div>
        <div class="rc-tb-mp-row">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;">
            <span style="font-size:10px;font-weight:900;color:#fca5a5;letter-spacing:0.06em;text-transform:uppercase;">🔥 ${L('Team Match Point', 'Match Point Equipos')}</span>
            <div class="seg-bar" style="padding:1px;">
              ${[['auto', 'Auto'], ['manual', 'Manual'], ['off', 'Off']].map(([m, lbl]) => `
                <button type="button" data-rc-act="mp-mode" data-mode="${m}" class="${mp.mode === m ? 'active-chip' : ''}" style="font-size:9.5px;padding:2px 6px;">${lbl}</button>
              `).join('')}
            </div>
          </div>
          <div class="rc-tb-mp-btns">
            <button type="button" class="tb-mp-toggle-btn ${mp.activeA ? 'is-mp-on' : ''}" data-rc-act="mp-toggle" data-side="A" title="${L('Toggle Team A Match Point (clicking switches to Manual override)', 'Activar/desactivar Match Point del Equipo A')}">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${mp.activeA ? '🔥 ' : ''}${esc(tAName)}</span>
              <span class="tb-mp-badge">${mp.activeA ? (mp.mode === 'auto' ? 'AUTO' : 'ON') : 'OFF'}</span>
            </button>
            <button type="button" class="tb-mp-toggle-btn ${mp.activeB ? 'is-mp-on' : ''}" data-rc-act="mp-toggle" data-side="B" title="${L('Toggle Team B Match Point (clicking switches to Manual override)', 'Activar/desactivar Match Point del Equipo B')}">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${mp.activeB ? '🔥 ' : ''}${esc(tBName)}</span>
              <span class="tb-mp-badge">${mp.activeB ? (mp.mode === 'auto' ? 'AUTO' : 'ON') : 'OFF'}</span>
            </button>
          </div>
          ${mp.mode === 'auto' ? `
            <div style="font-size:9.5px;color:var(--muted);line-height:1.25;">
              ${tb.rules?.targetScore > 0
                ? L(`Auto target: FT${tb.rules.targetScore} (+${tb.rules.pointsPerWin || 1} pt/win)`, `Auto: meta ${tb.rules.targetScore} (+${tb.rules.pointsPerWin || 1} pt/vic)`)
                : L('Target is Unlimited (0) — set Target or use Manual', 'Meta ilimitada (0) — pon Meta o usa Manual')}
            </div>
          ` : ''}
        </div>
      ` : ''}
    `;
  }

  async function toggleScorebarTeamBattle(enable) {
    const nextOn = Boolean(enable);
    sbInitHydrated = true;
    sbPreviewTb = nextOn;
    if (tbState?.style) tbState.style.scorebarVisible = nextOn;
    syncScorebarModeButtons();
    renderAllMounts();
    pushLocalPreviews();
    try {
      await apiPost('/api/team-battle/update', {
        style: { scorebarVisible: nextOn },
        liveScorebarMode: nextOn ? 'team-battle' : 'normal'
      });
      P.toast?.(nextOn
        ? L('🛡️ Team Battle Scoreboard LIVE on OBS', '🛡️ Placa Team Battle ACTIVA en tiempo real')
        : L('🙈 Team Battle Scoreboard OFF (scores & history preserved)', '🙈 Placa Team Battle desactivada (marcador e historial intactos)'));
    } catch (err) {
      P.toast?.(`⚠️ ${err.message}`, true);
    }
  }

  function bindRoundControlEvents() {
    const host = $('rc-tb-box');
    if (!host || host.dataset.rcBound === '1') return;
    host.dataset.rcBound = '1';

    host.addEventListener('change', async (ev) => {
      const el = ev.target;
      if (el.dataset.rcAct === 'toggle-plaque') {
        await toggleScorebarTeamBattle(el.checked);
      }
    });

    host.addEventListener('click', async (ev) => {
      const btn = ev.target.closest('[data-rc-act]');
      if (!btn || btn.tagName === 'INPUT') return;
      const act = btn.dataset.rcAct;
      try {
        if (act === 'open-sb-studio') {
          openScoreboardStudio('layouts');
        } else if (act === 'team-score') {
          const teamKey = btn.dataset.team === 'teamB' ? 'teamB' : 'teamA';
          const delta = Number(btn.dataset.delta || 1);
          await apiPost('/api/team-battle/score', { teamKey, delta, resetFt: delta > 0 });
        } else if (act === 'mp-mode') {
          const mode = btn.dataset.mode || 'auto';
          await apiPost('/api/team-battle/update', { matchPoint: { mode } });
          P.toast?.(`🔥 ${L('Team Match Point mode', 'Modo Team Match Point')}: ${mode.toUpperCase()}`);
        } else if (act === 'mp-toggle') {
          const side = btn.dataset.side;
          const curMp = tbState?.matchPoint || {};
          const curVal = side === 'A' ? Boolean(curMp.activeA) : Boolean(curMp.activeB);
          const nextPatch = {
            mode: 'manual',
            manualA: side === 'A' ? !curVal : Boolean(curMp.activeA),
            manualB: side === 'B' ? !curVal : Boolean(curMp.activeB)
          };
          await apiPost('/api/team-battle/update', { matchPoint: nextPatch });
        }
      } catch (err) {
        P.toast?.(`⚠️ ${err.message}`, true);
      }
    });
  }

  /* =========================================================================
     DEDICATED SCOREBAR SUBMENU (#tab-tb-scoreboard -> #tb-sb-studio-mount)
     Organized into 6 clean categories:
       1. Visibility & Publish
       2. Layout, 7 Anchors (incl. Bottom Center) & Drag
       3. Team Identity
       4. Typography & Global Custom PC Fonts
       5. Surface, Shape & Border
       6. Match Point & Animations
     ========================================================================= */
  function renderScoreboardStudio() {
    const mount = $('tb-sb-studio-mount');
    if (!mount) return;
    if (!tbState) {
      mount.innerHTML = `<div class="studio-box" style="text-align:center;color:var(--muted);">${L('Loading Team Battle Scoreboard...', 'Cargando configuración de placa Team Battle...')}</div>`;
      return;
    }
    const tb = tbState;
    const st = { ...(window.FGC_TB_DEFAULT_STYLE || {}), ...(tb.style || {}) };
    const sync = getObsSyncStatus();
    const curAnchor = st.scorebarAnchor || (st.scorebarPosition === 'bottom-strip' ? 'bottom-center' : 'bottom-center');
    const curLayout = st.scorebarLayout || 'broadcast-bar';
    const curThemeMode = st.scorebarThemeMode || 'match-scorebar';

    const layoutItems = [
      ['broadcast-bar',  '📺', L('Broadcast Dock',   'Barra Broadcast'),  L('Sleek balanced dock (auto-size)', 'Elegante y equilibrada')],
      ['blade-wings',    '⚡', L('Blade Wings',      'Alas Biseladas'),   L('Slanted TWT / EVO / Tekken', 'Corte diagonal estilo FGC')],
      ['compact-pill',   '💊', L('Compact Pill',     'Cápsula Compacta'), L('Minimal sleek floating pill', 'Compacta y minimalista')],
      ['split-corners',  '↔️', L('Split Badges',     'Placas Separadas'), L('Twin badges + open center', '2 placas con centro libre')],
      ['stacked-card',   '📋', L('TV Corner Bug',    'Esquina TV'),       L('Vertical sports corner box', 'Caja vertical de esquina')],
      ['minimal-ticker', '✨', L('Minimal Strip',    'Cinta Minimal'),    L('Clean glass underline strip', 'Cristal sin marco grueso')]
    ];

    const anchorItems = [
      ['top-left',      L('↖ Top Left',      '↖ Sup. Izq.')],
      ['top-center',    L('⬆ Top Center',    '⬆ Sup. Centro')],
      ['top-right',     L('↗ Top Right',     '↗ Sup. Der.')],
      ['mid-left',      L('⬅ Mid Left',      '⬅ Med. Izq.')],
      ['center',        L('🎯 Center',        '🎯 Centro')],
      ['mid-right',     L('➡ Mid Right',     '➡ Med. Der.')],
      ['bottom-left',   L('↙ Bottom Left',   '↙ Inf. Izq.')],
      ['bottom-center', L('⬇ Bottom Center', '⬇ Inf. Centro ★')],
      ['bottom-right',  L('↘ Bottom Right',  '↘ Inf. Der.')]
    ];

    mount.innerHTML = `
      <div class="tb-shell" data-tb-ctx="sb-studio">
        <div class="studio-module-head" style="margin-bottom:8px;">
          <div class="studio-mh-left">
            <span class="studio-mh-badge">🛡️ TEAM BATTLE SCOREBOARD</span>
            <span class="studio-mh-sub">${L('6 Broadcast Layouts · 9-Point Screen Map · Free Drag-and-Drop · Live Real-Time OBS', '6 Diseños Broadcast · Mapa 9 Zonas · Arrastre Libre · Tiempo Real en OBS')}</span>
          </div>
          <div class="studio-mh-right">
            <span class="tb-obs-sync-pill is-synced">🟢 ${L('Real-Time Live', 'Tiempo Real')}</span>
            <button type="button" class="tut-learn-link" data-tb-act="open-tb-tutorial">📘 ${L('Tutorial', 'Tutorial')}</button>
          </div>
        </div>

        <!-- PRO BROADCAST LAYOUT PICKER (6 Distinct Architectures!) -->
        <div class="studio-box" data-tb-sb-sec="layouts" style="margin-bottom:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <h3 style="margin:0;">🎬 ${L('Plaque Architecture (6 Broadcast Layouts)', 'Arquitectura de la Placa (6 Diseños Broadcast)')}</h3>
            <div class="seg-bar" title="${L('Choose how the collective plaque matches your Scorebar colors', 'Elige cómo armonizan los colores de la placa con tu Scorebar')}">
              <button type="button" data-tb-act="pick-sb-tmode" data-tmode="match-scorebar" class="${curThemeMode === 'match-scorebar' ? 'active-chip' : ''}" style="font-size:10.5px;padding:4px 9px;">✨ ${L('Match Active Scorebar', 'Igualar al Scorebar')}</button>
              <button type="button" data-tb-act="pick-sb-tmode" data-tmode="tb-design" class="${curThemeMode === 'tb-design' ? 'active-chip' : ''}" style="font-size:10.5px;padding:4px 9px;">🛡️ ${L('Team Battle Theme', 'Tema Team Battle')}</button>
              <button type="button" data-tb-act="pick-sb-tmode" data-tmode="custom" class="${curThemeMode === 'custom' ? 'active-chip' : ''}" style="font-size:10.5px;padding:4px 9px;">🎨 ${L('Custom Palette', 'Colores Propios')}</button>
            </div>
          </div>
          <div class="tb-layout-grid">
            ${layoutItems.map(([k, ico, name, sub]) => `
              <button type="button" data-tb-act="pick-sb-layout" data-layout="${k}" class="tb-layout-card ${curLayout === k ? 'active' : ''}">
                <div class="tb-lc-head"><span>${ico}</span><b>${name}</b></div>
                <div class="tb-lc-sub">${sub}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="tb-sb-studio-grid">
          <!-- 1. VISIBILITY & TEAM IDENTITY ELEMENTS (Balanced Compact Card) -->
          <div class="studio-box" data-tb-sb-sec="visibility">
            <h3>1. 👁️ ${L('Visibility & Visible Elements', 'Visibilidad y Elementos')}</h3>
            <div class="toggles-row" style="margin-bottom:7px;">
              <label class="toggle-item" style="border-color:rgba(56,189,248,0.5);">
                <input type="checkbox" data-tb-act="toggle-sb-plaque" ${(sbPreviewTb && st.scorebarVisible !== false) ? 'checked' : ''} />
                ${L('Show Team Battle Scoreboard Plaque', 'Mostrar Placa Team Battle')}
              </label>
              <label class="toggle-item">
                <input type="checkbox" data-tb-style-chk="mpVisible" ${st.mpVisible !== false ? 'checked' : ''} />
                ${L('Show Team Match Point Badges', 'Mostrar Match Point de Equipos')}
              </label>
            </div>
            <div class="tb-sb-toggles-2col" data-tb-sb-sec="identity" style="margin-bottom:8px;">
              <label class="toggle-item"><input type="checkbox" data-tb-style-chk="scorebarShowNames" ${st.scorebarShowNames !== false ? 'checked' : ''} /> ${L('Team Names', 'Nombres')}</label>
              <label class="toggle-item"><input type="checkbox" data-tb-style-chk="scorebarShowAbbr" ${st.scorebarShowAbbr ? 'checked' : ''} /> ${L('Abbr Only', 'Solo Siglas')}</label>
              <label class="toggle-item"><input type="checkbox" data-tb-style-chk="scorebarShowEmblem" ${st.scorebarShowEmblem !== false ? 'checked' : ''} /> ${L('Flags / Logos', 'Banderas / Logos')}</label>
              <label class="toggle-item"><input type="checkbox" data-tb-style-chk="scorebarShowCenter" ${st.scorebarShowCenter !== false ? 'checked' : ''} /> ${L('Center Crest', 'Bloque Central')}</label>
              <label class="toggle-item"><input type="checkbox" data-tb-style-chk="scorebarShowProgress" ${st.scorebarShowProgress !== false ? 'checked' : ''} /> ${L('Target (FT5)', 'Meta (FT5)')}</label>
              <label class="toggle-item"><input type="checkbox" data-tb-style-chk="scorebarShowRound" ${st.scorebarShowRound === true ? 'checked' : ''} /> ${L('Match Label', 'Ronda/Combate')}</label>
              <label class="toggle-item"><input type="checkbox" data-tb-style-chk="scorebarShowSubtag" ${st.scorebarShowSubtag === true ? 'checked' : ''} /> ${L('Sub-label', 'Subtexto')}</label>
              <label class="toggle-item"><input type="checkbox" data-tb-style-chk="vsUseTeamColors" ${st.vsUseTeamColors !== false ? 'checked' : ''} /> ${L('Team Colors', 'Colores Equipo')}</label>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span style="font-size:10px;color:var(--muted);flex:1;min-width:160px;">
                💡 ${L('Hiding the plaque preserves team scores & history.', 'Ocultar la placa conserva puntos e historial.')}
              </span>
              <button type="button" data-tb-act="jump-sb-teams" style="font-size:10.5px;padding:4px 9px;">👥 ${L('Edit Teams', 'Editar Equipos')}</button>
            </div>
          </div>

          <!-- 2. LAYOUT, 9-POINT ANCHOR MAP & FREE DRAG -->
          <div class="studio-box" data-tb-sb-sec="layout">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;">
              <h3 style="margin:0;">2. 📍 ${L('9-Zone Relocation Map & Sizing', 'Mapa 9 Zonas, Posición y Tamaño')}</h3>
              <button type="button" class="mini-tool-btn" data-tb-act="reset-sb-pos">↺ ${L('Reset Position', 'Centrar')}</button>
            </div>
            <div class="tb-anchor-grid">
              ${anchorItems.map(([k, lbl]) => `
                <button type="button" data-tb-act="pick-sb-anchor" data-anchor="${k}" class="tb-anchor-btn ${curAnchor === k ? 'active-chip' : ''} ${k === 'bottom-center' ? 'is-featured' : ''}">${lbl}</button>
              `).join('')}
            </div>
            <div class="toggles-row" style="margin-bottom:7px;">
              <label class="toggle-item">
                <input type="checkbox" data-tb-style-chk="scorebarShiftHud" ${st.scorebarShiftHud === true ? 'checked' : ''} />
                ${L('Push individual Scorebar down (only if Top Center)', 'Empujar Scorebar individual abajo (solo en Sup. Centro)')}
              </label>
            </div>
            <div class="sliders-grid" style="grid-template-columns:1fr 1fr 1fr;margin-bottom:6px;">
              <div class="slider-box">
                <div class="slider-head"><span>${L('Offset X', 'Pos X')}</span><b>${Number(st.scorebarOffsetX || 0)}px</b></div>
                <input type="range" min="-900" max="900" step="2" value="${Number(st.scorebarOffsetX || 0)}" data-tb-style-num="scorebarOffsetX" />
              </div>
              <div class="slider-box">
                <div class="slider-head"><span>${L('Offset Y', 'Pos Y')}</span><b>${Number(st.scorebarOffsetY || 0)}px</b></div>
                <input type="range" min="-960" max="960" step="2" value="${Number(st.scorebarOffsetY || 0)}" data-tb-style-num="scorebarOffsetY" />
              </div>
              <div class="slider-box">
                <div class="slider-head"><span>${L('Scale', 'Escala')}</span><b>${Number(st.scorebarSize ?? 100)}%</b></div>
                <input type="range" min="60" max="160" step="5" value="${Number(st.scorebarSize ?? 100)}" data-tb-style-num="scorebarSize" />
              </div>
              <div class="slider-box">
                <div class="slider-head"><span>${L('Width', 'Ancho')}</span><b>${Number(st.scorebarWidth || 0) >= 240 ? `${st.scorebarWidth}px` : 'Auto'}</b></div>
                <input type="range" min="0" max="1820" step="20" value="${Number(st.scorebarWidth || 0)}" data-tb-style-num="scorebarWidth" />
              </div>
              <div class="slider-box">
                <div class="slider-head"><span>${L('Min Height', 'Alto Mín.')}</span><b>${Number(st.scorebarHeight || 0) >= 34 ? `${st.scorebarHeight}px` : 'Auto'}</b></div>
                <input type="range" min="0" max="120" step="2" value="${Number(st.scorebarHeight || 0)}" data-tb-style-num="scorebarHeight" />
              </div>
              <div class="slider-box">
                <div class="slider-head"><span>${curLayout === 'split-corners' ? L('Split Gap', 'Separación') : L('Padding X', 'Margen X')}</span><b>${curLayout === 'split-corners' ? `${Number(st.scorebarSplitGap ?? 48)}px` : `${Number(st.scorebarPadX ?? 16)}px`}</b></div>
                ${curLayout === 'split-corners'
                  ? `<input type="range" min="8" max="600" step="8" value="${Number(st.scorebarSplitGap ?? 48)}" data-tb-style-num="scorebarSplitGap" />`
                  : `<input type="range" min="6" max="36" step="2" value="${Number(st.scorebarPadX ?? 16)}" data-tb-style-num="scorebarPadX" />`}
              </div>
            </div>
            <div style="font-size:10px;color:#93c5fd;">
              ✋ ${L('Drag the plaque directly anywhere on the 16:9 preview above (double-click resets X/Y).', 'Arrastra la placa libremente a cualquier punto de la preview 16:9 arriba (doble clic reinicia X/Y).')}
            </div>
          </div>

          <!-- 3. SURFACE, SHAPE & COLORS -->
          <div class="studio-box" data-tb-sb-sec="surface">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;">
              <h3 style="margin:0;">3. 🎨 ${L('Surface, Shape & Colors', 'Superficie, Forma y Colores')}</h3>
              <button type="button" class="mini-tool-btn" data-tb-act="reset-sb-surface">↺ ${L('Auto', 'Auto')}</button>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:7px;">
              <div>
                <label style="font-size:10px;">${L('Surface', 'Material')}</label>
                <select data-tb-style="scorebarStyle">
                  <option value="theme" ${st.scorebarStyle === 'theme' ? 'selected' : ''}>${L('Auto', 'Auto')}</option>
                  <option value="glass" ${st.scorebarStyle === 'glass' ? 'selected' : ''}>${L('Frosted Glass', 'Cristal')}</option>
                  <option value="solid" ${st.scorebarStyle === 'solid' ? 'selected' : ''}>${L('Solid Matte', 'Sólido')}</option>
                  <option value="gradient" ${st.scorebarStyle === 'gradient' ? 'selected' : ''}>${L('Team Grad.', 'Degradado')}</option>
                  <option value="metallic" ${st.scorebarStyle === 'metallic' ? 'selected' : ''}>${L('Metallic', 'Metálico')}</option>
                </select>
              </div>
              <div>
                <label style="font-size:10px;">${L('Shape', 'Forma')}</label>
                <select data-tb-style="scorebarShape">
                  <option value="theme" ${st.scorebarShape === 'theme' ? 'selected' : ''}>${L('Layout Auto', 'Del Diseño')}</option>
                  <option value="rounded" ${st.scorebarShape === 'rounded' ? 'selected' : ''}>${L('Rounded', 'Redondeada')}</option>
                  <option value="sharp" ${st.scorebarShape === 'sharp' ? 'selected' : ''}>${L('Sharp 90°', 'Recta 90°')}</option>
                  <option value="pill" ${st.scorebarShape === 'pill' ? 'selected' : ''}>${L('Pill', 'Cápsula')}</option>
                  <option value="chamfer" ${st.scorebarShape === 'chamfer' ? 'selected' : ''}>${L('Chamfer', 'Biselada')}</option>
                  <option value="skew" ${st.scorebarShape === 'skew' ? 'selected' : ''}>${L('Skew Slash', 'Inclinada')}</option>
                </select>
              </div>
              <div>
                <label style="font-size:10px;">${L('Shadow', 'Sombra')}</label>
                <select data-tb-style="scorebarShadow">
                  <option value="broadcast" ${st.scorebarShadow === 'broadcast' ? 'selected' : ''}>Broadcast</option>
                  <option value="soft" ${st.scorebarShadow === 'soft' ? 'selected' : ''}>${L('Soft', 'Suave')}</option>
                  <option value="hard" ${st.scorebarShadow === 'hard' ? 'selected' : ''}>${L('Hard Arcade', 'Dura Arcade')}</option>
                  <option value="neon" ${st.scorebarShadow === 'neon' ? 'selected' : ''}>${L('Neon Glow', 'Brillo Neón')}</option>
                  <option value="none" ${st.scorebarShadow === 'none' ? 'selected' : ''}>${L('None', 'Sin Sombra')}</option>
                </select>
              </div>
            </div>
            <div class="tb-color-grid" style="margin-bottom:7px;">
              <div class="color-pick">${L('BG 1', 'Fondo 1')} <input type="color" data-tb-style="scorebarBgColor" value="${esc(st.scorebarBgColor || '#0c1222')}" /></div>
              <div class="color-pick">${L('BG 2', 'Fondo 2')} <input type="color" data-tb-style="scorebarBgColor2" value="${esc(st.scorebarBgColor2 || '#070a14')}" /></div>
              <div class="color-pick">${L('Border', 'Borde')} <input type="color" data-tb-style="scorebarBorderColor" value="${esc(st.scorebarBorderColor || '#facc15')}" /></div>
              <div class="color-pick">${L('Text', 'Texto')} <input type="color" data-tb-style="scorebarTextColor" value="${esc(st.scorebarTextColor || '#ffffff')}" /></div>
              <div class="color-pick">${L('Accent', 'Acento')} <input type="color" data-tb-style="scorebarAccentColor" value="${esc(st.scorebarAccentColor || '#facc15')}" /></div>
            </div>
            <div class="sliders-grid" style="grid-template-columns:1fr 1fr 1fr 1fr;">
              <div class="slider-box">
                <div class="slider-head"><span>${L('Opacity', 'Opacidad')}</span><b>${Number(st.scorebarOpacity ?? 96)}%</b></div>
                <input type="range" min="15" max="100" step="5" value="${Number(st.scorebarOpacity ?? 96)}" data-tb-style-num="scorebarOpacity" />
              </div>
              <div class="slider-box">
                <div class="slider-head"><span>${L('Blur', 'Cristal')}</span><b>${Number(st.scorebarBlur ?? 12)}px</b></div>
                <input type="range" min="0" max="24" step="2" value="${Number(st.scorebarBlur ?? 12)}" data-tb-style-num="scorebarBlur" />
              </div>
              <div class="slider-box">
                <div class="slider-head"><span>${L('Border W', 'Borde')}</span><b>${Number(st.scorebarBorderW ?? -1) < 0 ? 'Auto' : `${st.scorebarBorderW}px`}</b></div>
                <input type="range" min="-1" max="6" step="1" value="${Number(st.scorebarBorderW ?? -1)}" data-tb-style-num="scorebarBorderW" />
              </div>
              <div class="slider-box">
                <div class="slider-head"><span>${L('Radius', 'Radio')}</span><b>${Number(st.scorebarRadius ?? -1) < 0 ? 'Auto' : `${st.scorebarRadius}px`}</b></div>
                <input type="range" min="-1" max="36" step="1" value="${Number(st.scorebarRadius ?? -1)}" data-tb-style-num="scorebarRadius" />
              </div>
            </div>
          </div>

          <!-- 4. TYPOGRAPHY & CUSTOM PC FONTS -->
          <div class="studio-box" data-tb-sb-sec="typography">
            <h3>4. 🔤 ${L('Typography & Custom PC Fonts', 'Tipografía y Fuentes del PC')}</h3>
            <div style="display:grid;grid-template-columns:1fr 90px;gap:6px;margin-bottom:7px;">
              <div>
                <label style="font-size:10px;">${L('Scoreboard Font (Built-in + PC Fonts)', 'Fuente de la Placa (Incluye Fuentes PC)')}</label>
                <select data-tb-style="scorebarFont">${buildFontOptionsHtml(st.scorebarFont || 'theme', 'theme')}</select>
              </div>
              <div>
                <label style="font-size:10px;">${L('Weight', 'Peso')}</label>
                <select data-tb-style-num="scorebarFontWeight">
                  ${[400, 600, 700, 800, 900].map(w => `<option value="${w}" ${Number(st.scorebarFontWeight || 800) === w ? 'selected' : ''}>${w}</option>`).join('')}
                </select>
              </div>
            </div>
            <div style="display:flex;gap:5px;align-items:center;margin-bottom:7px;flex-wrap:wrap;">
              <button type="button" data-tb-act="upload-pc-font" data-apply-field="scorebarFont" style="font-size:10.5px;padding:4px 8px;">📁 ${L('Upload .TTF/.OTF', 'Subir .TTF/.OTF')}</button>
              <input type="text" data-tb-sys-font-inp="sb" placeholder="${L('Local PC font (e.g. Impact)', 'Fuente PC local (ej. Impact)')}" style="flex:1;min-width:120px;font-size:11px;" />
              <button type="button" class="primary" data-tb-act="add-sys-font" data-inp="sb" data-apply-field="scorebarFont" style="font-size:10.5px;padding:4px 8px;">+ ${L('Use', 'Usar')}</button>
            </div>
            <div class="sliders-grid" style="grid-template-columns:1fr 1fr 1fr;margin-bottom:6px;">
              <div class="slider-box">
                <div class="slider-head"><span>${L('Name Size', 'Nombres')}</span><b>${Number(st.scorebarNameSize ?? 100)}%</b></div>
                <input type="range" min="70" max="160" step="5" value="${Number(st.scorebarNameSize ?? 100)}" data-tb-style-num="scorebarNameSize" />
              </div>
              <div class="slider-box">
                <div class="slider-head"><span>${L('Score Size', 'Puntos')}</span><b>${Number(st.scorebarScoreSize ?? 100)}%</b></div>
                <input type="range" min="70" max="180" step="5" value="${Number(st.scorebarScoreSize ?? 100)}" data-tb-style-num="scorebarScoreSize" />
              </div>
              <div>
                <label style="font-size:10px;">${L('Align', 'Alineación')}</label>
                <select data-tb-style="scorebarAlign">
                  <option value="spread" ${st.scorebarAlign === 'spread' ? 'selected' : ''}>${L('Spread', 'Extremos')}</option>
                  <option value="compact" ${st.scorebarAlign === 'compact' ? 'selected' : ''}>${L('Compact', 'Compacto')}</option>
                  <option value="center" ${st.scorebarAlign === 'center' ? 'selected' : ''}>${L('Centered', 'Centrado')}</option>
                </select>
              </div>
            </div>
            <div class="tb-sb-toggles-2col">
              <label class="toggle-item"><input type="checkbox" data-tb-style-chk="scorebarItalic" ${st.scorebarItalic ? 'checked' : ''} /> ${L('Italic', 'Cursiva')}</label>
              <label class="toggle-item"><input type="checkbox" data-tb-style-chk="scorebarUppercase" ${st.scorebarUppercase !== false ? 'checked' : ''} /> ${L('Uppercase', 'Mayúsculas')}</label>
            </div>
          </div>

          <!-- 5. MATCH POINT & ANIMATION FX (Full-Width Clean Row) -->
          <div class="studio-box tb-sb-span2" data-tb-sb-sec="fx">
            <h3>5. 🔥 ${L('Match Point & Animation FX', 'Match Point y Animaciones')}</h3>
            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(150px, 1fr));gap:7px;align-items:end;">
              <div>
                <label style="font-size:10px;">${L('Show/Hide Anim', 'Anim. Mostrar/Ocultar')}</label>
                <select data-tb-style="scorebarEntryAnim">
                  <option value="slide" ${st.scorebarEntryAnim === 'slide' ? 'selected' : ''}>Slide</option>
                  <option value="fade" ${st.scorebarEntryAnim === 'fade' ? 'selected' : ''}>Fade</option>
                  <option value="zoom" ${st.scorebarEntryAnim === 'zoom' ? 'selected' : ''}>Zoom</option>
                  <option value="none" ${st.scorebarEntryAnim === 'none' ? 'selected' : ''}>${L('None', 'Ninguna')}</option>
                </select>
              </div>
              <div>
                <label style="font-size:10px;">${L('Score Change FX', 'Anim. Cambio Punto')}</label>
                <select data-tb-style="scorebarAnim">
                  <option value="pop-flash" ${st.scorebarAnim === 'pop-flash' ? 'selected' : ''}>⚡ Pop Flash</option>
                  <option value="slam" ${st.scorebarAnim === 'slam' ? 'selected' : ''}>💥 Slam</option>
                  <option value="glow" ${st.scorebarAnim === 'glow' ? 'selected' : ''}>✨ Glow</option>
                  <option value="none" ${st.scorebarAnim === 'none' ? 'selected' : ''}>${L('None', 'Ninguna')}</option>
                </select>
              </div>
              <div>
                <label style="font-size:10px;">${L('Match Point Label', 'Texto Match Point')}</label>
                <input type="text" data-tb-style="mpText" value="${esc(st.mpText || 'MATCH POINT')}" maxlength="24" />
              </div>
              <div>
                <label style="font-size:10px;">${L('MP Position', 'Posición MP')}</label>
                <select data-tb-style="mpPos">
                  <option value="side" ${st.mpPos === 'side' ? 'selected' : ''}>${L('Inline Side', 'Interior Lateral')}</option>
                  <option value="below" ${st.mpPos === 'below' ? 'selected' : ''}>${L('Below / Above Ribbon', 'Pestaña Externa')}</option>
                  <option value="badge" ${st.mpPos === 'badge' ? 'selected' : ''}>${L('Compact Pill Badge', 'Cápsula Compacta')}</option>
                </select>
              </div>
              <div>
                <label style="font-size:10px;">${L('MP Anim', 'Anim. MP')}</label>
                <select data-tb-style="mpAnim">
                  <option value="pulse" ${st.mpAnim === 'pulse' ? 'selected' : ''}>Pulse</option>
                  <option value="glow" ${st.mpAnim === 'glow' ? 'selected' : ''}>Glow</option>
                  <option value="slide" ${st.mpAnim === 'slide' ? 'selected' : ''}>Slide</option>
                  <option value="none" ${st.mpAnim === 'none' ? 'selected' : ''}>Off</option>
                </select>
              </div>
              <div class="color-pick">${L('MP BG', 'Fondo MP')} <input type="color" data-tb-style="mpColor" value="${esc(st.mpColor || '#ef4444')}" /></div>
              <div class="color-pick">${L('MP Text', 'Texto MP')} <input type="color" data-tb-style="mpTextColor" value="${esc(st.mpTextColor || '#ffffff')}" /></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
     SHARED TEAM BATTLE COCKPIT TABS (Score, Teams, History, VS Style Studio)
     - Dead-simple direct +1 / -1 Team Score controls in BOTH Scorebars & VS Splash
     - Zero duplicate FT controls in Scorebars (Scorebar cockpit below handles J1/J2 FT!)
     ========================================================================= */
  function buildMatchControlTabHtml(tb, contextTag = 'scorebar') {
    const cm = tb.currentMatch || {};
    const tA = tb.teamA || { name: 'TEAM A', abbr: 'A', roster: [], color1: '#dc2626' };
    const tB = tb.teamB || { name: 'TEAM B', abbr: 'B', roster: [], color1: '#2563eb' };
    const rA = tA.roster || [];
    const rB = tB.roster || [];
    const colA = Number(tb.score?.teamA ?? 0);
    const colB = Number(tb.score?.teamB ?? 0);
    const sA = Number(cm.scoreA ?? 0);
    const sB = Number(cm.scoreB ?? 0);
    const abbrA = tA.abbr || tA.name || 'TEAM A';
    const abbrB = tB.abbr || tB.name || 'TEAM B';
    const targetTxt = tb.rules?.targetScore
      ? L(`FIRST TO ${tb.rules.targetScore}`, `A ${tb.rules.targetScore} VICTORIAS`)
      : L(`${tb.score?.matchesCompleted || 0} PLAYED`, `${tb.score?.matchesCompleted || 0} JUGADOS`);
    const mp = tb.matchPoint || {};

    const optsA = rA.map((p, i) => `<option value="${esc(p.id)}" ${p.id === cm.playerAId ? 'selected' : ''}>#${i + 1} ${esc(p.sponsor ? `${p.sponsor} ` : '')}${esc(p.name)}${p.character ? ` (${esc(p.character)})` : ''}</option>`).join('');
    const optsB = rB.map((p, i) => `<option value="${esc(p.id)}" ${p.id === cm.playerBId ? 'selected' : ''}>#${i + 1} ${esc(p.sponsor ? `${p.sponsor} ` : '')}${esc(p.name)}${p.character ? ` (${esc(p.character)})` : ''}</option>`).join('');

    const isVs = contextTag === 'vs';

    return `
      <div class="tb-collective-board tb-direct-board" data-tb-section="tb-collective" style="--tb-ca:${esc(tA.color1 || '#dc2626')};--tb-cb:${esc(tB.color1 || '#2563eb')};">
        <div class="tb-col-team team-a">
          ${renderTeamBadgeHtml(tA)}
          <div style="min-width:0;">
            <div class="tb-col-name" style="color:#fff;">${esc(tA.name)} ${mp.activeA ? '<span class="tb-inline-mp">🔥 MP</span>' : ''}</div>
            <div class="tb-col-sub">${esc(abbrA)} · ${rA.length} ${L('players', 'jugadores')}</div>
          </div>
        </div>

        <div class="tb-col-direct-controls">
          <div class="tb-team-stepper side-a">
            <button type="button" class="tb-btn-tminus" data-tb-act="team-score" data-team="teamA" data-delta="-1" ${colA <= 0 ? 'disabled' : ''} title="${L('Subtract 1 point from ' + tA.name, 'Quitar 1 punto a ' + tA.name)}">−1</button>
            <div class="tb-col-score-num" style="background:${esc(tA.color1 || '#dc2626')};" data-tb-col-score-a>${colA}</div>
            <button type="button" class="tb-btn-tplus" data-tb-act="team-score" data-team="teamA" data-delta="1" style="--tb-btn-col:${esc(tA.color1 || '#dc2626')};" title="${L('Add 1 point to ' + tA.name, 'Sumar 1 punto a ' + tA.name)}">+1 ${esc(abbrA)}</button>
          </div>

          <div class="tb-col-score-lbl">
            <span>${L('TEAM SCORE', 'EQUIPOS')}</span>
            <small>${esc(targetTxt)}</small>
          </div>

          <div class="tb-team-stepper side-b">
            <button type="button" class="tb-btn-tplus" data-tb-act="team-score" data-team="teamB" data-delta="1" style="--tb-btn-col:${esc(tB.color1 || '#2563eb')};" title="${L('Add 1 point to ' + tB.name, 'Sumar 1 punto a ' + tB.name)}">+1 ${esc(abbrB)}</button>
            <div class="tb-col-score-num" style="background:${esc(tB.color1 || '#2563eb')};" data-tb-col-score-b>${colB}</div>
            <button type="button" class="tb-btn-tminus" data-tb-act="team-score" data-team="teamB" data-delta="-1" ${colB <= 0 ? 'disabled' : ''} title="${L('Subtract 1 point from ' + tB.name, 'Quitar 1 punto a ' + tB.name)}">−1</button>
          </div>
        </div>

        <div class="tb-col-team team-b">
          ${renderTeamBadgeHtml(tB)}
          <div style="min-width:0;">
            <div class="tb-col-name" style="color:#fff;">${mp.activeB ? '<span class="tb-inline-mp">🔥 MP</span>' : ''}${esc(tB.name)}</div>
            <div class="tb-col-sub">${esc(abbrB)} · ${rB.length} ${L('players', 'jugadores')}</div>
          </div>
        </div>
      </div>

      <div class="tb-active-players-strip" data-tb-section="tb-match-cockpit">
        <div class="tb-ap-slot">
          <span class="tb-ap-tag" style="--tb-tag-col:${esc(tA.color1 || '#dc2626')};">${L('Playing', 'En pista')} ${esc(abbrA)}</span>
          <select data-tb-act="select-pA" title="${L('Pick active player from Team A roster', 'Elegir jugador activo de ' + tA.name)}">${optsA || `<option value="">${L('No players', 'Sin jugadores')}</option>`}</select>
          <button type="button" class="tb-ap-next" data-tb-act="next-player" data-team="teamA" title="${L('Next player in roster', 'Siguiente jugador del equipo')}">⏭</button>
        </div>

        <div class="tb-ap-mid">
          ${isVs
            ? `<span class="tb-ap-hint">${L('Individual FT (optional)', 'Set individual FT (opcional)')}</span>`
            : `<span class="tb-ap-hint">↓ ${L('Individual FT points (P1 / P2) below', 'Puntos del FT individual (J1 / J2) abajo')}</span>`}
        </div>

        <div class="tb-ap-slot side-b">
          <button type="button" class="tb-ap-next" data-tb-act="next-player" data-team="teamB" title="${L('Next player in roster', 'Siguiente jugador del equipo')}">⏭</button>
          <select data-tb-act="select-pB" title="${L('Pick active player from Team B roster', 'Elegir jugador activo de ' + tB.name)}">${optsB || `<option value="">${L('No players', 'Sin jugadores')}</option>`}</select>
          <span class="tb-ap-tag" style="--tb-tag-col:${esc(tB.color1 || '#2563eb')};">${L('Playing', 'En pista')} ${esc(abbrB)}</span>
        </div>
      </div>

      ${isVs ? `
        <div class="tb-vs-ft-mini">
          <div class="tb-vs-ft-group">
            <span class="tb-vs-ft-lbl">${esc(abbrA)} FT</span>
            <button type="button" data-tb-act="score-a" data-delta="-1" ${sA <= 0 ? 'disabled' : ''}>−1</button>
            <strong class="tb-vs-ft-val" data-tb-ind-score-a>${sA}</strong>
            <button type="button" data-tb-act="score-a" data-delta="1">+1</button>
          </div>
          <div class="tb-vs-ft-meta">
            <input type="text" data-tb-cm-field="roundLabel" value="${esc(cm.roundLabel || `MATCH ${cm.matchNumber || 1}`)}" maxlength="28" placeholder="MATCH 1" style="width:110px;" />
            <select data-tb-cm-field="format" style="width:74px;">
              ${['FT1', 'FT2', 'FT3', 'FT5', 'FT7', 'FT10', 'BO3', 'BO5'].map(f => `<option value="${f}" ${cm.format === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
            <button type="button" data-tb-act="reset-ind-score" title="${L('Reset individual FT score to 0–0', 'Poner el set individual a 0–0')}">↺ 0–0</button>
          </div>
          <div class="tb-vs-ft-group">
            <button type="button" data-tb-act="score-b" data-delta="1">+1</button>
            <strong class="tb-vs-ft-val" data-tb-ind-score-b>${sB}</strong>
            <button type="button" data-tb-act="score-b" data-delta="-1" ${sB <= 0 ? 'disabled' : ''}>−1</button>
            <span class="tb-vs-ft-lbl">${esc(abbrB)} FT</span>
          </div>
        </div>
      ` : ''}
    `;
  }

  function buildTeamEditorCardHtml(teamKey, team) {
    const roster = team.roster || [];
    const secKey = teamKey === 'teamA' ? 'tb-team-a' : 'tb-team-b';
    const dbList = getPlayersDbList();
    const addMode = addModeByTeam[teamKey] || 'manual';
    const dbQuery = dbSearchByTeam[teamKey] || '';
    const dbFilter = dbFilterByTeam[teamKey] || 'all';
    const flags = window.FGC_FLAGS || {};

    const stLabels = {
      active: L('Playing now', 'En pista'),
      ready: L('Ready', 'Listo'),
      won: L('Won', 'Ganó'),
      eliminated: L('Eliminated', 'Eliminado'),
      subbed: L('Subbed out', 'Sustituido')
    };

    const rosterHtml = roster.map((p, idx) => {
      const pKey = `${teamKey}:${p.id}`;
      const isEditing = editingPlayerKey === pKey;
      const isSubbing = subbingPlayerKey === pKey;
      const delKey = `del-p:${pKey}`;
      const isArmed = armedConfirmKey === delKey;
      const isActive = p.status === 'active';
      const f1 = p.flag && flags[String(p.flag).toUpperCase()]?.svg ? flags[String(p.flag).toUpperCase()].svg : '';
      const f2 = p.region && flags[String(p.region).toUpperCase()]?.svg ? flags[String(p.region).toUpperCase()].svg : '';
      const miniFlags = (f1 || f2) ? `<span class="tb-db-flags" style="margin-right:4px;vertical-align:middle;">${f1}${f2}</span>` : '';
      const wlTxt = (p.wins || p.losses) ? ` · ${p.wins || 0}V-${p.losses || 0}D` : '';
      return `
        <div class="tb-roster-row st-${esc(p.status || 'ready')}">
          <span style="font-size:11px;font-weight:900;color:var(--gold);text-align:center;">#${idx + 1}</span>
          <div style="min-width:0;">
            <div style="font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${miniFlags}${p.sponsor ? `<span style="color:#fde047;">${esc(p.sponsor)}</span> ` : ''}${esc(p.name)}
              <span style="font-size:10px;color:var(--muted);font-weight:700;">${p.character ? `· ${esc(p.character)}` : ''}</span>
            </div>
            <div style="font-size:10px;color:var(--muted);">
              ${esc(stLabels[p.status] || stLabels.ready)}${wlTxt}${p.role === 'sub' ? ` · ${L('Sub', 'Suplente')}` : ''}
            </div>
          </div>
          <div class="tb-roster-actions">
            ${isActive
              ? `<span class="tb-playing-pill">● ${L('Playing', 'En pista')}</span>`
              : `<button type="button" class="tb-play-btn" data-tb-act="set-active-player" data-team="${teamKey}" data-pid="${esc(p.id)}" title="${L('Send this player to the active match', 'Sacar a este jugador a pista')}">▶ ${L('Play', 'Jugar')}</button>`}
            <button type="button" data-tb-act="move-player" data-team="${teamKey}" data-pid="${esc(p.id)}" data-dir="up" title="${L('Move Up', 'Subir')}">↑</button>
            <button type="button" data-tb-act="move-player" data-team="${teamKey}" data-pid="${esc(p.id)}" data-dir="down" title="${L('Move Down', 'Bajar')}">↓</button>
            <button type="button" data-tb-act="edit-player" data-team="${teamKey}" data-pid="${esc(p.id)}" title="${L('Edit, save to DB or substitute', 'Editar, guardar en BD o sustituir')}">✏️</button>
            <button type="button" data-tb-act="remove-player" data-team="${teamKey}" data-pid="${esc(p.id)}" class="${isArmed ? 'danger' : ''}" title="${isArmed ? L('Click again to remove', 'Pulsa otra vez para borrar') : L('Remove player', 'Eliminar jugador')}">${isArmed ? '✓?' : '🗑'}</button>
          </div>
          ${isEditing ? `
            <div class="tb-roster-drawer">
              <div class="tb-drawer-grid">
                <div class="tb-combo-wrap">
                  <input type="text" data-tb-ep-name data-team="${teamKey}" autocomplete="off" value="${esc(p.name)}" placeholder="${L('Name (type or pick DB ▾)...', 'Nombre (escribe o elige BD ▾)...')}" />
                  <button type="button" class="tb-add-caret" data-tb-pop-btn="edit-name" data-team="${teamKey}" title="${L('Pick from Players DB', 'Elegir de Base de Datos')}">▾</button>
                </div>
                <input type="text" data-tb-ep-sponsor value="${esc(p.sponsor || '')}" placeholder="Tag" />
                <div class="tb-combo-wrap">
                  <input type="text" data-tb-ep-char data-team="${teamKey}" autocomplete="off" value="${esc(p.character || '')}" placeholder="${L('Character (pick ▾)...', 'Personaje (elige ▾)...')}" />
                  <button type="button" class="tb-add-caret" data-tb-pop-btn="edit-char" data-team="${teamKey}" title="${L('Pick character', 'Elegir personaje')}">▾</button>
                </div>
                <select data-tb-ep-role>
                  <option value="starter" ${p.role !== 'sub' ? 'selected' : ''}>${L('Starter', 'Titular')}</option>
                  <option value="sub" ${p.role === 'sub' ? 'selected' : ''}>${L('Sub', 'Suplente')}</option>
                </select>
              </div>
              <div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap;">
                <button type="button" class="primary" data-tb-act="save-edit-player" data-team="${teamKey}" data-pid="${esc(p.id)}" style="font-size:10.5px;padding:3px 9px;">💾 ${L('Save', 'Guardar')}</button>
                <button type="button" data-tb-act="pick-player-flag" data-team="${teamKey}" data-pid="${esc(p.id)}" style="font-size:10.5px;padding:3px 8px;">🏳️ ${L('Flag', 'Bandera')} (${esc([p.flag || team.flag, p.region].filter(Boolean).join(' / ') || '—')})</button>
                <button type="button" data-tb-act="save-player-db" data-team="${teamKey}" data-pid="${esc(p.id)}" style="font-size:10.5px;padding:3px 8px;" title="${L('Save to global Players Database', 'Guardar en la Base de Datos de jugadores')}">📋 ${L('Save to DB', 'Guardar en BD')}</button>
                <button type="button" data-tb-act="sub-player" data-team="${teamKey}" data-pid="${esc(p.id)}" style="font-size:10.5px;padding:3px 8px;">🔄 ${L('Substitute', 'Sustituir')}</button>
                <button type="button" data-tb-act="cancel-edit-player" style="font-size:10.5px;padding:3px 8px;">${L('Cancel', 'Cancelar')}</button>
              </div>
            </div>
          ` : ''}
          ${isSubbing ? `
            <div class="tb-roster-drawer">
              <div class="tb-drawer-grid tb-drawer-grid-sub">
                <div class="tb-combo-wrap">
                  <input type="text" data-tb-sub-name data-team="${teamKey}" autocomplete="off" placeholder="${L('Substitute (type or DB ▾)...', 'Suplente (escribe o BD ▾)...')}" />
                  <button type="button" class="tb-add-caret" data-tb-pop-btn="sub-name" data-team="${teamKey}" title="${L('Pick substitute from Players DB', 'Elegir suplente de Base de Datos')}">▾</button>
                </div>
                <div class="tb-combo-wrap">
                  <input type="text" data-tb-sub-char data-team="${teamKey}" autocomplete="off" placeholder="${L('Character (pick ▾)...', 'Personaje (elige ▾)...')}" />
                  <button type="button" class="tb-add-caret" data-tb-pop-btn="sub-char" data-team="${teamKey}" title="${L('Pick character', 'Elegir personaje')}">▾</button>
                </div>
              </div>
              <div style="display:flex;gap:4px;margin-top:6px;">
                <button type="button" class="primary" data-tb-act="confirm-sub-player" data-team="${teamKey}" data-pid="${esc(p.id)}" style="font-size:10.5px;padding:3px 9px;">🔄 ${L('Confirm Substitute', 'Confirmar Sustitución')}</button>
                <button type="button" data-tb-act="cancel-sub-player" style="font-size:10.5px;padding:3px 8px;">${L('Cancel', 'Cancelar')}</button>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('') || `<div style="font-size:11px;color:var(--muted);padding:8px;">${L('No players yet — add players below.', 'Sin jugadores todavía — añade abajo.')}</div>`;

    const filteredDb = addMode === 'db' ? filterDbPlayers(teamKey, dbQuery, dbFilter) : [];
    const emblemCount = [team.flag, team.region, team.logoUrl].filter(Boolean).length;

    return `
      <div class="tb-team-editor" data-tb-section="${secKey}" style="border-top:3px solid ${esc(team.color1 || '#dc2626')};">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <strong style="font-size:13px;">${teamKey === 'teamA' ? L('🛡️ TEAM A (LEFT)', '🛡️ EQUIPO A (IZQUIERDA)') : L('🛡️ TEAM B (RIGHT)', '🛡️ EQUIPO B (DERECHA)')}</strong>
          <span style="font-size:10.5px;color:var(--muted);">${roster.length} ${L('players', 'jugadores')}</span>
        </div>

        <div style="display:grid;grid-template-columns:1fr 78px;gap:6px;">
          <div>
            <label style="font-size:10px;">${L('Team Name', 'Nombre del Equipo')}</label>
            <input type="text" data-tb-team="${teamKey}" data-tb-tfield="name" value="${esc(team.name || '')}" maxlength="48" />
          </div>
          <div>
            <label style="font-size:10px;">${L('Short Tag', 'Siglas')}</label>
            <input type="text" data-tb-team="${teamKey}" data-tb-tfield="abbr" value="${esc(team.abbr || '')}" maxlength="10" />
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <button type="button" data-tb-act="pick-team-flag" data-team="${teamKey}" data-slot="flag" style="font-size:11px;padding:4px 8px;">🏳️ ${L('Country', 'País')}: ${esc(team.flag || '—')}</button>
          <button type="button" data-tb-act="pick-team-flag" data-team="${teamKey}" data-slot="region" style="font-size:11px;padding:4px 8px;">🗺️ ${L('Region', 'Región')}: ${esc(team.region || '—')}</button>
          <button type="button" data-tb-act="upload-team-logo" data-team="${teamKey}" style="font-size:11px;padding:4px 8px;">🖼️ ${team.logoUrl ? L('Logo ✓', 'Logo ✓') : L('Logo', 'Subir Logo')}</button>
          ${team.logoUrl ? `<button type="button" data-tb-act="clear-team-logo" data-team="${teamKey}" style="font-size:10.5px;padding:4px 6px;" title="${L('Remove custom logo', 'Quitar logo')}">✕</button>` : ''}
          <div style="margin-left:auto;display:flex;align-items:center;gap:4px;">
            <span style="font-size:10px;color:var(--muted);font-weight:700;">${L('Colors', 'Colores')}:</span>
            <input type="color" data-tb-team="${teamKey}" data-tb-tfield="color1" value="${esc(team.color1 || '#dc2626')}" title="${L('Primary Team Color', 'Color Principal del Equipo')}" style="width:28px;height:26px;padding:1px;" />
            <input type="color" data-tb-team="${teamKey}" data-tb-tfield="color2" value="${esc(team.color2 || '#facc15')}" title="${L('Secondary Team Color', 'Color Secundario del Equipo')}" style="width:28px;height:26px;padding:1px;" />
          </div>
        </div>

        ${emblemCount > 1 ? `
          <div style="display:flex;align-items:center;gap:6px;font-size:10.5px;color:var(--muted);">
            <span>${L('Show on overlay:', 'Mostrar en pantalla:')}</span>
            <select data-tb-team="${teamKey}" data-tb-tfield="emblemMode" style="width:auto;font-size:10.5px;padding:2px 6px;height:25px;">
              <option value="auto" ${team.emblemMode === 'auto' ? 'selected' : ''}>${L('Auto', 'Automático')}</option>
              ${team.flag ? `<option value="flag" ${team.emblemMode === 'flag' ? 'selected' : ''}>🏳️ ${L('Country Flag', 'Bandera País')}</option>` : ''}
              ${team.region ? `<option value="region" ${team.emblemMode === 'region' ? 'selected' : ''}>🗺️ ${L('Regional Flag', 'Bandera Regional')}</option>` : ''}
              ${team.logoUrl ? `<option value="logo" ${team.emblemMode === 'logo' ? 'selected' : ''}>🖼️ ${L('Custom Logo', 'Logo Propio')}</option>` : ''}
              ${team.logoUrl ? `<option value="both" ${team.emblemMode === 'both' ? 'selected' : ''}>🖼️+🏳️ ${L('Logo & Flag', 'Logo + Bandera')}</option>` : ''}
              <option value="none" ${team.emblemMode === 'none' ? 'selected' : ''}>🚫 ${L('None', 'Ninguno')}</option>
            </select>
          </div>
        ` : ''}

        <div class="tb-roster-list">${rosterHtml}</div>

        <div class="tb-add-block">
          <div class="tb-add-mode-bar">
            <div class="seg-bar" style="padding:2px;">
              <button type="button" data-tb-act="set-add-mode" data-team="${teamKey}" data-mode="manual" class="${addMode === 'manual' ? 'active-chip' : ''}" style="font-size:10.5px;padding:3px 9px;">✏️ ${L('Manual', 'Manual')}</button>
              <button type="button" data-tb-act="set-add-mode" data-team="${teamKey}" data-mode="db" class="${addMode === 'db' ? 'active-chip' : ''}" style="font-size:10.5px;padding:3px 9px;">📋 ${L('Players DB', 'Base de Datos')} (${dbList.length})</button>
            </div>
            ${addMode === 'manual' ? `
              <label style="display:inline-flex;align-items:center;gap:4px;font-size:10px;color:var(--muted);cursor:pointer;margin:0;text-transform:none;letter-spacing:0;">
                <input type="checkbox" data-tb-add-savedb="${teamKey}" style="width:auto;margin:0;" />
                <span>💾 ${L('Also save to DB', 'Guardar también en BD')}</span>
              </label>
            ` : ''}
          </div>

          ${addMode === 'manual' ? `
            <div class="tb-add-manual-row">
              <div class="tb-combo-wrap tb-add-name-wrap">
                <input type="text" data-tb-add-name="${teamKey}" autocomplete="off" placeholder="${L('Name (type or pick DB ▾)...', 'Nombre (escribe o elige BD ▾)...')}" />
                <button type="button" class="tb-add-caret" data-tb-pop-btn="add-name" data-team="${teamKey}" title="${L('Search saved Players DB', 'Buscar en Base de Datos')}">▾</button>
              </div>
              <input type="text" data-tb-add-sponsor="${teamKey}" placeholder="Tag" />
              <div class="tb-combo-wrap">
                <input type="text" data-tb-add-char="${teamKey}" autocomplete="off" placeholder="${L('Character ▾', 'Personaje ▾')}" />
                <button type="button" class="tb-add-caret" data-tb-pop-btn="add-char" data-team="${teamKey}" title="${L('Pick character', 'Elegir personaje')}">▾</button>
              </div>
              <button type="button" class="primary" data-tb-act="add-player" data-team="${teamKey}" style="padding:4px 10px;font-size:11px;">+ ${L('Add', 'Añadir')}</button>
            </div>
          ` : `
            <div class="tb-db-picker-box">
              <div class="tb-db-filter-row">
                <input type="text" data-tb-db-search="${teamKey}" value="${esc(dbQuery)}" placeholder="🔍 ${L('Search DB by name, tag, region, char...', 'Buscar en BD por nombre, tag, región, personaje...')}" style="flex:1;min-width:140px;font-size:11px;padding:4px 8px;" />
                <div class="seg-bar" style="padding:1px;">
                  <button type="button" data-tb-act="set-db-filter" data-team="${teamKey}" data-filter="all" class="${dbFilter === 'all' ? 'active-chip' : ''}" style="font-size:10px;padding:3px 7px;">${L('All', 'Todos')}</button>
                  ${team.region ? `<button type="button" data-tb-act="set-db-filter" data-team="${teamKey}" data-filter="region" class="${dbFilter === 'region' ? 'active-chip' : ''}" style="font-size:10px;padding:3px 7px;">🗺️ ${esc(team.region)}</button>` : ''}
                  ${team.flag ? `<button type="button" data-tb-act="set-db-filter" data-team="${teamKey}" data-filter="flag" class="${dbFilter === 'flag' ? 'active-chip' : ''}" style="font-size:10px;padding:3px 7px;">🏳️ ${esc(team.flag)}</button>` : ''}
                </div>
              </div>
              <div class="tb-db-picker-list" data-tb-db-list="${teamKey}">
                ${buildDbPlayerRowsHtml(teamKey, filteredDb, 'db')}
              </div>
            </div>
          `}
        </div>
      </div>
    `;
  }

  function buildTeamsTabHtml(tb) {
    const r = tb.rules || {};
    return `
      <div class="studio-box tb-simple-rules-bar" style="margin-bottom:4px;">
        <div class="tb-simple-rules-main">
          <div style="flex:1;min-width:200px;">
            <label style="font-size:10.5px;">${L('Event Title (optional)', 'Nombre del evento (opcional)')}</label>
            <input type="text" data-tb-root-field="title" value="${esc(tb.title || '')}" placeholder="${L('e.g. Spain vs France 5v5', 'Ej: España vs Francia 5v5')}" maxlength="64" />
          </div>
          <div style="width:195px;flex-shrink:0;">
            <label style="font-size:10.5px;">${L('First to how many wins?', '¿A cuántas victorias?')}</label>
            <div style="display:flex;align-items:center;gap:6px;">
              <input type="number" min="0" max="50" data-tb-rule-field="targetScore" value="${Number(r.targetScore ?? 5)}" style="width:68px;text-align:center;font-weight:800;" />
              <span style="font-size:10.5px;color:var(--muted);white-space:nowrap;">${Number(r.targetScore ?? 5) > 0 ? L('wins', 'victorias') : L('No limit', 'Sin límite')}</span>
            </div>
          </div>
        </div>
        <details class="tb-adv-details">
          <summary>⚙️ ${L('More options (subtitle, default FT)', 'Más opciones (subtítulo, FT por defecto)')}</summary>
          <div class="tb-adv-grid">
            <div>
              <label style="font-size:10px;">${L('Subtitle (shown on VS Splash)', 'Subtítulo (se ve en Pantalla VS)')}</label>
              <input type="text" data-tb-root-field="subtitle" value="${esc(tb.subtitle || '')}" maxlength="96" />
            </div>
            <div>
              <label style="font-size:10px;">${L('Default FT format', 'Formato FT por defecto')}</label>
              <select data-tb-rule-field="matchFormat">
                ${['FT1', 'FT2', 'FT3', 'FT5', 'FT7', 'FT10', 'BO3', 'BO5'].map(f => `<option value="${f}" ${r.matchFormat === f ? 'selected' : ''}>${f}</option>`).join('')}
              </select>
            </div>
            <div>
              <label style="font-size:10px;">${L('Points per win', 'Puntos por victoria')}</label>
              <input type="number" min="1" max="20" data-tb-rule-field="pointsPerWin" value="${Number(r.pointsPerWin ?? 1)}" />
            </div>
          </div>
        </details>
      </div>
      <div class="tb-teams-grid">
        ${buildTeamEditorCardHtml('teamA', tb.teamA)}
        ${buildTeamEditorCardHtml('teamB', tb.teamB)}
      </div>
    `;
  }

  function buildHistoryTabHtml(tb) {
    const hist = tb.history || [];
    if (!hist.length) {
      return `<div class="studio-box" style="text-align:center;padding:22px;color:var(--muted);">
        ${L(
          'No points recorded yet. Click <b>+1</b> next to either team score to award a point and log it here automatically.',
          'Todavía no hay puntos registrados. Pulsa <b>+1</b> junto al marcador de cualquier equipo para sumar un punto y guardarlo aquí automáticamente.'
        )}
      </div>`;
    }
    const rows = hist.map((h) => {
      const isEditing = editingHistoryId === h.matchId;
      const delKey = `del-h:${h.matchId}`;
      const isArmed = armedConfirmKey === delKey;
      const winTeamName = h.winnerTeam === 'teamA' ? tb.teamA.name : tb.teamB.name;
      const winColor = h.winnerTeam === 'teamA' ? (tb.teamA.color1 || '#dc2626') : (tb.teamB.color1 || '#2563eb');
      return `
        <div class="tb-hist-row" data-hist-id="${esc(h.matchId)}">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span style="padding:2px 7px;border-radius:5px;background:rgba(255,255,255,0.09);font-size:11px;font-weight:900;">#${h.matchNumber}</span>
            <strong style="font-size:12.5px;">${esc(h.playerAName)} <span style="color:#fde047;">${h.scoreA} – ${h.scoreB}</span> ${esc(h.playerBName)}</strong>
            <span style="padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:900;background:${esc(winColor)};color:#fff;">
              🏆 ${esc(winTeamName)} (+${h.pointsAwarded} pt)
            </span>
            <span style="font-size:10.5px;color:var(--muted);">${esc(h.format || 'FT3')}</span>
          </div>
          <div style="display:flex;gap:5px;">
            <button type="button" data-tb-act="edit-history" data-mid="${esc(h.matchId)}" style="font-size:11px;padding:3px 8px;">✏️ ${L('Edit', 'Editar')}</button>
            <button type="button" data-tb-act="delete-history" data-mid="${esc(h.matchId)}" class="${isArmed ? 'danger' : ''}" style="font-size:11px;padding:3px 8px;">${isArmed ? L('✓ Confirm?', '✓ ¿Borrar?') : '🗑'}</button>
          </div>
          ${isEditing ? `
            <div class="tb-hist-edit-box">
              <label style="font-size:10.5px;">${L('Winner:', 'Ganador:')}</label>
              <select data-tb-he-winner style="width:auto;">
                <option value="teamA" ${h.winnerTeam === 'teamA' ? 'selected' : ''}>${esc(tb.teamA.name)} (${esc(h.playerAName)})</option>
                <option value="teamB" ${h.winnerTeam === 'teamB' ? 'selected' : ''}>${esc(tb.teamB.name)} (${esc(h.playerBName)})</option>
              </select>
              <label style="font-size:10.5px;">${L('Score:', 'Tanteo:')}</label>
              <input type="number" min="0" max="99" data-tb-he-sa value="${h.scoreA}" style="width:58px;" />
              <span>–</span>
              <input type="number" min="0" max="99" data-tb-he-sb value="${h.scoreB}" style="width:58px;" />
              <label style="font-size:10.5px;">Pts:</label>
              <input type="number" min="0" max="20" data-tb-he-pts value="${h.pointsAwarded}" style="width:54px;" />
              <button type="button" class="primary" data-tb-act="save-history" data-mid="${esc(h.matchId)}" style="font-size:11px;padding:4px 10px;">💾 ${L('Save Correction', 'Guardar Corrección')}</button>
              <button type="button" data-tb-act="cancel-history" style="font-size:11px;padding:4px 8px;">${L('Cancel', 'Cancelar')}</button>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
    return `<div class="tb-history-list">${rows}</div>`;
  }

  /* =========================================================================
     STYLE STUDIO TAB (4️⃣ Design & Colors) — 5 Clean Sub-Pills
     ========================================================================= */
  function buildStyleSubThemeHtml(tb, st) {
    const designs = (window.FGC_TB_DESIGNS || []).filter(d => designCatFilter === 'all' || d.cat === designCatFilter);
    const vsDesigns = window.FGC_VS_DESIGNS || P.VS_DESIGNS || [];
    const isSyncedVs = st.design === 'sync-vs';
    const curSyncedId = st.syncedVsDesign || P.getState?.()?.vs?.design || (vsDesigns[0]?.id || '');

    const designCardsHtml = designs.map(d => `
      <button type="button" class="tb-design-card ${st.design === d.id ? 'active' : ''}" data-tb-act="pick-design" data-design="${esc(d.id)}">
        <div class="tb-design-swatch" style="background:${esc(d.swatch)};">${esc(d.cat.toUpperCase())}</div>
        <div class="tb-design-name">${esc(d.name)}</div>
        <div class="tb-design-desc">${esc(d.desc)}</div>
      </button>
    `).join('');
    const vsDesignOpts = vsDesigns.map(vd => `<option value="${esc(vd.id)}" ${curSyncedId === vd.id ? 'selected' : ''}>${esc(vd.name)}</option>`).join('');

    return `
      <div class="studio-box" data-tb-section="tb-vs-sync">
        <div class="tb-vs-sync-banner ${isSyncedVs ? 'is-synced' : ''}">
          <div style="min-width:220px;flex:1;">
            <strong style="font-size:12.5px;color:#fde047;">⚔️ ${L(`Adapt ANY Existing VS Design (${vsDesigns.length} Presets)`, `Adaptar CUALQUIER Diseño VS Existente (${vsDesigns.length} Presets)`)}</strong>
            <div style="font-size:10.5px;color:#cbd5e1;margin-top:2px;">
              ${L('Click any design in the right VS Designs sidebar — or pick one here — to adapt its palette to Team Battle!', 'Clica cualquier diseño de la barra derecha de Diseños VS — o elígelo aquí — para adaptarlo a Team Battle.')}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <select data-tb-act="pick-synced-vs" style="width:auto;min-width:190px;font-size:11px;padding:4px 7px;">${vsDesignOpts}</select>
            <button type="button" class="${isSyncedVs ? 'active-chip' : 'primary'}" data-tb-act="enable-vs-sync" style="font-size:11px;padding:5px 10px;">
              ${isSyncedVs ? L('✅ Synced with VS Design', '✅ Usando Diseño VS') : L('✨ Use This VS Design', '✨ Adaptar Este Diseño VS')}
            </button>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
          <h3 style="margin:0;">🛡️ ${L('Dedicated Team Battle Designs (6 Architectures)', 'Diseños Dedicados de Team Battle (6 Arquitecturas)')}</h3>
          <div class="seg-bar">
            ${[['all', L('All (6)', 'Todos (6)')], ['national', L('🌍 National', '🌍 Nacional')], ['regional', L('🗺️ Regional', '🗺️ Regional')], ['crew', '⚡ Crew / Club']].map(([k, lbl]) => `
              <button type="button" data-tb-act="filter-design" data-cat="${k}" class="${designCatFilter === k ? 'active-chip' : ''}" style="font-size:10.5px;padding:3px 8px;">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <div class="tb-design-grid">${designCardsHtml}</div>
      </div>

      <div class="studio-box" data-tb-section="tb-colors">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px;">
          <h3 style="margin:0;">🎨 ${L('Colors, Surfaces & Borders', 'Colores, Superficies y Bordes')}</h3>
          <button type="button" class="mini-tool-btn" data-tb-act="reset-tb-colors">↺ ${L('Auto Colors', 'Colores Auto')}</button>
        </div>
        <div class="tb-color-grid" style="margin-bottom:9px;">
          <div class="color-pick">${L('Accent', 'Acento')} <input type="color" data-tb-style="vsAccent" value="${esc(st.vsAccent || '#facc15')}" /></div>
          <div class="color-pick">${L('Panels', 'Paneles')} <input type="color" data-tb-style="vsSurfaceBg" value="${esc(st.vsSurfaceBg || '#0b1122')}" /></div>
          <div class="color-pick">${L('Header', 'Cabecera')} <input type="color" data-tb-style="vsHeaderBg" value="${esc(st.vsHeaderBg || '#0a0f1e')}" /></div>
          <div class="color-pick">${L('Score Box', 'Marcador')} <input type="color" data-tb-style="vsScoreBoxBg" value="${esc(st.vsScoreBoxBg || '#050810')}" /></div>
          <div class="color-pick">${L('Borders', 'Bordes')} <input type="color" data-tb-style="vsBorderColor" value="${esc(st.vsBorderColor || '#facc15')}" /></div>
          <div class="color-pick">${L('Text', 'Texto')} <input type="color" data-tb-style="vsTextColor" value="${esc(st.vsTextColor || '#ffffff')}" /></div>
          <div class="color-pick">${L('Subtext', 'Subtexto')} <input type="color" data-tb-style="vsMutedColor" value="${esc(st.vsMutedColor || '#94a3b8')}" /></div>
          <div class="color-pick">${L('BG 1', 'Fondo 1')} <input type="color" data-tb-style="vsBg1" value="${esc(st.vsBg1 || '#0b1224')}" /></div>
          <div class="color-pick">${L('BG 2', 'Fondo 2')} <input type="color" data-tb-style="vsBg2" value="${esc(st.vsBg2 || '#05070e')}" /></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;margin-bottom:8px;">
          <div>
            <label style="font-size:10px;">${L('Background Mode', 'Modo de Fondo')}</label>
            <select data-tb-style="vsBgMode">
              <option value="theme" ${st.vsBgMode === 'theme' ? 'selected' : ''}>${L('From Design / VS', 'Del Diseño / VS')}</option>
              <option value="team-gradient" ${st.vsBgMode === 'team-gradient' ? 'selected' : ''}>${L('Team Color Gradient', 'Degradado de Equipos')}</option>
              <option value="custom" ${st.vsBgMode === 'custom' ? 'selected' : ''}>${L('Custom BG1/BG2', 'Propio BG1/BG2')}</option>
              <option value="transparent" ${st.vsBgMode === 'transparent' ? 'selected' : ''}>${L('Transparent (OBS Alpha)', 'Transparente (Alpha OBS)')}</option>
            </select>
          </div>
          <div>
            <label style="font-size:10px;">${L('Backdrop Pattern', 'Patrón de Fondo')}</label>
            <select data-tb-style="vsPattern">
              <option value="theme" ${st.vsPattern === 'theme' ? 'selected' : ''}>${L('From Design', 'Del Diseño')}</option>
              <option value="diagonal" ${st.vsPattern === 'diagonal' ? 'selected' : ''}>${L('Diagonal Stripes', 'Rayas Diagonales')}</option>
              <option value="grid" ${st.vsPattern === 'grid' ? 'selected' : ''}>${L('Esports Grid', 'Cuadrícula Esports')}</option>
              <option value="dots" ${st.vsPattern === 'dots' ? 'selected' : ''}>${L('Halftone Dots', 'Puntos Halftone')}</option>
              <option value="hex" ${st.vsPattern === 'hex' ? 'selected' : ''}>${L('Tech Cross', 'Trama Tech')}</option>
              <option value="none" ${st.vsPattern === 'none' ? 'selected' : ''}>${L('None', 'Sin Patrón')}</option>
            </select>
          </div>
          <div>
            <label style="font-size:10px;">${L('VS Emblem Text', 'Texto VS')}</label>
            <input type="text" data-tb-style="vsEmblemText" value="${esc(st.vsEmblemText || 'VS')}" maxlength="8" />
          </div>
        </div>
        <div class="sliders-grid" style="grid-template-columns:1fr 1fr 1fr 1fr;margin-bottom:8px;">
          <div class="slider-box">
            <div class="slider-head"><span>${L('Opacity', 'Opacidad')}</span><b>${Number(st.vsSurfaceOpacity ?? 92)}%</b></div>
            <input type="range" min="25" max="100" step="5" value="${Number(st.vsSurfaceOpacity ?? 92)}" data-tb-style-num="vsSurfaceOpacity" />
          </div>
          <div class="slider-box">
            <div class="slider-head"><span>${L('Border W', 'Grosor')}</span><b>${Number(st.vsBorderWidth ?? 2)}px</b></div>
            <input type="range" min="0" max="6" step="1" value="${Number(st.vsBorderWidth ?? 2)}" data-tb-style-num="vsBorderWidth" />
          </div>
          <div class="slider-box">
            <div class="slider-head"><span>${L('Radius', 'Esquinas')}</span><b>${Number(st.vsBorderRadius ?? -1) < 0 ? 'Auto' : `${st.vsBorderRadius}px`}</b></div>
            <input type="range" min="-1" max="28" step="1" value="${Number(st.vsBorderRadius ?? -1)}" data-tb-style-num="vsBorderRadius" />
          </div>
          <div class="slider-box">
            <div class="slider-head"><span>${L('Pattern', 'Patrón')}</span><b>${Number(st.vsPatternOpacity ?? 100)}%</b></div>
            <input type="range" min="0" max="100" step="10" value="${Number(st.vsPatternOpacity ?? 100)}" data-tb-style-num="vsPatternOpacity" />
          </div>
        </div>
        <div class="toggles-row">
          <label class="toggle-item"><input type="checkbox" data-tb-style-chk="vsUseTeamColors" ${st.vsUseTeamColors !== false ? 'checked' : ''} /> ${L('Tint with Team A/B Colors', 'Usar colores de Equipo A/B')}</label>
          <label class="toggle-item"><input type="checkbox" data-tb-style-chk="vsShowChars" ${st.vsShowChars !== false ? 'checked' : ''} /> ${L('Chars', 'Personajes')}</label>
          <label class="toggle-item"><input type="checkbox" data-tb-style-chk="vsShowAvatars" ${st.vsShowAvatars !== false ? 'checked' : ''} /> ${L('Avatars', 'Avatares')}</label>
          <label class="toggle-item"><input type="checkbox" data-tb-style-chk="vsShowFlags" ${st.vsShowFlags !== false ? 'checked' : ''} /> ${L('Flags', 'Banderas')}</label>
          <label class="toggle-item"><input type="checkbox" data-tb-style-chk="vsShowTeamScore" ${st.vsShowTeamScore !== false ? 'checked' : ''} /> ${L('Team Score', 'Marcador Eq.')}</label>
          <label class="toggle-item"><input type="checkbox" data-tb-style-chk="vsShowRosterCount" ${st.vsShowRosterCount !== false ? 'checked' : ''} /> ${L('Count', 'Contador')}</label>
          <label class="toggle-item"><input type="checkbox" data-tb-style-chk="vsShowPlayerStatus" ${st.vsShowPlayerStatus !== false ? 'checked' : ''} /> ${L('Status', 'Estado')}</label>
        </div>
      </div>
    `;
  }

  function buildStyleSubFlagBgHtml(tb, st) {
    const buildTeamBackdropCard = (prefix, team, label) => {
      const src = st[`flagBg${prefix}Source`] || 'auto';
      const customUrl = st[`flagBg${prefix}CustomUrl`] || '';
      const anim = st[`flagBg${prefix}Anim`] || 'inherit';
      return `
        <div class="studio-box" style="border-top:3px solid ${esc(team?.color1 || '#3b82f6')};">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;">
            <strong style="font-size:12px;">🏳️ ${esc(label)}: ${esc(team?.name || prefix)}</strong>
            <div style="display:flex;gap:4px;">
              <button type="button" data-tb-act="upload-flagbg" data-side="${prefix}" style="font-size:10px;padding:3px 7px;">⬆ ${L('Custom Image', 'Imagen Propia')}</button>
              ${customUrl ? `<button type="button" data-tb-act="clear-flagbg" data-side="${prefix}" style="font-size:10px;padding:3px 6px;">✕</button>` : ''}
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:7px;">
            <div>
              <label style="font-size:10px;">${L('Backdrop Source', 'Fuente de Fondo')}</label>
              <select data-tb-style="flagBg${prefix}Source">
                <option value="auto" ${src === 'auto' ? 'selected' : ''}>${L('Auto (Team Flag/Region/Logo)', 'Auto (Bandera/Región/Logo)')}</option>
                <option value="flag" ${src === 'flag' ? 'selected' : ''}>🏳️ ${L('Country Flag', 'Bandera País')}</option>
                <option value="region" ${src === 'region' ? 'selected' : ''}>🗺️ ${L('Regional Flag', 'Bandera Regional')}</option>
                <option value="logo" ${src === 'logo' ? 'selected' : ''}>🏷️ ${L('Team Logo', 'Logo del Equipo')}</option>
                <option value="custom" ${src === 'custom' ? 'selected' : ''}>🖼️ ${L('Custom Uploaded Image', 'Imagen Propia Subida')}</option>
                <option value="none" ${src === 'none' ? 'selected' : ''}>🚫 ${L('None (Off)', 'Desactivada')}</option>
              </select>
            </div>
            <div>
              <label style="font-size:10px;">${L('Side Animation', 'Animación Lado')}</label>
              <select data-tb-style="flagBg${prefix}Anim">
                <option value="inherit" ${anim === 'inherit' ? 'selected' : ''}>${L('Inherit Global', 'Igual que Global')}</option>
                <option value="fade-both" ${anim === 'fade-both' ? 'selected' : ''}>🌊 Fade In + Out</option>
                <option value="fade-in" ${anim === 'fade-in' ? 'selected' : ''}>🌅 Fade In</option>
                <option value="fade-out" ${anim === 'fade-out' ? 'selected' : ''}>🌇 Fade Out</option>
                <option value="static" ${anim === 'static' ? 'selected' : ''}>📌 Static</option>
                <option value="off" ${anim === 'off' ? 'selected' : ''}>🚫 Off</option>
              </select>
            </div>
          </div>
          <div class="sliders-grid" style="grid-template-columns:1fr 1fr 1fr;">
            <div class="slider-box">
              <div class="slider-head"><span>${L('Pos X', 'Pos X')}</span><b>${Number(st[`flagBg${prefix}PosX`] || 0)}%</b></div>
              <input type="range" min="-50" max="50" step="2" value="${Number(st[`flagBg${prefix}PosX`] || 0)}" data-tb-style-num="flagBg${prefix}PosX" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Pos Y', 'Pos Y')}</span><b>${Number(st[`flagBg${prefix}PosY`] || 0)}%</b></div>
              <input type="range" min="-50" max="50" step="2" value="${Number(st[`flagBg${prefix}PosY`] || 0)}" data-tb-style-num="flagBg${prefix}PosY" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Scale', 'Escala')}</span><b>${Number(st[`flagBg${prefix}Scale`] ?? 100)}%</b></div>
              <input type="range" min="50" max="220" step="4" value="${Number(st[`flagBg${prefix}Scale`] ?? 100)}" data-tb-style-num="flagBg${prefix}Scale" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Intensity', 'Intensidad')}</span><b>${Number(st[`flagBg${prefix}Opacity`] ?? 100)}%</b></div>
              <input type="range" min="0" max="100" step="5" value="${Number(st[`flagBg${prefix}Opacity`] ?? 100)}" data-tb-style-num="flagBg${prefix}Opacity" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Blur', 'Desenfoque')}</span><b>${Number(st[`flagBg${prefix}Blur`] ?? 2)}px</b></div>
              <input type="range" min="0" max="20" step="1" value="${Number(st[`flagBg${prefix}Blur`] ?? 2)}" data-tb-style-num="flagBg${prefix}Blur" />
            </div>
          </div>
        </div>
      `;
    };

    return `
      <div class="studio-box" data-tb-section="tb-flagbg">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <h3 style="margin:0;">🏳️ TEAM FLAG BACKDROP — ${L('Animated Dual-Team Flags & Emblems', 'Banderas y Emblemas Animados de Fondo')}</h3>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button type="button" class="mini-tool-btn" data-tb-act="reset-flagbg">↺ ${L('Center 50/50', 'Centrar 50/50')}</button>
            <label class="toggle-item" style="border-color:rgba(250,204,21,0.55);background:rgba(250,204,21,0.1);">
              <input type="checkbox" data-tb-style-chk="flagBgEnabled" ${st.flagBgEnabled ? 'checked' : ''} />
              <b>${L('Enable Team Flag Backdrop', 'Activar Banderas Animadas de Fondo')}</b>
            </label>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:8px;">
          <div>
            <label style="font-size:10px;">${L('Backdrop Layout', 'Disposición del Fondo')}</label>
            <select data-tb-style="flagBgLayout">
              <option value="split-fade" ${st.flagBgLayout === 'split-fade' ? 'selected' : ''}>🌗 ${L('Split Fade (Left A / Right B)', 'División Difuminada (Izq A / Der B)')}</option>
              <option value="center-blend" ${st.flagBgLayout === 'center-blend' ? 'selected' : ''}>🌫️ ${L('Center Soft Blend', 'Fusión Suave al Centro')}</option>
              <option value="split-divider" ${st.flagBgLayout === 'split-divider' ? 'selected' : ''}>⚡ ${L('Diagonal Split Divider', 'Corte Diagonal Central')}</option>
              <option value="behind-rosters" ${st.flagBgLayout === 'behind-rosters' ? 'selected' : ''}>🃏 ${L('Behind Roster Panels', 'Detrás de las Plantillas')}</option>
              <option value="color-wash" ${st.flagBgLayout === 'color-wash' ? 'selected' : ''}>🎨 ${L('Atmospheric Color Wash', 'Atmósfera Difuminada')}</option>
            </select>
          </div>
          <div>
            <label style="font-size:10px;">${L('Animation Mode', 'Animación Fade')}</label>
            <select data-tb-style="flagBgAnim">
              <option value="fade-both" ${st.flagBgAnim === 'fade-both' ? 'selected' : ''}>🌊 ${L('Smooth Fade In + Fade Out (Loop)', 'Fade In + Fade Out Suave (Bucle)')}</option>
              <option value="fade-in" ${st.flagBgAnim === 'fade-in' ? 'selected' : ''}>🌅 ${L('Fade In Only', 'Solo Fade In')}</option>
              <option value="fade-out" ${st.flagBgAnim === 'fade-out' ? 'selected' : ''}>🌇 ${L('Fade Out Only', 'Solo Fade Out')}</option>
              <option value="static" ${st.flagBgAnim === 'static' ? 'selected' : ''}>📌 ${L('Static (No Motion)', 'Estático (Sin Movimiento)')}</option>
              <option value="off" ${st.flagBgAnim === 'off' ? 'selected' : ''}>🚫 ${L('Off', 'Apagado')}</option>
            </select>
          </div>
        </div>

        <div class="sliders-grid" style="grid-template-columns:repeat(3, 1fr);margin-bottom:8px;">
          <div class="slider-box">
            <div class="slider-head"><span>${L('Min Opacity', 'Opac. Mín.')}</span><b>${Number(st.flagBgMinOpacity ?? 8)}%</b></div>
            <input type="range" min="0" max="80" step="2" value="${Number(st.flagBgMinOpacity ?? 8)}" data-tb-style-num="flagBgMinOpacity" />
          </div>
          <div class="slider-box">
            <div class="slider-head"><span>${L('Max Opacity', 'Opac. Máx.')}</span><b>${Number(st.flagBgMaxOpacity ?? 34)}%</b></div>
            <input type="range" min="5" max="100" step="2" value="${Number(st.flagBgMaxOpacity ?? 34)}" data-tb-style-num="flagBgMaxOpacity" />
          </div>
          <div class="slider-box">
            <div class="slider-head"><span>${L('Speed', 'Velocidad')}</span><b>${Number(st.flagBgSpeed ?? 1).toFixed(1)}×</b></div>
            <input type="range" min="0.3" max="3" step="0.1" value="${Number(st.flagBgSpeed ?? 1)}" data-tb-style-num="flagBgSpeed" />
          </div>
          <div class="slider-box">
            <div class="slider-head"><span>${L('Fade In (s)', 'Fade In (s)')}</span><b>${Number(st.flagBgFadeInSec ?? 2.6).toFixed(1)}s</b></div>
            <input type="range" min="0.4" max="10" step="0.2" value="${Number(st.flagBgFadeInSec ?? 2.6)}" data-tb-style-num="flagBgFadeInSec" />
          </div>
          <div class="slider-box">
            <div class="slider-head"><span>${L('Hold (s)', 'Pausa (s)')}</span><b>${Number(st.flagBgHoldSec ?? 1.8).toFixed(1)}s</b></div>
            <input type="range" min="0" max="10" step="0.2" value="${Number(st.flagBgHoldSec ?? 1.8)}" data-tb-style-num="flagBgHoldSec" />
          </div>
          <div class="slider-box">
            <div class="slider-head"><span>${L('Fade Out (s)', 'Fade Out (s)')}</span><b>${Number(st.flagBgFadeOutSec ?? 2.6).toFixed(1)}s</b></div>
            <input type="range" min="0.4" max="10" step="0.2" value="${Number(st.flagBgFadeOutSec ?? 2.6)}" data-tb-style-num="flagBgFadeOutSec" />
          </div>
        </div>
        <div style="font-size:10.5px;color:var(--muted);">
          ✨ ${L('Zero-flicker persistent layer: updating scores or players never resets the fade animation. PNG Export automatically captures a crisp peak frame.', 'Capa persistente sin parpadeos: actualizar puntos o jugadores nunca reinicia la animación. Export PNG captura siempre un fotograma nítido.')}
        </div>
      </div>

      <div class="tb-teams-grid" style="margin-top:8px;">
        ${buildTeamBackdropCard('A', tb.teamA, L('Team A Backdrop', 'Fondo Equipo A'))}
        ${buildTeamBackdropCard('B', tb.teamB, L('Team B Backdrop', 'Fondo Equipo B'))}
      </div>
    `;
  }

  function buildStyleSubGeometryHtml(tb, st) {
    const ep = (st.vsElemPos && st.vsElemPos[activeElemPosKey]) || { x: 0, y: 0, scale: 100 };
    const elemLabels = [
      ['header',   L('🏆 Top Header', '🏆 Cabecera')],
      ['teamA',    L('🛡️ Team A Header', '🛡️ Cabecera Eq. A')],
      ['teamB',    L('🛡️ Team B Header', '🛡️ Cabecera Eq. B')],
      ['score',    L('📊 Collective Score', '📊 Marcador')],
      ['cardsA',   L('🃏 Team A Cards', '🃏 Tarjetas Eq. A')],
      ['cardsB',   L('🃏 Team B Cards', '🃏 Tarjetas Eq. B')],
      ['amPlateA', L('🏷️ Active Match Plate A', '🏷️ Placa Luchador A')],
      ['amPlateB', L('🏷️ Active Match Plate B', '🏷️ Placa Luchador B')],
      ['amVs',     L('⚔️ Active Match VS Center', '⚔️ Centro VS Activo')],
      ['footer',   L('📝 Footer / Next Match Bar', '📝 Pie / Siguiente Combate')]
    ];

    return `
      <div class="studio-grid">
        <div class="studio-box" data-tb-section="tb-shapes">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;">
            <h3 style="margin:0;">📐 ${L('Card Scale, Dimensions & Shapes', 'Card Scale, Dimensiones y Formas')}</h3>
            <button type="button" class="mini-tool-btn" data-tb-act="reset-tb-geom">↺ ${L('Reset Geometry', 'Reiniciar Geometría')}</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:8px;">
            <div>
              <label style="font-size:10px;">${L('VS Sub-View', 'Sub-Vista VS')}</label>
              <select data-tb-style="vsSubMode">
                <option value="overview" ${st.vsSubMode !== 'active-match' ? 'selected' : ''}>📋 ${L('Overview (Full Rosters)', 'Vista General (Plantillas)')}</option>
                <option value="active-match" ${st.vsSubMode === 'active-match' ? 'selected' : ''}>⚔️ ${L('Active Individual Match', 'Combate Individual Activo')}</option>
              </select>
            </div>
            <div>
              <label style="font-size:10px;">${L('Board Layout', 'Disposición Tablero')}</label>
              <select data-tb-style="vsBoardLayout">
                <option value="columns" ${st.vsBoardLayout === 'columns' ? 'selected' : ''}>${L('Dual Columns', 'Columnas Dobles')}</option>
                <option value="compact-grid" ${st.vsBoardLayout === 'compact-grid' ? 'selected' : ''}>${L('Compact 2-Col Grid', 'Rejilla 2 Columnas')}</option>
                <option value="split-tower" ${st.vsBoardLayout === 'split-tower' ? 'selected' : ''}>${L('Center Score Tower', 'Torre Central')}</option>
              </select>
            </div>
            <div>
              <label style="font-size:10px;">${L('Cards Shape', 'Forma Tarjetas')}</label>
              <select data-tb-style="vsCardShape">
                <option value="theme" ${st.vsCardShape === 'theme' ? 'selected' : ''}>${L('From Design', 'Del Diseño')}</option>
                <option value="rounded" ${st.vsCardShape === 'rounded' ? 'selected' : ''}>${L('Rounded', 'Redondeadas')}</option>
                <option value="sharp" ${st.vsCardShape === 'sharp' ? 'selected' : ''}>${L('Sharp 90°', 'Rectas 90°')}</option>
                <option value="chamfer" ${st.vsCardShape === 'chamfer' ? 'selected' : ''}>${L('Octagonal Chamfer', 'Bisel Octogonal')}</option>
                <option value="skew" ${st.vsCardShape === 'skew' ? 'selected' : ''}>${L('Angled Slash', 'Corte Inclinado')}</option>
                <option value="pill" ${st.vsCardShape === 'pill' ? 'selected' : ''}>${L('Pill Capsule', 'Cápsula / Pill')}</option>
                <option value="comic" ${st.vsCardShape === 'comic' ? 'selected' : ''}>${L('Comic Shadow', 'Cómic')}</option>
              </select>
            </div>
            <div>
              <label style="font-size:10px;">${L('Header / Score Shape', 'Forma Cabecera')}</label>
              <select data-tb-style="vsHeaderShape">
                <option value="theme" ${st.vsHeaderShape === 'theme' ? 'selected' : ''}>${L('From Design', 'Del Diseño')}</option>
                <option value="rounded" ${st.vsHeaderShape === 'rounded' ? 'selected' : ''}>${L('Rounded', 'Redondeada')}</option>
                <option value="sharp" ${st.vsHeaderShape === 'sharp' ? 'selected' : ''}>${L('Sharp Rect', 'Recta')}</option>
                <option value="chamfer" ${st.vsHeaderShape === 'chamfer' ? 'selected' : ''}>${L('Hex Chamfer', 'Hexagonal')}</option>
                <option value="trapezoid" ${st.vsHeaderShape === 'trapezoid' ? 'selected' : ''}>${L('Trapezoid', 'Trapecio TV')}</option>
                <option value="minimal" ${st.vsHeaderShape === 'minimal' ? 'selected' : ''}>${L('Minimal', 'Minimalista')}</option>
              </select>
            </div>
            <div>
              <label style="font-size:10px;">${L('Score Box Shape', 'Forma Marcador')}</label>
              <select data-tb-style="vsScoreShape">
                <option value="theme" ${st.vsScoreShape === 'theme' ? 'selected' : ''}>${L('From Design', 'Del Diseño')}</option>
                <option value="rounded" ${st.vsScoreShape === 'rounded' ? 'selected' : ''}>${L('Rounded', 'Redondeado')}</option>
                <option value="sharp" ${st.vsScoreShape === 'sharp' ? 'selected' : ''}>${L('Sharp Square', 'Cuadrado')}</option>
                <option value="hex" ${st.vsScoreShape === 'hex' ? 'selected' : ''}>${L('Hexagonal', 'Hexágono')}</option>
                <option value="circle" ${st.vsScoreShape === 'circle' ? 'selected' : ''}>${L('Circle', 'Círculo')}</option>
                <option value="skew" ${st.vsScoreShape === 'skew' ? 'selected' : ''}>${L('Skew', 'Inclinado')}</option>
              </select>
            </div>
            <div>
              <label style="font-size:10px;">${L('Card Alignment', 'Alineación Tarjetas')}</label>
              <select data-tb-style="vsCardAlign">
                <option value="left" ${st.vsCardAlign === 'left' ? 'selected' : ''}>${L('Left', 'Izquierda')}</option>
                <option value="center" ${st.vsCardAlign === 'center' ? 'selected' : ''}>${L('Center', 'Centro')}</option>
                <option value="right" ${st.vsCardAlign === 'right' ? 'selected' : ''}>${L('Right', 'Derecha')}</option>
              </select>
            </div>
          </div>

          <div class="sliders-grid" style="grid-template-columns:1fr 1fr 1fr;">
            <div class="slider-box">
              <div class="slider-head"><span><b>Card Scale</b></span><b>${Number(st.vsCardSize ?? 100)}%</b></div>
              <input type="range" min="65" max="150" step="5" value="${Number(st.vsCardSize ?? 100)}" data-tb-style-num="vsCardSize" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Card Width', 'Ancho')}</span><b>${Number(st.vsCardWidth ?? 100)}%</b></div>
              <input type="range" min="55" max="100" step="5" value="${Number(st.vsCardWidth ?? 100)}" data-tb-style-num="vsCardWidth" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Card Height', 'Alto')}</span><b>${Number(st.vsCardHeight || 0) >= 48 ? `${st.vsCardHeight}px` : 'Auto'}</b></div>
              <input type="range" min="0" max="180" step="4" value="${Number(st.vsCardHeight || 0)}" data-tb-style-num="vsCardHeight" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Padding', 'Relleno')}</span><b>${Number(st.vsCardPad ?? 10)}px</b></div>
              <input type="range" min="2" max="28" step="2" value="${Number(st.vsCardPad ?? 10)}" data-tb-style-num="vsCardPad" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Gap', 'Hueco')}</span><b>${Number(st.vsCardGap ?? 10)}px</b></div>
              <input type="range" min="2" max="32" step="2" value="${Number(st.vsCardGap ?? 10)}" data-tb-style-num="vsCardGap" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Rotation', 'Rotación')}</span><b>${Number(st.vsCardRotate ?? 0)}°</b></div>
              <input type="range" min="-10" max="10" step="1" value="${Number(st.vsCardRotate ?? 0)}" data-tb-style-num="vsCardRotate" />
            </div>
          </div>
        </div>

        <div class="studio-box" data-tb-section="tb-elempos">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;">
            <h3 style="margin:0;">✋ ${L('Per-Element Position & Drag', 'Posición por Elemento y Arrastre')}</h3>
            <button type="button" class="mini-tool-btn" data-tb-act="reset-tb-elempos">↺ ${L('Reset All Drag', 'Resetear Posiciones')}</button>
          </div>
          <div style="font-size:10.5px;color:#93c5fd;margin-bottom:8px;">
            ✋ ${L('Drag any block directly on the preview above (double-click to reset), or fine-tune X / Y / Scale below:', 'Arrastra cualquier bloque directamente en la preview superior (doble clic reinicia), o ajusta X / Y / Escala aquí:')}
          </div>
          <div style="margin-bottom:8px;">
            <label style="font-size:10px;">${L('Select Element to Position', 'Elemento a Posicionar')}</label>
            <select data-tb-act="pick-elempos-key">
              ${elemLabels.map(([k, lbl]) => `<option value="${k}" ${activeElemPosKey === k ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
          </div>
          <div class="sliders-grid" style="grid-template-columns:1fr 1fr 1fr;">
            <div class="slider-box">
              <div class="slider-head"><span>Pos X</span><b>${Number(ep.x || 0)}px</b></div>
              <input type="range" min="-500" max="500" step="2" value="${Number(ep.x || 0)}" data-tb-epos-field="x" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>Pos Y</span><b>${Number(ep.y || 0)}px</b></div>
              <input type="range" min="-450" max="450" step="2" value="${Number(ep.y || 0)}" data-tb-epos-field="y" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Scale', 'Escala')}</span><b>${Number(ep.scale ?? 100)}%</b></div>
              <input type="range" min="50" max="160" step="5" value="${Number(ep.scale ?? 100)}" data-tb-epos-field="scale" />
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function buildStyleSubTypographyHtml(tb, st) {
    const tc = (st.textCfg && st.textCfg[activeTextKey]) || { font: 'inherit', size: 100, weight: 0, color: '', align: 'inherit', letterSpacing: 0, offsetX: 0, offsetY: 0 };
    const customFonts = window.FGC_CUSTOM_FONTS?.getFonts?.() || [];
    const textTargets = [
      ['teamA',   L('🛡️ Team A Name',     '🛡️ Nombre Equipo A')],
      ['teamB',   L('🛡️ Team B Name',     '🛡️ Nombre Equipo B')],
      ['players', L('🧑 Player Names',     '🧑 Nombres Jugadores')],
      ['scores',  L('🔢 Collective Scores','🔢 Marcadores')],
      ['header',  L('🏆 Header Title',     '🏆 Título Cabecera')],
      ['vs',      L('⚔️ VS Emblem Text',   '⚔️ Texto VS')]
    ];

    return `
      <div class="studio-grid">
        <div class="studio-box" data-tb-section="tb-fonts">
          <h3>💻 ${L('Global Font & Custom PC Fonts', 'Fuente Global y Fuentes del PC')}</h3>
          <div style="margin-bottom:8px;">
            <label style="font-size:10px;">${L('Global Team Battle Display Font (Built-in + PC Fonts)', 'Fuente Principal de Team Battle (Incluye Fuentes PC)')}</label>
            <select data-tb-style="vsFont">${buildFontOptionsHtml(st.vsFont || 'theme', 'theme')}</select>
          </div>
          <div style="padding:8px 10px;border-radius:8px;background:rgba(15,23,42,0.7);border:1px solid rgba(96,165,250,0.3);margin-bottom:8px;">
            <div style="font-size:11px;font-weight:800;color:#93c5fd;margin-bottom:6px;">📁 ${L('Load Font From Your PC (.TTF / .OTF / .WOFF / .WOFF2)', 'Cargar Fuente Desde tu PC (.TTF / .OTF / .WOFF / .WOFF2)')}</div>
            <button type="button" class="primary" data-tb-act="upload-pc-font" data-apply-field="vsFont" style="width:100%;font-size:11px;padding:6px 10px;margin-bottom:8px;">
              ⬆️ ${L('Upload PC Font File (.ttf, .otf, .woff, .woff2)', 'Subir Archivo de Fuente (.ttf, .otf, .woff, .woff2)')}
            </button>
            <div style="font-size:10.5px;font-weight:700;color:var(--muted);margin-bottom:4px;">🖥️ ${L('Or enter an installed local PC font name:', 'O escribe el nombre de una fuente instalada en tu PC:')}</div>
            <div style="display:flex;gap:5px;">
              <input type="text" data-tb-sys-font-inp="vs" placeholder="${L('e.g. Georgia, Impact, Segoe UI, Arial Black...', 'ej. Georgia, Impact, Segoe UI, Arial Black...')}" style="flex:1;" />
              <button type="button" class="primary" data-tb-act="add-sys-font" data-inp="vs" data-apply-field="vsFont" style="font-size:11px;padding:4px 10px;">+ ${L('Add & Apply', 'Añadir y Aplicar')}</button>
            </div>
            ${lastFontCheckMsg ? (lastFontCheckMsg.ok
              ? `<div class="tb-font-ok">✅ ${L(`"${esc(lastFontCheckMsg.family)}" detected on this PC and saved to Custom Fonts!`, `"${esc(lastFontCheckMsg.family)}" detectada en este PC y guardada en Fuentes Personalizadas.`)}</div>`
              : `<div class="tb-font-warn">⚠️ ${L(`"${esc(lastFontCheckMsg.family)}" was NOT detected locally in the browser. It was saved, but may fall back unless you upload its .TTF/.OTF file above.`, `"${esc(lastFontCheckMsg.family)}" NO se detectó instalada en el navegador. Se ha guardado, pero podría usar fuente de respaldo salvo que subas su archivo .TTF/.OTF arriba.`)}</div>`
            ) : ''}
          </div>
          <div style="font-size:10.5px;color:var(--muted);">
            ${L(`Loaded Custom PC Fonts: <b>${customFonts.length}</b> (shared across Preview, 1:1 PNG Export & OBS Browser Sources).`, `Fuentes del PC cargadas: <b>${customFonts.length}</b> (compartidas entre Preview, Export PNG 1:1 y OBS).`)}
          </div>
        </div>

        <div class="studio-box" data-tb-section="tb-textcfg">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;">
            <h3 style="margin:0;">🔤 ${L('Per-Element Typography', 'Tipografía por Elemento')}</h3>
            <button type="button" class="mini-tool-btn" data-tb-act="reset-tb-textcfg">↺ ${L('Reset Element', 'Reiniciar Elemento')}</button>
          </div>
          <div style="margin-bottom:8px;">
            <label style="font-size:10px;">${L('Target Text Element', 'Elemento de Texto')}</label>
            <select data-tb-act="pick-textcfg-key">
              ${textTargets.map(([k, lbl]) => `<option value="${k}" ${activeTextKey === k ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
          </div>
          <div style="display:grid;grid-template-columns:1fr 84px;gap:6px;margin-bottom:7px;">
            <div>
              <label style="font-size:10px;">${L('Font Family', 'Tipografía')}</label>
              <select data-tb-tcfg-field="font">${buildFontOptionsHtml(tc.font || 'inherit', 'inherit')}</select>
            </div>
            <div>
              <label style="font-size:10px;">${L('Weight', 'Peso')}</label>
              <select data-tb-tcfg-num="weight">
                <option value="0" ${!tc.weight ? 'selected' : ''}>Auto</option>
                ${[400, 600, 700, 800, 900].map(w => `<option value="${w}" ${Number(tc.weight) === w ? 'selected' : ''}>${w}</option>`).join('')}
              </select>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr auto;gap:6px;align-items:end;margin-bottom:8px;">
            <div>
              <label style="font-size:10px;">${L('Alignment', 'Alineación')}</label>
              <select data-tb-tcfg-field="align">
                <option value="inherit" ${tc.align === 'inherit' ? 'selected' : ''}>Auto</option>
                <option value="left" ${tc.align === 'left' ? 'selected' : ''}>${L('Left', 'Izquierda')}</option>
                <option value="center" ${tc.align === 'center' ? 'selected' : ''}>${L('Center', 'Centro')}</option>
                <option value="right" ${tc.align === 'right' ? 'selected' : ''}>${L('Right', 'Derecha')}</option>
              </select>
            </div>
            <div class="color-pick">${L('Color', 'Color')} <input type="color" data-tb-tcfg-field="color" value="${esc(tc.color || '#ffffff')}" /></div>
            <button type="button" data-tb-act="clear-tcfg-color" style="font-size:10px;padding:4px 7px;" title="${L('Reset color to theme default', 'Volver al color del tema')}">Auto</button>
          </div>
          <div class="sliders-grid" style="grid-template-columns:1fr 1fr;">
            <div class="slider-box">
              <div class="slider-head"><span>${L('Size', 'Tamaño')}</span><b>${Number(tc.size ?? 100)}%</b></div>
              <input type="range" min="50" max="200" step="5" value="${Number(tc.size ?? 100)}" data-tb-tcfg-num="size" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Letter Spacing', 'Espaciado')}</span><b>${Number(tc.letterSpacing ?? 0)}</b></div>
              <input type="range" min="-6" max="30" step="1" value="${Number(tc.letterSpacing ?? 0)}" data-tb-tcfg-num="letterSpacing" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>Offset X</span><b>${Number(tc.offsetX ?? 0)}px</b></div>
              <input type="range" min="-200" max="200" step="2" value="${Number(tc.offsetX ?? 0)}" data-tb-tcfg-num="offsetX" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>Offset Y</span><b>${Number(tc.offsetY ?? 0)}px</b></div>
              <input type="range" min="-150" max="150" step="2" value="${Number(tc.offsetY ?? 0)}" data-tb-tcfg-num="offsetY" />
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function buildStyleSubMpPresetsHtml(tb, st) {
    const savedPresets = (P.getPresetsDb?.() || []).filter(p => p?.scope === 'team-battle');
    const mp = tb.matchPoint || {};
    const presetsHtml = savedPresets.map(p => {
      const delKey = `del-tb-preset:${p.id}`;
      const isArmed = armedConfirmKey === delKey;
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;border-radius:7px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);">
          <span style="font-size:11.5px;font-weight:700;">⭐ ${esc(p.name)}</span>
          <div style="display:flex;gap:4px;">
            <button type="button" class="primary" data-tb-act="apply-tb-preset" data-preset-id="${esc(p.id)}" style="font-size:10.5px;padding:3px 8px;">${L('Apply', 'Aplicar')}</button>
            <button type="button" data-tb-act="delete-tb-preset" data-preset-id="${esc(p.id)}" class="${isArmed ? 'danger' : ''}" style="font-size:10.5px;padding:3px 7px;">${isArmed ? '✓?' : '🗑'}</button>
          </div>
        </div>
      `;
    }).join('') || `<div style="font-size:10.5px;color:var(--muted);">${L('No saved Team Battle presets yet.', 'Aún no hay presets de Team Battle guardados.')}</div>`;

    return `
      <div class="studio-grid">
        <div class="studio-box" data-tb-section="tb-mp-style">
          <h3>🔥 ${L('Team Match Point Appearance & Control', 'Match Point de Equipos (Estilo y Control)')}</h3>
          <div class="toggles-row" style="margin-bottom:8px;">
            <label class="toggle-item"><input type="checkbox" data-tb-style-chk="mpVisible" ${st.mpVisible !== false ? 'checked' : ''} /> ${L('Enable Visual Badges', 'Mostrar Badges')}</label>
            <label class="toggle-item"><input type="checkbox" data-tb-style-chk="mpShowOnVs" ${st.mpShowOnVs !== false ? 'checked' : ''} /> ${L('Show on VS Splash', 'Mostrar en VS Splash')}</label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:7px;">
            <div>
              <label style="font-size:10px;">${L('Badge Text', 'Texto')}</label>
              <input type="text" data-tb-style="mpText" value="${esc(st.mpText || 'MATCH POINT')}" maxlength="24" />
            </div>
            <div>
              <label style="font-size:10px;">${L('Font', 'Fuente')}</label>
              <select data-tb-style="mpFont">${buildFontOptionsHtml(st.mpFont || 'theme', 'theme')}</select>
            </div>
            <div>
              <label style="font-size:10px;">${L('Animation', 'Animación')}</label>
              <select data-tb-style="mpAnim">
                <option value="pulse" ${st.mpAnim === 'pulse' ? 'selected' : ''}>Pulse</option>
                <option value="glow" ${st.mpAnim === 'glow' ? 'selected' : ''}>Glow</option>
                <option value="slide" ${st.mpAnim === 'slide' ? 'selected' : ''}>Slide</option>
                <option value="none" ${st.mpAnim === 'none' ? 'selected' : ''}>Off</option>
              </select>
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Size', 'Tamaño')}</span><b>${Number(st.mpSize ?? 100)}%</b></div>
              <input type="range" min="70" max="160" step="5" value="${Number(st.mpSize ?? 100)}" data-tb-style-num="mpSize" />
            </div>
          </div>
          <div class="tb-color-grid" style="margin-bottom:7px;">
            <div class="color-pick">${L('Badge BG', 'Fondo MP')} <input type="color" data-tb-style="mpColor" value="${esc(st.mpColor || '#ef4444')}" /></div>
            <div class="color-pick">${L('Text', 'Texto MP')} <input type="color" data-tb-style="mpTextColor" value="${esc(st.mpTextColor || '#ffffff')}" /></div>
          </div>
          <div style="font-size:10.5px;color:var(--muted);">
            ${L(`Current status: Mode <b>${(mp.mode || 'auto').toUpperCase()}</b> · Team A: <b>${mp.activeA ? 'MATCH POINT' : '—'}</b> · Team B: <b>${mp.activeB ? 'MATCH POINT' : '—'}</b>`, `Estado actual: Modo <b>${(mp.mode || 'auto').toUpperCase()}</b> · Equipo A: <b>${mp.activeA ? 'MATCH POINT' : '—'}</b> · Equipo B: <b>${mp.activeB ? 'MATCH POINT' : '—'}</b>`)}
          </div>
        </div>

        <div class="studio-box" data-tb-section="tb-presets">
          <h3>⭐ ${L('Team Battle Presets (Isolated)', 'Presets de Team Battle (Aislados)')}</h3>
          <div style="display:flex;gap:5px;align-items:center;margin-bottom:8px;">
            <input type="text" data-tb-preset-name placeholder="${L('Preset name (e.g. Nations Cup)', 'Nombre del preset (ej. Copa Naciones)')}" style="flex:1;" />
            <button type="button" class="primary" data-tb-act="save-tb-preset" style="font-size:11px;padding:5px 10px;">💾 ${L('Save', 'Guardar')}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;max-height:190px;overflow-y:auto;">
            ${presetsHtml}
          </div>
        </div>
      </div>
    `;
  }

  function buildStyleSubActiveMatchHtml(tb, st) {
    const isAmView = st.vsSubMode === 'active-match';
    const p1Z = Math.round(Number(st.amP1Zoom ?? 100));
    const p2Z = Math.round(Number(st.amP2Zoom ?? 100));
    const gZoom = Math.round(Number(st.amGlobalZoom ?? Math.round((p1Z + p2Z) / 2)));
    const rosterA = Array.isArray(tb.teamA?.roster) ? tb.teamA.roster : [];
    const rosterB = Array.isArray(tb.teamB?.roster) ? tb.teamB.roster : [];
    const pA = tb.activePlayerA || rosterA.find(p => p.id === tb.currentMatch?.playerAId) || rosterA[0] || { id: '', name: 'FIGHTER A', character: '' };
    const pB = tb.activePlayerB || rosterB.find(p => p.id === tb.currentMatch?.playerBId) || rosterB[0] || { id: '', name: 'FIGHTER B', character: '' };

    // Read active Game / Render Art Pack selects directly from VS Splash so they stay 100% in sync!
    const gSelDom = $('vs-game-select');
    const pSelDom = $('vs-pack-select');
    const gameOptsHtml = gSelDom?.innerHTML || `<option value="tekken8">★ Tekken 8</option>`;
    const curGameVal = gSelDom?.value || P.getState?.()?.vs?.game || 'tekken8';
    const packOptsHtml = pSelDom?.innerHTML || `<option value="full">Full Renders</option>`;
    const curPackVal = pSelDom?.value || P.getState?.()?.vs?.pack || 'full';
    const isCustomGame = /^custom_/i.test(String(curGameVal || ''));
    const assetRev = Number(P.getState?.()?.vs?.assetVersion || 0);
    const curFmt = String(tb.currentMatch?.format || tb.rules?.matchFormat || 'FT3');
    const fmtChoices = ['FT2', 'FT3', 'FT5', 'FT7', 'FT10', 'BO3', 'BO5'];
    if (curFmt && !fmtChoices.includes(curFmt)) fmtChoices.push(curFmt);
    const flagsMap = window.FGC_FLAGS || {};
    const miniFlagHtml = (code) => {
      const it = code ? flagsMap[String(code).toUpperCase()] : null;
      return it?.svg ? `<span class="tb-mini-flag">${it.svg}</span>` : '🏳️';
    };

    const buildFighterCard = (side, player, team, roster, colTitle) => {
      const isB = side === 'B';
      const teamKey = isB ? 'teamB' : 'teamA';
      const zKey = isB ? 'amP2Zoom' : 'amP1Zoom';
      const xKey = isB ? 'amP2X' : 'amP1X';
      const yKey = isB ? 'amP2Y' : 'amP1Y';
      const fKey = isB ? 'amP2Flip' : 'amP1Flip';
      const cKey = isB ? 'amP2CustomArt' : 'amP1CustomArt';
      const zVal = Math.round(Number(st[zKey] ?? 100));
      const xVal = Math.round(Number(st[xKey] ?? 0));
      const yVal = Math.round(Number(st[yKey] ?? 0));
      const flipped = isB ? (st[fKey] !== false) : Boolean(st[fKey]);
      const customUrl = String(st[cKey] || '').trim();
      const effArtMode = customUrl ? 'custom' : (amArtUiPref[side] === 'custom' ? 'custom' : 'character');
      const charRenderUrl = (player.character && P.isHttp)
        ? `/api/assets/render?game=${encodeURIComponent(curGameVal)}&pack=${encodeURIComponent(isCustomGame ? 'custom' : curPackVal)}&char=${encodeURIComponent(player.character)}${assetRev > 0 ? `&rev=${assetRev}` : ''}`
        : '';
      const pFlagCode = player.flag || team?.flag || '';
      const pRegCode = player.region || '';
      const flagBadgeTxt = [pFlagCode, pRegCode].filter(Boolean).join(' / ') || L('Flag', 'Bandera');
      const pid = player.id || '';

      return `
        <div class="studio-box" data-tb-section="${isB ? 'tb-am-p2' : 'tb-am-p1'}" style="border-top:3px solid ${esc(team?.color1 || (isB ? '#2563eb' : '#dc2626'))};">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;flex-wrap:wrap;">
            <h3 style="margin:0;color:${colTitle};">🧑 ${isB ? L('Fighter B (Right)', 'Luchador B (Derecha)') : L('Fighter A (Left)', 'Luchador A (Izquierda)')} · <span style="color:#fff;">${esc(player.name || '')}</span></h3>
            <div style="display:flex;gap:4px;align-items:center;">
              ${pid ? `<button type="button" class="mini-tool-btn" data-tb-act="save-player-db" data-team="${teamKey}" data-pid="${esc(pid)}" title="${L('Save fighter to Players DB', 'Guardar luchador en BD de Jugadores')}">💾</button>` : ''}
              <button type="button" data-tb-act="toggle-am-flip" data-side="${side}" class="${flipped ? 'active-chip' : ''}" style="font-size:10.5px;padding:3px 8px;">⇄ ${L('Flip', 'Voltear')}</button>
              <button type="button" class="mini-tool-btn" data-tb-act="reset-am-side" data-side="${side}" title="${L('Reset Zoom & Position', 'Restablecer Zoom y Posición')}">↺</button>
            </div>
          </div>

          <!-- Active Roster Switcher -->
          ${roster.length ? `
            <div style="margin-bottom:7px;">
              <label style="font-size:10px;">${L('Active Roster Fighter', 'Luchador Activo en Plantilla')} (${esc(team?.abbr || team?.name || side)})</label>
              <select data-tb-act="${isB ? 'select-pB' : 'select-pA'}" style="font-size:11.5px;">
                ${roster.map((rp, rIdx) => `<option value="${esc(rp.id)}" ${rp.id === pid ? 'selected' : ''}>#${rIdx + 1} ${rp.sponsor ? `[${esc(rp.sponsor)}] ` : ''}${esc(rp.name)}${rp.character ? ` (${esc(rp.character)})` : ''}</option>`).join('')}
              </select>
            </div>
          ` : ''}

          <!-- Inline Active Fighter Identity (Live-updates roster player!) -->
          ${pid ? `
            <div class="tb-am-edit-grid">
              <div style="width:70px;flex-shrink:0;">
                <label style="font-size:10px;">${L('Tag', 'Sigla')}</label>
                <input type="text" value="${esc(player.sponsor || '')}" placeholder="TAG" maxlength="14" data-tb-am-pfield="sponsor" data-team="${teamKey}" data-pid="${esc(pid)}" data-side="${side}" />
              </div>
              <div style="flex:1;min-width:0;">
                <label style="font-size:10px;">${L('Player Name (DB / Manual)', 'Nombre Jugador (BD / Manual)')}</label>
                <input type="text" value="${esc(player.name || '')}" placeholder="${L('Fighter name...', 'Nombre...')}" maxlength="32" autocomplete="off" data-tb-am-pfield="name" data-team="${teamKey}" data-pid="${esc(pid)}" data-side="${side}" />
              </div>
              <div style="flex-shrink:0;align-self:end;">
                <button type="button" class="mini-tool-btn tb-am-flag-btn" data-tb-act="pick-am-player-flag" data-team="${teamKey}" data-pid="${esc(pid)}" title="${L('Change fighter Country / Region flag', 'Cambiar bandera de País / Región del luchador')}">${miniFlagHtml(pFlagCode)} <span>${esc(flagBadgeTxt)}</span></button>
              </div>
            </div>
          ` : ''}

          <!-- Visual Render Source Choice: Character Render vs Optional Custom Image -->
          <div class="tb-am-art-box">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
              <span style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#94a3b8;">${L('Visual Render Source', 'Origen del Render')}</span>
              <div class="seg-bar" style="gap:2px;">
                <button type="button" data-tb-act="set-am-artmode" data-side="${side}" data-mode="character" class="${effArtMode === 'character' ? 'active-chip' : ''}" style="padding:2px 7px;font-size:10px;">🎮 ${L('Character', 'Personaje')}</button>
                <button type="button" data-tb-act="set-am-artmode" data-side="${side}" data-mode="custom" class="${effArtMode === 'custom' ? 'active-chip' : ''}" style="padding:2px 7px;font-size:10px;">🖼 ${L('Custom Image', 'Imagen Propia')}</button>
              </div>
            </div>

            ${effArtMode === 'character' ? `
              <div class="tb-am-art-row" style="margin-bottom:0;">
                <div class="tb-am-art-thumb">
                  ${charRenderUrl ? `<img src="${esc(charRenderUrl)}" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='inline';" /><span style="font-size:16px;display:none;">🎮</span>` : '<span style="font-size:16px;">🎮</span>'}
                </div>
                <div style="flex:1;min-width:0;">
                  <input type="text" value="${esc(player.character || '')}" placeholder="${L('Pick or type character...', 'Elige o escribe personaje...')}" autocomplete="off" data-tb-am-pfield="character" data-team="${teamKey}" data-pid="${esc(pid)}" data-side="${side}" />
                </div>
                ${player.character && pid ? `<button type="button" class="mini-tool-btn" data-tb-act="clear-am-char" data-team="${teamKey}" data-pid="${esc(pid)}" title="${L('Clear character', 'Quitar personaje')}">✕</button>` : ''}
              </div>
            ` : `
              <div class="tb-am-art-row" style="margin-bottom:0;">
                <div class="tb-am-art-thumb">
                  ${customUrl ? `<img src="${esc(customUrl)}" alt="" />` : '<span style="font-size:16px;">🖼</span>'}
                </div>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:11px;font-weight:800;color:#f8fafc;">${customUrl ? L('Custom Fighter Image', 'Imagen Propia Activa') : L('Upload Custom Image', 'Subir Imagen Propia')}</div>
                  <div style="font-size:10px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(customUrl ? customUrl.split('/').pop() : L('PNG / WebP transparent recommended', 'Recomendado PNG / WebP sin fondo'))}</div>
                </div>
                <div style="display:flex;gap:4px;flex-shrink:0;">
                  <button type="button" class="mini-tool-btn" data-tb-act="upload-am-art" data-side="${side}">⬆ ${L('Image', 'Imagen')}</button>
                  ${customUrl ? `<button type="button" class="mini-tool-btn" data-tb-act="clear-am-art" data-side="${side}" title="${L('Revert to character render', 'Volver al render del personaje')}">✕</button>` : ''}
                </div>
              </div>
            `}
          </div>

          <div class="sliders-grid" style="grid-template-columns:1fr;gap:6px;">
            <div class="slider-box">
              <div class="slider-head"><span>${L('Zoom (or Mouse Wheel)', 'Zoom (o Rueda Ratón)')}</span><b>${zVal}%</b></div>
              <input type="range" min="40" max="260" step="2" value="${zVal}" data-tb-style-num="${zKey}" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Horizontal X (or Drag)', 'Horizontal X (o Arrastrar)')}</span><b>${xVal}px</b></div>
              <input type="range" min="-450" max="450" step="2" value="${xVal}" data-tb-style-num="${xKey}" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Vertical Y (or Drag)', 'Vertical Y (o Arrastrar)')}</span><b>${yVal}px</b></div>
              <input type="range" min="-360" max="360" step="2" value="${yVal}" data-tb-style-num="${yKey}" />
            </div>
          </div>
        </div>
      `;
    };

    return `
      ${!isAmView ? `
        <div class="studio-box" style="margin-bottom:8px;border-color:rgba(250,204,21,0.5);background:rgba(250,204,21,0.08);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <span style="font-size:11.5px;color:#fef08a;">💡 ${L('You are currently previewing <b>Overview</b>. Switch to <b>Active Match</b> to see these changes live on the canvas!', 'Ahora estás viendo <b>Overview</b>. Cambia a <b>Active Match</b> para ver y arrastrar estos cambios en directo.')}</span>
          <button type="button" class="primary" data-tb-act="switch-vs-submode" data-sub="active-match" style="font-size:11px;padding:5px 11px;">⚔️ ${L('Switch Preview to Active Match', 'Ver Active Match arriba')}</button>
        </div>
      ` : ''}

      <!-- 0. QUICK MATCH, TEAMS & GAME/RENDER PACK BAR (All live-synced!) -->
      <div class="studio-box" style="margin-bottom:8px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:7px;">
          <h3 style="margin:0;">🎮 ${L('Active Match — Teams, Match & Render Pack', 'Active Match — Equipos, Combate y Tipo de Render')}</h3>
          <button type="button" class="mini-tool-btn" data-tb-act="reset-am-all">↺ ${L('Reset Active Match', 'Reiniciar Active Match')}</button>
        </div>
        <div class="tb-am-meta-row">
          <div style="flex:1;min-width:120px;">
            <label style="font-size:10px;">${L('Match Label', 'Etiqueta Combate')}</label>
            <input type="text" value="${esc(tb.currentMatch?.roundLabel || 'MATCH 1')}" data-tb-cm-field="roundLabel" />
          </div>
          <div style="width:90px;">
            <label style="font-size:10px;">${L('Format', 'Formato')}</label>
            <select data-tb-cm-field="format">
              ${fmtChoices.map(f => `<option value="${esc(f)}" ${curFmt === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}
            </select>
          </div>
          <div style="flex:1.25;min-width:145px;">
            <label style="font-size:10px;">🎮 ${L('Active Game / Pack', 'Juego Activo / Pack')}</label>
            <select data-tb-am-game="1">${gameOptsHtml}</select>
          </div>
          ${!isCustomGame ? `
            <div style="flex:1.15;min-width:140px;">
              <label style="font-size:10px;">🎨 ${L('Render Art Type', 'Tipo de Render')}</label>
              <select data-tb-am-pack="1">${packOptsHtml}</select>
            </div>
          ` : `
            <div style="align-self:end;font-size:10.5px;color:#ddd6fe;padding:6px 9px;border-radius:7px;background:rgba(139,92,246,0.16);border:1px solid rgba(167,139,250,0.4);">✨ ${L('Custom Pack', 'Pack Propio')}</div>
          `}
        </div>
        <div class="tb-am-teams-quick">
          ${(() => {
            const slotA = (tb.teamA?.emblemMode === 'region' && tb.teamA?.region) ? 'region' : 'flag';
            const codeA = slotA === 'region' ? tb.teamA?.region : (tb.teamA?.flag || tb.teamA?.region);
            const slotB = (tb.teamB?.emblemMode === 'region' && tb.teamB?.region) ? 'region' : 'flag';
            const codeB = slotB === 'region' ? tb.teamB?.region : (tb.teamB?.flag || tb.teamB?.region);
            return `
          <div class="tb-am-tq-side" style="border-left:3px solid ${esc(tb.teamA?.color1 || '#dc2626')};">
            <input type="text" value="${esc(tb.teamA?.name || 'TEAM A')}" placeholder="TEAM A" data-tb-team="teamA" data-tb-tfield="name" style="flex:1;min-width:0;" />
            <input type="text" value="${esc(tb.teamA?.abbr || '')}" placeholder="TAG" maxlength="10" data-tb-team="teamA" data-tb-tfield="abbr" style="width:62px;text-transform:uppercase;" />
            <button type="button" class="mini-tool-btn" data-tb-act="pick-team-flag" data-team="teamA" data-slot="${slotA}" title="${slotA === 'region' ? L('Team A Regional Flag', 'Bandera Regional Equipo A') : L('Team A Flag', 'Bandera Equipo A')}">${miniFlagHtml(codeA)}</button>
          </div>
          <div class="tb-am-tq-side" style="border-left:3px solid ${esc(tb.teamB?.color1 || '#2563eb')};">
            <input type="text" value="${esc(tb.teamB?.name || 'TEAM B')}" placeholder="TEAM B" data-tb-team="teamB" data-tb-tfield="name" style="flex:1;min-width:0;" />
            <input type="text" value="${esc(tb.teamB?.abbr || '')}" placeholder="TAG" maxlength="10" data-tb-team="teamB" data-tb-tfield="abbr" style="width:62px;text-transform:uppercase;" />
            <button type="button" class="mini-tool-btn" data-tb-act="pick-team-flag" data-team="teamB" data-slot="${slotB}" title="${slotB === 'region' ? L('Team B Regional Flag', 'Bandera Regional Equipo B') : L('Team B Flag', 'Bandera Equipo B')}">${miniFlagHtml(codeB)}</button>
          </div>`;
          })()}
        </div>
      </div>

      <!-- 1. INDEPENDENT FIGHTER A & FIGHTER B CARDS (Players, Characters, Custom Art & Framing!) -->
      <div class="tb-teams-grid" style="margin-bottom:8px;">
        ${buildFighterCard('A', pA, tb.teamA, rosterA, '#fdba74')}
        ${buildFighterCard('B', pB, tb.teamB, rosterB, '#a5b4fc')}
      </div>

      <!-- 2. GLOBAL CHARACTER ZOOM, FRAMING & STAGE ARCHITECTURE -->
      <div class="studio-box" data-tb-section="tb-am-global" style="margin-bottom:8px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <h3 style="margin:0;">⚔️ ${L('Global Framing & Stage Layout', 'Encuadre Global y Escenario')}</h3>
        </div>

        <div class="tb-am-zoom-box">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:5px;">
            <span style="font-size:11.5px;font-weight:800;color:#e2e8f0;">🔍 ${L('Global Character Zoom (Fighter A + Fighter B)', 'Zoom Global Personajes (Luchador A + Luchador B)')}</span>
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <div class="seg-bar" style="gap:2px;">
                ${[85, 100, 125, 150, 175, 200].map(z => `<button type="button" data-tb-act="set-am-global-zoom" data-zoom="${z}" class="${Math.abs(gZoom - z) <= 2 ? 'active-chip' : ''}" style="padding:2px 6px;font-size:10px;">${z}%</button>`).join('')}
              </div>
              <b data-tb-am-gzoom-val style="font-size:11.5px;min-width:42px;text-align:right;color:#7dd3fc;">${gZoom}%</b>
            </div>
          </div>
          <input type="range" min="40" max="260" step="2" value="${gZoom}" data-tb-am-global-zoom="1" />
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;margin-bottom:8px;">
          <div>
            <label style="font-size:10px;">${L('Stage Layout', 'Estilo Escenario')}</label>
            <select data-tb-style="amStageLayout">
              <option value="arena-card" ${st.amStageLayout === 'arena-card' ? 'selected' : ''}>🏟️ ${L('Framed Broadcast Arena', 'Arena Enmarcada')}</option>
              <option value="full-bleed" ${st.amStageLayout === 'full-bleed' ? 'selected' : ''}>🎬 ${L('Full-Bleed Edge-to-Edge', 'Pantalla Completa (Sin Marco)')}</option>
              <option value="diagonal-clash" ${st.amStageLayout === 'diagonal-clash' ? 'selected' : ''}>⚡ ${L('Diagonal Slash Split', 'Corte Diagonal')}</option>
            </select>
          </div>
          <div>
            <label style="font-size:10px;">${L('Portrait Source', 'Fuente de Imagen')}</label>
            <select data-tb-style="amPortraitMode">
              <option value="char" ${st.amPortraitMode === 'char' ? 'selected' : ''}>🎮 ${L('Game Character Render', 'Render del Personaje')}</option>
              <option value="avatar-fallback" ${st.amPortraitMode === 'avatar-fallback' ? 'selected' : ''}>🔄 ${L('Char + Photo Fallback', 'Personaje + Foto Fallback')}</option>
              <option value="avatar" ${st.amPortraitMode === 'avatar' ? 'selected' : ''}>📸 ${L('Player Photo Spotlight', 'Foto del Jugador')}</option>
            </select>
          </div>
          <div>
            <label style="font-size:10px;">${L('Character Idle Motion', 'Animación Personajes')}</label>
            <select data-tb-style="amCharIdle">
              <option value="none" ${st.amCharIdle === 'none' ? 'selected' : ''}>⏸ ${L('Static', 'Estático')}</option>
              <option value="breathe" ${st.amCharIdle === 'breathe' ? 'selected' : ''}>🫁 ${L('Breathe', 'Respiración')}</option>
              <option value="float" ${st.amCharIdle === 'float' ? 'selected' : ''}>✨ ${L('Float', 'Flotar')}</option>
            </select>
          </div>
        </div>

        <div class="sliders-grid" style="grid-template-columns:1fr 1fr;margin-bottom:8px;">
          <div class="slider-box">
            <div class="slider-head"><span>${L('Character Drop Shadow', 'Sombra Personajes')}</span><b>${Number(st.amCharShadow ?? 70)}%</b></div>
            <input type="range" min="0" max="100" step="5" value="${Number(st.amCharShadow ?? 70)}" data-tb-style-num="amCharShadow" />
          </div>
          <div class="slider-box">
            <div class="slider-head"><span>${L('Watermark Opacity', 'Opacidad Marca de Agua')}</span><b>${Number(st.amWatermarkOpacity ?? 8)}%</b></div>
            <input type="range" min="0" max="40" step="1" value="${Number(st.amWatermarkOpacity ?? 8)}" data-tb-style-num="amWatermarkOpacity" />
          </div>
        </div>

        <div class="toggles-row">
          <label class="toggle-item"><input type="checkbox" data-tb-style-chk="amShowTopBar" ${st.amShowTopBar !== false ? 'checked' : ''} /> ${L('Top Event Header', 'Cabecera Evento')}</label>
          <label class="toggle-item"><input type="checkbox" data-tb-style-chk="amShowHeroStrip" ${st.amShowHeroStrip !== false ? 'checked' : ''} /> ${L('Team Score Strip', 'Barra Marcador Equipos')}</label>
          <label class="toggle-item"><input type="checkbox" data-tb-style-chk="amShowWatermark" ${st.amShowWatermark !== false ? 'checked' : ''} /> ${L('Team Watermarks', 'Marcas de Agua')}</label>
          <label class="toggle-item"><input type="checkbox" data-tb-style-chk="amShowNextBar" ${st.amShowNextBar !== false ? 'checked' : ''} /> ${L('Next Match Footer Bar', 'Barra Siguiente Combate')}</label>
        </div>
        <div style="font-size:10px;color:#93c5fd;margin-top:6px;">
          ✋ ${L('Mouse shortcuts on preview: Click any element to jump here · Drag Fighter / Plate / VS directly · Mouse Wheel over Fighter = Zoom · Double-Click = Reset.', 'Atajos con ratón en la preview: Clic en cualquier elemento para editarlo · Arrastra Luchador / Placa / VS · Rueda sobre Luchador = Zoom · Doble clic = Reset.')}
        </div>
      </div>

      <!-- 3. NAMEPLATES & CENTER VS EMBLEM -->
      <div class="studio-grid">
        <div class="studio-box" data-tb-section="tb-am-plates">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;flex-wrap:wrap;">
            <h3 style="margin:0;">🏷️ ${L('Fighter Nameplates & FT Score', 'Placas de Luchadores y FT')}</h3>
            <div style="display:flex;gap:4px;">
              <button type="button" class="mini-tool-btn" data-tb-act="reset-am-plates-col">↺ ${L('Auto Colors', 'Colores Auto')}</button>
              <button type="button" class="mini-tool-btn" data-tb-act="reset-am-plates-pos">↺ ${L('Reset Drag', 'Reset Pos')}</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:7px;">
            <div>
              <label style="font-size:10px;">${L('Plate Architecture', 'Estilo de Placa')}</label>
              <select data-tb-style="amPlateStyle">
                <option value="broadcast" ${st.amPlateStyle === 'broadcast' ? 'selected' : ''}>📺 ${L('Broadcast Card', 'Tarjeta Broadcast')}</option>
                <option value="blade" ${st.amPlateStyle === 'blade' ? 'selected' : ''}>⚡ ${L('Angled Blade', 'Hoja Inclinada')}</option>
                <option value="glass" ${st.amPlateStyle === 'glass' ? 'selected' : ''}>🪟 ${L('Frosted Glass', 'Cristal Ahumado')}</option>
                <option value="minimal" ${st.amPlateStyle === 'minimal' ? 'selected' : ''}>✨ ${L('Minimal Underline', 'Minimalista')}</option>
                <option value="arcade" ${st.amPlateStyle === 'arcade' ? 'selected' : ''}>🕹️ ${L('Arcade Heavy Box', 'Caja Arcade')}</option>
                <option value="none" ${st.amPlateStyle === 'none' ? 'selected' : ''}>🚫 ${L('Hidden', 'Ocultas')}</option>
              </select>
            </div>
            <div>
              <label style="font-size:10px;">${L('Plate Flag Background', 'Bandera Fondo Placa')}</label>
              <select data-tb-style="amPlateFlagBg">
                <option value="off" ${st.amPlateFlagBg === 'off' ? 'selected' : ''}>🚫 Off</option>
                <option value="fade" ${st.amPlateFlagBg === 'fade' ? 'selected' : ''}>🌗 ${L('Smooth Fade', 'Difuminada')}</option>
                <option value="full" ${st.amPlateFlagBg === 'full' ? 'selected' : ''}>🏳️ ${L('Full Blend', 'Completa')}</option>
              </select>
            </div>
          </div>
          <div class="tb-color-grid" style="margin-bottom:7px;">
            <div class="color-pick">${L('BG', 'Fondo')} <input type="color" data-tb-style="amPlateBg" value="${esc(st.amPlateBg || '#070a14')}" /></div>
            <div class="color-pick">${L('Text', 'Texto')} <input type="color" data-tb-style="amPlateText" value="${esc(st.amPlateText || '#ffffff')}" /></div>
            <div class="color-pick">${L('Border', 'Borde')} <input type="color" data-tb-style="amPlateBorder" value="${esc(st.amPlateBorder || '#334155')}" /></div>
            <div class="color-pick">${L('Accent', 'Acento')} <input type="color" data-tb-style="amPlateAccent" value="${esc(st.amPlateAccent || '#facc15')}" /></div>
          </div>
          <div class="sliders-grid" style="grid-template-columns:1fr 1fr 1fr;margin-bottom:7px;">
            <div class="slider-box">
              <div class="slider-head"><span>${L('Scale', 'Escala')}</span><b>${Number(st.amPlateScale ?? 100)}%</b></div>
              <input type="range" min="65" max="145" step="2" value="${Number(st.amPlateScale ?? 100)}" data-tb-style-num="amPlateScale" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Width', 'Ancho')}</span><b>${Number(st.amPlateWidth ?? 660)}px</b></div>
              <input type="range" min="360" max="820" step="10" value="${Number(st.amPlateWidth ?? 660)}" data-tb-style-num="amPlateWidth" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Opacity', 'Opacidad')}</span><b>${Number(st.amPlateOpacity ?? 92)}%</b></div>
              <input type="range" min="20" max="100" step="2" value="${Number(st.amPlateOpacity ?? 92)}" data-tb-style-num="amPlateOpacity" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Radius', 'Esquinas')}</span><b>${Number(st.amPlateRadius ?? 16)}px</b></div>
              <input type="range" min="0" max="32" step="1" value="${Number(st.amPlateRadius ?? 16)}" data-tb-style-num="amPlateRadius" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Bottom Y', 'Altura Inf.')}</span><b>${Number(st.amPlateBottom ?? 28)}px</b></div>
              <input type="range" min="0" max="340" step="2" value="${Number(st.amPlateBottom ?? 28)}" data-tb-style-num="amPlateBottom" />
            </div>
          </div>
          <div class="toggles-row">
            <label class="toggle-item"><input type="checkbox" data-tb-style-chk="amShowFtScore" ${st.amShowFtScore !== false ? 'checked' : ''} /> ${L('FT Score Box', 'Caja FT')}</label>
            <label class="toggle-item"><input type="checkbox" data-tb-style-chk="amShowTeamTag" ${st.amShowTeamTag !== false ? 'checked' : ''} /> ${L('Team Tag', 'Etiqueta Equipo')}</label>
            <label class="toggle-item"><input type="checkbox" data-tb-style-chk="amShowCharName" ${st.amShowCharName !== false ? 'checked' : ''} /> ${L('Char Name', 'Nombre PJ')}</label>
            <label class="toggle-item"><input type="checkbox" data-tb-style-chk="vsShowFlags" ${st.vsShowFlags !== false ? 'checked' : ''} /> ${L('Flags', 'Banderas')}</label>
          </div>
        </div>

        <div class="studio-box" data-tb-section="tb-am-vs">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;flex-wrap:wrap;">
            <h3 style="margin:0;">⚔️ ${L('Center VS Emblem & Divider', 'Centro VS y Divisor')}</h3>
            <div style="display:flex;gap:4px;">
              <button type="button" class="mini-tool-btn" data-tb-act="reset-am-vs-col">↺ ${L('Auto Colors', 'Colores Auto')}</button>
              <button type="button" class="mini-tool-btn" data-tb-act="reset-am-vs-pos">↺ ${L('Reset Drag', 'Reset Pos')}</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1.2fr 0.8fr;gap:6px;margin-bottom:7px;">
            <div>
              <label style="font-size:10px;">${L('VS Architecture', 'Diseño Centro VS')}</label>
              <select data-tb-style="amVsStyle">
                <option value="column" ${st.amVsStyle === 'column' ? 'selected' : ''}>🏛️ ${L('Broadcast Column', 'Columna Central')}</option>
                <option value="floating" ${st.amVsStyle === 'floating' ? 'selected' : ''}>🛡️ ${L('Floating Emblem (1v1 Feel)', 'Emblema Flotante (Estilo 1v1)')}</option>
                <option value="slash" ${st.amVsStyle === 'slash' ? 'selected' : ''}>⚡ ${L('Diagonal Slash Badge', 'Placa Diagonal')}</option>
                <option value="minimal" ${st.amVsStyle === 'minimal' ? 'selected' : ''}>✨ ${L('Minimal Text Only', 'Solo Texto Minimal')}</option>
                <option value="none" ${st.amVsStyle === 'none' ? 'selected' : ''}>🚫 ${L('Hidden', 'Oculto')}</option>
              </select>
            </div>
            <div>
              <label style="font-size:10px;">${L('VS Emblem Text', 'Texto VS')}</label>
              <input type="text" data-tb-style="vsEmblemText" value="${esc(st.vsEmblemText || 'VS')}" maxlength="8" />
            </div>
          </div>
          <div class="tb-color-grid" style="margin-bottom:7px;">
            <div class="color-pick">${L('VS BG', 'Fondo VS')} <input type="color" data-tb-style="amVsBg" value="${esc(st.amVsBg || '#060912')}" /></div>
            <div class="color-pick">${L('VS Text', 'Texto VS')} <input type="color" data-tb-style="amVsColor" value="${esc(st.amVsColor || '#ffffff')}" /></div>
          </div>
          <div class="sliders-grid" style="grid-template-columns:1fr 1fr;margin-bottom:7px;">
            <div class="slider-box">
              <div class="slider-head"><span>${L('VS Scale', 'Escala VS')}</span><b>${Number(st.amVsScale ?? 100)}%</b></div>
              <input type="range" min="60" max="165" step="2" value="${Number(st.amVsScale ?? 100)}" data-tb-style-num="amVsScale" />
            </div>
            <div class="slider-box">
              <div class="slider-head"><span>${L('Column Width', 'Ancho Columna')}</span><b>${Number(st.amCenterWidth ?? 250)}px</b></div>
              <input type="range" min="140" max="380" step="4" value="${Number(st.amCenterWidth ?? 250)}" data-tb-style-num="amCenterWidth" />
            </div>
          </div>
          <div class="toggles-row">
            <label class="toggle-item"><input type="checkbox" data-tb-style-chk="amShowRoundPill" ${st.amShowRoundPill !== false ? 'checked' : ''} /> ${L('Match Label Pill', 'Etiqueta Combate')}</label>
            <label class="toggle-item"><input type="checkbox" data-tb-style-chk="amShowFormatMeta" ${st.amShowFormatMeta !== false ? 'checked' : ''} /> ${L('Format & Points Info', 'Formato y Puntos')}</label>
          </div>
        </div>
      </div>
    `;
  }

  function buildStyleTabHtml(tb) {
    const st = { ...(window.FGC_TB_DEFAULT_STYLE || {}), ...(tb.style || {}) };
    const isAm = st.vsSubMode === 'active-match';
    const subNav = `
      <div class="tb-style-subnav">
        <button type="button" data-tb-stylesub="active-match" class="${activeStyleSub === 'active-match' ? 'active-chip' : ''} ${isAm ? 'is-am-highlight' : ''}">⚔️ ${L('Active Match', 'Active Match')}${isAm ? ' ●' : ''}</button>
        <button type="button" data-tb-stylesub="theme" class="${activeStyleSub === 'theme' ? 'active-chip' : ''}">🎨 ${L('Themes & Colors', 'Temas y Colores')}</button>
        <button type="button" data-tb-stylesub="flagbg" class="${activeStyleSub === 'flagbg' ? 'active-chip' : ''}">🏳️ ${L('Team Flag Backdrop', 'Banderas de Fondo')}${st.flagBgEnabled ? ' ●' : ''}</button>
        <button type="button" data-tb-stylesub="geometry" class="${activeStyleSub === 'geometry' ? 'active-chip' : ''}">📐 ${L('Overview & Drag', 'Overview y Posición')}</button>
        <button type="button" data-tb-stylesub="typography" class="${activeStyleSub === 'typography' ? 'active-chip' : ''}">🔤 ${L('Typography & PC Fonts', 'Tipografía y Fuentes PC')}</button>
        <button type="button" data-tb-stylesub="mp-presets" class="${activeStyleSub === 'mp-presets' ? 'active-chip' : ''}">🔥 ${L('Match Point & Presets', 'Match Point y Presets')}</button>
      </div>
    `;
    let content = '';
    if (activeStyleSub === 'active-match') content = buildStyleSubActiveMatchHtml(tb, st);
    else if (activeStyleSub === 'flagbg') content = buildStyleSubFlagBgHtml(tb, st);
    else if (activeStyleSub === 'geometry') content = buildStyleSubGeometryHtml(tb, st);
    else if (activeStyleSub === 'typography') content = buildStyleSubTypographyHtml(tb, st);
    else if (activeStyleSub === 'mp-presets') content = buildStyleSubMpPresetsHtml(tb, st);
    else content = buildStyleSubThemeHtml(tb, st);
    return `${subNav}${content}`;
  }

  function renderMountInto(container, contextTag) {
    if (!container) return;
    if (!tbState) {
      container.innerHTML = `<div class="studio-box" style="text-align:center;color:var(--muted);">${L('Loading Team Battle engine...', 'Cargando motor Team Battle...')}</div>`;
      return;
    }
    const tb = tbState;
    const sync = getObsSyncStatus();
    const statusMap = {
      not_started: L('NOT STARTED', 'SIN EMPEZAR'),
      in_progress: L('IN PROGRESS', 'EN CURSO'),
      match_completed: L('MATCH COMPLETED', 'COMBATE COMPLETADO'),
      completed: tb.score?.winningTeam
        ? `🏆 ${L('WINNER', 'GANADOR')}: ${tb.score.winningTeam === 'teamA' ? tb.teamA.name : tb.teamB.name}`
        : L('FINALIZED', 'FINALIZADA')
    };
    const obsSyncText = `🟢 ${L('Live · Real-Time', 'Tiempo Real')}`;
    const resetArmed = armedConfirmKey === 'reset-tb-scores';

    const bodyHtml = activeSubTab === 'teams'
      ? buildTeamsTabHtml(tb)
      : (activeSubTab === 'history'
        ? buildHistoryTabHtml(tb)
        : (activeSubTab === 'style'
          ? buildStyleTabHtml(tb)
          : buildMatchControlTabHtml(tb, contextTag)));

    container.innerHTML = `
      <div class="tb-shell" data-tb-ctx="${esc(contextTag)}">
        <div class="tb-header-card tb-header-compact">
          <div class="tb-header-top">
            <div class="tb-brand-row">
              <span class="tb-badge-main">🛡️ TEAM BATTLE</span>
              <span class="tb-obs-sync-pill is-synced">${esc(obsSyncText)}</span>
              ${tb.status === 'completed' ? `<span class="tb-status-pill st-completed">${esc(statusMap.completed)}</span>` : ''}
              <div class="tb-nav-tabs" style="margin-left:4px;">
                <button type="button" data-tb-tab="match" class="${activeSubTab === 'match' ? 'active-chip' : ''}">⚔ ${L('Score', 'Marcador')}</button>
                <button type="button" data-tb-tab="teams" class="${activeSubTab === 'teams' ? 'active-chip' : ''}">🛡️ ${L('Teams', 'Equipos')} (${(tb.teamA?.roster || []).length}v${(tb.teamB?.roster || []).length})</button>
                <button type="button" data-tb-tab="history" class="${activeSubTab === 'history' ? 'active-chip' : ''}">📜 ${L('History', 'Historial')} (${(tb.history || []).length})</button>
                ${contextTag === 'scorebar'
                  ? `<button type="button" data-tb-act="open-sb-studio-tab">🎨 ${L('Plaque ↓', 'Placa ↓')}</button>`
                  : `<button type="button" data-tb-tab="style" class="${activeSubTab === 'style' ? 'active-chip' : ''}">🎨 ${L('Design & Colors', 'Diseño y Colores')}</button>`}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
              <select data-tb-act="load-demo" style="width:auto;font-size:11px;padding:3px 7px;">
                <option value="">⚡ ${L('Example...', 'Ejemplo...')}</option>
                <option value="esp-fra">🇪🇸 Team España vs 🇫🇷 Team Francia (5v5)</option>
                <option value="and-ext">🟢 Team Andalucía vs Extremadura (3v3)</option>
                <option value="crew-battle">⚡ Crew Battle (5v5)</option>
              </select>
              <button type="button" data-tb-act="reset-tb" class="${resetArmed ? 'danger' : ''}" style="font-size:11px;padding:4px 9px;" title="${L('Reset team scores and history back to 0–0 (keeps your teams & players)', 'Pone los puntos de los equipos a 0–0 (mantiene tus equipos y jugadores)')}">
                ${resetArmed ? `✓ ${L('Confirm 0–0?', '¿Confirmar 0–0?')}` : `↺ ${L('Reset to 0–0', 'Poner a 0–0')}`}
              </button>
              <button type="button" data-tb-act="open-tb-tutorial" style="font-size:11px;padding:4px 8px;border-color:rgba(96,165,250,0.45);color:#93c5fd;" title="${L('Open Team Battle quick guide', 'Abrir guía rápida de Team Battle')}">📘</button>
            </div>
          </div>
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  function renderVs1v1BridgeBar() {
    const host = $('vs-tb-1v1-bridge');
    if (!host) return;
    const st = P.getState?.() || {};
    const vs = st.vs || {};
    const effMode = vs.viewMode || '1v1';
    const tb = st.teamBattleLive?.vs || st.teamBattleLive?.scorebar || tbState;
    const isActive = st.scorebarMode === 'team-battle' && effMode === '1v1' && Boolean(tb && tb.teamA && tb.teamB);
    if (!isActive) {
      host.style.display = 'none';
      return;
    }
    host.style.display = 'block';
    const tA = tb.teamA, tB = tb.teamB;
    const scA = Number(tb.score?.teamA ?? 0);
    const scB = Number(tb.score?.teamB ?? 0);
    const pCurA = tb.activePlayerA || (tA.roster || [])[0] || {};
    const pCurB = tb.activePlayerB || (tB.roster || [])[0] || {};
    const nm = tb.nextMatch || null;
    const ov = tb.nextMatchOverride || {};
    const poolA = (tA.roster || []).filter(p => p.status !== 'subbed');
    const poolB = (tB.roster || []).filter(p => p.status !== 'subbed');
    const isPreviewingNext = vs.source === 'next';

    const buildNextOpts = (pool, chosenId) => {
      return `<option value="">${L('Auto (next ready)', 'Auto (siguiente listo)')}</option>` +
        pool.map((p, i) => `<option value="${esc(p.id)}" ${chosenId === p.id ? 'selected' : ''}>#${i + 1} ${esc(p.name)}${p.character ? ` (${esc(p.character)})` : ''}</option>`).join('');
    };

    host.innerHTML = `
      <div class="tb-1v1-bridge-card">
        <div class="tb-1v1-bridge-top">
          <div class="tb-1v1-bridge-title">
            <span style="padding:2px 8px;border-radius:5px;background:rgba(250,204,21,0.18);border:1px solid rgba(250,204,21,0.5);color:#fde047;font-size:10.5px;font-weight:900;">🛡️ TEAM BATTLE ACTIVO</span>
            <span class="tb-1v1-score-chip">
              <span style="color:${esc(tA.color1 || '#ef4444')};">●</span> ${esc(tA.abbr || tA.name)} <b>${scA} — ${scB}</b> ${esc(tB.abbr || tB.name)} <span style="color:${esc(tB.color1 || '#3b82f6')};">●</span>
            </span>
            <span style="font-size:11px;color:var(--muted);">
              ${L('Live now:', 'En pista:')} <b style="color:#fff;">${esc(pCurA.name || '—')}</b> vs <b style="color:#fff;">${esc(pCurB.name || '—')}</b>
            </span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <label class="toggle-item" style="font-size:10.5px;padding:3px 7px;">
              <input type="checkbox" data-tb1v1-chk="tbShowNextOn1v1" ${vs.tbShowNextOn1v1 !== false ? 'checked' : ''} />
              ${L('Show Next Match on 1v1', 'Mostrar Siguiente en 1v1')}
            </label>
            <label class="toggle-item" style="font-size:10.5px;padding:3px 7px;">
              <input type="checkbox" data-tb1v1-chk="tbShowScoreOn1v1" ${vs.tbShowScoreOn1v1 !== false ? 'checked' : ''} />
              ${L('Show Team Score', 'Mostrar Marcador Equipos')}
            </label>
            <button type="button" class="mini-tool-btn" data-tb1v1-act="center-bar" title="${L('Reset Team Battle bar position on 1v1 VS', 'Centrar barra en 1v1 VS')}">↺ ${L('Center', 'Centrar')}</button>
          </div>
        </div>
        <div class="tb-1v1-bridge-row">
          <div class="tb-1v1-next-pickers">
            <span style="font-size:11px;font-weight:900;color:#7dd3fc;">
              ⏭ ${nm ? `${esc(nm.roundLabel || `MATCH ${nm.matchNumber}`)}:` : L('Next Match:', 'Siguiente Combate:')}
            </span>
            ${nm ? `
              <span style="font-size:11.5px;font-weight:800;color:#fff;">
                #${nm.orderA} ${esc(nm.playerA?.name || '')} <span style="color:#fde047;">vs</span> #${nm.orderB} ${esc(nm.playerB?.name || '')}
              </span>
            ` : `<span style="font-size:11px;color:var(--muted);">${L('Final match of lineup (pick custom below if needed)', 'Último combate de la plantilla (puedes elegir uno manual)')}</span>`}
            <select data-tb1v1-next="A" title="${L('Override Next Team A player', 'Elegir siguiente jugador Equipo A')}">${buildNextOpts(poolA, ov.playerAId || '')}</select>
            <select data-tb1v1-next="B" title="${L('Override Next Team B player', 'Elegir siguiente jugador Equipo B')}">${buildNextOpts(poolB, ov.playerBId || '')}</select>
            ${(ov.playerAId || ov.playerBId) ? `<button type="button" class="mini-tool-btn" data-tb1v1-act="clear-next-ov">↺ Auto</button>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${nm ? `
              <button type="button" data-tb1v1-act="toggle-preview-next" class="${isPreviewingNext ? 'active-chip' : ''}" style="font-size:11px;padding:4px 9px;">
                ${isPreviewingNext ? `← ${L('Back to Live Match', 'Volver a En Pista')}` : `👁️ ${L('Show Next Full-Screen', 'Ver Siguiente en 1v1')}`}
              </button>
              <button type="button" class="primary" data-tb1v1-act="advance-next" style="font-size:11px;padding:4px 10px;">
                ⏭ ${L('Promote Next to Live', 'Pasar Siguiente a En Pista')}
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  async function advanceToNextMatch({ switchVsToLive = true } = {}) {
    try {
      const res = await apiPost('/api/team-battle/match/advance-next', { switchVsToLive });
      P.toast?.(L(
        `⏭ Advanced to ${res.teamBattle?.currentMatch?.roundLabel || 'Next Match'}!`,
        `⏭ Siguiente combate cargado en directo (${res.teamBattle?.currentMatch?.roundLabel || ''})`
      ));
      return res;
    } catch (err) {
      P.toast?.(`⚠️ ${err.message}`, true);
    }
  }

  function bindVs1v1BridgeEvents() {
    const host = $('vs-tb-1v1-bridge');
    if (!host || host.dataset.b1v1Bound === '1') return;
    host.dataset.b1v1Bound = '1';

    host.addEventListener('change', async (ev) => {
      const el = ev.target;
      if (el.dataset.tb1v1Chk) {
        P.commitState?.({ vs: { [el.dataset.tb1v1Chk]: Boolean(el.checked) } }, true);
      } else if (el.dataset.tb1v1Next) {
        const side = el.dataset.tb1v1Next === 'B' ? 'playerBId' : 'playerAId';
        try {
          await apiPost('/api/team-battle/update', { nextMatchOverride: { [side]: el.value || '' } });
        } catch (err) {
          P.toast?.(`⚠️ ${err.message}`, true);
        }
      }
    });

    host.addEventListener('click', async (ev) => {
      const btn = ev.target.closest('[data-tb1v1-act]');
      if (!btn) return;
      const act = btn.dataset.tb1v1Act;
      if (act === 'center-bar') {
        P.commitState?.({ vs: { tb1v1BarOffsetX: 0, tb1v1BarOffsetY: 0 } }, true);
      } else if (act === 'clear-next-ov') {
        await apiPost('/api/team-battle/update', { nextMatchOverride: null });
      } else if (act === 'toggle-preview-next') {
        const curSrc = P.getState?.()?.vs?.source || 'current';
        P.commitState?.({ vs: { source: curSrc === 'next' ? 'current' : 'next' } }, true);
      } else if (act === 'advance-next') {
        await advanceToNextMatch({ switchVsToLive: true });
      }
    });
  }

  function renderAllMounts() {
    closeAllAddPopovers();
    renderMountInto($('tb-sb-mount'), 'scorebar');
    renderMountInto($('tb-vs-mount'), 'vs');
    const gVal = $('vs-game-select')?.value || P.getState?.()?.vs?.game || 'tekken8';
    const pVal = $('vs-pack-select')?.value || P.getState?.()?.vs?.pack || 'full';
    document.querySelectorAll('[data-tb-am-game]').forEach(sel => { if (gVal) sel.value = gVal; });
    document.querySelectorAll('[data-tb-am-pack]').forEach(sel => { if (pVal) sel.value = pVal; });
    renderScoreboardStudio();
    renderRoundControlBox();
    renderVs1v1BridgeBar();
    syncScorebarModeButtons();
    syncVsSubModeBar();
  }

  async function handleImageUpload(onUrl) {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
    inp.onchange = async () => {
      const f = inp.files?.[0];
      if (!f) return;
      try {
        const reader = new FileReader();
        const dataUrl = await new Promise((resolve, reject) => {
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(f);
        });
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'branding', filename: f.name, dataUrl })
        });
        const up = await res.json();
        if (!res.ok || !up.url) throw new Error(up.error || 'Image upload failed');
        await onUrl(up.url);
      } catch (err) {
        P.toast?.(`⚠️ ${err.message}`, true);
      }
    };
    inp.click();
  }

  function bindDelegatedEvents(rootEl) {
    if (!rootEl || rootEl.dataset.tbBound === '1') return;
    rootEl.dataset.tbBound = '1';

    rootEl.addEventListener('click', async (ev) => {
      const amInp = ev.target.closest('input[data-tb-am-pfield]');
      if (amInp && amInp.dataset.pid) {
        const teamKey = amInp.dataset.team === 'teamB' ? 'teamB' : 'teamA';
        if (amInp.dataset.tbAmPfield === 'name' && getPlayersDbList().length) {
          openPlayerFloatPopover(amInp, { mode: 'am', teamKey, pid: amInp.dataset.pid, side: amInp.dataset.side, showAll: true });
          return;
        }
        if (amInp.dataset.tbAmPfield === 'character' && getActiveCharList().length) {
          openCharFloatPopover(amInp, teamKey, { mode: 'am', pid: amInp.dataset.pid, side: amInp.dataset.side, showAll: true });
          return;
        }
      }
      const tabBtn = ev.target.closest('button[data-tb-tab]');
      if (tabBtn) {
        activeSubTab = tabBtn.dataset.tbTab;
        renderAllMounts();
        return;
      }
      const subBtn = ev.target.closest('button[data-tb-stylesub]');
      if (subBtn) {
        activeStyleSub = subBtn.dataset.tbStylesub;
        renderAllMounts();
        return;
      }

      const popBtn = ev.target.closest('[data-tb-pop-btn]');
      if (popBtn) {
        ev.stopPropagation();
        const kind = popBtn.dataset.tbPopBtn;
        const teamKey = popBtn.dataset.team === 'teamB' ? 'teamB' : 'teamA';
        const wrap = popBtn.closest('.tb-combo-wrap');
        const inp = wrap?.querySelector('input');
        const isSameOpen = floatPopCtx && floatPopCtx.inputEl === inp && document.getElementById('tb-float-popover')?.classList.contains('open');
        if (isSameOpen) {
          closeAllAddPopovers();
        } else if (inp) {
          inp.focus();
          if (kind === 'add-name') openPlayerFloatPopover(inp, { mode: 'add', teamKey, showAll: true });
          else if (kind === 'edit-name') openPlayerFloatPopover(inp, { mode: 'edit', teamKey, showAll: true });
          else if (kind === 'sub-name') openPlayerFloatPopover(inp, { mode: 'sub', teamKey, showAll: true });
          else openCharFloatPopover(inp, teamKey, { showAll: true });
        }
        return;
      }

      const btn = ev.target.closest('[data-tb-act]');
      if (!btn || btn.tagName === 'SELECT' || btn.tagName === 'INPUT') return;
      const act = btn.dataset.tbAct;

      try {
        if (act === 'open-tb-tutorial') {
          if (window.FGC_TOUR?.startTeamBattleTour) {
            const ctx = btn.closest('.tb-shell')?.dataset.tbCtx === 'vs' ? 'vs' : 'scorebars';
            window.FGC_TOUR.startTeamBattleTour(ctx);
          } else if (window.FGC_TUTORIAL?.open) {
            window.FGC_TUTORIAL.open('vs', 'vs-team-battle');
          }
        } else if (act === 'open-sb-studio-tab') {
          openScoreboardStudio('layout');
        } else if (act === 'jump-sb-teams') {
          if (!sbPreviewTb) setScorebarPreviewMode(true);
          activeSubTab = 'teams';
          renderAllMounts();
          $('tb-sb-workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (act === 'pick-sb-layout') {
          const layout = btn.dataset.layout || 'broadcast-bar';
          const patch = { scorebarLayout: layout, scorebarVisible: true };
          // Smart anchor hint: when picking TV Corner Bug, snap cleanly to bottom-left if currently center!
          if (layout === 'stacked-card' && (tbState?.style?.scorebarAnchor === 'bottom-center' || tbState?.style?.scorebarAnchor === 'top-center')) {
            patch.scorebarAnchor = 'bottom-left';
            patch.scorebarOffsetX = 0;
            patch.scorebarOffsetY = 0;
          }
          sbPreviewTb = true;
          sbInitHydrated = true;
          $('preview-wrap')?.classList.remove('cropped');
          $('btn-crop-hud')?.classList.remove('active-chip');
          await apiPost('/api/team-battle/update', { style: patch, liveScorebarMode: 'team-battle' });
        } else if (act === 'pick-sb-tmode') {
          const mode = btn.dataset.tmode || 'match-scorebar';
          await apiPost('/api/team-battle/update', { style: { scorebarThemeMode: mode } });
        } else if (act === 'pick-sb-anchor') {
          const anchor = btn.dataset.anchor || 'bottom-center';
          const posCompat = anchor.startsWith('bottom') ? 'bottom-strip' : 'top-floating';
          sbPreviewTb = true;
          sbInitHydrated = true;
          if (!anchor.startsWith('top')) {
            $('preview-wrap')?.classList.remove('cropped');
            $('btn-crop-hud')?.classList.remove('active-chip');
          }
          await apiPost('/api/team-battle/update', { style: { scorebarVisible: true, scorebarAnchor: anchor, scorebarPosition: posCompat, scorebarOffsetX: 0, scorebarOffsetY: 0 }, liveScorebarMode: 'team-battle' });
        } else if (act === 'reset-sb-pos') {
          await apiPost('/api/team-battle/update', { style: { scorebarOffsetX: 0, scorebarOffsetY: 0, scorebarWidth: 0, scorebarHeight: 0, scorebarSize: 100, scorebarSplitGap: 48 } });
          P.toast?.(L('↺ Scoreboard position & dimensions reset', '↺ Posición y dimensiones de la placa restablecidas'));
        } else if (act === 'reset-sb-surface') {
          await apiPost('/api/team-battle/update', {
            style: { scorebarThemeMode: 'match-scorebar', scorebarStyle: 'theme', scorebarShape: 'theme', scorebarBgColor: '', scorebarBgColor2: '', scorebarBorderColor: '', scorebarTextColor: '', scorebarAccentColor: '', scorebarBorderW: -1, scorebarRadius: -1, scorebarOpacity: 96, scorebarBlur: 12, scorebarShadow: 'broadcast' }
          });
          P.toast?.(L('↺ Scoreboard surface reset to Match Active Scorebar', '↺ Superficie restablecida para igualar al Scorebar activo'));
        } else if (act === 'upload-pc-font') {
          await handleCustomFontUpload(btn.dataset.applyField || null);
        } else if (act === 'add-sys-font') {
          const inpKey = btn.dataset.inp || 'vs';
          const inpEl = rootEl.querySelector(`[data-tb-sys-font-inp="${inpKey}"]`);
          await handleAddSystemFont(inpEl?.value || '', btn.dataset.applyField || null);
        } else if (act === 'upload-flagbg') {
          const side = btn.dataset.side === 'B' ? 'B' : 'A';
          await handleImageUpload(async (url) => {
            await apiPost('/api/team-battle/update', {
              style: { flagBgEnabled: true, [`flagBg${side}Source`]: 'custom', [`flagBg${side}CustomUrl`]: url }
            });
            P.toast?.(L(`🖼️ Uploaded Team ${side} custom backdrop`, `🖼️ Imagen de fondo subida para Equipo ${side}`));
          });
        } else if (act === 'clear-flagbg') {
          const side = btn.dataset.side === 'B' ? 'B' : 'A';
          await apiPost('/api/team-battle/update', {
            style: { [`flagBg${side}CustomUrl`]: '', [`flagBg${side}Source`]: 'auto' }
          });
        } else if (act === 'reset-flagbg') {
          await apiPost('/api/team-battle/update', {
            style: {
              flagBgLayout: 'split-fade',
              flagBgSpeed: 1,
              flagBgMinOpacity: 16,
              flagBgMaxOpacity: 52,
              flagBgAPosX: 0, flagBgAPosY: 0, flagBgAScale: 100, flagBgAOpacity: 100, flagBgABlur: 2,
              flagBgBPosX: 0, flagBgBPosY: 0, flagBgBScale: 100, flagBgBOpacity: 100, flagBgBBlur: 2
            }
          });
          P.toast?.(L('↺ Both flags centered cleanly 50/50', '↺ Banderas centradas al 50/50'));
        } else if (act === 'reset-tb-geom') {
          await apiPost('/api/team-battle/update', {
            style: { vsCardSize: 100, vsCardWidth: 100, vsCardHeight: 0, vsCardPad: 10, vsCardGap: 10, vsCardAlign: 'left', vsCardRotate: 0 }
          });
          P.toast?.(L('↺ Card geometry reset', '↺ Geometría de tarjetas restablecida'));
        } else if (act === 'switch-vs-submode') {
          const nextSub = btn.dataset.sub === 'active-match' ? 'active-match' : 'overview';
          await apiPost('/api/team-battle/update', { style: { vsSubMode: nextSub } });
        } else if (act === 'set-am-global-zoom') {
          const z = Math.max(40, Math.min(260, Number(btn.dataset.zoom || 100)));
          await apiPost('/api/team-battle/update', { style: { amGlobalZoom: z, amP1Zoom: z, amP2Zoom: z } });
        } else if (act === 'toggle-am-flip') {
          const isB = btn.dataset.side === 'B';
          const cur = isB ? (tbState?.style?.amP2Flip !== false) : Boolean(tbState?.style?.amP1Flip);
          await apiPost('/api/team-battle/update', { style: { [isB ? 'amP2Flip' : 'amP1Flip']: !cur } });
        } else if (act === 'reset-am-side') {
          const isB = btn.dataset.side === 'B';
          const patch = isB
            ? { amP2Zoom: 100, amP2X: 0, amP2Y: 0, amP2Flip: true }
            : { amP1Zoom: 100, amP1X: 0, amP1Y: 0, amP1Flip: false };
          await apiPost('/api/team-battle/update', { style: patch });
        } else if (act === 'set-am-artmode') {
          const side = btn.dataset.side === 'B' ? 'B' : 'A';
          const mode = btn.dataset.mode === 'custom' ? 'custom' : 'character';
          amArtUiPref[side] = mode;
          const artKey = side === 'B' ? 'amP2CustomArt' : 'amP1CustomArt';
          if (mode === 'character' && tbState?.style?.[artKey]) {
            await apiPost('/api/team-battle/update', { style: { [artKey]: '' } });
          } else {
            renderAllMounts();
          }
        } else if (act === 'clear-am-char') {
          const teamKey = btn.dataset.team === 'teamB' ? 'teamB' : 'teamA';
          const pid = btn.dataset.pid;
          if (pid) await apiPost('/api/team-battle/roster/update', { teamKey, playerId: pid, patch: { character: '' } });
        } else if (act === 'pick-am-player-flag') {
          const teamKey = btn.dataset.team === 'teamB' ? 'teamB' : 'teamA';
          const pid = btn.dataset.pid;
          const pl = (tbState?.[teamKey]?.roster || []).find(p => p.id === pid);
          if (pl && P.openCustomFlagPicker) {
            P.openCustomFlagPicker({
              name: pl.name || 'Fighter',
              flag: pl.flag || tbState?.[teamKey]?.flag || '',
              region: pl.region || '',
              slot: 'flag',
              onCommit: async (slotName, code) => {
                await apiPost('/api/team-battle/roster/update', {
                  teamKey,
                  playerId: pid,
                  patch: { [slotName]: code }
                });
              }
            });
          }
        } else if (act === 'upload-am-art') {
          const isB = btn.dataset.side === 'B';
          await handleImageUpload(async (url) => {
            amArtUiPref[isB ? 'B' : 'A'] = 'custom';
            await apiPost('/api/team-battle/update', { style: { [isB ? 'amP2CustomArt' : 'amP1CustomArt']: url } });
            P.toast?.(L(`🖼️ Custom Fighter ${isB ? 'B' : 'A'} image applied`, `🖼️ Imagen personalizada aplicada a Luchador ${isB ? 'B' : 'A'}`));
          });
        } else if (act === 'clear-am-art') {
          const isB = btn.dataset.side === 'B';
          amArtUiPref[isB ? 'B' : 'A'] = 'character';
          await apiPost('/api/team-battle/update', { style: { [isB ? 'amP2CustomArt' : 'amP1CustomArt']: '' } });
        } else if (act === 'reset-am-plates-col') {
          await apiPost('/api/team-battle/update', { style: { amPlateBg: '', amPlateText: '', amPlateBorder: '', amPlateAccent: '' } });
        } else if (act === 'reset-am-plates-pos') {
          const zero = { x: 0, y: 0, scale: 100 };
          await apiPost('/api/team-battle/update', { style: { amPlateBottom: 28, vsElemPos: { amPlateA: zero, amPlateB: zero } } });
        } else if (act === 'reset-am-vs-col') {
          await apiPost('/api/team-battle/update', { style: { amVsBg: '', amVsColor: '' } });
        } else if (act === 'reset-am-vs-pos') {
          await apiPost('/api/team-battle/update', { style: { vsElemPos: { amVs: { x: 0, y: 0, scale: 100 } } } });
        } else if (act === 'reset-am-all') {
          const zero = { x: 0, y: 0, scale: 100 };
          await apiPost('/api/team-battle/update', {
            style: {
              amStageLayout: 'arena-card', amShowTopBar: true, amShowHeroStrip: true, amShowNextBar: true,
              amShowWatermark: true, amWatermarkOpacity: 8, amCenterWidth: 250,
              amGlobalZoom: 100, amCharIdle: 'none', amCharShadow: 70, amPortraitMode: 'char',
              amP1Zoom: 100, amP1X: 0, amP1Y: 0, amP1Flip: false, amP1CustomArt: '',
              amP2Zoom: 100, amP2X: 0, amP2Y: 0, amP2Flip: true, amP2CustomArt: '',
              amPlateStyle: 'broadcast', amPlateScale: 100, amPlateWidth: 660, amPlateOpacity: 92, amPlateRadius: 16, amPlateBottom: 28,
              amPlateBg: '', amPlateText: '', amPlateBorder: '', amPlateAccent: '', amPlateFlagBg: 'off',
              amShowFtScore: true, amShowTeamTag: true, amShowCharName: true,
              amVsStyle: 'column', amVsScale: 100, amVsBg: '', amVsColor: '', amShowRoundPill: true, amShowFormatMeta: true,
              vsElemPos: { amPlateA: zero, amPlateB: zero, amVs: zero }
            }
          });
          P.toast?.(L('↺ Active Match framing & style reset', '↺ Active Match restablecido por defecto'));
        } else if (act === 'reset-tb-elempos') {
          const zero = { x: 0, y: 0, scale: 100 };
          await apiPost('/api/team-battle/update', {
            style: { vsElemPos: { header: zero, teamA: zero, teamB: zero, score: zero, cardsA: zero, cardsB: zero, amPlateA: zero, amPlateB: zero, amVs: zero, footer: zero } }
          });
          P.toast?.(L('↺ All dragged element positions reset', '↺ Posiciones arrastradas restablecidas'));
        } else if (act === 'reset-tb-textcfg') {
          await apiPost('/api/team-battle/update', {
            style: { textCfg: { [activeTextKey]: { font: 'inherit', size: 100, weight: 0, color: '', align: 'inherit', letterSpacing: 0, offsetX: 0, offsetY: 0 } } }
          });
        } else if (act === 'clear-tcfg-color') {
          await apiPost('/api/team-battle/update', { style: { textCfg: { [activeTextKey]: { color: '' } } } });
        } else if (act === 'team-score') {
          const teamKey = btn.dataset.team === 'teamB' ? 'teamB' : 'teamA';
          const delta = Number(btn.dataset.delta || 1);
          await apiPost('/api/team-battle/score', { teamKey, delta, resetFt: delta > 0 });
        } else if (act === 'next-player') {
          const teamKey = btn.dataset.team === 'teamB' ? 'teamB' : 'teamA';
          await apiPost('/api/team-battle/roster/next', { teamKey });
        } else if (act === 'score-a' || act === 'score-b') {
          const delta = Number(btn.dataset.delta || 0);
          const field = act === 'score-a' ? 'scoreA' : 'scoreB';
          const cur = Number(tbState?.currentMatch?.[field] || 0);
          const nextVal = Math.max(0, Math.min(99, cur + delta));
          await apiPost('/api/team-battle/update', { currentMatch: { [field]: nextVal, state: 'live' } });
        } else if (act === 'record-match') {
          const winnerTeam = btn.dataset.winner;
          const res = await apiPost('/api/team-battle/record', {
            matchId: tbState?.currentMatch?.matchId,
            winnerTeam,
            scoreA: tbState?.currentMatch?.scoreA,
            scoreB: tbState?.currentMatch?.scoreB,
            prepareNext: true,
            advanceMode
          });
          const winName = winnerTeam === 'teamA' ? tbState.teamA.name : tbState.teamB.name;
          P.toast?.(res.duplicateUpdated
            ? L('✅ Updated recorded match result', '✅ Resultado actualizado sin duplicar puntos')
            : L(`🏆 Point awarded to ${winName}! Collective: ${tbState.score.teamA}–${tbState.score.teamB}`, `🏆 Punto para ${winName} · Marcador colectivo: ${tbState.score.teamA}–${tbState.score.teamB}`));
        } else if (act === 'reset-ind-score') {
          await apiPost('/api/team-battle/match/select', { resetScore: true });
          P.toast?.(L('↺ Individual match score reset to 0–0', '↺ Marcador individual reiniciado a 0–0'));
        } else if (act === 'new-match') {
          await apiPost('/api/team-battle/match/select', { newMatch: true });
          P.toast?.(L('➕ Prepared next individual match (0–0)', '➕ Siguiente combate preparado a 0–0'));
        } else if (act === 'toggle-complete') {
          await apiPost('/api/team-battle/update', { manuallyCompleted: !tbState?.manuallyCompleted });
        } else if (act === 'reset-tb') {
          if (!armConfirm('reset-tb-scores')) return;
          await apiPost('/api/team-battle/reset', {});
          P.toast?.(L('↺ Team Battle scores & history reset (rosters preserved)', '↺ Marcadores e historial reiniciados a 0–0 (plantillas intactas)'));
        } else if (act === 'set-add-mode') {
          const teamKey = btn.dataset.team === 'teamB' ? 'teamB' : 'teamA';
          addModeByTeam[teamKey] = btn.dataset.mode === 'db' ? 'db' : 'manual';
          closeAllAddPopovers();
          renderAllMounts();
        } else if (act === 'set-db-filter') {
          const teamKey = btn.dataset.team === 'teamB' ? 'teamB' : 'teamA';
          dbFilterByTeam[teamKey] = btn.dataset.filter || 'all';
          renderAllMounts();
        } else if (act === 'add-db-player') {
          const teamKey = btn.dataset.team === 'teamB' ? 'teamB' : 'teamA';
          const nm = btn.dataset.dbName || '';
          const found = getPlayersDbList().find(p => p.name === nm);
          if (!found) return;
          closeAllAddPopovers();
          await apiPost('/api/team-battle/roster/add', {
            teamKey,
            player: {
              name: found.name,
              sponsor: found.sponsor || '',
              character: found.character || '',
              flag: found.flag || tbState?.[teamKey]?.flag || '',
              region: found.region || tbState?.[teamKey]?.region || '',
              avatar: found.avatar || ''
            }
          });
          P.toast?.(`➕ ${found.sponsor ? `[${found.sponsor}] ` : ''}${found.name}`);
        } else if (act === 'save-player-db') {
          const teamKey = btn.dataset.team === 'teamB' ? 'teamB' : 'teamA';
          const pid = btn.dataset.pid;
          const pl = (tbState?.[teamKey]?.roster || []).find(p => p.id === pid);
          if (!pl) return;
          if (P.savePlayerToDb) {
            await P.savePlayerToDb({
              name: pl.name,
              sponsor: pl.sponsor || '',
              flag: pl.flag || tbState?.[teamKey]?.flag || '',
              region: pl.region || tbState?.[teamKey]?.region || '',
              character: pl.character || '',
              avatar: pl.avatar || ''
            });
          }
        } else if (act === 'add-player') {
          const teamKey = btn.dataset.team === 'teamB' ? 'teamB' : 'teamA';
          const card = btn.closest('.tb-team-editor');
          const name = card?.querySelector(`[data-tb-add-name="${teamKey}"]`)?.value?.trim();
          if (!name) return P.toast?.(L('⚠️ Enter a player name first', '⚠️ Escribe primero el nombre del jugador'), true);
          const sponsor = card?.querySelector(`[data-tb-add-sponsor="${teamKey}"]`)?.value?.trim() || '';
          const character = card?.querySelector(`[data-tb-add-char="${teamKey}"]`)?.value?.trim() || '';
          const saveToDb = Boolean(card?.querySelector(`[data-tb-add-savedb="${teamKey}"]`)?.checked);
          const draft = selectedDbDraftByTeam[teamKey];
          const matchDb = (draft && normKey(draft.name) === normKey(name))
            ? draft
            : getPlayersDbList().find(p => normKey(p.name) === normKey(name));
          selectedDbDraftByTeam[teamKey] = null;
          closeAllAddPopovers();
          const newPlayer = {
            name,
            sponsor: sponsor || matchDb?.sponsor || '',
            character: character || matchDb?.character || '',
            flag: matchDb?.flag || tbState?.[teamKey]?.flag || '',
            region: matchDb?.region || tbState?.[teamKey]?.region || '',
            avatar: matchDb?.avatar || ''
          };
          await apiPost('/api/team-battle/roster/add', { teamKey, player: newPlayer });
          if (saveToDb && P.savePlayerToDb) {
            await P.savePlayerToDb(newPlayer);
          } else {
            P.toast?.(`➕ ${name}`);
          }
        } else if (act === 'set-active-player') {
          const teamKey = btn.dataset.team;
          const pid = btn.dataset.pid;
          await apiPost('/api/team-battle/match/select', teamKey === 'teamA' ? { playerAId: pid } : { playerBId: pid });
        } else if (act === 'move-player') {
          await apiPost('/api/team-battle/roster/reorder', { teamKey: btn.dataset.team, playerId: btn.dataset.pid, direction: btn.dataset.dir });
        } else if (act === 'edit-player') {
          const key = `${btn.dataset.team}:${btn.dataset.pid}`;
          editingPlayerKey = editingPlayerKey === key ? '' : key;
          editSelectedDbDraft = null;
          subbingPlayerKey = '';
          renderAllMounts();
        } else if (act === 'cancel-edit-player') {
          editingPlayerKey = '';
          editSelectedDbDraft = null;
          renderAllMounts();
        } else if (act === 'save-edit-player') {
          const row = btn.closest('.tb-roster-row');
          const nextName = row?.querySelector('[data-tb-ep-name]')?.value?.trim() || 'PLAYER';
          const patch = {
            name: nextName,
            sponsor: row?.querySelector('[data-tb-ep-sponsor]')?.value?.trim() || '',
            character: row?.querySelector('[data-tb-ep-char]')?.value?.trim() || '',
            role: row?.querySelector('[data-tb-ep-role]')?.value || 'starter'
          };
          if (editSelectedDbDraft && normKey(editSelectedDbDraft.name) === normKey(nextName)) {
            if (editSelectedDbDraft.flag) patch.flag = editSelectedDbDraft.flag;
            if (editSelectedDbDraft.region !== undefined) patch.region = editSelectedDbDraft.region || '';
            if (editSelectedDbDraft.avatar) patch.avatar = editSelectedDbDraft.avatar;
          }
          editSelectedDbDraft = null;
          editingPlayerKey = '';
          await apiPost('/api/team-battle/roster/update', { teamKey: btn.dataset.team, playerId: btn.dataset.pid, patch });
          P.toast?.(L('💾 Player updated', '💾 Jugador actualizado'));
        } else if (act === 'sub-player') {
          const key = `${btn.dataset.team}:${btn.dataset.pid}`;
          subbingPlayerKey = subbingPlayerKey === key ? '' : key;
          editingPlayerKey = '';
          renderAllMounts();
        } else if (act === 'cancel-sub-player') {
          subbingPlayerKey = '';
          renderAllMounts();
        } else if (act === 'confirm-sub-player') {
          const row = btn.closest('.tb-roster-row');
          const name = row?.querySelector('[data-tb-sub-name]')?.value?.trim();
          if (!name) return P.toast?.(L('⚠️ Enter substitute player name', '⚠️ Escribe el nombre del suplente'), true);
          const character = row?.querySelector('[data-tb-sub-char]')?.value?.trim() || '';
          const dbSub = (subSelectedDbDraft && normKey(subSelectedDbDraft.name) === normKey(name))
            ? subSelectedDbDraft
            : getPlayersDbList().find(p => normKey(p.name) === normKey(name));
          subSelectedDbDraft = null;
          subbingPlayerKey = '';
          await apiPost('/api/team-battle/roster/substitute', {
            teamKey: btn.dataset.team,
            outPlayerId: btn.dataset.pid,
            player: {
              name,
              sponsor: dbSub?.sponsor || '',
              character: character || dbSub?.character || '',
              flag: dbSub?.flag || tbState?.[btn.dataset.team]?.flag || '',
              region: dbSub?.region || tbState?.[btn.dataset.team]?.region || '',
              avatar: dbSub?.avatar || ''
            }
          });
          P.toast?.(`🔄 ${name}`);
        } else if (act === 'remove-player') {
          const key = `del-p:${btn.dataset.team}:${btn.dataset.pid}`;
          if (!armConfirm(key)) return;
          await apiPost('/api/team-battle/roster/remove', { teamKey: btn.dataset.team, playerId: btn.dataset.pid });
          P.toast?.(L('🗑 Player removed (past history kept)', '🗑 Jugador eliminado (historial previo conservado)'));
        } else if (act === 'pick-team-flag') {
          const teamKey = btn.dataset.team;
          const slot = btn.dataset.slot || 'flag';
          const team = tbState?.[teamKey] || {};
          P.openCustomFlagPicker?.({
            badge: teamKey === 'teamA' ? 'TEAM A' : 'TEAM B',
            name: team.name || teamKey,
            flag: team.flag || '',
            region: team.region || '',
            slot,
            onCommit: async (s, code) => {
              await apiPost('/api/team-battle/update', { [teamKey]: { [s]: code } });
            }
          });
        } else if (act === 'pick-player-flag') {
          const teamKey = btn.dataset.team;
          const pid = btn.dataset.pid;
          const pl = (tbState?.[teamKey]?.roster || []).find(p => p.id === pid) || {};
          P.openCustomFlagPicker?.({
            badge: 'TB PLAYER',
            name: pl.name || 'Player',
            flag: pl.flag || tbState?.[teamKey]?.flag || '',
            region: pl.region || tbState?.[teamKey]?.region || '',
            slot: 'flag',
            onCommit: async (s, code) => {
              await apiPost('/api/team-battle/roster/update', { teamKey, playerId: pid, patch: { [s]: code } });
            }
          });
        } else if (act === 'upload-team-logo') {
          const teamKey = btn.dataset.team;
          await handleImageUpload(async (url) => {
            await apiPost('/api/team-battle/update', {
              [teamKey]: { logoUrl: url, emblemMode: tbState[teamKey]?.emblemMode === 'none' ? 'logo' : (tbState[teamKey]?.emblemMode || 'auto') }
            });
            P.toast?.(L('🏷️ Team logo uploaded', '🏷️ Logo del equipo subido'));
          });
        } else if (act === 'clear-team-logo') {
          await apiPost('/api/team-battle/update', { [btn.dataset.team]: { logoUrl: '' } });
        } else if (act === 'edit-history') {
          const mid = btn.dataset.mid;
          editingHistoryId = editingHistoryId === mid ? '' : mid;
          renderAllMounts();
        } else if (act === 'cancel-history') {
          editingHistoryId = '';
          renderAllMounts();
        } else if (act === 'save-history') {
          const row = btn.closest('.tb-hist-row');
          const patch = {
            winnerTeam: row?.querySelector('[data-tb-he-winner]')?.value,
            scoreA: Number(row?.querySelector('[data-tb-he-sa]')?.value || 0),
            scoreB: Number(row?.querySelector('[data-tb-he-sb]')?.value || 0),
            pointsAwarded: Number(row?.querySelector('[data-tb-he-pts]')?.value || 1)
          };
          editingHistoryId = '';
          await apiPost('/api/team-battle/history/update', { matchId: btn.dataset.mid, patch });
          P.toast?.(L(`✅ Match corrected! Collective: ${tbState.score.teamA}–${tbState.score.teamB}`, `✅ Combate corregido · Marcador colectivo: ${tbState.score.teamA}–${tbState.score.teamB}`));
        } else if (act === 'load-history') {
          await apiPost('/api/team-battle/history/load', { matchId: btn.dataset.mid });
          activeSubTab = 'match';
          renderAllMounts();
          P.toast?.(L('↺ Loaded recorded match into cockpit', '↺ Combate cargado en la cabina'));
        } else if (act === 'delete-history') {
          const key = `del-h:${btn.dataset.mid}`;
          if (!armConfirm(key)) return;
          await apiPost('/api/team-battle/history/delete', { matchId: btn.dataset.mid });
          P.toast?.(L(`🗑 Match removed! Collective: ${tbState.score.teamA}–${tbState.score.teamB}`, `🗑 Combate borrado · Colectivo: ${tbState.score.teamA}–${tbState.score.teamB}`));
        } else if (act === 'filter-design') {
          designCatFilter = btn.dataset.cat || 'all';
          renderAllMounts();
        } else if (act === 'pick-design') {
          await apiPost('/api/team-battle/update', { style: { design: btn.dataset.design } });
        } else if (act === 'enable-vs-sync') {
          const box = btn.closest('[data-tb-section="tb-vs-sync"]');
          const sel = box?.querySelector('[data-tb-act="pick-synced-vs"]');
          const chosenId = sel?.value || P.getState?.()?.vs?.design || '';
          const vsObj = (window.FGC_VS_DESIGNS || P.VS_DESIGNS || []).find(x => x.id === chosenId);
          await applyVsDesignToTeamBattle(chosenId, vsObj?.name || chosenId);
        } else if (act === 'reset-tb-colors') {
          await apiPost('/api/team-battle/update', {
            style: {
              vsAccent: '', vsSurfaceBg: '', vsHeaderBg: '', vsScoreBoxBg: '',
              vsBorderColor: '', vsTextColor: '', vsMutedColor: '',
              vsBgMode: 'theme', vsSurfaceOpacity: 92, vsBorderWidth: 2, vsBorderRadius: -1
            }
          });
          P.toast?.(L('↺ Colors & borders reset to active design defaults', '↺ Colores y bordes restablecidos al diseño activo'));
        } else if (act === 'save-tb-preset') {
          const box = btn.closest('.studio-box');
          const name = box?.querySelector('[data-tb-preset-name]')?.value?.trim() || `Team Battle (${tbState?.style?.design || 'Custom'})`;
          const snap = buildStylePresetSnapshot(name);
          const res = await fetch('/api/presets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(snap)
          });
          const data = await res.json();
          const list = Array.isArray(data) ? data : (Array.isArray(data?.presets) ? data.presets : null);
          if (res.ok && list) {
            P.setPresetsDb?.(list);
            P.toast?.(`⭐ ${L('Saved Team Battle preset', 'Preset Team Battle guardado')}: ${name}`);
            renderAllMounts();
          }
        } else if (act === 'apply-tb-preset') {
          const preset = (P.getPresetsDb?.() || []).find(p => p.id === btn.dataset.presetId);
          if (preset) await applyStylePresetSnapshot(preset);
        } else if (act === 'delete-tb-preset') {
          const key = `del-tb-preset:${btn.dataset.presetId}`;
          if (!armConfirm(key)) return;
          const res = await fetch('/api/presets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'delete', id: btn.dataset.presetId })
          });
          const data = await res.json();
          const list = Array.isArray(data) ? data : (Array.isArray(data?.presets) ? data.presets : null);
          if (res.ok && list) {
            P.setPresetsDb?.(list);
            renderAllMounts();
          }
        }
      } catch (err) {
        P.toast?.(`⚠️ ${err.message}`, true);
      }
    });

    rootEl.addEventListener('change', async (ev) => {
      const el = ev.target;
      try {
        if (el.dataset.tbAct === 'toggle-sb-plaque' || el.dataset.tbAct === 'toggle-sb-mode') {
          await toggleScorebarTeamBattle(Boolean(el.checked));
        } else if (el.dataset.tbAct === 'load-demo' && el.value) {
          const preset = el.value;
          el.value = '';
          await apiPost('/api/team-battle/demo', { preset });
          P.toast?.(L('⚡ Team Battle example loaded live', '⚡ Ejemplo de Team Battle cargado en directo'));
        } else if (el.dataset.tbAct === 'pick-synced-vs' && el.value) {
          const vsObj = (window.FGC_VS_DESIGNS || P.VS_DESIGNS || []).find(x => x.id === el.value);
          await applyVsDesignToTeamBattle(el.value, vsObj?.name || el.value);
        } else if (el.dataset.tbAct === 'pick-elempos-key') {
          activeElemPosKey = el.value || 'header';
          renderAllMounts();
        } else if (el.dataset.tbAct === 'pick-textcfg-key') {
          activeTextKey = el.value || 'teamA';
          renderAllMounts();
        } else if (el.dataset.tbAct === 'select-pA') {
          await apiPost('/api/team-battle/match/select', { playerAId: el.value });
        } else if (el.dataset.tbAct === 'select-pB') {
          await apiPost('/api/team-battle/match/select', { playerBId: el.value });
        } else if (el.dataset.tbAct === 'set-advance-mode') {
          advanceMode = el.value;
        } else if (el.dataset.tbAmGame) {
          const gSel = $('vs-game-select');
          if (gSel) {
            gSel.value = el.value;
            gSel.dispatchEvent(new Event('change', { bubbles: true }));
            setTimeout(() => renderAllMounts(), 450);
          }
        } else if (el.dataset.tbAmPack) {
          const pSel = $('vs-pack-select');
          if (pSel) {
            pSel.value = el.value;
            pSel.dispatchEvent(new Event('change', { bubbles: true }));
            setTimeout(() => renderAllMounts(), 450);
          }
        } else if (el.dataset.tbAmPfield && el.dataset.pid) {
          const teamKey = el.dataset.team === 'teamB' ? 'teamB' : 'teamA';
          const pid = el.dataset.pid;
          const field = el.dataset.tbAmPfield;
          const val = String(el.value || '').trim();
          if (field === 'name' && !val) return;
          if (field === 'character') {
            const side = el.dataset.side === 'B' ? 'B' : 'A';
            amArtUiPref[side] = 'character';
            const artKey = side === 'B' ? 'amP2CustomArt' : 'amP1CustomArt';
            if (tbState?.style?.[artKey]) {
              await apiPost('/api/team-battle/update', { style: { [artKey]: '' } });
            }
          }
          await apiPost('/api/team-battle/roster/update', { teamKey, playerId: pid, patch: { [field]: val } });
        } else if (el.dataset.tbCmField) {
          const f = el.dataset.tbCmField;
          const val = f === 'pointsValue' ? Number(el.value || 1) : el.value;
          await apiPost('/api/team-battle/update', { currentMatch: { [f]: val } });
        } else if (el.dataset.tbRootField) {
          await apiPost('/api/team-battle/update', { [el.dataset.tbRootField]: el.value });
        } else if (el.dataset.tbRuleField) {
          const f = el.dataset.tbRuleField;
          const val = f === 'matchFormat' ? el.value : Number(el.value || 0);
          await apiPost('/api/team-battle/update', { rules: { [f]: val } });
        } else if (el.dataset.tbTeam && el.dataset.tbTfield) {
          await apiPost('/api/team-battle/update', { [el.dataset.tbTeam]: { [el.dataset.tbTfield]: el.value } });
        } else if (el.dataset.tbStyle) {
          await apiPost('/api/team-battle/update', { style: { [el.dataset.tbStyle]: el.value } });
        } else if (el.dataset.tbStyleNum) {
          await apiPost('/api/team-battle/update', { style: { [el.dataset.tbStyleNum]: Number(el.value) } });
        } else if (el.dataset.tbAmGlobalZoom) {
          const z = Math.max(40, Math.min(260, Number(el.value || 100)));
          await apiPost('/api/team-battle/update', { style: { amGlobalZoom: z, amP1Zoom: z, amP2Zoom: z } });
        } else if (el.dataset.tbStyleChk) {
          await apiPost('/api/team-battle/update', { style: { [el.dataset.tbStyleChk]: Boolean(el.checked) } });
        } else if (el.dataset.tbEposField) {
          await apiPost('/api/team-battle/update', {
            style: { vsElemPos: { [activeElemPosKey]: { [el.dataset.tbEposField]: Number(el.value) } } }
          });
        } else if (el.dataset.tbTcfgField) {
          await apiPost('/api/team-battle/update', {
            style: { textCfg: { [activeTextKey]: { [el.dataset.tbTcfgField]: el.value } } }
          });
        } else if (el.dataset.tbTcfgNum) {
          await apiPost('/api/team-battle/update', {
            style: { textCfg: { [activeTextKey]: { [el.dataset.tbTcfgNum]: Number(el.value) } } }
          });
        }
      } catch (err) {
        P.toast?.(`⚠️ ${err.message}`, true);
      }
    });

    // Live search inside Players DB picker, Name DB autocomplete, Styled Character autocomplete & 60fps range sliders!
    rootEl.addEventListener('input', (ev) => {
      const el = ev.target;
      if (el.dataset.tbAmGlobalZoom && tbState) {
        const z = Math.max(40, Math.min(260, Number(el.value || 100)));
        if (!tbState.style) tbState.style = {};
        tbState.style.amGlobalZoom = z;
        tbState.style.amP1Zoom = z;
        tbState.style.amP2Zoom = z;
        const gLbl = rootEl.querySelector('[data-tb-am-gzoom-val]');
        if (gLbl) gLbl.textContent = `${z}%`;
        for (const k of ['amP1Zoom', 'amP2Zoom']) {
          const sInp = rootEl.querySelector(`[data-tb-style-num="${k}"]`);
          if (sInp) {
            sInp.value = String(z);
            const b = sInp.closest('.slider-box')?.querySelector('.slider-head b');
            if (b) b.textContent = `${z}%`;
          }
        }
        pushLocalPreviews();
        return;
      }
      if (el.dataset.tbStyleNum && el.type === 'range' && tbState) {
        const key = el.dataset.tbStyleNum;
        const val = Number(el.value);
        if (!tbState.style) tbState.style = {};
        tbState.style[key] = val;
        const b = el.closest('.slider-box')?.querySelector('.slider-head b');
        if (b) {
          const curTxt = b.textContent || '';
          if (curTxt.endsWith('%')) b.textContent = `${val}%`;
          else if (curTxt.endsWith('px')) b.textContent = `${val}px`;
          else if (curTxt.endsWith('°')) b.textContent = `${val}°`;
          else if (curTxt.endsWith('×')) b.textContent = `${val.toFixed(1)}×`;
          else if (curTxt.endsWith('s')) b.textContent = `${val.toFixed(1)}s`;
        }
        pushLocalPreviews();
        return;
      }
      if (el.dataset.tbDbSearch) {
        const teamKey = el.dataset.tbDbSearch === 'teamB' ? 'teamB' : 'teamA';
        dbSearchByTeam[teamKey] = el.value;
        const card = el.closest('.tb-team-editor');
        const listEl = card?.querySelector(`[data-tb-db-list="${teamKey}"]`);
        if (listEl) {
          const filtered = filterDbPlayers(teamKey, el.value, dbFilterByTeam[teamKey] || 'all');
          listEl.innerHTML = buildDbPlayerRowsHtml(teamKey, filtered, 'db');
        }
      } else if (el.dataset.tbAddName) {
        const teamKey = el.dataset.tbAddName === 'teamB' ? 'teamB' : 'teamA';
        if (getPlayersDbList().length) openPlayerFloatPopover(el, { mode: 'add', teamKey });
      } else if (el.hasAttribute('data-tb-ep-name')) {
        const teamKey = el.dataset.team === 'teamB' ? 'teamB' : 'teamA';
        if (getPlayersDbList().length) openPlayerFloatPopover(el, { mode: 'edit', teamKey });
      } else if (el.hasAttribute('data-tb-sub-name')) {
        const teamKey = el.dataset.team === 'teamB' ? 'teamB' : 'teamA';
        if (getPlayersDbList().length) openPlayerFloatPopover(el, { mode: 'sub', teamKey });
      } else if (el.dataset.tbAmPfield === 'name' && el.dataset.pid) {
        const teamKey = el.dataset.team === 'teamB' ? 'teamB' : 'teamA';
        if (getPlayersDbList().length) {
          openPlayerFloatPopover(el, { mode: 'am', teamKey, pid: el.dataset.pid, side: el.dataset.side });
        }
      } else if (el.dataset.tbAmPfield === 'character' && el.dataset.pid) {
        const teamKey = el.dataset.team === 'teamB' ? 'teamB' : 'teamA';
        if (getActiveCharList().length) {
          openCharFloatPopover(el, teamKey, { mode: 'am', pid: el.dataset.pid, side: el.dataset.side });
        }
      } else if (el.dataset.tbAddChar || el.hasAttribute('data-tb-ep-char') || el.hasAttribute('data-tb-sub-char')) {
        const teamKey = (el.dataset.tbAddChar || el.dataset.team) === 'teamB' ? 'teamB' : 'teamA';
        if (getActiveCharList().length) openCharFloatPopover(el, teamKey);
      }
    });

    rootEl.addEventListener('focusin', (ev) => {
      const el = ev.target;
      if (el.dataset.tbAddName && getPlayersDbList().length) {
        openPlayerFloatPopover(el, { mode: 'add', teamKey: el.dataset.tbAddName === 'teamB' ? 'teamB' : 'teamA', showAll: false });
      } else if (el.hasAttribute('data-tb-ep-name') && getPlayersDbList().length) {
        openPlayerFloatPopover(el, { mode: 'edit', teamKey: el.dataset.team === 'teamB' ? 'teamB' : 'teamA', showAll: true });
      } else if (el.hasAttribute('data-tb-sub-name') && getPlayersDbList().length) {
        openPlayerFloatPopover(el, { mode: 'sub', teamKey: el.dataset.team === 'teamB' ? 'teamB' : 'teamA', showAll: true });
      } else if (el.dataset.tbAmPfield === 'name' && el.dataset.pid && getPlayersDbList().length) {
        openPlayerFloatPopover(el, { mode: 'am', teamKey: el.dataset.team === 'teamB' ? 'teamB' : 'teamA', pid: el.dataset.pid, side: el.dataset.side, showAll: true });
      } else if (el.dataset.tbAmPfield === 'character' && el.dataset.pid && getActiveCharList().length) {
        openCharFloatPopover(el, el.dataset.team === 'teamB' ? 'teamB' : 'teamA', { mode: 'am', pid: el.dataset.pid, side: el.dataset.side, showAll: true });
      } else if ((el.dataset.tbAddChar || el.hasAttribute('data-tb-ep-char') || el.hasAttribute('data-tb-sub-char')) && getActiveCharList().length) {
        const teamKey = (el.dataset.tbAddChar || el.dataset.team) === 'teamB' ? 'teamB' : 'teamA';
        openCharFloatPopover(el, teamKey, { showAll: true });
      }
    });

    rootEl.addEventListener('keydown', (ev) => {
      const el = ev.target;
      if (ev.key === 'Escape') {
        closeAllAddPopovers();
        return;
      }
      if (ev.key === 'Enter' && (el.dataset.tbAddName || el.dataset.tbAddSponsor || el.dataset.tbAddChar)) {
        ev.preventDefault();
        closeAllAddPopovers();
        const card = el.closest('.tb-team-editor');
        card?.querySelector('[data-tb-act="add-player"]')?.click();
      } else if (ev.key === 'Enter' && (el.hasAttribute('data-tb-ep-name') || el.hasAttribute('data-tb-ep-sponsor') || el.hasAttribute('data-tb-ep-char'))) {
        ev.preventDefault();
        closeAllAddPopovers();
        el.closest('.tb-roster-row')?.querySelector('[data-tb-act="save-edit-player"]')?.click();
      }
    });
  }

  function buildStylePresetSnapshot(name) {
    const st = { ...(window.FGC_TB_DEFAULT_STYLE || {}), ...(tbState?.style || {}) };
    return {
      scope: 'team-battle',
      name: String(name || 'Team Battle Style').trim().slice(0, 60),
      design: st.design || 'tb-national-showdown',
      teamBattleStyle: st
    };
  }

  async function applyStylePresetSnapshot(preset, silent = false) {
    if (!preset?.teamBattleStyle) return;
    await apiPost('/api/team-battle/update', { style: structuredClone(preset.teamBattleStyle) });
    if (!silent) P.toast?.(`🛡️ ${L('Team Battle Preset applied', 'Preset Team Battle aplicado')}: ${preset.name}`);
  }

  function bindToolbarControls() {
    $('seg-vs-tb-submode')?.addEventListener('click', async (ev) => {
      const btn = ev.target.closest('button[data-tb-sub]');
      if (!btn) return;
      const nextSub = btn.dataset.tbSub === 'active-match' ? 'active-match' : 'overview';
      if (nextSub === 'active-match') {
        activeSubTab = 'style';
        activeStyleSub = 'active-match';
      } else if (activeSubTab === 'style' && activeStyleSub === 'active-match') {
        activeStyleSub = 'theme';
      }
      try {
        await apiPost('/api/team-battle/update', { style: { vsSubMode: nextSub } });
      } catch (err) {
        P.toast?.(`⚠️ ${err.message}`, true);
      }
    });
    document.querySelectorAll('#lang-switch button, [data-lang]').forEach(b => {
      b.addEventListener('click', () => setTimeout(renderAllMounts, 40));
    });
    window.FGC_CUSTOM_FONTS?.onChange?.(() => renderAllMounts());
    bindDelegatedEvents($('tb-sb-mount'));
    bindDelegatedEvents($('tb-vs-mount'));
    bindDelegatedEvents($('tb-sb-studio-mount'));
    bindRoundControlEvents();
    bindVs1v1BridgeEvents();
    document.addEventListener('mousedown', (ev) => {
      if (!ev.target.closest('.tb-combo-wrap') && !ev.target.closest('[data-tb-am-pfield]') && !ev.target.closest('#tb-float-popover')) {
        closeAllAddPopovers();
      }
    });
    window.addEventListener('scroll', (ev) => {
      if (floatPopCtx && !(ev.target && typeof ev.target.closest === 'function' && ev.target.closest('#tb-float-popover'))) {
        if (Date.now() - floatPopOpenedAt < 260 && floatPopCtx.inputEl?.isConnected) {
          positionFloatPopover(floatPopCtx.inputEl, floatPopCtx.kind === 'player' ? 320 : 250, floatPopCtx.kind === 'player' ? 440 : 340);
          return;
        }
        closeAllAddPopovers();
      }
    }, true);
  }

  async function init() {
    bindToolbarControls();
    try {
      const [tbRes, stRes] = await Promise.all([
        fetch('/api/team-battle', { cache: 'no-store' }).then(r => r.json()).catch(() => null),
        fetch('/api/state', { cache: 'no-store' }).then(r => r.json()).catch(() => null)
      ]);
      const srvState = stRes || P.getState?.() || {};
      if (srvState.vs?.viewMode === 'team-battle') vsPreviewTb = true;
      if (tbRes?.teamBattle) {
        tbState = tbRes.teamBattle;
        if (!sbInitHydrated) {
          sbInitHydrated = true;
          const liveSbTb = srvState.scorebarMode === 'team-battle';
          const plaqueVisible = tbState.style?.scorebarVisible !== false;
          sbPreviewTb = Boolean(liveSbTb && plaqueVisible);
        }
        renderAllMounts();
        pushLocalPreviews();
      }
    } catch {}
  }

  window.FGC_TB_PANEL = {
    init,
    getTeamBattleState: () => tbState,
    applyRemoteUpdate: (nextTb) => {
      if (!nextTb) return;
      tbState = nextTb;
      renderAllMounts();
      pushLocalPreviews();
    },
    onServerStateUpdate: () => {
      const st = P.getState?.();
      if (st && tbState) {
        const wantOn = Boolean(st.scorebarMode === 'team-battle' && tbState.style?.scorebarVisible !== false);
        if (wantOn !== sbPreviewTb) {
          sbPreviewTb = wantOn;
          syncScorebarModeButtons();
        }
        const wantVs = st.vs?.viewMode === 'team-battle';
        if (wantVs !== vsPreviewTb) {
          vsPreviewTb = wantVs;
          syncVsSubModeBar();
        }
      }
      renderAllMounts();
    },
    syncLocalCurrentMatchFromScorebar: (st, patch = {}) => {
      if (!tbState || !st || st.scorebarMode !== 'team-battle') return;
      if (!tbState.currentMatch) tbState.currentMatch = {};
      let changed = false;
      if (patch?.p1?.score !== undefined) {
        tbState.currentMatch.scoreA = Number(st.p1?.score || 0);
        tbState.currentMatch.state = 'live';
        changed = true;
      }
      if (patch?.p2?.score !== undefined) {
        tbState.currentMatch.scoreB = Number(st.p2?.score || 0);
        tbState.currentMatch.state = 'live';
        changed = true;
      }
      if (patch?.round !== undefined) {
        tbState.currentMatch.roundLabel = String(st.round || '');
        changed = true;
      }
      if (patch?.format !== undefined) {
        tbState.currentMatch.format = String(st.format || '');
        changed = true;
      }
      if (changed) renderAllMounts();
    },
    onPlayersDbUpdate: () => {
      // Refresh DB count pills & open picker lists without stealing keyboard focus
      const activeEl = document.activeElement;
      const inTbInput = Boolean(activeEl && activeEl.closest?.('#tb-sb-mount, #tb-vs-mount') && ['INPUT', 'SELECT', 'TEXTAREA'].includes(activeEl.tagName));
      if (!inTbInput) renderAllMounts();
    },
    setScorebarPreviewMode: (isTb) => {
      sbInitHydrated = true;
      setScorebarPreviewMode(isTb);
    },
    isScorebarPreviewMode: () => sbPreviewTb,
    setVsPreviewMode,
    isVsPreviewMode: () => vsPreviewTb,
    openSubTab,
    openStyleSub,
    openScoreboardStudio,
    selectElement,
    applyVsDesignToTeamBattle,
    handleVsDragPatch,
    handleAmArtPatch,
    handleSbDragPatch,
    renderVs1v1BridgeBar,
    advanceToNextMatch,
    checkSystemFontAvailable,
    transformScorebarPreviewState,
    transformVsPreviewState,
    buildStylePresetSnapshot,
    applyStylePresetSnapshot,
    refreshMounts: renderAllMounts
  };

  init();
})();
