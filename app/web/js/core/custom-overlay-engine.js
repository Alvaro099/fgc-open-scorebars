/**
 * FGC Open Scorebars v3.0 — Universal Custom Overlay Render Engine
 * Renders any Schema v1 Custom Overlay manifest onto a 1920x1080 container.
 * Shared 1:1 by live OBS (index.html) AND FGC Overlay Studio (panel-custom-studio.js)
 * for guaranteed pixel-perfect WYSIWYG parity.
 */
(function () {
  'use strict';

  const DEFAULT_FONT_STACKS = {
    'Barlow Condensed': "'Barlow Condensed', 'Impact', 'Arial Narrow', sans-serif",
    'Chakra Petch': "'Chakra Petch', 'Segoe UI', sans-serif",
    'Russo One': "'Russo One', 'Impact', sans-serif",
    'Teko': "'Teko', 'Barlow Condensed', sans-serif",
    'Bebas Neue': "'Bebas Neue', 'Impact', sans-serif",
    'Oswald': "'Oswald', 'Barlow Condensed', sans-serif",
    'Orbitron': "'Orbitron', 'Chakra Petch', sans-serif",
    'Rajdhani': "'Rajdhani', 'Chakra Petch', sans-serif",
    'Anton': "'Anton', 'Impact', sans-serif",
    'Bangers': "'Bangers', 'Impact', sans-serif",
    'Montserrat': "'Montserrat', 'Inter', sans-serif",
    'Inter': "'Inter', 'Segoe UI', system-ui, sans-serif",
    'Impact': "'Impact', 'Arial Black', sans-serif"
  };

  function parseTargetWins(fmt) {
    const f = String(fmt || '').toUpperCase().trim();
    const mFt = f.match(/FT\s*(\d+)/);
    if (mFt) return Number(mFt[1]) || 0;
    const mBo = f.match(/BO\s*(\d+)/);
    if (mBo) return Math.ceil((Number(mBo[1]) || 0) / 2);
    return 0;
  }

  function formatHandle(h) {
    const clean = String(h || '').trim();
    if (!clean) return '';
    return clean.startsWith('@') ? clean : `@${clean}`;
  }

  function formatSeed(v) {
    const s = String(v ?? '').trim().replace(/^seed\s*/i, '').replace(/^#/, '');
    return (s && s !== '0') ? `#${s}` : '';
  }

  function resolveFontStack(family, manifestFonts = []) {
    const f = String(family || 'Barlow Condensed').trim();
    if (!f) return DEFAULT_FONT_STACKS['Barlow Condensed'];
    if (manifestFonts.some(mf => mf.family === f)) {
      return `'${f.replace(/'/g, "\\'")}', 'Barlow Condensed', sans-serif`;
    }
    if (window.FGC_CUSTOM_FONTS?.resolveFontStack) {
      return window.FGC_CUSTOM_FONTS.resolveFontStack(f, DEFAULT_FONT_STACKS);
    }
    return DEFAULT_FONT_STACKS[f] || `'${f.replace(/'/g, "\\'")}', sans-serif`;
  }

  function resolveAssetUrl(overlayId, relPath, rev = 0) {
    if (!relPath) return '';
    if (/^(data:|blob:|https?:\/\/|\/media\/)/i.test(relPath)) return relPath;
    const parts = String(relPath).replace(/\\/g, '/').replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/');
    return `/media/custom-overlays/${encodeURIComponent(overlayId)}/${parts}${rev ? `?v=${rev}` : ''}`;
  }

  function hasCustomGroup(manifest, groupName) {
    if (!manifest || !Array.isArray(manifest.layers)) return false;
    return manifest.layers.some(l => {
      if (!l || l.visible === false || l.group !== groupName) return false;
      if (l.type === 'image' || l.type === 'video') return Boolean(l.asset);
      return true;
    });
  }

  function resolveEventLogoUrl(state, proxyFn) {
    const vs = state?.vs || {};
    const eb = state?.eventBar || {};
    if (eb.logoSource === 'none') return '';
    const u = eb.syncLogo !== false
      ? ((vs.logoSource === 'none' ? '' : (vs.logoUrl || '')) || eb.logoUrl || '')
      : (eb.logoUrl || '');
    return proxyFn(u);
  }

  function resolveMediaBindingUrl(binding, state) {
    const isHttp = location.protocol.startsWith('http');
    const p1 = state?.p1 || {};
    const p2 = state?.p2 || {};
    const vs = state?.vs || {};
    const game = vs.game || 'tekken8';
    const pack = /^custom_/i.test(game) ? 'custom' : (vs.pack || 'full');
    const rev = Number(vs.assetVersion || 0);
    const proxyAvatar = (u) => {
      const s = String(u || '').trim();
      if (!s) return '';
      if (/^https?:\/\//i.test(s) && isHttp) return `/api/avatar-proxy?url=${encodeURIComponent(s)}`;
      return s;
    };
    switch (binding) {
      case 'p1.avatar': return proxyAvatar(p1.avatar);
      case 'p2.avatar': return proxyAvatar(p2.avatar);
      case 'p1.char_render':
        return (p1.character && isHttp)
          ? `/api/assets/render?game=${encodeURIComponent(game)}&pack=${encodeURIComponent(pack)}&char=${encodeURIComponent(p1.character)}${rev ? `&rev=${rev}` : ''}`
          : '';
      case 'p2.char_render':
        return (p2.character && isHttp)
          ? `/api/assets/render?game=${encodeURIComponent(game)}&pack=${encodeURIComponent(pack)}&char=${encodeURIComponent(p2.character)}${rev ? `&rev=${rev}` : ''}`
          : '';
      case 'p1.stock':
        return (p1.character && isHttp)
          ? `/api/assets/stock?game=ssbu&char=${encodeURIComponent(p1.character)}&skin=0`
          : '';
      case 'p2.stock':
        return (p2.character && isHttp)
          ? `/api/assets/stock?game=ssbu&char=${encodeURIComponent(p2.character)}&skin=0`
          : '';
      case 'match.logo':
      case 'eventBar.logo':
      case 'casters.logo':
        return resolveEventLogoUrl(state, proxyAvatar);
      default:
        return '';
    }
  }

  function resolveEventBarSubtitle(state) {
    const eb = state?.eventBar || {};
    if (eb.showSubtitle === false) return '';
    const custom = String(eb.subtitle || '').trim();
    if (custom) return custom;
    const r = String(state?.round || '').trim();
    const f = state?.showFormat === false ? '' : String(state?.format || '').trim();
    return [r, f].filter(Boolean).join(' · ') || 'LIVE MATCH';
  }

  function resolveTextBinding(layer, state) {
    const p1 = state?.p1 || {};
    const p2 = state?.p2 || {};
    const eb = state?.eventBar || {};
    const cm = state?.commentators || {};
    const flagsMap = window.FGC_FLAGS || {};
    const getIso = (p) => {
      const f = p.flag ? flagsMap[String(p.flag).toUpperCase()] : null;
      const r = p.region ? flagsMap[String(p.region).toUpperCase()] : null;
      return (f || r)?.iso3 || '';
    };
    const b = layer.binding || 'static';
    if (b === 'p1.sponsor_name') {
      return { sponsor: String(p1.sponsor || '').trim(), main: String(p1.name || 'PLAYER 1') };
    }
    if (b === 'p2.sponsor_name') {
      return { sponsor: String(p2.sponsor || '').trim(), main: String(p2.name || 'PLAYER 2') };
    }
    if (b === 'casters.c1_full') {
      return { sponsor: String(cm.c1Role || '').trim(), main: [String(cm.c1Name || '').trim(), formatHandle(cm.c1Handle)].filter(Boolean).join(' ') };
    }
    if (b === 'casters.c2_full') {
      return { sponsor: String(cm.c2Role || '').trim(), main: [String(cm.c2Name || '').trim(), formatHandle(cm.c2Handle)].filter(Boolean).join(' ') };
    }
    if (b === 'casters.c3_full') {
      return { sponsor: String(cm.c3Role || '').trim(), main: [String(cm.c3Name || '').trim(), formatHandle(cm.c3Handle)].filter(Boolean).join(' ') };
    }
    let txt = '';
    switch (b) {
      case 'p1.name':        txt = String(p1.name || 'PLAYER 1'); break;
      case 'p1.sponsor':     txt = String(p1.sponsor || '').trim(); break;
      case 'p1.score':       txt = String(Number(p1.score ?? 0)); break;
      case 'p1.character':   txt = String(p1.character || '').trim(); break;
      case 'p1.handle':      txt = state?.showHandle === false ? '' : formatHandle(p1.handle); break;
      case 'p1.seed':        txt = formatSeed(p1.seed); break;
      case 'p1.bracket':     txt = String(p1.bracket || '').toUpperCase().trim(); break;
      case 'p1.pronouns':    txt = String(p1.pronouns || '').trim(); break;
      case 'p1.partner':     txt = String(p1.partnerName || '').trim(); break;
      case 'p1.variant':     txt = String(p1.variant || '').trim(); break;
      case 'p1.country_iso': txt = getIso(p1); break;
      case 'p2.name':        txt = String(p2.name || 'PLAYER 2'); break;
      case 'p2.sponsor':     txt = String(p2.sponsor || '').trim(); break;
      case 'p2.score':       txt = String(Number(p2.score ?? 0)); break;
      case 'p2.character':   txt = String(p2.character || '').trim(); break;
      case 'p2.handle':      txt = state?.showHandle === false ? '' : formatHandle(p2.handle); break;
      case 'p2.seed':        txt = formatSeed(p2.seed); break;
      case 'p2.bracket':     txt = String(p2.bracket || '').toUpperCase().trim(); break;
      case 'p2.pronouns':    txt = String(p2.pronouns || '').trim(); break;
      case 'p2.partner':     txt = String(p2.partnerName || '').trim(); break;
      case 'p2.variant':     txt = String(p2.variant || '').trim(); break;
      case 'p2.country_iso': txt = getIso(p2); break;
      case 'match.round':    txt = String(state?.round || 'ROUND 1'); break;
      case 'match.format':   txt = state?.showFormat === false ? '' : String(state?.format || ''); break;
      case 'match.round_format': {
        const r = String(state?.round || 'ROUND 1').trim();
        const f = state?.showFormat === false ? '' : String(state?.format || '').trim();
        txt = f ? `${r} · ${f}` : r;
        break;
      }
      case 'match.tournament': txt = String(state?.tournament || '').trim(); break;
      case 'match.stage':      txt = String(state?.stageName || '').trim(); break;
      case 'eventBar.title':
        txt = String(eb.title || '').trim() || String(state?.tournament || '').trim() || 'TOURNAMENT LIVE';
        break;
      case 'eventBar.subtitle':
        txt = resolveEventBarSubtitle(state);
        break;
      case 'eventBar.ticker':
        txt = String(eb.tickerText || '').trim();
        break;
      case 'casters.c1_name':   txt = String(cm.c1Name || '').trim(); break;
      case 'casters.c1_handle': txt = formatHandle(cm.c1Handle); break;
      case 'casters.c1_role':   txt = String(cm.c1Role || '').trim(); break;
      case 'casters.c2_name':   txt = String(cm.c2Name || '').trim(); break;
      case 'casters.c2_handle': txt = formatHandle(cm.c2Handle); break;
      case 'casters.c2_role':   txt = String(cm.c2Role || '').trim(); break;
      case 'casters.c3_name':   txt = String(cm.c3Name || '').trim(); break;
      case 'casters.c3_handle': txt = formatHandle(cm.c3Handle); break;
      case 'casters.c3_role':   txt = String(cm.c3Role || '').trim(); break;
      case 'casters.all_names':
        txt = [cm.c1Name, cm.c2Name, cm.c3Name].map(x => String(x || '').trim()).filter(Boolean).join('   ·   ');
        break;
      case 'static':
      default:
        txt = String(layer.staticText || '');
        break;
    }
    const pref = layer.prefix || '';
    const suff = layer.suffix || '';
    const full = txt ? `${pref}${txt}${suff}` : '';
    return { sponsor: '', main: full };
  }

  function computeConditions(state, opts = {}) {
    const p1 = state?.p1 || {};
    const p2 = state?.p2 || {};
    const eb = state?.eventBar || {};
    const cm = state?.commentators || {};
    const s1 = Number(p1.score ?? 0);
    const s2 = Number(p2.score ?? 0);
    const target = parseTargetWins(state?.format);
    const mpAllowed = state?.showMatchPoint !== false && target >= 2;
    const p1MP = Boolean(opts.testMatchPoint) || (mpAllowed && s1 === target - 1 && s2 < target);
    const p2MP = Boolean(opts.testMatchPoint) || (mpAllowed && s2 === target - 1 && s1 < target);
    const logoUrl = resolveMediaBindingUrl('match.logo', state);

    const showCM = opts.editorMode
      ? Boolean(opts.previewCommentators)
      : Boolean(state?.showCommentators);
    const swapHideEb = !opts.editorMode && showCM && cm.antiOverlap === 'swap-hide';
    const showEB = opts.editorMode
      ? Boolean(opts.previewEventBar)
      : (Boolean(state?.showBottomBar) && !swapHideEb);
    const ebSub = resolveEventBarSubtitle(state);

    return {
      always: true,
      'p1.matchPoint': p1MP,
      'p2.matchPoint': p2MP,
      'p1.hasSponsor': Boolean(String(p1.sponsor || '').trim()),
      'p2.hasSponsor': Boolean(String(p2.sponsor || '').trim()),
      'p1.hasFlag': Boolean(p1.flag || p1.region) && state?.flagMode !== 'none' && state?.showFlags !== false,
      'p2.hasFlag': Boolean(p2.flag || p2.region) && state?.flagMode !== 'none' && state?.showFlags !== false,
      'p1.hasHandle': state?.showHandle !== false && Boolean(String(p1.handle || '').trim()),
      'p2.hasHandle': state?.showHandle !== false && Boolean(String(p2.handle || '').trim()),
      'p1.hasSeed': Boolean(state?.showSeed && formatSeed(p1.seed)),
      'p2.hasSeed': Boolean(state?.showSeed && formatSeed(p2.seed)),
      'p1.hasChar': Boolean(state?.showCharacters && String(p1.character || '').trim()),
      'p2.hasChar': Boolean(state?.showCharacters && String(p2.character || '').trim()),
      'p1.bracketW': String(p1.bracket || '').toUpperCase().trim() === 'W',
      'p1.bracketL': String(p1.bracket || '').toUpperCase().trim() === 'L',
      'p2.bracketW': String(p2.bracket || '').toUpperCase().trim() === 'W',
      'p2.bracketL': String(p2.bracket || '').toUpperCase().trim() === 'L',
      'match.hasFormat': state?.showFormat !== false && Boolean(String(state?.format || '').trim()),
      'match.hasLogo': Boolean(logoUrl),
      'match.showEventBar': showEB,
      'match.showCommentators': showCM,
      'eventBar.hasLogo': showEB && eb.showLogo !== false && Boolean(logoUrl),
      'eventBar.hasSubtitle': showEB && eb.showSubtitle !== false && Boolean(ebSub),
      'eventBar.hasTicker': showEB && Boolean(String(eb.tickerText || '').trim()),
      'casters.hasC1': showCM && Boolean(String(cm.c1Name || '').trim()),
      'casters.hasC2': showCM && Boolean(String(cm.c2Name || '').trim()),
      'casters.hasC3': showCM && Boolean(String(cm.c3Name || '').trim()),
      'casters.hasLogo': showCM && Boolean(cm.showLogo) && Boolean(logoUrl)
    };
  }

  function renderFlagItemsHtml(binding, state, objectFit, isoBadgeText = '') {
    const flagsMap = window.FGC_FLAGS || {};
    const side = binding.startsWith('p2') ? 'p2' : 'p1';
    const p = state?.[side] || {};
    const mode = state?.flagMode || (state?.showFlags === false ? 'none' : 'both');
    const par = objectFit === 'cover'
      ? 'xMidYMid slice'
      : objectFit === 'contain'
        ? 'xMidYMid meet'
        : 'none';
    const getSvg = (code) => {
      const it = code ? flagsMap[String(code).toUpperCase()] : null;
      if (!it?.svg) return '';
      const cleaned = it.svg.replace(/\s+preserveAspectRatio="[^"]*"/i, '');
      return cleaned.replace('<svg ', `<svg preserveAspectRatio="${par}" `);
    };
    const out = [];
    if (binding.endsWith('.flag')) {
      const s = getSvg(p.flag);
      if (s) out.push(s);
    } else if (binding.endsWith('.region')) {
      const s = getSvg(p.region);
      if (s) out.push(s);
    } else {
      // flags_auto: honors panel's Show Flags mode (both / country / region / none)
      if (mode === 'none') {
        return {
          html: isoBadgeText ? `<span class="co-flag-iso-badge">${isoBadgeText}</span>` : '',
          count: 0
        };
      }
      if (mode === 'country' || mode === 'both') {
        const s = getSvg(p.flag);
        if (s) out.push(s);
      }
      if (mode === 'region' || mode === 'both') {
        if (!p.flag || String(p.region || '').toUpperCase() !== String(p.flag || '').toUpperCase() || mode === 'region') {
          const s = getSvg(p.region);
          if (s) out.push(s);
        }
      }
    }
    const itemsHtml = out.map(svg => `<span class="co-flag-item">${svg}</span>`).join('');
    const isoHtml = isoBadgeText ? `<span class="co-flag-iso-badge">${isoBadgeText}</span>` : '';
    return { html: `${itemsHtml}${isoHtml}`, count: out.length };
  }

  function resolvePlayerIsoLabel(side, state) {
    const flagsMap = window.FGC_FLAGS || {};
    const p = state?.[side] || {};
    const mode = state?.flagMode || (state?.showFlags === false ? 'none' : 'both');
    const fItem = p.flag ? flagsMap[String(p.flag).toUpperCase()] : null;
    const rItem = p.region ? flagsMap[String(p.region).toUpperCase()] : null;
    if (mode === 'region' && rItem) return rItem.iso3 || '';
    if (mode === 'country' && fItem) return fItem.iso3 || '';
    if (rItem && fItem && rItem.code !== fItem.code) return `${fItem.iso3}·${rItem.iso3}`;
    return (fItem || rItem)?.iso3 || '';
  }

  /* Cubic-Eased Multi-Stop Flag Fade-In / Fade-Out Mask Generator (1:1 parity with index.html!) */
  function buildFlagFadeMask(side, st) {
    const mode = st?.flagFadeMode || 'fade-out';
    const curve = st?.flagFadeCurve || 'smooth';
    const rawIn = Math.max(0, Math.min(45, Number(st?.flagFadeIn ?? 0)));
    const fadeIn = (mode === 'both' || mode === 'fade-in') ? Math.max(rawIn, 4) : rawIn;
    const fadeEnd = Math.max(30, Math.min(100, Number(st?.flagFadeEnd ?? 98)));
    const fadeStart = Math.max(fadeIn + 2, Math.min(fadeEnd - 4, Number(st?.flagFadeStart ?? 34)));
    const rawAngle = Math.max(-35, Math.min(35, Number(st?.flagFadeAngle ?? 0)));
    const effTilt = mode === 'diagonal' ? (rawAngle || 18) : rawAngle;

    const ease = (t) => {
      const c = Math.max(0, Math.min(1, t));
      if (curve === 'linear') return c;
      if (curve === 'soft') return Math.pow(c, 1.85);
      if (curve === 'sharp') return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
      return c * c * (3 - 2 * c);
    };

    if (mode === 'vignette') {
      const cx = side === 'p1' ? 42 : 58;
      const innerR = Math.max(18, Math.min(68, fadeStart * 0.85));
      const outerR = Math.max(innerR + 12, Math.min(100, fadeEnd));
      const stops = [`rgba(0,0,0,1) 0%`, `rgba(0,0,0,1) ${innerR.toFixed(1)}%`];
      const steps = 6;
      for (let i = 1; i <= steps; i++) {
        const u = i / steps;
        const pct = innerR + (outerR - innerR) * u;
        stops.push(`rgba(0,0,0,${ease(1 - u).toFixed(3)}) ${pct.toFixed(1)}%`);
      }
      if (outerR < 100) stops.push(`rgba(0,0,0,0) 100%`);
      return `radial-gradient(ellipse 88% 125% at ${cx}% 50%, ${stops.join(', ')})`;
    }

    const deg = side === 'p1' ? (90 - effTilt) : (270 + effTilt);
    const stops = [];

    if (fadeIn > 0) {
      const inSteps = 5;
      for (let i = 0; i <= inSteps; i++) {
        const u = i / inSteps;
        stops.push(`rgba(0,0,0,${ease(u).toFixed(3)}) ${(fadeIn * u).toFixed(1)}%`);
      }
    } else {
      stops.push(`rgba(0,0,0,1) 0%`);
    }

    if (mode === 'fade-in') {
      stops.push(`rgba(0,0,0,1) 100%`);
    } else {
      stops.push(`rgba(0,0,0,1) ${fadeStart.toFixed(1)}%`);
      const outSteps = 7;
      for (let i = 1; i <= outSteps; i++) {
        const u = i / outSteps;
        const pct = fadeStart + (fadeEnd - fadeStart) * u;
        stops.push(`rgba(0,0,0,${ease(1 - u).toFixed(3)}) ${pct.toFixed(1)}%`);
      }
      if (fadeEnd < 100) stops.push(`rgba(0,0,0,0) 100%`);
    }

    return `linear-gradient(${deg}deg, ${stops.join(', ')})`;
  }

  function resolveShapeClipPath(shape, group, slantPx) {
    const sl = Math.max(0, Math.min(36, Number(slantPx ?? 22)));
    if (shape === 'blade-slant') {
      if (group === 'p1') return `polygon(0 0, calc(100% - ${sl}px) 0, 100% 100%, ${sl}px 100%)`;
      if (group === 'p2') return `polygon(${sl}px 0, 100% 0, calc(100% - ${sl}px) 100%, 0 100%)`;
      return `polygon(0 0, 100% 0, calc(100% - ${Math.round(sl * 0.75)}px) 100%, ${Math.round(sl * 0.75)}px 100%)`;
    }
    if (shape === 'diagonal') {
      if (group === 'p1') return `polygon(0 0, 100% 0, calc(100% - ${sl}px) 100%, 0 100%)`;
      if (group === 'p2') return `polygon(0 0, 100% 0, 100% 100%, ${sl}px 100%)`;
      return `polygon(${Math.round(sl * 0.65)}px 0, 100% 0, calc(100% - ${Math.round(sl * 0.65)}px) 100%, 0 100%)`;
    }
    if (shape === 'bevel' || shape === 'chamfer') {
      return 'polygon(11px 0, calc(100% - 11px) 0, 100% 11px, 100% calc(100% - 11px), calc(100% - 11px) 100%, 11px 100%, 0 calc(100% - 11px), 0 11px)';
    }
    if (shape === 'hex') {
      return 'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)';
    }
    if (shape === 'trapezoid') {
      return `polygon(0 0, 100% 0, calc(100% - ${Math.min(20, sl)}px) 100%, ${Math.min(20, sl)}px 100%)`;
    }
    if (shape === 'ribbon') {
      return 'polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%)';
    }
    return '';
  }

  /** Shrink-to-Fit text auto-fitter: scales fontSize down cleanly inside layer bounding box */
  function applyAutoFit(innerEl, spanEl, maxPx, minPx, enabled) {
    if (!innerEl || !spanEl) return;
    spanEl.style.fontSize = `${maxPx}px`;
    if (!enabled) return;
    const cs = getComputedStyle(innerEl);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const availW = innerEl.clientWidth - padX - 2;
    if (availW <= 12) return;
    // Temporarily allow full intrinsic width measurement without ellipsis clamp
    spanEl.style.maxWidth = 'none';
    const naturalW = spanEl.scrollWidth;
    if (naturalW > availW && naturalW > 0) {
      const ratio = availW / naturalW;
      const fitted = Math.max(minPx, Math.floor(maxPx * ratio * 0.98));
      spanEl.style.fontSize = `${fitted}px`;
      // Fine-tune down by 1px steps if rounding still slightly exceeds availW
      let cur = fitted;
      while (cur > minPx && spanEl.scrollWidth > availW) {
        cur -= 1;
        spanEl.style.fontSize = `${cur}px`;
      }
    }
    spanEl.style.maxWidth = '100%';
  }

  /* -------------------------------------------------------------------------
     Wing Alpha Clipping Mask & Flipped PNG Mask Cache (GPU-composited)
     ------------------------------------------------------------------------- */
  const IMG_META_CACHE = new Map();
  const MASK_DATAURL_CACHE = new Map();
  const COLORIZE_MAP_CACHE = new Map();

  function getColorizeMaps(url, meta) {
    if (!url || !meta?.img || !meta.nw || !meta.nh) return null;
    const cached = COLORIZE_MAP_CACHE.get(url);
    if (cached) return cached;
    try {
      const maxW = 1280, maxH = 720;
      const sc = Math.min(1, maxW / meta.nw, maxH / meta.nh);
      const cw = Math.max(4, Math.round(meta.nw * sc));
      const ch = Math.max(4, Math.round(meta.nh * sc));
      const srcC = document.createElement('canvas');
      srcC.width = cw; srcC.height = ch;
      const sctx = srcC.getContext('2d', { willReadFrequently: true });
      sctx.drawImage(meta.img, 0, 0, cw, ch);
      const imgData = sctx.getImageData(0, 0, cw, ch);
      const d = imgData.data;

      // Find 92nd percentile of max(R,G,B) over opaque pixels so ANY hue (red, blue, orange, green) normalizes cleanly!
      const hist = new Uint32Array(256);
      let opaqueCount = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 20) continue;
        const v = Math.max(d[i], d[i + 1], d[i + 2]);
        hist[v]++;
        opaqueCount++;
      }
      let vRef = 0;
      if (opaqueCount > 16) {
        const target = Math.floor(opaqueCount * 0.92);
        let acc = 0;
        for (let v = 0; v < 256; v++) {
          acc += hist[v];
          if (acc >= target) { vRef = v; break; }
        }
      } else {
        vRef = 220;
      }

      // Auto-detect pure-black / near-black shadow PNGs (like faded name shadow bars!):
      // returning { isDarkShadow: true } makes 3D Colorize seamlessly render pure Alpha Fill so black shadows recolor cleanly!
      if (vRef < 42) {
        const darkRes = { isDarkShadow: true, shadeUrl: '', specUrl: '' };
        COLORIZE_MAP_CACHE.set(url, darkRes);
        return darkRes;
      }
      vRef = Math.max(80, vRef);

      const shadeC = document.createElement('canvas');
      shadeC.width = cw; shadeC.height = ch;
      const shCtx = shadeC.getContext('2d');
      const shData = shCtx.createImageData(cw, ch);
      const sd = shData.data;

      const specC = document.createElement('canvas');
      specC.width = cw; specC.height = ch;
      const spCtx = specC.getContext('2d');
      const spData = spCtx.createImageData(cw, ch);
      const pd = spData.data;

      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3];
        if (a === 0) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const vMax = Math.max(r, g, b);
        const vMin = Math.min(r, g, b);
        // Normalized 3D relief luminance (keeps deep shadows & bright bevels on ANY source hue!)
        const norm = Math.max(0, Math.min(1, vMax / vRef));
        const sh = Math.round(Math.pow(norm, 0.9) * 255);
        sd[i] = sh; sd[i + 1] = sh; sd[i + 2] = sh; sd[i + 3] = a;

        // Preserve pure specular white glossy highlights on edges/bevels
        if (vMin > 105) {
          const spA = Math.round(((vMin - 105) / 150) * 0.52 * a);
          pd[i] = 255; pd[i + 1] = 255; pd[i + 2] = 255; pd[i + 3] = spA;
        }
      }
      shCtx.putImageData(shData, 0, 0);
      spCtx.putImageData(spData, 0, 0);

      const res = {
        shadeUrl: shadeC.toDataURL('image/png'),
        specUrl: specC.toDataURL('image/png')
      };
      if (COLORIZE_MAP_CACHE.size > 40) {
        const fk = COLORIZE_MAP_CACHE.keys().next().value;
        COLORIZE_MAP_CACHE.delete(fk);
      }
      COLORIZE_MAP_CACHE.set(url, res);
      return res;
    } catch {
      return null;
    }
  }

  function buildCutoutsSvgMaskUrl(cutouts, fx, fy, fw, fh) {
    if (!cutouts || !cutouts.enabled || fw <= 0 || fh <= 0) return '';
    const shape = cutouts.shape || 'circle';
    const count = Math.max(1, Math.min(6, Math.round(Number(cutouts.count || (shape === 'pill' ? 1 : 3)))));
    const cx = Number(cutouts.cx ?? 770);
    const cy = Number(cutouts.cy ?? 54);
    const r = Math.max(4, Math.min(70, Number(cutouts.radius || 13)));
    const pw = Math.max(16, Math.min(460, Number(cutouts.width || 106)));
    const ph = Math.max(10, Math.min(180, Number(cutouts.height || 28)));
    const sp = Math.max(10, Math.min(140, Number(cutouts.spacing || 34)));

    const shapes = [];
    for (let i = 0; i < count; i++) {
      const hx = (cx + (i - (count - 1) / 2) * sp) - fx;
      const hy = cy - fy;
      if (shape === 'pill') {
        const rx = Math.min(r, ph / 2);
        shapes.push(`<rect x="${(hx - pw / 2).toFixed(1)}" y="${(hy - ph / 2).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="${rx.toFixed(1)}" fill="black"/>`);
      } else if (shape === 'rect') {
        const cr = Math.max(2, Math.round(r * 0.22));
        shapes.push(`<rect x="${(hx - r).toFixed(1)}" y="${(hy - r).toFixed(1)}" width="${(r * 2).toFixed(1)}" height="${(r * 2).toFixed(1)}" rx="${cr}" fill="black"/>`);
      } else if (shape === 'diamond') {
        const d = r * 1.18;
        shapes.push(`<polygon points="${hx.toFixed(1)},${(hy - d).toFixed(1)} ${(hx + d).toFixed(1)},${hy.toFixed(1)} ${hx.toFixed(1)},${(hy + d).toFixed(1)} ${(hx - d).toFixed(1)},${hy.toFixed(1)}" fill="black"/>`);
      } else {
        shapes.push(`<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="${r.toFixed(1)}" fill="black"/>`);
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${fw}" height="${fh}" viewBox="0 0 ${fw} ${fh}"><defs><mask id="m"><rect width="100%" height="100%" fill="white"/>${shapes.join('')}</mask></defs><rect width="100%" height="100%" fill="white" mask="url(#m)"/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }

  function ensureImageMeta(url, onReady) {
    if (!url) return null;
    let entry = IMG_META_CACHE.get(url);
    if (entry) {
      if (entry.status === 'ready') return entry;
      if (entry.status === 'loading' && onReady) entry.listeners.add(onReady);
      return null;
    }
    entry = { status: 'loading', img: null, nw: 0, nh: 0, listeners: new Set() };
    if (onReady) entry.listeners.add(onReady);
    IMG_META_CACHE.set(url, entry);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      entry.status = 'ready';
      entry.img = img;
      entry.nw = img.naturalWidth || img.width || 0;
      entry.nh = img.naturalHeight || img.height || 0;
      const cbs = Array.from(entry.listeners);
      entry.listeners.clear();
      for (const fn of cbs) { try { fn(); } catch {} }
    };
    img.onerror = () => {
      entry.status = 'err';
      entry.listeners.clear();
    };
    img.src = url;
    return null;
  }

  function getProcessedMask(url, meta, flipX, insetPx, rw, rh) {
    const ins = Math.max(0, Math.min(12, Math.round(Number(insetPx || 0))));
    const flip = Boolean(flipX);
    if (!flip && ins === 0) {
      return { maskUrl: url, padX: 0, padY: 0, maskW: rw, maskH: rh };
    }
    const cw = Math.max(8, Math.min(1920, Math.round(ins > 0 ? rw : (meta.nw || rw || 512))));
    const ch = Math.max(8, Math.min(1080, Math.round(ins > 0 ? rh : (meta.nh || rh || 128))));
    const key = ins > 0 ? `${url}|${flip ? 1 : 0}|${ins}|${cw}x${ch}` : `${url}|1|0`;
    const cached = MASK_DATAURL_CACHE.get(key);
    if (cached) {
      return ins > 0
        ? cached
        : { maskUrl: cached.maskUrl, padX: 0, padY: 0, maskW: rw, maskH: rh };
    }
    try {
      const pad = ins > 0 ? (ins + 2) : 0;
      const w = cw + pad * 2;
      const h = ch + pad * 2;
      const c1 = document.createElement('canvas');
      c1.width = w;
      c1.height = h;
      const ctx1 = c1.getContext('2d');
      ctx1.save();
      if (flip) {
        ctx1.translate(pad + cw, pad);
        ctx1.scale(-1, 1);
        ctx1.drawImage(meta.img, 0, 0, cw, ch);
      } else {
        ctx1.drawImage(meta.img, pad, pad, cw, ch);
      }
      ctx1.restore();

      let outCanvas = c1;
      if (ins > 0) {
        const c2 = document.createElement('canvas');
        c2.width = w;
        c2.height = h;
        const ctx2 = c2.getContext('2d');
        ctx2.drawImage(c1, 0, 0);
        ctx2.globalCompositeOperation = 'destination-in';
        const steps = 16;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          ctx2.drawImage(c1, Math.cos(a) * ins, Math.sin(a) * ins);
        }
        if (ins >= 4) {
          const midR = ins * 0.55;
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            ctx2.drawImage(c1, Math.cos(a) * midR, Math.sin(a) * midR);
          }
        }
        outCanvas = c2;
      }

      const dataUrl = outCanvas.toDataURL('image/png');
      const res = ins > 0
        ? { maskUrl: dataUrl, padX: pad, padY: pad, maskW: w, maskH: h }
        : { maskUrl: dataUrl, padX: 0, padY: 0, maskW: rw, maskH: rh };
      if (MASK_DATAURL_CACHE.size > 60) {
        const firstKey = MASK_DATAURL_CACHE.keys().next().value;
        MASK_DATAURL_CACHE.delete(firstKey);
      }
      MASK_DATAURL_CACHE.set(key, res);
      return res;
    } catch {
      return { maskUrl: url, padX: 0, padY: 0, maskW: rw, maskH: rh };
    }
  }

  function findClipSourceLayer(manifest, layer) {
    const layers = Array.isArray(manifest?.layers) ? manifest.layers : [];
    const bind = String(layer?.binding || '');
    const side = layer?.group === 'p1' || bind.startsWith('p1.')
      ? 'p1'
      : (layer?.group === 'p2' || bind.startsWith('p2.')
        ? 'p2'
        : (layer?.group === 'center' ? 'center' : 'global'));
    const validArt = (x) => x && x.visible !== false && x.type === 'image' && Boolean(x.asset) && x.id !== layer.id;

    if (side === 'p1') {
      const exact = layers.find(x => x.id === 'lyr_wing_p1' && validArt(x));
      if (exact) return exact;
      const grp = layers.find(x => x.group === 'p1' && !x.colorBinding && validArt(x));
      if (grp) return grp;
    } else if (side === 'p2') {
      const exact = layers.find(x => x.id === 'lyr_wing_p2' && validArt(x));
      if (exact) return exact;
      const grp = layers.find(x => x.group === 'p2' && !x.colorBinding && validArt(x));
      if (grp) return grp;
    } else if (side === 'center') {
      const exact = layers.find(x => x.id === 'lyr_center_art' && validArt(x));
      if (exact) return exact;
      const grp = layers.find(x => x.group === 'center' && !x.colorBinding && validArt(x));
      if (grp) return grp;
    }

    // Fallback for 1-Full-PNG overlays or shared background artwork
    const bgMain = layers.find(x => x.id === 'lyr_art_bg' && validArt(x));
    if (bgMain) return bgMain;
    return layers
      .filter(x => !x.colorBinding && validArt(x))
      .sort((a, b) => Number(a.z ?? 10) - Number(b.z ?? 10))[0] || null;
  }

  function computeFittedRect(wx, wy, ww, wh, nw, nh, fit) {
    if (!nw || !nh) return { rx: wx, ry: wy, rw: ww, rh: wh };
    if (fit === 'fill') return { rx: wx, ry: wy, rw: ww, rh: wh };
    const s = fit === 'cover' ? Math.max(ww / nw, wh / nh) : Math.min(ww / nw, wh / nh);
    const rw = nw * s;
    const rh = nh * s;
    return {
      rx: wx + (ww - rw) / 2,
      ry: wy + (wh - rh) / 2,
      rw,
      rh
    };
  }

  function buildEdgeFadeMask(dir, strengthPct) {
    const s = Math.max(5, Math.min(75, Number(strengthPct || 34)));
    if (dir === 'left') return `linear-gradient(90deg, transparent 0%, #000 ${s}%, #000 100%)`;
    if (dir === 'right') return `linear-gradient(90deg, #000 0%, #000 ${100 - s}%, transparent 100%)`;
    if (dir === 'both') {
      const h = Math.min(46, Math.round(s * 0.72));
      return `linear-gradient(90deg, transparent 0%, #000 ${h}%, #000 ${100 - h}%, transparent 100%)`;
    }
    return '';
  }

  class CustomOverlayRenderer {
    constructor(rootEl, opts = {}) {
      this.rootEl = rootEl;
      this.opts = opts;
      this.uid = `co_${Math.random().toString(36).slice(2, 8)}`;
      this.styleEl = null;
      this.manifest = null;
      this.state = null;
      this.lastRenderOpts = {};
      this.nodeMap = new Map();
      this.lastStructureSig = '';
      this.lastCssSig = '';
      this.prevP1Score = null;
      this.prevP2Score = null;
      this._maskRerenderTimer = null;
      if (this.rootEl) {
        this.rootEl.classList.add('co-stage-root');
        if (opts.editorMode) this.rootEl.classList.add('co-editor-mode');
      }
    }

    scheduleMaskRerender() {
      if (this._maskRerenderTimer) return;
      this._maskRerenderTimer = requestAnimationFrame(() => {
        this._maskRerenderTimer = null;
        if (this.manifest) this.render(this.manifest, this.state, this.lastRenderOpts);
      });
    }

    ensureStyleEl() {
      if (!this.styleEl) {
        this.styleEl = document.createElement('style');
        this.styleEl.id = `style-${this.uid}`;
        document.head.appendChild(this.styleEl);
      }
      return this.styleEl;
    }

    syncFontsAndCss(manifest) {
      const fonts = Array.isArray(manifest?.fonts) ? manifest.fonts : [];
      const customCss = String(manifest?.customCss || '');
      const sig = `${manifest?.id}|${manifest?.updatedAt}|${JSON.stringify(fonts)}|${customCss}`;
      if (sig === this.lastCssSig) return;
      this.lastCssSig = sig;

      const fontRules = fonts.map(f => {
        const url = resolveAssetUrl(manifest.id, f.file, manifest.updatedAt);
        const ext = String(f.file || '').split('.').pop()?.toLowerCase();
        const fmt = ext === 'woff2' ? 'woff2' : ext === 'otf' ? 'opentype' : 'truetype';
        return `@font-face { font-family: '${f.family.replace(/'/g, "\\'")}'; src: url('${url}') format('${fmt}'); font-display: swap; }`;
      }).join('\n');

      // Scope optional customCss safely to this renderer container
      const scopeSel = this.rootEl?.id ? `#${this.rootEl.id}` : '.co-stage-root';
      const scopedCss = customCss
        ? customCss.replace(/\.co-stage-root\b/g, scopeSel)
        : '';

      this.ensureStyleEl().textContent = `${fontRules}\n${scopedCss}`;
    }

    render(manifest, state, renderOpts = {}) {
      if (!this.rootEl) return;
      this.manifest = manifest || null;
      this.state = state || {};
      this.lastRenderOpts = renderOpts || {};
      const opts = { ...this.opts, ...renderOpts };

      if (!manifest || !Array.isArray(manifest.layers)) {
        this.rootEl.innerHTML = '';
        this.nodeMap.clear();
        this.lastStructureSig = '';
        return;
      }

      this.syncFontsAndCss(manifest);

      const st = state?.style || {};
      const rc = manifest?.reactiveColors || {};
      const isLive = !opts.editorMode;
      const speedFallback = st.animSpeed === 'fast' ? 240 : st.animSpeed === 'cinematic' ? 780 : 450;
      const introDur = isLive
        ? Math.max(150, Math.min(2500, Number(st.animDuration || speedFallback)))
        : Math.max(150, Math.min(2500, Number(manifest.intro?.durationMs || 480)));
      const scoreDurMs = Math.max(200, Math.min(1500, Number(st.scoreAnimDuration || 450)));
      const staggerBaseMs = Math.round(introDur * 0.25);

      this.rootEl.style.setProperty('--co-intro-dur', `${(introDur / 1000).toFixed(2)}s`);
      this.rootEl.style.setProperty('--co-intro-ease', manifest.intro?.easing || 'cubic-bezier(0.22, 1, 0.36, 1)');
      this.rootEl.style.setProperty('--co-stagger-delay', `${staggerBaseMs}ms`);
      this.rootEl.style.setProperty('--co-flash-dur', `${Math.max(0.55, (introDur / 1000) * 1.15).toFixed(2)}s`);
      this.rootEl.style.setProperty('--co-score-dur', `${(scoreDurMs / 1000).toFixed(2)}s`);

      const fillMode = String(st.fillMode || 'gradient');
      const useStyleColors = isLive && Boolean(st.customColors || st.enabled || state?.tweaks?.customColors) && fillMode !== 'theme';
      const p1GlowCol = (useStyleColors && st.p1Color1) ? st.p1Color1 : (rc.p1 || '#f97316');
      const p2GlowCol = (useStyleColors && st.p2Color1) ? st.p2Color1 : (rc.p2 || '#3b82f6');
      const centerGlowCol = (isLive && st.centerCustomColors && st.centerBorderColor)
        ? st.centerBorderColor
        : ((useStyleColors && (st.centerAccent || st.centerColor1)) ? (st.centerAccent || st.centerColor1) : (rc.center || '#facc15'));
      const bladeSlantPx = Math.max(0, Math.min(36, Number(st.bladeSlant ?? 22)));
      const mpColorMode = st.mpColor || 'fire';
      const mpGlowMap = {
        fire: 'rgba(255, 107, 26, 0.9)',
        gold: 'rgba(250, 204, 21, 0.9)',
        crimson: 'rgba(244, 31, 100, 0.9)',
        cyan: 'rgba(6, 182, 212, 0.9)',
        theme: p1GlowCol
      };

      const ebCfg = state?.eventBar || {};
      const cmCfg = state?.commentators || {};
      const ebGlowCol = (isLive && ebCfg.customColors && ebCfg.accentColor) ? ebCfg.accentColor : centerGlowCol;
      const cmGlowCol = (isLive && cmCfg.customColors && cmCfg.accentColor) ? cmCfg.accentColor : centerGlowCol;

      this.rootEl.style.setProperty('--co-p1-glow', p1GlowCol);
      this.rootEl.style.setProperty('--co-p2-glow', p2GlowCol);
      this.rootEl.style.setProperty('--co-center-glow', centerGlowCol);
      this.rootEl.style.setProperty('--co-eb-glow', ebGlowCol);
      this.rootEl.style.setProperty('--co-cm-glow', cmGlowCol);
      this.rootEl.style.setProperty('--co-blade-slant', `${Math.max(6, Math.round(bladeSlantPx * 0.65))}px`);
      this.rootEl.style.setProperty('--co-mp-glow', mpGlowMap[mpColorMode] || mpGlowMap.fire);

      if (isLive) {
        this.rootEl.dataset.fxGlow = st.glow || 'subtle';
        this.rootEl.dataset.fxSheen = st.sheen || 'off';
        this.rootEl.dataset.fxBorder = st.animBorder || 'off';
        this.rootEl.dataset.fxTexture = st.texture || 'none';
        this.rootEl.dataset.entryAnim = st.entryAnim || 'split-wings';
        if (st.centerGlow && st.centerGlow !== 'theme') this.rootEl.dataset.centerGlow = st.centerGlow;
        else delete this.rootEl.dataset.centerGlow;
      } else {
        delete this.rootEl.dataset.fxGlow;
        delete this.rootEl.dataset.fxSheen;
        delete this.rootEl.dataset.fxBorder;
        delete this.rootEl.dataset.fxTexture;
        delete this.rootEl.dataset.entryAnim;
        delete this.rootEl.dataset.centerGlow;
      }

      const layers = manifest.layers;
      const isLowerGroup = (g) => g === 'eventbar' || g === 'commentators';
      const structSig = layers.map(l => `${l.id}:${l.type}:${isLowerGroup(l.group) ? 'L' : 'H'}`).join('|');
      if (structSig !== this.lastStructureSig) {
        this.lastStructureSig = structSig;
        this.rootEl.innerHTML = '';
        this.nodeMap.clear();
        const hudHost = document.createElement('div');
        hudHost.className = 'co-hud-group';
        const lowerHost = document.createElement('div');
        lowerHost.className = 'co-lower-group';
        this.rootEl.appendChild(hudHost);
        this.rootEl.appendChild(lowerHost);
        for (const l of layers) {
          const el = document.createElement('div');
          el.className = 'co-layer';
          el.dataset.layerId = l.id;
          el.dataset.type = l.type;
          const inner = document.createElement('div');
          inner.className = 'co-layer-inner';
          el.appendChild(inner);
          (isLowerGroup(l.group) ? lowerHost : hudHost).appendChild(el);
          this.nodeMap.set(l.id, { el, inner, lastMediaUrl: '', lastFlagHtml: '' });
        }
      }

      const conds = computeConditions(state, opts);
      const selectedId = opts.selectedLayerId || '';
      const rev = manifest.updatedAt || 0;

      // Detect score changes & direction for live score micro-animations (OBS mode)
      const curS1 = Number(state?.p1?.score ?? 0);
      const curS2 = Number(state?.p2?.score ?? 0);
      const p1Changed = isLive && this.prevP1Score !== null && curS1 !== this.prevP1Score;
      const p2Changed = isLive && this.prevP2Score !== null && curS2 !== this.prevP2Score;
      const p1Dir = this.prevP1Score !== null && curS1 < this.prevP1Score ? 'down' : 'up';
      const p2Dir = this.prevP2Score !== null && curS2 < this.prevP2Score ? 'down' : 'up';
      this.prevP1Score = curS1;
      this.prevP2Score = curS2;

      // Pre-compute multi-piece artwork hierarchy & anchor metrics per group
      const artVisible = layers.filter(x => x.visible !== false && ((x.type === 'image' && x.asset) || x.type === 'shape') && !/matchPoint/i.test(x.condition || ''));
      const p1Arts = artVisible.filter(x => x.group === 'p1');
      const p2Arts = artVisible.filter(x => x.group === 'p2');
      const minP1ArtZ = p1Arts.length ? Math.min(...p1Arts.map(x => Number(x.z ?? 10))) : 10;
      const minP2ArtZ = p2Arts.length ? Math.min(...p2Arts.map(x => Number(x.z ?? 10))) : 10;

      const compactWingLayers = layers.filter(x => x.visible !== false && (x.group === 'p1' || x.group === 'p2') && Number(x.h || 0) <= 220 && !/matchPoint/i.test(x.condition || ''));
      const minWingY = compactWingLayers.length ? Math.min(...compactWingLayers.map(x => Number(x.y || 0))) : 0;

      const centerVisible = layers.filter(x => x.visible !== false && x.group === 'center');
      const minCenterY = centerVisible.length ? Math.min(...centerVisible.map(x => Number(x.y || 0))) : 0;
      const centerArtRef = centerVisible.find(x => (x.type === 'image' && x.asset) || x.type === 'shape') || centerVisible[0] || null;
      const baseCenterW = Math.max(40, Number(centerArtRef?.w || 220));
      const baseCenterH = Math.max(20, Number(centerArtRef?.h || 36));

      // Lower-Third Custom Plate Anchors & Studio Controls (Event Bar + Commentators + Auto-Stacking!)
      const computeGroupBounds = (grpName) => {
        const list = layers.filter(x => x.visible !== false && x.group === grpName && !((x.type === 'image' || x.type === 'video') && !x.asset));
        if (!list.length) return null;
        const minX = Math.min(...list.map(x => Number(x.x || 0)));
        const maxX = Math.max(...list.map(x => Number(x.x || 0) + Number(x.w || 0)));
        const minY = Math.min(...list.map(x => Number(x.y || 0)));
        const maxY = Math.max(...list.map(x => Number(x.y || 0) + Number(x.h || 0)));
        return { minX, maxX, minY, maxY, cx: (minX + maxX) / 2, w: Math.max(40, maxX - minX), h: Math.max(20, maxY - minY) };
      };
      const ebBounds = computeGroupBounds('eventbar');
      const cmBounds = computeGroupBounds('commentators');
      const ebScale = isLive ? (Math.max(50, Math.min(200, Number(ebCfg.scale ?? 100))) / 100) : 1;
      const ebOffX = isLive ? Number(ebCfg.offsetX || 0) : 0;
      const ebOffY = isLive ? Number(ebCfg.offsetY || 0) : 0;
      const ebWidthOverride = isLive ? Number(ebCfg.width || 0) : 0;
      const ebOpacityMult = isLive ? (Math.max(15, Math.min(100, Number(ebCfg.opacity ?? 100))) / 100) : 1;
      const ebLogoScale = isLive ? (Math.max(50, Math.min(200, Number(ebCfg.logoScale ?? 100))) / 100) : 1;
      const ebCustomCols = isLive && Boolean(ebCfg.customColors);

      const cmScale = isLive ? (Math.max(50, Math.min(200, Number(cmCfg.scale ?? 100))) / 100) : 1;
      const cmOffX = isLive ? Number(cmCfg.offsetX || 0) : 0;
      const cmOffY = isLive ? Number(cmCfg.offsetY || 0) : 0;
      const cmWidthOverride = isLive ? Number(cmCfg.width || 0) : 0;
      const cmOpacityMult = isLive ? (Math.max(15, Math.min(100, Number(cmCfg.opacity ?? 100))) / 100) : 1;
      const cmCustomCols = isLive && Boolean(cmCfg.customColors);

      // Zero-Overlap Anti-Collision between Custom Event Bar & Custom Commentators (mirrors index.html 6C!)
      const bothLowerActive = isLive && Boolean(conds['match.showEventBar']) && Boolean(conds['match.showCommentators']) && Boolean(ebBounds) && Boolean(cmBounds);
      const antiOverlapMode = cmCfg.antiOverlap || 'auto-stack';
      let cmAutoStackLiftY = 0;
      let ebSideShiftX = 0;
      let cmSideShiftX = 0;
      if (bothLowerActive) {
        const ebTopEff = (ebBounds.maxY - ebBounds.h * ebScale) - ebOffY;
        const ebBotEff = ebBounds.maxY - ebOffY;
        const cmTopEff = (cmBounds.maxY - cmBounds.h * cmScale) - cmOffY;
        const cmBotEff = cmBounds.maxY - cmOffY;
        const ebLeftEff = ebBounds.cx - (ebBounds.w * ebScale) / 2 + ebOffX;
        const ebRightEff = ebBounds.cx + (ebBounds.w * ebScale) / 2 + ebOffX;
        const cmLeftEff = cmBounds.cx - (cmBounds.w * cmScale) / 2 + cmOffX;
        const cmRightEff = cmBounds.cx + (cmBounds.w * cmScale) / 2 + cmOffX;
        const overlapsX = cmLeftEff < ebRightEff + 12 && cmRightEff > ebLeftEff - 12;
        const overlapsY = cmTopEff < ebBotEff + 10 && cmBotEff > ebTopEff - 10;
        if (antiOverlapMode === 'auto-stack' && overlapsX && overlapsY) {
          cmAutoStackLiftY = Math.max(0, Math.round((cmBotEff - ebTopEff) + 14));
        } else if (antiOverlapMode === 'side-by-side' && overlapsX && overlapsY) {
          const halfGap = Math.round((ebBounds.w * ebScale + cmBounds.w * cmScale) / 4 + 28);
          ebSideShiftX = -Math.min(460, halfGap);
          cmSideShiftX = Math.min(460, halfGap);
        }
      }

      const wingSpread = isLive ? Number(state?.tweaks?.wingSpread || 0) : 0;
      const barHeightPx = isLive ? Number(st.barHeight || 0) : 0;
      const barHFactor = barHeightPx >= 30 ? Math.max(0.55, Math.min(1.85, barHeightPx / 48)) : 1;

      const cScale = isLive ? (Math.max(50, Math.min(260, Number(st.centerScale ?? 100))) / 100) : 1;
      const cFontScale = isLive ? (Math.max(60, Math.min(220, Number(st.centerFontSize ?? 100))) / 100) : 1;
      const cWidthOverride = isLive ? Number(st.centerWidth || 0) : 0;
      const cHeightOverride = isLive ? Number(st.centerHeight || 0) : 0;
      const cPadXOverride = isLive ? Number(st.centerPadX ?? -1) : -1;
      const cOffX = isLive ? Number(st.centerOffsetX || 0) : 0;
      const cOffY = isLive ? Number(st.centerOffsetY || 0) : 0;
      const cOpacityMult = isLive ? (Math.max(15, Math.min(100, Number(st.centerOpacity ?? 100))) / 100) : 1;
      const cStyle = isLive && st.centerStyle && st.centerStyle !== 'theme' ? st.centerStyle : '';
      const cRadiusOverride = isLive ? Number(st.centerRadius ?? -1) : -1;
      const cBorderWOverride = isLive ? Number(st.centerBorderW ?? -1) : -1;
      const cLayout = isLive && st.centerLayout && st.centerLayout !== 'theme' ? st.centerLayout : '';
      const cCustomCols = isLive && Boolean(st.centerCustomColors);
      const cBgAlphaPct = Math.max(0, Math.min(100, Number(st.centerBgAlpha ?? 94)));

      const globalShape = isLive && st.shape && st.shape !== 'theme' ? st.shape : '';
      const globalBorder = isLive && st.borderStyle && st.borderStyle !== 'theme' ? st.borderStyle : '';
      const styleFlagMode = isLive && st.flagStyle && st.flagStyle !== 'theme' ? st.flagStyle : 'theme';
      const mpStyleMode = isLive ? (st.mpStyle || 'side-peek') : 'side-peek';
      const activeScoreAnim = isLive ? (st.scoreAnim || 'pop') : 'pop';

      const bgAlphaPct = Math.max(0, Math.min(100, Number(st.bgAlpha ?? 94)));
      const isTransparentSurface = useStyleColors && (fillMode === 'transparent' || bgAlphaPct === 0);

      // Native-preset group offsets (layoutPos) + per-piece live color overrides (tweaks.customPieceColorsJson)
      const lp = (isLive && state?.layoutPos && typeof state.layoutPos === 'object') ? state.layoutPos : {};
      const lpP1X = Number(lp.p1WingX || 0);
      const lpP1Y = Number(lp.p1WingY || 0);
      const lpP2X = Number(lp.p2WingX || 0);
      const lpP2Y = Number(lp.p2WingY || 0);
      const lpCtrX = Number(lp.centerX || 0);
      const lpCtrY = Number(lp.centerY || 0);
      const lpP1MpX = Number(lp.p1MpX || 0);
      const lpP1MpY = Number(lp.p1MpY || 0);
      const lpP2MpX = Number(lp.p2MpX || 0);
      const lpP2MpY = Number(lp.p2MpY || 0);
      let pieceOverrides = null;
      if (isLive && state?.tweaks?.customPieceColorsJson) {
        try {
          const parsed = JSON.parse(String(state.tweaks.customPieceColorsJson));
          if (parsed && typeof parsed === 'object') pieceOverrides = parsed;
        } catch {}
      }

      const hexToRgba = (hex, a01) => {
        const h = String(hex || '#141824').replace('#', '').trim();
        const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0');
        const r = parseInt(full.slice(0, 2), 16) || 0;
        const g = parseInt(full.slice(2, 4), 16) || 0;
        const b = parseInt(full.slice(4, 6), 16) || 0;
        return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, a01)).toFixed(2)})`;
      };

      const computeLayerRect = (lyr) => {
        const grp = lyr.group || 'global';
        const sDx = grp === 'p1' ? -wingSpread : grp === 'p2' ? wingSpread : 0;
        let x = Number(lyr.x || 0) + sDx;
        let y = Number(lyr.y || 0);
        let w = Number(lyr.w || 0);
        let h = Number(lyr.h || 0);

        if (isLive && barHFactor !== 1 && (grp === 'p1' || grp === 'p2') && h <= 220 && !/matchPoint/i.test(lyr.condition || '')) {
          y = Math.round(minWingY + (y - minWingY) * barHFactor);
          h = Math.max(12, Math.round(h * barHFactor));
        }

        if (isLive && grp === 'center') {
          if (cWidthOverride > 0 && baseCenterW > 0) {
            const wr = cWidthOverride / baseCenterW;
            w = Math.max(24, Math.round(w * wr));
            x = Math.round(960 + (x - 960) * wr);
          }
          if (cHeightOverride > 0 && baseCenterH > 0) {
            const hr = cHeightOverride / baseCenterH;
            h = Math.max(14, Math.round(h * hr));
            y = Math.round(minCenterY + (y - minCenterY) * hr);
          }
          if (cScale !== 1) {
            x = Math.round(960 + (x - 960) * cScale);
            y = Math.round(minCenterY + (y - minCenterY) * cScale);
            w = Math.max(12, Math.round(w * cScale));
            h = Math.max(12, Math.round(h * cScale));
          }
          x += cOffX;
          y += cOffY;
        }

        if (isLive && grp === 'eventbar' && ebBounds) {
          if (ebWidthOverride >= 160 && ebBounds.w > 0) {
            const wr = ebWidthOverride / ebBounds.w;
            w = Math.max(24, Math.round(w * wr));
            x = Math.round(ebBounds.cx + (x - ebBounds.cx) * wr);
          }
          if (ebScale !== 1) {
            x = Math.round(ebBounds.cx + (x - ebBounds.cx) * ebScale);
            y = Math.round(ebBounds.maxY + (y - ebBounds.maxY) * ebScale);
            w = Math.max(12, Math.round(w * ebScale));
            h = Math.max(12, Math.round(h * ebScale));
          }
          if (lyr.type === 'media' && lyr.binding === 'eventBar.logo' && ebLogoScale !== 1) {
            const lcx = x + w / 2;
            const lcy = y + h / 2;
            w = Math.max(16, Math.round(w * ebLogoScale));
            h = Math.max(16, Math.round(h * ebLogoScale));
            x = Math.round(lcx - w / 2);
            y = Math.round(lcy - h / 2);
          }
          x += ebOffX + ebSideShiftX;
          y -= ebOffY;
        }

        if (isLive && grp === 'commentators' && cmBounds) {
          if (cmWidthOverride >= 180 && cmBounds.w > 0) {
            const wr = cmWidthOverride / cmBounds.w;
            w = Math.max(24, Math.round(w * wr));
            x = Math.round(cmBounds.cx + (x - cmBounds.cx) * wr);
          }
          if (cmScale !== 1) {
            x = Math.round(cmBounds.cx + (x - cmBounds.cx) * cmScale);
            y = Math.round(cmBounds.maxY + (y - cmBounds.maxY) * cmScale);
            w = Math.max(12, Math.round(w * cmScale));
            h = Math.max(12, Math.round(h * cmScale));
          }
          x += cmOffX + cmSideShiftX;
          y -= (cmOffY + cmAutoStackLiftY);
        }

        if (isLive && lyr.type === 'flag') {
          const reqFW = Number(st.flagWidth ?? 62);
          if (Number.isFinite(reqFW) && reqFW > 0 && reqFW !== 62) {
            const fSide = (lyr.binding || '').startsWith('p2') || grp === 'p2' ? 'p2' : 'p1';
            const newW = Math.max(24, Math.round(w * (Math.max(40, Math.min(140, reqFW)) / 62)));
            if (fSide === 'p2') x = Math.round(x + (w - newW));
            w = newW;
          }
        }

        // Apply Marcadores interactive drag group offsets (1:1 parity with native presets!)
        if (isLive) {
          if (grp === 'p1') {
            x += lpP1X;
            y += lpP1Y;
            if (lyr.condition === 'p1.matchPoint') {
              x += lpP1MpX;
              y += lpP1MpY;
            }
          } else if (grp === 'p2') {
            x += lpP2X;
            y += lpP2Y;
            if (lyr.condition === 'p2.matchPoint') {
              x += lpP2MpX;
              y += lpP2MpY;
            }
          } else if (grp === 'center' || (grp === 'global' && Number(lyr.w || 0) < 1500)) {
            x += lpCtrX;
            y += lpCtrY;
          }
        }
        return { x, y, w, h };
      };

      for (const l of layers) {
        const rec = this.nodeMap.get(l.id);
        if (!rec) continue;
        const { el, inner } = rec;

        el.dataset.anim = l.animIn || 'none';
        el.dataset.group = l.group || 'global';
        el.classList.toggle('co-locked', Boolean(l.locked));

        // Choreography delay (honors Style Studio introStagger on live/preview, Studio animDelay in editor!)
        if (isLive) {
          let delayMs = 0;
          if (st.introStagger !== false) {
            if (l.group === 'center') delayMs = 0;
            else if (l.type === 'image' || l.type === 'shape' || l.type === 'video') delayMs = staggerBaseMs;
            else delayMs = staggerBaseMs + 45;
          }
          el.style.setProperty('--co-delay', `${delayMs}ms`);
        } else {
          el.style.setProperty('--co-delay', `${Number(l.animDelay || 0)}ms`);
        }

        const isMpLayer = l.condition === 'p1.matchPoint' || l.condition === 'p2.matchPoint';
        const mpHiddenByStyle = isLive && isMpLayer && mpStyleMode === 'score-glow';
        const condMet = l.visible !== false && !mpHiddenByStyle && (conds[l.condition || 'always'] !== false);
        if (opts.editorMode) {
          el.classList.toggle('co-cond-hidden', l.visible === false);
          el.classList.toggle('co-cond-dimmed', l.visible !== false && !condMet);
        } else {
          el.classList.toggle('co-cond-hidden', !condMet);
          el.classList.remove('co-cond-dimmed');
        }

        // Geometry & Transforms (honors Wing Spread, Bar Height, Center Plate geometry, Flag Width!)
        const rect = computeLayerRect(l);
        const fx = rect.x;
        const fy = rect.y;
        const fw = rect.w;
        const fh = rect.h;
        el.style.left = `${fx}px`;
        el.style.top = `${fy}px`;
        el.style.width = `${fw}px`;
        el.style.height = `${fh}px`;
        el.style.zIndex = String(l.z ?? 10);

        const tfParts = [];
        if (l.rotate) tfParts.push(`rotate(${l.rotate}deg)`);
        const isCompactWingArt = (l.type === 'image' || l.type === 'shape') && (l.group === 'p1' || l.group === 'p2') && Number(l.h || 0) <= 220;
        const shapeSkew = (isLive && globalShape === 'skew' && isCompactWingArt) ? (l.group === 'p1' ? -10 : 10) : 0;
        const effSkew = Number(l.skewX || 0) + shapeSkew;
        if (effSkew) tfParts.push(`skewX(${effSkew}deg)`);
        const tfCss = tfParts.length ? tfParts.join(' ') : 'none';

        // Photoshop-style Wing Alpha Clipping Mask OR Vector Round-Orb Hole Puncher (SVG <mask>)
        let outerMaskApplied = false;
        if (l.clipToWing && (l.type === 'flag' || l.type === 'media' || l.type === 'shape')) {
          const srcArt = findClipSourceLayer(manifest, l);
          if (srcArt) {
            const artUrl = resolveAssetUrl(manifest.id, srcArt.asset, rev);
            const meta = ensureImageMeta(artUrl, () => this.scheduleMaskRerender());
            if (meta && meta.nw > 0 && meta.nh > 0) {
              const artRect = computeLayerRect(srcArt);
              const { rx, ry, rw, rh } = computeFittedRect(artRect.x, artRect.y, artRect.w, artRect.h, meta.nw, meta.nh, srcArt.objectFit || 'contain');
              const maskInfo = getProcessedMask(artUrl, meta, Boolean(srcArt.flipX), Number(l.clipInset || 0), rw, rh);
              const posX = (rx - maskInfo.padX) - fx;
              const posY = (ry - maskInfo.padY) - fy;
              const mUrlCss = `url("${maskInfo.maskUrl}")`;
              const mPosCss = `${posX.toFixed(2)}px ${posY.toFixed(2)}px`;
              const mSizeCss = `${maskInfo.maskW.toFixed(2)}px ${maskInfo.maskH.toFixed(2)}px`;
              el.style.webkitMaskImage = mUrlCss;
              el.style.maskImage = mUrlCss;
              el.style.webkitMaskPosition = mPosCss;
              el.style.maskPosition = mPosCss;
              el.style.webkitMaskSize = mSizeCss;
              el.style.maskSize = mSizeCss;
              el.style.webkitMaskRepeat = 'no-repeat';
              el.style.maskRepeat = 'no-repeat';
              outerMaskApplied = true;
            }
          }
        } else if (l.cutouts?.enabled && (l.type === 'image' || l.type === 'video' || l.type === 'shape')) {
          const shiftX = fx - Number(l.x || 0);
          const shiftY = fy - Number(l.y || 0);
          const effCutouts = (isLive && (shiftX || shiftY))
            ? { ...l.cutouts, cx: Number(l.cutouts.cx || 0) + shiftX, cy: Number(l.cutouts.cy || 0) + shiftY }
            : l.cutouts;
          const punchUrl = buildCutoutsSvgMaskUrl(effCutouts, fx, fy, fw, fh);
          if (punchUrl) {
            el.style.webkitMaskImage = punchUrl;
            el.style.maskImage = punchUrl;
            el.style.webkitMaskPosition = '0 0';
            el.style.maskPosition = '0 0';
            el.style.webkitMaskSize = '100% 100%';
            el.style.maskSize = '100% 100%';
            el.style.webkitMaskRepeat = 'no-repeat';
            el.style.maskRepeat = 'no-repeat';
            outerMaskApplied = true;
          }
        }
        if (!outerMaskApplied) {
          el.style.webkitMaskImage = '';
          el.style.maskImage = '';
          el.style.webkitMaskPosition = '';
          el.style.maskPosition = '';
          el.style.webkitMaskSize = '';
          el.style.maskSize = '';
          el.style.webkitMaskRepeat = '';
          el.style.maskRepeat = '';
          el.style.transform = tfCss;
          inner.style.transform = '';
        } else {
          // Keep outer masked box axis-aligned to stage so wing silhouette / round orb holes NEVER skew!
          el.style.transform = 'none';
          inner.style.transform = tfCss === 'none' ? '' : tfCss;
        }

        // Resolve effective Style Studio role for this layer (honors explicit bindings + smart auto-mapping + Independent Center/EventBar/Casters Colors!)
        const resolveEffectiveRole = (layer) => {
          const b = layer.colorBinding || '';
          if (cCustomCols && layer.group === 'center') return 'center_custom';
          if (ebCustomCols && layer.group === 'eventbar') return 'eb_custom';
          if (cmCustomCols && layer.group === 'commentators') return 'cm_custom';
          if (b === 'lock') return 'lock';
          if (b && b !== 'custom') return b;
          if (!useStyleColors) return b;
          if (layer.group === 'p1') return (p1Arts.length >= 2 && Number(layer.z ?? 10) <= minP1ArtZ) ? 'bg' : 'p1';
          if (layer.group === 'p2') return (p2Arts.length >= 2 && Number(layer.z ?? 10) <= minP2ArtZ) ? 'bg' : 'p2';
          if (layer.group === 'center') return 'center';
          if (layer.group === 'eventbar' || layer.group === 'commentators') return 'bg';
          if (layer.group === 'global') return 'bg';
          return '';
        };

        const effRole = (l.type === 'image' || l.type === 'shape') ? resolveEffectiveRole(l) : '';
        const pieceOvVal = (pieceOverrides && typeof pieceOverrides[l.id] === 'string') ? pieceOverrides[l.id].trim() : '';
        const hasPieceHex = /^#[0-9a-f]{6}$/i.test(pieceOvVal);
        const hasPieceOrig = pieceOvVal === 'orig';
        const isStyleOverridingImg = (hasPieceHex || useStyleColors || (cCustomCols && l.group === 'center') || (ebCustomCols && l.group === 'eventbar') || (cmCustomCols && l.group === 'commentators')) && l.type === 'image' && Boolean(l.asset) && (hasPieceHex || (effRole !== 'lock' && Boolean(effRole)));

        // Compute effective opacity (honors Plate Opacity, Center Opacity, Event Bar / Casters Opacity, Flag Opacity!)
        let finalOpacity = (l.opacity ?? 100) / 100;
        if (hasPieceHex || hasPieceOrig) {
          // Explicit per-piece live color/original override stays visible even if surface is transparent
        } else if (effRole === 'center_custom') {
          finalOpacity = cBgAlphaPct === 0 ? 0 : (finalOpacity * (cBgAlphaPct / 100));
        } else if (effRole !== 'eb_custom' && effRole !== 'cm_custom' && useStyleColors && (effRole === 'bg' || ((effRole === 'p1_2' || effRole === 'p2_2') && (fillMode === 'solid' || fillMode === 'transparent')))) {
          const surfAlpha = fillMode === 'glass' ? Math.min(0.84, Math.max(0.22, bgAlphaPct / 100)) : (bgAlphaPct / 100);
          finalOpacity = isTransparentSurface ? 0 : (finalOpacity * surfAlpha);
        }
        if (isLive && l.group === 'center') {
          finalOpacity *= cOpacityMult;
          if (cStyle === 'floating' && (l.type === 'image' || l.type === 'shape')) finalOpacity = 0;
        }
        if (isLive && l.group === 'eventbar') finalOpacity *= ebOpacityMult;
        if (isLive && l.group === 'commentators') finalOpacity *= cmOpacityMult;
        if (isLive && l.type === 'flag') {
          finalOpacity *= (Math.max(25, Math.min(100, Number(st.flagOpacity ?? 100))) / 100);
        }
        el.style.opacity = Math.max(0, Math.min(1, finalOpacity)).toFixed(3);

        // Filter pipeline: Hue/Sat/Bright + Drop Shadow + Global Border Neon/Bold rim on compact artwork
        const filterParts = [];
        if ((l.type === 'image' || l.type === 'video') && !isStyleOverridingImg) {
          if (Number(l.hueRotate || 0) !== 0) filterParts.push(`hue-rotate(${Number(l.hueRotate)}deg)`);
          if (l.saturate !== undefined && Number(l.saturate) !== 100) filterParts.push(`saturate(${Number(l.saturate)}%)`);
          if (l.brightness !== undefined && Number(l.brightness) !== 100) filterParts.push(`brightness(${Number(l.brightness)}%)`);
        }
        if (l.shadow && (l.type === 'image' || l.type === 'video' || l.type === 'flag' || l.type === 'media')) {
          filterParts.push(`drop-shadow(${l.shadow})`);
        }
        if (isLive && l.type === 'image' && Number(l.h || 0) <= 220 && (globalBorder === 'neon' || globalBorder === 'bold')) {
          const rimCol = l.group === 'p1' ? p1GlowCol : l.group === 'p2' ? p2GlowCol : centerGlowCol;
          if (globalBorder === 'neon') {
            filterParts.push(`drop-shadow(0 0 2px ${rimCol})`, `drop-shadow(0 0 9px ${rimCol})`);
          } else {
            filterParts.push(`drop-shadow(0 0 2px rgba(255,255,255,0.85))`);
          }
        }
        el.style.filter = filterParts.join(' ');
        el.style.mixBlendMode = l.blendMode || 'normal';

        // Inner radius & clipPath (honors Global Shape, Center Plate Style/Radius, Flag Integration Style!)
        let effRadius = l.borderRadius ? `${l.borderRadius}px` : '';
        let effClip = l.clipPath || '';

        if (isLive && (l.type === 'image' || l.type === 'shape') && Number(l.h || 0) <= 220 && l.group !== 'eventbar' && l.group !== 'commentators') {
          if (l.group === 'center' && cStyle) {
            if (cStyle === 'pill') { effClip = 'none'; effRadius = '0 0 14px 14px'; }
            else if (cStyle === 'flat' || cStyle === 'floating') { effClip = 'none'; effRadius = '0px'; }
            else {
              const cp = resolveShapeClipPath(cStyle, 'center', bladeSlantPx);
              if (cp) { effClip = cp; effRadius = '0px'; }
            }
          } else if (globalShape) {
            if (globalShape === 'rounded') { effClip = 'none'; effRadius = '12px'; }
            else if (globalShape === 'flat') { effClip = 'none'; effRadius = '0px'; }
            else if (globalShape !== 'skew') {
              const sp = resolveShapeClipPath(globalShape, l.group || 'global', bladeSlantPx);
              if (sp) { effClip = sp; effRadius = '0px'; }
            }
          }
          if (l.group === 'center' && cRadiusOverride >= 0) {
            effClip = '';
            effRadius = `${Math.round(cRadiusOverride)}px`;
          }
        } else if (isLive && l.type === 'flag' && styleFlagMode !== 'theme') {
          if (styleFlagMode === 'fade-blend') {
            effRadius = '';
            // Preserve custom wing polygons, but clear circle/ellipse clip presets so Fade Blend melts cleanly edge-to-edge!
            if (effClip && !/^polygon\(/i.test(effClip.trim())) effClip = '';
          } else {
            // blade-twt, twt-code, split-dual, bezel, classic provide their own geometry
            effClip = '';
            effRadius = '';
          }
        }

        inner.style.borderRadius = effRadius;
        inner.style.clipPath = effClip;

        // Custom uploaded PNG alpha mask (applied on inner so it stacks cleanly with Wing Clip + Polygon + Edge Fade!)
        let customMaskApplied = false;
        if (l.maskAsset && (l.type === 'flag' || l.type === 'media')) {
          const rawMaskUrl = resolveAssetUrl(manifest.id, l.maskAsset, rev);
          let finalMaskUrl = rawMaskUrl;
          if (l.maskFlipX) {
            const mMeta = ensureImageMeta(rawMaskUrl, () => this.scheduleMaskRerender());
            if (mMeta && mMeta.nw > 0) {
              finalMaskUrl = getProcessedMask(rawMaskUrl, mMeta, true, 0, fw, fh).maskUrl;
            }
          }
          const mCss = `url("${finalMaskUrl}")`;
          inner.style.webkitMaskImage = mCss;
          inner.style.maskImage = mCss;
          inner.style.webkitMaskSize = '100% 100%';
          inner.style.maskSize = '100% 100%';
          inner.style.webkitMaskRepeat = 'no-repeat';
          inner.style.maskRepeat = 'no-repeat';
          inner.style.webkitMaskPosition = 'center';
          inner.style.maskPosition = 'center';
          customMaskApplied = true;
        }
        if (!customMaskApplied) {
          inner.style.webkitMaskImage = '';
          inner.style.maskImage = '';
          inner.style.webkitMaskSize = '';
          inner.style.maskSize = '';
          inner.style.webkitMaskRepeat = '';
          inner.style.maskRepeat = '';
          inner.style.webkitMaskPosition = '';
          inner.style.maskPosition = '';
        }

        const resolveReactiveBg = (layer) => {
          const role = resolveEffectiveRole(layer);
          if (role === 'lock') return '';
          if (role === 'center_custom') {
            const cp1 = st.centerColor1 || '#1b1f2e';
            const cp2 = st.centerColor2 || '#0c0e16';
            if (cBgAlphaPct === 0) return 'transparent';
            return cp1 === cp2 ? cp1 : `linear-gradient(180deg, ${cp1}, ${cp2})`;
          }
          if (role === 'eb_custom') {
            const e1 = ebCfg.bgColor1 || '#10141f';
            const e2 = ebCfg.bgColor2 || '#07090f';
            return e1 === e2 ? e1 : `linear-gradient(180deg, ${e1}, ${e2})`;
          }
          if (role === 'cm_custom') {
            const m1 = cmCfg.bgColor1 || '#10141f';
            const m2 = cmCfg.bgColor2 || '#07090f';
            return m1 === m2 ? m1 : `linear-gradient(180deg, ${m1}, ${m2})`;
          }
          const ang = Number(st.bgAngle ?? 165);
          const bg1 = st.bgColor1 || st.bgColorA || '#141824';
          const bg2 = st.bgColor2 || st.bgColorB || bg1;
          const p1a = st.p1Color1 || st.p1a || '';
          const p1b = st.p1Color2 || st.p1b || '';
          const p2a = st.p2Color1 || st.p2a || '';
          const p2b = st.p2Color2 || st.p2b || '';
          const cBg1 = st.centerColor1 || bg1;
          const cBg2 = st.centerColor2 || cBg1;
          const cAcc = st.centerAccent || st.cacc || '';
          const isSolid = fillMode === 'solid';
          const isMetallic = fillMode === 'metallic';
          const surfaceVal = isTransparentSurface
            ? 'transparent'
            : isMetallic
              ? `linear-gradient(${ang}deg, ${bg1} 0%, ${bg2} 24%, ${bg1} 48%, ${bg2} 74%, ${bg1} 100%)`
              : (isSolid || bg2 === bg1 ? bg1 : `linear-gradient(${ang}deg, ${bg1}, ${bg2})`);

          if (role === 'bg') {
            if (useStyleColors) return surfaceVal;
            return rc.bg || layer.tintColor || '#141824';
          }
          if (role === 'p1') {
            if (useStyleColors && p1a) {
              if (isMetallic) return `linear-gradient(135deg, ${p1b || p1a} 0%, ${p1a} 48%, ${p1b || p1a} 100%)`;
              return (!isSolid && p1b && p1b !== p1a) ? `linear-gradient(135deg, ${p1a}, ${p1b})` : p1a;
            }
            return rc.p1 || layer.tintColor || '#f97316';
          }
          if (role === 'p1_2') {
            if (useStyleColors) return isSolid ? surfaceVal : (p1b || surfaceVal);
            return rc.p1_2 || layer.tintColor || '#1e293b';
          }
          if (role === 'p2') {
            if (useStyleColors && p2a) {
              if (isMetallic) return `linear-gradient(135deg, ${p2b || p2a} 0%, ${p2a} 48%, ${p2b || p2a} 100%)`;
              return (!isSolid && p2b && p2b !== p2a) ? `linear-gradient(135deg, ${p2a}, ${p2b})` : p2a;
            }
            return rc.p2 || layer.tintColor || '#3b82f6';
          }
          if (role === 'p2_2') {
            if (useStyleColors) return isSolid ? surfaceVal : (p2b || surfaceVal);
            return rc.p2_2 || layer.tintColor || '#1e293b';
          }
          if (role === 'center') {
            if (useStyleColors && (cAcc || cBg1)) {
              if (isSolid) return cAcc || cBg1;
              if (isMetallic) return `linear-gradient(160deg, ${cBg1} 0%, ${cAcc || cBg2} 50%, ${cBg1} 100%)`;
              return (cAcc && cBg2 && cBg2 !== cAcc) ? `linear-gradient(135deg, ${cAcc}, ${cBg2})` : (cAcc || cBg1);
            }
            return rc.center || layer.tintColor || '#facc15';
          }
          if (role === 'custom') {
            return layer.tintColor || layer.bgColor || '#f97316';
          }
          return layer.tintColor || '';
        };

        if (l.type === 'shape') {
          const boundBg = effRole && effRole !== 'lock' ? resolveReactiveBg(l) : '';
          inner.style.background = hasPieceHex
            ? pieceOvVal
            : hasPieceOrig
              ? (l.bgColor || 'transparent')
              : (isTransparentSurface ? 'transparent' : (boundBg || l.bgColor || 'transparent'));

          let bWidth = Number(l.borderWidth || 0);
          let bCol = l.borderColor || '#fff';
          if (isLive && globalBorder) {
            if (globalBorder === 'none') bWidth = 0;
            else if (globalBorder === 'thin') bWidth = 1;
            else if (globalBorder === 'bold') bWidth = 3;
            else if (globalBorder === 'neon') {
              bWidth = 2;
              bCol = l.group === 'p1' ? p1GlowCol : l.group === 'p2' ? p2GlowCol : centerGlowCol;
            }
          }
          if (isLive && l.group === 'center') {
            if (cBorderWOverride === 0) bWidth = 0;
            else if (cBorderWOverride > 0) bWidth = Math.round(cBorderWOverride);
            if (cCustomCols && st.centerBorderColor) bCol = st.centerBorderColor;
          }
          if (useStyleColors && fillMode === 'glass') {
            const gBlur = Math.max(4, Math.min(28, Number(st.glassBlur ?? 14)));
            const gBordA = Math.max(0, Math.min(60, Number(st.glassBorder ?? 22))) / 100;
            inner.style.backdropFilter = `blur(${gBlur}px)`;
            inner.style.border = bWidth > 0 ? `${bWidth}px solid ${bCol}` : `1px solid rgba(255,255,255,${gBordA.toFixed(2)})`;
          } else {
            inner.style.backdropFilter = (isTransparentSurface || !l.backdropBlur) ? '' : `blur(${l.backdropBlur}px)`;
            inner.style.border = (isTransparentSurface || !bWidth) ? 'none' : `${bWidth}px solid ${bCol}`;
          }
          inner.style.boxShadow = isTransparentSurface
            ? 'none'
            : (isLive && globalBorder === 'neon' ? `0 0 12px ${bCol}, inset 0 0 8px ${hexToRgba(bCol, 0.35)}` : (l.shadow || ''));
        } else if (l.type === 'image') {
          const url = resolveAssetUrl(manifest.id, l.asset, rev);
          const fit = l.objectFit || 'contain';
          const maskSize = fit === 'fill' ? '100% 100%' : fit;
          const flipCss = l.flipX ? 'transform:scaleX(-1);' : '';
          let activeTintMode = l.tintMode && l.tintMode !== 'none'
            ? l.tintMode
            : ((l.colorBinding && l.colorBinding !== 'lock') || l.tintColor ? 'solid' : 'none');
          let resolvedTint = '';
          if (hasPieceOrig) {
            activeTintMode = 'none';
            resolvedTint = '';
          } else if (hasPieceHex) {
            activeTintMode = l.tintMode === 'solid' ? 'solid' : 'colorize';
            resolvedTint = pieceOvVal;
          } else {
            if (effRole === 'lock') activeTintMode = 'none';
            else if (isStyleOverridingImg && activeTintMode === 'none') activeTintMode = 'colorize';
            resolvedTint = activeTintMode !== 'none' ? resolveReactiveBg(l) : '';
          }
          const isColorize3d = (activeTintMode === 'colorize' || activeTintMode === 'shaded') && Boolean(resolvedTint) && Boolean(url);
          let colMaps = null;
          if (isColorize3d) {
            const meta = ensureImageMeta(url, () => this.scheduleMaskRerender());
            if (meta && meta.nw > 0) colMaps = getColorizeMaps(url, meta);
          }
          const isFullFrameEmpty = !url && (Number(l.w || 0) >= 1500 && Number(l.h || 0) >= 700);
          const wantFxOverlay = isLive && Boolean(url) && Number(l.h || 0) <= 500;
          const fxOverlayHtml = wantFxOverlay
            ? `<div class="co-fx-overlay" style="${flipCss}-webkit-mask-image:url('${url}');mask-image:url('${url}');-webkit-mask-size:${maskSize};mask-size:${maskSize};"></div>`
            : '';
          const renderSig = `img|${url}|${fit}|${l.flipX ? 1 : 0}|${activeTintMode}|${resolvedTint}|${colMaps ? (colMaps.isDarkShadow ? 2 : 1) : 0}|${isFullFrameEmpty ? 1 : 0}|${wantFxOverlay ? 1 : 0}|${opts.editorMode ? 1 : 0}`;
          if (rec.lastMediaUrl !== renderSig) {
            rec.lastMediaUrl = renderSig;
            if (!url) {
              inner.innerHTML = (opts.editorMode && !isFullFrameEmpty)
                ? `<div class="co-empty-placeholder">${l.name || 'Drop PNG'}</div>`
                : '';
            } else if (isColorize3d && colMaps && !colMaps.isDarkShadow) {
              inner.innerHTML = `<div class="co-shaded-tint-wrap" style="${flipCss}-webkit-mask-image:url('${url}');mask-image:url('${url}');-webkit-mask-size:${maskSize};mask-size:${maskSize};"><div class="co-colorize-fill" style="background:${resolvedTint};"></div><img class="co-img co-colorize-shade" src="${colMaps.shadeUrl}" alt="" style="object-fit:${fit};" draggable="false" /><img class="co-img co-colorize-spec" src="${colMaps.specUrl}" alt="" style="object-fit:${fit};" draggable="false" /></div>${fxOverlayHtml}`;
            } else if ((activeTintMode === 'solid' || isColorize3d) && resolvedTint) {
              inner.innerHTML = `<div class="co-tint-box" style="${flipCss}background:${resolvedTint};-webkit-mask-image:url('${url}');mask-image:url('${url}');-webkit-mask-size:${maskSize};mask-size:${maskSize};"></div>${fxOverlayHtml}`;
            } else {
              inner.innerHTML = `<img class="co-img" src="${url}" alt="" style="object-fit:${fit};${flipCss}" draggable="false" />${fxOverlayHtml}`;
            }
          }
          // Independent Center Plate border rim when centerBorderW > 0 on center artwork
          if (isLive && l.group === 'center' && cBorderWOverride > 0) {
            const cRimCol = cCustomCols ? (st.centerBorderColor || '#ffd24d') : centerGlowCol;
            inner.style.border = `${Math.round(cBorderWOverride)}px solid ${cRimCol}`;
          } else {
            inner.style.border = '';
          }
        } else if (l.type === 'video') {
          const url = resolveAssetUrl(manifest.id, l.asset, rev);
          const fit = l.objectFit || 'contain';
          const loop = l.loop !== false;
          const flipCss = l.flipX ? 'transform:scaleX(-1);' : '';
          const isFullFrameEmpty = !url && (Number(l.w || 0) >= 1500 && Number(l.h || 0) >= 700);
          const renderSig = `vid|${url}|${fit}|${l.flipX ? 1 : 0}|${loop ? 1 : 0}|${isFullFrameEmpty ? 1 : 0}|${opts.editorMode ? 1 : 0}`;
          if (rec.lastMediaUrl !== renderSig) {
            rec.lastMediaUrl = renderSig;
            if (!url) {
              inner.innerHTML = (opts.editorMode && !isFullFrameEmpty)
                ? `<div class="co-empty-placeholder">🎬 ${l.name || 'WebM Slot'}</div>`
                : '';
            } else {
              inner.innerHTML = `<video class="co-video" src="${url}" autoplay muted playsinline ${loop ? 'loop' : ''} style="object-fit:${fit};${flipCss}"></video>`;
            }
          }
        } else if (l.type === 'flag') {
          const fSide = (l.binding || '').startsWith('p2') || l.group === 'p2' ? 'p2' : 'p1';
          const effFlagFit = (isLive && st.flagFit) ? st.flagFit : (l.objectFit || 'cover');
          const showIso = isLive && (st.showIsoCode === 'on' || (st.showIsoCode !== 'off' && styleFlagMode === 'twt-code'));
          const isoLabel = showIso ? resolvePlayerIsoLabel(fSide, state) : '';
          const flagRes = renderFlagItemsHtml(l.binding || 'p1.flags_auto', state, effFlagFit, isoLabel);
          const html = flagRes.html;
          const isDual = flagRes.count > 1;
          inner.style.border = (isLive && styleFlagMode !== 'theme')
            ? 'none'
            : (l.borderWidth ? `${l.borderWidth}px solid ${l.borderColor || '#fff'}` : 'none');

          // Rebuild SVG innerHTML ONLY when flags, fit mode, ISO tag, or editor mode change (zero DOM thrash during 60fps slider drags!)
          const contentSig = `${html}|${opts.editorMode ? 1 : 0}`;
          if (rec.lastFlagHtml !== contentSig) {
            rec.lastFlagHtml = contentSig;
            if (!html && opts.editorMode) {
              inner.innerHTML = `<div class="co-empty-placeholder" style="font-size:12px;padding:2px;">🏳️</div>`;
            } else {
              inner.innerHTML = `<div class="co-flags-wrap">${html}</div>`;
            }
          }

          const wrap = inner.querySelector('.co-flags-wrap');
          if (wrap) {
            const isRev = fSide === 'p2';
            wrap.classList.toggle('co-flags-rev', isRev);
            wrap.classList.toggle('co-flags-is-dual', isDual);
            wrap.classList.toggle('co-flags-fade-blend', isLive && styleFlagMode === 'fade-blend');
            wrap.classList.toggle('co-flags-blade', isLive && (styleFlagMode === 'blade-twt' || styleFlagMode === 'twt-code'));
            wrap.classList.toggle('co-flags-split-dual', isLive && styleFlagMode === 'split-dual');
            wrap.classList.toggle('co-flags-bezel', isLive && styleFlagMode === 'bezel');
            wrap.classList.toggle('co-flags-classic', isLive && styleFlagMode === 'classic');

            let fadeGrad = '';
            if (isLive && styleFlagMode === 'fade-blend') {
              fadeGrad = buildFlagFadeMask(fSide, st);
            } else if (!isLive || styleFlagMode === 'theme') {
              fadeGrad = buildEdgeFadeMask(l.flagFade || 'none', l.flagFadeStrength ?? 34);
            }
            const gapPx = (isLive && (styleFlagMode === 'fade-blend' || styleFlagMode === 'split-dual'))
              ? 0
              : Math.max(0, Math.min(16, Math.round(Number(l.flagGap ?? 4))));
            wrap.style.gap = `${gapPx}px`;
            wrap.style.webkitMaskImage = fadeGrad || '';
            wrap.style.maskImage = fadeGrad || '';

            if (isLive) {
              const fZoom = Math.max(50, Math.min(200, Number(st.flagZoom ?? 100))) / 100;
              const fShiftX = Number(st.flagShiftX ?? 0) * (isRev ? -1 : 1);
              const fShiftY = Number(st.flagShiftY ?? 0);
              const fSat = Math.max(30, Math.min(160, Number(st.flagSaturation ?? 100))) / 100;
              const fBright = Math.max(50, Math.min(135, Number(st.flagBrightness ?? 96))) / 100;
              wrap.style.setProperty('--co-flag-zoom', fZoom.toFixed(2));
              wrap.style.setProperty('--co-flag-sx', `${fShiftX}%`);
              wrap.style.setProperty('--co-flag-sy', `${fShiftY}%`);
              wrap.style.setProperty('--co-flag-sat', fSat.toFixed(2));
              wrap.style.setProperty('--co-flag-bright', fBright.toFixed(2));
            } else {
              wrap.style.removeProperty('--co-flag-zoom');
              wrap.style.removeProperty('--co-flag-sx');
              wrap.style.removeProperty('--co-flag-sy');
              wrap.style.removeProperty('--co-flag-sat');
              wrap.style.removeProperty('--co-flag-bright');
            }
          }
        } else if (l.type === 'media') {
          const url = resolveMediaBindingUrl(l.binding || 'p1.char_render', state);
          const fit = l.objectFit || 'contain';
          const fadeGrad = buildEdgeFadeMask(l.flagFade || 'none', l.flagFadeStrength ?? 34);
          const flipCss = l.flipX ? 'transform:scaleX(-1);' : '';
          const sig = `med|${url}|${fit}|${fadeGrad}|${flipCss}|${opts.editorMode ? 1 : 0}`;
          if (rec.lastMediaUrl !== sig) {
            rec.lastMediaUrl = sig;
            if (!url) {
              inner.innerHTML = opts.editorMode
                ? `<div class="co-empty-placeholder" style="font-size:12px;padding:4px;">🎨 ${l.binding || 'Media'}</div>`
                : '';
            } else {
              const fadeCss = fadeGrad ? `style="-webkit-mask-image:${fadeGrad};mask-image:${fadeGrad};"` : '';
              inner.innerHTML = `<div class="co-media-wrap" ${fadeCss}><img class="co-img" src="${url}" alt="" style="object-fit:${fit};${flipCss}" draggable="false" onerror="this.style.visibility='hidden'" /></div>`;
            }
          }
        } else if (l.type === 'text') {
          const val = resolveTextBinding(l, state);
          let txtMain = val.main;
          let txtSponsor = val.sponsor;
          let txtBg = isTransparentSurface ? 'transparent' : (l.bgColor || 'transparent');
          let txtColorOverride = '';
          let txtShadowBonus = '';

          // Match Point badge live Style Studio overrides (mpText + mpColor!)
          if (isLive && isMpLayer) {
            if (st.mpText && String(st.mpText).trim()) txtMain = String(st.mpText).trim();
            const mpPalettes = {
              fire:    { bg: 'linear-gradient(90deg, #ef4444, #f97316)', fg: '#ffffff', sh: '0 0 12px rgba(255,107,26,0.75)' },
              gold:    { bg: 'linear-gradient(135deg, #fff1a8 0%, #eab308 55%, #b45309 100%)', fg: '#120d04', sh: '0 0 12px rgba(250,204,21,0.75)' },
              crimson: { bg: 'linear-gradient(135deg, #f41f64, #991b1b)', fg: '#ffffff', sh: '0 0 12px rgba(244,31,100,0.75)' },
              cyan:    { bg: 'linear-gradient(135deg, #06b6d4, #2563eb)', fg: '#ffffff', sh: '0 0 12px rgba(6,182,212,0.75)' },
              theme:   { bg: l.group === 'p2' ? p2GlowCol : p1GlowCol, fg: '#ffffff', sh: `0 0 12px ${l.group === 'p2' ? p2GlowCol : p1GlowCol}` }
            };
            const pal = mpPalettes[mpColorMode];
            if (pal) {
              txtBg = pal.bg;
              txtColorOverride = pal.fg;
              inner.style.boxShadow = pal.sh;
            }
          } else {
            inner.style.boxShadow = '';
          }

          // Center Floating text readability shadow
          if (isLive && l.group === 'center' && cStyle === 'floating') {
            txtBg = 'transparent';
            txtShadowBonus = '0 2px 10px rgba(0, 0, 0, 0.95), 0 0 14px rgba(0, 0, 0, 0.85)';
          }

          const effPadX = (isLive && l.group === 'center' && cPadXOverride >= 0) ? Math.round(cPadXOverride) : (l.padX ?? 6);
          inner.style.background = txtBg;
          inner.style.border = (isTransparentSurface || !l.borderWidth) ? 'none' : `${l.borderWidth}px solid ${l.borderColor || '#fff'}`;
          inner.style.padding = `${l.padY || 0}px ${effPadX}px`;
          inner.style.justifyContent = l.align === 'right' ? 'flex-end' : l.align === 'center' ? 'center' : 'flex-start';
          inner.style.alignItems = l.vAlign === 'top' ? 'flex-start' : l.vAlign === 'bottom' ? 'flex-end' : 'center';

          let span = inner.firstElementChild;
          if (!span || !span.classList.contains('co-text-span')) {
            inner.innerHTML = `<span class="co-text-span"><span class="co-sponsor-txt"></span><span class="co-main-txt"></span></span>`;
            span = inner.firstElementChild;
          }
          const spEl = span.children[0];
          const mainEl = span.children[1];
          span.classList.toggle('co-align-right', l.align === 'right');

          // Center Layout arrangement (row | row-rev | stack | stack-rev) for round_format!
          let centerStacked = false;
          span.classList.remove('co-center-stack', 'co-center-stack-rev');
          if (isLive && l.binding === 'match.round_format' && cLayout) {
            const rStr = String(state?.round || 'ROUND 1').trim();
            const fStr = state?.showFormat === false ? '' : String(state?.format || '').trim();
            if (fStr) {
              if (cLayout === 'row-rev') {
                txtMain = `${fStr} · ${rStr}`;
              } else if (cLayout === 'stack' || cLayout === 'stack-rev') {
                centerStacked = true;
                span.classList.add(cLayout === 'stack-rev' ? 'co-center-stack-rev' : 'co-center-stack');
                txtSponsor = '';
                spEl.textContent = '';
                spEl.style.display = 'none';
                mainEl.textContent = '';
                const rNode = document.createElement('span');
                rNode.textContent = rStr;
                const fNode = document.createElement('span');
                fNode.className = 'co-fmt-sub';
                fNode.textContent = fStr;
                mainEl.appendChild(rNode);
                mainEl.appendChild(fNode);
              }
            }
          }

          // Live Style Studio Typography overrides (Fonts, Scale, Letter Spacing, Italic, Score Slant, Text Shadow, Uppercase!)
          const isScoreNum = l.binding === 'p1.score' || l.binding === 'p2.score';
          const isScoreBind = isScoreNum || l.binding === 'match.round' || l.binding === 'match.format' || l.binding === 'match.round_format';
          const styleFontOverride = isLive
            ? (isScoreBind
              ? (st.fontScore && st.fontScore !== 'theme' ? st.fontScore : '')
              : (st.fontName && st.fontName !== 'theme' ? st.fontName : ''))
            : '';
          const effFont = styleFontOverride || l.fontFamily;
          let effItalic = (isLive && st.italic && st.italic !== 'theme')
            ? (st.italic === 'on')
            : Boolean(l.italic);
          const effUpper = (isLive && st.uppercase === false)
            ? false
            : (l.uppercase !== false);

          // Score Number Slant (mirror | upright | italic)
          let scoreSkewCss = '';
          if (isLive && isScoreNum) {
            const sSlant = st.scoreSlant || 'mirror';
            if (sSlant === 'upright') {
              effItalic = false;
              scoreSkewCss = 'skewX(0deg)';
            } else if (sSlant === 'italic') {
              effItalic = true;
              scoreSkewCss = 'skewX(-10deg)';
            } else if (sSlant === 'mirror') {
              const hasSlantShape = globalShape === 'blade-slant' || globalShape === 'diagonal' || Math.abs(Number(l.skewX || 0)) > 0;
              if (hasSlantShape && bladeSlantPx > 0) {
                const deg = Math.max(4, Math.min(13, Math.round(bladeSlantPx * 0.45)));
                scoreSkewCss = `skewX(${l.binding === 'p1.score' ? deg : -deg}deg)`;
              }
            }
          }
          span.style.transform = scoreSkewCss;

          // Match Point Score Aura Only (mpStyle === 'score-glow')
          if (isLive && isScoreNum) {
            const sideMp = l.binding === 'p1.score' ? conds['p1.matchPoint'] : conds['p2.matchPoint'];
            inner.classList.toggle('co-mp-score-glow', mpStyleMode === 'score-glow' && Boolean(sideMp));
          } else {
            inner.classList.remove('co-mp-score-glow');
          }

          const styleShadowMap = {
            hard: '2px 2px 0 rgba(0,0,0,0.95), -1px -1px 0 rgba(0,0,0,0.85)',
            neon: '0 0 10px rgba(255,255,255,0.65), 0 0 22px rgba(56,189,248,0.65)',
            none: 'none'
          };
          const effShadow = txtShadowBonus
            || ((isLive && st.textShadow && st.textShadow !== 'broadcast' && styleShadowMap[st.textShadow])
              ? styleShadowMap[st.textShadow]
              : (l.shadow || 'none'));

          // Letter Spacing (default 4 -> preserve Studio layer spacing; moving slider scales cleanly!)
          const baseLsPx = Number(l.letterSpacing || 0);
          let effLsCss = `${baseLsPx}px`;
          if (isLive && !isScoreNum && st.letterSpacing !== undefined && Number(st.letterSpacing) !== 4) {
            const deltaEm = (Number(st.letterSpacing) - 4) * 0.015;
            effLsCss = `calc(${baseLsPx}px + ${deltaEm.toFixed(3)}em)`;
          }

          // Font Scale + Center Plate Font Size + Event Bar / Commentators Scale
          const styleScaleFactor = (isLive && st.fontScale && Number(st.fontScale) !== 100 && l.group !== 'eventbar' && l.group !== 'commentators')
            ? (Math.max(70, Math.min(140, Number(st.fontScale))) / 100)
            : 1;
          const centerScaleMult = (isLive && l.group === 'center') ? (cScale * cFontScale) : 1;
          const lowerScaleMult = (isLive && l.group === 'eventbar') ? ebScale : ((isLive && l.group === 'commentators') ? cmScale : 1);
          const totalFontMult = styleScaleFactor * centerScaleMult * lowerScaleMult * (barHFactor !== 1 && (l.group === 'p1' || l.group === 'p2') ? Math.max(0.75, Math.min(1.4, barHFactor)) : 1);

          span.style.fontFamily = resolveFontStack(effFont, manifest.fonts);
          span.style.fontWeight = String(l.fontWeight || 800);
          span.style.fontStyle = effItalic ? 'italic' : 'normal';
          span.style.textTransform = effUpper ? 'uppercase' : 'none';
          span.style.letterSpacing = effLsCss;
          span.style.textShadow = effShadow;
          if (l.strokeWidth > 0) {
            span.style.webkitTextStroke = `${l.strokeWidth}px ${l.strokeColor || '#000000'}`;
            span.style.paintOrder = 'stroke fill';
          } else {
            span.style.webkitTextStroke = '';
          }

          const isEbSubBind = l.binding === 'eventBar.subtitle' || l.binding === 'eventBar.ticker';
          const isCmHandleBind = /^casters\.c[123]_(handle|role)$/.test(l.binding || '');
          const lowerTxtCol = (ebCustomCols && l.group === 'eventbar')
            ? (isEbSubBind ? (ebCfg.subColor || '#cbd5e1') : (ebCfg.textColor || '#ffffff'))
            : ((cmCustomCols && l.group === 'commentators')
              ? (isCmHandleBind ? (cmCfg.handleColor || '#ffd24d') : (cmCfg.textColor || '#ffffff'))
              : '');

          if (l.gradient && !useStyleColors && !txtColorOverride && !lowerTxtCol && !(cCustomCols && l.group === 'center')) {
            mainEl.classList.add('co-text-gradient');
            mainEl.style.backgroundImage = l.gradient;
            mainEl.style.color = '';
          } else {
            mainEl.classList.remove('co-text-gradient');
            mainEl.style.backgroundImage = '';
            const resolvedTxtCol = txtColorOverride
              || lowerTxtCol
              || ((cCustomCols && l.group === 'center' && st.centerTextColor) ? st.centerTextColor : '')
              || ((useStyleColors && st.textColor && isLive) ? st.textColor : '')
              || (l.color || '#ffffff');
            mainEl.style.color = resolvedTxtCol;
          }
          spEl.style.color = (useStyleColors && st.sponsorColor && isLive) ? st.sponsorColor : (l.sponsorColor || '#facc15');
          if (!centerStacked) {
            spEl.textContent = txtSponsor || '';
            spEl.style.display = txtSponsor ? 'inline' : 'none';
            mainEl.textContent = txtMain || (opts.editorMode && selectedId === l.id ? `[${l.binding}]` : '');
          }

          applyAutoFit(inner, span, Math.round(Number(l.fontSize || 30) * totalFontMult), Number(l.minFontSize || 12), l.autoFit !== false);
        }

        // Trigger score animations on live score change (honors Style Studio scoreAnim + layer scoreAnim!)
        const isP1ScoreLayer = l.binding === 'p1.score';
        const isP2ScoreLayer = l.binding === 'p2.score';
        if (p1Changed) {
          if (isP1ScoreLayer && activeScoreAnim !== 'none') {
            this.triggerLayerScoreAnim(inner, activeScoreAnim, p1Dir);
          } else if (!isP1ScoreLayer && l.group === 'p1' && l.scoreAnim && l.scoreAnim !== 'none') {
            this.triggerLayerScoreAnim(inner, l.scoreAnim, p1Dir);
          }
        }
        if (p2Changed) {
          if (isP2ScoreLayer && activeScoreAnim !== 'none') {
            this.triggerLayerScoreAnim(inner, activeScoreAnim, p2Dir);
          } else if (!isP2ScoreLayer && l.group === 'p2' && l.scoreAnim && l.scoreAnim !== 'none') {
            this.triggerLayerScoreAnim(inner, l.scoreAnim, p2Dir);
          }
        }
      }
    }

    triggerLayerScoreAnim(inner, animType, dir = 'up') {
      if (!inner || !animType || animType === 'none') return;
      const cls = (animType === 'roll' && dir === 'down') ? 'co-sc-roll-down' : `co-sc-${animType}`;
      inner.classList.remove('co-sc-pop', 'co-sc-flip', 'co-sc-roll', 'co-sc-roll-down', 'co-sc-shockwave', 'co-sc-flash', 'co-sc-shake', 'co-sc-glow');
      void inner.offsetWidth;
      inner.classList.add(cls);
    }

    triggerTestScoreAnim(group = 'p1', overrideState = null) {
      if (!this.manifest?.layers) return;
      const st = (overrideState || this.state)?.style || {};
      const activeAnim = (!this.opts.editorMode) ? (st.scoreAnim || 'pop') : 'pop';
      const groups = group === 'both' ? ['p1', 'p2'] : [group];
      for (const l of this.manifest.layers) {
        if (l.visible === false) continue;
        if (!groups.includes(l.group)) continue;
        const rec = this.nodeMap.get(l.id);
        if (!rec) continue;
        if (l.binding === `${l.group}.score`) {
          if (activeAnim !== 'none') this.triggerLayerScoreAnim(rec.inner, activeAnim, 'up');
        } else if (l.scoreAnim && l.scoreAnim !== 'none') {
          this.triggerLayerScoreAnim(rec.inner, l.scoreAnim, 'up');
        }
      }
    }

    primeIntro(overrideState = null) {
      if (!this.rootEl) return;
      if (overrideState && !this.opts.editorMode) {
        const st = overrideState.style || {};
        this.rootEl.dataset.entryAnim = st.entryAnim || 'split-wings';
      }
      clearTimeout(this._flashTimer);
      this.rootEl.classList.remove('co-intro-flash');
      this.rootEl.classList.add('co-no-trans', 'co-primed');
    }

    releaseIntro(overrideState = null) {
      if (!this.rootEl) return;
      const st = (overrideState || this.state)?.style || {};
      this.rootEl.querySelectorAll('video.co-video').forEach(v => {
        try { v.currentTime = 0; v.play().catch(() => {}); } catch {}
      });
      void this.rootEl.offsetWidth;
      requestAnimationFrame(() => {
        this.rootEl.classList.remove('co-no-trans');
        requestAnimationFrame(() => {
          this.rootEl.classList.remove('co-primed');
          if (!this.opts.editorMode && st.introFlash !== false) {
            const durMs = Math.max(150, Number(st.animDuration || 450));
            this.rootEl.classList.remove('co-intro-flash');
            void this.rootEl.offsetWidth;
            this.rootEl.classList.add('co-intro-flash');
            clearTimeout(this._flashTimer);
            this._flashTimer = setTimeout(() => this.rootEl?.classList.remove('co-intro-flash'), Math.round(durMs * 1.65) + 450);
          }
        });
      });
    }

    playIntro(overrideState = null) {
      if (!this.rootEl) return;
      this.primeIntro(overrideState);
      this.releaseIntro(overrideState);
    }

    destroy() {
      clearTimeout(this._flashTimer);
      if (this.styleEl) { try { this.styleEl.remove(); } catch {} this.styleEl = null; }
      if (this.rootEl) this.rootEl.innerHTML = '';
      this.nodeMap.clear();
    }
  }

  /**
   * Bakes the operator's current live Marcadores customizations (per-piece live colors,
   * active Style Studio colors/gradients, dragged layoutPos/wingSpread/offsetY offsets,
   * and Style Studio fonts/text colors) cleanly into a new manifest copy so it becomes
   * the custom overlay's new permanent factory baseline without visual jump.
   */
  function bakeLiveStateIntoManifest(manifest, state = {}) {
    if (!manifest || !Array.isArray(manifest.layers)) return manifest;
    const next = JSON.parse(JSON.stringify(manifest));
    const st = state?.style || {};
    const tw = state?.tweaks || {};
    const lp = state?.layoutPos || {};
    const ebCfg = state?.eventBar || {};
    const cmCfg = state?.commentators || {};
    const rc = next.reactiveColors || {};

    let pieceOverrides = {};
    if (tw.customPieceColorsJson && typeof tw.customPieceColorsJson === 'string') {
      try {
        const parsed = JSON.parse(tw.customPieceColorsJson);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) pieceOverrides = parsed;
      } catch {}
    }

    const fillMode = st.fillMode || 'gradient';
    const useStyleColors = Boolean(st.customColors || st.enabled) && fillMode !== 'theme';
    const cCustomCols = Boolean(st.centerCustomColors);
    const ebCustomCols = Boolean(ebCfg.customColors);
    const cmCustomCols = Boolean(cmCfg.customColors);
    const bgAlphaPct = Math.max(0, Math.min(100, Number(st.bgAlpha ?? 94)));
    const isTransparentSurface = useStyleColors && (fillMode === 'transparent' || bgAlphaPct === 0);

    const visibleGraphicLayers = next.layers.filter(x =>
      x.visible !== false && x.colorBinding !== 'lock' && ((x.type === 'image' && x.asset) || x.type === 'shape')
    );
    const p1Arts = visibleGraphicLayers.filter(x => x.group === 'p1');
    const p2Arts = visibleGraphicLayers.filter(x => x.group === 'p2');
    const minP1ArtZ = p1Arts.length ? Math.min(...p1Arts.map(x => Number(x.z ?? 10))) : 10;
    const minP2ArtZ = p2Arts.length ? Math.min(...p2Arts.map(x => Number(x.z ?? 10))) : 10;

    const resolveEffectiveRole = (layer) => {
      const b = layer.colorBinding || '';
      if (cCustomCols && layer.group === 'center') return 'center_custom';
      if (ebCustomCols && layer.group === 'eventbar') return 'eb_custom';
      if (cmCustomCols && layer.group === 'commentators') return 'cm_custom';
      if (b === 'lock') return 'lock';
      if (b && b !== 'custom') return b;
      if (!useStyleColors) return b;
      if (layer.group === 'p1') return (p1Arts.length >= 2 && Number(layer.z ?? 10) <= minP1ArtZ) ? 'bg' : 'p1';
      if (layer.group === 'p2') return (p2Arts.length >= 2 && Number(layer.z ?? 10) <= minP2ArtZ) ? 'bg' : 'p2';
      if (layer.group === 'center') return 'center';
      if (layer.group === 'eventbar' || layer.group === 'commentators' || layer.group === 'global') return 'bg';
      return '';
    };

    const resolveReactiveBg = (layer) => {
      const role = resolveEffectiveRole(layer);
      if (role === 'lock') return '';
      if (role === 'center_custom') {
        const cp1 = st.centerColor1 || '#1b1f2e';
        const cp2 = st.centerColor2 || '#0c0e16';
        return cp1 === cp2 ? cp1 : `linear-gradient(180deg, ${cp1}, ${cp2})`;
      }
      if (role === 'eb_custom') {
        const e1 = ebCfg.bgColor1 || '#10141f';
        const e2 = ebCfg.bgColor2 || '#07090f';
        return e1 === e2 ? e1 : `linear-gradient(180deg, ${e1}, ${e2})`;
      }
      if (role === 'cm_custom') {
        const m1 = cmCfg.bgColor1 || '#10141f';
        const m2 = cmCfg.bgColor2 || '#07090f';
        return m1 === m2 ? m1 : `linear-gradient(180deg, ${m1}, ${m2})`;
      }
      const ang = Number(st.bgAngle ?? 165);
      const bg1 = st.bgColor1 || st.bgColorA || '#141824';
      const bg2 = st.bgColor2 || st.bgColorB || bg1;
      const p1a = st.p1Color1 || st.p1a || '';
      const p1b = st.p1Color2 || st.p1b || '';
      const p2a = st.p2Color1 || st.p2a || '';
      const p2b = st.p2Color2 || st.p2b || '';
      const cBg1 = st.centerColor1 || bg1;
      const cBg2 = st.centerColor2 || cBg1;
      const cAcc = st.centerAccent || st.cacc || '';
      const isSolid = fillMode === 'solid';
      const isMetallic = fillMode === 'metallic';
      const surfaceVal = isTransparentSurface
        ? 'transparent'
        : isMetallic
          ? `linear-gradient(${ang}deg, ${bg1} 0%, ${bg2} 24%, ${bg1} 48%, ${bg2} 74%, ${bg1} 100%)`
          : (isSolid || bg2 === bg1 ? bg1 : `linear-gradient(${ang}deg, ${bg1}, ${bg2})`);

      if (role === 'bg') return useStyleColors ? surfaceVal : (rc.bg || layer.tintColor || '#141824');
      if (role === 'p1') {
        if (useStyleColors && p1a) {
          if (isMetallic) return `linear-gradient(135deg, ${p1b || p1a} 0%, ${p1a} 48%, ${p1b || p1a} 100%)`;
          return (!isSolid && p1b && p1b !== p1a) ? `linear-gradient(135deg, ${p1a}, ${p1b})` : p1a;
        }
        return rc.p1 || layer.tintColor || '#f97316';
      }
      if (role === 'p1_2') return useStyleColors ? (isSolid ? surfaceVal : (p1b || surfaceVal)) : (rc.p1_2 || layer.tintColor || '#1e293b');
      if (role === 'p2') {
        if (useStyleColors && p2a) {
          if (isMetallic) return `linear-gradient(135deg, ${p2b || p2a} 0%, ${p2a} 48%, ${p2b || p2a} 100%)`;
          return (!isSolid && p2b && p2b !== p2a) ? `linear-gradient(135deg, ${p2a}, ${p2b})` : p2a;
        }
        return rc.p2 || layer.tintColor || '#3b82f6';
      }
      if (role === 'p2_2') return useStyleColors ? (isSolid ? surfaceVal : (p2b || surfaceVal)) : (rc.p2_2 || layer.tintColor || '#1e293b');
      if (role === 'center') {
        if (useStyleColors && (cAcc || cBg1)) {
          if (isSolid) return cAcc || cBg1;
          if (isMetallic) return `linear-gradient(160deg, ${cBg1} 0%, ${cAcc || cBg2} 50%, ${cBg1} 100%)`;
          return (cAcc && cBg2 && cBg2 !== cAcc) ? `linear-gradient(135deg, ${cAcc}, ${cBg2})` : (cAcc || cBg1);
        }
        return rc.center || layer.tintColor || '#facc15';
      }
      if (role === 'custom') return layer.tintColor || layer.bgColor || '#f97316';
      return layer.tintColor || '';
    };

    const wingSpread = Number(tw.wingSpread || 0);
    const offY = Number(tw.offsetY || 0);
    const lpP1X = Number(lp.p1WingX || 0);
    const lpP1Y = Number(lp.p1WingY || 0);
    const lpP2X = Number(lp.p2WingX || 0);
    const lpP2Y = Number(lp.p2WingY || 0);
    const lpCtrX = Number(lp.centerX || 0);
    const lpCtrY = Number(lp.centerY || 0);
    const lpP1MpX = Number(lp.p1MpX || 0);
    const lpP1MpY = Number(lp.p1MpY || 0);
    const lpP2MpX = Number(lp.p2MpX || 0);
    const lpP2MpY = Number(lp.p2MpY || 0);
    const cOffX = Number(st.centerOffsetX || 0);
    const cOffY = Number(st.centerOffsetY || 0);
    const ebOffX = Number(ebCfg.offsetX || 0);
    const ebOffY = Number(ebCfg.offsetY || 0);
    const cmOffX = Number(cmCfg.offsetX || 0);
    const cmOffY = Number(cmCfg.offsetY || 0);

    const styleShadowMap = {
      hard: '2px 2px 0 rgba(0,0,0,0.95), -1px -1px 0 rgba(0,0,0,0.85)',
      neon: '0 0 10px rgba(255,255,255,0.65), 0 0 22px rgba(56,189,248,0.65)',
      none: 'none'
    };

    for (const l of next.layers) {
      const grp = l.group || 'global';
      const isMp = l.condition === 'p1.matchPoint' || l.condition === 'p2.matchPoint';
      const isFullFrame = grp === 'global' && Number(l.w || 0) >= 1500;

      // 1. Bake dragged group offsets + wingSpread + offsetY into layer geometry
      let dx = 0;
      let dy = 0;
      if (grp === 'p1') {
        dx = -wingSpread + lpP1X + (l.condition === 'p1.matchPoint' ? lpP1MpX : 0);
        dy = offY + lpP1Y + (l.condition === 'p1.matchPoint' ? lpP1MpY : 0);
      } else if (grp === 'p2') {
        dx = wingSpread + lpP2X + (l.condition === 'p2.matchPoint' ? lpP2MpX : 0);
        dy = offY + lpP2Y + (l.condition === 'p2.matchPoint' ? lpP2MpY : 0);
      } else if (grp === 'center' || (grp === 'global' && !isFullFrame)) {
        dx = lpCtrX + (grp === 'center' ? cOffX : 0);
        dy = offY + lpCtrY + (grp === 'center' ? cOffY : 0);
      } else if (grp === 'eventbar') {
        dx = ebOffX;
        dy = -ebOffY;
      } else if (grp === 'commentators') {
        dx = cmOffX;
        dy = -cmOffY;
      }
      if (dx || dy) {
        l.x = Math.round(Number(l.x || 0) + dx);
        l.y = Math.round(Number(l.y || 0) + dy);
        if (l.cutouts?.enabled) {
          l.cutouts = {
            ...l.cutouts,
            cx: Math.round(Number(l.cutouts.cx || 0) + dx),
            cy: Math.round(Number(l.cutouts.cy || 0) + dy)
          };
        }
      }

      // 2. Bake live piece color / gradient overrides into graphic layers
      if (l.visible !== false && !isMp && ((l.type === 'image' && l.asset) || l.type === 'shape')) {
        const ovVal = typeof pieceOverrides[l.id] === 'string' ? pieceOverrides[l.id].trim() : '';
        if (ovVal === 'orig') {
          if (l.type === 'image') {
            l.tintMode = 'none';
            l.tintColor = '';
            l.hueRotate = 0;
            l.colorBinding = '';
          }
        } else if (/^#[0-9a-f]{6}$/i.test(ovVal)) {
          if (l.type === 'shape') {
            l.bgColor = ovVal;
            l.colorBinding = 'custom';
          } else {
            l.tintMode = l.tintMode === 'solid' ? 'solid' : 'colorize';
            l.tintColor = ovVal;
            l.colorBinding = 'custom';
          }
        } else if (useStyleColors || (cCustomCols && grp === 'center') || (ebCustomCols && grp === 'eventbar') || (cmCustomCols && grp === 'commentators')) {
          const effRole = resolveEffectiveRole(l);
          if (effRole && effRole !== 'lock') {
            const resolvedBg = resolveReactiveBg(l);
            if (resolvedBg && resolvedBg !== 'transparent') {
              if (l.type === 'shape') {
                l.bgColor = resolvedBg;
                l.colorBinding = 'custom';
              } else {
                l.tintMode = l.tintMode === 'solid' ? 'solid' : 'colorize';
                l.tintColor = resolvedBg;
                l.colorBinding = 'custom';
              }
            }
          }
        }
      }

      // 3. Bake active Style Studio typography & text colors into text layers
      if (l.type === 'text' && !isMp) {
        const isScoreBind = l.binding === 'p1.score' || l.binding === 'p2.score'
          || l.binding === 'match.round' || l.binding === 'match.format' || l.binding === 'match.round_format';
        if (isScoreBind && st.fontScore && st.fontScore !== 'theme') {
          l.fontFamily = st.fontScore;
        } else if (!isScoreBind && st.fontName && st.fontName !== 'theme') {
          l.fontFamily = st.fontName;
        }
        if (st.italic === 'on') l.italic = true;
        else if (st.italic === 'off') l.italic = false;
        if (st.uppercase === false) l.uppercase = false;
        if (st.textShadow && st.textShadow !== 'broadcast' && styleShadowMap[st.textShadow]) {
          l.shadow = styleShadowMap[st.textShadow];
        }
        if (cCustomCols && grp === 'center' && st.centerTextColor) {
          l.color = st.centerTextColor;
        } else if (useStyleColors && st.textColor) {
          l.color = st.textColor;
        }
        if (useStyleColors && st.sponsorColor) {
          l.sponsorColor = st.sponsorColor;
        }
      }
    }

    if (useStyleColors) {
      next.reactiveColors = {
        ...rc,
        ...(st.bgColor1 ? { bg: st.bgColor1 } : {}),
        ...(st.p1Color1 ? { p1: st.p1Color1 } : {}),
        ...(st.p1Color2 ? { p1_2: st.p1Color2 } : {}),
        ...(st.p2Color1 ? { p2: st.p2Color1 } : {}),
        ...(st.p2Color2 ? { p2_2: st.p2Color2 } : {}),
        ...(st.centerAccent || st.centerColor1 ? { center: st.centerAccent || st.centerColor1 } : {})
      };
    }

    return next;
  }

  window.FGC_CUSTOM_OVERLAY = {
    CustomOverlayRenderer,
    bakeLiveStateIntoManifest,
    hasCustomGroup,
    resolveAssetUrl,
    resolveFontStack,
    DEFAULT_FONT_STACKS
  };
})();
