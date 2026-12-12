/**
 * FGC Open Scorebars v3.0 — FGC Overlay Studio (Smart Skin & Reactive Scorebars)
 *
 * Dedicated full-width workspace strictly for Scorebars:
 *   1. ✨ Easy Mode (Default): 3 crystal-clear steps (1. Artwork · 2. Elements · 3. Style)
 *      - Modular Pieces (P1 Wing + P2 Wing [or Flipped Mirror + Live P2 Color Shift] + Center)
 *      - OR 1 Full Transparent PNG (1920×1080) with smart cropped-wing auto-detection
 *      - PBRD-Style Recolorable Accent Layers (Shaded Multiply Tint linked live to Style Studio!)
 *      - Offscreen Canvas Alpha Scanner ("Auto-Fit Texts Inside My Art")
 *      - 1-Click Game HUD Safe-Zone Guide PNG Generator (1920×1080)
 *      - Live Real-Time P1⇄P2 Mirror Dragging, Resizing & Stress-Test Pills (Long Name, MP, +1, Intro)
 *   2. 🛠️ Pro Mode (Layers): Full 3-column layer stack, WebM VP9 alpha, Shapes, Tint Masks,
 *      all 28 bindings, 19 conditions, per-layer anims, Custom CSS & Photoshop .jsx exporter.
 *
 * Zero external dependencies · Zero window.prompt/confirm dialogs.
 */
(function () {
  'use strict';

  const BACKDROP_MAP = {
    tekken8: { label: 'Tekken 8', img: '/assets/previews/t8-gameplay-ref.jpg' },
    sf6:     { label: 'Street Fighter 6', img: '/assets/previews/sf6-gameplay-ref.jpg' },
    '2xko':  { label: '2XKO', img: '/assets/previews/2xko-gameplay-ref.jpg' },
    ffcotw:  { label: 'Fatal Fury: CotW', img: '/assets/previews/ffcotw-gameplay-ref.jpg' },
    ssbu:    { label: 'Smash Ultimate', img: '/assets/previews/ssbu-gameplay-ref.png' },
    avatar:  { label: 'Avatar Legends', img: '/assets/previews/avatar-gameplay-ref.jpg' },
    mk1:     { label: 'Mortal Kombat 1', img: '/assets/previews/mk1-gameplay-ref.jpg' },
    none:    { label: 'Transparent Grid', img: '', utility: true },
    black:   { label: '⬛ Solid Black', img: '', solidBg: '#000000', utility: true },
    white:   { label: '⬜ Solid White', img: '', solidBg: '#ffffff', utility: true }
  };
  const GAME_BACKDROP_ENTRIES = Object.entries(BACKDROP_MAP).filter(([, v]) => !v.utility);
  const UTILITY_BACKDROP_ENTRIES = Object.entries(BACKDROP_MAP).filter(([, v]) => Boolean(v.utility));

  const HUD_GUIDES = {
    tekken8: [
      { l: 0, t: 0, w: 188, h: 120, txt: 'P1 PORTRAIT' },
      { l: 195, t: 70, w: 675, h: 46, txt: 'P1 HEALTH' },
      { l: 890, t: 40, w: 140, h: 95, txt: 'TIMER' },
      { l: 1050, t: 70, w: 675, h: 46, txt: 'P2 HEALTH' },
      { l: 1732, t: 0, w: 188, h: 120, txt: 'P2 PORTRAIT' }
    ],
    sf6: [
      { l: 84, t: 54, w: 782, h: 72, txt: 'P1 VITALITY / DRIVE' },
      { l: 890, t: 38, w: 140, h: 92, txt: 'TIMER' },
      { l: 1054, t: 54, w: 782, h: 72, txt: 'P2 VITALITY / DRIVE' }
    ],
    '2xko': [
      { l: 55, t: 42, w: 800, h: 74, txt: 'TEAM 1 HEALTH' },
      { l: 888, t: 32, w: 144, h: 86, txt: 'TIMER' },
      { l: 1065, t: 42, w: 800, h: 74, txt: 'TEAM 2 HEALTH' }
    ],
    ffcotw: [
      { l: 130, t: 56, w: 720, h: 68, txt: 'P1 SPG / LIFE' },
      { l: 892, t: 36, w: 136, h: 92, txt: 'CLOCK' },
      { l: 1070, t: 56, w: 720, h: 68, txt: 'P2 SPG / LIFE' }
    ],
    ssbu: [
      { l: 400, t: 16, w: 1120, h: 116, txt: 'TOP CENTER SMASH ZONE' },
      { l: 1620, t: 12, w: 280, h: 90, txt: 'SWITCH TIMER' }
    ],
    avatar: [
      { l: 110, t: 52, w: 745, h: 64, txt: 'P1 LIFE' },
      { l: 890, t: 36, w: 140, h: 86, txt: 'TIMER' },
      { l: 1065, t: 52, w: 745, h: 64, txt: 'P2 LIFE' }
    ],
    mk1: [
      { l: 90, t: 48, w: 760, h: 52, txt: 'P1 HEALTH' },
      { l: 900, t: 32, w: 120, h: 74, txt: 'TIMER' },
      { l: 1070, t: 48, w: 760, h: 52, txt: 'P2 HEALTH' }
    ],
    none: []
  };

  /** Exact 1920x1080 in-game round-orb circle coordinates (verified pixel-accurate against real gameplay HUDs!) */
  const HUD_ORB_GUIDES = {
    tekken8: [
      { cx: 736, cy: 54, r: 13 }, { cx: 770, cy: 54, r: 13 }, { cx: 804, cy: 54, r: 13 },
      { cx: 1116, cy: 54, r: 13 }, { cx: 1150, cy: 54, r: 13 }, { cx: 1184, cy: 54, r: 13 }
    ],
    sf6: [
      { cx: 810, cy: 114, r: 12 }, { cx: 838, cy: 114, r: 12 },
      { cx: 1082, cy: 114, r: 12 }, { cx: 1110, cy: 114, r: 12 }
    ],
    ffcotw: [
      { cx: 774, cy: 56, r: 12 }, { cx: 806, cy: 56, r: 12 },
      { cx: 1114, cy: 56, r: 12 }, { cx: 1146, cy: 56, r: 12 }
    ],
    mk1: [
      { cx: 780, cy: 54, r: 11 }, { cx: 812, cy: 54, r: 11 },
      { cx: 1108, cy: 54, r: 11 }, { cx: 1140, cy: 54, r: 11 }
    ]
  };

  const CUTOUT_PRESETS = {
    t8_orbs:   { shape: 'circle', count: 3, cx: 770, cy: 54, radius: 13, width: 106, height: 28, spacing: 34 },
    t8_window: { shape: 'pill',   count: 1, cx: 770, cy: 54, radius: 14, width: 108, height: 28, spacing: 34 },
    sf6_orbs:  { shape: 'circle', count: 2, cx: 824, cy: 114, radius: 12, width: 64, height: 26, spacing: 28 }
  };

  function mirrorCutouts(c) {
    if (!c || !c.enabled) return null;
    return { ...c, cx: Math.round(1920 - Number(c.cx ?? 770)) };
  }

  function swapColorBindingSide(b) {
    if (b === 'p1') return 'p2';
    if (b === 'p2') return 'p1';
    if (b === 'p1_2') return 'p2_2';
    if (b === 'p2_2') return 'p1_2';
    return b || '';
  }

  const TEXT_BINDINGS = [
    { group: 'Player 1', items: [
      ['p1.sponsor_name', 'P1 Sponsor + Name'],
      ['p1.name', 'P1 Name Only'],
      ['p1.sponsor', 'P1 Sponsor / Tag'],
      ['p1.score', 'P1 Score'],
      ['p1.character', 'P1 Character'],
      ['p1.handle', 'P1 @Handle (Twitter/X)'],
      ['p1.seed', 'P1 Seed (#1)'],
      ['p1.bracket', 'P1 Bracket ([W]/[L])'],
      ['p1.pronouns', 'P1 Pronouns'],
      ['p1.partner', 'P1 Partner (2v2)'],
      ['p1.variant', 'P1 Variant / Fuse'],
      ['p1.country_iso', 'P1 Country ISO (ESP)']
    ]},
    { group: 'Player 2', items: [
      ['p2.sponsor_name', 'P2 Sponsor + Name'],
      ['p2.name', 'P2 Name Only'],
      ['p2.sponsor', 'P2 Sponsor / Tag'],
      ['p2.score', 'P2 Score'],
      ['p2.character', 'P2 Character'],
      ['p2.handle', 'P2 @Handle (Twitter/X)'],
      ['p2.seed', 'P2 Seed (#2)'],
      ['p2.bracket', 'P2 Bracket ([W]/[L])'],
      ['p2.pronouns', 'P2 Pronouns'],
      ['p2.partner', 'P2 Partner (2v2)'],
      ['p2.variant', 'P2 Variant / Fuse'],
      ['p2.country_iso', 'P2 Country ISO (JPN)']
    ]},
    { group: 'Match & Static', items: [
      ['match.round_format', 'Round · Format'],
      ['match.round', 'Round / Phase Only'],
      ['match.format', 'Format Only (FT3/BO5)'],
      ['match.tournament', 'Tournament Name'],
      ['match.stage', 'Smash Stage'],
      ['static', 'Static / Custom Text']
    ]},
    { group: 'Event Bar', items: [
      ['eventBar.title', '🏷️ Event Bar Title'],
      ['eventBar.subtitle', '🏷️ Event Bar Subtitle / Round'],
      ['eventBar.ticker', '🏷️ Event Bar Ticker / Social']
    ]},
    { group: 'Commentators', items: [
      ['casters.c1_name', '🎙️ Caster 1 Name'],
      ['casters.c1_handle', '🎙️ Caster 1 @Handle'],
      ['casters.c1_role', '🎙️ Caster 1 Role'],
      ['casters.c1_full', '🎙️ Caster 1 (Role + Name + @Handle)'],
      ['casters.c2_name', '🎙️ Caster 2 Name'],
      ['casters.c2_handle', '🎙️ Caster 2 @Handle'],
      ['casters.c2_role', '🎙️ Caster 2 Role'],
      ['casters.c2_full', '🎙️ Caster 2 (Role + Name + @Handle)'],
      ['casters.c3_name', '🎙️ Caster 3 Name'],
      ['casters.c3_handle', '🎙️ Caster 3 @Handle'],
      ['casters.c3_role', '🎙️ Caster 3 Role'],
      ['casters.all_names', '🎙️ All Casters (1 Line)']
    ]}
  ];

  const FLAG_BINDINGS = [
    ['p1.flags_auto', 'P1 Auto Flags (follows Panel)'],
    ['p1.flag', 'P1 Country Flag'],
    ['p1.region', 'P1 Region / State Flag'],
    ['p2.flags_auto', 'P2 Auto Flags (follows Panel)'],
    ['p2.flag', 'P2 Country Flag'],
    ['p2.region', 'P2 Region / State Flag']
  ];

  const MEDIA_BINDINGS = [
    ['p1.char_render', 'P1 Character Render'],
    ['p2.char_render', 'P2 Character Render'],
    ['p1.avatar', 'P1 Profile Avatar'],
    ['p2.avatar', 'P2 Profile Avatar'],
    ['p1.stock', 'P1 Smash Stock Icon'],
    ['p2.stock', 'P2 Smash Stock Icon'],
    ['match.logo', 'Tournament Event Logo'],
    ['eventBar.logo', '🏷️ Event Bar Logo'],
    ['casters.logo', '🎙️ Commentators Logo']
  ];

  const CONDITIONS = [
    ['always', 'Always Visible'],
    ['p1.matchPoint', '🔥 Only when P1 Match Point'],
    ['p2.matchPoint', '🔥 Only when P2 Match Point'],
    ['p1.hasSponsor', 'Only if P1 has Sponsor'],
    ['p2.hasSponsor', 'Only if P2 has Sponsor'],
    ['p1.hasFlag', 'Only if P1 has Flag'],
    ['p2.hasFlag', 'Only if P2 has Flag'],
    ['p1.hasHandle', 'Only if P1 has @Handle'],
    ['p2.hasHandle', 'Only if P2 has @Handle'],
    ['p1.hasSeed', 'Only if P1 Seed ON'],
    ['p2.hasSeed', 'Only if P2 Seed ON'],
    ['p1.hasChar', 'Only if P1 Characters ON'],
    ['p2.hasChar', 'Only if P2 Characters ON'],
    ['p1.bracketW', 'Only if P1 in Winners [W]'],
    ['p1.bracketL', 'Only if P1 in Losers [L]'],
    ['p2.bracketW', 'Only if P2 in Winners [W]'],
    ['p2.bracketL', 'Only if P2 in Losers [L]'],
    ['match.hasFormat', 'Only if Format ON'],
    ['match.hasLogo', 'Only if Event Logo exists'],
    ['match.showEventBar', '🏷️ Only when Event Bar ON'],
    ['eventBar.hasSubtitle', '🏷️ Event Bar Subtitle ON'],
    ['eventBar.hasTicker', '🏷️ Event Bar Ticker non-empty'],
    ['eventBar.hasLogo', '🏷️ Event Bar Logo ON'],
    ['match.showCommentators', '🎙️ Only when Commentators ON'],
    ['casters.hasC1', '🎙️ Caster 1 active'],
    ['casters.hasC2', '🎙️ Caster 2 active'],
    ['casters.hasC3', '🎙️ Caster 3 active'],
    ['casters.hasLogo', '🎙️ Commentators Logo ON']
  ];

  const CLIP_PRESETS = [
    ['', '▭ Rectangle'],
    ['polygon(0% 0%, 100% 0%, 82% 100%, 0% 100%)', '⧄ Inner Slant /'],
    ['polygon(0% 0%, 82% 0%, 100% 100%, 0% 100%)', '⧅ Inner Slant \\'],
    ['polygon(14% 0%, 100% 0%, 86% 100%, 0% 100%)', '▱ Blade /'],
    ['polygon(0% 0%, 86% 0%, 100% 100%, 14% 100%)', '▱ Blade \\'],
    ['polygon(0% 0%, 100% 0%, 86% 100%, 14% 100%)', '⏢ Trapezoid'],
    ['polygon(0% 0%, 84% 0%, 100% 50%, 84% 100%, 0% 100%, 14% 50%)', '➤ Chevron'],
    ['polygon(14% 0%, 86% 0%, 100% 50%, 86% 100%, 14% 100%, 0% 50%)', '⬡ Hexagon'],
    ['circle(50% at 50% 50%)', '● Circle']
  ];

  const BLEND_MODES = [
    ['normal', 'Normal'],
    ['multiply', 'Multiply'],
    ['overlay', 'Overlay'],
    ['soft-light', 'Soft Light'],
    ['screen', 'Screen'],
    ['hard-light', 'Hard Light'],
    ['lighten', 'Lighten'],
    ['darken', 'Darken']
  ];

  function parsePoly4(clipPath) {
    const def = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }];
    const s = String(clipPath || '').trim();
    const m = s.match(/^polygon\((.+)\)$/i);
    if (!m) return def;
    const pts = m[1].split(',').map(part => {
      const toks = part.trim().split(/\s+/);
      if (toks.length < 2) return null;
      const toPct = (tok) => {
        if (tok === '0' || tok === '0px') return 0;
        const mp = tok.match(/^(-?\d+(?:\.\d+)?)%$/);
        if (mp) return Math.max(0, Math.min(100, Math.round(Number(mp[1]))));
        const mc = tok.match(/^calc\(100%\s*-\s*(\d+(?:\.\d+)?)px\)$/i);
        if (mc) return Math.max(0, Math.min(100, Math.round(100 - Math.min(40, Number(mc[1])))));
        const mpx = tok.match(/^(\d+(?:\.\d+)?)px$/i);
        if (mpx) return Math.max(0, Math.min(100, Math.round(Math.min(40, Number(mpx[1])))));
        return null;
      };
      const x = toPct(toks[0]);
      const y = toPct(toks[1]);
      return (x !== null && y !== null) ? { x, y } : null;
    }).filter(Boolean);
    return pts.length === 4 ? pts : def;
  }

  function formatPoly4(pts) {
    const isRect = pts.length === 4
      && pts[0].x === 0 && pts[0].y === 0
      && pts[1].x === 100 && pts[1].y === 0
      && pts[2].x === 100 && pts[2].y === 100
      && pts[3].x === 0 && pts[3].y === 100;
    if (isRect) return '';
    return `polygon(${pts.map(p => `${Math.round(p.x)}% ${Math.round(p.y)}%`).join(', ')})`;
  }

  function mirrorClipPath(clipPath) {
    const s = String(clipPath || '').trim();
    if (!s || /^circle\(/i.test(s)) return s;
    const m = s.match(/^polygon\((.+)\)$/i);
    if (!m) return s;
    const rawPts = m[1].split(',').map(p => p.trim()).filter(Boolean);
    const flipCoord = (tok) => {
      if (tok === '0' || tok === '0px' || tok === '0%') return '100%';
      if (tok === '100%') return '0%';
      const mp = tok.match(/^(-?\d+(?:\.\d+)?)%$/);
      if (mp) {
        const v = Math.round((100 - Number(mp[1])) * 10) / 10;
        return `${v}%`;
      }
      const mc = tok.match(/^calc\(100%\s*-\s*(\d+(?:\.\d+)?)px\)$/i);
      if (mc) return `${mc[1]}px`;
      const mpx = tok.match(/^(\d+(?:\.\d+)?)px$/i);
      if (mpx) return `calc(100% - ${mpx[1]}px)`;
      return tok;
    };
    const flipped = rawPts.map(pt => {
      const toks = pt.split(/\s+/);
      if (toks.length < 2) return pt;
      return `${flipCoord(toks[0])} ${toks.slice(1).join(' ')}`;
    });
    // Preserve TL -> TR -> BR -> BL handle order on 4-point polygons!
    if (flipped.length === 4) {
      return `polygon(${flipped[1]}, ${flipped[0]}, ${flipped[3]}, ${flipped[2]})`;
    }
    return `polygon(${flipped.join(', ')})`;
  }

  function isP2Layer(l) {
    return Boolean(l && (l.group === 'p2' || /^p2\./.test(l.binding || '')));
  }

  function resolveClipPresetForLayer(presetClip, l) {
    if (!presetClip) return '';
    return isP2Layer(l) ? mirrorClipPath(presetClip) : presetClip;
  }

  const ANIM_PRESETS = [
    ['none', 'None'],
    ['fade', 'Fade In'],
    ['slide-left', 'Slide From Left'],
    ['slide-right', 'Slide From Right'],
    ['slide-down', 'Drop From Top'],
    ['slide-up', 'Slide From Bottom'],
    ['scale-pop', 'Scale Pop'],
    ['center-wipe', 'Center Wipe Out'],
    ['wipe-left', 'Wipe Left → Right'],
    ['wipe-right', 'Wipe Right → Left']
  ];

  const EASY_SHADOW_PRESETS = [
    { key: 'none',   label: 'None',   val: '' },
    { key: 'crisp',  label: 'Crisp',  val: '0 2px 6px rgba(0,0,0,0.8)' },
    { key: 'strong', label: 'Strong', val: '0 3px 10px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)' },
    { key: 'glow',   label: 'Glow',   val: '0 0 12px rgba(255,255,255,0.45), 0 2px 6px rgba(0,0,0,0.85)' }
  ];

  const TYPE_ICON = { image: '🖼️', video: '🎬', shape: '▭', text: '🔤', flag: '🏳️', media: '🎨' };

  /** Declarative Easy Mode Scorebar Data Elements (covers all 5 real Tekken/FGC references!) */
  const EASY_ELEMENTS = [
    {
      key: 'names', icon: '👤', label: 'Player Names', hint: 'Sponsor + Name (Auto-Fit)',
      match: (l) => l.type === 'text' && ['p1.sponsor_name', 'p2.sponsor_name', 'p1.name', 'p2.name'].includes(l.binding),
      createPair: () => [
        { id: 'lyr_p1_name', name: 'P1 Sponsor + Name', type: 'text', binding: 'p1.sponsor_name', group: 'p1', visible: true, locked: false, z: 30, x: 268, y: 14, w: 344, h: 48, fontFamily: 'Barlow Condensed', fontSize: 30, minFontSize: 13, autoFit: true, fontWeight: 800, italic: false, uppercase: true, letterSpacing: 1, align: 'left', color: '#ffffff', sponsorColor: '#facc15', shadow: '0 2px 6px rgba(0,0,0,0.8)', animIn: 'slide-left', animDelay: 60 },
        { id: 'lyr_p2_name', name: 'P2 Sponsor + Name', type: 'text', binding: 'p2.sponsor_name', group: 'p2', visible: true, locked: false, z: 30, x: 1308, y: 14, w: 344, h: 48, fontFamily: 'Barlow Condensed', fontSize: 30, minFontSize: 13, autoFit: true, fontWeight: 800, italic: false, uppercase: true, letterSpacing: 1, align: 'right', color: '#ffffff', sponsorColor: '#38bdf8', shadow: '0 2px 6px rgba(0,0,0,0.8)', animIn: 'slide-right', animDelay: 60 }
      ]
    },
    {
      key: 'scores', icon: '🔢', label: 'Scores (0 - 0)', hint: 'Live P1 & P2 points',
      match: (l) => l.type === 'text' && ['p1.score', 'p2.score'].includes(l.binding),
      createPair: () => [
        { id: 'lyr_p1_score', name: 'P1 Score', type: 'text', binding: 'p1.score', group: 'p1', visible: true, locked: false, z: 35, x: 626, y: 12, w: 72, h: 52, fontFamily: 'Barlow Condensed', fontSize: 38, minFontSize: 18, autoFit: true, fontWeight: 900, uppercase: true, align: 'center', color: '#ffffff', shadow: '0 2px 6px rgba(0,0,0,0.8)', animIn: 'scale-pop', animDelay: 90, scoreAnim: 'pop' },
        { id: 'lyr_p2_score', name: 'P2 Score', type: 'text', binding: 'p2.score', group: 'p2', visible: true, locked: false, z: 35, x: 1222, y: 12, w: 72, h: 52, fontFamily: 'Barlow Condensed', fontSize: 38, minFontSize: 18, autoFit: true, fontWeight: 900, uppercase: true, align: 'center', color: '#ffffff', shadow: '0 2px 6px rgba(0,0,0,0.8)', animIn: 'scale-pop', animDelay: 90, scoreAnim: 'pop' }
      ]
    },
    {
      key: 'round', icon: '🏆', label: 'Round & Format', hint: 'Center phase (e.g. Winners Finals · FT3)',
      match: (l) => l.type === 'text' && ['match.round_format', 'match.round'].includes(l.binding),
      createPair: () => [
        { id: 'lyr_round', name: 'Round & Format', type: 'text', binding: 'match.round_format', group: 'center', visible: true, locked: false, z: 35, x: 814, y: 11, w: 292, h: 36, fontFamily: 'Barlow Condensed', fontSize: 18, minFontSize: 11, autoFit: true, fontWeight: 800, uppercase: true, letterSpacing: 1.2, align: 'center', color: '#f8fafc', shadow: '0 2px 6px rgba(0,0,0,0.8)', animIn: 'slide-down', animDelay: 30 }
      ]
    },
    {
      key: 'flags', icon: '🏳️', label: 'Flags', hint: 'Country / Region (drag anywhere)',
      match: (l) => l.type === 'flag' && ['p1.flags_auto', 'p2.flags_auto', 'p1.flag', 'p2.flag'].includes(l.binding),
      createPair: () => [
        { id: 'lyr_p1_flag', name: 'P1 Flags', type: 'flag', binding: 'p1.flags_auto', group: 'p1', visible: true, locked: false, z: 25, x: 204, y: 20, w: 54, h: 36, objectFit: 'cover', borderRadius: 3, flagFade: 'none', shadow: '0 2px 6px rgba(0,0,0,0.45)', animIn: 'slide-left', animDelay: 40 },
        { id: 'lyr_p2_flag', name: 'P2 Flags', type: 'flag', binding: 'p2.flags_auto', group: 'p2', visible: true, locked: false, z: 25, x: 1662, y: 20, w: 54, h: 36, objectFit: 'cover', borderRadius: 3, flagFade: 'none', shadow: '0 2px 6px rgba(0,0,0,0.45)', animIn: 'slide-right', animDelay: 40 }
      ]
    },
    {
      key: 'iso', icon: '🌐', label: 'Country Code (ESP / JPN)', hint: '3-letter country tag text',
      match: (l) => l.type === 'text' && ['p1.country_iso', 'p2.country_iso'].includes(l.binding),
      createPair: () => [
        { id: 'lyr_p1_iso', name: 'P1 Country ISO', type: 'text', binding: 'p1.country_iso', group: 'p1', visible: true, locked: false, z: 33, x: 196, y: 20, w: 46, h: 36, fontFamily: 'Barlow Condensed', fontSize: 16, minFontSize: 10, autoFit: true, fontWeight: 800, uppercase: true, align: 'center', color: '#e2e8f0', shadow: '0 1px 4px rgba(0,0,0,0.8)', animIn: 'fade' },
        { id: 'lyr_p2_iso', name: 'P2 Country ISO', type: 'text', binding: 'p2.country_iso', group: 'p2', visible: true, locked: false, z: 33, x: 1678, y: 20, w: 46, h: 36, fontFamily: 'Barlow Condensed', fontSize: 16, minFontSize: 10, autoFit: true, fontWeight: 800, uppercase: true, align: 'center', color: '#e2e8f0', shadow: '0 1px 4px rgba(0,0,0,0.8)', animIn: 'fade' }
      ]
    },
    {
      key: 'handle', icon: '🐦', label: '@Handle (Twitter / X)', hint: 'Social tag inside or above bar',
      match: (l) => l.type === 'text' && ['p1.handle', 'p2.handle'].includes(l.binding),
      createPair: () => [
        { id: 'lyr_p1_handle', name: 'P1 @Handle', type: 'text', binding: 'p1.handle', group: 'p1', visible: true, locked: false, z: 32, x: 500, y: 24, w: 116, h: 28, fontFamily: 'Barlow Condensed', fontSize: 14, minFontSize: 10, autoFit: true, fontWeight: 700, uppercase: false, align: 'right', color: '#cbd5e1', shadow: '0 1px 4px rgba(0,0,0,0.8)', condition: 'p1.hasHandle', animIn: 'fade', animDelay: 100 },
        { id: 'lyr_p2_handle', name: 'P2 @Handle', type: 'text', binding: 'p2.handle', group: 'p2', visible: true, locked: false, z: 32, x: 1304, y: 24, w: 116, h: 28, fontFamily: 'Barlow Condensed', fontSize: 14, minFontSize: 10, autoFit: true, fontWeight: 700, uppercase: false, align: 'left', color: '#cbd5e1', shadow: '0 1px 4px rgba(0,0,0,0.8)', condition: 'p2.hasHandle', animIn: 'fade', animDelay: 100 }
      ]
    },
    {
      key: 'seed', icon: '#️⃣', label: 'Seed (#1 / #2)', hint: 'Tournament seeding tag',
      match: (l) => l.type === 'text' && ['p1.seed', 'p2.seed'].includes(l.binding),
      createPair: () => [
        { id: 'lyr_p1_seed', name: 'P1 Seed', type: 'text', binding: 'p1.seed', group: 'p1', visible: true, locked: false, z: 33, x: 146, y: 20, w: 42, h: 34, fontFamily: 'Barlow Condensed', fontSize: 16, minFontSize: 11, autoFit: true, fontWeight: 800, uppercase: true, align: 'center', color: '#facc15', shadow: '0 1px 4px rgba(0,0,0,0.85)', condition: 'p1.hasSeed', animIn: 'fade' },
        { id: 'lyr_p2_seed', name: 'P2 Seed', type: 'text', binding: 'p2.seed', group: 'p2', visible: true, locked: false, z: 33, x: 1732, y: 20, w: 42, h: 34, fontFamily: 'Barlow Condensed', fontSize: 16, minFontSize: 11, autoFit: true, fontWeight: 800, uppercase: true, align: 'center', color: '#facc15', shadow: '0 1px 4px rgba(0,0,0,0.85)', condition: 'p2.hasSeed', animIn: 'fade' }
      ]
    },
    {
      key: 'character', icon: '🥋', label: 'Character Name', hint: 'Active fighter name',
      match: (l) => l.type === 'text' && ['p1.character', 'p2.character'].includes(l.binding),
      createPair: () => [
        { id: 'lyr_p1_char', name: 'P1 Character', type: 'text', binding: 'p1.character', group: 'p1', visible: true, locked: false, z: 31, x: 268, y: 70, w: 180, h: 24, fontFamily: 'Barlow Condensed', fontSize: 14, minFontSize: 10, autoFit: true, fontWeight: 700, uppercase: true, align: 'left', color: '#e2e8f0', shadow: '0 1px 4px rgba(0,0,0,0.85)', condition: 'p1.hasChar', animIn: 'fade' },
        { id: 'lyr_p2_char', name: 'P2 Character', type: 'text', binding: 'p2.character', group: 'p2', visible: true, locked: false, z: 31, x: 1472, y: 70, w: 180, h: 24, fontFamily: 'Barlow Condensed', fontSize: 14, minFontSize: 10, autoFit: true, fontWeight: 700, uppercase: true, align: 'right', color: '#e2e8f0', shadow: '0 1px 4px rgba(0,0,0,0.85)', condition: 'p2.hasChar', animIn: 'fade' }
      ]
    },
    {
      key: 'bracket', icon: '🏷️', label: 'Bracket ([W] / [L])', hint: 'Winners / Losers side tag',
      match: (l) => l.type === 'text' && ['p1.bracket', 'p2.bracket'].includes(l.binding),
      createPair: () => [
        { id: 'lyr_p1_brk', name: 'P1 Bracket', type: 'text', binding: 'p1.bracket', group: 'p1', visible: true, locked: false, z: 34, x: 580, y: 18, w: 40, h: 36, fontFamily: 'Barlow Condensed', fontSize: 16, minFontSize: 11, autoFit: true, fontWeight: 900, uppercase: true, align: 'center', color: '#fde047', shadow: '0 1px 4px rgba(0,0,0,0.85)', animIn: 'fade' },
        { id: 'lyr_p2_brk', name: 'P2 Bracket', type: 'text', binding: 'p2.bracket', group: 'p2', visible: true, locked: false, z: 34, x: 1300, y: 18, w: 40, h: 36, fontFamily: 'Barlow Condensed', fontSize: 16, minFontSize: 11, autoFit: true, fontWeight: 900, uppercase: true, align: 'center', color: '#fde047', shadow: '0 1px 4px rgba(0,0,0,0.85)', animIn: 'fade' }
      ]
    },
    {
      key: 'matchpoint', icon: '🔥', label: 'Match Point Badge', hint: 'Appears automatically on match point',
      match: (l) => l.condition === 'p1.matchPoint' || l.condition === 'p2.matchPoint',
      createPair: () => [
        { id: 'lyr_p1_mp', name: 'P1 Match Point', type: 'text', binding: 'static', staticText: 'MATCH POINT', group: 'p1', visible: true, locked: false, z: 45, x: 268, y: 70, w: 132, h: 24, fontFamily: 'Barlow Condensed', fontSize: 12, minFontSize: 10, autoFit: true, fontWeight: 900, uppercase: true, letterSpacing: 1.4, align: 'center', color: '#ffffff', bgColor: 'linear-gradient(90deg,#dc2626,#f97316)', borderRadius: 4, condition: 'p1.matchPoint', animIn: 'fade' },
        { id: 'lyr_p2_mp', name: 'P2 Match Point', type: 'text', binding: 'static', staticText: 'MATCH POINT', group: 'p2', visible: true, locked: false, z: 45, x: 1520, y: 70, w: 132, h: 24, fontFamily: 'Barlow Condensed', fontSize: 12, minFontSize: 10, autoFit: true, fontWeight: 900, uppercase: true, letterSpacing: 1.4, align: 'center', color: '#ffffff', bgColor: 'linear-gradient(90deg,#f97316,#dc2626)', borderRadius: 4, condition: 'p2.matchPoint', animIn: 'fade' }
      ]
    },
    {
      key: 'logo', icon: '🏟️', label: 'Tournament Logo', hint: 'Auto-synced event logo',
      match: (l) => l.type === 'media' && l.binding === 'match.logo',
      createPair: () => [
        { id: 'lyr_event_logo', name: 'Tournament Logo', type: 'media', binding: 'match.logo', group: 'center', visible: true, locked: false, z: 42, x: 924, y: 56, w: 72, h: 72, objectFit: 'contain', borderRadius: 6, condition: 'match.hasLogo', animIn: 'scale-pop' }
      ]
    },
    /* --- EVENT BAR LOWER-THIRD ELEMENTS --- */
    {
      key: 'eb_title', section: 'eventbar', icon: '🏷️', label: 'Event Title', hint: 'Main tournament / event title',
      match: (l) => l.type === 'text' && l.binding === 'eventBar.title',
      createPair: () => {
        const art = findEventBarArtLayer();
        const ax = art ? art.x : 660, ay = art ? art.y : 972, aw = art ? art.w : 600, ah = art ? art.h : 82;
        return [{ id: 'lyr_eb_title', name: '🏷️ Event Title', type: 'text', binding: 'eventBar.title', group: 'eventbar', visible: true, locked: false, z: 65, x: Math.round(ax + aw * 0.14), y: Math.round(ay + ah * 0.12), w: Math.round(aw * 0.72), h: Math.max(24, Math.round(ah * 0.44)), fontFamily: 'Barlow Condensed', fontSize: 26, minFontSize: 13, autoFit: true, fontWeight: 900, uppercase: true, letterSpacing: 1.4, align: 'center', color: '#ffffff', shadow: '0 2px 6px rgba(0,0,0,0.85)', condition: 'match.showEventBar', animIn: 'slide-up' }];
      }
    },
    {
      key: 'eb_subtitle', section: 'eventbar', icon: '📋', label: 'Event Subtitle / Round', hint: 'Auto Round · Format or custom text',
      match: (l) => l.type === 'text' && l.binding === 'eventBar.subtitle',
      createPair: () => {
        const art = findEventBarArtLayer();
        const ax = art ? art.x : 660, ay = art ? art.y : 972, aw = art ? art.w : 600, ah = art ? art.h : 82;
        return [{ id: 'lyr_eb_sub', name: '🏷️ Event Subtitle', type: 'text', binding: 'eventBar.subtitle', group: 'eventbar', visible: true, locked: false, z: 65, x: Math.round(ax + aw * 0.16), y: Math.round(ay + ah * 0.56), w: Math.round(aw * 0.68), h: Math.max(18, Math.round(ah * 0.34)), fontFamily: 'Barlow Condensed', fontSize: 16, minFontSize: 11, autoFit: true, fontWeight: 700, uppercase: true, letterSpacing: 1.2, align: 'center', color: '#cbd5e1', shadow: '0 1px 4px rgba(0,0,0,0.85)', condition: 'eventBar.hasSubtitle', animIn: 'slide-up' }];
      }
    },
    {
      key: 'eb_ticker', section: 'eventbar', icon: '📡', label: 'Event Ticker / Social', hint: 'Optional stream URL or info pill',
      match: (l) => l.type === 'text' && l.binding === 'eventBar.ticker',
      createPair: () => {
        const art = findEventBarArtLayer();
        const ax = art ? art.x : 660, ay = art ? art.y : 972, aw = art ? art.w : 600, ah = art ? art.h : 82;
        return [{ id: 'lyr_eb_ticker', name: '🏷️ Event Ticker', type: 'text', binding: 'eventBar.ticker', group: 'eventbar', visible: true, locked: false, z: 66, x: Math.round(ax + aw * 0.2), y: Math.round(ay - 24), w: Math.round(aw * 0.6), h: 22, fontFamily: 'Barlow Condensed', fontSize: 14, minFontSize: 10, autoFit: true, fontWeight: 700, uppercase: false, letterSpacing: 0.6, align: 'center', color: '#fde047', shadow: '0 1px 4px rgba(0,0,0,0.9)', condition: 'eventBar.hasTicker', animIn: 'fade' }];
      }
    },
    {
      key: 'eb_logo', section: 'eventbar', icon: '🏟️', label: 'Event Bar Logo', hint: 'Synced tournament / custom logo',
      match: (l) => l.type === 'media' && l.binding === 'eventBar.logo',
      createPair: () => {
        const art = findEventBarArtLayer();
        const ax = art ? art.x : 660, ay = art ? art.y : 972, ah = art ? art.h : 82;
        const sz = Math.max(44, Math.min(76, Math.round(ah * 0.78)));
        return [{ id: 'lyr_eb_logo', name: '🏷️ Event Logo', type: 'media', binding: 'eventBar.logo', group: 'eventbar', visible: true, locked: false, z: 67, x: Math.round(ax + 16), y: Math.round(ay + (ah - sz) / 2), w: sz, h: sz, objectFit: 'contain', borderRadius: 6, condition: 'eventBar.hasLogo', animIn: 'scale-pop' }];
      }
    },
    /* --- COMMENTATORS LOWER-THIRD ELEMENTS --- */
    {
      key: 'cm_c1', section: 'commentators', icon: '🎙️', label: 'Caster 1 (Name + @Handle)', hint: 'Left commentator name & social handle',
      match: (l) => l.type === 'text' && ['casters.c1_name', 'casters.c1_handle'].includes(l.binding),
      createPair: () => {
        const art = findCommentatorsArtLayer();
        const ax = art ? art.x : 580, ay = art ? art.y : 956, aw = art ? art.w : 760, ah = art ? art.h : 84;
        const halfW = Math.round(aw * 0.44);
        return [
          { id: 'lyr_cm_c1_name', name: '🎙️ Caster 1 Name', type: 'text', binding: 'casters.c1_name', group: 'commentators', visible: true, locked: false, z: 75, x: Math.round(ax + aw * 0.04), y: Math.round(ay + ah * 0.14), w: halfW, h: Math.max(22, Math.round(ah * 0.44)), fontFamily: 'Barlow Condensed', fontSize: 24, minFontSize: 12, autoFit: true, fontWeight: 900, uppercase: true, letterSpacing: 1, align: 'center', color: '#ffffff', shadow: '0 2px 6px rgba(0,0,0,0.85)', condition: 'casters.hasC1', animIn: 'slide-up' },
          { id: 'lyr_cm_c1_handle', name: '🎙️ Caster 1 @Handle', type: 'text', binding: 'casters.c1_handle', group: 'commentators', visible: true, locked: false, z: 75, x: Math.round(ax + aw * 0.04), y: Math.round(ay + ah * 0.56), w: halfW, h: Math.max(16, Math.round(ah * 0.34)), fontFamily: 'Barlow Condensed', fontSize: 15, minFontSize: 10, autoFit: true, fontWeight: 700, uppercase: false, letterSpacing: 0.5, align: 'center', color: '#fde047', shadow: '0 1px 4px rgba(0,0,0,0.85)', condition: 'casters.hasC1', animIn: 'slide-up' }
        ];
      }
    },
    {
      key: 'cm_c2', section: 'commentators', icon: '🎙️', label: 'Caster 2 (Name + @Handle)', hint: 'Right commentator name & social handle',
      match: (l) => l.type === 'text' && ['casters.c2_name', 'casters.c2_handle'].includes(l.binding),
      createPair: () => {
        const art = findCommentatorsArtLayer();
        const ax = art ? art.x : 580, ay = art ? art.y : 956, aw = art ? art.w : 760, ah = art ? art.h : 84;
        const halfW = Math.round(aw * 0.44);
        return [
          { id: 'lyr_cm_c2_name', name: '🎙️ Caster 2 Name', type: 'text', binding: 'casters.c2_name', group: 'commentators', visible: true, locked: false, z: 75, x: Math.round(ax + aw * 0.52), y: Math.round(ay + ah * 0.14), w: halfW, h: Math.max(22, Math.round(ah * 0.44)), fontFamily: 'Barlow Condensed', fontSize: 24, minFontSize: 12, autoFit: true, fontWeight: 900, uppercase: true, letterSpacing: 1, align: 'center', color: '#ffffff', shadow: '0 2px 6px rgba(0,0,0,0.85)', condition: 'casters.hasC2', animIn: 'slide-up' },
          { id: 'lyr_cm_c2_handle', name: '🎙️ Caster 2 @Handle', type: 'text', binding: 'casters.c2_handle', group: 'commentators', visible: true, locked: false, z: 75, x: Math.round(ax + aw * 0.52), y: Math.round(ay + ah * 0.56), w: halfW, h: Math.max(16, Math.round(ah * 0.34)), fontFamily: 'Barlow Condensed', fontSize: 15, minFontSize: 10, autoFit: true, fontWeight: 700, uppercase: false, letterSpacing: 0.5, align: 'center', color: '#fde047', shadow: '0 1px 4px rgba(0,0,0,0.85)', condition: 'casters.hasC2', animIn: 'slide-up' }
        ];
      }
    },
    {
      key: 'cm_c3', section: 'commentators', icon: '🎙️', label: 'Caster 3 (Optional)', hint: 'Third analyst / co-caster slot',
      match: (l) => l.type === 'text' && ['casters.c3_name', 'casters.c3_handle'].includes(l.binding),
      createPair: () => {
        const art = findCommentatorsArtLayer();
        const ax = art ? art.x : 580, ay = art ? art.y : 956, aw = art ? art.w : 760, ah = art ? art.h : 84;
        const w3 = Math.round(aw * 0.30);
        return [
          { id: 'lyr_cm_c3_name', name: '🎙️ Caster 3 Name', type: 'text', binding: 'casters.c3_name', group: 'commentators', visible: true, locked: false, z: 75, x: Math.round(ax + aw * 0.35), y: Math.round(ay + ah * 0.14), w: w3, h: Math.max(22, Math.round(ah * 0.44)), fontFamily: 'Barlow Condensed', fontSize: 22, minFontSize: 12, autoFit: true, fontWeight: 900, uppercase: true, letterSpacing: 1, align: 'center', color: '#ffffff', shadow: '0 2px 6px rgba(0,0,0,0.85)', condition: 'casters.hasC3', animIn: 'slide-up' },
          { id: 'lyr_cm_c3_handle', name: '🎙️ Caster 3 @Handle', type: 'text', binding: 'casters.c3_handle', group: 'commentators', visible: true, locked: false, z: 75, x: Math.round(ax + aw * 0.35), y: Math.round(ay + ah * 0.56), w: w3, h: Math.max(16, Math.round(ah * 0.34)), fontFamily: 'Barlow Condensed', fontSize: 14, minFontSize: 10, autoFit: true, fontWeight: 700, uppercase: false, letterSpacing: 0.5, align: 'center', color: '#fde047', shadow: '0 1px 4px rgba(0,0,0,0.85)', condition: 'casters.hasC3', animIn: 'slide-up' }
        ];
      }
    },
    {
      key: 'cm_logo', section: 'commentators', icon: '🏟️', label: 'Commentators Logo', hint: 'Optional event logo on casters bar',
      match: (l) => l.type === 'media' && l.binding === 'casters.logo',
      createPair: () => {
        const art = findCommentatorsArtLayer();
        const ax = art ? art.x : 580, ay = art ? art.y : 956, ah = art ? art.h : 84;
        const sz = Math.max(40, Math.min(70, Math.round(ah * 0.76)));
        return [{ id: 'lyr_cm_logo', name: '🎙️ Casters Logo', type: 'media', binding: 'casters.logo', group: 'commentators', visible: true, locked: false, z: 76, x: Math.round(ax + 14), y: Math.round(ay + (ah - sz) / 2), w: sz, h: sz, objectFit: 'contain', borderRadius: 6, condition: 'casters.hasLogo', animIn: 'scale-pop' }];
      }
    }
  ];

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  let hostApi = null;
  let overlays = [];
  let activeId = '';
  let draft = null;
  let selectedLayerId = '';

  let studioMode = (() => {
    try { return localStorage.getItem('fgc_co_studio_mode') === 'pro' ? 'pro' : 'easy'; } catch { return 'easy'; }
  })();
  let easyStep = 1;
  let inspTab = 'layer';
  let bgKey = 'tekken8';
  let guidesVisible = false;
  let hudCrop = false;
  let liveMirror = true;
  let snapEnabled = true;
  let testMatchPoint = false;
  let testLongName = false;
  let previewEventBar = false;
  let previewCommentators = false;
  let isExpanded = false;
  let createPromptOpen = true;
  let hubScope = 'scorebar';
  let refMenuOpen = '';
  let pendingEasySlot = '';
  let polyEditMode = false;

  let undoStack = [];
  let redoStack = [];
  let saveTimer = null;
  let renderer = null;
  let rootHost = null;
  let scaleObserver = null;
  let pointerOp = null;
  let sideThumbRenderers = [];
  let hubThumbRenderers = [];
  let hubGridResizeObs = null;
  let lastSideGridEl = null;
  let sideGridResizeObs = null;

  function toast(msg) { hostApi?.toast?.(msg); }
  function getState() { return hostApi?.getState?.() || {}; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function getStudioPreviewState() {
    const s = clone(getState() || {});
    s.p1 = s.p1 || {};
    s.p2 = s.p2 || {};
    if (testLongName) {
      s.p1.sponsor = 'TEAM';
      s.p1.name = 'SUPERLONGPLAYERTAG';
      s.p2.sponsor = 'FGC';
      s.p2.name = 'VERYLONGRIVALNAME';
    } else {
      if (!s.p1.name) s.p1.name = 'PLAYER 1';
      if (!s.p2.name) s.p2.name = 'PLAYER 2';
    }
    if (!s.p1.handle) s.p1.handle = '@player1';
    if (!s.p2.handle) s.p2.handle = '@player2';
    if (!s.p1.character) s.p1.character = 'Jin Kazama';
    if (!s.p2.character) s.p2.character = 'Kazuya Mishima';
    if (!s.p1.seed) s.p1.seed = '1';
    if (!s.p2.seed) s.p2.seed = '2';
    if (!s.p1.bracket) s.p1.bracket = '[W]';
    if (!s.p2.bracket) s.p2.bracket = '[L]';
    if (!s.p1.flag && !s.p1.region) s.p1.flag = 'ES';
    if (!s.p2.flag && !s.p2.region) s.p2.flag = 'JP';
    if (!s.round) s.round = 'WINNERS FINALS';
    if (!s.format) s.format = 'FT3';
    s.eventBar = { ...(s.eventBar || {}) };
    if (!s.eventBar.title && !s.tournament) s.eventBar.title = 'FGC MAJOR CHAMPIONSHIP';
    if (!s.eventBar.subtitle) s.eventBar.subtitle = `${s.round} · ${s.format}`;
    if (!s.eventBar.tickerText) s.eventBar.tickerText = 'twitch.tv/fgc · Main Stage';
    s.commentators = { ...(s.commentators || {}) };
    if (!s.commentators.c1Name) s.commentators.c1Name = 'CASTER 1';
    if (!s.commentators.c1Handle) s.commentators.c1Handle = '@caster1';
    if (!s.commentators.c2Name) s.commentators.c2Name = 'CASTER 2';
    if (!s.commentators.c2Handle) s.commentators.c2Handle = '@caster2';
    if (!s.commentators.c3Name) s.commentators.c3Name = 'ANALYST 3';
    if (!s.commentators.c3Handle) s.commentators.c3Handle = '@analyst3';
    s.showHandle = true;
    s.showCharacters = true;
    s.showSeed = true;
    s.showFormat = true;
    if (s.flagMode === 'none') s.flagMode = 'country';
    return s;
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result || ''));
      fr.onerror = () => reject(new Error('Failed to read file'));
      fr.readAsDataURL(file);
    });
  }

  function loadImageFromSrc(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = src;
    });
  }

  /* -------------------------------------------------------------------------
     Offscreen Canvas Alpha Scanner (Auto-Detect Cropped Wing & Auto-Fit Text)
     ------------------------------------------------------------------------- */
  function scanImageAlphaRect(img, sx = 0, sy = 0, sw = 0, sh = 0) {
    const w = img.naturalWidth || img.width || 0;
    const h = img.naturalHeight || img.height || 0;
    if (!w || !h) return null;
    const c = document.createElement('canvas');
    // Cap scan buffer at 960x540 for ultra-fast <4ms execution
    const scale = Math.min(1, 960 / w);
    const cw = Math.max(1, Math.round(w * scale));
    const ch = Math.max(1, Math.round(h * scale));
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, cw, ch);
    const rx0 = Math.max(0, Math.floor((sx || 0) * scale));
    const ry0 = Math.max(0, Math.floor((sy || 0) * scale));
    const rx1 = Math.min(cw, Math.ceil(((sw ? (sx + sw) : w)) * scale));
    const ry1 = Math.min(ch, Math.ceil(((sh ? (sy + sh) : h)) * scale));
    if (rx1 <= rx0 || ry1 <= ry0) return null;
    const data = ctx.getImageData(rx0, ry0, rx1 - rx0, ry1 - ry0).data;
    const rw = rx1 - rx0;
    const rh = ry1 - ry0;
    let minX = rw, minY = rh, maxX = -1, maxY = -1;
    for (let y = 0; y < rh; y += 2) {
      const rowOff = y * rw * 4;
      for (let x = 0; x < rw; x += 2) {
        if (data[rowOff + x * 4 + 3] > 24) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) return null;
    return {
      x: Math.round((rx0 + minX) / scale),
      y: Math.round((ry0 + minY) / scale),
      w: Math.max(16, Math.round((maxX - minX + 2) / scale)),
      h: Math.max(16, Math.round((maxY - minY + 2) / scale))
    };
  }

  async function autoFitTextsToArtwork() {
    if (!draft) return;
    const mode = getArtworkMode();
    const resolveUrl = (rel) => (rel && window.FGC_CUSTOM_OVERLAY?.resolveAssetUrl)
      ? window.FGC_CUSTOM_OVERLAY.resolveAssetUrl(draft.id, rel, draft.updatedAt)
      : '';

    let p1Box = null;
    let ctrBox = null;

    if (mode === 'pieces') {
      const w1 = findWingP1Layer();
      if (w1 && w1.visible !== false) {
        p1Box = { x: w1.x, y: w1.y, w: w1.w, h: w1.h };
        if (w1.asset && w1.type === 'image') {
          try {
            const img = await loadImageFromSrc(resolveUrl(w1.asset));
            const b = scanImageAlphaRect(img);
            if (b && img.naturalWidth && img.naturalHeight) {
              const s = Math.min(w1.w / img.naturalWidth, w1.h / img.naturalHeight);
              const offX = (w1.w - img.naturalWidth * s) / 2;
              const offY = (w1.h - img.naturalHeight * s) / 2;
              p1Box = {
                x: Math.round(w1.x + offX + b.x * s),
                y: Math.round(w1.y + offY + b.y * s),
                w: Math.max(120, Math.round(b.w * s)),
                h: Math.max(24, Math.round(b.h * s))
              };
            }
          } catch {}
        }
      }
      const ctr = findCenterArtLayer();
      if (ctr && ctr.visible !== false && ctr.asset) {
        ctrBox = { x: ctr.x, y: ctr.y, w: ctr.w, h: ctr.h };
      }
    } else {
      const bg = findMainBgLayer();
      if (bg && bg.asset && bg.type === 'image') {
        try {
          const img = await loadImageFromSrc(resolveUrl(bg.asset));
          const sx = img.naturalWidth / 1920;
          const sy = img.naturalHeight / 1080;
          const bLeft = scanImageAlphaRect(img, 0, 0, Math.round(850 * sx), Math.round(240 * sy));
          if (bLeft) {
            p1Box = {
              x: Math.round(bLeft.x / sx),
              y: Math.round(bLeft.y / sy),
              w: Math.round(bLeft.w / sx),
              h: Math.round(bLeft.h / sy)
            };
          }
          const bCtr = scanImageAlphaRect(img, Math.round(740 * sx), 0, Math.round(440 * sx), Math.round(180 * sy));
          if (bCtr) {
            ctrBox = {
              x: Math.round(bCtr.x / sx),
              y: Math.round(bCtr.y / sy),
              w: Math.round(bCtr.w / sx),
              h: Math.round(bCtr.h / sy)
            };
          }
        } catch {}
      }
    }

    if (!p1Box) {
      toast('⚠️ Upload a Scorebar PNG first so we can fit texts inside it');
      return;
    }

    pushUndo();
    const padX = Math.max(10, Math.round(p1Box.w * 0.03));
    const padY = Math.max(3, Math.round(p1Box.h * 0.1));
    const innerH = Math.max(22, p1Box.h - padY * 2);

    const p1Flag = draft.layers.find(l => l.type === 'flag' && (l.binding || '').startsWith('p1.') && l.visible !== false);
    const p1Score = draft.layers.find(l => l.binding === 'p1.score' && l.visible !== false);
    const p1Name = draft.layers.find(l => (l.binding === 'p1.sponsor_name' || l.binding === 'p1.name') && l.visible !== false);
    const roundLyr = draft.layers.find(l => (l.binding === 'match.round_format' || l.binding === 'match.round') && l.visible !== false);

    let leftCursor = p1Box.x + padX;
    let rightLimit = p1Box.x + p1Box.w - padX;

    if (p1Flag) {
      const fh = Math.max(20, Math.min(40, innerH - 4));
      const fw = Math.round(fh * 1.45);
      p1Flag.x = leftCursor;
      p1Flag.y = Math.round(p1Box.y + (p1Box.h - fh) / 2);
      p1Flag.w = fw;
      p1Flag.h = fh;
      leftCursor += fw + 10;
      applyLiveMirrorGeometry(p1Flag, true);
    }

    if (p1Score) {
      const sw = Math.max(54, Math.min(82, Math.round(p1Box.h * 1.25)));
      p1Score.w = sw;
      p1Score.h = innerH;
      p1Score.x = Math.round(rightLimit - sw);
      p1Score.y = Math.round(p1Box.y + padY);
      p1Score.fontSize = Math.max(22, Math.min(44, Math.round(innerH * 0.78)));
      rightLimit = p1Score.x - 10;
      applyLiveMirrorGeometry(p1Score, true);
      applyLiveMirrorStyleProp(p1Score, 'fontSize', p1Score.fontSize, true);
    }

    if (p1Name) {
      p1Name.x = leftCursor;
      p1Name.y = Math.round(p1Box.y + padY);
      p1Name.w = Math.max(120, rightLimit - leftCursor);
      p1Name.h = innerH;
      p1Name.fontSize = Math.max(18, Math.min(34, Math.round(innerH * 0.64)));
      applyLiveMirrorGeometry(p1Name, true);
      applyLiveMirrorStyleProp(p1Name, 'fontSize', p1Name.fontSize, true);
    }

    if (roundLyr && ctrBox) {
      roundLyr.x = ctrBox.x + 12;
      roundLyr.y = ctrBox.y + 4;
      roundLyr.w = Math.max(120, ctrBox.w - 24);
      roundLyr.h = Math.max(22, ctrBox.h - 8);
      roundLyr.fontSize = Math.max(13, Math.min(24, Math.round(roundLyr.h * 0.54)));
    }

    scheduleSave(true);
    renderStudio();
    toast('✨ Auto-aligned text & flags inside your Scorebar artwork!');
  }

  /* -------------------------------------------------------------------------
     1-Click Game HUD Guide PNG Generator (1920×1080 Transparent Blueprint)
     ------------------------------------------------------------------------- */
  function downloadHudGuidePng(gameKey) {
    const key = (BACKDROP_MAP[gameKey] && !BACKDROP_MAP[gameKey].utility) ? gameKey : 'tekken8';
    const label = BACKDROP_MAP[key]?.label || 'Tekken 8';
    const guides = HUD_GUIDES[key] || HUD_GUIDES.tekken8;

    const c = document.createElement('canvas');
    c.width = 1920;
    c.height = 1080;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 1920, 1080);

    // Center axis guide X = 960
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.7)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(960, 0);
    ctx.lineTo(960, 260);
    ctx.stroke();
    ctx.setLineDash([]);

    // Red Game HUD Avoid Zones
    for (const g of guides) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.92)';
      ctx.lineWidth = 3;
      ctx.fillRect(g.l, g.t, g.w, g.h);
      ctx.strokeRect(g.l + 1.5, g.t + 1.5, g.w - 3, g.h - 3);
      ctx.fillStyle = '#fecaca';
      ctx.font = '800 18px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`GAME HUD: ${g.txt} (DO NOT COVER)`, g.l + g.w / 2, g.t + g.h / 2);
    }

    // Cyan Exact Round-Orb Circles (for Photoshop punch-out holes like PBRD / T8!)
    const orbs = HUD_ORB_GUIDES[key] || [];
    if (orbs.length) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      for (const o of orbs) {
        ctx.beginPath();
        ctx.arc(o.cx, o.cy, o.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#bae6fd';
      ctx.font = '800 13px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('P1 ORBS (CUT HOLES HERE)', 770, 26);
      ctx.fillText('P2 ORBS (CUT HOLES HERE)', 1150, 26);
    }

    // Green Recommended Scorebar Safe Zones
    const safeZones = [
      { l: 188, t: 10, w: 520, h: 58, txt: 'P1 WING SAFE ZONE (520×58 · X:188 Y:10)' },
      { l: 804, t: 6,  w: 312, h: 46, txt: 'CENTER PLATE (312×46)' },
      { l: 1212, t: 10, w: 520, h: 58, txt: 'P2 WING SAFE ZONE (520×58 · X:1212 Y:10)' }
    ];
    for (const z of safeZones) {
      ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.95)';
      ctx.lineWidth = 3;
      ctx.fillRect(z.l, z.t, z.w, z.h);
      ctx.strokeRect(z.l + 1.5, z.t + 1.5, z.w - 3, z.h - 3);
      ctx.fillStyle = '#dcfce7';
      ctx.font = '800 15px Inter, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(z.txt, z.l + z.w / 2, z.t + z.h / 2);
    }

    // Legend banner at bottom
    ctx.fillStyle = 'rgba(9, 12, 20, 0.88)';
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.8)';
    ctx.lineWidth = 2;
    ctx.fillRect(420, 960, 1080, 76);
    ctx.strokeRect(420, 960, 1080, 76);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 22px Inter, Arial, sans-serif';
    ctx.fillText(`FGC Open Scorebars — ${label} 1920×1080 Design Guide`, 960, 988);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 16px Inter, Arial, sans-serif';
    ctx.fillText('Draw inside GREEN zones (avoid RED game HUD). Hide this guide layer before exporting transparent PNG!', 960, 1018);

    const a = document.createElement('a');
    a.download = `FGC_Scorebar_Guide_${key}_1920x1080.png`;
    a.href = c.toDataURL('image/png');
    a.click();
    toast(`📐 Downloaded ${label} 1920×1080 HUD Guide PNG!`);
  }

  /** Download the exact 1920×1080 base gameplay screenshot preview for any game (Photoshop reference layer!) */
  async function downloadGamePreviewRef(gameKey) {
    const key = (BACKDROP_MAP[gameKey] && BACKDROP_MAP[gameKey].img) ? gameKey : 'tekken8';
    const bg = BACKDROP_MAP[key];
    if (!bg?.img) return;
    try {
      const img = await loadImageFromSrc(bg.img);
      const c = document.createElement('canvas');
      c.width = 1920;
      c.height = 1080;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 1920, 1080);
      const a = document.createElement('a');
      a.download = `FGC_BaseRef_${key}_1920x1080.png`;
      a.href = c.toDataURL('image/png');
      a.click();
      toast(`🖼️ Downloaded ${bg.label} 1920×1080 Base Reference!`);
    } catch {
      // Direct fallback download if canvas export fails
      const a = document.createElement('a');
      a.download = `FGC_BaseRef_${key}_1920x1080.jpg`;
      a.href = bg.img;
      a.click();
      toast(`🖼️ Downloading ${bg.label} Base Reference...`);
    }
  }

  function buildReferencesDropdownHtml(menuId, alignDir = 'up', compact = false) {
    const isOpen = refMenuOpen === menuId;
    const rowsHtml = GAME_BACKDROP_ENTRIES.map(([k, v]) => `
      <div class="co-ref-row">
        <div class="co-ref-thumb" style="background-image:url('${esc(v.img)}');"></div>
        <div class="co-ref-info">
          <strong>${esc(v.label)}</strong>
          <span>1920×1080</span>
        </div>
        <div class="co-ref-btns">
          <button type="button" class="co-btn is-sm is-primary" data-co-dl-ref="${esc(k)}" title="Download 1920×1080 gameplay reference image">🖼️ Preview</button>
          <button type="button" class="co-btn is-sm" data-co-dl-guide="${esc(k)}" title="Download transparent 1920×1080 HUD Safe-Zone Guide PNG">📐 Guide</button>
        </div>
      </div>
    `).join('');
    return `
      <div class="co-ref-dd ${isOpen ? 'is-open' : ''} ${alignDir === 'down' ? 'is-down' : 'is-up'} ${compact ? 'is-compact' : ''}">
        <button type="button" class="co-btn ${compact ? 'is-sm co-guide-btn' : 'co-guide-btn'}" data-co-ref-toggle="${esc(menuId)}">
          🖼️ Base References (1080p) ${isOpen ? '▴' : '▾'}
        </button>
        ${isOpen ? `
          <div class="co-ref-popover" role="dialog" aria-label="1080p Game Base References">
            <div class="co-ref-pop-head">
              <div>
                <strong>🖼️ 1920×1080 Base References &amp; HUD Guides</strong>
                <span>Download the real gameplay screenshot (Photoshop base layer) or transparent HUD Guide for any game.</span>
              </div>
              <button type="button" class="co-btn is-sm" data-co-ref-close="1" title="Close">✕</button>
            </div>
            <div class="co-ref-list">${rowsHtml}</div>
            <div class="co-ref-pop-foot">
              <span>💡 Tip: Place the Preview image as your bottom layer in Photoshop (1920×1080).</span>
              <button type="button" class="co-btn is-sm" data-co-act="dl-psd-jsx">🧩 Photoshop .jsx</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  /* -------------------------------------------------------------------------
     Undo / Redo & Selection
     ------------------------------------------------------------------------- */
  function pushUndo() {
    if (!draft) return;
    undoStack.push(JSON.stringify(draft));
    if (undoStack.length > 50) undoStack.shift();
    redoStack = [];
  }

  function applyUndo() {
    if (!undoStack.length || !draft) return;
    redoStack.push(JSON.stringify(draft));
    draft = JSON.parse(undoStack.pop());
    if (!draft.layers.some(l => l.id === selectedLayerId)) {
      selectedLayerId = pickDefaultSelectableLayer()?.id || '';
    }
    scheduleSave(true);
    renderStudio();
    toast('↩ Undo');
  }

  function applyRedo() {
    if (!redoStack.length || !draft) return;
    undoStack.push(JSON.stringify(draft));
    draft = JSON.parse(redoStack.pop());
    scheduleSave(true);
    renderStudio();
    toast('↪ Redo');
  }

  function getSelectedLayer() {
    return draft?.layers?.find(l => l.id === selectedLayerId) || null;
  }

  function pickDefaultSelectableLayer() {
    if (!draft?.layers?.length) return null;
    return draft.layers.find(l => l.visible !== false && !l.locked && l.binding === 'p1.sponsor_name')
      || draft.layers.find(l => l.visible !== false && !l.locked && (l.type === 'text' || l.type === 'flag'))
      || draft.layers.find(l => l.visible !== false && !l.locked)
      || draft.layers[0];
  }

  function getArtworkMode() {
    if (!draft) return 'pieces';
    if (draft.artworkMode === 'pieces' || draft.artworkMode === 'full') return draft.artworkMode;
    return draft.layers.some(l => l.id === 'lyr_wing_p1' || l.id === 'lyr_wing_p2') ? 'pieces' : 'full';
  }

  /* -------------------------------------------------------------------------
     Slot Finders & Real-Time Symmetry Engine
     ------------------------------------------------------------------------- */
  function findMainBgLayer() {
    if (!draft?.layers) return null;
    return draft.layers.find(l => l.id === 'lyr_art_bg')
      || draft.layers.find(l => (l.type === 'image' || l.type === 'video') && l.group === 'global' && (l.z ?? 10) < 50 && (!l.condition || l.condition === 'always'))
      || null;
  }
  function findWingP1Layer() { return draft?.layers?.find(l => l.id === 'lyr_wing_p1') || null; }
  function findWingP2Layer() { return draft?.layers?.find(l => l.id === 'lyr_wing_p2') || null; }
  function findCenterArtLayer() { return draft?.layers?.find(l => l.id === 'lyr_center_art') || null; }
  function findAccentP1Layer() { return draft?.layers?.find(l => l.id === 'lyr_accent_p1') || null; }
  function findAccentP2Layer() { return draft?.layers?.find(l => l.id === 'lyr_accent_p2') || null; }
  function findFrontFgLayer() {
    if (!draft?.layers) return null;
    return draft.layers.find(l => l.id === 'lyr_art_fg')
      || draft.layers.find(l => (l.type === 'image' || l.type === 'video') && l.group === 'global' && (l.z ?? 0) >= 50 && (!l.condition || l.condition === 'always'))
      || null;
  }
  function findCustomMpImageLayer() {
    if (!draft?.layers) return null;
    return draft.layers.find(l => l.id === 'lyr_mp_img_p1')
      || draft.layers.find(l => l.type === 'image' && l.condition === 'p1.matchPoint')
      || null;
  }
  function findEventBarArtLayer() {
    if (!draft?.layers) return null;
    return draft.layers.find(l => l.id === 'lyr_eb_art')
      || draft.layers.find(l => (l.type === 'image' || l.type === 'video') && l.group === 'eventbar')
      || null;
  }
  function findCommentatorsArtLayer() {
    if (!draft?.layers) return null;
    return draft.layers.find(l => l.id === 'lyr_cm_art')
      || draft.layers.find(l => (l.type === 'image' || l.type === 'video') && l.group === 'commentators')
      || null;
  }

  function swapP1P2Str(s) {
    return String(s || '')
      .replace(/^p1\./, '__P2__.')
      .replace(/^p2\./, 'p1.')
      .replace(/^__P2__\./, 'p2.');
  }

  function findMirrorCounterpart(lyr) {
    if (!draft?.layers || !lyr) return null;
    if (lyr.pairKey) {
      const byPair = draft.layers.find(o => o.id !== lyr.id && o.pairKey === lyr.pairKey);
      if (byPair) return byPair;
    }
    const isP1 = lyr.group === 'p1' || /^p1\./.test(lyr.binding || '') || /^p1\./.test(lyr.condition || '');
    const isP2 = lyr.group === 'p2' || /^p2\./.test(lyr.binding || '') || /^p2\./.test(lyr.condition || '');
    if (!isP1 && !isP2) return null;
    const targetGroup = isP1 ? 'p2' : 'p1';

    if (lyr.binding && /^p[12]\./.test(lyr.binding)) {
      const targetBind = swapP1P2Str(lyr.binding);
      const hit = draft.layers.find(o => o.id !== lyr.id && o.type === lyr.type && o.binding === targetBind);
      if (hit) return hit;
    }
    if (lyr.condition && /^p[12]\./.test(lyr.condition)) {
      const targetCond = swapP1P2Str(lyr.condition);
      const hit = draft.layers.find(o => o.id !== lyr.id && o.type === lyr.type && o.condition === targetCond);
      if (hit) return hit;
    }
    if (/_p1(_|$)/i.test(lyr.id)) {
      const hit = draft.layers.find(o => o.id === lyr.id.replace(/_p1(_|$)/i, '_p2$1'));
      if (hit) return hit;
    }
    if (/_p2(_|$)/i.test(lyr.id)) {
      const hit = draft.layers.find(o => o.id === lyr.id.replace(/_p2(_|$)/i, '_p1$1'));
      if (hit) return hit;
    }
    const swappedName = isP1
      ? String(lyr.name || '').replace(/\bP1\b/gi, 'P2')
      : String(lyr.name || '').replace(/\bP2\b/gi, 'P1');
    if (swappedName && swappedName !== lyr.name) {
      const hit = draft.layers.find(o => o.id !== lyr.id && o.type === lyr.type && o.group === targetGroup && o.name === swappedName);
      if (hit) return hit;
    }
    return null;
  }

  function applyLiveMirrorGeometry(lyr, force = false) {
    if ((!liveMirror && !force) || !lyr) return null;
    const pair = findMirrorCounterpart(lyr);
    if (!pair || pair.locked) return null;
    pair.x = Math.round(1920 - Number(lyr.x || 0) - Number(lyr.w || 0));
    pair.y = Math.round(Number(lyr.y || 0));
    pair.w = Math.round(Number(lyr.w || 0));
    pair.h = Math.round(Number(lyr.h || 0));
    return pair;
  }

  function applyLiveMirrorStyleProp(lyr, prop, val, force = false) {
    if ((!liveMirror && !force) || !lyr) return;
    const pair = findMirrorCounterpart(lyr);
    if (!pair) return;
    if (['fontFamily', 'fontSize', 'minFontSize', 'autoFit', 'fontWeight', 'uppercase', 'italic', 'letterSpacing', 'shadow', 'strokeWidth', 'strokeColor', 'borderRadius', 'borderWidth', 'borderColor', 'padX', 'padY', 'objectFit', 'opacity', 'clipToWing', 'clipInset', 'flagFadeStrength', 'flagGap', 'blendMode'].includes(prop)) {
      pair[prop] = val;
    } else if (prop === 'align') {
      pair.align = val === 'left' ? 'right' : val === 'right' ? 'left' : 'center';
    } else if (prop === 'skewX') {
      pair.skewX = val ? -Number(val) : 0;
    } else if (prop === 'flagFade') {
      pair.flagFade = val === 'left' ? 'right' : val === 'right' ? 'left' : val;
    } else if (prop === 'clipPath') {
      pair.clipPath = mirrorClipPath(val);
    } else if (prop === 'maskFlipX') {
      pair.maskFlipX = !Boolean(val);
    } else if (prop === 'maskAsset') {
      pair.maskAsset = val;
      pair.maskFlipX = val ? !Boolean(lyr.maskFlipX) : false;
    } else if (prop === 'cutouts') {
      pair.cutouts = val && val.enabled ? mirrorCutouts(val) : null;
    }
  }

  function syncMirroredWingArt() {
    if (!draft || draft.mirrorWingArt === false) return;
    const w1 = findWingP1Layer();
    let w2 = findWingP2Layer();
    if (!w1) return;
    if (!w2) {
      w2 = {
        id: 'lyr_wing_p2', name: '▶️ P2 Wing Art', type: w1.type, group: 'p2',
        visible: w1.visible !== false, locked: false, z: w1.z ?? 10,
        x: Math.round(1920 - w1.x - w1.w), y: w1.y, w: w1.w, h: w1.h,
        rotate: 0, skewX: 0, opacity: w1.opacity ?? 100,
        asset: w1.asset, objectFit: w1.objectFit || 'contain', flipX: true,
        hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '',
        condition: 'always', animIn: 'slide-right', animDelay: 0, scoreAnim: 'none'
      };
      draft.layers.push(w2);
    } else {
      w2.type = w1.type;
      w2.asset = w1.asset;
      w2.flipX = true;
      w2.visible = w1.visible !== false;
      w2.objectFit = w1.objectFit || 'contain';
      w2.x = Math.round(1920 - w1.x - w1.w);
      w2.y = w1.y; w2.w = w1.w; w2.h = w1.h;
    }
  }

  function switchArtworkMode(mode) {
    if (!draft) return;
    pushUndo();
    draft.artworkMode = mode === 'full' ? 'full' : 'pieces';
    const bg = findMainBgLayer();
    const w1 = findWingP1Layer();
    const w2 = findWingP2Layer();
    const ctr = findCenterArtLayer();
    if (draft.artworkMode === 'pieces') {
      if (bg) bg.visible = false;
      if (!w1) {
        draft.layers.unshift(
          { id: 'lyr_wing_p1', name: '◀️ P1 Wing Art', type: 'image', group: 'p1', visible: true, locked: false, z: 10, x: 188, y: 10, w: 520, h: 58, asset: '', objectFit: 'contain', flipX: false, hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '', condition: 'always', animIn: 'slide-left', animDelay: 0 },
          { id: 'lyr_wing_p2', name: '▶️ P2 Wing Art', type: 'image', group: 'p2', visible: true, locked: false, z: 10, x: 1212, y: 10, w: 520, h: 58, asset: '', objectFit: 'contain', flipX: true, hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '', condition: 'always', animIn: 'slide-right', animDelay: 0 },
          { id: 'lyr_center_art', name: '🏆 Center Plate Art', type: 'image', group: 'center', visible: true, locked: false, z: 12, x: 804, y: 6, w: 312, h: 46, asset: '', objectFit: 'contain', flipX: false, hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '', condition: 'always', animIn: 'slide-down', animDelay: 20 }
        );
      } else {
        w1.visible = true;
        if (w2) w2.visible = true;
        if (ctr) ctr.visible = true;
      }
    } else {
      if (w1) w1.visible = false;
      if (w2) w2.visible = false;
      if (ctr) ctr.visible = false;
      if (!bg) {
        draft.layers.unshift({
          id: 'lyr_art_bg', name: '🖼️ Main Overlay PNG (1920×1080)', type: 'image', group: 'global',
          visible: true, locked: true, z: 10, x: 0, y: 0, w: 1920, h: 1080, asset: '', objectFit: 'contain',
          condition: 'always', animIn: 'center-wipe', animDelay: 0
        });
      } else {
        bg.visible = true;
      }
    }
    scheduleSave(true);
    renderStudio();
  }

  function applyEntryAnimPreset(presetKey) {
    if (!draft?.layers) return;
    pushUndo();
    for (const l of draft.layers) {
      if (presetKey === 'wings') {
        if (l.group === 'p1') l.animIn = 'slide-left';
        else if (l.group === 'p2') l.animIn = 'slide-right';
        else if (l.group === 'center') l.animIn = 'slide-down';
        else l.animIn = 'center-wipe';
      } else if (presetKey === 'center-wipe') {
        l.animIn = 'center-wipe';
      } else if (presetKey === 'slide-down') {
        l.animIn = 'slide-down';
      } else if (presetKey === 'scale-pop') {
        l.animIn = 'scale-pop';
      } else {
        l.animIn = 'fade';
      }
    }
    scheduleSave(true);
    renderStudio();
    setTimeout(() => renderer?.playIntro(), 50);
  }

  /* -------------------------------------------------------------------------
     Server Persistence & CRUD
     ------------------------------------------------------------------------- */
  function scheduleSave(immediate = false) {
    if (!draft || !activeId) return;
    const idx = overlays.findIndex(o => o.id === activeId);
    if (idx >= 0) overlays[idx] = { ...overlays[idx], ...draft, updatedAt: Date.now() };
    hostApi?.onOverlaysChanged?.(overlays);
    renderStageOnly();

    clearTimeout(saveTimer);
    const run = async () => {
      try {
        const res = await fetch(`/api/custom-overlays/${encodeURIComponent(activeId)}/update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ manifest: draft })
        });
        const data = await res.json();
        if (res.ok && data.overlay) {
          const i2 = overlays.findIndex(o => o.id === activeId);
          if (i2 >= 0) overlays[i2] = data.overlay;
          draft.updatedAt = data.overlay.updatedAt;
          draft.assets = data.overlay.assets;
          hostApi?.onOverlaysChanged?.(overlays);
        }
      } catch {}
    };
    if (immediate) run();
    else saveTimer = setTimeout(run, 180);
  }

  async function generateCompositePreviewDataUrl(ov, backdropKey) {
    try {
      const W = 960, H = 260;
      const sx = W / 1920;
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const ctx = c.getContext('2d');

      const bgObj = BACKDROP_MAP[backdropKey || ov?.targetGame || 'tekken8'];
      if (bgObj?.img) {
        try {
          const bgImg = await loadImageFromSrc(bgObj.img);
          const drawH = (bgImg.naturalHeight || 1080) * (W / (bgImg.naturalWidth || 1920));
          ctx.drawImage(bgImg, 0, 0, W, drawH);
          const grad = ctx.createLinearGradient(0, 0, 0, H);
          grad.addColorStop(0, 'rgba(6,9,16,0.12)');
          grad.addColorStop(0.6, 'rgba(6,9,16,0.08)');
          grad.addColorStop(1, 'rgba(6,9,16,0.52)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, W, H);
        } catch {}
      } else {
        ctx.fillStyle = bgObj?.solidBg || '#111625';
        ctx.fillRect(0, 0, W, H);
      }

      const layers = [...(ov?.layers || [])]
        .filter(l => l.visible !== false)
        .sort((a, b) => Number(a.z ?? 10) - Number(b.z ?? 10));
      const previewState = getStudioPreviewState();

      for (const l of layers) {
        if (l.condition && l.condition !== 'always' && /matchPoint/i.test(l.condition)) continue;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, Number(l.opacity ?? 100) / 100));
        const lx = Number(l.x || 0) * sx;
        const ly = Number(l.y || 0) * sx;
        const lw = Number(l.w || 0) * sx;
        const lh = Number(l.h || 0) * sx;
        if (ly > H + 20) { ctx.restore(); continue; }

        if (l.type === 'image' && l.asset) {
          try {
            const url = window.FGC_CUSTOM_OVERLAY?.resolveAssetUrl
              ? window.FGC_CUSTOM_OVERLAY.resolveAssetUrl(ov.id, l.asset, ov.updatedAt)
              : '';
            if (url) {
              const img = await loadImageFromSrc(url);
              const nw = img.naturalWidth || lw, nh = img.naturalHeight || lh;
              const fit = l.objectFit || 'contain';
              const sc = fit === 'cover' ? Math.max(lw / nw, lh / nh) : Math.min(lw / nw, lh / nh);
              const dw = fit === 'fill' ? lw : nw * sc;
              const dh = fit === 'fill' ? lh : nh * sc;
              const dx = lx + (lw - dw) / 2;
              const dy = ly + (lh - dh) / 2;
              const filters = [];
              if (Number(l.hueRotate || 0) !== 0) filters.push(`hue-rotate(${Number(l.hueRotate)}deg)`);
              if (l.saturate !== undefined && Number(l.saturate) !== 100) filters.push(`saturate(${Number(l.saturate)}%)`);
              if (l.brightness !== undefined && Number(l.brightness) !== 100) filters.push(`brightness(${Number(l.brightness)}%)`);
              if (filters.length) ctx.filter = filters.join(' ');
              if (l.flipX) {
                ctx.translate(dx + dw, dy);
                ctx.scale(-1, 1);
                ctx.drawImage(img, 0, 0, dw, dh);
              } else {
                ctx.drawImage(img, dx, dy, dw, dh);
              }
            }
          } catch {}
        } else if (l.type === 'text') {
          const b = String(l.binding || '');
          const p1 = previewState.p1 || {}, p2 = previewState.p2 || {};
          let txt = '';
          if (b === 'p1.sponsor_name') txt = [p1.sponsor, p1.name].filter(Boolean).join(' ');
          else if (b === 'p2.sponsor_name') txt = [p2.sponsor, p2.name].filter(Boolean).join(' ');
          else if (b === 'p1.score') txt = String(p1.score ?? 0);
          else if (b === 'p2.score') txt = String(p2.score ?? 0);
          else if (b === 'match.round_format') txt = [previewState.round, previewState.format].filter(Boolean).join(' · ');
          else if (b === 'match.round') txt = previewState.round || '';
          else if (b === 'static') txt = l.staticText || '';
          if (txt) {
            if (l.uppercase !== false) txt = txt.toUpperCase();
            const fsz = Math.max(8, Math.round(Number(l.fontSize || 30) * sx));
            ctx.font = `${l.italic ? 'italic ' : ''}${l.fontWeight || 800} ${fsz}px "${l.fontFamily || 'Barlow Condensed'}", sans-serif`;
            ctx.fillStyle = l.color || '#ffffff';
            ctx.textBaseline = 'middle';
            ctx.textAlign = l.align === 'right' ? 'right' : l.align === 'center' ? 'center' : 'left';
            ctx.shadowColor = 'rgba(0,0,0,0.8)';
            ctx.shadowBlur = 4;
            const tx = l.align === 'right' ? lx + lw - 4 : l.align === 'center' ? lx + lw / 2 : lx + 4;
            ctx.fillText(txt, tx, ly + lh / 2, Math.max(20, lw - 8));
          }
        }
        ctx.restore();
      }
      return c.toDataURL('image/png');
    } catch {
      return '';
    }
  }

  async function saveOverlayExplicit() {
    if (!draft || !activeId) return;
    clearTimeout(saveTimer);
    if (bgKey && BACKDROP_MAP[bgKey] && !BACKDROP_MAP[bgKey].utility) {
      draft.targetGame = bgKey;
    } else if (!draft.targetGame) {
      draft.targetGame = 'tekken8';
    }
    try {
      const res = await fetch(`/api/custom-overlays/${encodeURIComponent(activeId)}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ manifest: draft })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      if (data.overlay) {
        const i2 = overlays.findIndex(o => o.id === activeId);
        if (i2 >= 0) overlays[i2] = data.overlay;
        draft.updatedAt = data.overlay.updatedAt;
        draft.assets = data.overlay.assets;
      }
      // Also capture a full dual-wing composite preview.png for portable .fgcpack.zip sharing
      const snapDataUrl = await generateCompositePreviewDataUrl(draft, bgKey);
      if (snapDataUrl) {
        const pRes = await fetch(`/api/custom-overlays/${encodeURIComponent(activeId)}/upload-asset`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: 'preview.png', dataUrl: snapDataUrl, isPreview: true })
        });
        if (pRes.ok) {
          const pData = await pRes.json();
          draft.previewAsset = pData.relPath;
          draft.previewUrl = pData.url;
          const i3 = overlays.findIndex(o => o.id === activeId);
          if (i3 >= 0) {
            overlays[i3] = { ...overlays[i3], ...draft, previewAsset: pData.relPath, previewUrl: pData.url };
          }
        }
      }
      hostApi?.onOverlaysChanged?.(overlays);
      if (lastSideGridEl) renderSidebarCustomGrid(lastSideGridEl);
      renderScorebarsCustomPiecesPalette();
      toast(`💾 Overlay saved: "${draft.name || activeId}"`);
    } catch (err) {
      toast(`⚠️ ${err.message}`);
    }
  }

  function dedupeOverlays(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (const o of list) {
      if (!o || !o.id || seen.has(o.id)) continue;
      seen.add(o.id);
      out.push(o);
    }
    return out;
  }

  function upsertOverlay(ov) {
    if (!ov || !ov.id) return;
    overlays = [ov, ...overlays.filter(o => o && o.id !== ov.id)];
  }

  function selectOverlay(id) {
    const found = overlays.find(o => o.id === id) || overlays[0] || null;
    activeId = found?.id || '';
    draft = found ? clone(found) : null;
    if (draft && !draft.reactiveColors) draft.reactiveColors = { p1: '#f97316', p2: '#3b82f6', center: '#facc15' };
    if (draft?.targetGame && BACKDROP_MAP[draft.targetGame]) bgKey = draft.targetGame;
    selectedLayerId = pickDefaultSelectableLayer()?.id || '';
    undoStack = [];
    redoStack = [];
    renderStudio();
  }

  async function refreshFromServer(preferId = '') {
    try {
      const res = await fetch('/api/custom-overlays', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      overlays = dedupeOverlays(data.overlays);
      const curStateTheme = getState().theme || '';
      const want = preferId || activeId || (overlays.some(o => o.id === curStateTheme) ? curStateTheme : overlays[0]?.id || '');
      if (want && overlays.some(o => o.id === want)) {
        if (!draft || activeId !== want) selectOverlay(want);
        else {
          const fresh = overlays.find(o => o.id === want);
          if (fresh) { draft.assets = fresh.assets; draft.previewUrl = fresh.previewUrl; }
          renderStudio();
        }
      } else {
        selectOverlay(overlays[0]?.id || '');
      }
      hostApi?.onOverlaysChanged?.(overlays);
      renderScorebarsCustomPiecesPalette();
    } catch {}
  }

  async function createNewOverlay(template, customName = '', gameOverride = '', opts = {}) {
    const defaultNames = {
      pieces: 'My Custom Scorebar',
      'one-png': 'My 1-PNG Scorebar',
      'pro-split': 'Editable Broadcast Scorebar',
      blank: 'Blank Scorebar'
    };
    const name = String(customName || '').trim() || defaultNames[template] || 'My Custom Scorebar';
    const targetGame = gameOverride || ((BACKDROP_MAP[bgKey] && !BACKDROP_MAP[bgKey].utility) ? bgKey : 'tekken8');
    try {
      const res = await fetch('/api/custom-overlays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, template, targetGame })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create scorebar');
      createPromptOpen = false;
      upsertOverlay(data.overlay);
      if (template === 'blank') {
        studioMode = 'pro';
        try { localStorage.setItem('fgc_co_studio_mode', 'pro'); } catch {}
      } else if (template === 'pro-split') {
        easyStep = 2;
      } else {
        easyStep = opts.droppedFile ? 2 : 1;
      }
      selectOverlay(data.overlay.id);
      if (opts.droppedFile) {
        await uploadEasySlotFile(opts.droppedFile, template === 'pieces' ? 'wing-p1' : 'bg');
      }
      hostApi?.onOverlaysChanged?.(overlays);
      toast(`✨ Created "${data.overlay.name}"`);
      return data.overlay;
    } catch (err) {
      toast(`⚠️ ${err.message}`);
      return null;
    }
  }

  async function duplicateOverlayById(targetId, stayInHub = false) {
    const id = targetId || activeId;
    if (!id) return;
    try {
      const res = await fetch(`/api/custom-overlays/${encodeURIComponent(id)}/duplicate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Duplicate failed');
      upsertOverlay(data.overlay);
      if (stayInHub) {
        activeId = data.overlay.id;
        draft = clone(data.overlay);
        renderStudio();
      } else {
        selectOverlay(data.overlay.id);
      }
      hostApi?.onOverlaysChanged?.(overlays);
      toast(`⧉ Duplicated "${data.overlay.name}"`);
    } catch (err) { toast(`⚠️ ${err.message}`); }
  }

  async function duplicateCurrentOverlay() {
    return duplicateOverlayById(activeId, false);
  }

  async function deleteOverlayById(id) {
    try {
      const res = await fetch(`/api/custom-overlays/${encodeURIComponent(id)}/delete`, { method: 'POST' });
      if (!res.ok) throw new Error((await res.json()).error || 'Delete failed');
      overlays = overlays.filter(o => o.id !== id);
      if (getState().theme === id) hostApi?.activateCustomOverlay?.('t8-native-hud');
      if (activeId === id) selectOverlay(overlays[0]?.id || '');
      else renderStudio();
      hostApi?.onOverlaysChanged?.(overlays);
      if (lastSideGridEl) renderSidebarCustomGrid(lastSideGridEl);
      toast('🗑 Custom scorebar deleted');
    } catch (err) { toast(`⚠️ ${err.message}`); }
  }

  async function importPackFile(file) {
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const res = await fetch('/api/custom-overlays/import', {
        method: 'POST', headers: { 'Content-Type': 'application/zip' }, body: buf
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import failed');
      createPromptOpen = false;
      upsertOverlay(data.overlay);
      easyStep = 2;
      selectOverlay(data.overlay.id);
      hostApi?.onOverlaysChanged?.(overlays);
      const rep = data.report || {};
      const warnTxt = rep.warnings?.length ? ` (⚠️ ${rep.warnings.length} skipped)` : '';
      toast(`📥 Imported "${data.overlay.name}" — ${rep.layers || 0} layers, ${rep.assets || 0} assets${warnTxt}`);
    } catch (err) { toast(`⚠️ Import error: ${err.message}`); }
  }

  /* -------------------------------------------------------------------------
     Smart Easy Slot Uploader (Full PNG, P1 Wing, P2 Wing, Center, Accent, FG, MP)
     ------------------------------------------------------------------------- */
  async function uploadEasySlotFile(file, slot) {
    if (!file || !activeId || !draft) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      let natW = 0, natH = 0;
      if (!/^data:video\//i.test(dataUrl)) {
        try {
          const img = await loadImageFromSrc(dataUrl);
          natW = img.naturalWidth || img.width || 0;
          natH = img.naturalHeight || img.height || 0;
        } catch {}
      }

      const res = await fetch(`/api/custom-overlays/${encodeURIComponent(activeId)}/upload-asset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, dataUrl, isPreview: false })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      // SMART AUTO-DETECT: If user drops a cropped wing (<1200x450) onto the Full 1080p slot,
      // automatically treat it as P1 Wing + Mirrored P2 Wing so it NEVER stretches/breaks!
      let effectiveSlot = slot;
      const isCroppedPiece = natW > 0 && natH > 0 && natW < 1200 && natH < 450;
      if (slot === 'bg' && isCroppedPiece) {
        effectiveSlot = 'wing-p1';
        draft.artworkMode = 'pieces';
        const bgOld = findMainBgLayer();
        if (bgOld) bgOld.visible = false;
        toast(`✨ Detected cropped wing (${natW}×${natH}) — placed on P1 & mirrored to P2!`);
      }

      pushUndo();
      const isVid = data.kind === 'video';
      const computeWingSize = (targetH = 62, maxW = 660) => {
        if (!natW || !natH) return { w: 520, h: targetH };
        if (natW <= maxW && natH <= 140) return { w: natW, h: natH };
        const s = Math.min(maxW / natW, targetH / natH);
        return { w: Math.max(80, Math.round(natW * s)), h: Math.max(28, Math.round(natH * s)) };
      };

      if (effectiveSlot === 'wing-p1') {
        draft.artworkMode = 'pieces';
        const sz = computeWingSize(64, 650);
        let w1 = findWingP1Layer();
        if (!w1) {
          w1 = {
            id: 'lyr_wing_p1', name: '◀️ P1 Wing Art', type: isVid ? 'video' : 'image',
            group: 'p1', visible: true, locked: false, z: 10,
            x: 188, y: 10, w: sz.w, h: sz.h, rotate: 0, skewX: 0, opacity: 100,
            asset: data.relPath, objectFit: 'contain', flipX: false,
            hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '',
            condition: 'always', animIn: 'slide-left', animDelay: 0,
            ...(isVid ? { loop: true, playOnIntro: true } : {})
          };
          draft.layers.unshift(w1);
        } else {
          w1.type = isVid ? 'video' : 'image';
          w1.asset = data.relPath;
          w1.visible = true;
          if (natW && natH && !w1.locked) { w1.w = sz.w; w1.h = sz.h; }
          if (isVid) { w1.loop = true; w1.playOnIntro = true; }
        }
        syncMirroredWingArt();
        selectedLayerId = w1.id;
      } else if (effectiveSlot === 'wing-p2') {
        draft.artworkMode = 'pieces';
        draft.mirrorWingArt = false;
        const w1 = findWingP1Layer();
        const sz = computeWingSize(w1?.h || 64, 650);
        let w2 = findWingP2Layer();
        if (!w2) {
          w2 = {
            id: 'lyr_wing_p2', name: '▶️ P2 Wing Art', type: isVid ? 'video' : 'image',
            group: 'p2', visible: true, locked: false, z: 10,
            x: Math.round(1920 - (w1?.x ?? 188) - sz.w), y: w1?.y ?? 10, w: sz.w, h: sz.h,
            rotate: 0, skewX: 0, opacity: 100, asset: data.relPath, objectFit: 'contain', flipX: false,
            hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '',
            condition: 'always', animIn: 'slide-right', animDelay: 0,
            ...(isVid ? { loop: true, playOnIntro: true } : {})
          };
          draft.layers.push(w2);
        } else {
          w2.type = isVid ? 'video' : 'image';
          w2.asset = data.relPath;
          w2.flipX = false; // Separate custom P2 image shouldn't be flipped!
          w2.visible = true;
          if (natW && natH && !w2.locked) { w2.w = sz.w; w2.h = sz.h; w2.x = Math.round(1920 - (w1?.x ?? 188) - sz.w); }
          if (isVid) { w2.loop = true; w2.playOnIntro = true; }
        }
        selectedLayerId = w2.id;
      } else if (effectiveSlot === 'center') {
        draft.artworkMode = 'pieces';
        const sz = computeWingSize(54, 420);
        let ctr = findCenterArtLayer();
        if (!ctr) {
          ctr = {
            id: 'lyr_center_art', name: '🏆 Center Plate Art', type: isVid ? 'video' : 'image',
            group: 'center', visible: true, locked: false, z: 12,
            x: Math.round((1920 - sz.w) / 2), y: 6, w: sz.w, h: sz.h,
            rotate: 0, skewX: 0, opacity: 100, asset: data.relPath, objectFit: 'contain', flipX: false,
            hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '',
            condition: 'always', animIn: 'slide-down', animDelay: 20,
            ...(isVid ? { loop: true, playOnIntro: true } : {})
          };
          draft.layers.push(ctr);
        } else {
          ctr.type = isVid ? 'video' : 'image';
          ctr.asset = data.relPath;
          ctr.visible = true;
          if (natW && natH && !ctr.locked) { ctr.w = sz.w; ctr.h = sz.h; ctr.x = Math.round((1920 - sz.w) / 2); }
          if (isVid) { ctr.loop = true; ctr.playOnIntro = true; }
        }
        selectedLayerId = ctr.id;
      } else if (effectiveSlot === 'piece-side') {
        draft.artworkMode = 'pieces';
        const sz = computeWingSize(68, 560);
        const uid = Date.now().toString(36).slice(-4) + Math.floor(Math.random() * 90 + 10);
        const rawStem = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s*p[12]$/i, '').trim().slice(0, 28) || 'Extra Piece';
        const cleanTitle = rawStem.replace(/\b\w/g, c => c.toUpperCase());
        const topArtZ = draft.layers
          .filter(x => x.type === 'image' || x.type === 'video')
          .reduce((m, x) => Math.max(m, Number(x.z ?? 10)), 10);
        const nextZ = Math.min(24, topArtZ + 2);
        const p1x = Math.max(120, Math.min(720, Math.round(708 - sz.w)));
        const p1Piece = {
          id: `lyr_piece_p1_${uid}`, name: `${cleanTitle} P1`, type: isVid ? 'video' : 'image',
          pairKey: uid, group: 'p1', visible: true, locked: false, z: nextZ,
          x: p1x, y: 8, w: sz.w, h: sz.h, rotate: 0, skewX: 0, opacity: 100,
          asset: data.relPath, objectFit: 'contain', flipX: false,
          hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '',
          condition: 'always', animIn: 'slide-left', animDelay: 15,
          ...(isVid ? { loop: true, playOnIntro: true } : {})
        };
        const p2Piece = {
          id: `lyr_piece_p2_${uid}`, name: `${cleanTitle} P2`, type: isVid ? 'video' : 'image',
          pairKey: uid, group: 'p2', visible: true, locked: false, z: nextZ,
          x: Math.round(1920 - p1x - sz.w), y: 8, w: sz.w, h: sz.h, rotate: 0, skewX: 0, opacity: 100,
          asset: data.relPath, objectFit: 'contain', flipX: true,
          hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '',
          condition: 'always', animIn: 'slide-right', animDelay: 15,
          ...(isVid ? { loop: true, playOnIntro: true } : {})
        };
        draft.layers.push(p1Piece, p2Piece);
        selectedLayerId = p1Piece.id;
      } else if (effectiveSlot === 'piece-center') {
        draft.artworkMode = 'pieces';
        const sz = computeWingSize(54, 440);
        const uid = Date.now().toString(36).slice(-4) + Math.floor(Math.random() * 90 + 10);
        const rawStem = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 28) || 'Center Piece';
        const cleanTitle = rawStem.replace(/\b\w/g, c => c.toUpperCase());
        const ctrPiece = {
          id: `lyr_piece_ctr_${uid}`, name: cleanTitle, type: isVid ? 'video' : 'image',
          group: 'center', visible: true, locked: false, z: 14,
          x: Math.round((1920 - sz.w) / 2), y: 6, w: sz.w, h: sz.h, rotate: 0, skewX: 0, opacity: 100,
          asset: data.relPath, objectFit: 'contain', flipX: false,
          hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '',
          condition: 'always', animIn: 'slide-down', animDelay: 20,
          ...(isVid ? { loop: true, playOnIntro: true } : {})
        };
        draft.layers.push(ctrPiece);
        selectedLayerId = ctrPiece.id;
      } else if (effectiveSlot.startsWith('piece-replace:')) {
        const targetId = effectiveSlot.slice('piece-replace:'.length);
        const target = draft.layers.find(x => x.id === targetId);
        if (target) {
          target.type = isVid ? 'video' : 'image';
          target.asset = data.relPath;
          target.visible = true;
          const pair = findMirrorCounterpart(target);
          if (pair && pair.pairKey && pair.pairKey === target.pairKey) {
            pair.type = target.type;
            pair.asset = data.relPath;
            pair.visible = true;
          }
          selectedLayerId = target.id;
        }
      } else if (effectiveSlot === 'accent') {
        // PBRD-Style Recolorable Accent Layer (White/Grayscale PNG -> Shaded Multiply Tint linked live to P1 & P2!)
        const w1 = findWingP1Layer();
        const isFullAcc = natW >= 1500 && natH >= 700;
        const ax = isFullAcc ? 0 : (w1?.x ?? 188);
        const ay = isFullAcc ? 0 : (w1?.y ?? 10);
        const aw = isFullAcc ? 1920 : (w1?.w ?? 520);
        const ah = isFullAcc ? 1080 : (w1?.h ?? 58);

        let a1 = findAccentP1Layer();
        if (!a1) {
          a1 = {
            id: 'lyr_accent_p1', name: '✨ P1 Reactive Accent', type: 'image',
            group: 'p1', visible: true, locked: isFullAcc, z: 16,
            x: ax, y: ay, w: aw, h: ah, rotate: 0, skewX: 0, opacity: 100,
            asset: data.relPath, objectFit: 'contain', flipX: false,
            tintMode: 'shaded', tintColor: draft.reactiveColors?.p1 || '#f97316', colorBinding: 'p1',
            condition: 'always', animIn: 'slide-left', animDelay: 20
          };
          draft.layers.push(a1);
        } else {
          a1.asset = data.relPath;
          a1.visible = true;
          a1.tintMode = a1.tintMode === 'none' ? 'shaded' : a1.tintMode;
          a1.colorBinding = a1.colorBinding || 'p1';
        }
        // Mirror reactive accent to P2 linked to P2 color!
        let a2 = findAccentP2Layer();
        if (!isFullAcc) {
          if (!a2) {
            a2 = {
              id: 'lyr_accent_p2', name: '✨ P2 Reactive Accent', type: 'image',
              group: 'p2', visible: true, locked: false, z: 16,
              x: Math.round(1920 - a1.x - a1.w), y: a1.y, w: a1.w, h: a1.h, rotate: 0, skewX: 0, opacity: 100,
              asset: data.relPath, objectFit: 'contain', flipX: true,
              tintMode: 'shaded', tintColor: draft.reactiveColors?.p2 || '#3b82f6', colorBinding: 'p2',
              condition: 'always', animIn: 'slide-right', animDelay: 20
            };
            draft.layers.push(a2);
          } else {
            a2.asset = data.relPath;
            a2.visible = true;
            a2.flipX = true;
            a2.x = Math.round(1920 - a1.x - a1.w);
            a2.y = a1.y; a2.w = a1.w; a2.h = a1.h;
          }
        }
        selectedLayerId = a1.id;
      } else if (effectiveSlot === 'bg') {
        draft.artworkMode = 'full';
        let lyr = findMainBgLayer();
        if (!lyr) {
          lyr = {
            id: 'lyr_art_bg', name: '🖼️ Main Scorebar Image', type: isVid ? 'video' : 'image',
            group: 'global', visible: true, locked: true, z: 10,
            x: 0, y: 0, w: 1920, h: 1080, rotate: 0, skewX: 0, opacity: 100,
            asset: data.relPath, objectFit: 'contain', flipX: false,
            hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '',
            condition: 'always', animIn: 'center-wipe', animDelay: 0,
            ...(isVid ? { loop: true, playOnIntro: true } : {})
          };
          draft.layers.unshift(lyr);
        } else {
          lyr.type = isVid ? 'video' : 'image';
          lyr.asset = data.relPath;
          lyr.visible = true;
          lyr.locked = true;
          if (isVid) { lyr.loop = true; lyr.playOnIntro = true; }
        }
        if (selectedLayerId === lyr.id || !selectedLayerId) {
          selectedLayerId = pickDefaultSelectableLayer()?.id || '';
        }
      } else if (effectiveSlot === 'fg') {
        let lyr = findFrontFgLayer();
        if (!lyr) {
          lyr = {
            id: 'lyr_art_fg', name: '🧤 Front Art (Above Text)', type: isVid ? 'video' : 'image',
            group: 'global', visible: true, locked: true, z: 80,
            x: 0, y: 0, w: 1920, h: 1080, rotate: 0, skewX: 0, opacity: 100,
            asset: data.relPath, objectFit: 'contain', condition: 'always', animIn: 'fade', animDelay: 80,
            ...(isVid ? { loop: true, playOnIntro: true } : {})
          };
          draft.layers.push(lyr);
        } else {
          lyr.type = isVid ? 'video' : 'image';
          lyr.asset = data.relPath;
          lyr.visible = true;
          lyr.locked = true;
        }
      } else if (effectiveSlot === 'mp') {
        let p1 = findCustomMpImageLayer();
        if (!p1) {
          p1 = {
            id: 'lyr_mp_img_p1', name: 'P1 Match Point Graphic', type: 'image',
            group: 'p1', visible: true, locked: false, z: 55,
            x: 210, y: 70, w: 170, h: 38, rotate: 0, skewX: 0, opacity: 100,
            asset: data.relPath, objectFit: 'contain', flipX: false, condition: 'p1.matchPoint', animIn: 'scale-pop'
          };
          draft.layers.push(p1);
        } else {
          p1.asset = data.relPath;
          p1.visible = true;
        }
        let p2 = draft.layers.find(l => l.id === 'lyr_mp_img_p2') || draft.layers.find(l => l.type === 'image' && l.condition === 'p2.matchPoint');
        if (!p2) {
          p2 = mirrorLayerObj(p1);
          p2.id = 'lyr_mp_img_p2';
          p2.name = 'P2 Match Point Graphic';
          p2.flipX = true;
          draft.layers.push(p2);
        } else {
          p2.asset = data.relPath;
          p2.flipX = true;
          p2.visible = true;
          if (liveMirror) {
            p2.x = Math.round(1920 - p1.x - p1.w);
            p2.y = p1.y; p2.w = p1.w; p2.h = p1.h;
          }
        }
        testMatchPoint = true;
        selectedLayerId = p1.id;
      } else if (effectiveSlot === 'eventbar') {
        const sz = (() => {
          if (!natW || !natH) return { w: 620, h: 86 };
          if (natW <= 1120 && natH <= 210) return { w: natW, h: natH };
          const s = Math.min(920 / natW, 96 / natH);
          return { w: Math.max(220, Math.round(natW * s)), h: Math.max(44, Math.round(natH * s)) };
        })();
        const bx = Math.round((1920 - sz.w) / 2);
        const by = Math.max(760, Math.round(1080 - sz.h - 22));
        let ebArt = findEventBarArtLayer();
        const isFirst = !ebArt || !ebArt.asset;
        if (!ebArt) {
          ebArt = {
            id: 'lyr_eb_art', name: '🏷️ Event Bar Plate', type: isVid ? 'video' : 'image',
            group: 'eventbar', visible: true, locked: false, z: 60,
            x: bx, y: by, w: sz.w, h: sz.h, rotate: 0, skewX: 0, opacity: 100,
            asset: data.relPath, objectFit: 'contain', flipX: false,
            hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '',
            condition: 'match.showEventBar', animIn: 'slide-up', animDelay: 40,
            ...(isVid ? { loop: true, playOnIntro: true } : {})
          };
          draft.layers.push(ebArt);
        } else {
          ebArt.type = isVid ? 'video' : 'image';
          ebArt.asset = data.relPath;
          ebArt.visible = true;
          if (natW && natH && !ebArt.locked) { ebArt.w = sz.w; ebArt.h = sz.h; ebArt.x = bx; ebArt.y = by; }
          if (isVid) { ebArt.loop = true; ebArt.playOnIntro = true; }
        }
        // Auto-create Title & Subtitle inside the newly uploaded Event Bar plate on first upload!
        if (isFirst) {
          for (const ek of ['eb_title', 'eb_subtitle']) {
            const def = EASY_ELEMENTS.find(e => e.key === ek);
            if (def && !draft.layers.some(def.match)) {
              draft.layers.push(...def.createPair());
            }
          }
        }
        previewEventBar = true;
        previewCommentators = false;
        hudCrop = false;
        selectedLayerId = ebArt.id;
      } else if (effectiveSlot === 'commentators') {
        const sz = (() => {
          if (!natW || !natH) return { w: 780, h: 88 };
          if (natW <= 1280 && natH <= 210) return { w: natW, h: natH };
          const s = Math.min(1040 / natW, 98 / natH);
          return { w: Math.max(260, Math.round(natW * s)), h: Math.max(46, Math.round(natH * s)) };
        })();
        const cx = Math.round((1920 - sz.w) / 2);
        const cy = Math.max(740, Math.round(1080 - sz.h - 26));
        let cmArt = findCommentatorsArtLayer();
        const isFirst = !cmArt || !cmArt.asset;
        if (!cmArt) {
          cmArt = {
            id: 'lyr_cm_art', name: '🎙️ Commentators Plate', type: isVid ? 'video' : 'image',
            group: 'commentators', visible: true, locked: false, z: 70,
            x: cx, y: cy, w: sz.w, h: sz.h, rotate: 0, skewX: 0, opacity: 100,
            asset: data.relPath, objectFit: 'contain', flipX: false,
            hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '',
            condition: 'match.showCommentators', animIn: 'slide-up', animDelay: 40,
            ...(isVid ? { loop: true, playOnIntro: true } : {})
          };
          draft.layers.push(cmArt);
        } else {
          cmArt.type = isVid ? 'video' : 'image';
          cmArt.asset = data.relPath;
          cmArt.visible = true;
          if (natW && natH && !cmArt.locked) { cmArt.w = sz.w; cmArt.h = sz.h; cmArt.x = cx; cmArt.y = cy; }
          if (isVid) { cmArt.loop = true; cmArt.playOnIntro = true; }
        }
        // Auto-create Caster 1 & Caster 2 name+handle slots neatly inside the uploaded plate!
        if (isFirst) {
          for (const ck of ['cm_c1', 'cm_c2']) {
            const def = EASY_ELEMENTS.find(e => e.key === ck);
            if (def && !draft.layers.some(def.match)) {
              draft.layers.push(...def.createPair());
            }
          }
        }
        previewCommentators = true;
        previewEventBar = false;
        hudCrop = false;
        selectedLayerId = cmArt.id;
      }

      scheduleSave(true);
      await refreshFromServer(activeId);
      renderStudio();
      if (!(slot === 'bg' && isCroppedPiece)) toast(`🖼️ Uploaded ${file.name}`);
    } catch (err) {
      toast(`⚠️ ${err.message}`);
    }
  }

  async function uploadAssetFile(file, { targetLayerId = '', isPreview = false, asMask = false } = {}) {
    if (!file || !activeId) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await fetch(`/api/custom-overlays/${encodeURIComponent(activeId)}/upload-asset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, dataUrl, isPreview })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      if (isPreview) {
        draft.previewAsset = data.relPath;
        draft.previewUrl = data.url;
        await refreshFromServer(activeId);
        toast('🖼️ Preview thumbnail updated');
        return;
      }
      if (data.kind === 'font') {
        await refreshFromServer(activeId);
        const fresh = overlays.find(o => o.id === activeId);
        const lastFont = fresh?.fonts?.[fresh.fonts.length - 1];
        const sel = getSelectedLayer();
        if (lastFont && sel && sel.type === 'text') {
          pushUndo();
          sel.fontFamily = lastFont.family;
          applyLiveMirrorStyleProp(sel, 'fontFamily', lastFont.family);
          scheduleSave(true);
        }
        renderStudio();
        toast(`🔤 Font added to pack: ${file.name}`);
        return;
      }
      if (studioMode === 'easy' && !targetLayerId && !asMask) {
        await uploadEasySlotFile(file, getArtworkMode() === 'pieces' ? 'wing-p1' : 'bg');
        return;
      }

      pushUndo();
      let lyr = targetLayerId ? draft.layers.find(l => l.id === targetLayerId) : null;
      if (asMask && lyr) {
        lyr.maskAsset = data.relPath;
        applyLiveMirrorStyleProp(lyr, 'maskAsset', data.relPath);
      } else if (lyr && (lyr.type === 'image' || lyr.type === 'video')) {
        lyr.asset = data.relPath;
        if (data.kind === 'video') lyr.type = 'video';
      } else {
        const newId = `lyr_${Date.now().toString(36).slice(-5)}`;
        const maxZ = draft.layers.reduce((m, l) => Math.max(m, Number(l.z || 0)), 0);
        const isVid = data.kind === 'video';
        draft.layers.push({
          id: newId,
          name: file.name.replace(/\.[^.]+$/, '').slice(0, 42) || (isVid ? 'WebM Layer' : 'Image Layer'),
          type: isVid ? 'video' : 'image',
          group: 'global', visible: true, locked: false, z: maxZ + 5,
          x: 0, y: 0, w: 1920, h: 1080, rotate: 0, skewX: 0, opacity: 100,
          asset: data.relPath, objectFit: 'contain', flipX: false,
          hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '',
          blendMode: 'normal', borderRadius: 0, clipPath: '', shadow: '', condition: 'always',
          animIn: 'fade', animDelay: 0, scoreAnim: 'none',
          ...(isVid ? { loop: true, playOnIntro: true } : {})
        });
        selectedLayerId = newId;
      }
      scheduleSave(true);
      renderStudio();
      toast(`⬆ Uploaded ${file.name}`);
    } catch (err) { toast(`⚠️ ${err.message}`); }
  }

  function addNewLayer(type) {
    if (!draft) return;
    pushUndo();
    const id = `lyr_${Date.now().toString(36).slice(-5)}_${Math.floor(Math.random() * 99)}`;
    const maxZ = draft.layers.reduce((m, l) => Math.max(m, Number(l.z || 0)), 10);
    const defaults = {
      image: { name: '🖼️ Image / PNG Layer', x: 188, y: 12, w: 520, h: 60, asset: '', objectFit: 'contain', flipX: false, hueRotate: 0, saturate: 100, brightness: 100, tintMode: 'none', tintColor: '', colorBinding: '', blendMode: 'normal', borderRadius: 0, clipPath: '', shadow: '', animIn: 'fade' },
      video: { name: '🎬 WebM Video Layer', x: 0, y: 0, w: 1920, h: 1080, asset: '', objectFit: 'contain', flipX: false, loop: true, playOnIntro: true, blendMode: 'normal', borderRadius: 0, clipPath: '', shadow: '', animIn: 'fade' },
      shape: { name: '▭ Broadcast Plate', x: 220, y: 18, w: 460, h: 52, bgColor: 'linear-gradient(135deg, rgba(16,20,34,0.95), rgba(8,10,18,0.98))', colorBinding: '', borderColor: '#facc15', borderWidth: 2, borderRadius: 6, backdropBlur: 0, clipPath: '', shadow: '0 6px 18px rgba(0,0,0,0.5)', animIn: 'slide-left' },
      text:  { name: '🔤 P1 Dynamic Text', group: 'p1', binding: 'p1.sponsor_name', x: 260, y: 20, w: 320, h: 46, fontFamily: 'Barlow Condensed', fontSize: 30, minFontSize: 13, autoFit: true, fontWeight: 800, italic: false, uppercase: true, letterSpacing: 1, align: 'left', vAlign: 'center', color: '#ffffff', sponsorColor: '#facc15', gradient: '', strokeWidth: 0, strokeColor: '#000000', shadow: '0 2px 6px rgba(0,0,0,0.75)', bgColor: '', borderColor: '', borderWidth: 0, borderRadius: 0, padX: 6, padY: 0, animIn: 'slide-left' },
      flag:  { name: '🏳️ P1 Flag', group: 'p1', binding: 'p1.flags_auto', x: 200, y: 24, w: 56, h: 36, objectFit: 'cover', borderRadius: 3, clipPath: '', flagFade: 'none', maskAsset: '', borderColor: '', borderWidth: 0, shadow: '0 2px 6px rgba(0,0,0,0.45)', animIn: 'slide-left' },
      media: { name: '🎨 P1 Character / Avatar', group: 'p1', binding: 'p1.char_render', x: 110, y: 12, w: 80, h: 80, objectFit: 'contain', borderRadius: 8, clipPath: '', maskAsset: '', flipX: false, shadow: '', animIn: 'scale-pop' }
    };
    draft.layers.push({
      id, type, group: 'global', visible: true, locked: false, z: maxZ + 5,
      rotate: 0, skewX: 0, opacity: 100, condition: 'always', animDelay: 0, scoreAnim: 'none',
      ...(defaults[type] || defaults.text)
    });
    selectedLayerId = id;
    inspTab = 'layer';
    scheduleSave(true);
    renderStudio();
  }

  function mirrorLayerObj(src) {
    const m = clone(src);
    m.id = `lyr_${Date.now().toString(36).slice(-5)}_${Math.floor(Math.random() * 999)}`;
    m.x = Math.round(1920 - Number(src.x || 0) - Number(src.w || 0));
    m.skewX = src.skewX ? -Number(src.skewX) : 0;
    m.rotate = src.rotate ? -Number(src.rotate) : 0;
    if (m.group === 'p1') m.group = 'p2';
    else if (m.group === 'p2') m.group = 'p1';
    if (m.binding) m.binding = swapP1P2Str(m.binding);
    if (m.condition) m.condition = swapP1P2Str(m.condition);
    if (m.colorBinding) m.colorBinding = swapColorBindingSide(m.colorBinding);
    if (m.cutouts?.enabled) m.cutouts = mirrorCutouts(m.cutouts);
    if (m.name) {
      if (/\bP1\b/i.test(m.name)) m.name = m.name.replace(/\bP1\b/gi, 'P2');
      else if (/\bP2\b/i.test(m.name)) m.name = m.name.replace(/\bP2\b/gi, 'P1');
      else m.name = `${m.name} (Mirrored)`;
    }
    if (m.align === 'left') m.align = 'right';
    else if (m.align === 'right') m.align = 'left';
    if (m.animIn === 'slide-left') m.animIn = 'slide-right';
    else if (m.animIn === 'slide-right') m.animIn = 'slide-left';
    if (m.animIn === 'wipe-left') m.animIn = 'wipe-right';
    else if (m.animIn === 'wipe-right') m.animIn = 'wipe-left';
    if (m.flagFade === 'left') m.flagFade = 'right';
    else if (m.flagFade === 'right') m.flagFade = 'left';
    if (m.type === 'media' || m.type === 'image' || m.type === 'video') m.flipX = !Boolean(m.flipX);
    if (m.maskAsset) m.maskFlipX = !Boolean(m.maskFlipX);
    if (m.clipPath) m.clipPath = mirrorClipPath(m.clipPath);
    return m;
  }

  function mirrorP1ToP2(onlySelected = false) {
    if (!draft) return;
    pushUndo();
    if (onlySelected) {
      const sel = getSelectedLayer();
      if (!sel) return toast('Select a layer first');
      const mirrored = mirrorLayerObj(sel);
      draft.layers.push(mirrored);
      selectedLayerId = mirrored.id;
      scheduleSave(true);
      renderStudio();
      toast(`🪞 Mirrored "${sel.name}" → "${mirrored.name}"`);
      return;
    }
    const p1Layers = draft.layers.filter(l => l.group === 'p1' || /^p1\./.test(l.binding || '') || /^p1\./.test(l.condition || ''));
    if (!p1Layers.length) return toast('No P1 layers found to mirror');
    draft.layers = draft.layers.filter(l => !(l.group === 'p2' || /^p2\./.test(l.binding || '') || /^p2\./.test(l.condition || '')));
    for (const src of p1Layers) {
      const m = mirrorLayerObj(src);
      if (src.id === 'lyr_wing_p1') m.id = 'lyr_wing_p2';
      if (src.id === 'lyr_accent_p1') m.id = 'lyr_accent_p2';
      draft.layers.push(m);
    }
    scheduleSave(true);
    renderStudio();
    toast(`🪞 Synced ${p1Layers.length} P1 layers symmetrically to P2!`);
  }

  function toggleEasyElement(key, checked) {
    if (!draft) return;
    const def = EASY_ELEMENTS.find(e => e.key === key);
    if (!def) return;
    pushUndo();
    const matches = draft.layers.filter(def.match);
    if (checked) {
      if (matches.length) {
        matches.forEach(l => { l.visible = true; });
        selectedLayerId = matches[0].id;
      } else {
        const created = def.createPair();
        for (const nl of created) {
          if (draft.layers.some(x => x.id === nl.id)) nl.id = `${nl.id}_${Date.now().toString(36).slice(-3)}`;
          draft.layers.push(nl);
        }
        selectedLayerId = created[0]?.id || selectedLayerId;
      }
      if (key === 'matchpoint') testMatchPoint = true;
      if (def.section === 'eventbar') { previewEventBar = true; previewCommentators = false; hudCrop = false; }
      if (def.section === 'commentators') { previewCommentators = true; previewEventBar = false; hudCrop = false; }
    } else {
      matches.forEach(l => { l.visible = false; });
      if (matches.some(l => l.id === selectedLayerId)) {
        selectedLayerId = pickDefaultSelectableLayer()?.id || '';
      }
    }
    scheduleSave(true);
    renderStudio();
  }

  /* -------------------------------------------------------------------------
     Canvas Scaling, Gizmos & Live Mirrored Drag / 8-Handle Resize
     ------------------------------------------------------------------------- */
  function updateCanvasScale() {
    const outer = rootHost?.querySelector('#co-canvas-outer');
    const scaler = rootHost?.querySelector('#co-canvas-scaler');
    if (!outer || !scaler) return;
    const s = outer.clientWidth / 1920;
    scaler.style.transform = `scale(${s.toFixed(5)})`;
  }

  function updateGizmo() {
    const gizmo = rootHost?.querySelector('#co-gizmo');
    const lbl = rootHost?.querySelector('#co-gizmo-label');
    const mirGizmo = rootHost?.querySelector('#co-gizmo-mirror');
    const mirLbl = rootHost?.querySelector('#co-gizmo-mirror-lbl');
    const polyEd = rootHost?.querySelector('#co-poly-editor');
    const coordsEl = rootHost?.querySelector('#co-live-coords');
    const lyr = getSelectedLayer();
    if (!gizmo) return;
    if (!lyr || lyr.visible === false) {
      gizmo.style.display = 'none';
      if (mirGizmo) mirGizmo.style.display = 'none';
      if (polyEd) polyEd.style.display = 'none';
      if (coordsEl) coordsEl.textContent = 'Click any element on the canvas to drag or resize';
      return;
    }
    const canPoly = polyEditMode && !lyr.locked && ['flag', 'media', 'shape'].includes(lyr.type);
    if (polyEditMode && !canPoly) polyEditMode = false;

    gizmo.style.display = 'block';
    gizmo.classList.toggle('is-near-top', Number(lyr.y || 0) < 42);
    gizmo.classList.toggle('is-poly-editing', canPoly);
    gizmo.style.left = `${lyr.x}px`;
    gizmo.style.top = `${lyr.y}px`;
    gizmo.style.width = `${lyr.w}px`;
    gizmo.style.height = `${lyr.h}px`;
    const tfParts = [];
    if (lyr.rotate) tfParts.push(`rotate(${lyr.rotate}deg)`);
    if (lyr.skewX) tfParts.push(`skewX(${lyr.skewX}deg)`);
    gizmo.style.transform = tfParts.length ? tfParts.join(' ') : 'none';
    if (lbl) lbl.textContent = `${TYPE_ICON[lyr.type] || ''} ${lyr.name} (${lyr.x}, ${lyr.y} · ${lyr.w}×${lyr.h})`;
    if (coordsEl) coordsEl.textContent = `${lyr.name} · X:${lyr.x} Y:${lyr.y} · ${lyr.w}×${lyr.h}`;

    if (polyEd) {
      if (canPoly) {
        const pts = parsePoly4(lyr.clipPath);
        polyEd.style.display = 'block';
        polyEd.style.left = `${lyr.x}px`;
        polyEd.style.top = `${lyr.y}px`;
        polyEd.style.width = `${lyr.w}px`;
        polyEd.style.height = `${lyr.h}px`;
        polyEd.style.transform = tfParts.length ? tfParts.join(' ') : 'none';
        const polyShape = polyEd.querySelector('#co-poly-shape');
        if (polyShape) polyShape.setAttribute('points', pts.map(p => `${p.x},${p.y}`).join(' '));
        polyEd.querySelectorAll('.co-poly-pt[data-poly-pt]').forEach(ptEl => {
          const idx = Number(ptEl.dataset.polyPt);
          const p = pts[idx] || { x: 0, y: 0 };
          ptEl.style.left = `${p.x}%`;
          ptEl.style.top = `${p.y}%`;
        });
      } else {
        polyEd.style.display = 'none';
      }
    }

    if (mirGizmo) {
      const pair = liveMirror && !lyr.locked ? findMirrorCounterpart(lyr) : null;
      if (pair && pair.visible !== false && !pair.locked) {
        mirGizmo.style.display = 'block';
        mirGizmo.classList.toggle('is-near-top', Number(pair.y || 0) < 42);
        mirGizmo.style.left = `${pair.x}px`;
        mirGizmo.style.top = `${pair.y}px`;
        mirGizmo.style.width = `${pair.w}px`;
        mirGizmo.style.height = `${pair.h}px`;
        if (mirLbl) mirLbl.textContent = `🪞 ${pair.name}`;
      } else {
        mirGizmo.style.display = 'none';
      }
    }
  }

  function renderStageOnly() {
    if (!rootHost || !draft) return;
    const mount = rootHost.querySelector('#co-stage-mount');
    if (!mount || !window.FGC_CUSTOM_OVERLAY) return;
    if (!renderer || renderer.rootEl !== mount) {
      if (renderer) renderer.destroy();
      renderer = new window.FGC_CUSTOM_OVERLAY.CustomOverlayRenderer(mount, { editorMode: true });
    }
    renderer.render(draft, getStudioPreviewState(), {
      editorMode: true,
      testMatchPoint,
      previewEventBar,
      previewCommentators,
      selectedLayerId
    });
    updateGizmo();
  }

  function computeSnap(lyr, nx, ny, nw, nh) {
    const snapV = rootHost?.querySelector('#co-snap-v');
    const snapH = rootHost?.querySelector('#co-snap-h');
    if (snapV) snapV.style.display = 'none';
    if (snapH) snapH.style.display = 'none';
    if (!snapEnabled) return { x: nx, y: ny };

    const TH = 7;
    const xTargets = [0, 960, 1920];
    const yTargets = [0, 540, 1080];
    const pair = liveMirror ? findMirrorCounterpart(lyr) : null;
    for (const o of (draft?.layers || [])) {
      if (o.id === lyr.id || o.id === pair?.id || o.visible === false || (o.w >= 1900 && o.h >= 1060)) continue;
      xTargets.push(o.x, o.x + o.w, Math.round(o.x + o.w / 2));
      yTargets.push(o.y, o.y + o.h, Math.round(o.y + o.h / 2));
    }

    let rx = nx;
    let ry = ny;
    for (const [val, off] of [[nx, 0], [nx + nw / 2, nw / 2], [nx + nw, nw]]) {
      const hit = xTargets.find(t => Math.abs(t - val) <= TH);
      if (hit !== undefined) {
        rx = Math.round(hit - off);
        if (snapV) { snapV.style.left = `${hit}px`; snapV.style.display = 'block'; }
        break;
      }
    }
    for (const [val, off] of [[ny, 0], [ny + nh / 2, nh / 2], [ny + nh, nh]]) {
      const hit = yTargets.find(t => Math.abs(t - val) <= TH);
      if (hit !== undefined) {
        ry = Math.round(hit - off);
        if (snapH) { snapH.style.top = `${hit}px`; snapH.style.display = 'block'; }
        break;
      }
    }
    return { x: rx, y: ry };
  }

  function wireCanvasPointerEvents() {
    const outer = rootHost?.querySelector('#co-canvas-outer');
    if (!outer || outer.dataset.coWired) return;
    outer.dataset.coWired = '1';

    outer.addEventListener('dragover', (e) => {
      if (e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); outer.classList.add('is-dragover'); }
    });
    outer.addEventListener('dragleave', () => outer.classList.remove('is-dragover'));
    outer.addEventListener('drop', async (e) => {
      e.preventDefault();
      outer.classList.remove('is-dragover');
      for (const f of Array.from(e.dataTransfer?.files || [])) {
        if (/\.zip$/i.test(f.name)) await importPackFile(f);
        else if (/\.(png|webp|jpe?g|svg|gif|webm|ttf|otf|woff2)$/i.test(f.name)) await uploadAssetFile(f);
      }
    });

    outer.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || !draft) return;
      if (e.target.closest('#co-poly-bar')) return;
      const scale = (outer.clientWidth / 1920) || 0.5;
      const polyPtEl = e.target.closest('.co-poly-pt[data-poly-pt]');
      if (polyPtEl) {
        const lyr = getSelectedLayer();
        if (!lyr || lyr.locked) return;
        const scaler = rootHost?.querySelector('#co-canvas-scaler');
        const sRect = scaler ? scaler.getBoundingClientRect() : outer.getBoundingClientRect();
        pushUndo();
        pointerOp = {
          mode: 'poly',
          ptIdx: Number(polyPtEl.dataset.polyPt),
          lyr,
          pts: parsePoly4(lyr.clipPath),
          sRect,
          scale,
          moved: false
        };
        e.preventDefault(); e.stopPropagation();
        return;
      }
      const handleEl = e.target.closest('.co-handle[data-h]');
      if (handleEl) {
        const lyr = getSelectedLayer();
        if (!lyr || lyr.locked) return;
        pushUndo();
        pointerOp = {
          mode: 'resize', handle: handleEl.dataset.h, lyr,
          startX: e.clientX, startY: e.clientY,
          ox: lyr.x, oy: lyr.y, ow: lyr.w, oh: lyr.h,
          scale, moved: false
        };
        e.preventDefault(); e.stopPropagation();
        return;
      }
      const layerNode = e.target.closest('.co-layer[data-layer-id]');
      if (!layerNode) {
        selectedLayerId = '';
        polyEditMode = false;
        refreshSidePanelsOnly();
        updateGizmo();
        return;
      }
      const lid = layerNode.dataset.layerId;
      const lyr = draft.layers.find(l => l.id === lid);
      if (!lyr) return;
      const changedSelection = selectedLayerId !== lid;
      selectedLayerId = lid;
      inspTab = 'layer';
      if (changedSelection) {
        polyEditMode = false;
        refreshSidePanelsOnly();
        updateGizmo();
      }
      if (lyr.locked) return;
      pushUndo();
      pointerOp = {
        mode: 'drag', lyr,
        startX: e.clientX, startY: e.clientY,
        ox: lyr.x, oy: lyr.y, ow: lyr.w, oh: lyr.h,
        scale, moved: false
      };
      e.preventDefault();
    });

    if (!window.__fgcCoGlobalDragWired) {
      window.__fgcCoGlobalDragWired = true;
      window.addEventListener('mousemove', (e) => {
        if (!pointerOp || !draft) return;
        const lyr = pointerOp.lyr;

        if (pointerOp.mode === 'poly') {
          pointerOp.moved = true;
          const stageX = (e.clientX - pointerOp.sRect.left) / pointerOp.scale;
          const stageY = (e.clientY - pointerOp.sRect.top) / pointerOp.scale;
          let px = Math.max(0, Math.min(100, Math.round(((stageX - lyr.x) / Math.max(1, lyr.w)) * 100)));
          let py = Math.max(0, Math.min(100, Math.round(((stageY - lyr.y) / Math.max(1, lyr.h)) * 100)));
          if (!e.altKey) {
            if (px <= 3) px = 0; else if (px >= 97) px = 100; else if (Math.abs(px - 50) <= 3) px = 50;
            if (py <= 3) py = 0; else if (py >= 97) py = 100; else if (Math.abs(py - 50) <= 3) py = 50;
          }
          pointerOp.pts[pointerOp.ptIdx] = { x: px, y: py };
          lyr.clipPath = formatPoly4(pointerOp.pts);
          if (liveMirror && !e.altKey) applyLiveMirrorStyleProp(lyr, 'clipPath', lyr.clipPath);
          renderStageOnly();
          return;
        }

        const dx = Math.round((e.clientX - pointerOp.startX) / pointerOp.scale);
        const dy = Math.round((e.clientY - pointerOp.startY) / pointerOp.scale);
        if (!pointerOp.moved && Math.hypot(dx, dy) < 2) return;
        pointerOp.moved = true;

        if (pointerOp.mode === 'drag') {
          const snapped = computeSnap(lyr, pointerOp.ox + dx, pointerOp.oy + dy, lyr.w, lyr.h);
          lyr.x = snapped.x;
          lyr.y = snapped.y;
        } else {
          const h = pointerOp.handle;
          let nx = pointerOp.ox, ny = pointerOp.oy, nw = pointerOp.ow, nh = pointerOp.oh;
          if (h.includes('e')) nw = Math.max(16, pointerOp.ow + dx);
          if (h.includes('s')) nh = Math.max(12, pointerOp.oh + dy);
          if (h.includes('w')) { const sh = Math.min(dx, pointerOp.ow - 16); nx = pointerOp.ox + sh; nw = pointerOp.ow - sh; }
          if (h.includes('n')) { const sh = Math.min(dy, pointerOp.oh - 12); ny = pointerOp.oy + sh; nh = pointerOp.oh - sh; }
          lyr.x = Math.round(nx); lyr.y = Math.round(ny); lyr.w = Math.round(nw); lyr.h = Math.round(nh);
        }

        if (liveMirror && !e.altKey) applyLiveMirrorGeometry(lyr);
        renderStageOnly();
        syncInspectorGeometryInputs();
      });

      window.addEventListener('mouseup', () => {
        if (!pointerOp) return;
        const op = pointerOp;
        pointerOp = null;
        const snapV = rootHost?.querySelector('#co-snap-v');
        const snapH = rootHost?.querySelector('#co-snap-h');
        if (snapV) snapV.style.display = 'none';
        if (snapH) snapH.style.display = 'none';
        if (op.moved) scheduleSave(false);
        else undoStack.pop();
      });
    }
  }

  function syncInspectorGeometryInputs() {
    const lyr = getSelectedLayer();
    if (!lyr || !rootHost) return;
    for (const k of ['x', 'y', 'w', 'h']) {
      const inp = rootHost.querySelector(`[data-co-num="${k}"]`);
      if (inp && document.activeElement !== inp) inp.value = lyr[k];
    }
  }

  function refreshSidePanelsOnly() {
    if (studioMode === 'easy') renderEasySidebarContent();
    else { renderLayersList(); renderProInspector(); }
  }

  function buildFontSelectHtml(curFont) {
    const builtIn = Object.keys(window.FGC_CUSTOM_OVERLAY?.DEFAULT_FONT_STACKS || { 'Barlow Condensed': 1 });
    const pcFonts = (window.FGC_CUSTOM_FONTS?.getFonts?.() || []).map(f => f.family || f.name).filter(Boolean);
    const packFonts = (draft?.fonts || []).map(f => f.family).filter(Boolean);
    const seen = new Set();
    const mkOpts = (arr) => arr.filter(f => { if (seen.has(f)) return false; seen.add(f); return true; })
      .map(f => `<option value="${esc(f)}" ${curFont === f ? 'selected' : ''}>${esc(f)}</option>`).join('');
    let html = '';
    if (packFonts.length) html += `<optgroup label="📦 Bundled Pack Fonts">${mkOpts(packFonts)}</optgroup>`;
    if (pcFonts.length) html += `<optgroup label="🖥️ My PC Custom Fonts">${mkOpts(pcFonts)}</optgroup>`;
    html += `<optgroup label="🔤 Broadcast Fonts">${mkOpts(builtIn)}</optgroup>`;
    if (curFont && !seen.has(curFont)) html += `<option value="${esc(curFont)}" selected>${esc(curFont)}</option>`;
    return html;
  }

  /* -------------------------------------------------------------------------
     Smart Multi-Mode Recolor Controls Helper (Original / 3D Color / Alpha / Hue)
     Works on RED 3D gloves, BLACK faded shadow bars, WHITE bevels, and multi-hue PNGs!
     ------------------------------------------------------------------------- */
  function resolveLayerSwatchHex(lyr, sideHint = 'p1') {
    const rc = draft?.reactiveColors || {};
    const b = lyr.colorBinding || '';
    const candidate = (b && b !== 'custom' && rc[b])
      ? rc[b]
      : (lyr.tintColor || rc[sideHint] || (sideHint === 'p2' ? '#3b82f6' : sideHint === 'center' ? '#facc15' : '#f97316'));
    const m = String(candidate || '').match(/#[0-9a-f]{6}/i);
    return m ? m[0] : '#f97316';
  }

  function buildLayerReactiveColorHtml(lyr, sideHint = 'p1') {
    if (!lyr || !lyr.asset) return '';
    const hasHue = Number(lyr.hueRotate || 0) !== 0 || (lyr.saturate !== undefined && Number(lyr.saturate) !== 100) || (lyr.brightness !== undefined && Number(lyr.brightness) !== 100);
    const curMode = (lyr.tintMode === 'colorize' || lyr.tintMode === 'shaded')
      ? 'colorize'
      : (lyr.tintMode === 'solid'
        ? 'solid'
        : (hasHue ? 'hue' : 'orig'));
    const lid = esc(lyr.id);
    const swatchHex = resolveLayerSwatchHex(lyr, sideHint);
    return `
      <div class="co-reactive-strip">
        <div class="co-seg" style="font-size:9.5px;">
          <button type="button" class="${curMode === 'orig' ? 'is-active' : ''}" data-co-recolor-mode="${lid}" data-val="orig">Original</button>
          <button type="button" class="${curMode === 'colorize' ? 'is-active' : ''}" data-co-recolor-mode="${lid}" data-val="colorize" data-side="${sideHint}" title="Recolors ANY 3D graphic (red, blue, orange, white) keeping bevels &amp; shadows">🎨 3D Color</button>
          <button type="button" class="${curMode === 'solid' ? 'is-active' : ''}" data-co-recolor-mode="${lid}" data-val="solid" data-side="${sideHint}" title="Fills alpha transparency with color (ideal for black shadow bars &amp; glows)">💧 Alpha Fill</button>
          <button type="button" class="${curMode === 'hue' ? 'is-active' : ''}" data-co-recolor-mode="${lid}" data-val="hue" data-side="${sideHint}" title="Rotates all hues together">🌈 Hue</button>
        </div>
        ${curMode === 'hue' ? `
          <div class="co-field">
            <label><span>Color Hue</span><span>${lyr.hueRotate || 0}°</span></label>
            <input type="range" min="-180" max="180" step="5" data-co-lyr-num="${lid}:hueRotate" value="${lyr.hueRotate || 0}" />
            <div class="co-hue-bar"></div>
          </div>
          <div class="co-grid-2">
            <div class="co-field"><label><span>Sat</span><span>${lyr.saturate ?? 100}%</span></label><input type="range" min="0" max="250" step="5" data-co-lyr-num="${lid}:saturate" value="${lyr.saturate ?? 100}" /></div>
            <div class="co-field"><label><span>Bright</span><span>${lyr.brightness ?? 100}%</span></label><input type="range" min="40" max="170" step="5" data-co-lyr-num="${lid}:brightness" value="${lyr.brightness ?? 100}" /></div>
          </div>
        ` : ''}
        ${(curMode === 'colorize' || curMode === 'solid') ? `
          <div style="display:flex;gap:6px;align-items:flex-end;">
            <div class="co-field" style="flex:1;min-width:0;">
              <label>Scorebars Color Link</label>
              <select data-co-lyr-prop="${lid}:colorBinding">
                <option value="bg" ${lyr.colorBinding === 'bg' ? 'selected' : ''}>🔗 Plate Surface / Fondo</option>
                <option value="p1" ${lyr.colorBinding === 'p1' ? 'selected' : ''}>🔗 P1 Primary</option>
                <option value="p1_2" ${lyr.colorBinding === 'p1_2' ? 'selected' : ''}>🔗 P1 Secondary / Shadow</option>
                <option value="p2" ${lyr.colorBinding === 'p2' ? 'selected' : ''}>🔗 P2 Primary</option>
                <option value="p2_2" ${lyr.colorBinding === 'p2_2' ? 'selected' : ''}>🔗 P2 Secondary / Shadow</option>
                <option value="center" ${lyr.colorBinding === 'center' ? 'selected' : ''}>🔗 Center / FT</option>
                <option value="custom" ${lyr.colorBinding === 'custom' ? 'selected' : ''}>🎛 Own Color in Scorebars</option>
                <option value="lock" ${lyr.colorBinding === 'lock' ? 'selected' : ''}>🔒 Keep Original Art (Never Tint)</option>
                <option value="" ${!lyr.colorBinding ? 'selected' : ''}>Auto (Follows Style Studio)</option>
              </select>
            </div>
            <div class="co-field" style="width:46px;flex-shrink:0;">
              <label>Color</label>
              <input type="color" data-co-lyr-swatch="${lid}" value="${esc(swatchHex)}" title="Pick live color" />
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  /* -------------------------------------------------------------------------
     Vector Round-Orb Hole Puncher Controls Helper (1-Click T8 / SF6 / Custom!)
     ------------------------------------------------------------------------- */
  function buildCutoutsControlsHtml(l, pair) {
    if (!l || !['image', 'video', 'shape'].includes(l.type)) return '';
    const c = l.cutouts?.enabled ? l.cutouts : null;
    const isOn = Boolean(c);
    const shape = c?.shape || 'circle';
    return `
      <div class="co-sec">
        <div class="co-sec-title">
          <span>🕳️ Round Orb Cutouts (Hole Puncher)</span>
          <div style="display:flex;align-items:center;gap:5px;">
            ${pair ? `<span style="font-size:9.5px;color:#c4b5fd;">🪞 Auto-Mirrors P1⇄P2</span>` : ''}
            <button type="button" class="co-tut-q" data-tutorial-topic="overlay-studio:os-paso3-estilo" title="Visual tutorial: Round Orb Hole Puncher">?</button>
          </div>
        </div>
        <div class="co-cutout-card ${isOn ? 'is-on' : ''}">
          <span style="font-size:10px;color:#cbd5e1;line-height:1.3;">
            Punch 100% transparent holes through this piece so in-game round orbs show cleanly in OBS!
          </span>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:4px;">
            <button type="button" class="co-clip-pill ${isOn && shape === 'circle' && c.count === 3 ? 'is-active' : ''}" data-co-cutout-preset="t8_orbs">🎯 Tekken 8 (3 ○)</button>
            <button type="button" class="co-clip-pill ${isOn && shape === 'pill' ? 'is-active' : ''}" data-co-cutout-preset="t8_window">💊 T8 Window</button>
            <button type="button" class="co-clip-pill ${isOn && shape === 'circle' && c.count === 2 ? 'is-active' : ''}" data-co-cutout-preset="sf6_orbs">🎯 SF6 / 2-Orb</button>
            <button type="button" class="co-clip-pill ${!isOn ? 'is-active' : ''}" data-co-cutout-preset="off">✕ No Cutouts</button>
          </div>
          ${isOn ? `
            <div class="co-field" style="margin-top:2px;">
              <label>Hole Shape</label>
              <div class="co-seg" style="font-size:10px;">
                <button type="button" class="${shape === 'circle' ? 'is-active' : ''}" data-co-cutout-shape="circle">⚫ Circles</button>
                <button type="button" class="${shape === 'pill' ? 'is-active' : ''}" data-co-cutout-shape="pill">💊 Pill</button>
                <button type="button" class="${shape === 'diamond' ? 'is-active' : ''}" data-co-cutout-shape="diamond">◆ Diamond</button>
                <button type="button" class="${shape === 'rect' ? 'is-active' : ''}" data-co-cutout-shape="rect">▭ Square</button>
              </div>
            </div>
            ${shape === 'pill' ? `
              <div class="co-grid-2">
                <div class="co-field"><label><span>Window W</span><span>${c.width}px</span></label><input type="range" min="24" max="280" step="2" data-co-cutout-num="width" value="${c.width}" /></div>
                <div class="co-field"><label><span>Window H</span><span>${c.height}px</span></label><input type="range" min="14" max="100" step="1" data-co-cutout-num="height" value="${c.height}" /></div>
              </div>
              <div class="co-field"><label><span>Corner Radius</span><span>${c.radius}px</span></label><input type="range" min="0" max="40" step="1" data-co-cutout-num="radius" value="${c.radius}" /></div>
            ` : `
              <div class="co-grid-3">
                <div class="co-field"><label><span>Count</span><span>${c.count}</span></label><input type="range" min="1" max="5" step="1" data-co-cutout-num="count" value="${c.count}" /></div>
                <div class="co-field"><label><span>Radius</span><span>${c.radius}px</span></label><input type="range" min="5" max="40" step="1" data-co-cutout-num="radius" value="${c.radius}" /></div>
                <div class="co-field"><label><span>Spacing</span><span>${c.spacing}px</span></label><input type="range" min="14" max="80" step="1" data-co-cutout-num="spacing" value="${c.spacing}" /></div>
              </div>
            `}
            <div class="co-grid-2">
              <div class="co-field"><label><span>Holes X</span><span>${c.cx}px</span></label><input type="range" min="100" max="1820" step="1" data-co-cutout-num="cx" value="${c.cx}" /></div>
              <div class="co-field"><label><span>Holes Y</span><span>${c.cy}px</span></label><input type="range" min="0" max="260" step="1" data-co-cutout-num="cy" value="${c.cy}" /></div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  /* -------------------------------------------------------------------------
     Shared Flag & Media Masking / Wing Clipping / 4-Corner Shape Studio Helper
     ------------------------------------------------------------------------- */
  function buildShapeAndMaskControlsHtml(l, pair) {
    const isFlag = l.type === 'flag';
    const hasArt = Boolean((draft?.layers || []).some(x => x.visible !== false && x.type === 'image' && x.asset && !x.colorBinding));
    const curClip = String(l.clipPath || '').trim();
    const fadeMode = l.flagFade || 'none';
    const isPolyActive = polyEditMode && selectedLayerId === l.id;

    return `
      <div class="co-sec">
        <div class="co-sec-title">
          <span>${isFlag ? '🏳️' : '🎨'} ${esc(l.name)}</span>
          ${pair ? `<span style="font-size:9.5px;color:#c4b5fd;">🪞 Auto-Mirrors P1⇄P2</span>` : ''}
        </div>

        <!-- 1. PHOTOSHOP-STYLE WING ALPHA CLIPPING MASK -->
        <div class="co-clip-hero ${l.clipToWing ? 'is-on' : ''}">
          <label class="co-clip-toggle-row">
            <div style="min-width:0;">
              <strong style="display:flex;align-items:center;gap:6px;font-size:12px;color:#f8fafc;">
                <span>🎭 Clip to Wing Art</span>
                <button type="button" class="co-tut-q" data-tutorial-topic="overlay-studio:os-paso3-estilo" title="Visual tutorial: Clipping Flags & Shapes">?</button>
              </strong>
              <span style="display:block;font-size:10px;color:#cbd5e1;line-height:1.3;margin-top:2px;">
                ${hasArt
                  ? 'Clips pixel-perfect to your Wing PNG curves &amp; edges (Photoshop Clipping Mask).'
                  : 'Upload your Wing or 1080p PNG in Step 1 to clip to its exact silhouette.'}
              </span>
            </div>
            <input type="checkbox" data-co-chk="clipToWing" ${l.clipToWing ? 'checked' : ''} />
          </label>
          ${l.clipToWing ? `
            <div class="co-field" style="margin-top:2px;">
              <label><span>Inner Margin (Inset)</span><span>${l.clipInset ?? 0}px</span></label>
              <input type="range" min="0" max="10" step="1" data-co-num="clipInset" value="${l.clipInset ?? 0}" />
              <span style="font-size:9.5px;color:#94a3b8;">Keep 1–5px inset if your wing has a glowing outer border.</span>
            </div>
          ` : ''}
        </div>

        <!-- 2. CUT SHAPE PRESETS + INTERACTIVE 4-CORNER CANVAS EDITOR -->
        <div class="co-field" style="margin-top:2px;">
          <label><span>✂️ Cut Shape Preset</span></label>
          <div class="co-clip-preset-grid">
            ${CLIP_PRESETS.map(([rawClip, lbl], idx) => {
              const expected = resolveClipPresetForLayer(rawClip, l);
              const isAct = curClip === expected;
              return `<button type="button" class="co-clip-pill ${isAct ? 'is-active' : ''}" data-co-clip-preset="${idx}">${esc(lbl)}</button>`;
            }).join('')}
          </div>
        </div>

        <div style="display:flex;gap:5px;">
          <button type="button" class="co-btn is-sm ${isPolyActive ? 'is-poly-on' : ''}" style="flex:1;" data-co-act="toggle-poly-edit">
            ${isPolyActive ? '✓ Finish 4-Corner Cut' : '✂️ Edit 4 Corners on Canvas'}
          </button>
          ${curClip ? `<button type="button" class="co-btn is-sm" data-co-act="poly-reset" title="Reset cut to rectangle">↺</button>` : ''}
        </div>

        <div class="co-grid-2">
          <div class="co-field">
            <label><span>Rounded Corners</span><span>${l.borderRadius ?? (isFlag ? 3 : 0)}px</span></label>
            <input type="range" min="0" max="40" step="1" data-co-num="borderRadius" value="${l.borderRadius ?? (isFlag ? 3 : 0)}" />
          </div>
          <div class="co-field">
            <label><span>Slant / Skew</span><span>${l.skewX ?? 0}°</span></label>
            <input type="range" min="-30" max="30" step="1" data-co-num="skewX" value="${l.skewX ?? 0}" />
          </div>
        </div>
      </div>

      <!-- 3. BROADCAST INTEGRATION (EDGE FADE, GAP, BLEND MODE & OPACITY) -->
      <div class="co-sec">
        <div class="co-sec-title"><span>🌫️ Broadcast Blend &amp; Fade</span></div>

        <div class="co-field">
          <label>Inner Edge Fade</label>
          <div class="co-seg">
            <button type="button" class="${fadeMode === 'none' ? 'is-active' : ''}" data-co-set-prop="flagFade" data-co-set-val="none">Solid</button>
            <button type="button" class="${fadeMode === 'left' ? 'is-active' : ''}" data-co-set-prop="flagFade" data-co-set-val="left">Fade L</button>
            <button type="button" class="${fadeMode === 'right' ? 'is-active' : ''}" data-co-set-prop="flagFade" data-co-set-val="right">Fade R</button>
            <button type="button" class="${fadeMode === 'both' ? 'is-active' : ''}" data-co-set-prop="flagFade" data-co-set-val="both">Both</button>
          </div>
        </div>

        ${fadeMode !== 'none' ? `
          <div class="co-field">
            <label><span>Fade Width</span><span>${l.flagFadeStrength ?? 34}%</span></label>
            <input type="range" min="10" max="70" step="2" data-co-num="flagFadeStrength" value="${l.flagFadeStrength ?? 34}" />
          </div>
        ` : ''}

        ${isFlag ? `
          <div class="co-grid-2">
            <div class="co-field">
              <label><span>Gap Between Flags</span><span>${l.flagGap ?? 4}px</span></label>
              <input type="range" min="0" max="14" step="1" data-co-num="flagGap" value="${l.flagGap ?? 4}" />
            </div>
            <div class="co-field">
              <label>Fit Mode</label>
              <div class="co-seg">
                <button type="button" class="${(l.objectFit || 'cover') === 'cover' ? 'is-active' : ''}" data-co-set-prop="objectFit" data-co-set-val="cover">Cover</button>
                <button type="button" class="${l.objectFit === 'contain' ? 'is-active' : ''}" data-co-set-prop="objectFit" data-co-set-val="contain">Contain</button>
              </div>
            </div>
          </div>
        ` : `
          <div class="co-field">
            <label>Fit Mode</label>
            <div class="co-seg">
              <button type="button" class="${(l.objectFit || 'contain') === 'contain' ? 'is-active' : ''}" data-co-set-prop="objectFit" data-co-set-val="contain">Contain</button>
              <button type="button" class="${l.objectFit === 'cover' ? 'is-active' : ''}" data-co-set-prop="objectFit" data-co-set-val="cover">Cover</button>
            </div>
          </div>
          <div class="co-check-row">
            <label><input type="checkbox" data-co-chk="flipX" ${l.flipX ? 'checked' : ''} /> Flip Horizontally</label>
          </div>
        `}

        <div class="co-grid-2">
          <div class="co-field">
            <label>Blend Mode</label>
            <select data-co-prop="blendMode">
              ${BLEND_MODES.map(([v, lbl]) => `<option value="${v}" ${(l.blendMode || 'normal') === v ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
          </div>
          <div class="co-field">
            <label><span>Opacity</span><span>${l.opacity ?? 100}%</span></label>
            <input type="range" min="15" max="100" step="5" data-co-num="opacity" value="${l.opacity ?? 100}" />
          </div>
        </div>
      </div>

      <!-- 4. OPTIONAL CUSTOM PNG ALPHA MASK (FOR EXTREME PHOTOSHOP SHAPES) -->
      <div class="co-sec">
        <div class="co-sec-title"><span>🖼️ Custom PNG Mask (Optional)</span></div>
        <div style="display:flex;gap:5px;align-items:center;">
          <button type="button" class="co-btn is-sm" style="flex:1;" data-co-act="upload-layer-mask">🎭 ${l.maskAsset ? 'Replace Mask PNG' : 'Upload Custom Mask PNG'}</button>
          ${l.maskAsset ? `<button type="button" class="co-btn is-sm is-danger" data-co-act="clear-layer-mask" title="Remove mask">✕</button>` : ''}
        </div>
        ${l.maskAsset ? `
          <div class="co-check-row" style="margin-top:2px;">
            <label><input type="checkbox" data-co-chk="maskFlipX" ${l.maskFlipX ? 'checked' : ''} /> Flip Mask Horizontally</label>
          </div>
        ` : `<span style="font-size:10px;color:#94a3b8;line-height:1.3;">Optional white-on-transparent PNG for complex cutouts (auto-flips on P2).</span>`}
      </div>
    `;
  }

  /* -------------------------------------------------------------------------
     EASY MODE RENDERER (3 Crystal-Clear Steps: Artwork · Elements · Style)
     ------------------------------------------------------------------------- */
  function renderEasySidebarContent() {
    const scrollHost = rootHost?.querySelector('#co-easy-scroll');
    const footerHost = rootHost?.querySelector('#co-easy-footer');
    if (!scrollHost || !footerHost || !draft) return;

    rootHost.querySelectorAll('.co-step-tab[data-co-step]').forEach(b => {
      b.classList.toggle('is-active', Number(b.dataset.coStep) === easyStep);
    });
    const topTutBtn = rootHost.querySelector('.co-studio-topbar .co-tut-btn');
    if (topTutBtn && !createPromptOpen) {
      topTutBtn.dataset.tutorialTopic = `overlay-studio:${easyStep === 1 ? 'os-paso1-alas' : easyStep === 2 ? 'os-paso2-elementos' : 'os-paso3-estilo'}`;
    }

    const isLiveOnObs = Boolean(activeId && getState().theme === activeId);
    const resolveUrl = (rel) => (rel && window.FGC_CUSTOM_OVERLAY?.resolveAssetUrl)
      ? window.FGC_CUSTOM_OVERLAY.resolveAssetUrl(draft.id, rel, draft.updatedAt)
      : '';
    const artMode = getArtworkMode();

    if (easyStep === 1) {
      const bgLyr = findMainBgLayer();
      const w1 = findWingP1Layer();
      const w2 = findWingP2Layer();
      const ctr = findCenterArtLayer();
      const acc1 = findAccentP1Layer();
      const fgLyr = findFrontFgLayer();
      const mpLyr = findCustomMpImageLayer();
      const ebArtLyr = findEventBarArtLayer();
      const cmArtLyr = findCommentatorsArtLayer();

      const bgUrl = bgLyr?.asset ? resolveUrl(bgLyr.asset) : '';
      const w1Url = w1?.asset ? resolveUrl(w1.asset) : '';
      const w2Url = w2?.asset ? resolveUrl(w2.asset) : '';
      const ctrUrl = ctr?.asset ? resolveUrl(ctr.asset) : '';
      const accUrl = acc1?.asset ? resolveUrl(acc1.asset) : '';
      const fgUrl = fgLyr?.asset ? resolveUrl(fgLyr.asset) : '';
      const mpUrl = mpLyr?.asset ? resolveUrl(mpLyr.asset) : '';
      const ebArtUrl = ebArtLyr?.asset ? resolveUrl(ebArtLyr.asset) : '';
      const cmArtUrl = cmArtLyr?.asset ? resolveUrl(cmArtLyr.asset) : '';
      const mirrorWings = draft.mirrorWingArt !== false;

      const piecesHtml = `
        <div class="co-anim-tip is-ok">
          <strong>✅ Independent OBS Intros:</strong> Even with Mirror P1 ON, P1 Wing (←), P2 Wing (→) &amp; Center Plate (↓) are independent elements and animate separately on OBS Intro!
        </div>

        <!-- SLOT 1: P1 WING -->
        <div class="co-slot-card" data-co-easy-drop="wing-p1">
          <div class="co-slot-head">
            <strong>◀️ P1 Wing (Left Bar)</strong>
            <div style="display:flex;gap:4px;">
              <button type="button" class="co-btn is-sm ${w1Url ? '' : 'is-primary'}" data-co-easy-up="wing-p1">${w1Url ? '🔄 Replace' : '⬆ Upload PNG'}</button>
              ${w1Url ? `<button type="button" class="co-btn is-sm" data-co-easy-lock="${esc(w1.id)}" title="Lock / Unlock">${w1.locked ? '🔒' : '🔓'}</button><button type="button" class="co-btn is-sm is-danger" data-co-easy-clear="${esc(w1.id)}">✕</button>` : ''}
            </div>
          </div>
          ${w1Url ? `
            <div class="co-slot-thumb" data-co-sel="${esc(w1.id)}" title="Click to select & resize on canvas">
              ${w1.type === 'video' ? `<video src="${esc(w1Url)}" autoplay loop muted playsinline></video>` : `<img src="${esc(w1Url)}" alt="" />`}
            </div>
            ${buildLayerReactiveColorHtml(w1, 'p1')}
          ` : `
            <div class="co-drop-sub" style="cursor:pointer;" data-co-easy-up="wing-p1">Drop or upload your Left Wing PNG (any size). Drag &amp; resize directly on the canvas!</div>
          `}
        </div>

        <!-- SLOT 2: P2 WING (Auto-Flipped Mirror OR Independent P2 PNG!) -->
        <div class="co-slot-card" data-co-easy-drop="wing-p2">
          <div class="co-slot-head">
            <strong>▶️ P2 Wing (Right Bar)</strong>
            <label style="display:inline-flex;align-items:center;gap:5px;font-size:10.5px;color:#c4b5fd;cursor:pointer;font-weight:700;margin:0;">
              <input type="checkbox" id="co-chk-mirror-wing" ${mirrorWings ? 'checked' : ''} style="accent-color:#8b5cf6;" />
              🪞 Mirror P1
            </label>
          </div>
          ${mirrorWings ? `
            <div class="co-drop-sub">${w1Url ? '✅ Using P1 Wing flipped horizontally. Adjust P2 color below without Photoshop!' : 'Will mirror your P1 Wing automatically once uploaded.'}</div>
            ${w2 && w2Url ? buildLayerReactiveColorHtml(w2, 'p2') : ''}
          ` : `
            <div style="display:flex;gap:5px;align-items:center;">
              <button type="button" class="co-btn is-sm ${w2Url ? '' : 'is-primary'}" style="flex:1;" data-co-easy-up="wing-p2">${w2Url ? '🔄 Replace P2 PNG' : '⬆ Upload Separate P2 Wing PNG'}</button>
              ${w2Url ? `<button type="button" class="co-btn is-sm is-danger" data-co-easy-clear="${esc(w2.id)}">✕</button>` : ''}
            </div>
            ${w2 && w2Url ? `<div class="co-slot-thumb" data-co-sel="${esc(w2.id)}"><img src="${esc(w2Url)}" alt="" /></div>${buildLayerReactiveColorHtml(w2, 'p2')}` : ''}
          `}
        </div>

        <!-- SLOT 3: CENTER PLATE -->
        <div class="co-slot-card" data-co-easy-drop="center">
          <div class="co-slot-head">
            <strong>🏆 Center Plate (Optional)</strong>
            <div style="display:flex;gap:4px;">
              <button type="button" class="co-btn is-sm" data-co-easy-up="center">${ctrUrl ? '🔄' : '⬆ Add PNG'}</button>
              ${ctrUrl ? `<button type="button" class="co-btn is-sm is-danger" data-co-easy-clear="${esc(ctr.id)}">✕</button>` : ''}
            </div>
          </div>
          ${ctrUrl ? `
            <div class="co-slot-thumb" data-co-sel="${esc(ctr.id)}"><img src="${esc(ctrUrl)}" alt="" /></div>
            ${buildLayerReactiveColorHtml(ctr, 'center')}
          ` : `<div class="co-drop-sub">Optional Round / Phase plate (auto-centered at the top).</div>`}
        </div>

        <!-- SLOT 4: EXTRA PIECES BUILDER (Multi-Part Overlays like PBRD Glove + Shadow + Studs + FT!) -->
        ${(() => {
          const coreIds = new Set(['lyr_wing_p1', 'lyr_wing_p2', 'lyr_center_art', 'lyr_art_bg', 'lyr_art_fg', 'lyr_accent_p1', 'lyr_accent_p2', 'lyr_mp_img_p1', 'lyr_mp_img_p2', 'lyr_eb_art', 'lyr_cm_art']);
          const extraImgs = (draft.layers || []).filter(x =>
            (x.type === 'image' || x.type === 'video') && !coreIds.has(x.id) && x.group !== 'eventbar' && x.group !== 'commentators' && x.asset && !/matchPoint/i.test(x.condition || '')
          );
          const renderedPairs = new Set();
          const cards = [];
          for (const pc of extraImgs) {
            if (pc.pairKey && renderedPairs.has(pc.pairKey)) continue;
            const pairLyr = pc.pairKey ? draft.layers.find(o => o.id !== pc.id && o.pairKey === pc.pairKey) : null;
            if (pc.pairKey) renderedPairs.add(pc.pairKey);
            const p1Lyr = pairLyr && pc.group === 'p2' ? pairLyr : pc;
            const p2Lyr = pairLyr && pc.group === 'p2' ? pc : pairLyr;
            const pUrl = resolveUrl(p1Lyr.asset);
            const baseLabel = p2Lyr ? String(p1Lyr.name || '').replace(/\s*P1$/i, '') : String(p1Lyr.name || '');
            cards.push(`
              <div class="co-slot-card" style="border-color:rgba(167,139,250,0.34);">
                <div class="co-slot-head" style="gap:5px;">
                  <input type="text" class="co-piece-name-inp" data-co-piece-name="${esc(p1Lyr.id)}" value="${esc(baseLabel)}" maxlength="36" title="Piece name (shown in Scorebars colors)" />
                  <div style="display:flex;gap:3px;flex-shrink:0;">
                    <button type="button" class="co-btn is-sm" data-co-piece-z="${esc(p1Lyr.id)}:up" title="Bring forward">↑</button>
                    <button type="button" class="co-btn is-sm" data-co-piece-z="${esc(p1Lyr.id)}:dn" title="Send backward">↓</button>
                    <button type="button" class="co-btn is-sm" data-co-easy-up="piece-replace:${esc(p1Lyr.id)}" title="Replace PNG">🔄</button>
                    <button type="button" class="co-btn is-sm is-danger" data-co-piece-del="${esc(p1Lyr.id)}" title="Remove piece">✕</button>
                  </div>
                </div>
                <div class="co-slot-thumb" data-co-sel="${esc(p1Lyr.id)}" title="Click to select & position on canvas">
                  ${p1Lyr.type === 'video' ? `<video src="${esc(pUrl)}" autoplay loop muted playsinline></video>` : `<img src="${esc(pUrl)}" alt="" />`}
                </div>
                ${p2Lyr ? `<div style="font-size:9.5px;color:#c4b5fd;font-weight:700;">◀️ P1 Color</div>` : ''}
                ${buildLayerReactiveColorHtml(p1Lyr, p1Lyr.group === 'center' ? 'center' : 'p1')}
                ${p2Lyr ? `
                  <div style="font-size:9.5px;color:#93c5fd;font-weight:700;margin-top:2px;">▶️ P2 Color (Mirrored)</div>
                  ${buildLayerReactiveColorHtml(p2Lyr, 'p2')}
                ` : ''}
              </div>
            `);
          }
          return `
            ${cards.join('')}
            <div class="co-add-piece-bar">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                <strong style="font-size:11.5px;color:#e9d5ff;">🧩 Add Extra Graphic Piece (Multi-Part Overlay)</strong>
                <button type="button" class="co-tut-q" data-tutorial-topic="overlay-studio:os-paso1-piezas-recolor" title="Visual tutorial: Multi-Part Layers & Live Recolor">?</button>
              </div>
              <span style="font-size:10px;color:#94a3b8;line-height:1.3;">Upload separate layers (Glove, Name Shadow, Score Box, Studs, Glow) so each part recolors independently!</span>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
                <button type="button" class="co-btn is-sm is-primary" data-co-easy-up="piece-side">+ 🪞 Side Piece (P1+P2)</button>
                <button type="button" class="co-btn is-sm" data-co-easy-up="piece-center">+ 🏆 Center Piece</button>
              </div>
            </div>
          `;
        })()}

        <!-- SLOT 5: RECOLORABLE ACCENT LAYER (Quick Legacy Accent Slot) -->
        ${accUrl ? `
          <div class="co-slot-card" data-co-easy-drop="accent" style="border-color:rgba(167,139,250,0.35);">
            <div class="co-slot-head">
              <strong>✨ Recolorable Accent</strong>
              <div style="display:flex;gap:4px;">
                <button type="button" class="co-btn is-sm" data-co-easy-up="accent">🔄</button>
                <button type="button" class="co-btn is-sm is-danger" data-co-easy-clear-accent="1">✕</button>
              </div>
            </div>
            ${buildLayerReactiveColorHtml(acc1, 'p1')}
          </div>
        ` : ''}
      `;

      const fullPngHtml = `
        <div class="co-anim-tip is-warn">
          <strong>⚠️ Animation Note:</strong> Because P1, Center &amp; P2 are merged into 1 single image, they animate together as 1 block (Center Wipe / Fade / Drop). For independent side intros (P1 from Left, P2 from Right), use <b>🧩 Pieces (Wings + Center)</b>!
        </div>

        <div class="co-dropzone" data-co-easy-drop="bg">
          ${bgUrl ? `
            <div class="co-drop-preview">
              ${bgLyr.type === 'video' ? `<video src="${esc(bgUrl)}" autoplay loop muted playsinline></video>` : `<img src="${esc(bgUrl)}" alt="" />`}
            </div>
            <div class="co-drop-title">✅ Main Scorebar Artwork (1920×1080)</div>
            <div class="co-drop-sub">${esc(bgLyr.asset.split('/').pop())} · ${bgLyr.locked ? 'Locked (click-through)' : 'Unlocked (movable)'}</div>
            <div class="co-drop-actions">
              <button type="button" class="co-btn is-sm is-primary" data-co-easy-up="bg">🔄 Replace</button>
              <button type="button" class="co-btn is-sm" data-co-easy-lock="${esc(bgLyr.id)}">${bgLyr.locked ? '🔒 Locked' : '🔓 Unlock'}</button>
              <button type="button" class="co-btn is-sm is-danger" data-co-easy-clear="${esc(bgLyr.id)}">✕</button>
            </div>
            ${buildLayerReactiveColorHtml(bgLyr, 'p1')}
          ` : `
            <div style="font-size:28px;line-height:1;">🖼️</div>
            <div class="co-drop-title">Drop your 1920×1080 PNG here</div>
            <div class="co-drop-sub">One transparent image containing P1 + Center + P2 together (without text on top).</div>
            <button type="button" class="co-btn is-primary" data-co-easy-up="bg" style="width:100%;margin-top:2px;">⬆ Choose 1920×1080 PNG</button>
          `}
        </div>
      `;

      scrollHost.innerHTML = `
        <div class="co-sec">
          <div class="co-grid-2">
            <div class="co-field">
              <label>Scorebar Name</label>
              <input type="text" data-co-meta="name" value="${esc(draft.name)}" maxlength="64" />
            </div>
            <div class="co-field">
              <label>Game HUD Preview</label>
              <select data-co-meta="targetGame">
                ${GAME_BACKDROP_ENTRIES.map(([k, v]) => `<option value="${k}" ${draft.targetGame === k ? 'selected' : ''}>${v.label}</option>`).join('')}
              </select>
            </div>
          </div>
          ${buildReferencesDropdownHtml('step1-refs', 'down', true)}
        </div>

        <!-- VISUAL ARTWORK MODE SWITCH (Zero Confusion!) -->
        <div class="co-artmode-grid" role="group" aria-label="Artwork Layout Type">
          <button type="button" class="co-artmode-card ${artMode === 'pieces' ? 'is-active' : ''}" data-co-artmode="pieces">
            <svg class="co-artmode-svg" viewBox="0 0 132 26" aria-hidden="true">
              <polygon points="4,4 48,4 52,22 8,22" fill="#f97316" fill-opacity="0.85"/>
              <polygon points="55,3 77,3 75,18 57,18" fill="#facc15" fill-opacity="0.85"/>
              <polygon points="84,4 128,4 124,22 80,22" fill="#3b82f6" fill-opacity="0.85"/>
            </svg>
            <strong>🧩 Pieces (Wings + Center)</strong>
            <small>1 Wing → Auto-Mirror P2, or separate P1/P2</small>
          </button>
          <button type="button" class="co-artmode-card ${artMode === 'full' ? 'is-active' : ''}" data-co-artmode="full">
            <svg class="co-artmode-svg" viewBox="0 0 132 26" aria-hidden="true">
              <rect x="4" y="3" width="124" height="20" rx="3" fill="rgba(139,92,246,0.22)" stroke="#a78bfa" stroke-width="1.5" stroke-dasharray="4 2"/>
              <rect x="10" y="7" width="40" height="10" rx="2" fill="#94a3b8"/>
              <rect x="55" y="6" width="22" height="8" rx="2" fill="#cbd5e1"/>
              <rect x="82" y="7" width="40" height="10" rx="2" fill="#94a3b8"/>
            </svg>
            <strong>🖼️ 1 Full PNG (1080p)</strong>
            <small>P1 + Center + P2 together in 1 file</small>
          </button>
        </div>

        ${artMode === 'pieces' ? piecesHtml : fullPngHtml}

        <!-- OPTIONAL LOWER-THIRDS: EVENT BAR & COMMENTATORS PLATES (Both Modes!) -->
        <div class="co-sec" style="border-color:rgba(56,189,248,0.34);">
          <div class="co-sec-title">
            <span style="color:#7dd3fc;">🏷️ Event Bar &amp; 🎙️ Commentators Plates</span>
            <button type="button" class="co-tut-q" data-tutorial-topic="overlay-studio:os-paso1-inferiores" title="Visual tutorial: Custom Event Bar & Commentators Plates">?</button>
          </div>
          <div style="font-size:10px;color:#94a3b8;line-height:1.35;margin-bottom:4px;">
            Optional bottom broadcast plates! Auto-replaces the built-in Event Bar / Commentators when uploaded and syncs live with Scorebars toggles &amp; Event Bar Studio.
          </div>

          <div class="co-slot-card" data-co-easy-drop="eventbar" style="border-color:rgba(250,204,21,0.32);">
            <div class="co-slot-head">
              <strong>🏷️ Event Bar Plate (Bottom)</strong>
              <div style="display:flex;gap:4px;">
                <button type="button" class="co-btn is-sm ${ebArtUrl ? '' : 'is-primary'}" data-co-easy-up="eventbar">${ebArtUrl ? '🔄 Replace' : '⬆ Upload PNG'}</button>
                ${ebArtUrl ? `<button type="button" class="co-btn is-sm" data-co-easy-lock="${esc(ebArtLyr.id)}" title="Lock / Unlock">${ebArtLyr.locked ? '🔒' : '🔓'}</button><button type="button" class="co-btn is-sm is-danger" data-co-easy-clear-eb="1" title="Remove custom Event Bar">✕</button>` : ''}
              </div>
            </div>
            ${ebArtUrl ? `
              <div class="co-slot-thumb" data-co-sel="${esc(ebArtLyr.id)}" title="Click to select & position on canvas">
                ${ebArtLyr.type === 'video' ? `<video src="${esc(ebArtUrl)}" autoplay loop muted playsinline></video>` : `<img src="${esc(ebArtUrl)}" alt="" />`}
              </div>
              ${buildLayerReactiveColorHtml(ebArtLyr, 'center')}
            ` : `
              <div class="co-drop-sub" style="cursor:pointer;" data-co-easy-up="eventbar">Upload your tournament Event Bar PNG (auto-places Title &amp; Subtitle at bottom).</div>
            `}
          </div>

          <div class="co-slot-card" data-co-easy-drop="commentators" style="border-color:rgba(56,189,248,0.32);">
            <div class="co-slot-head">
              <strong>🎙️ Commentators Plate (Bottom)</strong>
              <div style="display:flex;gap:4px;">
                <button type="button" class="co-btn is-sm ${cmArtUrl ? '' : 'is-primary'}" data-co-easy-up="commentators">${cmArtUrl ? '🔄 Replace' : '⬆ Upload PNG'}</button>
                ${cmArtUrl ? `<button type="button" class="co-btn is-sm" data-co-easy-lock="${esc(cmArtLyr.id)}" title="Lock / Unlock">${cmArtLyr.locked ? '🔒' : '🔓'}</button><button type="button" class="co-btn is-sm is-danger" data-co-easy-clear-cm="1" title="Remove custom Commentators">✕</button>` : ''}
              </div>
            </div>
            ${cmArtUrl ? `
              <div class="co-slot-thumb" data-co-sel="${esc(cmArtLyr.id)}" title="Click to select & position on canvas">
                ${cmArtLyr.type === 'video' ? `<video src="${esc(cmArtUrl)}" autoplay loop muted playsinline></video>` : `<img src="${esc(cmArtUrl)}" alt="" />`}
              </div>
              ${buildLayerReactiveColorHtml(cmArtLyr, 'center')}
            ` : `
              <div class="co-drop-sub" style="cursor:pointer;" data-co-easy-up="commentators">Upload your Commentators PNG (auto-places Caster 1 &amp; Caster 2 slots).</div>
            `}
          </div>
        </div>

        <!-- OPTIONAL EXTRAS (Both Modes) -->
        <div class="co-sec">
          <div class="co-sec-title"><span>✨ Optional Extra Graphics</span></div>
          <div class="co-dropzone is-compact" data-co-easy-drop="fg">
            <div style="min-width:0;">
              <div class="co-drop-title" style="font-size:11.5px;">🧤 Front Art (Above Text)</div>
              <div class="co-drop-sub">${fgUrl ? esc(fgLyr.asset.split('/').pop()) : 'Optional details overlapping text (gloves, emblems)'}</div>
            </div>
            <div style="display:flex;gap:4px;flex-shrink:0;">
              <button type="button" class="co-btn is-sm" data-co-easy-up="fg">${fgUrl ? '🔄' : '⬆ Add'}</button>
              ${fgUrl ? `<button type="button" class="co-btn is-sm is-danger" data-co-easy-clear="${esc(fgLyr.id)}">✕</button>` : ''}
            </div>
          </div>

          <div class="co-dropzone is-compact" data-co-easy-drop="mp">
            <div style="min-width:0;">
              <div class="co-drop-title" style="font-size:11.5px;">🔥 Custom Match Point Image</div>
              <div class="co-drop-sub">${mpUrl ? esc(mpLyr.asset.split('/').pop()) : 'Optional flame/badge PNG shown on Match Point'}</div>
            </div>
            <div style="display:flex;gap:4px;flex-shrink:0;">
              <button type="button" class="co-btn is-sm" data-co-easy-up="mp">${mpUrl ? '🔄' : '⬆ Add'}</button>
              ${mpUrl ? `<button type="button" class="co-btn is-sm is-danger" data-co-easy-clear-mp="1">✕</button>` : ''}
            </div>
          </div>
        </div>
      `;

      footerHost.innerHTML = `
        <div class="co-easy-footer-row">
          <button type="button" class="co-btn is-primary is-lg" data-co-goto-step="2">Next: 2. Elements →</button>
        </div>
      `;
      return;
    }

    if (easyStep === 2) {
      const renderElemRows = (list) => list.map(el => {
        const matches = draft.layers.filter(el.match);
        const isOn = matches.some(l => l.visible !== false);
        const isSel = matches.some(l => l.id === selectedLayerId);
        const primaryId = matches.find(l => l.visible !== false)?.id || matches[0]?.id || '';
        return `
          <div class="co-elem-row ${isOn ? 'is-on' : ''} ${isSel ? 'is-selected' : ''}">
            <input type="checkbox" data-co-elem-chk="${el.key}" ${isOn ? 'checked' : ''} aria-label="${esc(el.label)}" />
            <div class="co-elem-main" ${primaryId ? `data-co-sel="${esc(primaryId)}"` : `data-co-elem-on="${el.key}"`}>
              <strong><span data-no-i18n>${el.icon}</span> <span>${esc(el.label)}</span></strong>
              <span>${esc(el.hint)}</span>
            </div>
            ${isOn && primaryId ? `<button type="button" class="co-btn is-sm" data-co-edit-style="${esc(primaryId)}" title="Edit font & colors">🎨</button>` : ''}
          </div>
        `;
      }).join('');

      const scorebarRows = renderElemRows(EASY_ELEMENTS.filter(e => !e.section));
      const ebRows = renderElemRows(EASY_ELEMENTS.filter(e => e.section === 'eventbar'));
      const cmRows = renderElemRows(EASY_ELEMENTS.filter(e => e.section === 'commentators'));

      scrollHost.innerHTML = `
        <div class="co-mirror-card ${liveMirror ? '' : 'is-off'}">
          <div>
            <strong>🪞 Live Mirror P1 ⇄ P2</strong>
            <small>Move or resize P1 on the canvas and P2 mirrors live. Hold <b>Alt</b> to move one side only.</small>
          </div>
          <div style="display:flex;align-items:center;gap:5px;">
            <button type="button" class="co-btn is-sm ${liveMirror ? 'is-mirror-on' : ''}" data-co-act="toggle-mirror">${liveMirror ? 'ON' : 'OFF'}</button>
            <button type="button" class="co-tut-q" data-tutorial-topic="overlay-studio:os-paso2-elementos" title="Visual tutorial: Step 2 Elements & Live Mirror">?</button>
          </div>
        </div>

        <button type="button" class="co-btn is-primary" data-co-act="auto-align-art" style="width:100%;" title="Scans your uploaded PNGs and places Names, Scores, Flags & Round inside them automatically">
          ✨ Auto-Fit Texts Inside My Art
        </button>

        <p class="co-easy-intro">
          Enable only the elements your design uses, then drag &amp; resize them right on the canvas →
        </p>

        <div class="co-elem-list">${scorebarRows}</div>

        <div class="co-sec" style="margin-top:8px;border-color:rgba(250,204,21,0.32);">
          <div class="co-sec-title"><span style="color:#fde047;">🏷️ Event Bar Elements</span></div>
          <div class="co-elem-list">${ebRows}</div>
        </div>

        <div class="co-sec" style="margin-top:6px;border-color:rgba(56,189,248,0.32);">
          <div class="co-sec-title"><span style="color:#7dd3fc;">🎙️ Commentators Elements</span></div>
          <div class="co-elem-list">${cmRows}</div>
        </div>
      `;

      footerHost.innerHTML = `
        <div class="co-easy-footer-row">
          <button type="button" class="co-btn" data-co-act="mirror-all">🪞 Sync P1→P2</button>
          <button type="button" class="co-btn is-primary" data-co-goto-step="3">Next: 3. Style →</button>
        </div>
      `;
      return;
    }

    // STEP 3: CLEAN STYLE EDITOR + REACTIVE PALETTE + INTRO + PUBLISH TO OBS
    const editableLayers = draft.layers.filter(l => l.visible !== false && !l.locked && !(l.w >= 1900 && l.h >= 1060));
    const l = getSelectedLayer();
    const pair = (l && liveMirror) ? findMirrorCounterpart(l) : null;

    const chipsHtml = editableLayers.map(item => `
      <button type="button" class="co-quick-chip ${item.id === selectedLayerId ? 'is-selected' : ''}" data-co-sel="${esc(item.id)}">
        ${TYPE_ICON[item.type] || '▪'} ${esc(item.name)}
      </button>
    `).join('');

    let styleBody = '';
    if (!l) {
      styleBody = `
        <div class="co-sec" style="text-align:center;padding:16px 12px;">
          <div style="font-size:22px;margin-bottom:4px;">👆</div>
          <strong style="font-size:12.5px;color:#f8fafc;">Click any element on the canvas</strong>
          <div style="font-size:11px;color:#94a3b8;margin-top:4px;">Or choose a chip above to customize font, size, outline, and colors.</div>
        </div>
      `;
    } else if (l.type === 'text') {
      const curShadowKey = EASY_SHADOW_PRESETS.find(p => p.val === (l.shadow || ''))?.key || (l.shadow ? 'crisp' : 'none');
      const isSponsorName = l.binding === 'p1.sponsor_name' || l.binding === 'p2.sponsor_name';
      const isBold = Number(l.fontWeight || 800) >= 800;
      styleBody = `
        <div class="co-sec">
          <div class="co-sec-title">
            <span>🔤 ${esc(l.name)}</span>
            ${pair ? `<span style="font-size:9.5px;color:#c4b5fd;">🪞 Syncs Font & Size</span>` : ''}
          </div>

          <div class="co-field">
            <label>
              <span>Font Family</span>
              <button type="button" class="co-btn is-sm" style="height:20px;font-size:9.5px;padding:0 6px;" data-co-act="upload-font">+ Upload Font</button>
            </label>
            <select data-co-prop="fontFamily">${buildFontSelectHtml(l.fontFamily)}</select>
          </div>

          <div class="co-field">
            <label>
              <span>Font Size (${l.fontSize ?? 30}px)</span>
              <span class="co-autofit-pill">✓ Auto-Fit ON</span>
            </label>
            <input type="range" min="10" max="96" step="1" data-co-num="fontSize" value="${l.fontSize ?? 30}" />
          </div>

          <div class="${isSponsorName ? 'co-grid-2' : ''}">
            <div class="co-field"><label>Text Color</label><input type="color" data-co-prop="color" value="${/^#/.test(l.color || '') ? l.color : '#ffffff'}" /></div>
            ${isSponsorName ? `<div class="co-field"><label>Sponsor Color</label><input type="color" data-co-prop="sponsorColor" value="${/^#/.test(l.sponsorColor || '') ? l.sponsorColor : '#facc15'}" /></div>` : ''}
          </div>

          ${pair ? `<button type="button" class="co-btn is-sm" data-co-act="copy-pair-colors">🪞 Copy Color to ${esc(pair.group === 'p2' ? 'P2' : 'P1')}</button>` : ''}

          <div class="co-grid-2">
            <div class="co-field"><label><span>Outline</span><span>${l.strokeWidth ?? 0}px</span></label><input type="range" min="0" max="6" step="0.5" data-co-num="strokeWidth" value="${l.strokeWidth ?? 0}" /></div>
            <div class="co-field"><label>Outline Color</label><input type="color" data-co-prop="strokeColor" value="${/^#/.test(l.strokeColor || '') ? l.strokeColor : '#000000'}" /></div>
          </div>

          <div class="co-field">
            <label>Alignment</label>
            <div class="co-seg">
              <button type="button" class="${l.align === 'left' ? 'is-active' : ''}" data-co-set-prop="align" data-co-set-val="left">⬅ Left</button>
              <button type="button" class="${l.align === 'center' ? 'is-active' : ''}" data-co-set-prop="align" data-co-set-val="center">⬌ Center</button>
              <button type="button" class="${l.align === 'right' ? 'is-active' : ''}" data-co-set-prop="align" data-co-set-val="right">➡ Right</button>
            </div>
          </div>

          <div class="co-check-row">
            <label><input type="checkbox" data-co-easy-bold="1" ${isBold ? 'checked' : ''} /> Bold</label>
            <label><input type="checkbox" data-co-chk="uppercase" ${l.uppercase !== false ? 'checked' : ''} /> UPPERCASE</label>
            <label><input type="checkbox" data-co-chk="italic" ${l.italic ? 'checked' : ''} /> Italic</label>
          </div>

          <div class="co-field">
            <label>Text Shadow</label>
            <div class="co-seg">
              ${EASY_SHADOW_PRESETS.map(p => `<button type="button" class="${curShadowKey === p.key ? 'is-active' : ''}" data-co-set-prop="shadow" data-co-set-val="${esc(p.val)}">${p.label}</button>`).join('')}
            </div>
          </div>

          <div class="co-field">
            <label>
              <span>Optional Box Background</span>
              ${l.bgColor ? `<button type="button" class="co-btn is-sm" style="height:20px;font-size:9.5px;padding:0 6px;" data-co-set-prop="bgColor" data-co-set-val="">Clear</button>` : ''}
            </label>
            <input type="color" data-co-prop="bgColor" value="${/^#[0-9a-f]{6}$/i.test(l.bgColor || '') ? l.bgColor : '#111625'}" />
          </div>
        </div>
      `;
    } else if (l.type === 'flag' || l.type === 'media') {
      styleBody = buildShapeAndMaskControlsHtml(l, pair);
    } else if (l.type === 'shape') {
      styleBody = `
        <div class="co-sec">
          <div class="co-sec-title"><span>▭ ${esc(l.name)}</span></div>
          <div class="co-grid-2">
            <div class="co-field"><label>Fill Color</label><input type="color" data-co-prop="bgColor" value="${/^#[0-9a-f]{6}$/i.test(l.bgColor || '') ? l.bgColor : '#111625'}" /></div>
            <div class="co-field"><label>Border Color</label><input type="color" data-co-prop="borderColor" value="${/^#[0-9a-f]{6}$/i.test(l.borderColor || '') ? l.borderColor : '#facc15'}" /></div>
          </div>
          <div class="co-grid-2">
            <div class="co-field"><label>Border (${l.borderWidth ?? 2}px)</label><input type="range" min="0" max="10" data-co-num="borderWidth" value="${l.borderWidth ?? 2}" /></div>
            <div class="co-field"><label>Radius (${l.borderRadius ?? 6}px)</label><input type="range" min="0" max="40" data-co-num="borderRadius" value="${l.borderRadius ?? 6}" /></div>
          </div>
        </div>
        ${buildCutoutsControlsHtml(l, pair)}
      `;
    } else {
      styleBody = `
        <div class="co-sec">
          <div class="co-sec-title"><span>${TYPE_ICON[l.type] || '🖼️'} ${esc(l.name)}</span></div>
          ${l.asset ? buildLayerReactiveColorHtml(l, l.group === 'p2' ? 'p2' : l.group === 'center' ? 'center' : 'p1') : ''}
          <div class="co-field">
            <label>Fit Mode</label>
            <div class="co-seg">
              <button type="button" class="${(l.objectFit || 'contain') === 'contain' ? 'is-active' : ''}" data-co-set-prop="objectFit" data-co-set-val="contain">Contain</button>
              <button type="button" class="${l.objectFit === 'cover' ? 'is-active' : ''}" data-co-set-prop="objectFit" data-co-set-val="cover">Cover</button>
            </div>
          </div>
          <div class="co-field"><label><span>Opacity</span><span>${l.opacity ?? 100}%</span></label><input type="range" min="10" max="100" step="5" data-co-num="opacity" value="${l.opacity ?? 100}" /></div>
          <div class="co-check-row">
            <label><input type="checkbox" data-co-chk="flipX" ${l.flipX ? 'checked' : ''} /> Flip Horizontally</label>
          </div>
        </div>
        ${buildCutoutsControlsHtml(l, pair)}
      `;
    }

    const hasReactiveBound = draft.layers.some(x => x.colorBinding);

    scrollHost.innerHTML = `
      <div class="co-sec">
        <div class="co-sec-title"><span>🎯 Select Element to Style</span></div>
        <div class="co-quick-chips">${chipsHtml || '<span style="font-size:11px;color:#94a3b8;">Enable elements in Step 2 first.</span>'}</div>
      </div>

      ${styleBody}

      ${hasReactiveBound ? `
        <div class="co-sec">
          <div class="co-sec-title"><span>🎨 Reactive Accent Colors (Live)</span></div>
          <div class="co-palette-row">
            <div class="co-field"><label>P1 Color</label><input type="color" data-co-rc="p1" value="${esc(draft.reactiveColors?.p1 || '#f97316')}" /></div>
            <div class="co-field"><label>P2 Color</label><input type="color" data-co-rc="p2" value="${esc(draft.reactiveColors?.p2 || '#3b82f6')}" /></div>
            <div class="co-field"><label>Center</label><input type="color" data-co-rc="center" value="${esc(draft.reactiveColors?.center || '#facc15')}" /></div>
          </div>
          <div class="co-drop-sub">Also reacts live when Custom Colors are enabled in Scorebars Style Studio!</div>
        </div>
      ` : ''}

      <div class="co-sec">
        <div class="co-sec-title"><span>🎬 Entry Animation Preset</span></div>
        <div class="co-grid-2">
          <button type="button" class="co-btn is-sm" data-co-anim-preset="wings">⚡ Wings Slide + Drop</button>
          <button type="button" class="co-btn is-sm" data-co-anim-preset="center-wipe">↔ Center Wipe Out</button>
          <button type="button" class="co-btn is-sm" data-co-anim-preset="slide-down">⬇ Drop From Top</button>
          <button type="button" class="co-btn is-sm" data-co-anim-preset="scale-pop">💥 Scale Pop</button>
        </div>
      </div>

      <div class="co-publish-box">
        <strong style="font-size:12px;color:#dcfce7;">💾 Save &amp; Export Overlay</strong>
        <span style="font-size:11px;color:#94a3b8;line-height:1.35;">Saves your Scorebar &amp; refreshes its live preview card in Scorebars → Designs → Custom.</span>
        <button type="button" class="co-btn is-lg is-live" data-co-act="save-overlay">💾 Save Overlay</button>
        <button type="button" class="co-btn" data-co-act="export-zip">📤 Export Shareable .fgcpack.zip</button>
      </div>
    `;

    footerHost.innerHTML = `
      <div class="co-easy-footer-row">
        <button type="button" class="co-btn" data-co-goto-step="2">← Back to Elements</button>
        <button type="button" class="co-btn" data-co-mode="pro">🛠️ Advanced (Pro)</button>
      </div>
    `;
  }

  /* -------------------------------------------------------------------------
     PRO MODE RENDERERS (Full Layer Stack + Full Inspector)
     ------------------------------------------------------------------------- */
  function renderLayersList() {
    const host = rootHost?.querySelector('#co-layers-list');
    if (!host || !draft) return;
    const sorted = [...draft.layers].sort((a, b) => (b.z ?? 0) - (a.z ?? 0));
    host.innerHTML = sorted.map(l => {
      const sel = l.id === selectedLayerId ? 'is-selected' : '';
      const hid = l.visible === false ? 'is-hidden' : '';
      const grpCls = l.group === 'p1' ? 'g-p1' : l.group === 'p2' ? 'g-p2' : l.group === 'center' ? 'g-center' : l.group === 'eventbar' ? 'g-eb' : l.group === 'commentators' ? 'g-cm' : '';
      const grpTxt = l.group === 'center' ? 'CTR' : l.group === 'eventbar' ? 'EB' : l.group === 'commentators' ? 'CM' : l.group.toUpperCase();
      const condIcon = (l.condition && l.condition !== 'always') ? '<span title="Conditional visibility">⚡</span>' : '';
      return `
        <div class="co-layer-row ${sel} ${hid}" data-co-sel="${esc(l.id)}">
          <span>${TYPE_ICON[l.type] || '▪'}</span>
          <span class="co-layer-row-name" title="${esc(l.name)}">${esc(l.name)}</span>
          ${condIcon}
          <span class="co-layer-grp ${grpCls}">${esc(grpTxt)}</span>
          <button type="button" class="co-mini-ico" data-co-zup="${esc(l.id)}" title="Bring Forward">▲</button>
          <button type="button" class="co-mini-ico" data-co-zdn="${esc(l.id)}" title="Send Backward">▼</button>
          <button type="button" class="co-mini-ico" data-co-vis="${esc(l.id)}" title="Visibility">${l.visible === false ? '🚫' : '👁'}</button>
          <button type="button" class="co-mini-ico" data-co-lock="${esc(l.id)}" title="Lock">${l.locked ? '🔒' : '🔓'}</button>
          <button type="button" class="co-mini-ico" data-co-del="${esc(l.id)}" title="Delete">✕</button>
        </div>
      `;
    }).join('') || `<div style="padding:14px;text-align:center;font-size:11px;color:#94a3b8;">No layers yet. Add a layer above or drop a PNG onto the canvas.</div>`;
  }

  function renderProInspector() {
    const host = rootHost?.querySelector('#co-insp-scroll');
    if (!host || !draft) return;

    rootHost.querySelectorAll('.co-insp-tabs button[data-co-it]').forEach(b => {
      b.classList.toggle('active', b.dataset.coIt === inspTab);
    });

    if (inspTab === 'overlay') {
      const bundledFontsHtml = (draft.fonts || []).map(f =>
        `<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;padding:4px 7px;background:#090c14;border-radius:5px;"><span>🔤 ${esc(f.family)}</span><span style="color:#64748b;font-size:10px;">${esc(f.file)}</span></div>`
      ).join('') || '<div style="font-size:10.5px;color:#64748b;">No bundled fonts yet (.ttf/.otf/.woff2).</div>';

      host.innerHTML = `
        <div class="co-sec">
          <div class="co-sec-title"><span>📋 Scorebar Metadata</span></div>
          <div class="co-field"><label>Scorebar Name</label><input type="text" data-co-meta="name" value="${esc(draft.name)}" maxlength="64" /></div>
          <div class="co-grid-2">
            <div class="co-field"><label>Author</label><input type="text" data-co-meta="author" value="${esc(draft.author || '')}" placeholder="@YourTag" maxlength="48" /></div>
            <div class="co-field"><label>Target Game</label>
              <select data-co-meta="targetGame">
                ${GAME_BACKDROP_ENTRIES.map(([k, v]) => `<option value="${k}" ${draft.targetGame === k ? 'selected' : ''}>${v.label}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="co-field"><label>Description</label><textarea rows="2" data-co-meta="description" maxlength="200">${esc(draft.description || '')}</textarea></div>
        </div>

        <div class="co-sec">
          <div class="co-sec-title"><span>🎨 Default Reactive Palette</span></div>
          <div class="co-palette-row">
            <div class="co-field"><label>P1</label><input type="color" data-co-rc="p1" value="${esc(draft.reactiveColors?.p1 || '#f97316')}" /></div>
            <div class="co-field"><label>P2</label><input type="color" data-co-rc="p2" value="${esc(draft.reactiveColors?.p2 || '#3b82f6')}" /></div>
            <div class="co-field"><label>Center</label><input type="color" data-co-rc="center" value="${esc(draft.reactiveColors?.center || '#facc15')}" /></div>
          </div>
        </div>

        <div class="co-sec">
          <div class="co-sec-title"><span>🎬 Intro Choreography</span></div>
          <div class="co-grid-2">
            <div class="co-field"><label>Duration (ms)</label><input type="number" min="150" max="2500" step="20" data-co-intro="durationMs" value="${draft.intro?.durationMs ?? 480}" /></div>
            <div class="co-field"><label>Stagger (ms)</label><input type="number" min="0" max="500" step="10" data-co-intro="staggerMs" value="${draft.intro?.staggerMs ?? 65}" /></div>
          </div>
        </div>

        <div class="co-sec">
          <div class="co-sec-title"><span>🖼️ Thumbnail, Fonts &amp; Tools</span></div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="co-btn is-sm" data-co-act="upload-preview">⬆ Preview PNG</button>
            <button type="button" class="co-btn is-sm" data-co-act="upload-font">🔤 Bundle Font</button>
            <button type="button" class="co-btn is-sm" data-co-act="dl-psd-jsx">🧩 Photoshop .jsx</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;margin-top:3px;">${bundledFontsHtml}</div>
        </div>

        <div class="co-sec">
          <div class="co-sec-title"><span>⚡ Optional Custom CSS</span></div>
          <div class="co-field">
            <textarea rows="5" data-co-meta="customCss" placeholder="/* Optional scoped CSS */" style="font-family:monospace;font-size:10.5px;">${esc(draft.customCss || '')}</textarea>
          </div>
        </div>
      `;
      return;
    }

    const l = getSelectedLayer();
    if (!l) {
      host.innerHTML = `<div style="padding:20px;text-align:center;font-size:11.5px;color:#94a3b8;">Select a layer on the canvas or stack to edit its properties.</div>`;
      return;
    }

    const imgAssets = (draft.assets || []).filter(a => a.kind === 'image' || a.kind === 'video');
    let typeHtml = '';

    if (l.type === 'image' || l.type === 'video') {
      const assetOpts = `<option value="">— No file selected —</option>` + imgAssets.map(a =>
        `<option value="${esc(a.relPath)}" ${l.asset === a.relPath ? 'selected' : ''}>${esc(a.name)}</option>`
      ).join('');
      typeHtml = `
        <div class="co-sec">
          <div class="co-sec-title"><span>${l.type === 'video' ? '🎬 WebM Video Asset' : '🖼️ Graphic / PNG Asset'}</span></div>
          <div style="display:flex;gap:5px;">
            <button type="button" class="co-btn is-sm is-primary" style="flex:1;" data-co-act="upload-layer-asset">⬆ Upload ${l.type === 'video' ? 'WebM' : 'PNG / WebP / SVG'}</button>
            <button type="button" class="co-btn is-sm" data-co-act="fit-full-canvas" title="Snap to 0,0 · 1920×1080">⛶ 1080p</button>
          </div>
          <div class="co-field"><label>Uploaded File</label><select data-co-prop="asset">${assetOpts}</select></div>
          <div class="co-grid-2">
            <div class="co-field"><label>Object Fit</label>
              <select data-co-prop="objectFit">
                <option value="contain" ${l.objectFit === 'contain' ? 'selected' : ''}>Contain</option>
                <option value="cover" ${l.objectFit === 'cover' ? 'selected' : ''}>Cover</option>
                <option value="fill" ${l.objectFit === 'fill' ? 'selected' : ''}>Stretch</option>
              </select>
            </div>
            <div class="co-field"><label>Blend Mode</label>
              <select data-co-prop="blendMode">
                ${['normal', 'screen', 'multiply', 'overlay', 'lighten', 'plus-lighter'].map(b => `<option value="${b}" ${l.blendMode === b ? 'selected' : ''}>${b}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="co-check-row">
            <label><input type="checkbox" data-co-chk="flipX" ${l.flipX ? 'checked' : ''} /> Flip Horizontally (Mirror)</label>
            ${l.type === 'video' ? `<label><input type="checkbox" data-co-chk="loop" ${l.loop !== false ? 'checked' : ''} /> Loop</label>` : ''}
          </div>
          ${l.asset ? buildLayerReactiveColorHtml(l, l.group === 'p2' ? 'p2' : l.group === 'center' ? 'center' : 'p1') : ''}
          <div class="co-grid-2">
            <div class="co-field"><label>Radius</label><input type="number" min="0" max="500" data-co-num="borderRadius" value="${l.borderRadius || 0}" /></div>
            <div class="co-field"><label>Clip Shape</label>
              <select data-co-prop="clipPath">
                ${CLIP_PRESETS.map(([v, t]) => `<option value="${esc(v)}" ${(l.clipPath || '') === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
        ${buildCutoutsControlsHtml(l, liveMirror ? findMirrorCounterpart(l) : null)}
      `;
    } else if (l.type === 'shape') {
      typeHtml = `
        <div class="co-sec">
          <div class="co-sec-title"><span>▭ Shape Surface &amp; Geometry</span></div>
          <div class="co-field"><label>Scorebars Color Link</label>
            <select data-co-prop="colorBinding">
              <option value="" ${!l.colorBinding ? 'selected' : ''}>Auto (Follows Style Studio)</option>
              <option value="bg" ${l.colorBinding === 'bg' ? 'selected' : ''}>🔗 Plate Surface / Fondo</option>
              <option value="p1" ${l.colorBinding === 'p1' ? 'selected' : ''}>🔗 P1 Primary</option>
              <option value="p1_2" ${l.colorBinding === 'p1_2' ? 'selected' : ''}>🔗 P1 Secondary / Shadow</option>
              <option value="p2" ${l.colorBinding === 'p2' ? 'selected' : ''}>🔗 P2 Primary</option>
              <option value="p2_2" ${l.colorBinding === 'p2_2' ? 'selected' : ''}>🔗 P2 Secondary / Shadow</option>
              <option value="center" ${l.colorBinding === 'center' ? 'selected' : ''}>🔗 Center / FT</option>
              <option value="custom" ${l.colorBinding === 'custom' ? 'selected' : ''}>🎛 Own Color in Scorebars</option>
              <option value="lock" ${l.colorBinding === 'lock' ? 'selected' : ''}>🔒 Keep Original Art (Never Tint)</option>
            </select>
          </div>
          <div class="co-field"><label>Background (Color or Gradient)</label><input type="text" data-co-prop="bgColor" value="${esc(l.bgColor || '')}" /></div>
          <div class="co-grid-3">
            <div class="co-field"><label>Fill</label><input type="color" data-co-color-link="bgColor" value="${/^#[0-9a-f]{6}$/i.test(l.bgColor || '') ? l.bgColor : '#111625'}" /></div>
            <div class="co-field"><label>Border</label><input type="color" data-co-prop="borderColor" value="${/^#[0-9a-f]{6}$/i.test(l.borderColor || '') ? l.borderColor : '#facc15'}" /></div>
            <div class="co-field"><label>Width</label><input type="number" min="0" max="24" data-co-num="borderWidth" value="${l.borderWidth ?? 2}" /></div>
          </div>
          <div class="co-grid-2">
            <div class="co-field"><label>Radius</label><input type="number" min="0" max="500" data-co-num="borderRadius" value="${l.borderRadius ?? 6}" /></div>
            <div class="co-field"><label>Glass Blur</label><input type="number" min="0" max="40" data-co-num="backdropBlur" value="${l.backdropBlur ?? 0}" /></div>
          </div>
          <div class="co-field"><label>Clip Path</label>
            <select data-co-prop="clipPath">${CLIP_PRESETS.map(([v, t]) => `<option value="${esc(v)}" ${(l.clipPath || '') === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
          </div>
        </div>
        ${buildCutoutsControlsHtml(l, liveMirror ? findMirrorCounterpart(l) : null)}
      `;
    } else if (l.type === 'text') {
      const bindHtml = TEXT_BINDINGS.map(grp =>
        `<optgroup label="${esc(grp.group)}">${grp.items.map(([v, lbl]) => `<option value="${esc(v)}" ${l.binding === v ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}</optgroup>`
      ).join('');
      typeHtml = `
        <div class="co-sec">
          <div class="co-sec-title"><span>🔤 Live Data &amp; Typography</span></div>
          <div class="co-field"><label>Dynamic Data Binding</label><select data-co-prop="binding">${bindHtml}</select></div>
          ${l.binding === 'static'
            ? `<div class="co-field"><label>Static Label Text</label><input type="text" data-co-prop="staticText" value="${esc(l.staticText || '')}" maxlength="120" /></div>`
            : `<div class="co-grid-2">
                 <div class="co-field"><label>Prefix</label><input type="text" data-co-prop="prefix" value="${esc(l.prefix || '')}" placeholder="e.g. #" /></div>
                 <div class="co-field"><label>Suffix</label><input type="text" data-co-prop="suffix" value="${esc(l.suffix || '')}" /></div>
               </div>`
          }
          <div class="co-field"><label>Font Family</label><select data-co-prop="fontFamily">${buildFontSelectHtml(l.fontFamily)}</select></div>
          <div class="co-grid-3">
            <div class="co-field"><label>Size</label><input type="number" min="8" max="180" data-co-num="fontSize" value="${l.fontSize ?? 30}" /></div>
            <div class="co-field"><label>Min Fit</label><input type="number" min="8" max="120" data-co-num="minFontSize" value="${l.minFontSize ?? 13}" /></div>
            <div class="co-field"><label>Weight</label>
              <select data-co-num="fontWeight">${[400, 600, 700, 800, 900].map(w => `<option value="${w}" ${Number(l.fontWeight) === w ? 'selected' : ''}>${w}</option>`).join('')}</select>
            </div>
          </div>
          <div class="co-check-row">
            <label><input type="checkbox" data-co-chk="autoFit" ${l.autoFit !== false ? 'checked' : ''} /> Auto-Fit</label>
            <label><input type="checkbox" data-co-chk="uppercase" ${l.uppercase !== false ? 'checked' : ''} /> UPPER</label>
            <label><input type="checkbox" data-co-chk="italic" ${l.italic ? 'checked' : ''} /> Italic</label>
          </div>
          <div class="co-grid-3">
            <div class="co-field"><label>Align</label>
              <select data-co-prop="align">
                <option value="left" ${l.align === 'left' ? 'selected' : ''}>Left</option>
                <option value="center" ${l.align === 'center' ? 'selected' : ''}>Center</option>
                <option value="right" ${l.align === 'right' ? 'selected' : ''}>Right</option>
              </select>
            </div>
            <div class="co-field"><label>Color</label><input type="color" data-co-prop="color" value="${/^#/.test(l.color || '') ? l.color : '#ffffff'}" /></div>
            <div class="co-field"><label>Sponsor</label><input type="color" data-co-prop="sponsorColor" value="${/^#/.test(l.sponsorColor || '') ? l.sponsorColor : '#facc15'}" /></div>
          </div>
          <div class="co-grid-3">
            <div class="co-field"><label>Spacing</label><input type="number" min="-4" max="30" step="0.5" data-co-num="letterSpacing" value="${l.letterSpacing ?? 1}" /></div>
            <div class="co-field"><label>Stroke</label><input type="number" min="0" max="10" step="0.5" data-co-num="strokeWidth" value="${l.strokeWidth ?? 0}" /></div>
            <div class="co-field"><label>Stroke Col</label><input type="color" data-co-prop="strokeColor" value="${/^#/.test(l.strokeColor || '') ? l.strokeColor : '#000000'}" /></div>
          </div>
          <div class="co-field"><label>Optional Pill BG</label><input type="text" data-co-prop="bgColor" value="${esc(l.bgColor || '')}" placeholder="Empty = transparent" /></div>
          <div class="co-grid-3">
            <div class="co-field"><label>Pad X</label><input type="number" min="0" max="60" data-co-num="padX" value="${l.padX ?? 6}" /></div>
            <div class="co-field"><label>Radius</label><input type="number" min="0" max="60" data-co-num="borderRadius" value="${l.borderRadius ?? 0}" /></div>
            <div class="co-field"><label>Border</label><input type="number" min="0" max="10" data-co-num="borderWidth" value="${l.borderWidth ?? 0}" /></div>
          </div>
        </div>
      `;
    } else if (l.type === 'flag') {
      typeHtml = `
        <div class="co-sec">
          <div class="co-sec-title"><span>🏳️ Dynamic Flag Binding</span></div>
          <div class="co-field"><label>Flag Binding</label>
            <select data-co-prop="binding">${FLAG_BINDINGS.map(([v, lbl]) => `<option value="${v}" ${l.binding === v ? 'selected' : ''}>${lbl}</option>`).join('')}</select>
          </div>
        </div>
        ${buildShapeAndMaskControlsHtml(l, liveMirror ? findMirrorCounterpart(l) : null)}
      `;
    } else if (l.type === 'media') {
      typeHtml = `
        <div class="co-sec">
          <div class="co-sec-title"><span>🎨 Dynamic Character / Avatar / Logo</span></div>
          <div class="co-field"><label>Media Binding</label>
            <select data-co-prop="binding">${MEDIA_BINDINGS.map(([v, lbl]) => `<option value="${v}" ${l.binding === v ? 'selected' : ''}>${lbl}</option>`).join('')}</select>
          </div>
        </div>
        ${buildShapeAndMaskControlsHtml(l, liveMirror ? findMirrorCounterpart(l) : null)}
      `;
    }

    host.innerHTML = `
      <div class="co-sec">
        <div class="co-sec-title"><span>📐 Identity &amp; Transform</span></div>
        <div class="co-grid-2">
          <div class="co-field"><label>Layer Name</label><input type="text" data-co-prop="name" value="${esc(l.name)}" maxlength="60" /></div>
          <div class="co-field"><label>Group</label>
            <select data-co-prop="group">
              <option value="p1" ${l.group === 'p1' ? 'selected' : ''}>P1 (Left)</option>
              <option value="p2" ${l.group === 'p2' ? 'selected' : ''}>P2 (Right)</option>
              <option value="center" ${l.group === 'center' ? 'selected' : ''}>Center</option>
              <option value="eventbar" ${l.group === 'eventbar' ? 'selected' : ''}>🏷️ Event Bar</option>
              <option value="commentators" ${l.group === 'commentators' ? 'selected' : ''}>🎙️ Commentators</option>
              <option value="global" ${l.group === 'global' ? 'selected' : ''}>Global</option>
            </select>
          </div>
        </div>
        <div class="co-grid-4">
          <div class="co-field"><label>X</label><input type="number" data-co-num="x" value="${l.x}" /></div>
          <div class="co-field"><label>Y</label><input type="number" data-co-num="y" value="${l.y}" /></div>
          <div class="co-field"><label>W</label><input type="number" min="8" data-co-num="w" value="${l.w}" /></div>
          <div class="co-field"><label>H</label><input type="number" min="8" data-co-num="h" value="${l.h}" /></div>
        </div>
        <div class="co-grid-4">
          <div class="co-field"><label>Z</label><input type="number" min="0" max="999" data-co-num="z" value="${l.z ?? 10}" /></div>
          <div class="co-field"><label>Skew°</label><input type="number" min="-45" max="45" data-co-num="skewX" value="${l.skewX ?? 0}" /></div>
          <div class="co-field"><label>Rot°</label><input type="number" min="-180" max="180" data-co-num="rotate" value="${l.rotate ?? 0}" /></div>
          <div class="co-field"><label>Op%</label><input type="number" min="0" max="100" data-co-num="opacity" value="${l.opacity ?? 100}" /></div>
        </div>
        <div style="display:flex;gap:4px;flex-wrap:wrap;">
          <button type="button" class="co-btn is-sm" data-co-act="center-x">↔ Center X</button>
          <button type="button" class="co-btn is-sm" data-co-act="mirror-one">🪞 Mirror</button>
          <button type="button" class="co-btn is-sm" data-co-act="clone-layer">⧉ Clone</button>
        </div>
      </div>

      ${typeHtml}

      <div class="co-sec">
        <div class="co-sec-title"><span>⚡ Conditions &amp; Animations</span></div>
        <div class="co-field"><label>Visibility Rule</label>
          <select data-co-prop="condition">${CONDITIONS.map(([v, lbl]) => `<option value="${v}" ${(l.condition || 'always') === v ? 'selected' : ''}>${lbl}</option>`).join('')}</select>
        </div>
        <div class="co-grid-2">
          <div class="co-field"><label>OBS Intro Anim</label>
            <select data-co-prop="animIn">${ANIM_PRESETS.map(([v, lbl]) => `<option value="${v}" ${(l.animIn || 'none') === v ? 'selected' : ''}>${lbl}</option>`).join('')}</select>
          </div>
          <div class="co-field"><label>Delay (ms)</label><input type="number" min="0" max="2000" step="20" data-co-num="animDelay" value="${l.animDelay ?? 0}" /></div>
        </div>
        <div class="co-field"><label>On Score +1 Anim</label>
          <select data-co-prop="scoreAnim">
            <option value="none" ${(l.scoreAnim || 'none') === 'none' ? 'selected' : ''}>None</option>
            <option value="pop" ${l.scoreAnim === 'pop' ? 'selected' : ''}>Scale Pop</option>
            <option value="flash" ${l.scoreAnim === 'flash' ? 'selected' : ''}>Brightness Flash</option>
            <option value="shake" ${l.scoreAnim === 'shake' ? 'selected' : ''}>Impact Shake</option>
            <option value="glow" ${l.scoreAnim === 'glow' ? 'selected' : ''}>Gold Glow Pulse</option>
          </select>
        </div>
      </div>
    `;
  }

  /* -------------------------------------------------------------------------
     Shared 1920x1080 Canvas Column HTML Builder
     ------------------------------------------------------------------------- */
  function buildCanvasStageHtml() {
    const bgObj = BACKDROP_MAP[bgKey] || BACKDROP_MAP.tekken8;
    const guides = HUD_GUIDES[bgKey] || [];
    const bgStyle = bgObj.img
      ? `background-image:url('${bgObj.img}');`
      : (bgObj.solidBg ? `background-color:${bgObj.solidBg};` : '');
    return `
      <div class="co-center-col">
        <div class="co-stage-bar">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span style="color:#94a3b8;font-weight:700;">Backdrop:</span>
            <select id="co-bg-select" style="background:#111625;color:#fff;border:1px solid rgba(148,163,184,0.3);border-radius:6px;padding:3px 7px;font-size:11.5px;">
              <optgroup label="Games (1080p)">
                ${GAME_BACKDROP_ENTRIES.map(([k, v]) => `<option value="${k}" ${bgKey === k ? 'selected' : ''}>${v.label}</option>`).join('')}
              </optgroup>
              <optgroup label="Contrast &amp; Utility">
                ${UTILITY_BACKDROP_ENTRIES.map(([k, v]) => `<option value="${k}" ${bgKey === k ? 'selected' : ''}>${v.label}</option>`).join('')}
              </optgroup>
            </select>
            <button type="button" class="co-tut-q" data-tutorial-topic="overlay-studio:os-lienzo-pruebas" title="Visual tutorial: Contrast Backdrops, Guides & Tests">?</button>
            <button type="button" class="co-btn is-sm ${hudCrop ? 'is-active' : ''}" data-co-act="toggle-hud-crop" title="Zoom into the top Scorebar strip">🔍 Top HUD Crop</button>
            <button type="button" class="co-btn is-sm ${guidesVisible ? 'is-active' : ''}" data-co-act="toggle-guides" title="Show game healthbar & timer safe-zone guides">📐 HUD Guides</button>
            <button type="button" class="co-btn is-sm ${liveMirror ? 'is-mirror-on' : ''}" data-co-act="toggle-mirror" title="Mirror P1 ⇄ P2 live (hold Alt to move solo)">🪞 Mirror ${liveMirror ? 'ON' : 'OFF'}</button>
            <button type="button" class="co-btn is-sm ${snapEnabled ? 'is-active' : ''}" data-co-act="toggle-snap" title="Magnetic snapping">🧲 Snap</button>
            <button type="button" class="co-btn is-sm ${testLongName ? 'is-active' : ''}" data-co-act="toggle-longname" title="Test long player name Auto-Fit">🧪 Long Name</button>
            <button type="button" class="co-btn is-sm" data-co-act="test-score-fx" title="Preview +1 Score animation">⚡ +1 FX</button>
          </div>
          <span id="co-live-coords" style="font-family:monospace;font-size:11px;color:#7dd3fc;">1920×1080</span>
        </div>

        <div class="co-canvas-outer ${hudCrop ? 'is-hud-crop' : ''}" id="co-canvas-outer">
          <div class="co-canvas-scaler" id="co-canvas-scaler">
            <div class="co-bg-ref" style="${bgStyle}"></div>
            <div class="co-stage-root co-editor-mode" id="co-stage-mount"></div>
            <div class="co-safe-guides" style="display:${guidesVisible ? 'block' : 'none'};opacity:0.78;">
              ${guides.map(g => `<div class="co-safe-guide-box" style="left:${g.l}px;top:${g.t}px;width:${g.w}px;height:${g.h}px;">${g.txt}</div>`).join('')}
              ${(HUD_ORB_GUIDES[bgKey] || []).map(o => `<div class="co-orb-guide-circle" style="left:${o.cx - o.r}px;top:${o.cy - o.r}px;width:${o.r * 2}px;height:${o.r * 2}px;" title="Round Orb (${o.cx}, ${o.cy})"></div>`).join('')}
              <div class="co-safe-guide-box" style="left:580px;top:870px;width:760px;height:82px;border-color:rgba(56,189,248,0.55);color:#7dd3fc;">🎙️ COMMENTATORS ZONE (AUTO-STACK)</div>
              <div class="co-safe-guide-box" style="left:660px;top:970px;width:600px;height:86px;border-color:rgba(250,204,21,0.55);color:#fde047;">🏷️ EVENT BAR SAFE ZONE</div>
            </div>
            <div class="co-snap-line v" id="co-snap-v"></div>
            <div class="co-snap-line h" id="co-snap-h"></div>
            <div class="co-gizmo-mirror" id="co-gizmo-mirror">
              <div class="co-gizmo-mirror-lbl" id="co-gizmo-mirror-lbl">🪞 Mirrored</div>
            </div>
            <div class="co-gizmo" id="co-gizmo">
              <div class="co-gizmo-label" id="co-gizmo-label"></div>
              <div class="co-handle" data-h="nw"></div>
              <div class="co-handle" data-h="n"></div>
              <div class="co-handle" data-h="ne"></div>
              <div class="co-handle" data-h="e"></div>
              <div class="co-handle" data-h="se"></div>
              <div class="co-handle" data-h="s"></div>
              <div class="co-handle" data-h="sw"></div>
              <div class="co-handle" data-h="w"></div>
            </div>
            <div class="co-poly-editor" id="co-poly-editor">
              <svg class="co-poly-svg" id="co-poly-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                <polygon id="co-poly-shape" points="0,0 100,0 100,100 0,100"></polygon>
              </svg>
              <div class="co-poly-pt" data-poly-pt="0" title="Top-Left Corner"></div>
              <div class="co-poly-pt" data-poly-pt="1" title="Top-Right Corner"></div>
              <div class="co-poly-pt" data-poly-pt="2" title="Bottom-Right Corner"></div>
              <div class="co-poly-pt" data-poly-pt="3" title="Bottom-Left Corner"></div>
              <div class="co-poly-bar" id="co-poly-bar">
                <span>✂️ Drag 4 corners to cut</span>
                <button type="button" data-co-act="poly-reset" title="Reset to rectangle">↺ Reset</button>
                <button type="button" data-co-act="poly-done">✓ Done</button>
              </div>
            </div>
          </div>
        </div>

        <div class="co-stage-hint">
          <span>💡 Drag &amp; resize any element · Hold <b>Alt</b> to move without mirror · Arrow keys = 1px (Shift = 10px) · Ctrl+Z Undo</span>
          <span>OBS Source URL: <code>http://localhost:8787/</code></span>
        </div>
      </div>
    `;
  }

  /* -------------------------------------------------------------------------
     STUDIO HUB LIVE PROJECT THUMBNAILS
     ------------------------------------------------------------------------- */
  function destroyHubProjectThumbs() {
    for (const r of hubThumbRenderers) { try { r.renderer.destroy(); } catch {} }
    hubThumbRenderers = [];
    if (hubGridResizeObs) {
      try { hubGridResizeObs.disconnect(); } catch {}
      hubGridResizeObs = null;
    }
  }

  function syncHubThumbScales(gridEl) {
    if (!gridEl) return;
    gridEl.querySelectorAll('.co-hub-thumb').forEach(thumb => {
      const w = thumb.clientWidth;
      if (w > 40) thumb.style.setProperty('--co-thumb-scale', (w / 1920).toFixed(5));
    });
  }

  function mountHubProjectThumbs() {
    destroyHubProjectThumbs();
    const gridEl = rootHost?.querySelector('#co-hub-projects-grid');
    if (!gridEl) return;
    if (window.FGC_CUSTOM_OVERLAY?.CustomOverlayRenderer) {
      const pState = { ...getStudioPreviewState(), showBottomBar: false, showCommentators: false, style: {}, tweaks: {} };
      gridEl.querySelectorAll('.co-hub-thumb-scaler[data-co-hub-thumb]').forEach(scaler => {
        const ovId = scaler.dataset.coHubThumb;
        const ov = overlays.find(o => o.id === ovId);
        if (!ov) return;
        const mount = document.createElement('div');
        scaler.appendChild(mount);
        const r = new window.FGC_CUSTOM_OVERLAY.CustomOverlayRenderer(mount, { editorMode: false });
        r.render(ov, pState, { editorMode: false });
        hubThumbRenderers.push({ ovId, renderer: r });
      });
    }
    syncHubThumbScales(gridEl);
    requestAnimationFrame(() => syncHubThumbScales(gridEl));
    if (typeof ResizeObserver !== 'undefined') {
      hubGridResizeObs = new ResizeObserver(() => syncHubThumbScales(gridEl));
      hubGridResizeObs.observe(gridEl);
    }
  }

  /* -------------------------------------------------------------------------
     MAIN STUDIO RENDERER
     ------------------------------------------------------------------------- */
  function renderStudio() {
    if (!rootHost) return;
    destroyHubProjectThumbs();
    const activeTheme = getState().theme || '';
    const showWelcome = createPromptOpen || !draft;
    const defaultGameKey = (BACKDROP_MAP[bgKey] && !BACKDROP_MAP[bgKey].utility) ? bgKey : 'tekken8';

    const ovOpts = overlays.length
      ? overlays.map(o => `<option value="${esc(o.id)}" ${o.id === activeId ? 'selected' : ''}>🎛 ${esc(o.name)}</option>`).join('')
      : `<option value="">— No Custom Scorebars yet —</option>`;

    let mainBodyHtml = '';
    if (showWelcome) {
      const hubProjectsHtml = overlays.length ? `
        <section class="co-hub-section">
          <div class="co-hub-sec-head">
            <div class="co-hub-sec-title">
              <h3>📂 My Custom Scorebars</h3>
              <span class="co-hub-sec-sub">${overlays.length} saved · Click any card to edit</span>
            </div>
          </div>
          <div class="co-hub-projects-grid" id="co-hub-projects-grid">
            ${overlays.map(ov => {
              const isAct = activeTheme === ov.id;
              const bgInfo = BACKDROP_MAP[ov.targetGame || 'tekken8'] || BACKDROP_MAP.tekken8;
              const bgStyle = bgInfo.img
                ? `background-image:url('${esc(bgInfo.img)}');`
                : (bgInfo.solidBg ? `background-color:${bgInfo.solidBg};` : '');
              const hasEb = Boolean(window.FGC_CUSTOM_OVERLAY?.hasCustomGroup?.(ov, 'eventbar'));
              const hasCm = Boolean(window.FGC_CUSTOM_OVERLAY?.hasCustomGroup?.(ov, 'commentators'));
              const extrasBadge = (hasEb || hasCm)
                ? `<span class="co-hub-pill is-extras" title="Includes custom lower-thirds">${hasEb ? '🏷️' : ''}${hasCm ? '🎙️' : ''}</span>`
                : '';
              return `
                <article class="co-hub-card ${isAct ? 'is-live-card' : ''}">
                  <div class="co-hub-thumb" role="button" tabindex="0" data-co-hub-edit="${esc(ov.id)}" title="Open in Editor">
                    ${bgStyle ? `<div class="co-hub-thumb-bg" style="${bgStyle}"></div>` : ''}
                    <div class="co-hub-thumb-scaler" data-co-hub-thumb="${esc(ov.id)}"></div>
                    <div class="co-hub-thumb-badges">
                      ${isAct ? `<span class="co-hub-pill is-live">● LIVE</span>` : ''}
                      <span class="co-hub-pill">${esc(bgInfo.label || 'Custom')}</span>
                      ${extrasBadge}
                    </div>
                  </div>
                  <div class="co-hub-card-foot">
                    <div class="co-hub-card-name" title="${esc(ov.name)}">${esc(ov.name)}</div>
                    <div class="co-hub-card-actions">
                      <button type="button" class="co-btn is-sm is-primary" data-co-hub-edit="${esc(ov.id)}">✏️ Edit</button>
                      <button type="button" class="co-btn is-sm ${isAct ? 'is-live' : ''}" data-co-hub-activate="${esc(ov.id)}">${isAct ? '● Live' : '▶ Use'}</button>
                      <button type="button" class="co-btn is-sm" data-co-hub-exp="${esc(ov.id)}" title="Export .fgcpack.zip">📤</button>
                      <button type="button" class="co-btn is-sm" data-co-hub-dup="${esc(ov.id)}" title="Duplicate scorebar">⧉</button>
                      <button type="button" class="co-btn is-sm is-danger" data-co-hub-del="${esc(ov.id)}" title="Delete scorebar">🗑</button>
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </section>
      ` : '';

      const hubBodyByScope = hubScope === 'results' ? `
        <section class="co-hub-results-card">
          <span class="co-scope-badge">🚀 Roadmap · Coming Soon</span>
          <h3>🏆 Custom Results &amp; Top 8 Graphics Studio</h3>
          <p>Soon you will be able to upload your own Top 8 graphic frames, map live 1st–8th placements, character renders, sponsors &amp; Start.gg auto-sync — right inside Overlay Studio.</p>
          <div class="co-hub-results-pills">
            <span>🖼️ Custom Top 8 Frame PNG</span>
            <span>🏅 Auto 1st–8th Placement Slots</span>
            <span>⚡ Live Start.gg Sync</span>
            <span>📦 Portable .fgcpack.zip</span>
          </div>
          <button type="button" class="co-btn is-primary" data-co-hub-scope="scorebar">← Back to Scorebars Studio</button>
        </section>
      ` : `
        <section class="co-hub-section co-hub-create-panel">
          <div class="co-hub-sec-head">
            <div class="co-hub-sec-title">
              <h3>✨ Create New Scorebar</h3>
              <span class="co-hub-sec-sub">1920×1080 · Live OBS Ready</span>
            </div>
            <div class="co-hub-sec-actions">
              <button type="button" class="co-btn is-sm co-tut-pill" data-tutorial-topic="overlay-studio:os-concepto-alas" title="Learn what Wings, Center Plate & multi-part layers mean">❓ What are Wings?</button>
              ${buildReferencesDropdownHtml('hub-refs', 'down', false)}
            </div>
          </div>

          <div class="co-welcome-meta">
            <div class="co-field">
              <label>Scorebar Name</label>
              <input type="text" id="co-new-name" placeholder="e.g. Local Weekly Scorebar..." maxlength="64" />
            </div>
            <div class="co-field">
              <label>Target Game (for HUD Preview)</label>
              <select id="co-new-game">
                ${GAME_BACKDROP_ENTRIES.map(([k, v]) => `<option value="${k}" ${defaultGameKey === k ? 'selected' : ''}>${v.label}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="co-welcome-cards">
            <div class="co-start-card is-featured" role="button" tabindex="0" data-co-create="pieces" data-co-welcome-drop="pieces">
              <span class="co-start-badge">Recommended</span>
              <div class="co-start-ico">🧩</div>
              <h3>Modular Pieces (Wings + Center)</h3>
              <p>Upload your Left Wing PNG (automatically flips &amp; mirrors to P2 with live color shift — or upload a separate P2 Wing!) plus optional Center Plate, Event Bar &amp; Commentators.</p>
              <span class="co-start-cta">Create Modular Scorebar →</span>
            </div>

            <div class="co-start-card" role="button" tabindex="0" data-co-create="one-png" data-co-welcome-drop="one-png">
              <div class="co-start-ico">🖼️</div>
              <h3>1 Full Image (1920×1080)</h3>
              <p>Already designed P1 + Center + P2 together in a single transparent 1920×1080 PNG? Drop it here and place live names, scores &amp; flags on top. <span style="color:#fcd34d;display:block;margin-top:4px;font-size:11px;">⚠️ Note: Animates as 1 single block (use Modular Pieces for independent left/right wing intros).</span></p>
              <span class="co-start-cta">Create &amp; Upload 1080p PNG →</span>
            </div>

            <div class="co-start-card" role="button" tabindex="0" data-co-act="import-zip">
              <div class="co-start-ico">📥</div>
              <h3>Import .fgcpack.zip</h3>
              <p>Install a complete portable Scorebar pack shared by a designer or friend in 1 click (includes artwork, layout &amp; fonts).</p>
              <span class="co-start-cta">Choose .fgcpack.zip File →</span>
            </div>
          </div>

          <div class="co-hub-create-foot">
            <span class="co-hub-foot-lbl">Pro &amp; Designer Starters:</span>
            <div class="co-hub-foot-btns">
              <button type="button" class="co-btn is-sm" data-co-create="pro-split">⚡ Editable Starter Template</button>
              <button type="button" class="co-btn is-sm" data-co-create="blank">⬜ Blank Canvas (Pro)</button>
              <button type="button" class="co-btn is-sm" data-co-act="dl-psd-jsx">🧩 Photoshop Script (.jsx)</button>
            </div>
          </div>
        </section>

        ${hubProjectsHtml}
      `;

      mainBodyHtml = `
        <div class="co-hub-wrap">
          <div class="co-hub-header">
            <div class="co-hub-brand">
              <h2>Custom Broadcast Studio</h2>
              <p>Build reactive OBS overlays with your own PNGs, lower-thirds &amp; live colors, or import community <code>.fgcpack.zip</code> packs.</p>
            </div>
            <div class="co-hub-scope-bar" role="tablist" aria-label="Overlay Studio Type">
              <button type="button" class="co-hub-scope-tab ${hubScope === 'scorebar' ? 'is-active' : ''}" data-co-hub-scope="scorebar">
                <span>🎛️ Scorebars</span>
                <span class="co-hub-count">${overlays.length}</span>
              </button>
              <button type="button" class="co-hub-scope-tab ${hubScope === 'results' ? 'is-active' : ''}" data-co-hub-scope="results">
                <span>🏆 Results / Top 8</span>
                <span class="co-hub-soon-tag">SOON</span>
              </button>
            </div>
          </div>

          ${hubBodyByScope}
        </div>
      `;
    } else if (studioMode === 'easy') {
      mainBodyHtml = `
        <div class="co-easy-body">
          <div class="co-easy-sidebar">
            <div class="co-step-tabs" role="tablist">
              <button type="button" class="co-step-tab ${easyStep === 1 ? 'is-active' : ''}" data-co-step="1">
                <span class="co-step-num">Step 1</span>
                <span>🖼️ Artwork</span>
              </button>
              <button type="button" class="co-step-tab ${easyStep === 2 ? 'is-active' : ''}" data-co-step="2">
                <span class="co-step-num">Step 2</span>
                <span>🧩 Elements</span>
              </button>
              <button type="button" class="co-step-tab ${easyStep === 3 ? 'is-active' : ''}" data-co-step="3">
                <span class="co-step-num">Step 3</span>
                <span>🎨 Style</span>
              </button>
            </div>
            <div class="co-easy-scroll" id="co-easy-scroll"></div>
            <div class="co-easy-footer" id="co-easy-footer"></div>
          </div>

          ${buildCanvasStageHtml()}
        </div>
      `;
    } else {
      mainBodyHtml = `
        <div class="co-studio-body">
          <div class="co-panel">
            <div class="co-panel-head">
              <span>🗂 Layers (${draft.layers.length})</span>
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="font-size:9.5px;color:#64748b;">Front → Back</span>
                <button type="button" class="co-tut-q" data-tutorial-topic="overlay-studio:os-modo-pro" title="Visual tutorial: Pro Mode, WebM & Photoshop .jsx">?</button>
              </div>
            </div>
            <div class="co-add-grid">
              <button type="button" class="co-add-btn" data-co-add="image">+ 🖼️ Image/PNG</button>
              <button type="button" class="co-add-btn" data-co-add="video">+ 🎬 WebM Video</button>
              <button type="button" class="co-add-btn" data-co-add="shape">+ ▭ Shape Plate</button>
              <button type="button" class="co-add-btn" data-co-add="text">+ 🔤 Live Text</button>
              <button type="button" class="co-add-btn" data-co-add="flag">+ 🏳️ Live Flag</button>
              <button type="button" class="co-add-btn" data-co-add="media">+ 🎨 Char/Avatar</button>
            </div>
            <div class="co-layers-list" id="co-layers-list"></div>
          </div>

          ${buildCanvasStageHtml()}

          <div class="co-panel">
            <div class="co-insp-tabs">
              <button type="button" data-co-it="layer" class="${inspTab === 'layer' ? 'active' : ''}">⚙️ Layer</button>
              <button type="button" data-co-it="overlay" class="${inspTab === 'overlay' ? 'active' : ''}">🎨 Overlay &amp; CSS</button>
            </div>
            <div class="co-insp-scroll" id="co-insp-scroll"></div>
          </div>
        </div>
      `;
    }

    rootHost.innerHTML = `
      <div class="co-studio-shell ${isExpanded ? 'is-expanded' : ''}">
        <div class="co-studio-topbar">
          ${showWelcome ? `
            <div class="co-tb-group">
              <span class="co-scope-badge">🎨 Overlay Studio</span>
              <button type="button" class="co-btn" data-co-act="import-zip" title="Import .fgcpack.zip">📥 Import .zip</button>
            </div>
            <div class="co-tb-group">
              <button type="button" class="co-btn co-tut-btn" data-tutorial-topic="overlay-studio:os-concepto-alas" title="Open visual Overlay Studio Tutorial (Wings, Uploads, Recolor & GIFs)">📘 TUTORIAL</button>
              ${draft ? `<button type="button" class="co-btn is-primary" data-co-act="resume-draft">✏️ Resume "${esc(draft.name)}" →</button>` : ''}
              <button type="button" class="co-btn" data-co-act="toggle-expand" title="Fullscreen Studio">${isExpanded ? '✕' : '⛶'}</button>
            </div>
          ` : `
            <div class="co-tb-group">
              <button type="button" class="co-btn co-hub-back-btn" data-co-act="open-hub" title="Back to Overlay Studio Hub">🏠 Studio Hub</button>
              ${overlays.length ? `<select class="co-tb-select" id="co-ov-select">${ovOpts}</select>` : ''}
              <button type="button" class="co-btn is-primary" data-co-act="open-hub">➕ New Scorebar</button>
              <button type="button" class="co-btn" data-co-act="import-zip" title="Import .fgcpack.zip">📥 Import</button>
              <button type="button" class="co-btn" data-co-act="export-zip" title="Export portable .fgcpack.zip">📤 Export .zip</button>
              <button type="button" class="co-btn" data-co-act="duplicate" title="Duplicate scorebar">⧉</button>
              <button type="button" class="co-btn is-danger" data-co-act="delete-ov" title="Delete scorebar">🗑</button>
            </div>

            <div class="co-mode-switch" role="group" aria-label="Studio Mode">
              <button type="button" class="${studioMode === 'easy' ? 'is-active' : ''}" data-co-mode="easy">✨ Easy Mode</button>
              <button type="button" class="${studioMode === 'pro' ? 'is-active' : ''}" data-co-mode="pro">🛠️ Pro Mode (Layers)</button>
            </div>

            <div class="co-tb-group">
              <button type="button" class="co-btn" data-co-act="undo" ${!undoStack.length ? 'disabled' : ''} title="Undo (Ctrl+Z)">↩</button>
              <button type="button" class="co-btn" data-co-act="redo" ${!redoStack.length ? 'disabled' : ''} title="Redo (Ctrl+Y)">↪</button>
              ${studioMode === 'pro' ? `<button type="button" class="co-btn" data-co-act="dl-psd-jsx" title="Download Photoshop 1-Click Script (.jsx)">🧩 .jsx</button>` : ''}
              <button type="button" class="co-btn ${testMatchPoint ? 'is-active' : ''}" data-co-act="toggle-mp" title="Preview Match Point state">🔥 Test MP</button>
              <button type="button" class="co-btn ${previewEventBar ? 'is-active' : ''}" data-co-act="toggle-eb-preview" title="Preview Event Bar plate at bottom">🏷️ Test Event</button>
              <button type="button" class="co-btn ${previewCommentators ? 'is-active' : ''}" data-co-act="toggle-cm-preview" title="Preview Commentators plate at bottom">🎙️ Test Casters</button>
              <button type="button" class="co-btn" data-co-act="play-intro" title="Play OBS Entry Animation">▶ Intro</button>
              <button type="button" class="co-btn is-live" data-co-act="save-overlay" title="Save overlay and refresh thumbnail">💾 Save Overlay</button>
              <button type="button" class="co-btn co-tut-btn" data-tutorial-topic="overlay-studio:${studioMode === 'pro' ? 'os-modo-pro' : (easyStep === 1 ? 'os-paso1-alas' : easyStep === 2 ? 'os-paso2-elementos' : 'os-paso3-estilo')}" title="Open visual Overlay Studio Tutorial for this step">📘 TUTORIAL</button>
              <button type="button" class="co-btn" data-co-act="toggle-expand" title="Fullscreen Studio">${isExpanded ? '✕' : '⛶'}</button>
            </div>
          `}
        </div>

        ${mainBodyHtml}

        <input type="file" id="co-file-asset" accept="image/png,image/webp,image/jpeg,image/svg+xml,image/gif,video/webm" style="display:none;" />
        <input type="file" id="co-file-easy-slot" accept="image/png,image/webp,image/jpeg,image/svg+xml,image/gif,video/webm" style="display:none;" />
        <input type="file" id="co-file-mask" accept="image/png,image/webp,image/svg+xml" style="display:none;" />
        <input type="file" id="co-file-preview" accept="image/png,image/webp,image/jpeg" style="display:none;" />
        <input type="file" id="co-file-font" accept=".ttf,.otf,.woff2" style="display:none;" />
        <input type="file" id="co-file-zip" accept=".zip,application/zip" style="display:none;" />
      </div>
    `;

    if (showWelcome) {
      if (hubScope === 'scorebar') mountHubProjectThumbs();
    } else if (draft) {
      if (studioMode === 'easy') renderEasySidebarContent();
      else { renderLayersList(); renderProInspector(); }
      wireCanvasPointerEvents();
      const outer = rootHost.querySelector('#co-canvas-outer');
      if (scaleObserver) scaleObserver.disconnect();
      if (outer && typeof ResizeObserver !== 'undefined') {
        scaleObserver = new ResizeObserver(() => updateCanvasScale());
        scaleObserver.observe(outer);
      }
      requestAnimationFrame(() => {
        updateCanvasScale();
        renderStageOnly();
      });
    }
  }

  /* -------------------------------------------------------------------------
     Delegated Event Handlers
     ------------------------------------------------------------------------- */
  function wireHostEvents() {
    if (!rootHost || rootHost.dataset.hostWired) return;
    rootHost.dataset.hostWired = '1';

    rootHost.addEventListener('dragover', (e) => {
      const dz = e.target.closest('[data-co-easy-drop], [data-co-welcome-drop]');
      if (dz && e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); dz.classList.add('is-dragover'); }
    });
    rootHost.addEventListener('dragleave', (e) => {
      const dz = e.target.closest('[data-co-easy-drop], [data-co-welcome-drop]');
      if (dz) dz.classList.remove('is-dragover');
    });
    rootHost.addEventListener('drop', async (e) => {
      const welcomeDz = e.target.closest('[data-co-welcome-drop]');
      if (welcomeDz) {
        e.preventDefault();
        welcomeDz.classList.remove('is-dragover');
        const file = Array.from(e.dataTransfer?.files || []).find(f => /\.(png|webp|jpe?g|svg|gif|webm)$/i.test(f.name));
        if (file) {
          const tpl = welcomeDz.dataset.coWelcomeDrop || 'pieces';
          const nameInp = rootHost.querySelector('#co-new-name');
          const gameSel = rootHost.querySelector('#co-new-game');
          const fallbackName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 48);
          await createNewOverlay(tpl, nameInp?.value || fallbackName, gameSel?.value || '', { droppedFile: file });
        }
        return;
      }
      const slotDz = e.target.closest('[data-co-easy-drop]');
      if (slotDz) {
        e.preventDefault();
        slotDz.classList.remove('is-dragover');
        const file = Array.from(e.dataTransfer?.files || []).find(f => /\.(png|webp|jpe?g|svg|gif|webm)$/i.test(f.name));
        if (file) await uploadEasySlotFile(file, slotDz.dataset.coEasyDrop);
      }
    });

    const refreshRefsView = () => {
      if (createPromptOpen || !draft) {
        const savedName = rootHost.querySelector('#co-new-name')?.value || '';
        const savedGame = rootHost.querySelector('#co-new-game')?.value || '';
        renderStudio();
        const ni = rootHost.querySelector('#co-new-name');
        const ng = rootHost.querySelector('#co-new-game');
        if (ni && savedName) ni.value = savedName;
        if (ng && savedGame) ng.value = savedGame;
      } else {
        renderEasySidebarContent();
      }
    };

    rootHost.addEventListener('click', async (e) => {
      // Base References (1080p) Popover Controls
      const refToggleBtn = e.target.closest('[data-co-ref-toggle]');
      if (refToggleBtn) {
        e.stopPropagation();
        const mid = refToggleBtn.dataset.coRefToggle;
        refMenuOpen = (refMenuOpen === mid) ? '' : mid;
        refreshRefsView();
        return;
      }
      const refCloseBtn = e.target.closest('[data-co-ref-close]');
      if (refCloseBtn) {
        e.stopPropagation();
        refMenuOpen = '';
        refreshRefsView();
        return;
      }
      const dlRefBtn = e.target.closest('[data-co-dl-ref]');
      if (dlRefBtn) {
        e.stopPropagation();
        const gk = dlRefBtn.dataset.coDlRef;
        refMenuOpen = '';
        refreshRefsView();
        await downloadGamePreviewRef(gk);
        return;
      }
      const dlGuideBtn = e.target.closest('[data-co-dl-guide]');
      if (dlGuideBtn) {
        e.stopPropagation();
        const gk = dlGuideBtn.dataset.coDlGuide;
        refMenuOpen = '';
        refreshRefsView();
        downloadHudGuidePng(gk);
        return;
      }
      if (refMenuOpen && !e.target.closest('.co-ref-dd')) {
        refMenuOpen = '';
        rootHost.querySelectorAll('.co-ref-dd.is-open').forEach(dd => {
          dd.classList.remove('is-open');
          dd.querySelector('.co-ref-popover')?.remove();
          const tBtn = dd.querySelector('[data-co-ref-toggle]');
          if (tBtn) tBtn.textContent = tBtn.textContent.replace('▴', '▾');
        });
      }

      // Studio Hub Scope Tabs (Scorebars / Results Soon)
      const scopeBtn = e.target.closest('[data-co-hub-scope]');
      if (scopeBtn) {
        hubScope = scopeBtn.dataset.coHubScope === 'results' ? 'results' : 'scorebar';
        refMenuOpen = '';
        renderStudio();
        return;
      }

      // Studio Hub Saved Project Card Actions
      const hubDelBtn = e.target.closest('[data-co-hub-del]');
      if (hubDelBtn) {
        e.stopPropagation();
        const delId = hubDelBtn.dataset.coHubDel;
        if (hubDelBtn.dataset.armed !== '1') {
          hubDelBtn.dataset.armed = '1';
          hubDelBtn.textContent = '✓?';
          hubDelBtn.classList.add('is-arming');
          setTimeout(() => {
            if (hubDelBtn.isConnected) {
              hubDelBtn.dataset.armed = '0';
              hubDelBtn.textContent = '🗑';
              hubDelBtn.classList.remove('is-arming');
            }
          }, 3000);
          return;
        }
        deleteOverlayById(delId);
        return;
      }
      const hubDupBtn = e.target.closest('[data-co-hub-dup]');
      if (hubDupBtn) {
        e.stopPropagation();
        await duplicateOverlayById(hubDupBtn.dataset.coHubDup, true);
        return;
      }
      const hubExpBtn = e.target.closest('[data-co-hub-exp]');
      if (hubExpBtn) {
        e.stopPropagation();
        window.location.href = `/api/custom-overlays/${encodeURIComponent(hubExpBtn.dataset.coHubExp)}/export`;
        toast('📤 Downloading .fgcpack.zip...');
        return;
      }
      const hubActBtn = e.target.closest('[data-co-hub-activate]');
      if (hubActBtn) {
        e.stopPropagation();
        const ovId = hubActBtn.dataset.coHubActivate;
        hostApi?.activateCustomOverlay?.(ovId);
        renderStudio();
        const ov = overlays.find(o => o.id === ovId);
        toast(`📡 "${ov?.name || ovId}" is now LIVE on OBS!`);
        return;
      }
      const hubEditEl = e.target.closest('[data-co-hub-edit]');
      if (hubEditEl) {
        e.stopPropagation();
        createPromptOpen = false;
        refMenuOpen = '';
        polyEditMode = false;
        selectOverlay(hubEditEl.dataset.coHubEdit);
        return;
      }

      const modeBtn = e.target.closest('[data-co-mode]');
      if (modeBtn) {
        studioMode = modeBtn.dataset.coMode === 'pro' ? 'pro' : 'easy';
        try { localStorage.setItem('fgc_co_studio_mode', studioMode); } catch {}
        renderStudio();
        return;
      }

      const artModeBtn = e.target.closest('[data-co-artmode]');
      if (artModeBtn) { switchArtworkMode(artModeBtn.dataset.coArtmode); return; }

      const stepBtn = e.target.closest('[data-co-step], [data-co-goto-step]');
      if (stepBtn) {
        polyEditMode = false;
        easyStep = Number(stepBtn.dataset.coStep || stepBtn.dataset.coGotoStep) || 1;
        renderEasySidebarContent();
        updateGizmo();
        return;
      }

      const createBtn = e.target.closest('[data-co-create]');
      if (createBtn) {
        const nameInp = rootHost.querySelector('#co-new-name');
        const gameSel = rootHost.querySelector('#co-new-game');
        await createNewOverlay(createBtn.dataset.coCreate, nameInp?.value || '', gameSel?.value || '');
        return;
      }

      const animPresetBtn = e.target.closest('[data-co-anim-preset]');
      if (animPresetBtn) { applyEntryAnimPreset(animPresetBtn.dataset.coAnimPreset); return; }

      // Smart Multi-Mode Recolor Switch (Original / 3D Color / Alpha Fill / Hue) on ANY artwork layer!
      const recBtn = e.target.closest('[data-co-recolor-mode]');
      if (recBtn && draft) {
        const lid = recBtn.dataset.coRecolorMode;
        const mode = recBtn.dataset.val;
        const side = recBtn.dataset.side || 'p1';
        const l = draft.layers.find(x => x.id === lid);
        if (l) {
          pushUndo();
          if (mode === 'orig') {
            l.hueRotate = 0; l.saturate = 100; l.brightness = 100;
            l.tintMode = 'none'; l.tintColor = ''; l.colorBinding = '';
          } else if (mode === 'hue') {
            l.tintMode = 'none'; l.colorBinding = '';
            if (!l.hueRotate) l.hueRotate = side === 'p2' ? 190 : 30;
          } else if (mode === 'colorize' || mode === 'solid' || mode === 'tint') {
            l.hueRotate = 0; l.saturate = 100; l.brightness = 100;
            l.tintMode = mode === 'solid' ? 'solid' : 'colorize';
            if (!l.colorBinding) {
              // Extra pieces default to 'custom' (or side primary for main wings / center) so each part stays independently recolorable!
              const isCoreWing = l.id === 'lyr_wing_p1' || l.id === 'lyr_wing_p2' || l.id === 'lyr_center_art' || l.id === 'lyr_accent_p1' || l.id === 'lyr_accent_p2';
              l.colorBinding = isCoreWing ? side : 'custom';
            }
            if (!l.tintColor) {
              l.tintColor = draft.reactiveColors?.[l.colorBinding] || draft.reactiveColors?.[side] || (side === 'p2' ? '#3b82f6' : side === 'center' ? '#facc15' : '#f97316');
            }
          }
          scheduleSave(true);
          refreshSidePanelsOnly();
        }
        return;
      }

      // Extra Piece Z-order (up/down) and Delete Pair buttons in Step 1!
      const pieceZBtn = e.target.closest('[data-co-piece-z]');
      if (pieceZBtn && draft) {
        e.stopPropagation();
        const [lid, dir] = pieceZBtn.dataset.coPieceZ.split(':');
        const l = draft.layers.find(x => x.id === lid);
        if (l) {
          pushUndo();
          const delta = dir === 'up' ? 3 : -3;
          l.z = Math.max(1, Math.min(990, Number(l.z ?? 12) + delta));
          const pair = findMirrorCounterpart(l);
          if (pair && pair.pairKey && pair.pairKey === l.pairKey) pair.z = l.z;
          scheduleSave(true);
          renderEasySidebarContent();
        }
        return;
      }
      const pieceDelBtn = e.target.closest('[data-co-piece-del]');
      if (pieceDelBtn && draft) {
        e.stopPropagation();
        const lid = pieceDelBtn.dataset.coPieceDel;
        const l = draft.layers.find(x => x.id === lid);
        if (l) {
          pushUndo();
          const pk = l.pairKey;
          draft.layers = draft.layers.filter(x => x.id !== lid && !(pk && x.pairKey === pk));
          if (selectedLayerId === lid) selectedLayerId = pickDefaultSelectableLayer()?.id || '';
          scheduleSave(true);
          renderStudio();
        }
        return;
      }

      // Vector Round-Orb Hole Puncher Presets & Shapes (auto-mirrors P1 ⇄ P2!)
      const cutPresetBtn = e.target.closest('[data-co-cutout-preset]');
      if (cutPresetBtn && draft) {
        const l = getSelectedLayer();
        if (l) {
          const pk = cutPresetBtn.dataset.coCutoutPreset;
          pushUndo();
          if (pk === 'off') {
            l.cutouts = null;
          } else {
            const base = CUTOUT_PRESETS[pk] || CUTOUT_PRESETS.t8_orbs;
            const c = { enabled: true, ...base };
            if (isP2Layer(l)) c.cx = Math.round(1920 - c.cx);
            l.cutouts = c;
          }
          applyLiveMirrorStyleProp(l, 'cutouts', l.cutouts);
          scheduleSave(true);
          refreshSidePanelsOnly();
        }
        return;
      }
      const cutShapeBtn = e.target.closest('[data-co-cutout-shape]');
      if (cutShapeBtn && draft) {
        const l = getSelectedLayer();
        if (l && l.cutouts?.enabled) {
          pushUndo();
          const sh = cutShapeBtn.dataset.coCutoutShape;
          l.cutouts = {
            ...l.cutouts,
            shape: sh,
            count: sh === 'pill' ? 1 : (l.cutouts.count === 1 ? 3 : l.cutouts.count)
          };
          applyLiveMirrorStyleProp(l, 'cutouts', l.cutouts);
          scheduleSave(true);
          refreshSidePanelsOnly();
        }
        return;
      }

      const upBtn = e.target.closest('[data-co-easy-up]');
      if (upBtn) {
        e.stopPropagation();
        pendingEasySlot = upBtn.dataset.coEasyUp;
        rootHost.querySelector('#co-file-easy-slot')?.click();
        return;
      }
      const easyLockBtn = e.target.closest('[data-co-easy-lock]');
      if (easyLockBtn && draft) {
        e.stopPropagation();
        const l = draft.layers.find(x => x.id === easyLockBtn.dataset.coEasyLock);
        if (l) { pushUndo(); l.locked = !l.locked; scheduleSave(true); renderEasySidebarContent(); }
        return;
      }
      const easyClearBtn = e.target.closest('[data-co-easy-clear]');
      if (easyClearBtn && draft) {
        e.stopPropagation();
        const l = draft.layers.find(x => x.id === easyClearBtn.dataset.coEasyClear);
        if (l) {
          pushUndo();
          l.asset = '';
          if (l.id === 'lyr_wing_p1' && draft.mirrorWingArt !== false) {
            const w2 = findWingP2Layer();
            if (w2) w2.asset = '';
          }
          scheduleSave(true);
          renderEasySidebarContent();
        }
        return;
      }
      const easyClearAccBtn = e.target.closest('[data-co-easy-clear-accent]');
      if (easyClearAccBtn && draft) {
        e.stopPropagation();
        pushUndo();
        draft.layers = draft.layers.filter(l => l.id !== 'lyr_accent_p1' && l.id !== 'lyr_accent_p2');
        scheduleSave(true);
        renderStudio();
        return;
      }
      const easyClearMpBtn = e.target.closest('[data-co-easy-clear-mp]');
      if (easyClearMpBtn && draft) {
        e.stopPropagation();
        pushUndo();
        draft.layers = draft.layers.filter(l => !(l.type === 'image' && (l.condition === 'p1.matchPoint' || l.condition === 'p2.matchPoint')));
        scheduleSave(true);
        renderStudio();
        return;
      }
      const easyClearEbBtn = e.target.closest('[data-co-easy-clear-eb]');
      if (easyClearEbBtn && draft) {
        e.stopPropagation();
        pushUndo();
        draft.layers = draft.layers.filter(l => l.group !== 'eventbar');
        previewEventBar = false;
        if (selectedLayerId && !draft.layers.some(x => x.id === selectedLayerId)) selectedLayerId = pickDefaultSelectableLayer()?.id || '';
        scheduleSave(true);
        renderStudio();
        toast('🏷️ Custom Event Bar removed (restored built-in Event Bar)');
        return;
      }
      const easyClearCmBtn = e.target.closest('[data-co-easy-clear-cm]');
      if (easyClearCmBtn && draft) {
        e.stopPropagation();
        pushUndo();
        draft.layers = draft.layers.filter(l => l.group !== 'commentators');
        previewCommentators = false;
        if (selectedLayerId && !draft.layers.some(x => x.id === selectedLayerId)) selectedLayerId = pickDefaultSelectableLayer()?.id || '';
        scheduleSave(true);
        renderStudio();
        toast('🎙️ Custom Commentators removed (restored built-in Commentators)');
        return;
      }
      const dropzone = e.target.closest('.co-dropzone[data-co-easy-drop]');
      if (dropzone && !e.target.closest('button, input, select')) {
        pendingEasySlot = dropzone.dataset.coEasyDrop;
        rootHost.querySelector('#co-file-easy-slot')?.click();
        return;
      }

      const elemOn = e.target.closest('[data-co-elem-on]');
      if (elemOn) { toggleEasyElement(elemOn.dataset.coElemOn, true); return; }

      const editStyleBtn = e.target.closest('[data-co-edit-style]');
      if (editStyleBtn && draft) {
        selectedLayerId = editStyleBtn.dataset.coEditStyle;
        easyStep = 3;
        renderEasySidebarContent();
        updateGizmo();
        return;
      }

      const clipPresetBtn = e.target.closest('[data-co-clip-preset]');
      if (clipPresetBtn && draft) {
        const l = getSelectedLayer();
        if (l) {
          const idx = Number(clipPresetBtn.dataset.coClipPreset);
          const rawClip = CLIP_PRESETS[idx]?.[0] ?? '';
          const resolved = resolveClipPresetForLayer(rawClip, l);
          pushUndo();
          l.clipPath = resolved;
          applyLiveMirrorStyleProp(l, 'clipPath', resolved);
          scheduleSave(true);
          refreshSidePanelsOnly();
          updateGizmo();
        }
        return;
      }

      const setPropBtn = e.target.closest('[data-co-set-prop]');
      if (setPropBtn && draft) {
        const l = getSelectedLayer();
        if (l) {
          const prop = setPropBtn.dataset.coSetProp;
          const val = setPropBtn.dataset.coSetVal;
          pushUndo();
          l[prop] = val;
          applyLiveMirrorStyleProp(l, prop, val);
          scheduleSave(true);
          refreshSidePanelsOnly();
        }
        return;
      }

      const addBtn = e.target.closest('[data-co-add]');
      if (addBtn) { addNewLayer(addBtn.dataset.coAdd); return; }

      const itBtn = e.target.closest('[data-co-it]');
      if (itBtn) { inspTab = itBtn.dataset.coIt; renderProInspector(); return; }

      const zUp = e.target.closest('[data-co-zup]');
      if (zUp && draft) { const l = draft.layers.find(x => x.id === zUp.dataset.coZup); if (l) { pushUndo(); l.z = Math.min(999, (l.z ?? 10) + 5); scheduleSave(); renderLayersList(); renderStageOnly(); } return; }
      const zDn = e.target.closest('[data-co-zdn]');
      if (zDn && draft) { const l = draft.layers.find(x => x.id === zDn.dataset.coZdn); if (l) { pushUndo(); l.z = Math.max(0, (l.z ?? 10) - 5); scheduleSave(); renderLayersList(); renderStageOnly(); } return; }
      const visBtn = e.target.closest('[data-co-vis]');
      if (visBtn && draft) { const l = draft.layers.find(x => x.id === visBtn.dataset.coVis); if (l) { pushUndo(); l.visible = l.visible === false; scheduleSave(); renderLayersList(); renderStageOnly(); } return; }
      const lockBtn = e.target.closest('[data-co-lock]');
      if (lockBtn && draft) { const l = draft.layers.find(x => x.id === lockBtn.dataset.coLock); if (l) { pushUndo(); l.locked = !l.locked; scheduleSave(); renderLayersList(); renderStageOnly(); } return; }
      const delLyr = e.target.closest('[data-co-del]');
      if (delLyr && draft) {
        pushUndo();
        draft.layers = draft.layers.filter(x => x.id !== delLyr.dataset.coDel);
        if (selectedLayerId === delLyr.dataset.coDel) selectedLayerId = pickDefaultSelectableLayer()?.id || '';
        scheduleSave(true);
        renderStudio();
        return;
      }
      const selRow = e.target.closest('[data-co-sel]');
      if (selRow && draft) {
        if (selectedLayerId !== selRow.dataset.coSel) polyEditMode = false;
        selectedLayerId = selRow.dataset.coSel;
        inspTab = 'layer';
        const selLyr = getSelectedLayer();
        let needFull = false;
        if (selLyr?.group === 'eventbar') {
          if (!previewEventBar || hudCrop) { previewEventBar = true; hudCrop = false; needFull = true; }
        } else if (selLyr?.group === 'commentators') {
          if (!previewCommentators || hudCrop) { previewCommentators = true; hudCrop = false; needFull = true; }
        }
        if (needFull) { renderStudio(); return; }
        refreshSidePanelsOnly();
        updateGizmo();
        return;
      }

      const actBtn = e.target.closest('[data-co-act]');
      if (!actBtn) return;
      const act = actBtn.dataset.coAct;
      if (act === 'open-hub') { createPromptOpen = true; hubScope = 'scorebar'; refMenuOpen = ''; renderStudio(); }
      else if (act === 'resume-draft') { createPromptOpen = false; refMenuOpen = ''; renderStudio(); }
      else if (act === 'toggle-create') { createPromptOpen = !createPromptOpen; refMenuOpen = ''; renderStudio(); }
      else if (act === 'duplicate') { duplicateCurrentOverlay(); }
      else if (act === 'delete-ov') {
        if (!activeId) return;
        if (actBtn.dataset.armed !== '1') {
          actBtn.dataset.armed = '1'; actBtn.textContent = 'Confirm?'; actBtn.classList.add('is-arming');
          setTimeout(() => { actBtn.dataset.armed = '0'; actBtn.textContent = '🗑'; actBtn.classList.remove('is-arming'); }, 3000);
          return;
        }
        deleteOverlayById(activeId);
      }
      else if (act === 'import-zip') { rootHost.querySelector('#co-file-zip')?.click(); }
      else if (act === 'export-zip' && activeId) { window.location.href = `/api/custom-overlays/${encodeURIComponent(activeId)}/export`; toast('📤 Downloading .fgcpack.zip...'); }
      else if (act === 'dl-psd-jsx') {
        if (refMenuOpen) { refMenuOpen = ''; refreshRefsView(); }
        window.location.href = '/api/custom-overlays/photoshop-script';
        toast('🧩 Downloading Export_to_FGC_Scorebars.jsx...');
      }
      else if (act === 'dl-hud-guide') { downloadHudGuidePng(bgKey); }
      else if (act === 'dl-hud-guide-welcome') { downloadHudGuidePng(rootHost.querySelector('#co-new-game')?.value || bgKey); }
      else if (act === 'auto-align-art') { await autoFitTextsToArtwork(); }
      else if (act === 'undo') { applyUndo(); }
      else if (act === 'redo') { applyRedo(); }
      else if (act === 'mirror-all') { mirrorP1ToP2(false); }
      else if (act === 'mirror-one') { mirrorP1ToP2(true); }
      else if (act === 'toggle-mirror') { liveMirror = !liveMirror; renderStudio(); }
      else if (act === 'toggle-guides') { guidesVisible = !guidesVisible; renderStudio(); }
      else if (act === 'toggle-hud-crop') { hudCrop = !hudCrop; renderStudio(); }
      else if (act === 'toggle-mp') { testMatchPoint = !testMatchPoint; renderStudio(); }
      else if (act === 'toggle-eb-preview') { previewEventBar = !previewEventBar; if (previewEventBar) hudCrop = false; renderStudio(); }
      else if (act === 'toggle-cm-preview') { previewCommentators = !previewCommentators; if (previewCommentators) hudCrop = false; renderStudio(); }
      else if (act === 'toggle-longname') { testLongName = !testLongName; renderStudio(); }
      else if (act === 'test-score-fx') { renderer?.triggerTestScoreAnim('p1'); renderer?.triggerTestScoreAnim('p2'); }
      else if (act === 'play-intro') { renderer?.playIntro(); }
      else if (act === 'toggle-snap') { snapEnabled = !snapEnabled; renderStudio(); }
      else if (act === 'toggle-expand') { isExpanded = !isExpanded; renderStudio(); }
      else if (act === 'copy-pair-colors') {
        const l = getSelectedLayer();
        const pair = findMirrorCounterpart(l);
        if (l && pair) {
          pushUndo();
          pair.color = l.color;
          if (l.sponsorColor) pair.sponsorColor = l.sponsorColor;
          if (l.bgColor !== undefined) pair.bgColor = l.bgColor;
          scheduleSave(true);
          toast(`🪞 Copied colors to ${pair.name}`);
        }
      }
      else if (act === 'save-overlay' && activeId) {
        await saveOverlayExplicit();
      }
      else if (act === 'set-live' && activeId) {
        hostApi?.activateCustomOverlay?.(activeId);
        renderStudio();
        toast(`📡 "${draft?.name || activeId}" is now LIVE on OBS!`);
      }
      else if (act === 'upload-layer-asset') { rootHost.querySelector('#co-file-asset')?.click(); }
      else if (act === 'upload-layer-mask') { rootHost.querySelector('#co-file-mask')?.click(); }
      else if (act === 'clear-layer-mask') {
        const l = getSelectedLayer();
        if (l) {
          pushUndo();
          l.maskAsset = '';
          l.maskFlipX = false;
          applyLiveMirrorStyleProp(l, 'maskAsset', '');
          scheduleSave(true);
          refreshSidePanelsOnly();
        }
      }
      else if (act === 'toggle-poly-edit') {
        const l = getSelectedLayer();
        if (l && !l.locked && ['flag', 'media', 'shape'].includes(l.type)) {
          polyEditMode = !polyEditMode;
          refreshSidePanelsOnly();
          updateGizmo();
        }
      }
      else if (act === 'poly-done') {
        polyEditMode = false;
        refreshSidePanelsOnly();
        updateGizmo();
      }
      else if (act === 'poly-reset') {
        const l = getSelectedLayer();
        if (l) {
          pushUndo();
          l.clipPath = '';
          applyLiveMirrorStyleProp(l, 'clipPath', '');
          scheduleSave(true);
          refreshSidePanelsOnly();
          updateGizmo();
        }
      }
      else if (act === 'upload-preview') { rootHost.querySelector('#co-file-preview')?.click(); }
      else if (act === 'upload-font') { rootHost.querySelector('#co-file-font')?.click(); }
      else if (act === 'fit-full-canvas') {
        const l = getSelectedLayer();
        if (l) { pushUndo(); l.x = 0; l.y = 0; l.w = 1920; l.h = 1080; scheduleSave(); refreshSidePanelsOnly(); renderStageOnly(); }
      }
      else if (act === 'center-x') {
        const l = getSelectedLayer();
        if (l) { pushUndo(); l.x = Math.round((1920 - l.w) / 2); scheduleSave(); refreshSidePanelsOnly(); renderStageOnly(); }
      }
      else if (act === 'clone-layer') {
        const l = getSelectedLayer();
        if (l && draft) {
          pushUndo();
          const c = clone(l);
          c.id = `lyr_${Date.now().toString(36).slice(-5)}`;
          c.name = `${l.name} Copy`;
          c.x += 18; c.y += 18;
          draft.layers.push(c);
          selectedLayerId = c.id;
          scheduleSave(true);
          renderStudio();
        }
      }
    });

    rootHost.addEventListener('change', async (e) => {
      const t = e.target;
      if (t.id === 'co-ov-select') { createPromptOpen = false; polyEditMode = false; selectOverlay(t.value); return; }
      if (t.id === 'co-bg-select') {
        bgKey = t.value;
        if (draft && !BACKDROP_MAP[bgKey]?.utility) {
          draft.targetGame = bgKey;
          scheduleSave(true);
        }
        renderStudio();
        return;
      }
      if (t.id === 'co-file-zip') { const f = t.files?.[0]; t.value = ''; if (f) await importPackFile(f); return; }
      if (t.id === 'co-file-easy-slot') { const f = t.files?.[0]; t.value = ''; const slot = pendingEasySlot || 'wing-p1'; pendingEasySlot = ''; if (f) await uploadEasySlotFile(f, slot); return; }
      if (t.id === 'co-file-asset') { const f = t.files?.[0]; t.value = ''; if (f) await uploadAssetFile(f, { targetLayerId: selectedLayerId }); return; }
      if (t.id === 'co-file-mask') { const f = t.files?.[0]; t.value = ''; if (f) await uploadAssetFile(f, { targetLayerId: selectedLayerId, asMask: true }); return; }
      if (t.id === 'co-file-preview') { const f = t.files?.[0]; t.value = ''; if (f) await uploadAssetFile(f, { isPreview: true }); return; }
      if (t.id === 'co-file-font') { const f = t.files?.[0]; t.value = ''; if (f) await uploadAssetFile(f); return; }

      if (!draft) return;

      if (t.id === 'co-chk-mirror-wing') {
        pushUndo();
        draft.mirrorWingArt = t.checked;
        if (t.checked) syncMirroredWingArt();
        scheduleSave(true);
        renderEasySidebarContent();
        return;
      }

      if (t.dataset.coElemChk) { toggleEasyElement(t.dataset.coElemChk, t.checked); return; }

      // Reactive Overlay Palette (P1 / P2 / Center)
      if (t.dataset.coRc) {
        pushUndo();
        draft.reactiveColors = { ...(draft.reactiveColors || {}), [t.dataset.coRc]: t.value };
        scheduleSave(true);
        return;
      }

      // Direct Layer-Targeted Property (from Step 1/3 recolor strips!)
      if (t.dataset.coPieceName) {
        const lid = t.dataset.coPieceName;
        const lyr = draft.layers.find(x => x.id === lid);
        if (lyr) {
          pushUndo();
          const base = String(t.value || '').trim().slice(0, 36) || 'Piece';
          const pair = findMirrorCounterpart(lyr);
          if (pair && pair.pairKey && pair.pairKey === lyr.pairKey) {
            lyr.name = `${base} P1`;
            pair.name = `${base} P2`;
          } else {
            lyr.name = base;
          }
          scheduleSave(true);
        }
        return;
      }
      if (t.dataset.coLyrSwatch) {
        const lyr = draft.layers.find(x => x.id === t.dataset.coLyrSwatch);
        if (lyr) {
          pushUndo();
          lyr.tintColor = t.value;
          const b = lyr.colorBinding || '';
          if (['p1', 'p1_2', 'p2', 'p2_2', 'center'].includes(b)) {
            draft.reactiveColors = { ...(draft.reactiveColors || {}), [b]: t.value };
          }
          scheduleSave(true);
        }
        return;
      }
      if (t.dataset.coCutoutNum) {
        const l = getSelectedLayer();
        if (l && l.cutouts?.enabled) {
          pushUndo();
          const k = t.dataset.coCutoutNum;
          const nv = Number(t.value) || 0;
          l.cutouts = { ...l.cutouts, [k]: nv };
          applyLiveMirrorStyleProp(l, 'cutouts', l.cutouts);
          updateRangeLabel(t, k, nv);
          scheduleSave();
        }
        return;
      }
      if (t.dataset.coLyrProp) {
        const [lid, prop] = t.dataset.coLyrProp.split(':');
        const lyr = draft.layers.find(x => x.id === lid);
        if (lyr) {
          pushUndo();
          lyr[prop] = t.value;
          scheduleSave(true);
          refreshSidePanelsOnly();
        }
        return;
      }
      if (t.dataset.coLyrNum) {
        const [lid, prop] = t.dataset.coLyrNum.split(':');
        const lyr = draft.layers.find(x => x.id === lid);
        if (lyr) {
          pushUndo();
          lyr[prop] = Number(t.value) || 0;
          scheduleSave();
        }
        return;
      }

      const l = getSelectedLayer();
      if (t.dataset.coEasyBold && l) {
        pushUndo();
        l.fontWeight = t.checked ? 900 : 600;
        applyLiveMirrorStyleProp(l, 'fontWeight', l.fontWeight);
        scheduleSave();
        return;
      }
      if (t.dataset.coChk && l) {
        pushUndo();
        l[t.dataset.coChk] = t.checked;
        applyLiveMirrorStyleProp(l, t.dataset.coChk, t.checked);
        scheduleSave();
        if (t.dataset.coChk === 'clipToWing' || t.dataset.coChk === 'maskFlipX') {
          refreshSidePanelsOnly();
        }
        return;
      }
      if (t.dataset.coProp && l) {
        pushUndo();
        l[t.dataset.coProp] = t.value;
        applyLiveMirrorStyleProp(l, t.dataset.coProp, t.value);
        scheduleSave();
        if (['binding', 'group', 'name', 'condition', 'asset', 'colorBinding', 'tintMode'].includes(t.dataset.coProp)) {
          refreshSidePanelsOnly();
        }
        return;
      }
      if (t.dataset.coNum && l) {
        pushUndo();
        const numVal = Number(t.value) || 0;
        l[t.dataset.coNum] = numVal;
        if (['x', 'y', 'w', 'h'].includes(t.dataset.coNum)) applyLiveMirrorGeometry(l);
        else applyLiveMirrorStyleProp(l, t.dataset.coNum, numVal);
        updateRangeLabel(t, t.dataset.coNum, numVal);
        scheduleSave();
        if (t.dataset.coNum === 'z') renderLayersList();
        return;
      }
      if (t.dataset.coMeta) {
        pushUndo();
        draft[t.dataset.coMeta] = t.value;
        if (t.dataset.coMeta === 'targetGame' && BACKDROP_MAP[t.value]) {
          bgKey = t.value;
          scheduleSave(true);
          renderStudio();
          return;
        }
        scheduleSave(true);
        return;
      }
      if (t.dataset.coIntro) {
        pushUndo();
        draft.intro = { ...(draft.intro || {}), [t.dataset.coIntro]: Number(t.value) || 0 };
        scheduleSave();
      }
    });

    function updateRangeLabel(inp, key, numVal) {
      if (inp.type !== 'range') return;
      const field = inp.closest('.co-field');
      if (!field) return;
      if (key === 'fontSize') {
        const s = field.querySelector('label span');
        if (s) s.textContent = `Font Size (${numVal}px)`;
      } else {
        const vSpan = field.querySelector('label span:last-child');
        if (!vSpan) return;
        if (key === 'hueRotate' || key === 'skewX') vSpan.textContent = `${numVal}°`;
        else if (key === 'saturate' || key === 'brightness' || key === 'opacity' || key === 'flagFadeStrength') vSpan.textContent = `${numVal}%`;
        else if (key === 'count') vSpan.textContent = `${numVal}`;
        else if (['borderRadius', 'strokeWidth', 'clipInset', 'flagGap', 'borderWidth', 'radius', 'spacing', 'width', 'height', 'cx', 'cy'].includes(key)) vSpan.textContent = `${numVal}px`;
      }
    }

    rootHost.addEventListener('input', (e) => {
      const t = e.target;
      if (!draft) return;

      if (t.dataset.coRc) {
        draft.reactiveColors = { ...(draft.reactiveColors || {}), [t.dataset.coRc]: t.value };
        scheduleSave();
        return;
      }
      if (t.dataset.coLyrSwatch) {
        const lyr = draft.layers.find(x => x.id === t.dataset.coLyrSwatch);
        if (lyr) {
          lyr.tintColor = t.value;
          const b = lyr.colorBinding || '';
          if (['p1', 'p1_2', 'p2', 'p2_2', 'center'].includes(b)) {
            draft.reactiveColors = { ...(draft.reactiveColors || {}), [b]: t.value };
          }
          scheduleSave();
        }
        return;
      }
      if (t.dataset.coCutoutNum) {
        const l = getSelectedLayer();
        if (l && l.cutouts?.enabled) {
          const k = t.dataset.coCutoutNum;
          const nv = Number(t.value) || 0;
          l.cutouts = { ...l.cutouts, [k]: nv };
          applyLiveMirrorStyleProp(l, 'cutouts', l.cutouts);
          updateRangeLabel(t, k, nv);
          scheduleSave();
        }
        return;
      }
      if (t.dataset.coLyrProp && t.type === 'color') {
        const [lid, prop] = t.dataset.coLyrProp.split(':');
        const lyr = draft.layers.find(x => x.id === lid);
        if (lyr) { lyr[prop] = t.value; scheduleSave(); }
        return;
      }
      if (t.dataset.coLyrNum) {
        const [lid, prop] = t.dataset.coLyrNum.split(':');
        const lyr = draft.layers.find(x => x.id === lid);
        if (lyr) {
          const nv = Number(t.value) || 0;
          lyr[prop] = nv;
          updateRangeLabel(t, prop, nv);
          scheduleSave();
        }
        return;
      }

      const l = getSelectedLayer();
      if (t.dataset.coColorLink && l) {
        const key = t.dataset.coColorLink;
        l[key] = t.value;
        const txtInp = rootHost.querySelector(`[data-co-prop="${key}"]`);
        if (txtInp) txtInp.value = t.value;
        scheduleSave();
        return;
      }
      if (t.dataset.coProp && l && (t.type === 'text' || t.type === 'color')) {
        l[t.dataset.coProp] = t.value;
        scheduleSave();
        if (t.dataset.coProp === 'name' && studioMode === 'pro') renderLayersList();
        return;
      }
      if (t.dataset.coNum && l) {
        const numVal = Number(t.value) || 0;
        l[t.dataset.coNum] = numVal;
        if (['x', 'y', 'w', 'h'].includes(t.dataset.coNum)) applyLiveMirrorGeometry(l);
        else applyLiveMirrorStyleProp(l, t.dataset.coNum, numVal);
        updateRangeLabel(t, t.dataset.coNum, numVal);
        scheduleSave();
        return;
      }
      if (t.dataset.coMeta) {
        draft[t.dataset.coMeta] = t.value;
        if (t.dataset.coMeta === 'name') {
          const opt = rootHost.querySelector(`#co-ov-select option[value="${CSS.escape(activeId)}"]`);
          if (opt) opt.textContent = `🎛 ${t.value}`;
        }
        scheduleSave();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && refMenuOpen && rootHost?.offsetParent) {
        e.preventDefault();
        refMenuOpen = '';
        refreshRefsView();
        return;
      }
      if (!rootHost || !rootHost.offsetParent || !draft || createPromptOpen) return;
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'Escape' && polyEditMode) { e.preventDefault(); polyEditMode = false; refreshSidePanelsOnly(); updateGizmo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) applyRedo(); else applyUndo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); applyRedo(); return; }
      const l = getSelectedLayer();
      if (!l || l.locked) return;
      const step = e.shiftKey ? 10 : 1;
      let moved = false;
      if (e.key === 'ArrowLeft')  { e.preventDefault(); pushUndo(); l.x -= step; moved = true; }
      if (e.key === 'ArrowRight') { e.preventDefault(); pushUndo(); l.x += step; moved = true; }
      if (e.key === 'ArrowUp')    { e.preventDefault(); pushUndo(); l.y -= step; moved = true; }
      if (e.key === 'ArrowDown')  { e.preventDefault(); pushUndo(); l.y += step; moved = true; }
      if (moved) {
        if (liveMirror && !e.altKey) applyLiveMirrorGeometry(l);
        scheduleSave();
        syncInspectorGeometryInputs();
        return;
      }
      if (e.key === 'Delete' && studioMode === 'pro') {
        e.preventDefault();
        pushUndo();
        draft.layers = draft.layers.filter(x => x.id !== l.id);
        selectedLayerId = pickDefaultSelectableLayer()?.id || '';
        scheduleSave(true);
        renderStudio();
      }
    });
  }

  /* -------------------------------------------------------------------------
     Sidebar Gallery Renderer (for 🎨 Custom filter in Scorebars Right Sidebar)
     Renders full dual-wing live miniature HUD cards matching built-in Designs!
     ------------------------------------------------------------------------- */
  function syncSideThumbScales(gridEl) {
    if (!gridEl) return;
    gridEl.querySelectorAll('.co-side-thumb').forEach(thumb => {
      const w = thumb.clientWidth;
      if (w > 40) thumb.style.setProperty('--co-thumb-scale', (w / 1920).toFixed(5));
    });
  }

  function renderSidebarCustomGrid(gridEl) {
    if (!gridEl) return;
    lastSideGridEl = gridEl;
    for (const r of sideThumbRenderers) { try { r.renderer.destroy(); } catch {} }
    sideThumbRenderers = [];

    const activeTheme = getState().theme || '';
    const cardsHtml = overlays.map(ov => {
      const isAct = activeTheme === ov.id;
      const bgInfo = BACKDROP_MAP[ov.targetGame || 'tekken8'] || BACKDROP_MAP.tekken8;
      const bgHtml = bgInfo.img
        ? `<div class="co-side-thumb-bg" style="background-image:url('${esc(bgInfo.img)}');"></div>`
        : (bgInfo.solidBg ? `<div class="co-side-thumb-bg" style="background-color:${bgInfo.solidBg};"></div>` : '');
      const hasEb = Boolean(window.FGC_CUSTOM_OVERLAY?.hasCustomGroup?.(ov, 'eventbar'));
      const hasCm = Boolean(window.FGC_CUSTOM_OVERLAY?.hasCustomGroup?.(ov, 'commentators'));
      const extrasTag = (hasEb || hasCm) ? ` <span title="Includes custom lower-thirds" style="opacity:0.9;">${hasEb ? '🏷️' : ''}${hasCm ? '🎙️' : ''}</span>` : '';
      return `
        <div class="co-side-card ${isAct ? 'active' : ''}" data-co-activate="${esc(ov.id)}">
          <div class="co-side-thumb">
            ${bgHtml}
            <div class="co-side-thumb-scaler" data-co-thumb-ov="${esc(ov.id)}"></div>
          </div>
          <div class="co-side-head">
            <span class="co-side-title">${esc(ov.name)}${extrasTag}</span>
            <span class="theme-badge">${esc(bgInfo.label || 'Custom')}</span>
          </div>
          <div class="co-side-actions">
            <button type="button" class="${isAct ? 'active-chip' : 'primary'}" data-co-activate="${esc(ov.id)}" style="flex:1;">${isAct ? '● Live' : '▶ Use'}</button>
            <button type="button" data-co-edit="${esc(ov.id)}">✏️ Edit</button>
            <button type="button" data-co-exp="${esc(ov.id)}" title="Export .fgcpack.zip">📤</button>
            <button type="button" class="co-side-del-btn" data-co-side-del="${esc(ov.id)}" title="Delete overlay">🗑</button>
          </div>
        </div>
      `;
    }).join('') || `<div style="padding:18px;text-align:center;color:var(--muted);font-size:11.5px;">No Custom Scorebars yet.<br/>Open <b>🎨 Overlay Studio</b> in the top bar or click <b>➕ New Scorebar</b> above!</div>`;

    gridEl.innerHTML = `
      <div class="co-sidebar-bar">
        <button type="button" class="primary" data-co-side-new="1">➕ New Scorebar</button>
        <button type="button" data-co-side-imp="1">📥 Import .zip</button>
      </div>
      ${cardsHtml}
    `;

    // Mount live 1:1 CustomOverlayRenderer inside every card so BOTH wings, colors, clipped flags & texts match Studio/OBS!
    if (window.FGC_CUSTOM_OVERLAY?.CustomOverlayRenderer) {
      const pState = { ...getStudioPreviewState(), showBottomBar: false, showCommentators: false, style: {}, tweaks: {} };
      gridEl.querySelectorAll('.co-side-thumb-scaler[data-co-thumb-ov]').forEach(scaler => {
        const ovId = scaler.dataset.coThumbOv;
        const ov = overlays.find(o => o.id === ovId);
        if (!ov) return;
        const mount = document.createElement('div');
        scaler.appendChild(mount);
        const r = new window.FGC_CUSTOM_OVERLAY.CustomOverlayRenderer(mount, { editorMode: false });
        r.render(ov, pState, { editorMode: false });
        sideThumbRenderers.push({ ovId, renderer: r });
      });
    }
    syncSideThumbScales(gridEl);
    requestAnimationFrame(() => syncSideThumbScales(gridEl));

    if (!sideGridResizeObs && typeof ResizeObserver !== 'undefined') {
      sideGridResizeObs = new ResizeObserver(() => {
        if (lastSideGridEl) syncSideThumbScales(lastSideGridEl);
      });
      sideGridResizeObs.observe(gridEl);
    }

    if (!gridEl.dataset.coSideWired) {
      gridEl.dataset.coSideWired = '1';
      gridEl.addEventListener('click', (e) => {
        if (e.target.closest('[data-co-side-new]')) { createPromptOpen = true; hostApi?.openStudioTab?.(); renderStudio(); return; }
        if (e.target.closest('[data-co-side-imp]')) { hostApi?.openStudioTab?.(); setTimeout(() => rootHost?.querySelector('#co-file-zip')?.click(), 60); return; }
        const editBtn = e.target.closest('[data-co-edit]');
        if (editBtn) { e.stopPropagation(); createPromptOpen = false; selectOverlay(editBtn.dataset.coEdit); hostApi?.openStudioTab?.(); return; }
        const expBtn = e.target.closest('[data-co-exp]');
        if (expBtn) { e.stopPropagation(); window.location.href = `/api/custom-overlays/${encodeURIComponent(expBtn.dataset.coExp)}/export`; return; }
        const delBtn = e.target.closest('[data-co-side-del]');
        if (delBtn) {
          e.stopPropagation();
          const delId = delBtn.dataset.coSideDel;
          if (delBtn.dataset.armed !== '1') {
            delBtn.dataset.armed = '1';
            delBtn.textContent = '✓?';
            delBtn.classList.add('is-arming');
            setTimeout(() => {
              if (delBtn.isConnected) {
                delBtn.dataset.armed = '0';
                delBtn.textContent = '🗑';
                delBtn.classList.remove('is-arming');
              }
            }, 3000);
            return;
          }
          deleteOverlayById(delId);
          return;
        }
        const actEl = e.target.closest('[data-co-activate]');
        if (actEl) {
          const ovId = actEl.dataset.coActivate;
          const wasSame = getState().theme === ovId;
          const ovMeta = overlays.find(o => o.id === ovId);
          const panelRef = window.__FGC_PANEL__;
          const defRef = panelRef?.DEFAULT_STATE_REF;
          if (panelRef?.commitState && defRef) {
            panelRef.commitState({
              theme: ovId,
              tweaks: { ...defRef.DEFAULT_TWEAKS, customPieceColorsJson: '' },
              layoutPos: { ...defRef.DEFAULT_LAYOUT_POS },
              eventBar: {
                offsetX: 0, offsetY: 0, width: 0, scale: 100, opacity: 100,
                customColors: false, style: 'auto', position: 'bottom-center'
              },
              commentators: {
                offsetX: 0, offsetY: 0, width: 0, scale: 100, opacity: 100,
                customColors: false, style: 'auto', position: 'bottom-center'
              },
              style: { ...defRef.DEFAULT_STYLE, customColors: false }
            }, true);
            toast(wasSame
              ? `↺ Reset to factory defaults: ${ovMeta?.name || 'Custom'}`
              : `🎨 Design loaded (factory defaults): ${ovMeta?.name || 'Custom'}`);
          } else {
            hostApi?.activateCustomOverlay?.(ovId);
          }
          renderSidebarCustomGrid(gridEl);
        }
      });
    }
  }

  /* -------------------------------------------------------------------------
     Live Per-Piece Color Controls directly inside Marcadores -> Style Studio
     Stores per-piece overrides cleanly inside state.tweaks.customPieceColorsJson
     (NEVER mutates manifest.json on disk & NEVER bleeds into sibling pieces!).
     ------------------------------------------------------------------------- */
  let selectedSbPieceId = '';
  let sbGlobalHooksWired = false;

  function parsePieceColorOverrides(st) {
    const raw = st?.tweaks?.customPieceColorsJson;
    if (!raw || typeof raw !== 'string') return {};
    try {
      const obj = JSON.parse(raw);
      return (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj : {};
    } catch {
      return {};
    }
  }

  function commitPieceColorOverrides(nextMap, immediate = true) {
    const cleaned = {};
    for (const [k, v] of Object.entries(nextMap || {})) {
      if (typeof v === 'string' && (/^#[0-9a-f]{6}$/i.test(v) || v === 'orig')) {
        cleaned[k] = v;
      }
    }
    const json = Object.keys(cleaned).length ? JSON.stringify(cleaned) : '';
    window.__FGC_PANEL__?.commitState?.({ tweaks: { customPieceColorsJson: json } }, immediate);
  }

  function wireScorebarsGlobalHooks() {
    if (sbGlobalHooksWired) return;
    sbGlobalHooksWired = true;

    // Highlight selected custom piece chip when clicked on the Marcadores preview
    window.addEventListener('message', (ev) => {
      const msg = ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'sb-select-custom-layer' && msg.layerId) {
        selectedSbPieceId = String(msg.layerId);
        renderScorebarsCustomPiecesPalette();
      } else if (msg.type === 'sb-select-element') {
        selectedSbPieceId = '';
      }
    });

    document.getElementById('btn-sb-clear-sel')?.addEventListener('click', () => {
      selectedSbPieceId = '';
      renderScorebarsCustomPiecesPalette();
    });

    // Clear per-piece live overrides when Style Studio "Reset Theme" or a 1-click Quick Palette is used
    document.getElementById('btn-reset-tweaks')?.addEventListener('click', () => {
      setTimeout(() => {
        if (getState()?.tweaks?.customPieceColorsJson) {
          commitPieceColorOverrides({}, true);
        }
      }, 0);
    });

    document.getElementById('palette-strip')?.addEventListener('click', (e) => {
      if (!e.target.closest('button')) return;
      if (getState()?.tweaks?.customPieceColorsJson) {
        setTimeout(() => commitPieceColorOverrides({}, true), 0);
      }
    });
  }

  function renderScorebarsCustomPiecesPalette() {
    const bar = document.getElementById('sb-custom-ov-pieces-bar');
    if (!bar) return;
    const st = getState();
    const themeId = String(st.theme || '');
    if (!/^custom_ov_/i.test(themeId)) {
      bar.style.display = 'none';
      return;
    }
    const ov = (draft && activeId === themeId) ? draft : overlays.find(o => o.id === themeId);
    if (!ov || !Array.isArray(ov.layers)) {
      bar.style.display = 'none';
      return;
    }

    // Show EVERY visible graphic piece (including locked pieces & extra added pieces!)
    const pieces = ov.layers.filter(l =>
      l.visible !== false && !/matchPoint/i.test(l.condition || '') && (
        (l.type === 'image' && Boolean(l.asset)) ||
        l.type === 'shape'
      )
    );
    if (!pieces.length) {
      bar.style.display = 'none';
      return;
    }

    const p1Arts = pieces.filter(x => x.group === 'p1' && x.colorBinding !== 'lock');
    const p2Arts = pieces.filter(x => x.group === 'p2' && x.colorBinding !== 'lock');
    const minP1Z = p1Arts.length ? Math.min(...p1Arts.map(x => Number(x.z ?? 10))) : 10;
    const minP2Z = p2Arts.length ? Math.min(...p2Arts.map(x => Number(x.z ?? 10))) : 10;

    const rc = ov.reactiveColors || {};
    const stStyle = st.style || {};
    const useSt = Boolean(stStyle.customColors || stStyle.enabled) && stStyle.fillMode !== 'theme';
    const pieceOverrides = parsePieceColorOverrides(st);
    const hasAnyOverride = Object.keys(pieceOverrides).length > 0;

    const resolvePieceRole = (l) => {
      const b = l.colorBinding || '';
      if (b === 'lock') return 'lock';
      if (b && b !== 'custom') return b;
      if (!useSt) return b;
      if (l.group === 'p1') return (p1Arts.length >= 2 && Number(l.z ?? 10) <= minP1Z) ? 'bg' : 'p1';
      if (l.group === 'p2') return (p2Arts.length >= 2 && Number(l.z ?? 10) <= minP2Z) ? 'bg' : 'p2';
      if (l.group === 'center') return 'center';
      if (l.group === 'eventbar' || l.group === 'commentators' || l.group === 'global') return 'bg';
      return b;
    };

    const getBaseHex = (l) => {
      const b = resolvePieceRole(l);
      let c = '';
      if (b === 'lock') c = l.tintColor || l.bgColor || '#94a3b8';
      else if (b === 'bg') c = (useSt && stStyle.bgColor1) ? stStyle.bgColor1 : (rc.bg || l.tintColor || '#141824');
      else if (b === 'p1') c = (useSt && stStyle.p1Color1) ? stStyle.p1Color1 : (rc.p1 || l.tintColor || '#f97316');
      else if (b === 'p1_2') c = (useSt && (stStyle.fillMode === 'solid' ? stStyle.bgColor1 : stStyle.p1Color2)) ? (stStyle.fillMode === 'solid' ? stStyle.bgColor1 : stStyle.p1Color2) : (rc.p1_2 || l.tintColor || '#1e293b');
      else if (b === 'p2') c = (useSt && stStyle.p2Color1) ? stStyle.p2Color1 : (rc.p2 || l.tintColor || '#3b82f6');
      else if (b === 'p2_2') c = (useSt && (stStyle.fillMode === 'solid' ? stStyle.bgColor1 : stStyle.p2Color2)) ? (stStyle.fillMode === 'solid' ? stStyle.bgColor1 : stStyle.p2Color2) : (rc.p2_2 || l.tintColor || '#1e293b');
      else if (b === 'center') c = (useSt && (stStyle.centerAccent || stStyle.centerColor1)) ? (stStyle.centerAccent || stStyle.centerColor1) : (rc.center || l.tintColor || '#facc15');
      else c = l.tintColor || l.bgColor || '#f97316';
      const m = String(c || '').match(/#[0-9a-f]{6}/i);
      return m ? m[0] : '#f97316';
    };

    const getCurHex = (l) => {
      const ovVal = pieceOverrides[l.id];
      if (ovVal && /^#[0-9a-f]{6}$/i.test(ovVal)) return ovVal;
      return getBaseHex(l);
    };

    const lpNow = st.layoutPos || {};
    const twNow = st.tweaks || {};
    const hasPendingSaveChanges = Boolean(
      hasAnyOverride
      || useSt
      || stStyle.centerCustomColors
      || (stStyle.fontName && stStyle.fontName !== 'theme')
      || (stStyle.fontScore && stStyle.fontScore !== 'theme')
      || (stStyle.italic && stStyle.italic !== 'theme')
      || (stStyle.textShadow && stStyle.textShadow !== 'broadcast')
      || Number(twNow.wingSpread || 0) !== 0
      || Number(twNow.offsetY || 0) !== 0
      || ['p1WingX', 'p1WingY', 'p2WingX', 'p2WingY', 'centerX', 'centerY', 'p1MpX', 'p1MpY', 'p2MpX', 'p2MpY']
        .some(k => Math.abs(Number(lpNow[k] || 0)) >= 1)
      || Number(st.eventBar?.offsetX || 0) !== 0
      || Number(st.eventBar?.offsetY || 0) !== 0
      || Number(st.commentators?.offsetX || 0) !== 0
      || Number(st.commentators?.offsetY || 0) !== 0
    );

    const bindTag = { bg: 'BG', p1: 'P1', p1_2: 'P1-2', p2: 'P2', p2_2: 'P2-2', center: 'CTR', custom: 'FREE', lock: '🔒' };
    const hasBothSides = pieces.some(l => l.group === 'p1') && pieces.some(l => l.group === 'p2');
    const sig = `${ov.id}|${useSt ? 1 : 0}|${pieces.map(p => `${p.id}:${p.name}:${resolvePieceRole(p)}`).join(',')}`;

    const syncChipStates = () => {
      const rstOvBtn = bar.querySelector('[data-sb-clear-all-pieces]');
      if (rstOvBtn) rstOvBtn.style.display = hasAnyOverride ? 'inline-flex' : 'none';
      const saveBtn = bar.querySelector('[data-sb-save-custom]');
      if (saveBtn) saveBtn.classList.toggle('has-changes', hasPendingSaveChanges);
      for (const l of pieces) {
        const key = `${ov.id}:${l.id}`;
        const inp = bar.querySelector(`input[data-sb-piece-color="${CSS.escape(key)}"]`);
        if (inp && document.activeElement !== inp) inp.value = getCurHex(l);
        const chip = inp?.closest('.co-sb-piece-chip');
        if (chip) {
          const ovVal = pieceOverrides[l.id] || '';
          chip.classList.toggle('is-selected', selectedSbPieceId === l.id);
          chip.classList.toggle('is-overridden', Boolean(ovVal));
          const clrBtn = chip.querySelector('[data-sb-clear-piece]');
          if (clrBtn) clrBtn.style.display = ovVal ? 'inline-flex' : 'none';
        }
      }
    };

    bar.style.display = 'flex';
    // Never destroy active native <input type="color"> popup while user is picking a color!
    if (bar.dataset.coSbSig === sig) {
      syncChipStates();
      return;
    }
    bar.dataset.coSbSig = sig;
    bar.innerHTML = `
      <div class="co-sb-pieces-head">
        <span>🎨 Live Custom Piece Colors</span>
        <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
          ${hasBothSides ? `<button type="button" class="mini-tool-btn" data-sb-copy-p1-p2="${esc(ov.id)}" style="font-size:10px;padding:2px 7px;">🪞 Copy P1 → P2</button>` : ''}
          <button type="button" class="mini-tool-btn" data-sb-clear-all-pieces="${esc(ov.id)}" style="font-size:10px;padding:2px 7px;display:${hasAnyOverride ? 'inline-flex' : 'none'};" title="Revert per-piece live colors back to overlay defaults">↺ Reset Overrides</button>
          <button type="button" class="mini-tool-btn" data-sb-reset-pieces="${esc(ov.id)}" style="font-size:10px;padding:2px 7px;" title="Show raw untinted artwork without editing Studio file">↺ Original Art</button>
          <button type="button" class="mini-tool-btn co-sb-save-btn ${hasPendingSaveChanges ? 'has-changes' : ''}" data-sb-save-custom="${esc(ov.id)}" style="font-size:10px;padding:2px 8px;" title="Save current live colors, positions, and fonts permanently into this Custom Scorebar">💾 Save to Custom</button>
        </div>
      </div>
      <div class="co-sb-pieces-list">
        ${pieces.map(l => {
          const hex = getCurHex(l);
          const ovVal = pieceOverrides[l.id] || '';
          const tag = bindTag[resolvePieceRole(l)] || (l.group === 'p1' ? 'P1' : l.group === 'p2' ? 'P2' : l.group === 'center' ? 'CTR' : '');
          const cleanName = String(l.name || 'Piece').replace(/^[◀️▶️🏆✨🖼️🎨▭\s]+/, '');
          const isSel = selectedSbPieceId === l.id;
          return `
            <div class="co-sb-piece-chip ${isSel ? 'is-selected' : ''} ${ovVal ? 'is-overridden' : ''}" data-sb-piece-id="${esc(l.id)}">
              <label class="co-sb-piece-label" title="Click to recolor only ${esc(cleanName)} live">
                <input type="color" data-sb-piece-color="${esc(ov.id)}:${esc(l.id)}" value="${esc(hex)}" />
                <span>${esc(cleanName)}</span>
                ${tag ? `<small>${tag}</small>` : ''}
              </label>
              <button type="button" class="co-sb-piece-clear" data-sb-clear-piece="${esc(l.id)}" title="Reset this piece color" style="display:${ovVal ? 'inline-flex' : 'none'};">✕</button>
            </div>
          `;
        }).join('')}
      </div>
    `;

    if (!bar.dataset.coSbWired) {
      bar.dataset.coSbWired = '1';

      const applySwatch = (inp, immediate) => {
        const [, lid] = String(inp.dataset.sbPieceColor || '').split(':');
        if (!lid) return;
        const hex = inp.value;
        selectedSbPieceId = lid;
        const nextMap = { ...parsePieceColorOverrides(getState()), [lid]: hex };
        commitPieceColorOverrides(nextMap, immediate);
      };

      bar.addEventListener('input', (e) => {
        if (e.target?.dataset?.sbPieceColor) applySwatch(e.target, false);
      });
      bar.addEventListener('change', (e) => {
        if (e.target?.dataset?.sbPieceColor) applySwatch(e.target, true);
      });
      bar.addEventListener('click', (e) => {
        const saveBtn = e.target.closest('[data-sb-save-custom]');
        if (saveBtn) {
          const ovId = saveBtn.dataset.sbSaveCustom;
          const targetOv = (draft && activeId === ovId) ? draft : overlays.find(o => o.id === ovId);
          if (!targetOv) return;
          if (saveBtn.dataset.armed !== '1') {
            saveBtn.dataset.armed = '1';
            saveBtn.classList.add('is-arming');
            saveBtn.textContent = '✓ Overwrite Custom?';
            clearTimeout(saveBtn._armTimer);
            saveBtn._armTimer = setTimeout(() => {
              if (saveBtn.isConnected) {
                saveBtn.dataset.armed = '0';
                saveBtn.classList.remove('is-arming');
                saveBtn.textContent = '💾 Save to Custom';
              }
            }, 3500);
            return;
          }
          clearTimeout(saveBtn._armTimer);
          saveBtn.dataset.armed = '0';
          saveBtn.classList.remove('is-arming');
          saveBtn.disabled = true;
          saveBtn.textContent = '⏳ Saving...';

          const curState = getState();
          const baker = window.FGC_CUSTOM_OVERLAY?.bakeLiveStateIntoManifest;
          const baked = baker ? baker(targetOv, curState) : clone(targetOv);
          baked.updatedAt = Date.now();

          fetch(`/api/custom-overlays/${encodeURIComponent(ovId)}/update`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ manifest: baked })
          })
            .then(r => r.ok ? r.json() : Promise.reject(new Error('save_failed')))
            .then(data => {
              const savedOv = data?.overlay || baked;
              const idx = overlays.findIndex(o => o.id === ovId);
              if (idx >= 0) overlays[idx] = savedOv;
              if (draft && activeId === ovId) {
                draft = clone(savedOv);
                if (rootHost?.offsetParent) renderStudio();
              }
              hostApi?.onOverlaysChanged?.(overlays);

              const panelRef = window.__FGC_PANEL__;
              const defRef = panelRef?.DEFAULT_STATE_REF;
              if (panelRef?.commitState) {
                panelRef.commitState({
                  layoutPos: defRef?.DEFAULT_LAYOUT_POS ? { ...defRef.DEFAULT_LAYOUT_POS } : {
                    p1WingX: 0, p1WingY: 0, p2WingX: 0, p2WingY: 0, centerX: 0, centerY: 0, p1MpX: 0, p1MpY: 0, p2MpX: 0, p2MpY: 0
                  },
                  tweaks: { offsetY: 0, wingSpread: 0, customPieceColorsJson: '' },
                  eventBar: { offsetX: 0, offsetY: 0 },
                  commentators: { offsetX: 0, offsetY: 0 },
                  style: {
                    customColors: false,
                    centerCustomColors: false,
                    centerOffsetX: 0,
                    centerOffsetY: 0,
                    fontName: 'theme',
                    fontScore: 'theme',
                    italic: 'theme',
                    textShadow: 'broadcast'
                  }
                }, true);
              }
              if (lastSideGridEl && lastSideGridEl.offsetParent) renderSidebarCustomGrid(lastSideGridEl);
              bar.dataset.coSbSig = '';
              renderScorebarsCustomPiecesPalette();
              toast(`💾 Saved changes into "${savedOv.name || 'Custom'}"`);
            })
            .catch(() => {
              toast('⚠️ Could not save changes to Custom Scorebar');
            })
            .finally(() => {
              if (saveBtn.isConnected) {
                saveBtn.disabled = false;
                saveBtn.textContent = '💾 Save to Custom';
              }
            });
          return;
        }
        const clrOne = e.target.closest('[data-sb-clear-piece]');
        if (clrOne) {
          e.preventDefault();
          e.stopPropagation();
          const lid = clrOne.dataset.sbClearPiece;
          const nextMap = { ...parsePieceColorOverrides(getState()) };
          delete nextMap[lid];
          commitPieceColorOverrides(nextMap, true);
          return;
        }
        const clrAll = e.target.closest('[data-sb-clear-all-pieces]');
        if (clrAll) {
          commitPieceColorOverrides({}, true);
          toast('↺ Cleared per-piece color overrides');
          return;
        }
        const rstBtn = e.target.closest('[data-sb-reset-pieces]');
        if (rstBtn) {
          const ovId = rstBtn.dataset.sbResetPieces;
          const targetOv = (draft && activeId === ovId) ? draft : overlays.find(o => o.id === ovId);
          if (!targetOv) return;
          const origMap = {};
          for (const l of (targetOv.layers || [])) {
            if (l.visible !== false && l.type === 'image' && l.asset) origMap[l.id] = 'orig';
          }
          window.__FGC_PANEL__?.commitState?.({
            style: { customColors: false },
            tweaks: { customPieceColorsJson: Object.keys(origMap).length ? JSON.stringify(origMap) : '' }
          }, true);
          toast('↺ Reverted pieces to original artwork colors');
          return;
        }
        const cpBtn = e.target.closest('[data-sb-copy-p1-p2]');
        if (!cpBtn) return;
        const ovId = cpBtn.dataset.sbCopyP1P2;
        const targetOv = (draft && activeId === ovId) ? draft : overlays.find(o => o.id === ovId);
        if (!targetOv) return;
        const curState = getState();
        const nextMap = { ...parsePieceColorOverrides(curState) };
        const stNow = curState.style || {};
        const useStNow = Boolean(stNow.customColors || stNow.enabled) && stNow.fillMode !== 'theme';
        const rcNow = targetOv.reactiveColors || {};
        const p1Layers = (targetOv.layers || []).filter(x =>
          x.visible !== false && x.group === 'p1' && !/matchPoint/i.test(x.condition || '') &&
          ((x.type === 'image' && x.asset) || x.type === 'shape')
        );
        for (const p1L of p1Layers) {
          const p2L = (targetOv.layers || []).find(o =>
            o.id !== p1L.id && o.group === 'p2' && (
              (p1L.pairKey && o.pairKey === p1L.pairKey) ||
              o.id === p1L.id.replace(/_p1(_|$)/i, '_p2$1')
            )
          );
          if (!p2L) continue;
          const inpP1 = bar.querySelector(`input[data-sb-piece-color="${CSS.escape(`${ovId}:${p1L.id}`)}"]`);
          const p1Val = nextMap[p1L.id] || inpP1?.value || (useStNow && stNow.p1Color1) || rcNow.p1 || p1L.tintColor || p1L.bgColor || '';
          if (p1Val) nextMap[p2L.id] = p1Val;
        }
        commitPieceColorOverrides(nextMap, true);
        toast('🪞 Copied P1 piece colors → P2');
      });
    }
  }

  window.FGC_CUSTOM_STUDIO = {
    init(api) {
      hostApi = api;
      rootHost = document.getElementById('custom-studio-mount');
      wireScorebarsGlobalHooks();
      if (rootHost) {
        wireHostEvents();
        renderStudio();
      }
      refreshFromServer();
    },
    getOverlays() { return overlays; },
    setOverlays(list) {
      if (!Array.isArray(list)) return;
      overlays = dedupeOverlays(list);
      if (activeId && !overlays.some(o => o.id === activeId)) selectOverlay(overlays[0]?.id || '');
      else if (!activeId && overlays.length) selectOverlay(overlays[0].id);
      else if (createPromptOpen && rootHost?.offsetParent && document.activeElement?.id !== 'co-new-name') renderStudio();
      else if (draft) renderStageOnly();
      hostApi?.onOverlaysChanged?.(overlays);
      renderScorebarsCustomPiecesPalette();
    },
    onStateUpdate() {
      if (draft && rootHost?.offsetParent && !createPromptOpen) renderStageOnly();
      renderScorebarsCustomPiecesPalette();
      if (lastSideGridEl && lastSideGridEl.offsetParent && sideThumbRenderers.length) {
        const pState = { ...getStudioPreviewState(), style: {}, tweaks: {} };
        for (const item of sideThumbRenderers) {
          const ov = overlays.find(o => o.id === item.ovId);
          if (ov) item.renderer.render(ov, pState, { editorMode: false });
        }
        syncSideThumbScales(lastSideGridEl);
      }
    },
    openOverlay(id) {
      if (id) { createPromptOpen = false; selectOverlay(id); }
      else renderStudio();
    },
    openOverlayLayer(id, layerId) {
      createPromptOpen = false;
      if (id && activeId !== id) selectOverlay(id);
      if (layerId && draft?.layers?.some(l => l.id === layerId)) {
        selectedLayerId = layerId;
        easyStep = 3;
        inspTab = 'layer';
      }
      renderStudio();
    },
    applyExternalLayerMoves(overlayId, moves) {
      if (!overlayId || !Array.isArray(moves) || !moves.length) return;
      const target = (draft && activeId === overlayId) ? draft : overlays.find(o => o.id === overlayId);
      if (!target || !Array.isArray(target.layers)) return;
      for (const mv of moves) {
        const l = target.layers.find(x => x.id === mv.id);
        if (l) { l.x = Math.round(Number(mv.x) || 0); l.y = Math.round(Number(mv.y) || 0); }
      }
      const idx = overlays.findIndex(o => o.id === overlayId);
      if (idx >= 0) overlays[idx] = { ...overlays[idx], ...target, updatedAt: Date.now() };
      hostApi?.onOverlaysChanged?.(overlays);
      if (draft && activeId === overlayId && rootHost?.offsetParent) renderStageOnly();
      fetch(`/api/custom-overlays/${encodeURIComponent(overlayId)}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ manifest: target })
      }).then(r => r.ok ? r.json() : null).then(d => {
        if (d?.overlay) {
          const i2 = overlays.findIndex(o => o.id === overlayId);
          if (i2 >= 0) overlays[i2] = d.overlay;
          if (draft && activeId === overlayId) draft.updatedAt = d.overlay.updatedAt;
          hostApi?.onOverlaysChanged?.(overlays);
        }
      }).catch(() => {});
    },
    renderSidebarCustomGrid
  };
})();
