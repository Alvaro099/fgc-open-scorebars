/**
 * FGC Open Scorebars — 6 Distinct Broadcast Designs for TEAM BATTLE MODE
 * Shared across index.html (Scorebar Team Battle), vs.html (VS Splash Team Battle), and panel.html.
 * Zero dependencies, 100% offline.
 */
(function (global) {
  'use strict';

  const TB_DESIGNS = [
    /* =========================================================================
       A. NATIONAL SHOWDOWN (International / Country Team Battles)
       ========================================================================= */
    {
      id: 'tb-national-showdown',
      name: '★ National Showdown Pro',
      cat: 'national',
      tier: 'EPIC',
      arch: 'national-showdown',
      lightBg: false,
      font: 'Russo One',
      bg: 'radial-gradient(circle at 50% 18%, #162447 0%, #090e1d 60%, #04060d 100%)',
      surface: 'rgba(10, 16, 32, 0.92)',
      border: 'rgba(250, 204, 21, 0.55)',
      accent: '#facc15',
      text: '#ffffff',
      muted: '#94a3b8',
      swatch: 'linear-gradient(125deg,#dc2626 0%,#0f172a 48%,#facc15 50%,#0f172a 52%,#2563eb 100%)',
      desc: 'International flagship aesthetic: giant diagonal flag backdrop ribbons, metallic Olympic gold center crest, and crisp broadcast team scoreboard.'
    },
    {
      id: 'tb-world-cup-gold',
      name: '★ World Cup Obsidian & Gold',
      cat: 'national',
      tier: 'EPIC',
      arch: 'world-cup-gold',
      lightBg: false,
      font: 'Oswald',
      bg: 'radial-gradient(circle at 50% 25%, #241b0b 0%, #0a0b10 62%, #050508 100%)',
      surface: 'rgba(13, 14, 20, 0.95)',
      border: 'rgba(234, 179, 8, 0.65)',
      accent: '#f5d273',
      text: '#ffffff',
      muted: '#fde68a',
      swatch: 'linear-gradient(125deg,#12100b,#f5d273 50%,#1c1917)',
      desc: 'Prestige championship monolith in obsidian & liquid gold: beveled octagonal score core, trophy crest medallions, and gold shimmer rails.'
    },

    /* =========================================================================
       B. REGIONAL CLASH (Autonomous Regions / States / Territories)
       ========================================================================= */
    {
      id: 'tb-regional-clash',
      name: '★ Regional Clash Slash',
      cat: 'regional',
      tier: 'EPIC',
      arch: 'regional-clash',
      lightBg: false,
      font: 'Barlow Condensed',
      bg: 'linear-gradient(135deg, #0b1814 0%, #0d1220 50%, #190d16 100%)',
      surface: 'rgba(12, 18, 28, 0.92)',
      border: 'rgba(56, 189, 248, 0.55)',
      accent: '#38bdf8',
      text: '#ffffff',
      muted: '#cbd5e1',
      swatch: 'linear-gradient(118deg,#15803d 0%,#0f172a 48%,#38bdf8 50%,#0f172a 52%,#059669 100%)',
      desc: 'High-energy territorial rivalry: slanted chevron slash divider, heraldic regional crests, dual territorial color rails, and aggressive italic headers.'
    },
    {
      id: 'tb-autonomy-derby',
      name: '★ Regional Derby Editorial Light',
      cat: 'regional',
      tier: 'PRO',
      arch: 'autonomy-derby',
      lightBg: true,
      font: 'Anton',
      bg: 'linear-gradient(155deg, #ffffff 0%, #f1f5f9 55%, #e2e8f0 100%)',
      surface: 'rgba(255, 255, 255, 0.96)',
      border: '#0f172a',
      accent: '#dc2626',
      text: '#0f172a',
      muted: '#475569',
      swatch: 'linear-gradient(125deg,#ffffff 46%,#0f172a 48%,#dc2626 52%,#e2e8f0 100%)',
      desc: 'Swiss-editorial light broadcast poster: ultra-crisp white arena with bold territorial ink blocks, high-contrast plates, and clean typography.'
    },

    /* =========================================================================
       C. COMMUNITY / CREW BATTLE (Clubs, Esports Orgs, Local Crews)
       ========================================================================= */
    {
      id: 'tb-crew-battle-neon',
      name: '★ Crew Battle Cyber Neon',
      cat: 'crew',
      tier: 'EPIC',
      arch: 'crew-neon',
      lightBg: false,
      font: 'Orbitron',
      bg: 'radial-gradient(circle at 20% 30%, #0d2438 0%, #090b16 50%, #240d2e 100%)',
      surface: 'rgba(11, 14, 28, 0.86)',
      border: 'rgba(34, 211, 238, 0.65)',
      accent: '#22d3ee',
      text: '#ffffff',
      muted: '#a5f3fc',
      swatch: 'linear-gradient(125deg,#06b6d4,#0f172a 48%,#ec4899)',
      desc: 'Underground esports & crew war aesthetic: dual-neon club rails, cyber tech-notched custom logo plaques, and frosted dark glass roster cards.'
    },
    {
      id: 'tb-arcade-club-clash',
      name: '★ Arcade Club Marquee',
      cat: 'crew',
      tier: 'PRO',
      arch: 'arcade-club',
      lightBg: false,
      font: 'Black Ops One',
      bg: 'linear-gradient(160deg, #1b1307 0%, #0b0c12 55%, #160a14 100%)',
      surface: 'rgba(16, 17, 25, 0.95)',
      border: '#facc15',
      accent: '#facc15',
      text: '#ffffff',
      muted: '#fde047',
      swatch: 'linear-gradient(125deg,#facc15 0%,#111827 50%,#ef4444 100%)',
      desc: 'Classic fighting-game arcade cabinet crew war: notched marquee header, bold ink shadows, oversized club badges, and punchy arcade counters.'
    }
  ];

  const TB_DESIGN_MAP = Object.create(null);
  for (const d of TB_DESIGNS) TB_DESIGN_MAP[d.id] = d;

  const TB_DEFAULT_TEXT_ITEM = {
    font: 'theme', size: 100, weight: 'theme', color: '', align: 'theme', letterSpacing: -1, offsetX: 0, offsetY: 0
  };
  const TB_DEFAULT_STYLE = {
    design: 'tb-national-showdown',
    syncedVsDesign: '',
    vsSubMode: 'overview',
    scorebarVisible: true,
    scorebarLayout: 'broadcast-bar',
    scorebarThemeMode: 'match-scorebar',
    scorebarAnchor: 'bottom-center',
    scorebarPosition: 'bottom-strip',
    scorebarShiftHud: false,
    scorebarOffsetX: 0,
    scorebarOffsetY: 0,
    scorebarSize: 100,
    scorebarWidth: 0,
    scorebarHeight: 0,
    scorebarPadX: 16,
    scorebarGap: 8,
    scorebarSplitGap: 48,
    scorebarScoreSize: 100,
    scorebarNameSize: 100,
    scorebarFont: 'theme',
    scorebarFontWeight: '800',
    scorebarItalic: false,
    scorebarUppercase: true,
    scorebarAlign: 'spread',
    scorebarStyle: 'theme',
    scorebarShape: 'theme',
    scorebarBorder: 'theme',
    scorebarBorderW: -1,
    scorebarRadius: -1,
    scorebarShadow: 'broadcast',
    scorebarOpacity: 96,
    scorebarBlur: 12,
    scorebarBgColor: '',
    scorebarBgColor2: '',
    scorebarBorderColor: '',
    scorebarTextColor: '',
    scorebarAccentColor: '',
    scorebarShowNames: true,
    scorebarShowAbbr: false,
    scorebarShowEmblem: true,
    scorebarShowCenter: true,
    scorebarShowSubtag: false,
    scorebarShowRound: false,
    scorebarShowProgress: true,
    scorebarEntryAnim: 'slide',
    scorebarAnim: 'pop-flash',
    mpVisible: true,
    mpShowOnVs: true,
    mpText: 'MATCH POINT',
    mpColor: '#ef4444',
    mpTextColor: '#ffffff',
    mpFont: 'theme',
    mpPos: 'side',
    mpSize: 100,
    mpAnim: 'pulse',
    flagBgEnabled: false,
    flagBgLayout: 'split-fade',
    flagBgAnim: 'fade-both',
    flagBgMinOpacity: 16,
    flagBgMaxOpacity: 52,
    flagBgFadeInSec: 2.5,
    flagBgFadeOutSec: 2.5,
    flagBgHoldSec: 2.0,
    flagBgSpeed: 1,
    flagBgASource: 'auto',
    flagBgACustomUrl: '',
    flagBgAPosX: 0,
    flagBgAPosY: 0,
    flagBgAScale: 100,
    flagBgAOpacity: 100,
    flagBgABlur: 2,
    flagBgAAnim: 'inherit',
    flagBgBSource: 'auto',
    flagBgBCustomUrl: '',
    flagBgBPosX: 0,
    flagBgBPosY: 0,
    flagBgBScale: 100,
    flagBgBOpacity: 100,
    flagBgBBlur: 2,
    flagBgBAnim: 'inherit',
    vsBoardLayout: 'columns',
    vsBoardCols: 1,
    vsCardSize: 100,
    vsCardWidth: 100,
    vsCardHeight: 0,
    vsCardPad: 10,
    vsCardGap: 10,
    vsCardAlign: 'left',
    vsCardRotate: 0,
    vsCardShape: 'theme',
    vsHeaderShape: 'theme',
    vsScoreShape: 'theme',
    vsBorderWidth: 2,
    vsBorderRadius: -1,
    vsSurfaceOpacity: 92,
    vsSurfaceBg: '',
    vsBorderColor: '',
    vsTextColor: '',
    vsMutedColor: '',
    vsHeaderBg: '',
    vsScoreBoxBg: '',
    vsUseTeamColors: true,
    vsPattern: 'theme',
    vsPatternOpacity: 100,
    vsShowAvatars: true,
    vsShowChars: true,
    vsShowFlags: true,
    vsShowTeamScore: true,
    vsShowRosterCount: true,
    vsShowPlayerStatus: true,
    vsScorePos: 'center',
    vsEmblemText: 'VS',
    vsBgMode: 'theme',
    vsBg1: '#0b1224',
    vsBg2: '#05070e',
    vsAccent: '',
    vsFont: 'theme',
    vsEntryAnim: 'slam-split',
    amStageLayout: 'arena-card',
    amShowTopBar: true,
    amShowHeroStrip: true,
    amShowNextBar: true,
    amShowWatermark: true,
    amWatermarkOpacity: 8,
    amCenterWidth: 250,
    amGlobalZoom: 100,
    amCharIdle: 'none',
    amCharShadow: 70,
    amPortraitMode: 'char',
    amP1Zoom: 100,
    amP1X: 0,
    amP1Y: 0,
    amP1Flip: false,
    amP1CustomArt: '',
    amP2Zoom: 100,
    amP2X: 0,
    amP2Y: 0,
    amP2Flip: true,
    amP2CustomArt: '',
    amPlateStyle: 'broadcast',
    amPlateScale: 100,
    amPlateWidth: 660,
    amPlateOpacity: 92,
    amPlateRadius: 16,
    amPlateBottom: 28,
    amPlateBg: '',
    amPlateText: '',
    amPlateBorder: '',
    amPlateAccent: '',
    amPlateFlagBg: 'off',
    amShowFtScore: true,
    amShowTeamTag: true,
    amShowCharName: true,
    amVsStyle: 'column',
    amVsScale: 100,
    amVsBg: '',
    amVsColor: '',
    amShowRoundPill: true,
    amShowFormatMeta: true,
    vsElemPos: {
      header: { x: 0, y: 0, scale: 100 },
      hero: { x: 0, y: 0, scale: 100 },
      score: { x: 0, y: 0, scale: 100 },
      teamA: { x: 0, y: 0, scale: 100 },
      teamB: { x: 0, y: 0, scale: 100 },
      cardsA: { x: 0, y: 0, scale: 100 },
      cardsB: { x: 0, y: 0, scale: 100 },
      footer: { x: 0, y: 0, scale: 100 },
      amPlateA: { x: 0, y: 0, scale: 100 },
      amPlateB: { x: 0, y: 0, scale: 100 },
      amVs: { x: 0, y: 0, scale: 100 }
    },
    textCfg: {
      teamA: { ...TB_DEFAULT_TEXT_ITEM },
      teamB: { ...TB_DEFAULT_TEXT_ITEM },
      players: { ...TB_DEFAULT_TEXT_ITEM },
      scores: { ...TB_DEFAULT_TEXT_ITEM },
      header: { ...TB_DEFAULT_TEXT_ITEM },
      vs: { ...TB_DEFAULT_TEXT_ITEM }
    }
  };

  /**
   * Adapts ANY of the 54 built-in VS Splash Designs (from vs-designs.js) into a
   * full Team Battle visual theme token object so every existing VS preset works
   * seamlessly in Team Battle Mode (both VS Splash and Scorebar Banner)!
   */
  function adaptVsDesignToTeamBattle(vsDesign) {
    if (!vsDesign) return TB_DESIGNS[0];
    const isLight = Boolean(vsDesign.lightBg);
    const pickHex = (cssStr, fb) => {
      const m = String(cssStr || '').match(/#[0-9a-fA-F]{6}/);
      return m ? m[0] : fb;
    };
    const bgL = pickHex(vsDesign.bgLeft, vsDesign.p1 || '#1e293b');
    const bgR = pickHex(vsDesign.bgRight, vsDesign.p2 || '#0f172a');
    const baseDark = isLight ? '#f8fafc' : '#080b14';
    const bg = (vsDesign.bgLeft && vsDesign.bgLeft === vsDesign.bgRight && vsDesign.bgLeft.includes('gradient'))
      ? vsDesign.bgLeft
      : `linear-gradient(112deg, ${bgL} 0%, ${baseDark} 46%, ${baseDark} 54%, ${bgR} 100%)`;

    // Map VS plate/frame geometry onto a natural Team Battle architecture
    let arch = 'national-showdown';
    if (isLight) arch = 'autonomy-derby';
    else if (vsDesign.frame === 'arcade-teeth' || vsDesign.plate === 'arcade-box') arch = 'arcade-club';
    else if (vsDesign.frame === 'neon-tube' || vsDesign.frame === 'dual-neon' || vsDesign.frame === 'cyber-corners') arch = 'crew-neon';
    else if (vsDesign.frame === 'double-gold' || vsDesign.plate === 'luxury-thin') arch = 'world-cup-gold';
    else if (vsDesign.plate === 'diag-slash' || vsDesign.plate === 'esports-skew') arch = 'regional-clash';

    return {
      id: `sync:${vsDesign.id}`,
      vsDesignId: vsDesign.id,
      name: `⚔️ ${vsDesign.name}`,
      cat: 'synced-vs',
      arch,
      lightBg: isLight,
      font: vsDesign.font || 'Russo One',
      bg,
      surface: isLight ? 'rgba(255, 255, 255, 0.94)' : (vsDesign.plateBg || 'rgba(10, 14, 26, 0.92)'),
      border: vsDesign.frameAccent || vsDesign.accent || (isLight ? '#0f172a' : '#facc15'),
      accent: vsDesign.accent || '#facc15',
      text: isLight ? '#0f172a' : (vsDesign.plateText || '#ffffff'),
      muted: isLight ? '#475569' : '#cbd5e1',
      p1: vsDesign.p1 || bgL,
      p2: vsDesign.p2 || bgR,
      headerBg: vsDesign.headerBg || (isLight ? '#ffffff' : '#0a0c13'),
      headerText: vsDesign.headerText || (isLight ? '#0f172a' : '#ffffff')
    };
  }

  function resolveTeamBattleTheme(tbStyle, fallbackVsDesignId) {
    const st = { ...TB_DEFAULT_STYLE, ...(tbStyle || {}) };
    if (st.design === 'sync-vs') {
      const vsMap = global.FGC_VS_DESIGN_MAP || {};
      const targetId = st.syncedVsDesign || fallbackVsDesignId || '';
      const vsObj = vsMap[targetId] || (global.FGC_VS_DESIGNS && global.FGC_VS_DESIGNS[0]) || null;
      return adaptVsDesignToTeamBattle(vsObj);
    }
    return TB_DESIGN_MAP[st.design] || TB_DESIGNS[0];
  }

  global.FGC_TB_DESIGNS = TB_DESIGNS;
  global.FGC_TB_DESIGN_MAP = TB_DESIGN_MAP;
  global.FGC_TB_DEFAULT_STYLE = TB_DEFAULT_STYLE;
  global.FGC_TB_RESOLVE_THEME = resolveTeamBattleTheme;
})(typeof window !== 'undefined' ? window : globalThis);
