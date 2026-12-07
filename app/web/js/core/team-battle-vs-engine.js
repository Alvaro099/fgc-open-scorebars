/**
 * FGC Open Scorebars — VS Splash TEAM BATTLE Renderer & 1080p PNG Exporter
 * Renders both sub-modes inside #vs-tb-view (1920x1080):
 *   1. 'overview'     — Full Team A vs Team B competitive roster board & collective score
 *   2. 'active-match' — Team Battle collective header + active 1v1 FT matchup showcase
 * Zero external dependencies, 100% offline.
 */
(function (global) {
  'use strict';

  const TEAM_TYPE_LABELS = {
    national: 'NATIONAL TEAM',
    regional: 'REGIONAL TEAM',
    community: 'COMMUNITY',
    club: 'CLUB',
    crew: 'CREW',
    custom: 'TEAM'
  };

  const STATUS_LABELS = {
    not_started: 'UPCOMING',
    in_progress: 'LIVE BATTLE',
    match_completed: 'MATCH COMPLETE',
    completed: 'FINAL RESULT'
  };

  const PLAYER_STATUS_LABELS = {
    active: 'LIVE NOW',
    won: 'WON',
    eliminated: 'OUT',
    ready: 'READY',
    subbed: 'SUBBED'
  };

  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function hexToRgba(hex, alpha01) {
    const m = String(hex || '').trim().match(/^#?([0-9a-fA-F]{6})$/);
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha01)).toFixed(2)})`;
  }

  function applySurfaceOpacity(cssColor, opPct) {
    const alpha = Math.max(0.25, Math.min(1, Number(opPct ?? 92) / 100));
    const s = String(cssColor || '').trim();
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return hexToRgba(s, alpha);
    const rgba = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (rgba) return `rgba(${rgba[1]}, ${rgba[2]}, ${rgba[3]}, ${alpha.toFixed(2)})`;
    return s;
  }

  function buildFlagHtml(code, flagsMap, cls) {
    const c = String(code || '').toUpperCase().trim();
    const entry = c && flagsMap ? flagsMap[c] : null;
    if (!entry || !entry.svg) return '';
    return `<span class="${cls}" title="${esc(entry.name || c)}">${entry.svg}</span>`;
  }

  function buildTeamEmblemsHtml(team, flagsMap, resolveMediaSrc) {
    if (!team) return '';
    const mode = team.emblemMode || 'auto';
    if (mode === 'none') return '';
    const fHtml = buildFlagHtml(team.flag, flagsMap, 'tbvs-flag-lg');
    const rHtml = buildFlagHtml(team.region, flagsMap, 'tbvs-flag-lg');
    const logoSrc = team.logoUrl ? resolveMediaSrc(team.logoUrl) : '';
    const lHtml = logoSrc ? `<img class="tbvs-logo-lg" src="${esc(logoSrc)}" alt="" crossorigin="anonymous" />` : '';

    if (mode === 'logo') return lHtml;
    if (mode === 'region') return rHtml || fHtml;
    if (mode === 'flag') return fHtml || rHtml;
    if (mode === 'both') {
      const flagPick = (team.type === 'regional' && rHtml) ? rHtml : (fHtml || rHtml);
      return `${lHtml}${flagPick}`;
    }
    // auto
    if (lHtml) return lHtml;
    if (team.type === 'regional' && rHtml) return rHtml;
    return fHtml || rHtml;
  }

  function resolvePlayerPortraitSrc(player, st, tbStyle, deps) {
    const showChars = tbStyle.vsShowChars !== false;
    const showAvatars = tbStyle.vsShowAvatars !== false;
    const game = st?.vs?.game || 'tekken8';
    const pack = st?.vs?.pack || 'full';
    if (showChars && player.character && deps.buildCharRenderUrl) {
      return deps.buildCharRenderUrl(game, pack, player.character);
    }
    if (showAvatars && player.avatar && deps.resolveMediaSrc) {
      return deps.resolveMediaSrc(player.avatar);
    }
    return '';
  }

  function resolveActiveMatchArtSrc(player, side, st, tbStyle, deps) {
    const customUrl = side === 'A' ? tbStyle.amP1CustomArt : tbStyle.amP2CustomArt;
    if (customUrl && String(customUrl).trim()) {
      return deps.resolveMediaSrc ? deps.resolveMediaSrc(customUrl) : String(customUrl).trim();
    }
    const mode = tbStyle.amPortraitMode || 'char';
    const game = st?.vs?.game || 'tekken8';
    const pack = st?.vs?.pack || 'full';
    const charUrl = (player?.character && deps.buildCharRenderUrl)
      ? deps.buildCharRenderUrl(game, pack, player.character)
      : '';
    const avUrl = (player?.avatar && deps.resolveMediaSrc)
      ? deps.resolveMediaSrc(player.avatar)
      : '';
    if (mode === 'avatar') return avUrl || charUrl;
    if (mode === 'avatar-fallback') return charUrl || avUrl;
    if (mode === 'custom') return charUrl || avUrl;
    return charUrl || avUrl;
  }

  function buildPlayerCardHtml(player, idx, team, st, tbStyle, deps) {
    const flagsMap = deps.FLAGS_MAP || {};
    const status = player.status || 'ready';
    const artSrc = resolvePlayerPortraitSrc(player, st, tbStyle, deps);
    const initials = (player.name || '?').trim().slice(0, 2).toUpperCase();
    const showArt = (tbStyle.vsShowChars !== false) || (tbStyle.vsShowAvatars !== false);

    let flagHtml = '';
    if (tbStyle.vsShowFlags !== false) {
      const fCode = (team.type === 'regional' && (player.region || team.region))
        ? (player.region || team.region)
        : (player.flag || team.flag);
      flagHtml = buildFlagHtml(fCode, flagsMap, 'tbvs-p-flag');
    }

    const wlText = (Number(player.wins || 0) > 0 || Number(player.losses || 0) > 0)
      ? `${player.wins || 0}W - ${player.losses || 0}L`
      : (player.role === 'sub' ? 'RESERVE' : '');

    return `
      <div class="tbvs-player-card st-${esc(status)}" data-player-id="${esc(player.id)}">
        <div class="tbvs-p-order">#${idx + 1}</div>
        ${showArt ? `
          <div class="tbvs-p-art">
            ${artSrc
              ? `<img src="${esc(artSrc)}" alt="" crossorigin="anonymous" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" /><span class="tbvs-p-initials" style="display:none">${esc(initials)}</span>`
              : `<span class="tbvs-p-initials">${esc(initials)}</span>`}
          </div>
        ` : ''}
        <div class="tbvs-p-info">
          <div class="tbvs-p-name-row">
            ${player.sponsor ? `<span class="tbvs-p-sponsor">${esc(player.sponsor)}</span>` : ''}
            <span class="tbvs-p-name">${esc(player.name || 'PLAYER')}</span>
          </div>
          <div class="tbvs-p-sub-row">
            ${flagHtml}
            ${tbStyle.vsShowChars !== false && player.character ? `<span>${esc(player.character)}</span>` : ''}
            ${player.role === 'sub' ? `<span>· SUB</span>` : ''}
          </div>
        </div>
        ${tbStyle.vsShowPlayerStatus !== false ? `
          <div class="tbvs-p-badges">
            <span class="tbvs-p-status st-${esc(status)}">${esc(PLAYER_STATUS_LABELS[status] || status.toUpperCase())}</span>
            ${wlText ? `<span class="tbvs-p-wl">${esc(wlText)}</span>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderHeroStripHtml(tb, tbStyle, deps, compact = false) {
    const flagsMap = deps.FLAGS_MAP || {};
    const tA = tb.teamA || {};
    const tB = tb.teamB || {};
    const embA = buildTeamEmblemsHtml(tA, flagsMap, deps.resolveMediaSrc);
    const embB = buildTeamEmblemsHtml(tB, flagsMap, deps.resolveMediaSrc);
    const showScore = tbStyle.vsShowTeamScore !== false;
    const showCount = tbStyle.vsShowRosterCount !== false && !compact;
    const scoreA = Number(tb.score?.teamA ?? 0);
    const scoreB = Number(tb.score?.teamB ?? 0);
    const vsTxt = tbStyle.vsEmblemText || 'VS';
    const countA = (tA.roster || []).filter(p => p.status !== 'subbed').length;
    const countB = (tB.roster || []).filter(p => p.status !== 'subbed').length;
    const targetTxt = tb.rules?.targetScore ? `FIRST TO ${tb.rules.targetScore}` : 'TEAM SCORE';

    const mpAllowed = tbStyle.mpVisible !== false && tbStyle.mpShowOnVs !== false;
    const mpLabel = (tbStyle.mpText && String(tbStyle.mpText).trim()) ? String(tbStyle.mpText).trim() : 'MATCH POINT';
    const mpA = mpAllowed && Boolean(tb.matchPoint?.activeA);
    const mpB = mpAllowed && Boolean(tb.matchPoint?.activeB);

    return `
      <div class="tbvs-hero-strip" style="${compact ? 'padding:12px 22px;' : ''}">
        <div class="tbvs-team-header team-a tb-hit" data-tb-el="tb-team-a" data-tb-drag="tb-team-a" data-tb-label="🛡️ Equipo A (Nombre, Bandera, Logo y Colores)">
          ${embA ? `<div class="tbvs-emblem-stack">${embA}</div>` : ''}
          <div class="tbvs-team-meta">
            <div class="tbvs-team-type">${esc(TEAM_TYPE_LABELS[tA.type] || 'TEAM')}</div>
            <div class="tbvs-team-name" style="${compact ? 'font-size:34px;' : ''}">${esc(tA.name || 'TEAM A')}</div>
            <div class="tbvs-team-sub">
              ${tA.abbr ? `<span class="tbvs-abbr-badge" style="background:var(--tb-a1)">${esc(tA.abbr)}</span>` : ''}
              ${showCount ? `<span>${countA} PLAYERS</span>` : ''}
            </div>
            ${mpA ? `<span class="tb-mp-pill tbvs-mp-pill team-a is-active">${esc(mpLabel)}</span>` : ''}
          </div>
        </div>

        <div class="tbvs-score-core tb-hit" data-tb-el="tb-score" data-tb-drag="tb-score" data-tb-label="📊 Marcador Colectivo (Forma, Colores y Emblema VS)">
          ${showScore ? `<div class="tbvs-big-score team-a" style="${compact ? 'min-width:68px;height:68px;font-size:48px;' : ''}">${scoreA}</div>` : ''}
          <div class="tbvs-vs-emblem">
            <div class="tbvs-vs-text" style="${compact ? 'font-size:28px;' : ''}">${esc(vsTxt)}</div>
            <div class="tbvs-vs-label">${esc(targetTxt)}</div>
          </div>
          ${showScore ? `<div class="tbvs-big-score team-b" style="${compact ? 'min-width:68px;height:68px;font-size:48px;' : ''}">${scoreB}</div>` : ''}
        </div>

        <div class="tbvs-team-header team-b tb-hit" data-tb-el="tb-team-b" data-tb-drag="tb-team-b" data-tb-label="🛡️ Equipo B (Nombre, Bandera, Logo y Colores)">
          ${embB ? `<div class="tbvs-emblem-stack">${embB}</div>` : ''}
          <div class="tbvs-team-meta">
            <div class="tbvs-team-type">${esc(TEAM_TYPE_LABELS[tB.type] || 'TEAM')}</div>
            <div class="tbvs-team-name" style="${compact ? 'font-size:34px;' : ''}">${esc(tB.name || 'TEAM B')}</div>
            <div class="tbvs-team-sub">
              ${showCount ? `<span>${countB} PLAYERS</span>` : ''}
              ${tB.abbr ? `<span class="tbvs-abbr-badge" style="background:var(--tb-b1)">${esc(tB.abbr)}</span>` : ''}
            </div>
            ${mpB ? `<span class="tb-mp-pill tbvs-mp-pill team-b is-active">${esc(mpLabel)}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function resolveFlagBackdropMedia(team, sourceMode, customUrl, flagsMap, resolveMediaSrc) {
    const mode = String(sourceMode || 'auto').toLowerCase();
    if (mode === 'none') return { sig: 'none', html: '', isLogo: false };
    const flagCode = String(team?.flag || '').toUpperCase().trim();
    const regCode = String(team?.region || '').toUpperCase().trim();
    const fEntry = flagCode && flagsMap ? flagsMap[flagCode] : null;
    const rEntry = regCode && flagsMap ? flagsMap[regCode] : null;
    const logoSrc = team?.logoUrl && resolveMediaSrc ? resolveMediaSrc(team.logoUrl) : '';
    const customSrc = customUrl && resolveMediaSrc ? resolveMediaSrc(customUrl) : String(customUrl || '').trim();

    const makeFlag = (entry, tag) => {
      const cleanSvg = String(entry.svg || '')
        .replace(/\spreserveAspectRatio="[^"]*"/gi, '')
        .replace('<svg ', '<svg preserveAspectRatio="none" ');
      return { sig: `flag:${tag}`, html: cleanSvg, isLogo: false };
    };
    const makeImg = (src, isLogo) => ({
      sig: `img:${isLogo ? 'L' : 'C'}:${src}`,
      html: `<img src="${esc(src)}" alt="" crossorigin="anonymous" />`,
      isLogo
    });

    if (mode === 'custom' && customSrc) return makeImg(customSrc, false);
    if (mode === 'logo' && logoSrc) return makeImg(logoSrc, true);
    if (mode === 'region') {
      if (rEntry?.svg) return makeFlag(rEntry, regCode);
      if (fEntry?.svg) return makeFlag(fEntry, flagCode);
    }
    if (mode === 'flag') {
      if (fEntry?.svg) return makeFlag(fEntry, flagCode);
      if (rEntry?.svg) return makeFlag(rEntry, regCode);
    }
    // auto: prefer regional flag for regional teams, country flag for national teams, logo fallback for clubs/crews
    if (team?.type === 'regional' && rEntry?.svg) return makeFlag(rEntry, regCode);
    if (fEntry?.svg) return makeFlag(fEntry, flagCode);
    if (rEntry?.svg) return makeFlag(rEntry, regCode);
    if (logoSrc) return makeImg(logoSrc, true);
    if (customSrc) return makeImg(customSrc, false);
    return { sig: 'empty', html: '', isLogo: false };
  }

  function applyTextCfgVars(hostEl, tbStyle, deps) {
    const tc = tbStyle.textCfg || {};
    const keys = [
      ['teamA', 'teama'],
      ['teamB', 'teamb'],
      ['players', 'players'],
      ['scores', 'scores'],
      ['header', 'header'],
      ['vs', 'vs']
    ];
    for (const [k, cssKey] of keys) {
      const cfg = tc[k] || {};
      const fChoice = cfg.font && cfg.font !== 'inherit' && cfg.font !== 'theme' ? cfg.font : '';
      if (fChoice) {
        const fStack = global.FGC_CUSTOM_FONTS?.resolveFontStack(fChoice, deps.FONT_STACKS)
          || deps.FONT_STACKS?.[fChoice]
          || `'${fChoice}', sans-serif`;
        hostEl.style.setProperty(`--tb-txt-${cssKey}-font`, fStack);
      } else {
        hostEl.style.removeProperty(`--tb-txt-${cssKey}-font`);
      }
      const sz = Math.max(50, Math.min(200, Number(cfg.size ?? 100)));
      hostEl.style.setProperty(`--tb-txt-${cssKey}-scale`, (sz / 100).toFixed(3));
      const wt = Number(cfg.weight || 0);
      if (wt >= 300) hostEl.style.setProperty(`--tb-txt-${cssKey}-weight`, String(wt));
      else hostEl.style.removeProperty(`--tb-txt-${cssKey}-weight`);
      if (cfg.color && String(cfg.color).trim()) hostEl.style.setProperty(`--tb-txt-${cssKey}-color`, String(cfg.color).trim());
      else hostEl.style.removeProperty(`--tb-txt-${cssKey}-color`);
      if (cfg.align && cfg.align !== 'inherit') hostEl.style.setProperty(`--tb-txt-${cssKey}-align`, cfg.align);
      else hostEl.style.removeProperty(`--tb-txt-${cssKey}-align`);
      const ls = Number(cfg.letterSpacing ?? 0);
      if (Number.isFinite(ls) && ls !== 0) hostEl.style.setProperty(`--tb-txt-${cssKey}-ls`, `${(ls / 100).toFixed(2)}em`);
      else hostEl.style.removeProperty(`--tb-txt-${cssKey}-ls`);
      hostEl.style.setProperty(`--tb-txt-${cssKey}-x`, `${Math.round(Number(cfg.offsetX || 0))}px`);
      hostEl.style.setProperty(`--tb-txt-${cssKey}-y`, `${Math.round(Number(cfg.offsetY || 0))}px`);
    }
  }

  function applyElemPosVars(hostEl, tbStyle) {
    const ep = tbStyle.vsElemPos || {};
    const pairs = [
      ['header', 'header'],
      ['teamA', 'teama'],
      ['teamB', 'teamb'],
      ['score', 'score'],
      ['cardsA', 'cardsa'],
      ['cardsB', 'cardsb'],
      ['footer', 'footer'],
      ['amPlateA', 'amplatea'],
      ['amPlateB', 'amplateb'],
      ['amVs', 'amvs']
    ];
    for (const [k, cssKey] of pairs) {
      const p = ep[k] || {};
      hostEl.style.setProperty(`--tb-pos-${cssKey}-x`, `${Math.round(Number(p.x || 0))}px`);
      hostEl.style.setProperty(`--tb-pos-${cssKey}-y`, `${Math.round(Number(p.y || 0))}px`);
      const sc = Math.max(50, Math.min(180, Number(p.scale ?? 100)));
      hostEl.style.setProperty(`--tb-pos-${cssKey}-s`, (sc / 100).toFixed(3));
    }
  }

  function syncPersistentBackdrop(hostEl, tb, tbStyle, deps) {
    let backdrop = hostEl.querySelector(':scope > .tbvs-backdrop[data-tb-persistent="1"]');
    let inner = hostEl.querySelector(':scope > .tbvs-inner[data-tb-persistent="1"]');
    if (!backdrop || !inner) {
      hostEl.innerHTML = `
        <div class="tbvs-backdrop tb-hit" data-tb-persistent="1" data-tb-el="tb-backdrop" data-tb-label="🖼️ Fondo, Banderas Animadas y Patrón">
          <div class="tbvs-wash-a"></div>
          <div class="tbvs-wash-b"></div>
          <div class="tbvs-flag-backdrop" id="tbvs-flag-backdrop">
            <div class="tbvs-flag-bg-side side-a" id="tbvs-flag-bg-a" data-anim="fade-both"><div class="tbvs-flag-bg-media" id="tbvs-flag-bg-media-a"></div></div>
            <div class="tbvs-flag-bg-side side-b" id="tbvs-flag-bg-b" data-anim="fade-both"><div class="tbvs-flag-bg-media" id="tbvs-flag-bg-media-b"></div></div>
          </div>
          <div class="tbvs-grid-pat"></div>
        </div>
        <div class="tbvs-inner" data-tb-persistent="1"></div>
      `;
      backdrop = hostEl.querySelector(':scope > .tbvs-backdrop[data-tb-persistent="1"]');
      inner = hostEl.querySelector(':scope > .tbvs-inner[data-tb-persistent="1"]');
    }

    const enabled = Boolean(tbStyle.flagBgEnabled);
    hostEl.dataset.flagBg = enabled ? 'on' : 'off';
    hostEl.dataset.flagLayout = tbStyle.flagBgLayout || 'split-fade';

    if (enabled) {
      const globalAnim = tbStyle.flagBgAnim || 'fade-both';
      const rawSpeed = Number(tbStyle.flagBgSpeed ?? 1);
      const speed = Math.max(0.25, Math.min(3.5, rawSpeed > 10 ? rawSpeed / 100 : rawSpeed));
      const fadeInSec = Math.max(0.4, Number(tbStyle.flagBgFadeInSec ?? 2.5)) / speed;
      const fadeOutSec = Math.max(0.4, Number(tbStyle.flagBgFadeOutSec ?? 2.5)) / speed;
      const holdSec = Math.max(0, Number(tbStyle.flagBgHoldSec ?? 2.0)) / speed;
      const totalCycleSec = Math.max(1.2, fadeInSec + holdSec + fadeOutSec);
      const minOpGlobal = Math.max(0, Math.min(1, Number(tbStyle.flagBgMinOpacity ?? 16) / 100));
      const maxOpGlobal = Math.max(0, Math.min(1, Number(tbStyle.flagBgMaxOpacity ?? 52) / 100));

      const applySide = (sideKey, prefix, team) => {
        const sideEl = hostEl.querySelector(`#tbvs-flag-bg-${sideKey}`);
        const mediaEl = hostEl.querySelector(`#tbvs-flag-bg-media-${sideKey}`);
        if (!sideEl || !mediaEl) return;

        const srcMode = tbStyle[`flagBg${prefix}Source`] || 'auto';
        const customUrl = tbStyle[`flagBg${prefix}CustomUrl`] || '';
        const sideAnimRaw = tbStyle[`flagBg${prefix}Anim`] || 'inherit';
        const effAnim = sideAnimRaw === 'inherit' ? globalAnim : sideAnimRaw;
        const sideMult = Math.max(0, Math.min(1, Number(tbStyle[`flagBg${prefix}Opacity`] ?? 100) / 100));
        const effMin = Math.min(minOpGlobal * sideMult, maxOpGlobal * sideMult);
        const effMax = Math.max(effMin, maxOpGlobal * sideMult);

        // Guard against legacy 50/50 saved values so flags ALWAYS stay centered in their 50% half!
        let posX = Number(tbStyle[`flagBg${prefix}PosX`] ?? 0);
        let posY = Number(tbStyle[`flagBg${prefix}PosY`] ?? 0);
        if (posX === 50 && posY === 50) { posX = 0; posY = 0; }
        const scPct = Math.max(40, Math.min(250, Number(tbStyle[`flagBg${prefix}Scale`] ?? 100)));

        if (sideEl.dataset.anim !== effAnim) sideEl.dataset.anim = effAnim;
        hostEl.style.setProperty(`--fbg-${sideKey}-x`, `${Math.round(posX)}%`);
        hostEl.style.setProperty(`--fbg-${sideKey}-y`, `${Math.round(posY)}%`);
        hostEl.style.setProperty(`--fbg-${sideKey}-scale`, (scPct / 100).toFixed(2));
        hostEl.style.setProperty(`--fbg-${sideKey}-blur`, `${Math.max(0, Math.min(24, Number(tbStyle[`flagBg${prefix}Blur`] ?? 2)))}px`);
        hostEl.style.setProperty(`--fbg-${sideKey}-min`, effMin.toFixed(3));
        hostEl.style.setProperty(`--fbg-${sideKey}-max`, effMax.toFixed(3));
        hostEl.style.setProperty(`--fbg-${sideKey}-dur`, `${totalCycleSec.toFixed(2)}s`);
        hostEl.style.setProperty(`--fbg-${sideKey}-in`, `${fadeInSec.toFixed(2)}s`);
        hostEl.style.setProperty(`--fbg-${sideKey}-out`, `${fadeOutSec.toFixed(2)}s`);

        const media = resolveFlagBackdropMedia(team, srcMode, customUrl, deps.FLAGS_MAP || {}, deps.resolveMediaSrc);
        if (mediaEl.dataset.sig !== media.sig) {
          mediaEl.dataset.sig = media.sig;
          mediaEl.classList.toggle('is-logo', Boolean(media.isLogo));
          mediaEl.innerHTML = media.html;
        }
        sideEl.style.display = media.html ? '' : 'none';
      };

      applySide('a', 'A', tb.teamA);
      applySide('b', 'B', tb.teamB);
    }

    return inner;
  }

  function render(hostEl, st, tbSnapOverride, deps = {}) {
    if (!hostEl) return;
    const tb = tbSnapOverride || st?.teamBattleLive?.vs || st?.teamBattleLive?.scorebar;
    if (!tb || !tb.teamA || !tb.teamB) {
      hostEl.innerHTML = `
        <div class="tbvs-inner" style="justify-content:center;align-items:center;text-align:center;">
          <div style="padding:36px 48px;border-radius:18px;background:rgba(10,16,32,0.92);border:2px solid rgba(250,204,21,0.5);">
            <div style="font-size:38px;font-weight:900;letter-spacing:0.08em;color:#facc15;">TEAM BATTLE MODE</div>
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:22px;color:#cbd5e1;margin-top:10px;">
              Configure teams in the Control Panel and click <b>Apply to VS Splash</b> to display live.
            </div>
          </div>
        </div>`;
      return;
    }

    const tbStyle = { ...(global.FGC_TB_DEFAULT_STYLE || {}), ...(tb.style || {}) };
    const design = global.FGC_TB_RESOLVE_THEME
      ? global.FGC_TB_RESOLVE_THEME(tbStyle, st?.vs?.design)
      : ((global.FGC_TB_DESIGN_MAP || {})[tbStyle.design] || (global.FGC_TB_DESIGNS && global.FGC_TB_DESIGNS[0]) || {});
    const subMode = tbStyle.vsSubMode === 'active-match' ? 'active-match' : 'overview';
    const useTeamCols = tbStyle.vsUseTeamColors !== false;
    const effTeamA1 = useTeamCols ? (tb.teamA.color1 || design.p1 || '#dc2626') : (design.p1 || tb.teamA.color1 || '#dc2626');
    const effTeamB1 = useTeamCols ? (tb.teamB.color1 || design.p2 || '#2563eb') : (design.p2 || tb.teamB.color1 || '#2563eb');
    const effAccent = (tbStyle.vsAccent && String(tbStyle.vsAccent).trim()) ? tbStyle.vsAccent : (design.accent || '#facc15');
    const effSurfaceBase = (tbStyle.vsSurfaceBg && String(tbStyle.vsSurfaceBg).trim()) ? tbStyle.vsSurfaceBg : (design.surface || 'rgba(11, 17, 34, 0.92)');
    const effSurface = applySurfaceOpacity(effSurfaceBase, tbStyle.vsSurfaceOpacity ?? 92);
    const effBorder = (tbStyle.vsBorderColor && String(tbStyle.vsBorderColor).trim()) ? tbStyle.vsBorderColor : (design.border || effAccent);
    const effText = (tbStyle.vsTextColor && String(tbStyle.vsTextColor).trim()) ? tbStyle.vsTextColor : (design.text || '#ffffff');
    const effMuted = (tbStyle.vsMutedColor && String(tbStyle.vsMutedColor).trim()) ? tbStyle.vsMutedColor : (design.muted || '#94a3b8');

    // Apply theme + granular override CSS variables & shapes
    hostEl.dataset.tbArch = design.arch || 'national-showdown';
    hostEl.dataset.tbSubMode = subMode;
    if (tbStyle.vsCardShape && tbStyle.vsCardShape !== 'theme') hostEl.dataset.cardShape = tbStyle.vsCardShape;
    else delete hostEl.dataset.cardShape;
    if (tbStyle.vsHeaderShape && tbStyle.vsHeaderShape !== 'theme') hostEl.dataset.headerShape = tbStyle.vsHeaderShape;
    else delete hostEl.dataset.headerShape;
    if (tbStyle.vsScoreShape && tbStyle.vsScoreShape !== 'theme') hostEl.dataset.scoreShape = tbStyle.vsScoreShape;
    else delete hostEl.dataset.scoreShape;
    if (tbStyle.vsPattern && tbStyle.vsPattern !== 'theme') hostEl.dataset.tbPat = tbStyle.vsPattern;
    else delete hostEl.dataset.tbPat;

    hostEl.classList.toggle('is-light', Boolean(design.lightBg && tbStyle.vsBgMode === 'theme' && !tbStyle.vsSurfaceBg));
    hostEl.classList.toggle('bg-transparent', tbStyle.vsBgMode === 'transparent');

    hostEl.style.setProperty('--tb-a1', effTeamA1);
    hostEl.style.setProperty('--tb-a2', tb.teamA.color2 || '#facc15');
    hostEl.style.setProperty('--tb-b1', effTeamB1);
    hostEl.style.setProperty('--tb-b2', tb.teamB.color2 || '#ffffff');
    hostEl.style.setProperty('--tb-accent', effAccent);
    hostEl.style.setProperty('--tb-surface', effSurface);
    hostEl.style.setProperty('--tb-border', effBorder);
    hostEl.style.setProperty('--tb-text', effText);
    hostEl.style.setProperty('--tb-muted', effMuted);
    hostEl.style.setProperty('--tb-bw', `${Math.max(0, Math.min(6, Number(tbStyle.vsBorderWidth ?? 2)))}px`);
    const radVal = Number(tbStyle.vsBorderRadius ?? -1);
    hostEl.style.setProperty('--tb-rad', radVal >= 0 ? `${radVal}px` : '14px');
    hostEl.style.setProperty('--tb-pat-op', (Math.max(0, Math.min(100, Number(tbStyle.vsPatternOpacity ?? 100))) / 100).toFixed(2));
    if (tbStyle.vsHeaderBg && String(tbStyle.vsHeaderBg).trim()) {
      hostEl.style.setProperty('--tb-hdr-bg', applySurfaceOpacity(tbStyle.vsHeaderBg, tbStyle.vsSurfaceOpacity ?? 95));
    } else if (design.headerBg && tbStyle.design === 'sync-vs') {
      hostEl.style.setProperty('--tb-hdr-bg', applySurfaceOpacity(design.headerBg, tbStyle.vsSurfaceOpacity ?? 94));
    } else {
      hostEl.style.removeProperty('--tb-hdr-bg');
    }
    if (tbStyle.vsScoreBoxBg && String(tbStyle.vsScoreBoxBg).trim()) {
      hostEl.style.setProperty('--tb-score-bg', applySurfaceOpacity(tbStyle.vsScoreBoxBg, 92));
    } else {
      hostEl.style.removeProperty('--tb-score-bg');
    }

    if (tbStyle.vsBgMode === 'custom') {
      hostEl.style.setProperty('--tb-bg', `linear-gradient(155deg, ${tbStyle.vsBg1 || '#0b1224'} 0%, ${tbStyle.vsBg2 || '#05070e'} 100%)`);
    } else if (tbStyle.vsBgMode === 'team-gradient') {
      hostEl.style.setProperty('--tb-bg', `linear-gradient(115deg, ${effTeamA1} 0%, #090d1a 48%, #090d1a 52%, ${effTeamB1} 100%)`);
    } else if (tbStyle.vsBgMode !== 'transparent') {
      hostEl.style.setProperty('--tb-bg', design.bg || 'radial-gradient(circle at 50% 18%, #162447 0%, #090e1d 60%, #04060d 100%)');
    }

    const fontName = (tbStyle.vsFont && tbStyle.vsFont !== 'theme') ? tbStyle.vsFont : (design.font || 'Russo One');
    const fontStack = global.FGC_CUSTOM_FONTS?.resolveFontStack(fontName, deps.FONT_STACKS) || deps.FONT_STACKS?.[fontName] || `'${fontName}', 'Barlow Condensed', sans-serif`;
    hostEl.style.setProperty('--tb-font', fontStack);

    // Real Card Scale & Individual Card Geometry (Width, Height, Padding, Alignment, Rotation)
    const cardScale = Math.max(65, Math.min(150, Number(tbStyle.vsCardSize ?? 100))) / 100;
    hostEl.style.setProperty('--tb-card-scale', cardScale.toFixed(2));
    hostEl.style.setProperty('--tb-card-gap', `${Math.max(2, Math.min(32, Number(tbStyle.vsCardGap ?? 10)))}px`);
    const cardW = Math.max(55, Math.min(100, Number(tbStyle.vsCardWidth ?? 100)));
    hostEl.style.setProperty('--tb-card-w', `${cardW}%`);
    const cardH = Number(tbStyle.vsCardHeight ?? 0);
    if (cardH >= 48) hostEl.style.setProperty('--tb-card-h', `${Math.round(cardH)}px`);
    else hostEl.style.removeProperty('--tb-card-h');
    const cardPad = Number(tbStyle.vsCardPad ?? 10);
    hostEl.style.setProperty('--tb-card-pad', `${Math.max(2, Math.min(32, cardPad))}px`);
    const cardRot = Math.max(-10, Math.min(10, Number(tbStyle.vsCardRotate ?? 0)));
    hostEl.style.setProperty('--tb-card-rot', `${cardRot}deg`);
    const alignMap = { left: 'start', center: 'center', right: 'end' };
    hostEl.style.setProperty('--tb-card-justify', cardW < 99 ? (alignMap[tbStyle.vsCardAlign] || 'center') : 'stretch');

    // Match Point visual variables on VS Splash
    hostEl.dataset.mpAnim = tbStyle.mpAnim || 'pulse';
    hostEl.style.setProperty('--tb-mp-bg', tbStyle.mpColor || '#ef4444');
    hostEl.style.setProperty('--tb-mp-ink', tbStyle.mpTextColor || '#ffffff');
    hostEl.style.setProperty('--tb-mp-scale', (Math.max(70, Math.min(160, Number(tbStyle.mpSize ?? 100))) / 100).toFixed(2));
    if (tbStyle.mpFont && tbStyle.mpFont !== 'theme') {
      const mpF = global.FGC_CUSTOM_FONTS?.resolveFontStack(tbStyle.mpFont, deps.FONT_STACKS) || deps.FONT_STACKS?.[tbStyle.mpFont] || `'${tbStyle.mpFont}', sans-serif`;
      hostEl.style.setProperty('--tb-mp-font', mpF);
    } else {
      hostEl.style.removeProperty('--tb-mp-font');
    }

    // Per-Element Free Drag Positions & Independent Typography Overrides
    applyElemPosVars(hostEl, tbStyle);
    applyTextCfgVars(hostEl, tbStyle, deps);

    // Active Match Studio CSS Variables & Architecture Data Attributes
    hostEl.dataset.amLayout = tbStyle.amStageLayout || 'arena-card';
    hostEl.dataset.amPlateStyle = tbStyle.amPlateStyle || 'broadcast';
    hostEl.dataset.amPlateFlagBg = tbStyle.amPlateFlagBg || 'off';
    hostEl.dataset.amVsStyle = tbStyle.amVsStyle || 'column';
    hostEl.dataset.amCharIdle = tbStyle.amCharIdle || 'none';
    const p1Zoom = Math.max(40, Math.min(260, Number(tbStyle.amP1Zoom ?? 100)));
    const p2Zoom = Math.max(40, Math.min(260, Number(tbStyle.amP2Zoom ?? 100)));
    hostEl.style.setProperty('--am-p1-zoom', (p1Zoom / 100).toFixed(3));
    hostEl.style.setProperty('--am-p2-zoom', (p2Zoom / 100).toFixed(3));
    hostEl.style.setProperty('--am-p1-x', `${Math.round(Number(tbStyle.amP1X || 0))}px`);
    hostEl.style.setProperty('--am-p1-y', `${Math.round(Number(tbStyle.amP1Y || 0))}px`);
    hostEl.style.setProperty('--am-p2-x', `${Math.round(Number(tbStyle.amP2X || 0))}px`);
    hostEl.style.setProperty('--am-p2-y', `${Math.round(Number(tbStyle.amP2Y || 0))}px`);
    hostEl.style.setProperty('--am-p1-flip', tbStyle.amP1Flip ? '-1' : '1');
    hostEl.style.setProperty('--am-p2-flip', tbStyle.amP2Flip === false ? '1' : '-1');
    hostEl.style.setProperty('--am-char-shadow-a', ((Math.max(0, Math.min(100, Number(tbStyle.amCharShadow ?? 70))) / 100) * 0.92).toFixed(2));
    hostEl.style.setProperty('--am-center-w', `${Math.max(140, Math.min(380, Number(tbStyle.amCenterWidth ?? 250)))}px`);
    hostEl.style.setProperty('--am-wm-op', (Math.max(0, Math.min(40, Number(tbStyle.amWatermarkOpacity ?? 8))) / 100).toFixed(2));
    hostEl.style.setProperty('--am-plate-w', `${Math.max(360, Math.min(820, Number(tbStyle.amPlateWidth ?? 660)))}px`);
    hostEl.style.setProperty('--am-plate-scale', (Math.max(65, Math.min(145, Number(tbStyle.amPlateScale ?? 100))) / 100).toFixed(3));
    hostEl.style.setProperty('--am-plate-op', (Math.max(20, Math.min(100, Number(tbStyle.amPlateOpacity ?? 92))) / 100).toFixed(2));
    hostEl.style.setProperty('--am-plate-rad', `${Math.max(0, Math.min(32, Number(tbStyle.amPlateRadius ?? 16)))}px`);
    hostEl.style.setProperty('--am-plate-bottom', `${Math.max(0, Math.min(340, Number(tbStyle.amPlateBottom ?? 28)))}px`);
    hostEl.style.setProperty('--am-vs-scale', (Math.max(60, Math.min(165, Number(tbStyle.amVsScale ?? 100))) / 100).toFixed(3));
    if (tbStyle.amPlateBg && String(tbStyle.amPlateBg).trim()) {
      hostEl.style.setProperty('--am-plate-bg', applySurfaceOpacity(tbStyle.amPlateBg, tbStyle.amPlateOpacity ?? 92));
      hostEl.dataset.amCustomPlateBg = '1';
    } else {
      hostEl.style.removeProperty('--am-plate-bg');
      delete hostEl.dataset.amCustomPlateBg;
    }
    if (tbStyle.amPlateText && String(tbStyle.amPlateText).trim()) {
      hostEl.style.setProperty('--am-plate-text', String(tbStyle.amPlateText).trim());
    } else {
      hostEl.style.removeProperty('--am-plate-text');
    }
    if (tbStyle.amPlateBorder && String(tbStyle.amPlateBorder).trim()) {
      hostEl.style.setProperty('--am-plate-border', String(tbStyle.amPlateBorder).trim());
    } else {
      hostEl.style.removeProperty('--am-plate-border');
    }
    if (tbStyle.amPlateAccent && String(tbStyle.amPlateAccent).trim()) {
      hostEl.style.setProperty('--am-plate-accent', String(tbStyle.amPlateAccent).trim());
    } else {
      hostEl.style.removeProperty('--am-plate-accent');
    }
    if (tbStyle.amVsBg && String(tbStyle.amVsBg).trim()) {
      hostEl.style.setProperty('--am-vs-bg', String(tbStyle.amVsBg).trim());
    } else {
      hostEl.style.removeProperty('--am-vs-bg');
    }
    if (tbStyle.amVsColor && String(tbStyle.amVsColor).trim()) {
      hostEl.style.setProperty('--am-vs-color', String(tbStyle.amVsColor).trim());
    } else {
      hostEl.style.removeProperty('--am-vs-color');
    }

    const cm = tb.currentMatch || {};
    const pA = tb.activePlayerA || (tb.teamA.roster || []).find(p => p.id === cm.playerAId) || (tb.teamA.roster || [])[0] || { name: 'PLAYER A', sponsor: '', character: '', flag: tb.teamA.flag, region: tb.teamA.region };
    const pB = tb.activePlayerB || (tb.teamB.roster || []).find(p => p.id === cm.playerBId) || (tb.teamB.roster || [])[0] || { name: 'PLAYER B', sponsor: '', character: '', flag: tb.teamB.flag, region: tb.teamB.region };
    const statusKey = tb.status || 'not_started';
    const statusLabel = statusKey === 'completed' && tb.score?.winningTeam
      ? `🏆 WINNER: ${(tb.score.winningTeam === 'teamA' ? tb.teamA.name : tb.teamB.name)}`
      : (STATUS_LABELS[statusKey] || 'TEAM BATTLE');

    const topBarHtml = `
      <div class="tbvs-topbar tb-hit" data-tb-el="tb-header" data-tb-drag="tb-header" data-tb-label="🏆 Cabecera Competición (Título, Forma y Color)">
        <div class="tbvs-title-group">
          <div class="tbvs-pill-mode">TEAM BATTLE</div>
          <div>
            <div class="tbvs-title">${esc(tb.title || 'TEAM BATTLE')}</div>
            ${tb.subtitle ? `<div class="tbvs-subtitle">${esc(tb.subtitle)}</div>` : ''}
          </div>
        </div>
        <div class="tbvs-top-meta">
          ${tbStyle.vsScorePos === 'header' && tbStyle.vsShowTeamScore !== false ? `
            <div class="tbvs-status-chip" style="font-size:20px;color:var(--tb-accent);border-color:var(--tb-accent);">
              ${esc(tb.teamA.abbr || tb.teamA.name)} ${Number(tb.score?.teamA ?? 0)} — ${Number(tb.score?.teamB ?? 0)} ${esc(tb.teamB.abbr || tb.teamB.name)}
            </div>` : ''}
          <div class="tbvs-status-chip">${esc(cm.format || tb.rules?.matchFormat || 'FT3')} · +${Number(tb.rules?.pointsPerWin ?? 1)} PT</div>
          <div class="tbvs-status-chip st-${esc(statusKey)}">${esc(statusLabel)}</div>
        </div>
      </div>
    `;

    let bodyHtml = '';
    if (subMode === 'overview') {
      const rA = Array.isArray(tb.teamA.roster) ? tb.teamA.roster : [];
      const rB = Array.isArray(tb.teamB.roster) ? tb.teamB.roster : [];
      const maxLen = Math.max(rA.length, rB.length);
      const useTwoCols = Number(tbStyle.vsBoardCols) === 2 || tbStyle.vsBoardLayout === 'compact-grid' || maxLen > 7;
      const isDense = maxLen > 5 || useTwoCols;
      const gridCls = `tbvs-roster-grid${useTwoCols ? ' cols-2' : ''}${isDense ? ' is-dense' : ''}`;
      const layoutMode = tbStyle.vsBoardLayout || 'columns';

      const cardsA = rA.map((p, i) => buildPlayerCardHtml(p, i, tb.teamA, st, tbStyle, deps)).join('') || `<div style="opacity:.6;padding:20px;">No players added yet</div>`;
      const cardsB = rB.map((p, i) => buildPlayerCardHtml(p, i, tb.teamB, st, tbStyle, deps)).join('') || `<div style="opacity:.6;padding:20px;">No players added yet</div>`;

      const centerTowerHtml = layoutMode === 'split-tower' ? `
        <div class="tbvs-center-tower">
          <div class="tbvs-vs-text" style="font-size:52px;">${esc(tbStyle.vsEmblemText || 'VS')}</div>
          <div class="tbvs-big-score team-a" style="width:100%;height:74px;font-size:50px;">${Number(tb.score?.teamA ?? 0)}</div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:15px;font-weight:900;letter-spacing:0.14em;color:var(--tb-muted);">COLLECTIVE SCORE</div>
          <div class="tbvs-big-score team-b" style="width:100%;height:74px;font-size:50px;">${Number(tb.score?.teamB ?? 0)}</div>
          <div class="tbvs-status-chip">${esc(cm.roundLabel || `MATCH ${cm.matchNumber || 1}`)}</div>
        </div>` : '';

      bodyHtml = `
        ${renderHeroStripHtml(tb, tbStyle, deps, false)}
        <div class="tbvs-rosters-arena" data-layout="${esc(layoutMode)}">
          <div class="tbvs-team-panel team-a tb-hit" data-tb-el="tb-cards" data-tb-drag="tb-cards-a" data-tb-label="🃏 Tarjetas Equipo A (Card Scale, Geometría y Posición)">
            <div class="${gridCls}">${cardsA}</div>
          </div>
          ${centerTowerHtml}
          <div class="tbvs-team-panel team-b tb-hit" data-tb-el="tb-cards" data-tb-drag="tb-cards-b" data-tb-label="🃏 Tarjetas Equipo B (Card Scale, Geometría y Posición)">
            <div class="${gridCls}">${cardsB}</div>
          </div>
        </div>
        <div class="tbvs-footer tb-hit" data-tb-el="tb-footer" data-tb-drag="tb-footer" data-tb-label="📝 Barra Inferior de Combate Activo">
          <div>
            <span class="tbvs-footer-highlight">${esc(cm.roundLabel || `MATCH ${cm.matchNumber || 1}`)}:</span>
            ${esc(pA.sponsor ? `${pA.sponsor} ` : '')}${esc(pA.name || 'PLAYER A')}
            (${Number(cm.scoreA ?? 0)}) vs (${Number(cm.scoreB ?? 0)})
            ${esc(pB.sponsor ? `${pB.sponsor} ` : '')}${esc(pB.name || 'PLAYER B')}
          </div>
          <div>
            MATCHES PLAYED: <span class="tbvs-footer-highlight">${Number(tb.score?.matchesCompleted ?? 0)}</span>
            ${tb.rules?.targetScore ? ` · TARGET: <span class="tbvs-footer-highlight">FIRST TO ${tb.rules.targetScore}</span>` : ''}
          </div>
        </div>
      `;
    } else {
      // ACTIVE MATCH SUB-MODE: Full 1v1-VS-Grade Customizable Team Battle Match Showcase
      const artA = resolveActiveMatchArtSrc(pA, 'A', st, tbStyle, deps);
      const artB = resolveActiveMatchArtSrc(pB, 'B', st, tbStyle, deps);
      const flagsMap = deps.FLAGS_MAP || {};
      const fCodeA = (tb.teamA.type === 'regional' && (pA.region || tb.teamA.region)) ? (pA.region || tb.teamA.region) : (pA.flag || tb.teamA.flag);
      const fCodeB = (tb.teamB.type === 'regional' && (pB.region || tb.teamB.region)) ? (pB.region || tb.teamB.region) : (pB.flag || tb.teamB.flag);
      const flagA = tbStyle.vsShowFlags !== false ? buildFlagHtml(fCodeA, flagsMap, 'tbvs-p-flag') : '';
      const flagB = tbStyle.vsShowFlags !== false ? buildFlagHtml(fCodeB, flagsMap, 'tbvs-p-flag') : '';
      const plateBgFlagA = (tbStyle.amPlateFlagBg && tbStyle.amPlateFlagBg !== 'off') ? buildFlagHtml(fCodeA, flagsMap, 'tbvs-am-plate-fbg-svg') : '';
      const plateBgFlagB = (tbStyle.amPlateFlagBg && tbStyle.amPlateFlagBg !== 'off') ? buildFlagHtml(fCodeB, flagsMap, 'tbvs-am-plate-fbg-svg') : '';

      const buildFallbackCrest = (team, player) => {
        const logoSrc = team.logoUrl ? deps.resolveMediaSrc(team.logoUrl) : '';
        const fCode = (team.type === 'regional' && (team.region || player.region)) ? (team.region || player.region) : (team.flag || player.flag);
        const fHtml = buildFlagHtml(fCode, flagsMap, 'tbvs-am-fallback-flag');
        return `
          <div class="tbvs-am-fallback-crest">
            ${logoSrc ? `<img class="tbvs-am-fallback-logo" src="${esc(logoSrc)}" alt="" />` : (fHtml || `<span style="font-size:64px;font-weight:900;color:var(--tb-accent);">${esc((player.name || 'P').slice(0, 2).toUpperCase())}</span>`)}
            <div class="tbvs-am-fallback-char">${esc(player.character || team.abbr || team.name)}</div>
          </div>`;
      };

      const showTop = tbStyle.amShowTopBar !== false;
      const showHero = tbStyle.amShowHeroStrip !== false;
      const showWm = tbStyle.amShowWatermark !== false;
      const showPlates = tbStyle.amPlateStyle !== 'none';
      const showVs = tbStyle.amVsStyle !== 'none';
      const nm = tb.nextMatch || null;
      const showNextBar = tbStyle.amShowNextBar !== false && Boolean(nm && nm.playerA && nm.playerB);

      const nextBarHtml = showNextBar ? `
        <div class="tbvs-footer tbvs-am-next-bar tb-hit" data-tb-el="tb-footer" data-tb-drag="tb-footer" data-tb-label="⏭ Siguiente Combate (Arrastra X/Y · Clic para editar)">
          <div class="tbvs-am-next-left">
            <span class="tbvs-am-next-pill">⏭ NEXT MATCH · ${esc(nm.roundLabel || `MATCH ${nm.matchNumber}`)}</span>
            <span class="tbvs-am-next-fighter side-a">
              <small>#${nm.orderA}</small>
              ${nm.playerA.sponsor ? `<em>${esc(nm.playerA.sponsor)}</em> ` : ''}${esc(nm.playerA.name)}
              ${nm.playerA.character ? `<span class="tbvs-am-next-ch">(${esc(nm.playerA.character)})</span>` : ''}
            </span>
            <span class="tbvs-am-next-vs">VS</span>
            <span class="tbvs-am-next-fighter side-b">
              <small>#${nm.orderB}</small>
              ${nm.playerB.sponsor ? `<em>${esc(nm.playerB.sponsor)}</em> ` : ''}${esc(nm.playerB.name)}
              ${nm.playerB.character ? `<span class="tbvs-am-next-ch">(${esc(nm.playerB.character)})</span>` : ''}
            </span>
          </div>
          <div class="tbvs-am-next-right">
            <span>${esc(nm.format || cm.format || 'FT3')}</span>
          </div>
        </div>` : '';

      bodyHtml = `
        ${showHero ? renderHeroStripHtml(tb, tbStyle, deps, true) : ''}
        <div class="tbvs-am-stage">
          <div class="tbvs-am-side side-a">
            ${showWm ? `<div class="tbvs-am-watermark">${esc(tb.teamA.abbr || tb.teamA.name)}</div>` : ''}
            <div class="tbvs-am-art side-a tb-hit" data-tb-el="tb-am-p1" data-tb-drag="tb-am-p1" data-tb-label="🧑 Luchador A (Arrastra X/Y · Rueda Zoom · Doble clic reset)">
              ${buildFallbackCrest(tb.teamA, pA)}
              ${artA ? `<div class="tbvs-am-char-idle"><img class="tbvs-am-char-img side-a" src="${esc(artA)}" alt="" crossorigin="anonymous" onload="const c=this.closest('.tbvs-am-art')?.querySelector('.tbvs-am-fallback-crest');if(c)c.style.display='none';" onerror="this.style.display='none'" /></div>` : ''}
            </div>
            ${showPlates ? `
              <div class="tbvs-am-plate side-a tb-hit" data-tb-el="tb-am-plates" data-tb-drag="tb-am-plate-a" data-tb-label="🏷️ Placa Luchador A (Arrastra X/Y · Clic para editar)">
                ${plateBgFlagA ? `<div class="tbvs-am-plate-fbg">${plateBgFlagA}</div>` : ''}
                <div class="tbvs-am-player-text">
                  ${tbStyle.amShowTeamTag !== false ? `<div class="tbvs-am-team-tag">${flagA}<span>${esc(tb.teamA.name || 'TEAM A')}</span>${pA.sponsor ? `<span>· ${esc(pA.sponsor)}</span>` : ''}</div>` : ''}
                  <div class="tbvs-am-pname">${esc(pA.name || 'PLAYER A')}</div>
                  ${tbStyle.amShowCharName !== false ? `<div class="tbvs-am-char">${esc(pA.character || 'FIGHTER')}</div>` : ''}
                </div>
                ${tbStyle.amShowFtScore !== false ? `
                  <div class="tbvs-am-ft-score">
                    <div class="tbvs-am-ft-num">${Number(cm.scoreA ?? 0)}</div>
                    <div class="tbvs-am-ft-lbl">FT PTS</div>
                  </div>` : ''}
              </div>` : ''}
          </div>

          ${showVs ? `
            <div class="tbvs-am-center tb-hit" data-tb-el="tb-am-vs" data-tb-drag="tb-am-vs" data-tb-label="⚔️ Centro VS (Arrastra X/Y · Clic para editar)">
              ${tbStyle.amShowRoundPill !== false ? `<div class="tbvs-am-round-pill">${esc(cm.roundLabel || `MATCH ${cm.matchNumber || 1}`)}</div>` : ''}
              <div class="tbvs-am-vs-giant">${esc(tbStyle.vsEmblemText || 'VS')}</div>
              ${tbStyle.amShowFormatMeta !== false ? `
                <div class="tbvs-am-ft-badge">INDIVIDUAL · ${esc(cm.format || tb.rules?.matchFormat || 'FT3')}</div>
                <div class="tbvs-am-pts-meta">WORTH +${Number(cm.pointsValue ?? tb.rules?.pointsPerWin ?? 1)} TEAM PT</div>` : ''}
            </div>` : ''}

          <div class="tbvs-am-side side-b">
            ${showWm ? `<div class="tbvs-am-watermark">${esc(tb.teamB.abbr || tb.teamB.name)}</div>` : ''}
            <div class="tbvs-am-art side-b tb-hit" data-tb-el="tb-am-p2" data-tb-drag="tb-am-p2" data-tb-label="🧑 Luchador B (Arrastra X/Y · Rueda Zoom · Doble clic reset)">
              ${buildFallbackCrest(tb.teamB, pB)}
              ${artB ? `<div class="tbvs-am-char-idle"><img class="tbvs-am-char-img side-b" src="${esc(artB)}" alt="" crossorigin="anonymous" onload="const c=this.closest('.tbvs-am-art')?.querySelector('.tbvs-am-fallback-crest');if(c)c.style.display='none';" onerror="this.style.display='none'" /></div>` : ''}
            </div>
            ${showPlates ? `
              <div class="tbvs-am-plate side-b tb-hit" data-tb-el="tb-am-plates" data-tb-drag="tb-am-plate-b" data-tb-label="🏷️ Placa Luchador B (Arrastra X/Y · Clic para editar)">
                ${plateBgFlagB ? `<div class="tbvs-am-plate-fbg">${plateBgFlagB}</div>` : ''}
                <div class="tbvs-am-player-text">
                  ${tbStyle.amShowTeamTag !== false ? `<div class="tbvs-am-team-tag">${flagB}<span>${esc(tb.teamB.name || 'TEAM B')}</span>${pB.sponsor ? `<span>· ${esc(pB.sponsor)}</span>` : ''}</div>` : ''}
                  <div class="tbvs-am-pname">${esc(pB.name || 'PLAYER B')}</div>
                  ${tbStyle.amShowCharName !== false ? `<div class="tbvs-am-char">${esc(pB.character || 'FIGHTER')}</div>` : ''}
                </div>
                ${tbStyle.amShowFtScore !== false ? `
                  <div class="tbvs-am-ft-score">
                    <div class="tbvs-am-ft-num">${Number(cm.scoreB ?? 0)}</div>
                    <div class="tbvs-am-ft-lbl">FT PTS</div>
                  </div>` : ''}
              </div>` : ''}
          </div>
        </div>
        ${nextBarHtml}
      `;
      if (!showTop) {
        const innerEl = syncPersistentBackdrop(hostEl, tb, tbStyle, deps);
        innerEl.innerHTML = bodyHtml;
        if (deps.selectedTbEl) {
          hostEl.querySelectorAll(`.tb-hit[data-tb-el="${deps.selectedTbEl}"]`).forEach(n => n.classList.add('tb-selected'));
        }
        return;
      }
    }

    const innerEl = syncPersistentBackdrop(hostEl, tb, tbStyle, deps);
    innerEl.innerHTML = `
      ${topBarHtml}
      ${bodyHtml}
    `;
    if (deps.selectedTbEl) {
      hostEl.querySelectorAll(`.tb-hit[data-tb-el="${deps.selectedTbEl}"]`).forEach(n => n.classList.add('tb-selected'));
    }
  }

  /**
   * 1920x1080 Canvas PNG Exporter for VS Splash Team Battle (0 dependencies)
   */
  async function exportTeamBattlePng(st, deps = {}) {
    const tb = st?.teamBattleLive?.vs || st?.teamBattleLive?.scorebar;
    if (!tb || !tb.teamA || !tb.teamB) return;
    const tbStyle = { ...(global.FGC_TB_DEFAULT_STYLE || {}), ...(tb.style || {}) };
    const design = (global.FGC_TB_DESIGN_MAP || {})[tbStyle.design] || {};
    const subMode = tbStyle.vsSubMode === 'active-match' ? 'active-match' : 'overview';
    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (document.fonts?.ready) { try { await document.fonts.ready; } catch {} }

    const isLight = Boolean(design.lightBg && tbStyle.vsBgMode === 'theme');
    if (tbStyle.vsBgMode !== 'transparent') {
      const grad = ctx.createLinearGradient(0, 0, 1920, 1080);
      if (isLight) {
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(1, '#e2e8f0');
      } else {
        grad.addColorStop(0, tbStyle.vsBg1 || '#0c152d');
        grad.addColorStop(0.5, '#070b15');
        grad.addColorStop(1, tbStyle.vsBg2 || '#05070e');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1920, 1080);

      ctx.globalAlpha = 0.28;
      ctx.fillStyle = tb.teamA.color1 || '#dc2626';
      ctx.fillRect(0, 0, 960, 1080);
      ctx.fillStyle = tb.teamB.color1 || '#2563eb';
      ctx.fillRect(960, 0, 960, 1080);
      ctx.globalAlpha = 1;
    }

    const ink = isLight ? '#0f172a' : '#ffffff';
    const accent = tbStyle.vsAccent || design.accent || '#facc15';
    const boxBg = isLight ? 'rgba(255,255,255,0.95)' : 'rgba(10,16,32,0.92)';

    // Header
    ctx.fillStyle = boxBg;
    ctx.fillRect(44, 28, 1832, 86);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(44, 28, 1832, 86);
    ctx.fillStyle = accent;
    ctx.font = '900 34px "Russo One", "Barlow Condensed", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`TEAM BATTLE · ${tb.title || 'SHOWDOWN'}`, 72, 82);
    ctx.fillStyle = ink;
    ctx.textAlign = 'right';
    ctx.font = '800 24px "Barlow Condensed", sans-serif';
    ctx.fillText(`${tb.currentMatch?.format || tb.rules?.matchFormat || 'FT3'} · TARGET ${tb.rules?.targetScore || 5}`, 1848, 80);

    // Collective Team Score Strip
    ctx.fillStyle = boxBg;
    ctx.fillRect(44, 134, 1832, 130);
    ctx.fillStyle = tb.teamA.color1 || '#dc2626';
    ctx.fillRect(44, 134, 14, 130);
    ctx.fillStyle = tb.teamB.color1 || '#2563eb';
    ctx.fillRect(1862, 134, 14, 130);

    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.font = '900 44px "Russo One", sans-serif';
    ctx.fillText(tb.teamA.name || 'TEAM A', 84, 214);
    ctx.textAlign = 'right';
    ctx.fillText(tb.teamB.name || 'TEAM B', 1836, 214);

    // Big Team Scores
    ctx.fillStyle = tb.teamA.color1 || '#dc2626';
    ctx.fillRect(808, 154, 92, 90);
    ctx.fillStyle = tb.teamB.color1 || '#2563eb';
    ctx.fillRect(1020, 154, 92, 90);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '900 58px "Russo One", sans-serif';
    ctx.fillText(String(tb.score?.teamA ?? 0), 854, 220);
    ctx.fillText(String(tb.score?.teamB ?? 0), 1066, 220);
    ctx.fillStyle = accent;
    ctx.font = '900 36px "Russo One", sans-serif';
    ctx.fillText(tbStyle.vsEmblemText || 'VS', 960, 212);

    if (subMode === 'overview') {
      const drawCol = (roster, x, w, color) => {
        ctx.fillStyle = boxBg;
        ctx.fillRect(x, 286, w, 740);
        ctx.fillStyle = color;
        ctx.fillRect(x, 286, w, 6);
        const list = roster || [];
        const rowH = Math.min(116, Math.floor(690 / Math.max(1, list.length)));
        list.forEach((p, idx) => {
          const y = 308 + idx * rowH;
          ctx.fillStyle = p.status === 'active' ? 'rgba(250,204,21,0.16)' : 'rgba(255,255,255,0.06)';
          ctx.fillRect(x + 18, y, w - 36, rowH - 12);
          ctx.fillStyle = accent;
          ctx.textAlign = 'left';
          ctx.font = '900 22px "Barlow Condensed", sans-serif';
          ctx.fillText(`#${idx + 1}`, x + 34, y + rowH * 0.54);
          ctx.fillStyle = ink;
          ctx.font = '900 30px "Russo One", sans-serif';
          ctx.fillText(`${p.sponsor ? p.sponsor + ' ' : ''}${p.name || 'PLAYER'}`, x + 90, y + rowH * 0.48);
          ctx.fillStyle = '#94a3b8';
          ctx.font = '700 20px "Barlow Condensed", sans-serif';
          ctx.fillText(p.character || '', x + 90, y + rowH * 0.78);
          ctx.textAlign = 'right';
          ctx.fillStyle = p.status === 'active' ? accent : '#cbd5e1';
          ctx.fillText((PLAYER_STATUS_LABELS[p.status] || 'READY'), x + w - 34, y + rowH * 0.55);
        });
      };
      drawCol(tb.teamA.roster, 44, 896, tb.teamA.color1 || '#dc2626');
      drawCol(tb.teamB.roster, 980, 896, tb.teamB.color1 || '#2563eb');
    } else {
      const cm = tb.currentMatch || {};
      const pA = tb.activePlayerA || (tb.teamA.roster || [])[0] || { name: 'PLAYER A' };
      const pB = tb.activePlayerB || (tb.teamB.roster || [])[0] || { name: 'PLAYER B' };
      ctx.fillStyle = boxBg;
      ctx.fillRect(44, 290, 1832, 730);
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.font = '900 54px "Russo One", sans-serif';
      ctx.fillText(pA.name || 'PLAYER A', 460, 620);
      ctx.fillText(pB.name || 'PLAYER B', 1460, 620);
      ctx.fillStyle = accent;
      ctx.font = '900 84px "Russo One", sans-serif';
      ctx.fillText(`${Number(cm.scoreA ?? 0)} - ${Number(cm.scoreB ?? 0)}`, 960, 640);
      ctx.font = '800 30px "Barlow Condensed", sans-serif';
      ctx.fillText(`${cm.roundLabel || 'MATCH 1'} · ${cm.format || 'FT3'}`, 960, 710);
    }

    const a = document.createElement('a');
    a.download = `team-battle-${subMode}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  global.FGC_TB_VS_ENGINE = {
    render,
    exportTeamBattlePng
  };
})(typeof window !== 'undefined' ? window : globalThis);
