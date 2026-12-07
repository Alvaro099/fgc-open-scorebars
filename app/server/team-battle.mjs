/**
 * FGC Open Scorebars — Shared Team Battle Engine & Persistent Store (0 dependencies)
 *
 * Single source of truth shared between Scorebar and VS Splash:
 *   - Persisted atomically in data/team-battle.json (Layer 1 — NEVER auto-mutates OBS state.json!)
 *   - Strictly separates Collective Team Score (derived deterministically from history[] by stable matchId)
 *     from Individual Match FT Score (currentMatch.scoreA / scoreB).
 *   - Idempotent result recording (re-submitting / refreshing / editing a matchId NEVER double-counts!).
 *   - Supports uneven rosters, reserves/substitutions, manual or sequential matchup selection,
 *     history correction, and explicit OBS publishing for Scorebar and/or VS Splash.
 */

import fs from 'node:fs';
import path from 'node:path';

export const TEAM_TYPES = ['national', 'regional', 'community', 'club', 'crew', 'custom'];
export const EMBLEM_MODES = ['auto', 'flag', 'region', 'logo', 'both', 'none'];
export const PLAYER_ROLES = ['starter', 'sub'];
export const PLAYER_STATUSES = ['ready', 'active', 'won', 'eliminated', 'subbed'];

export const DEFAULT_TB_ELEM_POS = {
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
};

export const DEFAULT_TB_TEXT_ITEM = {
  font: 'theme',
  size: 100,
  weight: 'theme',
  color: '',
  align: 'theme',
  letterSpacing: -1,
  offsetX: 0,
  offsetY: 0
};

export const DEFAULT_TB_TEXT_CFG = {
  teamA: { ...DEFAULT_TB_TEXT_ITEM },
  teamB: { ...DEFAULT_TB_TEXT_ITEM },
  players: { ...DEFAULT_TB_TEXT_ITEM },
  scores: { ...DEFAULT_TB_TEXT_ITEM },
  header: { ...DEFAULT_TB_TEXT_ITEM },
  vs: { ...DEFAULT_TB_TEXT_ITEM }
};

export const DEFAULT_TB_STYLE = {
  design: 'tb-national-showdown',     // 'sync-vs' (adapts ANY of the 48 VS Designs!) | 'tb-*' (6 dedicated)
  syncedVsDesign: '',                 // When design === 'sync-vs', optional explicit VS design id ('' = follow active state.vs.design)
  vsSubMode: 'overview',              // 'overview' | 'active-match'
  // Independent Scorebar Team Battle Scoreboard customization
  scorebarVisible: true,              // Show / Hide collective plaque independently without deleting Team Battle data!
  scorebarLayout: 'broadcast-bar',    // 'broadcast-bar' | 'blade-wings' | 'compact-pill' | 'split-corners' | 'stacked-card' | 'minimal-ticker'
  scorebarThemeMode: 'match-scorebar',// 'match-scorebar' (auto-harmonizes with active Scorebar!) | 'tb-design' | 'custom'
  scorebarAnchor: 'bottom-center',    // 9-point screen map: top/mid/bottom × left/center/right
  scorebarPosition: 'bottom-strip',   // Legacy alias kept compatible
  scorebarShiftHud: false,            // Optional: shift individual scorebar down ONLY if anchored at top-center
  scorebarOffsetX: 0,                 // -900..+900 px (manual or drag-and-drop)
  scorebarOffsetY: 0,                 // -960..+960 px (manual or drag-and-drop)
  scorebarSize: 100,                  // 60..160 % scale
  scorebarWidth: 0,                   // 0 = auto | 300..1860 px
  scorebarHeight: 0,                  // 0 = auto (never clips text!) | 34..120 px
  scorebarPadX: 16,                   // 6..36 px
  scorebarGap: 8,                     // 0..44 px
  scorebarSplitGap: 48,               // 12..600 px (spacing between Twin Badges in split-corners layout)
  scorebarScoreSize: 100,             // 70..180 %
  scorebarNameSize: 100,              // 70..160 %
  scorebarFont: 'theme',              // Global Custom PC Fonts compatible!
  scorebarFontWeight: '800',          // '400' | '600' | '700' | '800' | '900'
  scorebarItalic: false,
  scorebarUppercase: true,
  scorebarAlign: 'spread',            // 'spread' | 'compact' | 'center'
  scorebarStyle: 'theme',             // 'theme' | 'solid' | 'gradient' | 'glass' | 'metallic'
  scorebarShape: 'theme',             // 'theme' | 'rounded' | 'sharp' | 'chamfer' | 'pill' | 'skew'
  scorebarBorder: 'theme',            // 'theme' | 'thin' | 'bold' | 'neon' | 'none'
  scorebarBorderW: -1,                // -1 = auto | 0..6 px
  scorebarRadius: -1,                 // -1 = auto | 0..36 px
  scorebarShadow: 'broadcast',        // 'broadcast' | 'soft' | 'hard' | 'neon' | 'none'
  scorebarOpacity: 96,                // 15..100 %
  scorebarBlur: 12,                   // 0..24 px backdrop glass blur
  scorebarBgColor: '',                // '' = auto | custom hex 1
  scorebarBgColor2: '',               // '' = auto | custom hex 2 (gradient)
  scorebarBorderColor: '',            // '' = auto | custom hex
  scorebarTextColor: '',              // '' = auto | custom hex
  scorebarAccentColor: '',            // '' = auto | custom hex
  scorebarShowNames: true,
  scorebarShowAbbr: false,
  scorebarShowEmblem: true,
  scorebarShowCenter: true,
  scorebarShowSubtag: false,          // Clean by default (no redundant 'TEAM SCORE' line!)
  scorebarShowRound: false,           // Individual Scorebar already shows MATCH/FT — optional!
  scorebarShowProgress: true,
  scorebarEntryAnim: 'slide',         // 'slide' | 'fade' | 'zoom' | 'none'
  scorebarAnim: 'pop-flash',          // 'pop-flash' | 'slam' | 'glow' | 'none'
  // Team Match Point Visual Styling (Scorebar + VS Splash)
  mpVisible: true,
  mpShowOnVs: true,
  mpText: 'MATCH POINT',
  mpColor: '#ef4444',
  mpTextColor: '#ffffff',
  mpFont: 'theme',
  mpPos: 'side',                      // 'side' | 'below' | 'badge'
  mpSize: 100,                        // 75..145 %
  mpAnim: 'pulse',                    // 'pulse' | 'glow' | 'slide' | 'none'
  // VS Splash Team Battle — Team Flag Backdrop (Animated Dual Flags / Emblems)
  flagBgEnabled: false,
  flagBgLayout: 'split-fade',         // 'split-fade' | 'center-blend' | 'split-divider' | 'behind-rosters' | 'color-wash'
  flagBgAnim: 'fade-both',            // 'fade-both' | 'fade-in' | 'fade-out' | 'static' | 'off'
  flagBgMinOpacity: 16,               // 0..80 %
  flagBgMaxOpacity: 52,               // 10..100 %
  flagBgFadeInSec: 2.5,               // 0.3..12 s
  flagBgFadeOutSec: 2.5,              // 0.3..12 s
  flagBgHoldSec: 2.0,                 // 0..10 s
  flagBgSpeed: 1,                     // 0.3..3.0 x
  flagBgASource: 'auto',              // 'auto' | 'flag' | 'region' | 'logo' | 'custom' | 'none'
  flagBgACustomUrl: '',
  flagBgAPosX: 0,                     // -50..50 % (0 = centered in left half)
  flagBgAPosY: 0,                     // -50..50 % (0 = vertically centered)
  flagBgAScale: 100,                  // 50..220 %
  flagBgAOpacity: 100,                // 0..100 % intensity multiplier
  flagBgABlur: 2,                     // 0..24 px
  flagBgAAnim: 'inherit',             // 'inherit' | 'fade-both' | 'fade-in' | 'fade-out' | 'static' | 'off'
  flagBgBSource: 'auto',
  flagBgBCustomUrl: '',
  flagBgBPosX: 0,                     // -50..50 % (0 = centered in right half)
  flagBgBPosY: 0,                     // -50..50 % (0 = vertically centered)
  flagBgBScale: 100,                  // 50..220 %
  flagBgBOpacity: 100,
  flagBgBBlur: 2,
  flagBgBAnim: 'inherit',
  // VS Splash Team Battle — Card Scale, Individual Geometry & Typography
  vsBoardLayout: 'columns',           // 'columns' | 'compact-grid' | 'split-tower'
  vsBoardCols: 1,                     // 1 | 2
  vsCardSize: 100,                    // 65..150 % (scales actual card height, padding, art & text!)
  vsCardWidth: 100,                   // 55..100 %
  vsCardHeight: 0,                    // 0 = auto | 52..165 px
  vsCardPad: 10,                      // 4..24 px
  vsCardGap: 10,                      // 4..28 px
  vsCardAlign: 'left',                // 'left' | 'center' | 'right'
  vsCardRotate: 0,                    // -6..+6 deg
  vsCardShape: 'theme',               // 'theme' | 'rounded' | 'sharp' | 'chamfer' | 'skew' | 'pill' | 'comic'
  vsHeaderShape: 'theme',             // 'theme' | 'rounded' | 'sharp' | 'chamfer' | 'trapezoid' | 'minimal'
  vsScoreShape: 'theme',              // 'theme' | 'rounded' | 'sharp' | 'hex' | 'circle' | 'skew'
  vsBorderWidth: 2,                   // 0..6 px
  vsBorderRadius: -1,                 // -1 = auto | 0..28 px
  vsSurfaceOpacity: 92,               // 25..100 %
  vsSurfaceBg: '',                    // '' = auto from design/VS preset | custom hex
  vsBorderColor: '',                  // '' = auto from design/VS preset | custom hex
  vsTextColor: '',                    // '' = auto contrast | custom hex
  vsMutedColor: '',                   // '' = auto | custom hex
  vsHeaderBg: '',                     // '' = auto | custom hex
  vsScoreBoxBg: '',                   // '' = auto | custom hex
  vsUseTeamColors: true,              // true = use Team A/B colors for washes & score pills; false = inherit active VS Design P1/P2 colors
  vsPattern: 'theme',                 // 'theme' | 'diagonal' | 'grid' | 'dots' | 'hex' | 'none'
  vsPatternOpacity: 100,              // 0..100 %
  vsShowAvatars: true,
  vsShowChars: true,
  vsShowFlags: true,
  vsShowTeamScore: true,
  vsShowRosterCount: true,
  vsShowPlayerStatus: true,
  vsScorePos: 'center',               // 'center' | 'top' | 'header'
  vsEmblemText: 'VS',
  vsBgMode: 'theme',                  // 'theme' | 'team-gradient' | 'custom' | 'transparent'
  vsBg1: '#0b1224',
  vsBg2: '#05070e',
  vsAccent: '',                       // '' = follow active design/VS preset | custom hex
  vsFont: 'theme',
  vsEntryAnim: 'slam-split',          // 'slam-split' | 'curtain' | 'zoom-burst' | 'fade'
  // Active Match Full Studio Customization (1v1 VS Splash Parity!)
  amStageLayout: 'arena-card',        // 'arena-card' | 'full-bleed' | 'diagonal-clash'
  amShowTopBar: true,
  amShowHeroStrip: true,
  amShowNextBar: true,
  amShowWatermark: true,
  amWatermarkOpacity: 8,              // 0..40 %
  amCenterWidth: 250,                 // 140..380 px
  amGlobalZoom: 100,                  // 50..260 % (general zoom multiplier / linked control)
  amCharIdle: 'none',                 // 'none' | 'breathe' | 'float'
  amCharShadow: 70,                   // 0..100 %
  amPortraitMode: 'char',             // 'char' | 'avatar-fallback' | 'avatar' | 'custom'
  amP1Zoom: 100,                      // 40..260 %
  amP1X: 0,                           // -450..450 px
  amP1Y: 0,                           // -360..360 px
  amP1Flip: false,
  amP1CustomArt: '',
  amP2Zoom: 100,                      // 40..260 %
  amP2X: 0,                           // -450..450 px
  amP2Y: 0,                           // -360..360 px
  amP2Flip: true,
  amP2CustomArt: '',
  amPlateStyle: 'broadcast',          // 'broadcast' | 'blade' | 'glass' | 'minimal' | 'arcade' | 'none'
  amPlateScale: 100,                  // 65..145 %
  amPlateWidth: 660,                  // 360..820 px
  amPlateOpacity: 92,                 // 20..100 %
  amPlateRadius: 16,                  // 0..32 px
  amPlateBottom: 28,                  // 0..340 px
  amPlateBg: '',                      // '' = auto dark/theme contrast
  amPlateText: '',                    // '' = auto
  amPlateBorder: '',                  // '' = auto
  amPlateAccent: '',                  // '' = auto
  amPlateFlagBg: 'off',               // 'off' | 'fade' | 'full'
  amShowFtScore: true,
  amShowTeamTag: true,
  amShowCharName: true,
  amVsStyle: 'column',                // 'column' | 'floating' | 'slash' | 'minimal' | 'none'
  amVsScale: 100,                     // 60..165 %
  amVsBg: '',                         // '' = auto
  amVsColor: '',                      // '' = auto
  amShowRoundPill: true,
  amShowFormatMeta: true,
  vsElemPos: structuredClone(DEFAULT_TB_ELEM_POS),
  textCfg: structuredClone(DEFAULT_TB_TEXT_CFG)
};

function makeId(prefix = 'tb') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function clampNum(v, lo, hi, fb) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fb;
  return Math.max(lo, Math.min(hi, n));
}

function cleanStr(v, maxLen = 80, fb = '') {
  const s = v === undefined || v === null ? fb : String(v);
  return s.trim().slice(0, maxLen);
}

function cleanHex(v, fb) {
  const s = String(v || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fb;
}

export function createDefaultTeamBattle(preset = 'esp-fra') {
  const now = Date.now();
  if (preset === 'and-ext') {
    return recomputeTeamBattle({
      schemaVersion: 1,
      id: makeId('tb'),
      title: 'REGIONAL CLASH',
      subtitle: 'ANDALUCÍA VS EXTREMADURA · 3v3',
      status: 'not_started',
      manuallyCompleted: false,
      rules: {
        matchFormat: 'FT3',
        pointsPerWin: 1,
        targetScore: 3,
        maxMatches: 5,
        autoAdvanceRoster: true
      },
      teamA: {
        id: 'teamA',
        name: 'TEAM ANDALUCÍA',
        abbr: 'AND',
        type: 'regional',
        flag: 'ES',
        region: 'ES-AN',
        logoUrl: '',
        emblemMode: 'region',
        color1: '#15803d',
        color2: '#ffffff',
        roster: [
          { id: 'pa_1', name: 'SOLARIS', sponsor: 'SUR', flag: 'ES', region: 'ES-AN', character: 'Jin Kazama', avatar: '', role: 'starter', status: 'active', order: 0 },
          { id: 'pa_2', name: 'ALCAZAR', sponsor: 'SEV', flag: 'ES', region: 'ES-AN', character: 'Reina', avatar: '', role: 'starter', status: 'ready', order: 1 },
          { id: 'pa_3', name: 'VORTEX', sponsor: 'MLG', flag: 'ES', region: 'ES-AN', character: 'Bryan Fury', avatar: '', role: 'starter', status: 'ready', order: 2 }
        ]
      },
      teamB: {
        id: 'teamB',
        name: 'TEAM EXTREMADURA',
        abbr: 'EXT',
        type: 'regional',
        flag: 'ES',
        region: 'ES-EX',
        logoUrl: '',
        emblemMode: 'region',
        color1: '#059669',
        color2: '#111827',
        roster: [
          { id: 'pb_1', name: 'LUSITANO', sponsor: 'BAD', flag: 'ES', region: 'ES-EX', character: 'Kazuya Mishima', avatar: '', role: 'starter', status: 'active', order: 0 },
          { id: 'pb_2', name: 'MERIDA_K', sponsor: 'CAC', flag: 'ES', region: 'ES-EX', character: 'King', avatar: '', role: 'starter', status: 'ready', order: 1 },
          { id: 'pb_3', name: 'SIERRA_X', sponsor: 'EXT', flag: 'ES', region: 'ES-EX', character: 'Dragunov', avatar: '', role: 'starter', status: 'ready', order: 2 }
        ]
      },
      currentMatch: {
        matchId: 'm_1',
        matchNumber: 1,
        playerAId: 'pa_1',
        playerBId: 'pb_1',
        scoreA: 0,
        scoreB: 0,
        format: 'FT3',
        pointsValue: 1,
        roundLabel: 'MATCH 1',
        state: 'pending'
      },
      history: [],
      style: { ...DEFAULT_TB_STYLE, design: 'tb-regional-clash' },
      updatedAt: now
    });
  }

  if (preset === 'crew-battle') {
    return recomputeTeamBattle({
      schemaVersion: 1,
      id: makeId('tb'),
      title: 'COMMUNITY CREW BATTLE',
      subtitle: '5v5 CLUB EXHIBITION',
      status: 'not_started',
      manuallyCompleted: false,
      rules: {
        matchFormat: 'FT2',
        pointsPerWin: 1,
        targetScore: 5,
        maxMatches: 9,
        autoAdvanceRoster: true
      },
      teamA: {
        id: 'teamA',
        name: 'CYBER DRAGONS',
        abbr: 'CDR',
        type: 'crew',
        flag: '',
        region: '',
        logoUrl: '',
        emblemMode: 'logo',
        color1: '#06b6d4',
        color2: '#3b82f6',
        roster: [
          { id: 'pa_1', name: 'KAZE_PRO', sponsor: 'CDR', flag: 'JP', region: '', character: 'Lars', avatar: '', role: 'starter', status: 'active', order: 0 },
          { id: 'pa_2', name: 'NEON_FIST', sponsor: 'CDR', flag: 'US', region: '', character: 'Steve', avatar: '', role: 'starter', status: 'ready', order: 1 },
          { id: 'pa_3', name: 'ZERO_FRAME', sponsor: 'CDR', flag: 'ES', region: '', character: 'Lee Chaolan', avatar: '', role: 'starter', status: 'ready', order: 2 },
          { id: 'pa_4', name: 'BYTE_STRIKE', sponsor: 'CDR', flag: 'GB', region: '', character: 'Victor', avatar: '', role: 'starter', status: 'ready', order: 3 },
          { id: 'pa_5', name: 'NOVA_ARC', sponsor: 'CDR', flag: 'DE', region: '', character: 'Jun Kazama', avatar: '', role: 'starter', status: 'ready', order: 4 }
        ]
      },
      teamB: {
        id: 'teamB',
        name: 'CRIMSON SYNDICATE',
        abbr: 'SYN',
        type: 'club',
        flag: '',
        region: '',
        logoUrl: '',
        emblemMode: 'logo',
        color1: '#f43f5e',
        color2: '#a855f7',
        roster: [
          { id: 'pb_1', name: 'RAVEN_X', sponsor: 'SYN', flag: 'FR', region: '', character: 'Devil Jin', avatar: '', role: 'starter', status: 'active', order: 0 },
          { id: 'pb_2', name: 'BLOOD_MOON', sponsor: 'SYN', flag: 'KR', region: '', character: 'Nina Williams', avatar: '', role: 'starter', status: 'ready', order: 1 },
          { id: 'pb_3', name: 'IRON_WRATH', sponsor: 'SYN', flag: 'PK', region: '', character: 'King', avatar: '', role: 'starter', status: 'ready', order: 2 },
          { id: 'pb_4', name: 'VIPER_S', sponsor: 'SYN', flag: 'BR', region: '', character: 'Azucena', avatar: '', role: 'starter', status: 'ready', order: 3 },
          { id: 'pb_5', name: 'OMEGA_Z', sponsor: 'SYN', flag: 'IT', region: '', character: 'Heihachi', avatar: '', role: 'starter', status: 'ready', order: 4 }
        ]
      },
      currentMatch: {
        matchId: 'm_1',
        matchNumber: 1,
        playerAId: 'pa_1',
        playerBId: 'pb_1',
        scoreA: 0,
        scoreB: 0,
        format: 'FT2',
        pointsValue: 1,
        roundLabel: 'MATCH 1',
        state: 'pending'
      },
      history: [],
      style: { ...DEFAULT_TB_STYLE, design: 'tb-crew-battle-neon' },
      updatedAt: now
    });
  }

  // Default: International 5v5 National Showdown (Team España vs Team Francia)
  return recomputeTeamBattle({
    schemaVersion: 1,
    id: makeId('tb'),
    title: 'NATIONAL SHOWDOWN',
    subtitle: 'TEAM ESPAÑA VS TEAM FRANCIA · 5v5',
    status: 'not_started',
    manuallyCompleted: false,
    rules: {
      matchFormat: 'FT3',
      pointsPerWin: 1,
      targetScore: 5,
      maxMatches: 9,
      autoAdvanceRoster: true
    },
    teamA: {
      id: 'teamA',
      name: 'TEAM ESPAÑA',
      abbr: 'ESP',
      type: 'national',
      flag: 'ES',
      region: '',
      logoUrl: '',
      emblemMode: 'auto',
      color1: '#dc2626',
      color2: '#facc15',
      roster: [
        { id: 'pa_1', name: 'PLAYER ESP 1', sponsor: 'ESP', flag: 'ES', region: '', character: 'Jin Kazama', avatar: '', role: 'starter', status: 'active', order: 0 },
        { id: 'pa_2', name: 'PLAYER ESP 2', sponsor: 'ESP', flag: 'ES', region: '', character: 'Reina', avatar: '', role: 'starter', status: 'ready', order: 1 },
        { id: 'pa_3', name: 'PLAYER ESP 3', sponsor: 'ESP', flag: 'ES', region: '', character: 'Bryan Fury', avatar: '', role: 'starter', status: 'ready', order: 2 },
        { id: 'pa_4', name: 'PLAYER ESP 4', sponsor: 'ESP', flag: 'ES', region: '', character: 'King', avatar: '', role: 'starter', status: 'ready', order: 3 },
        { id: 'pa_5', name: 'PLAYER ESP 5', sponsor: 'ESP', flag: 'ES', region: '', character: 'Dragunov', avatar: '', role: 'starter', status: 'ready', order: 4 }
      ]
    },
    teamB: {
      id: 'teamB',
      name: 'TEAM FRANCIA',
      abbr: 'FRA',
      type: 'national',
      flag: 'FR',
      region: '',
      logoUrl: '',
      emblemMode: 'auto',
      color1: '#2563eb',
      color2: '#ef4444',
      roster: [
        { id: 'pb_1', name: 'PLAYER FRA 1', sponsor: 'FRA', flag: 'FR', region: '', character: 'Kazuya Mishima', avatar: '', role: 'starter', status: 'active', order: 0 },
        { id: 'pb_2', name: 'PLAYER FRA 2', sponsor: 'FRA', flag: 'FR', region: '', character: 'Lili', avatar: '', role: 'starter', status: 'ready', order: 1 },
        { id: 'pb_3', name: 'PLAYER FRA 3', sponsor: 'FRA', flag: 'FR', region: '', character: 'Victor', avatar: '', role: 'starter', status: 'ready', order: 2 },
        { id: 'pb_4', name: 'PLAYER FRA 4', sponsor: 'FRA', flag: 'FR', region: '', character: 'Steve', avatar: '', role: 'starter', status: 'ready', order: 3 },
        { id: 'pb_5', name: 'PLAYER FRA 5', sponsor: 'FRA', flag: 'FR', region: '', character: 'Devil Jin', avatar: '', role: 'starter', status: 'ready', order: 4 }
      ]
    },
    currentMatch: {
      matchId: 'm_1',
      matchNumber: 1,
      playerAId: 'pa_1',
      playerBId: 'pb_1',
      scoreA: 0,
      scoreB: 0,
      format: 'FT3',
      pointsValue: 1,
      roundLabel: 'MATCH 1',
      state: 'pending'
    },
    history: [],
    style: { ...DEFAULT_TB_STYLE, design: 'tb-national-showdown' },
    updatedAt: now
  });
}

function normalizePlayer(raw, idx, teamDefaultFlag = '', teamDefaultRegion = '') {
  const p = raw && typeof raw === 'object' ? raw : {};
  const id = cleanStr(p.id, 48) || makeId('pl');
  return {
    id,
    name: cleanStr(p.name, 48, `PLAYER ${idx + 1}`) || `PLAYER ${idx + 1}`,
    sponsor: cleanStr(p.sponsor, 18, ''),
    flag: cleanStr(p.flag !== undefined ? p.flag : teamDefaultFlag, 16, '').toUpperCase(),
    region: cleanStr(p.region !== undefined ? p.region : teamDefaultRegion, 24, '').toUpperCase(),
    character: cleanStr(p.character, 48, ''),
    avatar: cleanStr(p.avatar, 300, ''),
    role: PLAYER_ROLES.includes(p.role) ? p.role : 'starter',
    status: PLAYER_STATUSES.includes(p.status) ? p.status : 'ready',
    order: Number.isFinite(Number(p.order)) ? Number(p.order) : idx,
    wins: Number(p.wins) || 0,
    losses: Number(p.losses) || 0
  };
}

function normalizeTeam(raw, fallback) {
  const t = raw && typeof raw === 'object' ? raw : {};
  const flag = cleanStr(t.flag !== undefined ? t.flag : fallback.flag, 16, '').toUpperCase();
  const region = cleanStr(t.region !== undefined ? t.region : fallback.region, 24, '').toUpperCase();
  const rawRoster = Array.isArray(t.roster) ? t.roster : fallback.roster;
  const seenIds = new Set();
  const roster = rawRoster.map((p, idx) => {
    const np = normalizePlayer(p, idx, flag, region);
    while (seenIds.has(np.id)) np.id = makeId('pl');
    seenIds.add(np.id);
    np.order = idx;
    return np;
  });
  return {
    id: fallback.id,
    name: cleanStr(t.name, 48, fallback.name) || fallback.name,
    abbr: cleanStr(t.abbr, 8, fallback.abbr).toUpperCase(),
    type: TEAM_TYPES.includes(t.type) ? t.type : fallback.type,
    flag,
    region,
    logoUrl: cleanStr(t.logoUrl, 300, ''),
    emblemMode: EMBLEM_MODES.includes(t.emblemMode) ? t.emblemMode : 'auto',
    color1: cleanHex(t.color1, fallback.color1),
    color2: cleanHex(t.color2, fallback.color2),
    roster
  };
}

function normalizeHistoryEntry(raw, idx) {
  const h = raw && typeof raw === 'object' ? raw : {};
  const winnerTeam = h.winnerTeam === 'teamB' ? 'teamB' : 'teamA';
  const matchNumber = Math.max(1, Number(h.matchNumber) || (idx + 1));
  return {
    matchId: cleanStr(h.matchId, 48) || `m_hist_${matchNumber}_${idx}`,
    matchNumber,
    playerAId: cleanStr(h.playerAId, 48, ''),
    playerAName: cleanStr(h.playerAName, 48, 'PLAYER A'),
    playerASponsor: cleanStr(h.playerASponsor, 18, ''),
    playerAChar: cleanStr(h.playerAChar, 48, ''),
    playerAFlag: cleanStr(h.playerAFlag, 16, '').toUpperCase(),
    playerARegion: cleanStr(h.playerARegion, 24, '').toUpperCase(),
    playerBId: cleanStr(h.playerBId, 48, ''),
    playerBName: cleanStr(h.playerBName, 48, 'PLAYER B'),
    playerBSponsor: cleanStr(h.playerBSponsor, 18, ''),
    playerBChar: cleanStr(h.playerBChar, 48, ''),
    playerBFlag: cleanStr(h.playerBFlag, 16, '').toUpperCase(),
    playerBRegion: cleanStr(h.playerBRegion, 24, '').toUpperCase(),
    scoreA: Math.max(0, Math.min(99, Number(h.scoreA) || 0)),
    scoreB: Math.max(0, Math.min(99, Number(h.scoreB) || 0)),
    winnerTeam,
    winnerPlayerId: cleanStr(h.winnerPlayerId, 48, winnerTeam === 'teamA' ? h.playerAId : h.playerBId),
    winnerPlayerName: cleanStr(h.winnerPlayerName, 48, winnerTeam === 'teamA' ? h.playerAName : h.playerBName),
    loserPlayerId: cleanStr(h.loserPlayerId, 48, winnerTeam === 'teamA' ? h.playerBId : h.playerAId),
    loserPlayerName: cleanStr(h.loserPlayerName, 48, winnerTeam === 'teamA' ? h.playerBName : h.playerAName),
    pointsAwarded: Math.max(0, Math.min(20, Number(h.pointsAwarded ?? 1) || 0)),
    format: cleanStr(h.format, 16, 'FT3'),
    roundLabel: cleanStr(h.roundLabel, 32, `MATCH ${matchNumber}`),
    status: 'completed',
    recordedAt: Number(h.recordedAt) || Date.now(),
    updatedAt: Number(h.updatedAt) || Date.now()
  };
}

/**
 * Deterministically derives collective team scores, per-player W/L records & competition state
 * strictly from history[] (deduped by matchId). Guarantees ZERO double-counting ever!
 */
export function recomputeTeamBattle(rawTb) {
  const base = rawTb && typeof rawTb === 'object' ? rawTb : {};
  const fbA = {
    id: 'teamA', name: 'TEAM A', abbr: 'TMA', type: 'national', flag: 'ES', region: '',
    color1: '#dc2626', color2: '#facc15', roster: []
  };
  const fbB = {
    id: 'teamB', name: 'TEAM B', abbr: 'TMB', type: 'national', flag: 'FR', region: '',
    color1: '#2563eb', color2: '#ef4444', roster: []
  };

  const teamA = normalizeTeam(base.teamA, fbA);
  const teamB = normalizeTeam(base.teamB, fbB);

  const rulesIn = base.rules && typeof base.rules === 'object' ? base.rules : {};
  const rules = {
    matchFormat: cleanStr(rulesIn.matchFormat, 16, 'FT3') || 'FT3',
    pointsPerWin: clampNum(rulesIn.pointsPerWin, 1, 10, 1),
    targetScore: clampNum(rulesIn.targetScore, 0, 99, 0),
    maxMatches: clampNum(rulesIn.maxMatches, 0, 99, 0),
    autoAdvanceRoster: rulesIn.autoAdvanceRoster !== false
  };

  // Deduplicate history strictly by matchId (latest entry wins if corrupted manually)
  const rawHist = Array.isArray(base.history) ? base.history : [];
  const byMatchId = new Map();
  rawHist.forEach((h, i) => {
    const nh = normalizeHistoryEntry(h, i);
    byMatchId.set(nh.matchId, nh);
  });
  const history = Array.from(byMatchId.values()).sort((a, b) => (a.matchNumber - b.matchNumber) || (a.recordedAt - b.recordedAt));

  // Derive collective scores & player individual records strictly from history[]
  let scoreA = 0;
  let scoreB = 0;
  const statsByPlayer = new Map();
  const bump = (pid, isWin) => {
    if (!pid) return;
    const cur = statsByPlayer.get(pid) || { wins: 0, losses: 0, lastResult: '' };
    if (isWin) cur.wins += 1;
    else cur.losses += 1;
    cur.lastResult = isWin ? 'won' : 'eliminated';
    statsByPlayer.set(pid, cur);
  };

  for (const h of history) {
    const pts = Math.max(0, Number(h.pointsAwarded ?? rules.pointsPerWin) || 0);
    if (h.winnerTeam === 'teamA') {
      scoreA += pts;
      bump(h.playerAId, true);
      bump(h.playerBId, false);
    } else {
      scoreB += pts;
      bump(h.playerBId, true);
      bump(h.playerAId, false);
    }
  }

  // Normalize currentMatch
  const cmIn = base.currentMatch && typeof base.currentMatch === 'object' ? base.currentMatch : {};
  const firstA = teamA.roster[0]?.id || '';
  const firstB = teamB.roster[0]?.id || '';
  const validA = teamA.roster.some(p => p.id === cmIn.playerAId) ? cmIn.playerAId : firstA;
  const validB = teamB.roster.some(p => p.id === cmIn.playerBId) ? cmIn.playerBId : firstB;
  const nextNum = Math.max(1, Number(cmIn.matchNumber) || (history.length + 1));
  const curMatchId = cleanStr(cmIn.matchId, 48) || `m_${nextNum}`;
  const isAlreadyRecorded = byMatchId.has(curMatchId);

  const currentMatch = {
    matchId: curMatchId,
    matchNumber: nextNum,
    playerAId: validA,
    playerBId: validB,
    scoreA: clampNum(cmIn.scoreA, 0, 99, 0),
    scoreB: clampNum(cmIn.scoreB, 0, 99, 0),
    format: cleanStr(cmIn.format, 16, rules.matchFormat) || rules.matchFormat,
    pointsValue: clampNum(cmIn.pointsValue, 1, 20, rules.pointsPerWin),
    roundLabel: cleanStr(cmIn.roundLabel, 32, `MATCH ${nextNum}`) || `MATCH ${nextNum}`,
    state: isAlreadyRecorded ? 'recorded' : (['pending', 'live', 'recorded'].includes(cmIn.state) ? cmIn.state : 'pending')
  };

  // Sync roster derived stats & active highlight without overwriting explicit 'subbed' marker
  const hydrateRoster = (roster, activeId) => roster.map((p, idx) => {
    const st = statsByPlayer.get(p.id) || { wins: 0, losses: 0, lastResult: '' };
    let status = p.status === 'subbed' ? 'subbed' : 'ready';
    if (p.id === activeId && status !== 'subbed') status = 'active';
    else if (st.lastResult && status !== 'subbed') status = st.lastResult;
    return { ...p, order: idx, wins: st.wins, losses: st.losses, status };
  });
  teamA.roster = hydrateRoster(teamA.roster, currentMatch.playerAId);
  teamB.roster = hydrateRoster(teamB.roster, currentMatch.playerBId);

  // Determine winning condition & competition status cleanly
  let winningTeam = '';
  const reachedTargetA = rules.targetScore > 0 && scoreA >= rules.targetScore;
  const reachedTargetB = rules.targetScore > 0 && scoreB >= rules.targetScore;
  const reachedMax = rules.maxMatches > 0 && history.length >= rules.maxMatches;
  if (reachedTargetA && !reachedTargetB) winningTeam = 'teamA';
  else if (reachedTargetB && !reachedTargetA) winningTeam = 'teamB';
  else if (reachedMax && scoreA !== scoreB) winningTeam = scoreA > scoreB ? 'teamA' : 'teamB';

  const manuallyCompleted = Boolean(base.manuallyCompleted);
  let status = 'not_started';
  if (manuallyCompleted || winningTeam) {
    status = 'completed';
    if (!winningTeam && scoreA !== scoreB) winningTeam = scoreA > scoreB ? 'teamA' : 'teamB';
  } else if (isAlreadyRecorded) {
    status = 'match_completed';
  } else if (history.length > 0 || currentMatch.scoreA > 0 || currentMatch.scoreB > 0 || currentMatch.state === 'live') {
    status = 'in_progress';
  }

  const styleIn = base.style && typeof base.style === 'object' ? base.style : {};
  const elemPosIn = (styleIn.vsElemPos && typeof styleIn.vsElemPos === 'object') ? styleIn.vsElemPos : {};
  const mergedElemPos = {};
  for (const k of Object.keys(DEFAULT_TB_ELEM_POS)) {
    mergedElemPos[k] = { ...DEFAULT_TB_ELEM_POS[k], ...(elemPosIn[k] && typeof elemPosIn[k] === 'object' ? elemPosIn[k] : {}) };
  }
  const textCfgIn = (styleIn.textCfg && typeof styleIn.textCfg === 'object') ? styleIn.textCfg : {};
  const mergedTextCfg = {};
  for (const k of Object.keys(DEFAULT_TB_TEXT_CFG)) {
    mergedTextCfg[k] = { ...DEFAULT_TB_TEXT_ITEM, ...(textCfgIn[k] && typeof textCfgIn[k] === 'object' ? textCfgIn[k] : {}) };
  }
  const style = {
    ...structuredClone(DEFAULT_TB_STYLE),
    ...styleIn,
    vsElemPos: mergedElemPos,
    textCfg: mergedTextCfg
  };
  // Migrate legacy buggy v2.8.1 flag backdrop defaults (PosX/Y=50 shifted flags 50% off-screen, Speed=100 meant 100% not 100x!)
  if (Number(style.flagBgAPosX) === 50 && Number(style.flagBgAPosY) === 50) {
    style.flagBgAPosX = 0;
    style.flagBgAPosY = 0;
    if (Number(style.flagBgAScale) === 115) style.flagBgAScale = 100;
  }
  if (Number(style.flagBgBPosX) === 50 && Number(style.flagBgBPosY) === 50) {
    style.flagBgBPosX = 0;
    style.flagBgBPosY = 0;
    if (Number(style.flagBgBScale) === 115) style.flagBgBScale = 100;
  }
  if (Number(style.flagBgSpeed) > 10) {
    style.flagBgSpeed = Math.max(0.3, Math.min(3, Number(style.flagBgSpeed) / 100));
  }

  // Compute Team Match Point (Auto from win rules | Manual override | Off) — strictly independent per team!
  const mpIn = (base.matchPoint && typeof base.matchPoint === 'object') ? base.matchPoint : {};
  const mpMode = ['auto', 'manual', 'off'].includes(mpIn.mode) ? mpIn.mode : 'auto';
  const manualA = Boolean(mpIn.manualA);
  const manualB = Boolean(mpIn.manualB);
  const ptsPerWin = Math.max(1, Number(currentMatch.pointsValue ?? rules.pointsPerWin) || 1);
  const canAutoMp = status !== 'completed' && rules.targetScore > 0;
  const autoA = Boolean(canAutoMp && scoreA < rules.targetScore && (scoreA + ptsPerWin >= rules.targetScore));
  const autoB = Boolean(canAutoMp && scoreB < rules.targetScore && (scoreB + ptsPerWin >= rules.targetScore));
  const activeA = mpMode === 'off' ? false : (mpMode === 'manual' ? manualA : autoA);
  const activeB = mpMode === 'off' ? false : (mpMode === 'manual' ? manualB : autoB);
  const matchPoint = {
    mode: mpMode,
    manualA,
    manualB,
    autoA,
    autoB,
    activeA,
    activeB
  };

  const ovIn = (base.nextMatchOverride && typeof base.nextMatchOverride === 'object') ? base.nextMatchOverride : {};
  const nextMatchOverride = {
    playerAId: teamA.roster.some(p => p.id === ovIn.playerAId) ? ovIn.playerAId : '',
    playerBId: teamB.roster.some(p => p.id === ovIn.playerBId) ? ovIn.playerBId : ''
  };

  return {
    schemaVersion: 1,
    id: cleanStr(base.id, 48) || makeId('tb'),
    title: cleanStr(base.title, 64, 'TEAM BATTLE') || 'TEAM BATTLE',
    subtitle: cleanStr(base.subtitle, 96, ''),
    status,
    manuallyCompleted,
    rules,
    teamA,
    teamB,
    currentMatch,
    nextMatchOverride,
    history,
    score: {
      teamA: scoreA,
      teamB: scoreB,
      matchesCompleted: history.length,
      winningTeam
    },
    matchPoint,
    style,
    updatedAt: Number(base.updatedAt) || Date.now()
  };
}

export function createTeamBattleManager(dataDir) {
  const TB_FILE = path.join(dataDir, 'team-battle.json');

  function writeJsonAtomic(fp, obj) {
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    const tmp = `${fp}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
    fs.renameSync(tmp, fp);
  }

  function loadInitial() {
    try {
      if (fs.existsSync(TB_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(TB_FILE, 'utf8'));
        return recomputeTeamBattle(parsed);
      }
    } catch {}
    const def = createDefaultTeamBattle('esp-fra');
    try { writeJsonAtomic(TB_FILE, def); } catch {}
    return def;
  }

  let tbState = loadInitial();

  function persist(next) {
    tbState = recomputeTeamBattle({ ...next, updatedAt: Date.now() });
    writeJsonAtomic(TB_FILE, tbState);
    return tbState;
  }

  function getState() {
    return tbState;
  }

  function updateConfig(patch = {}) {
    const next = structuredClone(tbState);
    if (patch.title !== undefined) next.title = patch.title;
    if (patch.subtitle !== undefined) next.subtitle = patch.subtitle;
    if (patch.manuallyCompleted !== undefined) next.manuallyCompleted = Boolean(patch.manuallyCompleted);
    if (patch.rules && typeof patch.rules === 'object') {
      next.rules = { ...next.rules, ...patch.rules };
      if (patch.rules.matchFormat && (!next.currentMatch.scoreA && !next.currentMatch.scoreB)) {
        next.currentMatch.format = patch.rules.matchFormat;
      }
      if (patch.rules.pointsPerWin !== undefined) {
        next.currentMatch.pointsValue = clampNum(patch.rules.pointsPerWin, 1, 20, 1);
      }
    }
    if (patch.teamA && typeof patch.teamA === 'object') {
      next.teamA = {
        ...next.teamA,
        ...patch.teamA,
        roster: Array.isArray(patch.teamA.roster) ? patch.teamA.roster : next.teamA.roster
      };
    }
    if (patch.teamB && typeof patch.teamB === 'object') {
      next.teamB = {
        ...next.teamB,
        ...patch.teamB,
        roster: Array.isArray(patch.teamB.roster) ? patch.teamB.roster : next.teamB.roster
      };
    }
    if (patch.currentMatch && typeof patch.currentMatch === 'object') {
      next.currentMatch = { ...next.currentMatch, ...patch.currentMatch };
    }
    if (patch.nextMatchOverride !== undefined) {
      if (patch.nextMatchOverride === null) {
        next.nextMatchOverride = { playerAId: '', playerBId: '' };
      } else if (typeof patch.nextMatchOverride === 'object') {
        next.nextMatchOverride = { ...(next.nextMatchOverride || {}), ...patch.nextMatchOverride };
      }
    }
    if (patch.matchPoint && typeof patch.matchPoint === 'object') {
      next.matchPoint = { ...(next.matchPoint || {}), ...patch.matchPoint };
    }
    if (patch.style && typeof patch.style === 'object') {
      const nextStyle = { ...next.style, ...patch.style };
      if (patch.style.vsElemPos && typeof patch.style.vsElemPos === 'object') {
        const mergedPos = { ...(next.style?.vsElemPos || {}) };
        for (const [k, v] of Object.entries(patch.style.vsElemPos)) {
          if (v && typeof v === 'object') mergedPos[k] = { ...(mergedPos[k] || { x: 0, y: 0, scale: 100 }), ...v };
        }
        nextStyle.vsElemPos = mergedPos;
      }
      if (patch.style.textCfg && typeof patch.style.textCfg === 'object') {
        const mergedTxt = { ...(next.style?.textCfg || {}) };
        for (const [k, v] of Object.entries(patch.style.textCfg)) {
          if (v && typeof v === 'object') mergedTxt[k] = { ...(mergedTxt[k] || DEFAULT_TB_TEXT_ITEM), ...v };
        }
        nextStyle.textCfg = mergedTxt;
      }
      // Keep legacy scorebarPosition <-> scorebarAnchor synced cleanly
      if (patch.style.scorebarPosition !== undefined && patch.style.scorebarAnchor === undefined) {
        if (patch.style.scorebarPosition === 'bottom-strip') nextStyle.scorebarAnchor = 'bottom-center';
        else nextStyle.scorebarAnchor = 'top-center';
      } else if (patch.style.scorebarAnchor !== undefined && patch.style.scorebarPosition === undefined) {
        if (String(patch.style.scorebarAnchor).startsWith('bottom')) nextStyle.scorebarPosition = 'bottom-strip';
        else nextStyle.scorebarPosition = 'top-attached';
      }
      next.style = nextStyle;
    }
    return persist(next);
  }

  function addPlayer(teamKey, playerPatch = {}) {
    const tk = teamKey === 'teamB' ? 'teamB' : 'teamA';
    const next = structuredClone(tbState);
    const team = next[tk];
    const idx = team.roster.length;
    const np = normalizePlayer({
      ...playerPatch,
      id: makeId(tk === 'teamA' ? 'pa' : 'pb'),
      order: idx
    }, idx, team.flag, team.region);
    team.roster.push(np);
    if (tk === 'teamA' && !next.currentMatch.playerAId) next.currentMatch.playerAId = np.id;
    if (tk === 'teamB' && !next.currentMatch.playerBId) next.currentMatch.playerBId = np.id;
    return { state: persist(next), player: np };
  }

  function updatePlayer(teamKey, playerId, patch = {}) {
    const tk = teamKey === 'teamB' ? 'teamB' : 'teamA';
    const next = structuredClone(tbState);
    const idx = next[tk].roster.findIndex(p => p.id === playerId);
    if (idx < 0) throw new Error('Player not found in team roster');
    next[tk].roster[idx] = { ...next[tk].roster[idx], ...patch, id: playerId };
    return persist(next);
  }

  function removePlayer(teamKey, playerId) {
    const tk = teamKey === 'teamB' ? 'teamB' : 'teamA';
    const next = structuredClone(tbState);
    // Keep all historical match records untouched! Only remove from current roster.
    next[tk].roster = next[tk].roster.filter(p => p.id !== playerId);
    return persist(next);
  }

  function reorderPlayer(teamKey, playerId, directionOrIndex) {
    const tk = teamKey === 'teamB' ? 'teamB' : 'teamA';
    const next = structuredClone(tbState);
    const list = next[tk].roster;
    const from = list.findIndex(p => p.id === playerId);
    if (from < 0) throw new Error('Player not found');
    let to = from;
    if (directionOrIndex === 'up') to = Math.max(0, from - 1);
    else if (directionOrIndex === 'down') to = Math.min(list.length - 1, from + 1);
    else if (Number.isInteger(Number(directionOrIndex))) to = Math.max(0, Math.min(list.length - 1, Number(directionOrIndex)));
    if (to !== from) {
      const [item] = list.splice(from, 1);
      list.splice(to, 0, item);
    }
    return persist(next);
  }

  function substitutePlayer(teamKey, outPlayerId, newPlayerPatch = {}) {
    const tk = teamKey === 'teamB' ? 'teamB' : 'teamA';
    const next = structuredClone(tbState);
    const list = next[tk].roster;
    const idx = list.findIndex(p => p.id === outPlayerId);
    if (idx < 0) throw new Error('Player to substitute not found');
    // Preserve previous player's historical records in history[] and insert replacement cleanly
    const outP = list[idx];
    const inP = normalizePlayer({
      ...newPlayerPatch,
      id: makeId(tk === 'teamA' ? 'pa' : 'pb'),
      name: cleanStr(newPlayerPatch.name, 48, `${outP.name} (SUB)`),
      role: 'starter',
      status: 'ready',
      order: idx
    }, idx, next[tk].flag, next[tk].region);
    outP.role = 'sub';
    outP.status = 'subbed';
    list.splice(idx, 0, inP);
    if (tk === 'teamA' && next.currentMatch.playerAId === outPlayerId) next.currentMatch.playerAId = inP.id;
    if (tk === 'teamB' && next.currentMatch.playerBId === outPlayerId) next.currentMatch.playerBId = inP.id;
    return { state: persist(next), player: inP };
  }

  function selectMatchup({ playerAId, playerBId, resetScore = false, newMatch = false, format, roundLabel, pointsValue } = {}) {
    const next = structuredClone(tbState);
    const cm = next.currentMatch;
    if (playerAId && next.teamA.roster.some(p => p.id === playerAId)) cm.playerAId = playerAId;
    if (playerBId && next.teamB.roster.some(p => p.id === playerBId)) cm.playerBId = playerBId;
    if (format !== undefined) cm.format = cleanStr(format, 16, next.rules.matchFormat);
    if (pointsValue !== undefined) cm.pointsValue = clampNum(pointsValue, 1, 20, next.rules.pointsPerWin);
    if (newMatch) {
      const nextNum = (next.history.reduce((m, h) => Math.max(m, Number(h.matchNumber) || 0), 0)) + 1;
      cm.matchNumber = nextNum;
      cm.matchId = makeId(`m${nextNum}`);
      cm.scoreA = 0;
      cm.scoreB = 0;
      cm.state = 'pending';
      cm.roundLabel = cleanStr(roundLabel, 32, `MATCH ${nextNum}`);
    } else {
      if (resetScore) {
        cm.scoreA = 0;
        cm.scoreB = 0;
      }
      if (roundLabel !== undefined) cm.roundLabel = cleanStr(roundLabel, 32, cm.roundLabel);
    }
    return persist(next);
  }

  function findNextRosterPlayerId(roster, curId, winnerTeam, teamKey, mode = 'next-order') {
    if (!roster.length) return '';
    const starters = roster.filter(p => p.status !== 'subbed');
    const pool = starters.length ? starters : roster;
    if (mode === 'winner-stays' && winnerTeam === teamKey && curId && pool.some(p => p.id === curId)) {
      return curId;
    }
    const idx = pool.findIndex(p => p.id === curId);
    // Prefer next ready player not yet defeated, else cycle sequentially
    for (let step = 1; step <= pool.length; step++) {
      const cand = pool[(Math.max(0, idx) + step) % pool.length];
      if (cand.status === 'ready') return cand.id;
    }
    return pool[(Math.max(0, idx) + 1) % pool.length].id;
  }

  /**
   * Explicit idempotent result recording (Section 6.2 & 6.4):
   * Upserts by stable matchId so duplicate calls/refreshes NEVER double-count team score!
   */
  function recordMatchResult({
    matchId,
    winnerTeam,
    scoreA,
    scoreB,
    pointsAwarded,
    prepareNext = true,
    advanceMode = 'next-order' // 'next-order' | 'winner-stays' | 'keep'
  } = {}) {
    const next = structuredClone(tbState);
    const cm = next.currentMatch;
    const effMatchId = cleanStr(matchId, 48) || cm.matchId || makeId(`m${cm.matchNumber || 1}`);
    const sA = clampNum(scoreA !== undefined ? scoreA : cm.scoreA, 0, 99, 0);
    const sB = clampNum(scoreB !== undefined ? scoreB : cm.scoreB, 0, 99, 0);
    let winT = winnerTeam === 'teamA' || winnerTeam === 'teamB' ? winnerTeam : '';
    if (!winT) {
      if (sA > sB) winT = 'teamA';
      else if (sB > sA) winT = 'teamB';
      else throw new Error('Select the winning team or enter a non-tied individual score.');
    }

    const pA = next.teamA.roster.find(p => p.id === cm.playerAId) || { id: cm.playerAId, name: 'PLAYER A', sponsor: '', character: '', flag: next.teamA.flag, region: next.teamA.region };
    const pB = next.teamB.roster.find(p => p.id === cm.playerBId) || { id: cm.playerBId, name: 'PLAYER B', sponsor: '', character: '', flag: next.teamB.flag, region: next.teamB.region };
    const pts = clampNum(pointsAwarded !== undefined ? pointsAwarded : (cm.pointsValue ?? next.rules.pointsPerWin), 0, 20, 1);

    const existingIdx = next.history.findIndex(h => h.matchId === effMatchId);
    const now = Date.now();
    const record = normalizeHistoryEntry({
      matchId: effMatchId,
      matchNumber: existingIdx >= 0 ? next.history[existingIdx].matchNumber : (cm.matchNumber || next.history.length + 1),
      playerAId: pA.id,
      playerAName: pA.name,
      playerASponsor: pA.sponsor,
      playerAChar: pA.character,
      playerAFlag: pA.flag || next.teamA.flag,
      playerARegion: pA.region || next.teamA.region,
      playerBId: pB.id,
      playerBName: pB.name,
      playerBSponsor: pB.sponsor,
      playerBChar: pB.character,
      playerBFlag: pB.flag || next.teamB.flag,
      playerBRegion: pB.region || next.teamB.region,
      scoreA: sA,
      scoreB: sB,
      winnerTeam: winT,
      winnerPlayerId: winT === 'teamA' ? pA.id : pB.id,
      winnerPlayerName: winT === 'teamA' ? pA.name : pB.name,
      loserPlayerId: winT === 'teamA' ? pB.id : pA.id,
      loserPlayerName: winT === 'teamA' ? pB.name : pA.name,
      pointsAwarded: pts,
      format: cm.format || next.rules.matchFormat,
      roundLabel: cm.roundLabel || `MATCH ${cm.matchNumber || next.history.length + 1}`,
      recordedAt: existingIdx >= 0 ? next.history[existingIdx].recordedAt : now,
      updatedAt: now
    }, existingIdx >= 0 ? existingIdx : next.history.length);

    if (existingIdx >= 0) {
      next.history[existingIdx] = record;
    } else {
      next.history.push(record);
    }

    // Recompute first so player statuses update before picking next roster matchup
    const interim = recomputeTeamBattle(next);
    const alreadyDuplicate = existingIdx >= 0;

    if (prepareNext && !alreadyDuplicate && interim.status !== 'completed') {
      const nextNum = (interim.history.reduce((m, h) => Math.max(m, Number(h.matchNumber) || 0), 0)) + 1;
      const nextA = advanceMode === 'keep'
        ? interim.currentMatch.playerAId
        : findNextRosterPlayerId(interim.teamA.roster, interim.currentMatch.playerAId, winT, 'teamA', advanceMode);
      const nextB = advanceMode === 'keep'
        ? interim.currentMatch.playerBId
        : findNextRosterPlayerId(interim.teamB.roster, interim.currentMatch.playerBId, winT, 'teamB', advanceMode);
      interim.currentMatch = {
        matchId: makeId(`m${nextNum}`),
        matchNumber: nextNum,
        playerAId: nextA,
        playerBId: nextB,
        scoreA: 0,
        scoreB: 0,
        format: interim.rules.matchFormat,
        pointsValue: interim.rules.pointsPerWin,
        roundLabel: `MATCH ${nextNum}`,
        state: 'pending'
      };
    } else {
      interim.currentMatch.scoreA = sA;
      interim.currentMatch.scoreB = sB;
      interim.currentMatch.state = 'recorded';
    }

    return { state: persist(interim), record, duplicateUpdated: alreadyDuplicate };
  }

  function updateHistoryRecord(matchId, patch = {}) {
    const next = structuredClone(tbState);
    const idx = next.history.findIndex(h => h.matchId === matchId);
    if (idx < 0) throw new Error('Match history record not found');
    const cur = next.history[idx];
    const nextWin = patch.winnerTeam === 'teamA' || patch.winnerTeam === 'teamB' ? patch.winnerTeam : cur.winnerTeam;
    next.history[idx] = normalizeHistoryEntry({
      ...cur,
      ...patch,
      matchId: cur.matchId,
      winnerTeam: nextWin,
      winnerPlayerId: nextWin === 'teamA' ? cur.playerAId : cur.playerBId,
      winnerPlayerName: nextWin === 'teamA' ? cur.playerAName : cur.playerBName,
      loserPlayerId: nextWin === 'teamA' ? cur.playerBId : cur.playerAId,
      loserPlayerName: nextWin === 'teamA' ? cur.playerBName : cur.playerAName,
      updatedAt: Date.now()
    }, idx);
    return persist(next);
  }

  function deleteHistoryRecord(matchId) {
    const next = structuredClone(tbState);
    next.history = next.history.filter(h => h.matchId !== matchId);
    return persist(next);
  }

  function loadHistoryMatchToCurrent(matchId) {
    const next = structuredClone(tbState);
    const rec = next.history.find(h => h.matchId === matchId);
    if (!rec) throw new Error('Match history record not found');
    next.currentMatch = {
      matchId: rec.matchId,
      matchNumber: rec.matchNumber,
      playerAId: next.teamA.roster.some(p => p.id === rec.playerAId) ? rec.playerAId : (next.teamA.roster[0]?.id || ''),
      playerBId: next.teamB.roster.some(p => p.id === rec.playerBId) ? rec.playerBId : (next.teamB.roster[0]?.id || ''),
      scoreA: rec.scoreA,
      scoreB: rec.scoreB,
      format: rec.format || next.rules.matchFormat,
      pointsValue: rec.pointsAwarded ?? next.rules.pointsPerWin,
      roundLabel: rec.roundLabel || `MATCH ${rec.matchNumber}`,
      state: 'recorded'
    };
    return persist(next);
  }

  function adjustTeamScore(teamKey, delta = 1, { resetFt = true, liveP1Name = '', liveP2Name = '' } = {}) {
    const tk = teamKey === 'teamB' ? 'teamB' : 'teamA';
    const step = Number(delta) || 0;
    if (step === 0) return { state: tbState, hadFtScore: false };
    const next = structuredClone(tbState);
    const cm = next.currentMatch;
    const hadFtScore = Number(cm.scoreA || 0) > 0 || Number(cm.scoreB || 0) > 0;

    if (step > 0) {
      const nextNum = (next.history.reduce((m, h) => Math.max(m, Number(h.matchNumber) || 0), 0)) + 1;
      const pA = next.teamA.roster.find(p => p.id === cm.playerAId) || next.teamA.roster[0] || { id: '', name: liveP1Name || 'PLAYER A', sponsor: next.teamA.abbr || '', character: '', flag: next.teamA.flag, region: next.teamA.region };
      const pB = next.teamB.roster.find(p => p.id === cm.playerBId) || next.teamB.roster[0] || { id: '', name: liveP2Name || 'PLAYER B', sponsor: next.teamB.abbr || '', character: '', flag: next.teamB.flag, region: next.teamB.region };
      const sA = clampNum(cm.scoreA, 0, 99, 0);
      const sB = clampNum(cm.scoreB, 0, 99, 0);
      const pts = clampNum(Math.round(step), 1, 20, 1);
      const now = Date.now();
      const record = normalizeHistoryEntry({
        matchId: makeId(`m${nextNum}`),
        matchNumber: nextNum,
        playerAId: pA.id,
        playerAName: liveP1Name || pA.name,
        playerASponsor: pA.sponsor,
        playerAChar: pA.character,
        playerAFlag: pA.flag || next.teamA.flag,
        playerARegion: pA.region || next.teamA.region,
        playerBId: pB.id,
        playerBName: liveP2Name || pB.name,
        playerBSponsor: pB.sponsor,
        playerBChar: pB.character,
        playerBFlag: pB.flag || next.teamB.flag,
        playerBRegion: pB.region || next.teamB.region,
        scoreA: sA,
        scoreB: sB,
        winnerTeam: tk,
        winnerPlayerId: tk === 'teamA' ? pA.id : pB.id,
        winnerPlayerName: tk === 'teamA' ? (liveP1Name || pA.name) : (liveP2Name || pB.name),
        loserPlayerId: tk === 'teamA' ? pB.id : pA.id,
        loserPlayerName: tk === 'teamA' ? (liveP2Name || pB.name) : (liveP1Name || pA.name),
        pointsAwarded: pts,
        format: cm.format || next.rules.matchFormat,
        roundLabel: cm.roundLabel || `MATCH ${nextNum}`,
        recordedAt: now,
        updatedAt: now
      }, next.history.length);
      next.history.push(record);
      if (resetFt) {
        const nextMatchNum = nextNum + 1;
        next.currentMatch = {
          ...cm,
          matchId: makeId(`m${nextMatchNum}`),
          matchNumber: nextMatchNum,
          scoreA: 0,
          scoreB: 0,
          roundLabel: `MATCH ${nextMatchNum}`,
          state: 'pending'
        };
      }
      return { state: persist(next), hadFtScore };
    }

    // step < 0: cleanly subtract 1 point from the most recent win of that team
    let toRemove = Math.max(1, Math.round(Math.abs(step)));
    for (let i = next.history.length - 1; i >= 0 && toRemove > 0; i--) {
      if (next.history[i].winnerTeam !== tk) continue;
      const curPts = Math.max(1, Number(next.history[i].pointsAwarded ?? 1));
      if (curPts > toRemove) {
        next.history[i].pointsAwarded = curPts - toRemove;
        next.history[i].updatedAt = Date.now();
        toRemove = 0;
      } else {
        toRemove -= curPts;
        next.history.splice(i, 1);
      }
    }
    if (next.manuallyCompleted) next.manuallyCompleted = false;
    return { state: persist(next), hadFtScore: false };
  }

  function cycleActivePlayer(teamKey) {
    const tk = teamKey === 'teamB' ? 'teamB' : 'teamA';
    const next = structuredClone(tbState);
    const roster = (next[tk]?.roster || []).filter(p => p.status !== 'subbed');
    const pool = roster.length ? roster : (next[tk]?.roster || []);
    if (!pool.length) return tbState;
    const curId = tk === 'teamA' ? next.currentMatch.playerAId : next.currentMatch.playerBId;
    const idx = pool.findIndex(p => p.id === curId);
    const nextId = pool[(idx + 1) % pool.length].id;
    if (tk === 'teamA') next.currentMatch.playerAId = nextId;
    else next.currentMatch.playerBId = nextId;
    return persist(next);
  }

  function loadPreset(presetName = 'esp-fra') {
    const fresh = createDefaultTeamBattle(presetName);
    return persist(fresh);
  }

  function resetScoresAndHistory() {
    const next = structuredClone(tbState);
    next.history = [];
    next.manuallyCompleted = false;
    next.currentMatch = {
      matchId: makeId('m1'),
      matchNumber: 1,
      playerAId: next.teamA.roster[0]?.id || '',
      playerBId: next.teamB.roster[0]?.id || '',
      scoreA: 0,
      scoreB: 0,
      format: next.rules.matchFormat,
      pointsValue: next.rules.pointsPerWin,
      roundLabel: 'MATCH 1',
      state: 'pending'
    };
    return persist(next);
  }

  function computeNextMatch(tb) {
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
      // 1. Prefer next 'ready' player strictly after active player in lineup order
      for (let i = Math.max(0, curIdx + 1); i < pool.length; i++) {
        if (pool[i].status === 'ready') return { player: pool[i], index: i, isOverride: false, isNew: true };
      }
      // 2. Any other 'ready' player earlier in lineup (e.g. skipped slot)
      const anyReadyIdx = pool.findIndex(p => p.id !== curId && p.status === 'ready');
      if (anyReadyIdx >= 0) return { player: pool[anyReadyIdx], index: anyReadyIdx, isOverride: false, isNew: true };
      // 3. Fallback to strictly next player in order if current is not the last slot
      if (curIdx >= 0 && curIdx + 1 < pool.length) {
        return { player: pool[curIdx + 1], index: curIdx + 1, isOverride: false, isNew: true };
      }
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

  function advanceToNextMatch({ playerAId = '', playerBId = '' } = {}) {
    const nm = computeNextMatch(tbState);
    const next = structuredClone(tbState);
    const nextAId = (playerAId && next.teamA.roster.some(p => p.id === playerAId))
      ? playerAId
      : (nm?.playerA?.id || next.currentMatch.playerAId);
    const nextBId = (playerBId && next.teamB.roster.some(p => p.id === playerBId))
      ? playerBId
      : (nm?.playerB?.id || next.currentMatch.playerBId);
    const nextNum = Math.max(Number(next.currentMatch.matchNumber || 1) + 1, (next.history.length || 0) + 1);
    next.currentMatch = {
      ...next.currentMatch,
      matchId: makeId(`m${nextNum}`),
      matchNumber: nextNum,
      playerAId: nextAId,
      playerBId: nextBId,
      scoreA: 0,
      scoreB: 0,
      roundLabel: `MATCH ${nextNum}`,
      state: 'pending'
    };
    // Clear override after advancing so the following match auto-computes logically
    next.nextMatchOverride = { playerAId: '', playerBId: '' };
    return persist(next);
  }

  /**
   * Builds a clean live snapshot payload for OBS (Scorebar and/or VS Splash)
   * without leaking internal transient fields.
   */
  function buildLiveOverlaySnapshot() {
    const tb = tbState;
    const pA = tb.teamA.roster.find(p => p.id === tb.currentMatch.playerAId) || tb.teamA.roster[0] || {
      id: '', name: 'PLAYER A', sponsor: tb.teamA.abbr || '', flag: tb.teamA.flag, region: tb.teamA.region, character: '', avatar: ''
    };
    const pB = tb.teamB.roster.find(p => p.id === tb.currentMatch.playerBId) || tb.teamB.roster[0] || {
      id: '', name: 'PLAYER B', sponsor: tb.teamB.abbr || '', flag: tb.teamB.flag, region: tb.teamB.region, character: '', avatar: ''
    };
    return {
      ...structuredClone(tb),
      activePlayerA: structuredClone(pA),
      activePlayerB: structuredClone(pB),
      nextMatch: computeNextMatch(tb),
      publishedAt: Date.now()
    };
  }

  return {
    getState,
    updateConfig,
    addPlayer,
    updatePlayer,
    removePlayer,
    reorderPlayer,
    substitutePlayer,
    selectMatchup,
    advanceToNextMatch,
    recordMatchResult,
    adjustTeamScore,
    cycleActivePlayer,
    updateHistoryRecord,
    deleteHistoryRecord,
    loadHistoryMatchToCurrent,
    loadPreset,
    resetScoresAndHistory,
    buildLiveOverlaySnapshot
  };
}
