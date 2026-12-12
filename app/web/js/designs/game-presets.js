/**
 * FGC Open Scorebars — Scalable Multi-Game Preset Registry (0 dependencies)
 * Separates game identity, HUD safe-zones, dynamic competitive fields, visual presets,
 * and asset mappings so Tekken 8, Street Fighter 6, 2XKO, Fatal Fury: CotW,
 * Super Smash Bros. Ultimate, and future titles coexist cleanly without duplication.
 */
(function (global) {
  'use strict';

  /* =========================================================================
     1. GAME PROFILES (Identity, HUD Geometry, Asset Mapping & Competitive Fields)
     ========================================================================= */
  const GAME_PROFILES = {
    tekken8: {
      id: 'tekken8',
      assetGameId: 'tekken8',
      name: 'Tekken 8',
      shortName: 'T8',
      previewBg: 't8',
      defaultFormat: 'FT3',
      hudType: 'top-wings',
      supportsPartner: false,
      supportsSecondaryChar: false,
      supportsStockIcon: false,
      supportsVariant: false,
      supportsStage: false,
      variantLabel: '',
      variantOptions: []
    },
    sf6: {
      id: 'sf6',
      assetGameId: 'sf6',
      name: 'Street Fighter 6',
      shortName: 'SF6',
      previewBg: 'sf6',
      defaultFormat: 'FT3',
      hudType: 'top-wings',
      supportsPartner: false,
      supportsSecondaryChar: false,
      supportsStockIcon: false,
      supportsVariant: false,
      supportsStage: false,
      variantLabel: '',
      variantOptions: []
    },
    '2xko': {
      id: '2xko',
      assetGameId: 'riotpl',
      name: '2XKO',
      shortName: '2XKO',
      previewBg: '2xko',
      defaultFormat: 'FT3',
      hudType: '2xko-tag',
      supportsPartner: true,
      supportsSecondaryChar: true,
      supportsStockIcon: false,
      supportsVariant: true,
      supportsStage: false,
      variantLabel: 'Fuse',
      variantOptions: ['2X Assist', 'Double Down', 'Freestyle', 'Juggernaut', 'Sidekick', 'Teamfight'],
      fallbackChars: [
        'Ahri', 'Braum', 'Caitlyn', 'Darius', 'Ekko', 'Illaoi', 'Jinx', 'Teemo', 'Vi', 'Warwick', 'Yasuo'
      ]
    },
    ffcotw: {
      id: 'ffcotw',
      assetGameId: 'ffcotw',
      name: 'Fatal Fury: City of the Wolves',
      shortName: 'CotW',
      previewBg: 'ffcotw',
      defaultFormat: 'FT3',
      hudType: 'ffcotw-hud',
      supportsPartner: false,
      supportsSecondaryChar: false,
      supportsStockIcon: false,
      supportsVariant: true,
      supportsStage: false,
      variantLabel: 'Control Style',
      variantOptions: ['Arcade Style', 'Smart Style'],
      fallbackChars: [
        'Andy Bogard', 'B. Jenet', 'Billy Kane', 'Blue Mary', 'Chun-Li', 'Cristiano Ronaldo',
        'Duck King', 'Gato', 'Hokutomaru', 'Hotaru Futaba', 'Joe Higashi', 'Kain R. Heinlein',
        'Ken Masters', 'Kevin Rian', 'Kim Dong Hwan', 'Kim Jae Hoon', 'Mai Shiranui',
        'Marco Rodrigues', 'Mr. Big', 'Nightmare Geese', 'Preecha', 'Rock Howard',
        'Salvatore Ganacci', 'Terry Bogard', 'Tizoc', 'Vox Reaper', 'Wolfgang Krauser'
      ]
    },
    ssbu: {
      id: 'ssbu',
      assetGameId: 'ssbu',
      name: 'Super Smash Bros. Ultimate',
      shortName: 'SSBU',
      previewBg: 'ssbu',
      defaultFormat: 'BO5',
      hudType: 'ssbu-native',
      supportsPartner: true,
      supportsSecondaryChar: false,
      supportsStockIcon: true,
      supportsVariant: true,
      supportsStage: true,
      variantLabel: 'Port Color',
      variantOptions: ['P1 Red', 'P2 Blue', 'P3 Yellow', 'P4 Green', 'P5 Orange', 'P6 Cyan', 'P7 Pink', 'P8 Purple'],
      portColors: {
        'P1 Red': '#ff3837',
        'P2 Blue': '#308aff',
        'P3 Yellow': '#ffbc16',
        'P4 Green': '#29b548',
        'P5 Orange': '#fa8737',
        'P6 Cyan': '#2ed2eb',
        'P7 Pink': '#ff6b9d',
        'P8 Purple': '#9471ff'
      },
      fallbackStages: [
        'Battlefield', 'Small Battlefield', 'Final Destination', 'Pokemon Stadium 2',
        'Smashville', 'Town and City', 'Kalos Pokemon League', 'Hollow Bastion', 'Yoshi\'s Story'
      ],
      fallbackChars: [
        'Banjo & Kazooie', 'Bayonetta', 'Bowser', 'Byleth', 'Captain Falcon', 'Chrom', 'Cloud',
        'Corrin', 'Diddy Kong', 'Donkey Kong', 'Falco', 'Fox', 'Ganondorf', 'Greninja', 'Hero',
        'Incineroar', 'Inkling', 'Jigglypuff', 'Joker', 'Kazuya', 'Ken', 'King K. Rool', 'Kirby',
        'Link', 'Lucina', 'Luigi', 'Mario', 'Marth', 'Mega Man', 'Meta Knight', 'Mewtwo',
        'Min Min', 'Mr. Game & Watch', 'Mythra', 'Ness', 'Pac-Man', 'Palutena', 'Peach', 'Pikachu',
        'Pokemon Trainer', 'Pyra', 'R.O.B.', 'Richter', 'Ridley', 'Roy', 'Ryu', 'Samus', 'Sephiroth',
        'Sheik', 'Shulk', 'Snake', 'Sonic', 'Sora', 'Steve', 'Terry', 'Toon Link', 'Villager',
        'Wario', 'Wolf', 'Yoshi', 'Young Link', 'Zelda', 'Zero Suit Samus'
      ]
    },
    avatar: {
      id: 'avatar',
      assetGameId: 'altfg',
      name: 'Avatar Legends: The Fighting Game',
      shortName: 'AVATAR',
      previewBg: 'avatar',
      defaultFormat: 'FT3',
      hudType: 'avatar-hud',
      supportsPartner: false,
      supportsSecondaryChar: false,
      supportsStockIcon: false,
      supportsVariant: true,
      supportsStage: false,
      variantLabel: 'Support',
      variantOptions: [
        'Appa', 'Badgermole', 'Dark Spirit', 'Ghazan', 'Guru Pathik', 'Gyatso', 'Hakoda',
        'Imperial Firebender', 'Joo Dee', 'June', 'Kanna', 'Katara', 'Kelsang', 'Li & Lo',
        'Mai', 'Master Pakku', 'Ming-Hua', 'Momo', 'Naga', 'P\'Li', 'Piandao', 'Raava',
        'Ran & Shaw', 'Rangi', 'Roku', 'Sozin', 'Suki', 'The Big Bad Hippo', 'The Boulder',
        'Tonraq', 'Unalaq', 'Ursa', 'Vaatu', 'Yue', 'Yun', 'Zhao'
      ],
      fallbackChars: [
        'Aang', 'Avatar State Aang', 'Azula', 'Bolin', 'Iroh', 'Katara', 'Korra', 'Kyoshi',
        'Lin', 'Nightmare Korra', 'Ozai', 'Sokka', 'Tagah', 'Toph', 'Ty Lee', 'Zaheer', 'Zuko'
      ]
    },
    mk1: {
      id: 'mk1',
      assetGameId: 'mk1',
      name: 'Mortal Kombat 1',
      shortName: 'MK1',
      previewBg: 'mk1',
      defaultFormat: 'FT3',
      hudType: 'mk1-hud',
      supportsPartner: false,
      supportsSecondaryChar: false,
      supportsStockIcon: false,
      supportsVariant: true,
      supportsStage: false,
      variantLabel: 'Kameo',
      variantOptions: [
        'Cyrax', 'Darrius', 'Ferra', 'Frost', 'Goro', 'Jackson "Jax" Briggs', 'Janet Cage',
        'Kano', 'Khameleon', 'Kung Lao', 'Madam Bo', 'Mavado', 'Motaro', 'Sareena',
        'Scorpion', 'Sektor', 'Shujinko', 'Sonya Blade', 'Stryker', 'Sub-Zero', 'Tremor'
      ],
      fallbackChars: [
        'Ashrah', 'Baraka', 'Conan the Barbarian', 'Cyrax', 'Ermac', 'General Shao', 'Geras',
        'Ghostface', 'Havik', 'Homelander', 'Johnny Cage', 'Kenshi Takahashi', 'Kitana',
        'Kung Lao', 'Li Mei', 'Liu Kang', 'Mileena', 'Nitara', 'Noob Saibot', 'Omni-Man',
        'Peacemaker', 'Quan Chi', 'Raiden', 'Rain', 'Reiko', 'Reptile', 'Scorpion', 'Sektor',
        'Shang Tsung', 'Sindel', 'Smoke', 'Sub-Zero', 'T-1000', 'Takeda Takahashi', 'Tanya'
      ]
    }
  };

  /* =========================================================================
     2. BESPOKE GAME SCOREBAR PRESETS (2XKO, FATAL FURY: COTW, AVATAR, MK1, SSBU, T8 META)
     ========================================================================= */
  const GAME_THEMES = [
    /* =========================================================================
       VALQUIRIA ESPORTS — 14 OFFICIAL GAME SCOREBAR DESIGNS (+ 2 SF6 = 16 TOTAL)
       Brand Palette: #FF0050 (Crimson) · #FFFFFF (White) · #282828 (Charcoal) · #000000 (Black)
       Typography: Akira Expanded / Montserrat / Bebas Neue / Uni Sans
       ========================================================================= */

    /* --- 1. TEKKEN 8 (TK8) — 2 DESIGNS --- */
    {
      id: 'valq-tk8-blade',
      name: '★ Valquiria TK8 · Crimson Blade',
      cat: 'tekken',
      gameProfile: 'tekken8',
      gameTag: 'TK8',
      is2v2: false,
      layout: 'TK8 Blade',
      colors: ['#FF0050', '#000000', '#FFFFFF'],
      cfg: {
        gameProfile: 'tekken8',
        layout: 'blade',
        scorePos: 'inner',
        flagStyle: 'blade-twt',
        centerStyle: 'trapezoid',
        outerBlade: 'on',
        slant: 24,
        shape: 'blade-slant',
        font: 'Bebas Neue',
        italic: false
      },
      pv: {
        lay: 'blade', sh: 'blade', fs: 'blade', cs: 'trap', edge: true,
        bg1: 'linear-gradient(180deg, rgba(22,22,26,0.96), rgba(0,0,0,0.98))',
        bg2: 'linear-gradient(180deg, rgba(22,22,26,0.96), rgba(0,0,0,0.98))',
        p1: '#FF0050', p2: '#FF0050',
        sc1: 'linear-gradient(135deg, #FF0050, #B8003A)',
        sc2: 'linear-gradient(135deg, #FF0050, #B8003A)',
        sct: '#FFFFFF', sct2: '#FFFFFF',
        cbg: '#000000', cborder: '#FF0050', ct: '#FFFFFF',
        tx: '#FFFFFF', sp1: '#FF0050', sp2: '#FF0050',
        hudKind: 't8'
      },
      desc: 'Tekken 8 HUD-calibrated obsidian blade with razor #FF0050 Valquiria outer edges, slanted crimson score cores, and high-impact Bebas Neue lettering.'
    },
    {
      id: 'valq-tk8-white',
      name: 'Valquiria TK8 · Valkyrie White',
      cat: 'tekken',
      gameProfile: 'tekken8',
      gameTag: 'TK8',
      is2v2: false,
      layout: 'TK8 Crown',
      colors: ['#FFFFFF', '#FF0050', '#000000'],
      cfg: {
        gameProfile: 'tekken8',
        layout: 'crown',
        scorePos: 'inner',
        flagStyle: 'blade-twt',
        centerStyle: 'trapezoid',
        outerBlade: 'off',
        slant: 16,
        shape: 'diagonal',
        font: 'Montserrat',
        italic: false
      },
      pv: {
        lay: 'crown', sh: 'diag', fs: 'blade', cs: 'trap', edge: false, isLight: true, light: true,
        bg1: 'linear-gradient(180deg, #FFFFFF, #F2F2F5)',
        bg2: 'linear-gradient(180deg, #FFFFFF, #F2F2F5)',
        p1: '#FF0050', p2: '#000000',
        sc1: '#FF0050', sc2: '#000000',
        sct: '#FFFFFF', sct2: '#FFFFFF',
        cbg: '#000000', cborder: '#FF0050', ct: '#FFFFFF',
        tx: '#000000', sp1: '#FF0050', sp2: '#282828',
        hudKind: 't8'
      },
      desc: 'Crisp pure-white Tekken 8 crown plates inspired by the Valquiria brand lockup: #FF0050 P1 vs #000000 P2 score blocks for instant broadcast readability.'
    },

    /* --- 2. 2XKO (RIOT TAG FIGHTER) — 2 DESIGNS --- */
    {
      id: 'valq-2xko-crimson',
      name: '★ Valquiria 2XKO · Crimson Tag',
      cat: '2xko',
      gameProfile: '2xko',
      gameTag: '2XKO',
      is2v2: false,
      layout: '2XKO Tag',
      colors: ['#FF0050', '#282828', '#FFFFFF'],
      cfg: {
        gameProfile: '2xko',
        layout: '2xko-tag',
        scorePos: 'inner',
        flagStyle: 'blade-twt',
        centerStyle: 'hex',
        outerBlade: 'on',
        slant: 14,
        font: 'Montserrat',
        italic: false
      },
      pv: {
        lay: 'blade', sh: 'blade', fs: 'blade', cs: 'hex', edge: true,
        bg1: 'linear-gradient(90deg, #000000 0%, #1F1F24 100%)',
        bg2: 'linear-gradient(270deg, #000000 0%, #1F1F24 100%)',
        p1: '#FF0050', p2: '#FFFFFF',
        sc1: 'linear-gradient(135deg, #FF0050, #B8003A)',
        sc2: 'linear-gradient(135deg, #FFFFFF, #D8D8E0)',
        sct: '#FFFFFF', sct2: '#000000',
        cbg: '#000000', cborder: '#FF0050', ct: '#FFFFFF',
        tx: '#FFFFFF', sp1: '#FF0050', sp2: '#FFFFFF',
        hudKind: '2xko'
      },
      desc: 'Calibrated to 2XKO top HUD safe zones (clears dual portraits, HP & BREAK gauges): obsidian-graphite tag wings with #FF0050 vs #FFFFFF duo clarity and Fuse support.'
    },
    {
      id: 'valq-2xko-white',
      name: 'Valquiria 2XKO · Studio Tag',
      cat: '2xko',
      gameProfile: '2xko',
      gameTag: '2XKO',
      is2v2: false,
      layout: '2XKO Light',
      colors: ['#FFFFFF', '#FF0050', '#000000'],
      cfg: {
        gameProfile: '2xko',
        layout: '2xko-tag',
        scorePos: 'inner',
        flagStyle: 'bezel',
        centerStyle: 'trapezoid',
        outerBlade: 'off',
        slant: 12,
        font: 'Bebas Neue',
        italic: false
      },
      pv: {
        lay: 'blade', sh: 'diag', fs: 'bezel', cs: 'trap', edge: false, isLight: true, light: true,
        bg1: 'linear-gradient(180deg, #FFFFFF, #EFEFF3)',
        bg2: 'linear-gradient(180deg, #FFFFFF, #EFEFF3)',
        p1: '#FF0050', p2: '#000000',
        sc1: '#FF0050', sc2: '#000000',
        sct: '#FFFFFF', sct2: '#FFFFFF',
        cbg: '#000000', cborder: '#FF0050', ct: '#FFFFFF',
        tx: '#000000', sp1: '#FF0050', sp2: '#282828',
        hudKind: '2xko'
      },
      desc: 'Crisp pure-white 2XKO studio broadcast strip: zero HUD overlap, high-legibility #000000 ink typography, duo partner names, and #FF0050 crimson accents.'
    },

    /* --- 3. FATAL FURY: CITY OF THE WOLVES (COTW) — 2 DESIGNS --- */
    {
      id: 'valq-cotw-white',
      name: '★ Valquiria CotW · White Crown',
      cat: 'ffcotw',
      gameProfile: 'ffcotw',
      gameTag: 'COTW',
      is2v2: false,
      layout: 'CotW White',
      colors: ['#FFFFFF', '#FF0050', '#000000'],
      cfg: {
        gameProfile: 'ffcotw',
        layout: 'ffcotw-hud',
        scorePos: 'inner',
        flagStyle: 'blade-twt',
        centerStyle: 'trapezoid',
        outerBlade: 'on',
        slant: 14,
        font: 'Montserrat',
        italic: false
      },
      pv: {
        lay: 'blade', sh: 'diag', fs: 'blade', cs: 'trap', edge: true, isLight: true, light: true,
        bg1: 'linear-gradient(180deg, #FFFFFF, #F0F0F4)',
        bg2: 'linear-gradient(180deg, #FFFFFF, #F0F0F4)',
        p1: '#FF0050', p2: '#FF0050',
        sc1: 'linear-gradient(135deg, #FF0050, #B8003A)',
        sc2: 'linear-gradient(135deg, #FF0050, #B8003A)',
        sct: '#FFFFFF', sct2: '#FFFFFF',
        cbg: '#000000', cborder: '#FF0050', ct: '#FFFFFF',
        tx: '#000000', sp1: '#FF0050', sp2: '#FF0050',
        hudKind: 'ffcotw'
      },
      desc: 'Calibrated to Fatal Fury: CotW HUD safe zones with [A]/[S] control badge support: pure #FFFFFF Valquiria plates, #000000 ink, and vivid #FF0050 scores.'
    },
    {
      id: 'valq-cotw-crimson',
      name: 'Valquiria CotW · Crimson Wolf',
      cat: 'ffcotw',
      gameProfile: 'ffcotw',
      gameTag: 'COTW',
      is2v2: false,
      layout: 'CotW Dark',
      colors: ['#000000', '#FF0050', '#282828'],
      cfg: {
        gameProfile: 'ffcotw',
        layout: 'ffcotw-hud',
        scorePos: 'inner',
        flagStyle: 'fade-blend',
        centerStyle: 'trapezoid',
        outerBlade: 'on',
        slant: 16,
        font: 'Bebas Neue',
        italic: false
      },
      pv: {
        lay: 'blade', sh: 'bevel', fs: 'fade', cs: 'trap', edge: true,
        bg1: 'linear-gradient(180deg, #282828, #000000)',
        bg2: 'linear-gradient(180deg, #282828, #000000)',
        p1: '#FF0050', p2: '#FFFFFF',
        sc1: '#FF0050', sc2: '#FFFFFF',
        sct: '#FFFFFF', sct2: '#000000',
        cbg: '#000000', cborder: '#FF0050', ct: '#FFFFFF',
        tx: '#FFFFFF', sp1: '#FF0050', sp2: '#FFFFFF',
        hudKind: 'ffcotw'
      },
      desc: 'Dark South Town street-grit CotW bar: matte #282828/#000000 armor plates with fade-blended flags, Arcade/Smart indicator, and #FF0050 vs #FFFFFF contrast.'
    },

    /* --- 4. SUPER SMASH BROS. ULTIMATE (SSBU) — 2 DESIGNS (1v1 & 2v2) --- */
    {
      id: 'valq-ssbu-singles',
      name: '★ Valquiria SSBU · Crimson 1v1',
      cat: 'ssbu',
      gameProfile: 'ssbu',
      gameTag: 'SMASH',
      is2v2: false,
      layout: 'Slant 1v1',
      colors: ['#FF0050', '#000000', '#FFFFFF'],
      cfg: {
        gameProfile: 'ssbu',
        smashStyle: 'slant',
        smashVariant: 'slant-1v1',
        is2v2: false,
        layout: 'ssbu-native',
        scorePos: 'inner',
        flagStyle: 'classic',
        centerStyle: 'logo',
        outerBlade: 'off',
        slant: 14,
        font: 'Bebas Neue',
        italic: false
      },
      pv: {
        lay: 'ssbu', sh: 'diag', fs: 'classic', cs: 'hex', edge: true, smStyle: 'slant',
        bg1: 'linear-gradient(135deg, #240812, #000000)',
        bg2: 'linear-gradient(225deg, #282828, #000000)',
        p1: '#FF0050', p2: '#FFFFFF',
        sc1: 'linear-gradient(135deg, #FF0050, #B8003A)',
        sc2: '#FFFFFF',
        sct: '#FFFFFF', sct2: '#000000',
        cbg: '#000000', cborder: '#FF0050', ct: '#FFFFFF', tx: '#FFFFFF',
        sp1: '#FF0050', sp2: '#FFFFFF',
        hudKind: 'ssbu'
      },
      desc: 'Native Smash Ultimate 1v1 overlay with stock icons, port stripe, and top-edge clearance: angled obsidian blades with #FF0050 P1 vs #FFFFFF P2.'
    },
    {
      id: 'valq-ssbu-white',
      name: 'Valquiria SSBU · Studio White 2v2',
      cat: 'ssbu',
      gameProfile: 'ssbu',
      gameTag: 'SMASH',
      is2v2: true,
      layout: 'White 2v2',
      colors: ['#FFFFFF', '#FF0050', '#000000'],
      cfg: {
        gameProfile: 'ssbu',
        smashStyle: 'kagaribi',
        smashVariant: 'kagaribi-2v2',
        is2v2: true,
        layout: 'ssbu-native',
        scorePos: 'inner',
        flagStyle: 'classic',
        centerStyle: 'logo',
        outerBlade: 'off',
        slant: 0,
        font: 'Montserrat',
        italic: false
      },
      pv: {
        lay: 'ssbu', sh: 'flat', fs: 'classic', cs: 'flat', edge: false, smStyle: 'kagaribi', isLight: true, light: true,
        bg1: 'linear-gradient(180deg, #FFFFFF, #F0F0F4)',
        bg2: 'linear-gradient(180deg, #FFFFFF, #F0F0F4)',
        p1: '#FF0050', p2: '#000000',
        sc1: '#FF0050', sc2: '#000000',
        sct: '#FFFFFF', sct2: '#FFFFFF',
        cbg: '#FFFFFF', cborder: '#FF0050', ct: '#000000', tx: '#000000',
        sp1: '#FF0050', sp2: '#282828',
        hudKind: 'ssbu2v2'
      },
      desc: 'Doubles (2v2) daylight-white Smash Ultimate broadcast bar: crisp #FFFFFF plates with stacked teammate rows, 4 aligned stock icons, and #FF0050 vs #000000 caps.'
    },

    /* --- 5. AVATAR LEGENDS: THE FIGHTING GAME — 5 ATLA SERIES DESIGNS + 2 VALQUIRIA DESIGNS --- */
    {
      id: 'avatar-four-nations',
      name: '★ Avatar: Cuatro Naciones · Filigrana Imperial',
      cat: 'avatar',
      gameProfile: 'avatar',
      gameTag: 'AVATAR',
      is2v2: false,
      layout: 'Four Nations',
      colors: ['#e5b336', '#16110c', '#c8231a'],
      cfg: {
        gameProfile: 'avatar',
        avatarStyle: 'filigree',
        layout: 'avatar-hud',
        scorePos: 'inner',
        flagStyle: 'bezel',
        centerStyle: 'theme',
        outerBlade: 'off',
        slant: 0,
        font: 'Cinzel',
        italic: false
      },
      pv: {
        lay: 'avatar', sh: 'oct', fs: 'bezel', cs: 'pagoda', edge: false, avStyle: 'filigree',
        bg1: 'linear-gradient(180deg, #221a12 0%, #140f0a 56%, #0c0907 100%)',
        bg2: 'linear-gradient(180deg, #1b1815 0%, #110f0d 56%, #0a0908 100%)',
        p1: '#d97706', p2: '#2563eb',
        sc1: 'linear-gradient(180deg, #d1281d 0%, #8e140c 100%)',
        sc2: 'linear-gradient(180deg, #2563eb 0%, #153b87 100%)',
        sct: '#fffdf7', sct2: '#fffdf7',
        cbg: 'linear-gradient(180deg, #211911 0%, #0d0a07 100%)',
        cborder: '#e5b336', ct: '#fbe8a6', tx: '#faf3e3',
        sp1: '#f5c754', sp2: '#93c5fd',
        glow1: 'rgba(229,179,54,0.34)', glow2: 'rgba(37,99,235,0.34)',
        hudKind: 'avatar'
      },
      desc: 'Fiel a la secuencia de las Cuatro Naciones y al HUD cel-shaded de Avatar Legends: laca oscura con contorno entintado, filigrana china Huíwén (回), emblemas elementales en los hombros y placas doradas.'
    },
    {
      id: 'avatar-fire-vs-water',
      name: '★ Avatar: Agni Kai · Fuego vs. Agua',
      cat: 'avatar',
      gameProfile: 'avatar',
      gameTag: 'AVATAR',
      is2v2: false,
      layout: 'Agni Kai',
      colors: ['#dc2626', '#1a0907', '#0284c7'],
      cfg: {
        gameProfile: 'avatar',
        avatarStyle: 'agnikai',
        layout: 'avatar-hud',
        scorePos: 'inner',
        flagStyle: 'blade-twt',
        centerStyle: 'pill',
        outerBlade: 'off',
        slant: 14,
        font: 'Cinzel',
        italic: false
      },
      pv: {
        lay: 'avatar', sh: 'blade', fs: 'blade', cs: 'pill', edge: true, avStyle: 'agnikai',
        bg1: 'linear-gradient(95deg, #3c0d07 0%, #220906 54%, #120605 100%)',
        bg2: 'linear-gradient(265deg, #072645 0%, #0a1a32 54%, #071020 100%)',
        p1: '#f59e0b', p2: '#38bdf8',
        sc1: 'linear-gradient(155deg, #f97316 0%, #c81e1e 65%, #7f1d1d 100%)',
        sc2: 'radial-gradient(circle at 38% 35%, #7dd3fc 0%, #0284c7 58%, #082f49 100%)',
        sct: '#fffaf0', sct2: '#ffffff',
        cbg: 'linear-gradient(90deg, #6e1a0c 0%, #151015 47%, #151015 53%, #0a365e 100%)',
        cborder: '#f59e0b', ct: '#fff6e0', tx: '#fffaf2',
        sp1: '#fcd34d', sp2: '#7dd3fc',
        glow1: 'rgba(245,158,11,0.42)', glow2: 'rgba(56,189,248,0.42)',
        hudKind: 'avatar'
      },
      desc: 'Duelo ceremonial asimétrico Agni Kai: armadura serrada de la Nación del Fuego con cresta dorada en P1 frente a la ola curva de la Tribu Agua del Norte y orbe lunar en P2.'
    },
    {
      id: 'avatar-avatar-state',
      name: '★ Avatar: Estado Avatar · Templo del Aire',
      cat: 'avatar',
      gameProfile: 'avatar',
      gameTag: 'AVATAR',
      is2v2: false,
      layout: 'Avatar State',
      colors: ['#38bdf8', '#081326', '#f5c542'],
      cfg: {
        gameProfile: 'avatar',
        avatarStyle: 'spirit',
        layout: 'avatar-hud',
        scorePos: 'inner',
        flagStyle: 'fade-blend',
        centerStyle: 'pill',
        outerBlade: 'off',
        slant: 0,
        font: 'Cinzel',
        italic: false
      },
      pv: {
        lay: 'avatar', sh: 'round', fs: 'fade', cs: 'pill', edge: false, avStyle: 'spirit',
        bg1: 'linear-gradient(180deg, rgba(10,27,54,0.95) 0%, rgba(6,13,28,0.98) 100%)',
        bg2: 'linear-gradient(180deg, rgba(28,22,13,0.95) 0%, rgba(11,14,26,0.98) 100%)',
        p1: '#7dd3fc', p2: '#f5c542',
        sc1: 'radial-gradient(circle at 38% 34%, #f0f9ff 0%, #38bdf8 55%, #0369a1 100%)',
        sc2: 'radial-gradient(circle at 38% 34%, #fefce8 0%, #f59e0b 58%, #92400e 100%)',
        sct: '#041628', sct2: '#1a0f02',
        cbg: 'linear-gradient(180deg, #0d1f3c 0%, #061022 100%)',
        cborder: '#7dd3fc', ct: '#e0f2fe', tx: '#f8fafc',
        sp1: '#bae6fd', sp2: '#fde68a',
        glow1: 'rgba(125,211,252,0.44)', glow2: 'rgba(245,197,66,0.40)',
        hudKind: 'avatar'
      },
      desc: 'El clímax espiritual de Aang: piedra crepuscular del Templo del Aire con flechas luminosas de Maestro Aire en azul glacial, energía espiritual flotante y sellos de loto.'
    },
    {
      id: 'avatar-earth-kingdom',
      name: '★ Avatar: Reino Tierra · Moneda de Ba Sing Se',
      cat: 'avatar',
      gameProfile: 'avatar',
      gameTag: 'AVATAR',
      is2v2: false,
      layout: 'Ba Sing Se',
      colors: ['#10b981', '#0c1f16', '#d99b26'],
      cfg: {
        gameProfile: 'avatar',
        avatarStyle: 'jade',
        layout: 'avatar-hud',
        scorePos: 'inner',
        flagStyle: 'bezel',
        centerStyle: 'flat',
        outerBlade: 'off',
        slant: 0,
        font: 'Oswald',
        italic: false
      },
      pv: {
        lay: 'avatar', sh: 'oct', fs: 'bezel', cs: 'flat', edge: false, avStyle: 'jade',
        bg1: 'linear-gradient(180deg, #143324 0%, #0b1e15 62%, #07140e 100%)',
        bg2: 'linear-gradient(180deg, #2d220e 0%, #1a1308 62%, #100c05 100%)',
        p1: '#10b981', p2: '#d99b26',
        sc1: 'radial-gradient(circle at 38% 35%, #6ee7b7 0%, #059669 66%, #064e3b 100%)',
        sc2: 'radial-gradient(circle at 38% 35%, #fde68a 0%, #c27803 66%, #78350f 100%)',
        sct: '#04180f', sct2: '#1c1103',
        cbg: 'linear-gradient(180deg, #122c20 0%, #08150f 100%)',
        cborder: '#d99b26', ct: '#d1fae5', tx: '#f5f7f2',
        sp1: '#6ee7b7', sp2: '#fcd34d',
        glow1: 'rgba(16,185,129,0.34)', glow2: 'rgba(217,155,38,0.34)',
        hudKind: 'avatar'
      },
      desc: 'Monolito tallado de Ba Sing Se y Omashu: piedra basalto con vetas de jade esmeralda, bronce imperial y medallas de puntaje modeladas en la icónica moneda circular del Reino Tierra.'
    },
    {
      id: 'avatar-air-temple-light',
      name: '★ Avatar: Pergamino Nómada del Aire',
      cat: 'avatar',
      gameProfile: 'avatar',
      gameTag: 'AVATAR',
      is2v2: false,
      layout: 'ATLA Scroll',
      colors: ['#c2410c', '#f5e8cc', '#0369a1'],
      cfg: {
        gameProfile: 'avatar',
        avatarStyle: 'scroll',
        layout: 'avatar-hud',
        scorePos: 'inner',
        flagStyle: 'classic',
        centerStyle: 'flat',
        outerBlade: 'off',
        slant: 0,
        font: 'Cinzel',
        italic: false
      },
      pv: {
        lay: 'avatar', sh: 'scroll', fs: 'classic', cs: 'flat', edge: false, isLight: true, light: true, avStyle: 'scroll',
        bg1: 'linear-gradient(180deg, #faf2df 0%, #f1e2c1 58%, #e2ca9b 100%)',
        bg2: 'linear-gradient(180deg, #faf2df 0%, #f1e2c1 58%, #e2ca9b 100%)',
        p1: '#c2410c', p2: '#0369a1',
        sc1: 'radial-gradient(circle at 38% 34%, #ea580c 0%, #b91c1c 68%, #7f1d1d 100%)',
        sc2: 'radial-gradient(circle at 38% 34%, #0ea5e9 0%, #1d4ed8 68%, #1e3a8a 100%)',
        sct: '#fffdf7', sct2: '#fffdf7',
        cbg: 'linear-gradient(180deg, #3b2010 0%, #1e0f07 100%)',
        cborder: '#d4a23a', ct: '#fef3c7', tx: '#1c120a',
        sp1: '#b43408', sp2: '#0369a1',
        glow1: 'rgba(194,65,12,0.26)', glow2: 'rgba(3,105,161,0.26)',
        hudKind: 'avatar'
      },
      desc: 'Inspirado en las cartas de título de los Libros de Avatar: pergamino de papel arroz con rodillos de madera lacada, remates de latón, tinta sumi-e sin sombra, sellos hanko y nubes espirales del Aire.'
    },
    {
      id: 'valq-avatar-crest',
      name: 'Valquiria Avatar · Obsidian Crest',
      cat: 'avatar',
      gameProfile: 'avatar',
      gameTag: 'AVATAR',
      is2v2: false,
      layout: 'Avatar Crest',
      colors: ['#000000', '#FF0050', '#FFFFFF'],
      cfg: {
        gameProfile: 'avatar',
        layout: 'avatar-hud',
        scorePos: 'inner',
        flagStyle: 'fade-blend',
        centerStyle: 'trapezoid',
        outerBlade: 'off',
        slant: 0,
        font: 'Montserrat',
        italic: false
      },
      pv: {
        lay: 'avatar', sh: 'bevel', fs: 'fade', cs: 'trap', edge: false, avStyle: 'valq-crest',
        bg1: 'linear-gradient(180deg, #242428 0%, #000000 100%)',
        bg2: 'linear-gradient(180deg, #242428 0%, #000000 100%)',
        p1: '#FF0050', p2: '#FF0050',
        sc1: 'linear-gradient(180deg, #FF0050 0%, #B8003A 100%)',
        sc2: 'linear-gradient(180deg, #FF0050 0%, #B8003A 100%)',
        sct: '#FFFFFF', sct2: '#FFFFFF',
        cbg: 'linear-gradient(180deg, #18181C 0%, #000000 100%)',
        cborder: '#FF0050', ct: '#FFFFFF', tx: '#FFFFFF',
        sp1: '#FF0050', sp2: '#FF0050',
        hudKind: 'avatar'
      },
      desc: 'Calibrated 1:1 to Avatar Legends 1920x1080 safe zones (clears portraits, WINS text, 41 diamond timer & HP bars): chamfered obsidian plates with #FF0050 chevron scores & Valquiria rail.'
    },
    {
      id: 'valq-avatar-white',
      name: 'Valquiria Avatar · Ink & Crimson',
      cat: 'avatar',
      gameProfile: 'avatar',
      gameTag: 'AVATAR',
      is2v2: false,
      layout: 'Avatar Ink',
      colors: ['#FFFFFF', '#000000', '#FF0050'],
      cfg: {
        gameProfile: 'avatar',
        layout: 'avatar-hud',
        scorePos: 'inner',
        flagStyle: 'bezel',
        centerStyle: 'trapezoid',
        outerBlade: 'off',
        slant: 0,
        font: 'Bebas Neue',
        italic: false
      },
      pv: {
        lay: 'avatar', sh: 'flat', fs: 'bezel', cs: 'trap', edge: false, avStyle: 'valq-white', isLight: true, light: true,
        bg1: 'linear-gradient(180deg, #FFFFFF 0%, #F2F2F5 100%)',
        bg2: 'linear-gradient(180deg, #FFFFFF 0%, #F2F2F5 100%)',
        p1: '#FF0050', p2: '#000000',
        sc1: '#FF0050', sc2: '#000000',
        sct: '#FFFFFF', sct2: '#FFFFFF',
        cbg: '#000000',
        cborder: '#FF0050', ct: '#FFFFFF', tx: '#000000',
        sp1: '#FF0050', sp2: '#282828',
        hudKind: 'avatar'
      },
      desc: 'Editorial ink-on-white Avatar Legends HUD overlay (zero overlap with WINS, portraits, or 41 timer): pure #FFFFFF plates, crisp shadowless #000000 ink, and #FF0050 seal scores.'
    },

    /* --- 6. MORTAL KOMBAT 1 (MK1) — 2 DESIGNS --- */
    {
      id: 'valq-mk1-blood',
      name: '★ Valquiria MK1 · Blood & Steel',
      cat: 'mk1',
      gameProfile: 'mk1',
      gameTag: 'MK1',
      is2v2: false,
      layout: 'MK1 Steel',
      colors: ['#000000', '#FF0050', '#282828'],
      cfg: {
        gameProfile: 'mk1',
        layout: 'mk1-hud',
        scorePos: 'inner',
        flagStyle: 'blade-twt',
        centerStyle: 'trapezoid',
        outerBlade: 'off',
        slant: 14,
        font: 'Bebas Neue',
        italic: false
      },
      pv: {
        lay: 'mk1', sh: 'bevel', fs: 'blade', cs: 'trap', edge: false,
        bg1: 'linear-gradient(180deg, #282828, #000000)',
        bg2: 'linear-gradient(180deg, #282828, #000000)',
        p1: '#FF0050', p2: '#FF0050',
        sc1: 'linear-gradient(180deg, #FF0050, #7A0027)',
        sc2: 'linear-gradient(180deg, #FF0050, #7A0027)',
        sct: '#FFFFFF', sct2: '#FFFFFF',
        cbg: '#000000', cborder: '#FF0050', ct: '#FFFFFF',
        tx: '#FFFFFF', sp1: '#FF0050', sp2: '#FF0050',
        hudKind: 'mk1'
      },
      desc: 'Calibrated to MK1 safe zones (clears 4 win orbs & 89 Enso timer with Kameo badge support): forged #282828/#000000 steel wings and deep #FF0050 crimson score cores.'
    },
    {
      id: 'valq-mk1-white',
      name: 'Valquiria MK1 · Studio Blade',
      cat: 'mk1',
      gameProfile: 'mk1',
      gameTag: 'MK1',
      is2v2: false,
      layout: 'MK1 White',
      colors: ['#FFFFFF', '#FF0050', '#000000'],
      cfg: {
        gameProfile: 'mk1',
        layout: 'mk1-hud',
        scorePos: 'inner',
        flagStyle: 'bezel',
        centerStyle: 'trapezoid',
        outerBlade: 'off',
        slant: 12,
        font: 'Montserrat',
        italic: false
      },
      pv: {
        lay: 'mk1', sh: 'flat', fs: 'bezel', cs: 'trap', edge: false, isLight: true, light: true,
        bg1: 'linear-gradient(180deg, #FFFFFF, #EFEFF3)',
        bg2: 'linear-gradient(180deg, #FFFFFF, #EFEFF3)',
        p1: '#FF0050', p2: '#000000',
        sc1: '#FF0050', sc2: '#000000',
        sct: '#FFFFFF', sct2: '#FFFFFF',
        cbg: '#000000', cborder: '#FF0050', ct: '#FFFFFF',
        tx: '#000000', sp1: '#FF0050', sp2: '#282828',
        hudKind: 'mk1'
      },
      desc: 'High-contrast white Mortal Kombat 1 broadcast strip clearing win orbs & Enso timer: sharp #FFFFFF plates, crisp #000000 ink, and #FF0050 accents.'
    },

    /* --- 7. UNIVERSAL / FGC — 2 DESIGNS --- */
    {
      id: 'valq-fgc-signature',
      name: '★ Valquiria Universal · Signature',
      cat: 'fgc',
      gameProfile: 'tekken8',
      gameTag: 'FGC',
      is2v2: false,
      layout: 'Universal Pro',
      colors: ['#000000', '#FF0050', '#FFFFFF'],
      cfg: {
        gameProfile: 'tekken8',
        layout: 'crown',
        scorePos: 'inner',
        flagStyle: 'blade-twt',
        centerStyle: 'trapezoid',
        outerBlade: 'on',
        slant: 14,
        shape: 'diagonal',
        font: 'Montserrat',
        italic: false
      },
      pv: {
        lay: 'crown', sh: 'diag', fs: 'blade', cs: 'trap', edge: true,
        bg1: 'linear-gradient(180deg, #1E1E22, #000000)',
        bg2: 'linear-gradient(180deg, #1E1E22, #000000)',
        p1: '#FF0050', p2: '#FF0050',
        sc1: '#FF0050', sc2: '#FF0050',
        sct: '#FFFFFF', sct2: '#FFFFFF',
        cbg: '#000000', cborder: '#FF0050', ct: '#FFFFFF',
        tx: '#FFFFFF', sp1: '#FF0050', sp2: '#FF0050',
        hudKind: 't8'
      },
      desc: 'Flagship all-game Valquiria Esports scorebar: balanced top-crown geometry in pure #000000, #282828, #FFFFFF, and #FF0050 built for any fighting game.'
    },
    {
      id: 'valq-fgc-mono',
      name: 'Valquiria Universal · Noir White',
      cat: 'fgc',
      gameProfile: 'tekken8',
      gameTag: 'FGC',
      is2v2: false,
      layout: 'Universal Clean',
      colors: ['#FFFFFF', '#000000', '#FF0050'],
      cfg: {
        gameProfile: 'tekken8',
        layout: 'crown',
        scorePos: 'outer',
        flagStyle: 'classic',
        centerStyle: 'flat',
        outerBlade: 'off',
        slant: 10,
        shape: 'flat',
        font: 'Montserrat',
        italic: false
      },
      pv: {
        lay: 'crown', sh: 'flat', fs: 'classic', cs: 'flat', edge: false, outer: true, isLight: true, light: true,
        bg1: '#FFFFFF',
        bg2: '#FFFFFF',
        p1: '#000000', p2: '#000000',
        sc1: '#000000', sc2: '#000000',
        sct: '#FFFFFF', sct2: '#FFFFFF',
        cbg: '#FF0050', cborder: '#000000', ct: '#FFFFFF',
        tx: '#000000', sp1: '#FF0050', sp2: '#FF0050',
        hudKind: 't8'
      },
      desc: 'Ultra-clean editorial Valquiria broadcast bar: stark #FFFFFF plates, solid #000000 outer score blocks, and a vivid #FF0050 center round banner.'
    }

    /* =========================================================================
       NATIVE GAME SCOREBAR PRESETS (COMMENTED OUT & HIDDEN PER VALQUIRIA SUITE)
       ========================================================================= */
    //     /* --- 2XKO (Riot Tag Fighter — 7 Bespoke Presets calibrated to 35px top HUD safe strip!) --- */
    //     {
    //       id: '2xko-tag-pro',
    //       name: '★ 2XKO Tag Duo Pro HUD',
    //       cat: '2xko',
    //       gameProfile: '2xko',
    //       gameTag: '2XKO',
    //       is2v2: false,
    //       layout: '2XKO Tag',
    //       colors: ['#ccff00', '#0b0e14', '#00f5a0'],
    //       cfg: {
    //         gameProfile: '2xko',
    //         layout: '2xko-tag',
    //         scorePos: 'inner',
    //         flagStyle: 'blade-twt',
    //         centerStyle: 'hex',
    //         outerBlade: 'on',
    //         slant: 14,
    //         font: 'Chakra Petch',
    //         italic: true
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'blade', fs: 'blade', cs: 'hex', edge: true,
    //         bg1: 'linear-gradient(90deg, #0b0e14 0%, #111927 100%)',
    //         bg2: 'linear-gradient(270deg, #0b0e14 0%, #111927 100%)',
    //         p1: '#ccff00', p2: '#00e5ff',
    //         sc1: 'linear-gradient(135deg, #ccff00, #84cc16)',
    //         sc2: 'linear-gradient(135deg, #00e5ff, #0284c7)',
    //         sct: '#090c10', sct2: '#061018',
    //         cbg: 'linear-gradient(180deg, #121822, #090c11)',
    //         cborder: '#ccff00', ct: '#ccff00', tx: '#ffffff',
    //         sp1: '#ccff00', sp2: '#38bdf8',
    //         glow1: 'rgba(204,255,0,0.32)', glow2: 'rgba(0,229,255,0.32)',
    //         hudKind: '2xko'
    //       },
    //       desc: 'Calibrated to 2XKO HUD: slim top bars clearing dual portraits, stacked health & BREAK gauges, open center crest, dual champions & Fuse badge.'
    //     },
    //     {
    //       id: '2xko-pulse-neon',
    //       name: '★ 2XKO Runeterra Pulse',
    //       cat: '2xko',
    //       gameProfile: '2xko',
    //       gameTag: '2XKO',
    //       is2v2: false,
    //       layout: '2XKO Neon',
    //       colors: ['#ff2e63', '#120c24', '#00f0ff'],
    //       cfg: {
    //         gameProfile: '2xko',
    //         layout: '2xko-tag',
    //         scorePos: 'inner',
    //         flagStyle: 'fade-blend',
    //         centerStyle: 'trapezoid',
    //         outerBlade: 'on',
    //         slant: 14,
    //         font: 'Orbitron',
    //         italic: true
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'blade', fs: 'fade', cs: 'trap', edge: true,
    //         bg1: 'linear-gradient(90deg, #1b0a1e 0%, #101324 100%)',
    //         bg2: 'linear-gradient(270deg, #091a2a 0%, #101324 100%)',
    //         p1: '#ff2e63', p2: '#00f0ff',
    //         sc1: 'linear-gradient(135deg, #ff2e63, #be123c)',
    //         sc2: 'linear-gradient(135deg, #00f0ff, #2563eb)',
    //         sct: '#ffffff', sct2: '#06111e',
    //         cbg: 'linear-gradient(180deg, #19132c, #0a0814)',
    //         cborder: '#facc15', ct: '#fde047', tx: '#ffffff',
    //         sp1: '#ff6b8b', sp2: '#67e8f9',
    //         glow1: 'rgba(255,46,99,0.34)', glow2: 'rgba(0,240,255,0.34)',
    //         hudKind: '2xko'
    //       },
    //       desc: 'High-voltage crimson vs. cyber-cyan 2XKO scorebar with point+assist champion tags, smooth fade flags, and official Fuse icon support.'
    //     },
    //     {
    //       id: '2xko-zaun-chemtech',
    //       name: '★ 2XKO Zaun Chemtech',
    //       cat: '2xko',
    //       gameProfile: '2xko',
    //       gameTag: '2XKO',
    //       is2v2: false,
    //       layout: '2XKO Zaun',
    //       colors: ['#10b981', '#071412', '#ec4899'],
    //       cfg: {
    //         gameProfile: '2xko',
    //         layout: '2xko-tag',
    //         scorePos: 'inner',
    //         flagStyle: 'blade-twt',
    //         centerStyle: 'hex',
    //         outerBlade: 'on',
    //         slant: 16,
    //         font: 'Chakra Petch',
    //         italic: true
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'blade', fs: 'blade', cs: 'hex', edge: true,
    //         bg1: 'linear-gradient(90deg, #061b16 0%, #0d161b 100%)',
    //         bg2: 'linear-gradient(270deg, #21091c 0%, #10121b 100%)',
    //         p1: '#10b981', p2: '#ec4899',
    //         sc1: 'linear-gradient(135deg, #34d399, #059669)',
    //         sc2: 'linear-gradient(135deg, #f472b6, #db2777)',
    //         sct: '#051510', sct2: '#ffffff',
    //         cbg: 'linear-gradient(180deg, #0d1f1b, #060d0c)',
    //         cborder: '#34d399', ct: '#6ee7b7', tx: '#f8fafc',
    //         sp1: '#34d399', sp2: '#f472b6',
    //         glow1: 'rgba(16,185,129,0.38)', glow2: 'rgba(236,72,153,0.38)',
    //         hudKind: '2xko'
    //       },
    //       desc: 'Zaun Undercity chemtech-emerald vs. Jinx shimmer-magenta angled blades calibrated to 2XKO top HUD with radioactive hex center crest.'
    //     },
    //     {
    //       id: '2xko-piltover-gold',
    //       name: '★ 2XKO Piltover Hextech',
    //       cat: '2xko',
    //       gameProfile: '2xko',
    //       gameTag: '2XKO',
    //       is2v2: false,
    //       layout: '2XKO Hex',
    //       colors: ['#eab308', '#0f172a', '#38bdf8'],
    //       cfg: {
    //         gameProfile: '2xko',
    //         layout: '2xko-tag',
    //         scorePos: 'inner',
    //         flagStyle: 'bezel',
    //         centerStyle: 'hex',
    //         outerBlade: 'on',
    //         slant: 12,
    //         font: 'Exo 2',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'diag', fs: 'bezel', cs: 'hex', edge: true,
    //         bg1: 'linear-gradient(90deg, #0f172a 0%, #1e293b 100%)',
    //         bg2: 'linear-gradient(270deg, #0f172a 0%, #1e293b 100%)',
    //         p1: '#eab308', p2: '#38bdf8',
    //         sc1: 'linear-gradient(135deg, #fde047, #ca8a04)',
    //         sc2: 'linear-gradient(135deg, #38bdf8, #0284c7)',
    //         sct: '#0b0e14', sct2: '#05121e',
    //         cbg: 'linear-gradient(180deg, #172554, #0b1224)',
    //         cborder: '#eab308', ct: '#fde047', tx: '#ffffff',
    //         sp1: '#fde047', sp2: '#7dd3fc',
    //         glow1: 'rgba(234,179,8,0.34)', glow2: 'rgba(56,189,248,0.34)',
    //         hudKind: '2xko'
    //       },
    //       desc: 'Piltover gilded brass & arcane hextech-blue plates with forged gold borders, bezel-framed flags, and jewel-navy center crest.'
    //     },
    //     {
    //       id: '2xko-noxus-crimson',
    //       name: '★ 2XKO Noxus Ironblood',
    //       cat: '2xko',
    //       gameProfile: '2xko',
    //       gameTag: '2XKO',
    //       is2v2: false,
    //       layout: '2XKO Noxus',
    //       colors: ['#dc2626', '#14090c', '#f59e0b'],
    //       cfg: {
    //         gameProfile: '2xko',
    //         layout: '2xko-tag',
    //         scorePos: 'inner',
    //         flagStyle: 'blade-twt',
    //         centerStyle: 'trapezoid',
    //         outerBlade: 'on',
    //         slant: 16,
    //         font: 'Russo One',
    //         italic: true
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'blade', fs: 'blade', cs: 'trap', edge: true,
    //         bg1: 'linear-gradient(90deg, #210a0d 0%, #110c0f 100%)',
    //         bg2: 'linear-gradient(270deg, #1f1407 0%, #110c0f 100%)',
    //         p1: '#dc2626', p2: '#f59e0b',
    //         sc1: 'linear-gradient(135deg, #ef4444, #991b1b)',
    //         sc2: 'linear-gradient(135deg, #fbbf24, #b45309)',
    //         sct: '#ffffff', sct2: '#140c04',
    //         cbg: 'linear-gradient(180deg, #1f0c10, #0c0608)',
    //         cborder: '#ef4444', ct: '#fca5a5', tx: '#ffffff',
    //         sp1: '#f87171', sp2: '#fcd34d',
    //         glow1: 'rgba(220,38,38,0.40)', glow2: 'rgba(245,158,11,0.36)',
    //         hudKind: '2xko'
    //       },
    //       desc: 'Brutalist Darius & Noxian war-iron blades: heavy dark steel, blood-crimson vs. forged amber score wedges, and razor trapezoid crest.'
    //     },
    //     {
    //       id: '2xko-ionia-spirit',
    //       name: '★ 2XKO Ionia Spirit Blossom',
    //       cat: '2xko',
    //       gameProfile: '2xko',
    //       gameTag: '2XKO',
    //       is2v2: false,
    //       layout: '2XKO Spirit',
    //       colors: ['#fb7185', '#171026', '#2dd4bf'],
    //       cfg: {
    //         gameProfile: '2xko',
    //         layout: '2xko-tag',
    //         scorePos: 'inner',
    //         flagStyle: 'fade-blend',
    //         centerStyle: 'pill',
    //         outerBlade: 'off',
    //         slant: 10,
    //         font: 'Rajdhani',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'round', fs: 'fade', cs: 'pill', edge: false,
    //         bg1: 'linear-gradient(90deg, rgba(42,16,44,0.92), rgba(20,16,38,0.92))',
    //         bg2: 'linear-gradient(270deg, rgba(11,38,44,0.92), rgba(20,16,38,0.92))',
    //         p1: '#fb7185', p2: '#2dd4bf',
    //         sc1: 'linear-gradient(135deg, #fb7185, #be185d)',
    //         sc2: 'linear-gradient(135deg, #2dd4bf, #0d9488)',
    //         sct: '#ffffff', sct2: '#041d1a',
    //         cbg: 'linear-gradient(180deg, #23163b, #120c21)',
    //         cborder: '#c084fc', ct: '#f5d0fe', tx: '#ffffff',
    //         sp1: '#fda4af', sp2: '#5eead4',
    //         glow1: 'rgba(251,113,133,0.34)', glow2: 'rgba(45,212,191,0.34)',
    //         hudKind: '2xko'
    //       },
    //       desc: 'Ethereal Yasuo & Ahri Spirit Blossom aesthetic: midnight-plum translucent plates, sakura pink vs. spirit turquoise fade flags & luminous crest.'
    //     },
    //     {
    //       id: '2xko-riot-clean-white',
    //       name: '★ 2XKO Riot LAN Light',
    //       cat: '2xko',
    //       gameProfile: '2xko',
    //       gameTag: '2XKO',
    //       is2v2: false,
    //       layout: '2XKO Light',
    //       colors: ['#84cc16', '#f8fafc', '#2563eb'],
    //       cfg: {
    //         gameProfile: '2xko',
    //         layout: '2xko-tag',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'trapezoid',
    //         outerBlade: 'on',
    //         slant: 14,
    //         font: 'Montserrat',
    //         italic: true
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'blade', fs: 'classic', cs: 'trap', edge: true, isLight: true,
    //         bg1: 'linear-gradient(180deg, #ffffff 0%, #e5ecf4 100%)',
    //         bg2: 'linear-gradient(180deg, #ffffff 0%, #e5ecf4 100%)',
    //         p1: '#84cc16', p2: '#2563eb',
    //         sc1: 'linear-gradient(135deg, #a3e635, #65a30d)',
    //         sc2: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
    //         sct: '#090d06', sct2: '#ffffff',
    //         cbg: 'linear-gradient(180deg, #0f172a, #090d16)',
    //         cborder: '#a3e635', ct: '#bef264', tx: '#0f172a',
    //         sp1: '#4d7c0f', sp2: '#1d4ed8',
    //         glow1: 'rgba(132,204,22,0.28)', glow2: 'rgba(37,99,235,0.28)',
    //         hudKind: '2xko'
    //       },
    //       desc: 'Crisp Riot Esports daylight broadcast overlay: pure alabaster wings, jet-black typography, signature volt-lime vs. cobalt score wedges.'
    //     },
    // 
    //     /* --- AVATAR LEGENDS: THE FIGHTING GAME (Activated & Upgraded in Active Section #5 above!) --- */
    // 
    //     /* --- MORTAL KOMBAT 1 (5 Architecturally Unique Presets — ZERO Overlap on ALL 4 Round Orbs, 89 Enso Timer & HP!) --- */
    //     {
    //       id: 'mk1-dragon-socket',
    //       name: '★ MK1 Dragon Orb Sockets',
    //       cat: 'mk1',
    //       gameProfile: 'mk1',
    //       gameTag: 'MK1',
    //       is2v2: false,
    //       layout: 'Orb Cutouts',
    //       colors: ['#eab308', '#140e09', '#38bdf8'],
    //       cfg: {
    //         gameProfile: 'mk1',
    //         mk1Style: 'sockets',
    //         layout: 'mk1-hud',
    //         scorePos: 'inner',
    //         flagStyle: 'bezel',
    //         centerStyle: 'trapezoid',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Cinzel',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'oct', fs: 'bezel', cs: 'under', edge: false, mkStyle: 'sockets',
    //         bg1: 'linear-gradient(180deg, #1d150c 0%, #0b0805 100%)',
    //         bg2: 'linear-gradient(180deg, #101826 0%, #070a10 100%)',
    //         p1: '#f59e0b', p2: '#38bdf8',
    //         sc1: 'linear-gradient(180deg, #fde047, #b45309)',
    //         sc2: 'linear-gradient(180deg, #38bdf8, #1d4ed8)',
    //         sct: '#0d0904', sct2: '#ffffff',
    //         cbg: 'linear-gradient(180deg, #24190c, #0d0905)',
    //         cborder: '#eab308', ct: '#fde047', tx: '#faf5eb',
    //         sp1: '#fde047', sp2: '#7dd3fc',
    //         glow1: 'rgba(234,179,8,0.40)', glow2: 'rgba(56,189,248,0.36)',
    //         hudKind: 'mk1'
    //       },
    //       desc: 'Kazuya-Fists inspired MK1 centerpiece: carved dragon-scale filigree plates with 4 precision circular cutouts mounting MK1\'s in-game round orbs + lower Enso cradle!'
    //     },
    //     {
    //       id: 'mk1-enso-ink',
    //       name: '★ MK1 Enso Ink Scroll',
    //       cat: 'mk1',
    //       gameProfile: 'mk1',
    //       gameTag: 'MK1',
    //       is2v2: false,
    //       layout: 'Sumi-e Ink',
    //       colors: ['#dc2626', '#f2e4c9', '#1c110a'],
    //       cfg: {
    //         gameProfile: 'mk1',
    //         mk1Style: 'enso',
    //         layout: 'mk1-hud',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'flat',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Cinzel',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'crown', sh: 'ink', fs: 'classic', cs: 'under', edge: false, isLight: true, mkStyle: 'enso',
    //         bg1: 'linear-gradient(180deg, #f5e8cc 0%, #dcc59b 100%)',
    //         bg2: 'linear-gradient(180deg, #f5e8cc 0%, #dcc59b 100%)',
    //         p1: '#b91c1c', p2: '#1e3a8a',
    //         sc1: 'radial-gradient(circle, #dc2626, #7f1d1d)',
    //         sc2: 'radial-gradient(circle, #1d4ed8, #172554)',
    //         sct: '#fff7ed', sct2: '#eff6ff',
    //         cbg: 'linear-gradient(180deg, #24150c, #120905)',
    //         cborder: '#d97706', ct: '#fde68a', tx: '#1c110a',
    //         sp1: '#991b1b', sp2: '#1e3a8a',
    //         glow1: 'rgba(185,28,28,0.30)', glow2: 'rgba(30,58,138,0.30)',
    //         hudKind: 'mk1'
    //       },
    //       desc: 'Matches MK1\'s native parchment health bars & Enso brushstroke timer 1:1 — aged scroll wings, circular crimson/cobalt wax-seal scores, ink halo & 100% clear round orbs.'
    //     },
    //     {
    //       id: 'mk1-shirai-lin-kuei',
    //       name: '★ MK1 Kunai vs Ice Spear',
    //       cat: 'mk1',
    //       gameProfile: 'mk1',
    //       gameTag: 'MK1',
    //       is2v2: false,
    //       layout: 'Clan Weapons',
    //       colors: ['#f59e0b', '#0d1119', '#38bdf8'],
    //       cfg: {
    //         gameProfile: 'mk1',
    //         mk1Style: 'clans',
    //         layout: 'mk1-hud',
    //         scorePos: 'inner',
    //         flagStyle: 'fade-blend',
    //         centerStyle: 'trapezoid',
    //         outerBlade: 'on',
    //         slant: 14,
    //         font: 'Chakra Petch',
    //         italic: true
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'blade', fs: 'fade', cs: 'under', edge: true, mkStyle: 'clans',
    //         bg1: 'linear-gradient(90deg, #291605 0%, #101218 100%)',
    //         bg2: 'linear-gradient(270deg, #062038 0%, #101218 100%)',
    //         p1: '#f59e0b', p2: '#38bdf8',
    //         sc1: 'linear-gradient(135deg, #fbbf24, #d97706)',
    //         sc2: 'linear-gradient(135deg, #38bdf8, #0284c7)',
    //         sct: '#0d0904', sct2: '#04121f',
    //         cbg: 'linear-gradient(90deg, #3d2106, #0d1119 50%, #072844)',
    //         cborder: '#f59e0b', ct: '#fef3c7', tx: '#ffffff',
    //         sp1: '#fbbf24', sp2: '#7dd3fc',
    //         glow1: 'rgba(245,158,11,0.44)', glow2: 'rgba(56,189,248,0.44)',
    //         hudKind: 'mk1'
    //       },
    //       desc: 'Asymmetric Scorpion vs. Sub-Zero weaponry: forged Shirai Ryu Kunai & chain links on P1 vs. faceted Lin Kuei ice-crystal blade on P2, framing all 4 orbs untouched.'
    //     },
    //     {
    //       id: 'mk1-hourglass-glass',
    //       name: '★ MK1 Hourglass Astrolabe',
    //       cat: 'mk1',
    //       gameProfile: 'mk1',
    //       gameTag: 'MK1',
    //       is2v2: false,
    //       layout: 'Glass Relics',
    //       colors: ['#fde047', '#0c101c', '#38bdf8'],
    //       cfg: {
    //         gameProfile: 'mk1',
    //         mk1Style: 'hourglass',
    //         layout: 'mk1-hud',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'pill',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Rajdhani',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'crown', sh: 'round', fs: 'classic', cs: 'under', edge: false, mkStyle: 'hourglass',
    //         bg1: 'linear-gradient(180deg, rgba(16,20,34,0.82), rgba(8,10,18,0.88))',
    //         bg2: 'linear-gradient(180deg, rgba(16,20,34,0.82), rgba(8,10,18,0.88))',
    //         p1: '#fde047', p2: '#38bdf8',
    //         sc1: 'linear-gradient(135deg, rgba(253,224,71,0.92), rgba(202,138,4,0.92))',
    //         sc2: 'linear-gradient(135deg, rgba(56,189,248,0.92), rgba(29,78,216,0.92))',
    //         sct: '#0b0c12', sct2: '#ffffff',
    //         cbg: 'rgba(14,18,30,0.86)',
    //         cborder: '#fde047', ct: '#fef08a', tx: '#ffffff',
    //         sp1: '#fde047', sp2: '#7dd3fc',
    //         glow1: 'rgba(253,224,71,0.34)', glow2: 'rgba(56,189,248,0.34)',
    //         hudKind: 'mk1'
    //       },
    //       desc: 'Liu Kang Sands of Time astrolabe: frosted cosmic glass panels, brass clockwork orb sockets framing all 4 round orbs & concentric golden ring hugging the 89 timer.'
    //     },
    //     {
    //       id: 'mk1-evo-broadcast',
    //       name: '★ MK1 EVO Pro Broadcast',
    //       cat: 'mk1',
    //       gameProfile: 'mk1',
    //       gameTag: 'MK1',
    //       is2v2: false,
    //       layout: 'MK1 EVO',
    //       colors: ['#2563eb', '#0b0d14', '#ffffff'],
    //       cfg: {
    //         gameProfile: 'mk1',
    //         mk1Style: 'evo',
    //         layout: 'mk1-hud',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'flat',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Barlow Condensed',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'crown', sh: 'flat', fs: 'classic', cs: 'under', edge: false, mkStyle: 'evo',
    //         bg1: 'linear-gradient(180deg, #10141f 0%, #07090f 100%)',
    //         bg2: 'linear-gradient(180deg, #10141f 0%, #07090f 100%)',
    //         p1: '#2563eb', p2: '#2563eb',
    //         sc1: '#ffffff', sc2: '#ffffff',
    //         sct: '#090b12', sct2: '#090b12',
    //         cbg: 'linear-gradient(90deg, #1d4ed8, #2563eb, #1d4ed8)',
    //         cborder: '#60a5fa', ct: '#ffffff', tx: '#ffffff',
    //         sp1: '#93c5fd', sp2: '#93c5fd',
    //         glow1: 'rgba(37,99,235,0.34)', glow2: 'rgba(37,99,235,0.34)',
    //         hudKind: 'mk1'
    //       },
    //       desc: 'Crisp EVO Major MK1 TV layout: ultra-clean dark carbon wings stopping cleanly before the 4 round orbs, pure white score blocks, live Kameo icons & lower timer plaque.'
    //     },
    // 
    //     /* --- FATAL FURY: CITY OF THE WOLVES (SNK — Clears Golden Circular Timer & Round Diamonds) --- */
    //     {
    //       id: 'ffcotw-southtown',
    //       name: '★ Fatal Fury: South Town',
    //       cat: 'ffcotw',
    //       gameProfile: 'ffcotw',
    //       gameTag: 'COTW',
    //       layout: 'CotW HUD',
    //       colors: ['#facc15', '#0b0b0e', '#ff4500'],
    //       cfg: {
    //         gameProfile: 'ffcotw',
    //         layout: 'ffcotw-hud',
    //         scorePos: 'inner',
    //         flagStyle: 'blade-twt',
    //         centerStyle: 'trapezoid',
    //         outerBlade: 'on',
    //         slant: 16,
    //         font: 'Russo One',
    //         italic: true
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'diag', fs: 'blade', cs: 'trap', edge: true,
    //         bg1: 'linear-gradient(180deg, #181610 0%, #0a0907 100%)',
    //         bg2: 'linear-gradient(180deg, #181610 0%, #0a0907 100%)',
    //         p1: '#facc15', p2: '#facc15',
    //         sc1: 'linear-gradient(135deg, #fde047, #eab308)',
    //         sc2: 'linear-gradient(135deg, #fde047, #eab308)',
    //         sct: '#0a0907', sct2: '#0a0907',
    //         cbg: '#0d0c09', cborder: '#facc15', ct: '#fde047', tx: '#ffffff',
    //         sp1: '#facc15', sp2: '#facc15',
    //         glow1: 'rgba(250,204,21,0.35)', glow2: 'rgba(250,204,21,0.35)',
    //         hudKind: 'ffcotw'
    //       },
    //       desc: 'Built for Fatal Fury: City of the Wolves — sits over PLAYER 1/2 plates while keeping outer portraits, round diamonds, golden timer, S.P.G. & REV bars clear.'
    //     },
    //     {
    //       id: 'ffcotw-rev-overdrive',
    //       name: '★ Fatal Fury: REV Overdrive',
    //       cat: 'ffcotw',
    //       gameProfile: 'ffcotw',
    //       gameTag: 'COTW',
    //       layout: 'CotW REV',
    //       colors: ['#ff3b1f', '#12131a', '#2563eb'],
    //       cfg: {
    //         gameProfile: 'ffcotw',
    //         layout: 'ffcotw-hud',
    //         scorePos: 'inner',
    //         flagStyle: 'fade-blend',
    //         centerStyle: 'trapezoid',
    //         outerBlade: 'on',
    //         slant: 16,
    //         font: 'Anton',
    //         italic: true
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'diag', fs: 'fade', cs: 'trap', edge: true,
    //         bg1: 'linear-gradient(90deg, #240c0a 0%, #11131a 100%)',
    //         bg2: 'linear-gradient(270deg, #0b1630 0%, #11131a 100%)',
    //         p1: '#ff4500', p2: '#3b82f6',
    //         sc1: 'linear-gradient(135deg, #ff5e1a, #dc2626)',
    //         sc2: 'linear-gradient(135deg, #38bdf8, #1d4ed8)',
    //         sct: '#ffffff', sct2: '#ffffff',
    //         cbg: 'linear-gradient(180deg, #1b1d28, #0c0d14)',
    //         cborder: '#ff5e1a', ct: '#ffffff', tx: '#ffffff',
    //         sp1: '#fb923c', sp2: '#60a5fa',
    //         glow1: 'rgba(255,69,0,0.38)', glow2: 'rgba(59,130,246,0.38)',
    //         hudKind: 'ffcotw'
    //       },
    //       desc: 'SNK World Championship broadcast palette in REV Fire Red vs. South Town Blue with Arcade/Smart control style badges and zero timer overlap.'
    //     },
    //     {
    //       id: 'ffcotw-street-graffiti',
    //       name: '★ CotW: South Town Comic Pop',
    //       cat: 'ffcotw',
    //       gameProfile: 'ffcotw',
    //       gameTag: 'COTW',
    //       layout: 'Comic Ink',
    //       colors: ['#ff2e63', '#facc15', '#00e5ff'],
    //       cfg: {
    //         gameProfile: 'ffcotw',
    //         cotwStyle: 'comic',
    //         layout: 'ffcotw-hud',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'flat',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Black Ops One',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'flat', fs: 'classic', cs: 'flat', edge: false, cotwStyle: 'comic',
    //         bg1: 'linear-gradient(135deg, #27091e 0%, #141024 100%)',
    //         bg2: 'linear-gradient(225deg, #062133 0%, #101526 100%)',
    //         p1: '#ff2e63', p2: '#00e5ff',
    //         sc1: 'linear-gradient(135deg, #fde047, #f59e0b)',
    //         sc2: 'linear-gradient(135deg, #00e5ff, #0284c7)',
    //         sct: '#09090b', sct2: '#09090b',
    //         cbg: '#facc15', cborder: '#09090b', ct: '#09090b', tx: '#ffffff',
    //         sp1: '#fde047', sp2: '#67e8f9',
    //         glow1: 'rgba(255,46,99,0.42)', glow2: 'rgba(0,229,255,0.42)',
    //         hudKind: 'ffcotw'
    //       },
    //       desc: 'Pure City of the Wolves street-graffiti & cel-shaded comic art: thick hand-inked jet-black borders, halftone dot texture, hard ink drop-shadow, tilted yellow street-tape center tag & punchy pop-art score stamps.'
    //     },
    //     {
    //       id: 'ffcotw-neogeo-mvs',
    //       name: '★ CotW: Neo Geo MVS 1991',
    //       cat: 'ffcotw',
    //       gameProfile: 'ffcotw',
    //       gameTag: 'COTW',
    //       layout: 'MVS Arcade',
    //       colors: ['#00a8ff', '#161b26', '#ffd700'],
    //       cfg: {
    //         gameProfile: 'ffcotw',
    //         cotwStyle: 'neogeo',
    //         layout: 'ffcotw-hud',
    //         scorePos: 'inner',
    //         flagStyle: 'bezel',
    //         centerStyle: 'flat',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Orbitron',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'flat', fs: 'bezel', cs: 'flat', edge: false, cotwStyle: 'neogeo',
    //         bg1: 'linear-gradient(180deg, #1f2738 0%, #101520 52%, #182030 100%)',
    //         bg2: 'linear-gradient(180deg, #1f2738 0%, #101520 52%, #182030 100%)',
    //         p1: '#00a8ff', p2: '#ffd700',
    //         sc1: '#05080f', sc2: '#05080f',
    //         sct: '#00e5ff', sct2: '#ffd700',
    //         cbg: 'linear-gradient(180deg, #0077cc 0%, #004e92 100%)',
    //         cborder: '#ffd700', ct: '#ffffff', tx: '#f1f5f9',
    //         sp1: '#38bdf8', sp2: '#fde047',
    //         glow1: 'rgba(0,168,255,0.42)', glow2: 'rgba(255,215,0,0.38)',
    //         hudKind: 'ffcotw'
    //       },
    //       desc: 'Iconic SNK Neo Geo MVS 100-Mega Shock tribute: 90° brushed arcade steel bezels with corner rivets, recessed CRT scanline LED digital score counters & classic SNK blue/gold marquee.'
    //     },
    //     {
    //       id: 'ffcotw-hungry-wolf',
    //       name: '★ CotW: Lone Wolf Flame',
    //       cat: 'ffcotw',
    //       gameProfile: 'ffcotw',
    //       gameTag: 'COTW',
    //       layout: 'Wolf Fang',
    //       colors: ['#dc2626', '#140c0c', '#38bdf8'],
    //       cfg: {
    //         gameProfile: 'ffcotw',
    //         cotwStyle: 'wolf',
    //         layout: 'ffcotw-hud',
    //         scorePos: 'inner',
    //         flagStyle: 'blade-twt',
    //         centerStyle: 'hex',
    //         outerBlade: 'on',
    //         slant: 18,
    //         font: 'Chakra Petch',
    //         italic: true
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'blade', fs: 'blade', cs: 'hex', edge: true, cotwStyle: 'wolf',
    //         bg1: 'linear-gradient(90deg, #3b0909 0%, #170d10 55%, #0f0d14 100%)',
    //         bg2: 'linear-gradient(270deg, #09223d 0%, #0e1424 55%, #0f0d14 100%)',
    //         p1: '#f97316', p2: '#38bdf8',
    //         sc1: 'linear-gradient(135deg, #f97316, #b91c1c)',
    //         sc2: 'linear-gradient(135deg, #38bdf8, #1d4ed8)',
    //         sct: '#ffffff', sct2: '#ffffff',
    //         cbg: 'linear-gradient(90deg, #7f1d1d 0%, #11131c 50%, #0c4a6e 100%)',
    //         cborder: '#fb923c', ct: '#fef3c7', tx: '#ffffff',
    //         sp1: '#fb923c', sp2: '#7dd3fc',
    //         glow1: 'rgba(249,115,22,0.46)', glow2: 'rgba(56,189,248,0.46)',
    //         hudKind: 'ffcotw'
    //       },
    //       desc: 'Terry Bogard vs. Rock Howard signature clash: notched double-fang wolf silhouette blades, brushed carbon grain, diamond-cut glowing score shields & split flame-vs-storm crest.'
    //     },
    //     {
    //       id: 'ffcotw-howard-gold',
    //       name: '★ CotW: Howard Tower Luxury',
    //       cat: 'ffcotw',
    //       gameProfile: 'ffcotw',
    //       gameTag: 'COTW',
    //       layout: 'Art Deco',
    //       colors: ['#eab308', '#0c0b09', '#fef08a'],
    //       cfg: {
    //         gameProfile: 'ffcotw',
    //         cotwStyle: 'howard',
    //         layout: 'ffcotw-hud',
    //         scorePos: 'inner',
    //         flagStyle: 'bezel',
    //         centerStyle: 'flat',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Cinzel',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'oct', fs: 'bezel', cs: 'flat', edge: false, cotwStyle: 'howard',
    //         bg1: 'linear-gradient(180deg, #1b1711 0%, #0a0806 100%)',
    //         bg2: 'linear-gradient(180deg, #1b1711 0%, #0a0806 100%)',
    //         p1: '#eab308', p2: '#eab308',
    //         sc1: 'radial-gradient(circle, #fef08a 0%, #ca8a04 68%, #78350f 100%)',
    //         sc2: 'radial-gradient(circle, #fef08a 0%, #ca8a04 68%, #78350f 100%)',
    //         sct: '#120d04', sct2: '#120d04',
    //         cbg: 'linear-gradient(180deg, #1f1910, #0c0905)',
    //         cborder: '#eab308', ct: '#fef08a', tx: '#faf5eb',
    //         sp1: '#fde047', sp2: '#fde047',
    //         glow1: 'rgba(234,179,8,0.40)', glow2: 'rgba(234,179,8,0.40)',
    //         hudKind: 'ffcotw'
    //       },
    //       desc: 'Geese Howard & Kain VIP penthouse Art Deco: chamfered obsidian velvet wings framed in double 24K gold pinstripes, circular embossed gold-coin score medallions & gilded serif crest.'
    //     },
    //     {
    //       id: 'ffcotw-spg-glass',
    //       name: '★ CotW: S.P.G. Daylight Glass',
    //       cat: 'ffcotw',
    //       gameProfile: 'ffcotw',
    //       gameTag: 'COTW',
    //       layout: 'S.P.G. Prism',
    //       colors: ['#ef4444', '#f8fafc', '#22c55e'],
    //       cfg: {
    //         gameProfile: 'ffcotw',
    //         cotwStyle: 'spg',
    //         layout: 'ffcotw-hud',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'pill',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Montserrat',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'round', fs: 'classic', cs: 'pill', edge: false, isLight: true, cotwStyle: 'spg',
    //         bg1: 'linear-gradient(180deg, rgba(255,255,255,0.92), rgba(236,243,252,0.88))',
    //         bg2: 'linear-gradient(180deg, rgba(255,255,255,0.92), rgba(236,243,252,0.88))',
    //         p1: '#ef4444', p2: '#22c55e',
    //         sc1: 'linear-gradient(135deg, #111827, #090d16)',
    //         sc2: 'linear-gradient(135deg, #111827, #090d16)',
    //         sct: '#fde047', sct2: '#38bdf8',
    //         cbg: 'rgba(15,23,42,0.92)', cborder: '#facc15', ct: '#ffffff', tx: '#0f172a',
    //         sp1: '#dc2626', sp2: '#0284c7',
    //         glow1: 'rgba(250,204,21,0.34)', glow2: 'rgba(34,197,94,0.34)',
    //         hudKind: 'ffcotw'
    //       },
    //       desc: 'Modern SNK World Championship daylight glass capsules: frosted snow-white wings crowned with the exact Red→Gold→Green S.P.G. spectrum rail mirroring CotW\'s health bar underneath.'
    //     },
    // 
    //     /* --- SUPER SMASH BROS. ULTIMATE (10 Native Presets: 5 Distinct Broadcast Styles × 1v1 + 2v2!) --- */
    //     /* 1. Pro Major Dark (1v1 & 2v2) */
    //     {
    //       id: 'ssbu-major-singles',
    //       name: '★ Smash Ultimate Pro Singles',
    //       cat: 'ssbu',
    //       gameProfile: 'ssbu',
    //       gameTag: 'SMASH',
    //       is2v2: false,
    //       layout: 'SSBU 1v1',
    //       colors: ['#ef4444', '#111520', '#2563eb'],
    //       cfg: {
    //         gameProfile: 'ssbu',
    //         smashStyle: 'major',
    //         smashVariant: 'major-singles',
    //         is2v2: false,
    //         layout: 'ssbu-native',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'logo',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Barlow Condensed',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'ssbu', sh: 'flat', fs: 'classic', cs: 'flat', edge: false, smStyle: 'major',
    //         bg1: 'linear-gradient(180deg, #1c202c, #0f121a)',
    //         bg2: 'linear-gradient(180deg, #1c202c, #0f121a)',
    //         p1: '#ef4444', p2: '#2563eb',
    //         sc1: 'linear-gradient(180deg, #ef4444, #b91c1c)',
    //         sc2: 'linear-gradient(180deg, #3b82f6, #1d4ed8)',
    //         sct: '#ffffff', sct2: '#ffffff',
    //         cbg: '#141824', cborder: '#facc15', ct: '#ffffff', tx: '#ffffff',
    //         sp1: '#fca5a5', sp2: '#93c5fd',
    //         hudKind: 'ssbu'
    //       },
    //       desc: 'Authentic SSBU 1v1 Major overlay: leaves Switch top-right timer & bottom %/stocks 100% clear. Stock icons, center logo, Seed, flags, pronouns & stage.'
    //     },
    //     {
    //       id: 'ssbu-doubles-2v2',
    //       name: '★ Smash Ultimate Pro Doubles 2v2',
    //       cat: 'ssbu',
    //       gameProfile: 'ssbu',
    //       gameTag: 'SMASH',
    //       is2v2: true,
    //       layout: 'SSBU 2v2',
    //       colors: ['#f43f5e', '#10141f', '#38bdf8'],
    //       cfg: {
    //         gameProfile: 'ssbu',
    //         smashStyle: 'major',
    //         smashVariant: 'doubles-2v2',
    //         is2v2: true,
    //         layout: 'ssbu-native',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'logo',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Oswald',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'ssbu', sh: 'flat', fs: 'classic', cs: 'flat', edge: false, smStyle: 'major',
    //         bg1: 'linear-gradient(180deg, #1b1f2e, #0e111a)',
    //         bg2: 'linear-gradient(180deg, #1b1f2e, #0e111a)',
    //         p1: '#f43f5e', p2: '#38bdf8',
    //         sc1: 'linear-gradient(180deg, #f43f5e, #be123c)',
    //         sc2: 'linear-gradient(180deg, #38bdf8, #0284c7)',
    //         sct: '#ffffff', sct2: '#ffffff',
    //         cbg: '#131722', cborder: '#38bdf8', ct: '#ffffff', tx: '#ffffff',
    //         sp1: '#fda4af', sp2: '#7dd3fc',
    //         hudKind: 'ssbu2v2'
    //       },
    //       desc: 'Pro Major SSBU Doubles (2v2): stacked teammate plates with aligned stock icons beside every player, shared score, timer & 4-player bottom HUD clear.'
    //     },
    // 
    //     /* 2. Rounded Pill (Webcams — 1v1 & 2v2) */
    //     {
    //       id: 'ssbu-pill-compact',
    //       name: '★ Smash Ultimate Pill 1v1',
    //       cat: 'ssbu',
    //       gameProfile: 'ssbu',
    //       gameTag: 'SMASH',
    //       is2v2: false,
    //       layout: 'SSBU Pill',
    //       colors: ['#e11d48', '#14161f', '#3b82f6'],
    //       cfg: {
    //         gameProfile: 'ssbu',
    //         smashStyle: 'pill',
    //         smashVariant: 'pill-compact',
    //         is2v2: false,
    //         layout: 'ssbu-native',
    //         scorePos: 'outer',
    //         flagStyle: 'classic',
    //         centerStyle: 'logo',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Montserrat',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'ssbu', sh: 'round', fs: 'classic', cs: 'pill', edge: false, smStyle: 'pill',
    //         bg1: 'linear-gradient(90deg, #9f1239, #e11d48)',
    //         bg2: 'linear-gradient(270deg, #1e3a8a, #2563eb)',
    //         p1: '#fb7185', p2: '#60a5fa',
    //         sc1: '#0f121a', sc2: '#0f121a',
    //         sct: '#ffffff', sct2: '#ffffff',
    //         cbg: '#0f121a', cborder: '#fb7185', ct: '#ffffff', tx: '#ffffff',
    //         sp1: '#fde047', sp2: '#fde047',
    //         hudKind: 'ssbu'
    //       },
    //       desc: 'Vibrant rounded pill 1v1 Smash scorebar with circular score orbs and logo medallion, ideal for webcam streams.'
    //     },
    //     {
    //       id: 'ssbu-pill-2v2',
    //       name: '★ Smash Ultimate Pill Doubles 2v2',
    //       cat: 'ssbu',
    //       gameProfile: 'ssbu',
    //       gameTag: 'SMASH',
    //       is2v2: true,
    //       layout: 'Pill 2v2',
    //       colors: ['#e11d48', '#14161f', '#3b82f6'],
    //       cfg: {
    //         gameProfile: 'ssbu',
    //         smashStyle: 'pill',
    //         smashVariant: 'pill-2v2',
    //         is2v2: true,
    //         layout: 'ssbu-native',
    //         scorePos: 'outer',
    //         flagStyle: 'classic',
    //         centerStyle: 'logo',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Montserrat',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'ssbu', sh: 'round', fs: 'classic', cs: 'pill', edge: false, smStyle: 'pill',
    //         bg1: 'linear-gradient(90deg, #9f1239, #e11d48)',
    //         bg2: 'linear-gradient(270deg, #1e3a8a, #2563eb)',
    //         p1: '#fb7185', p2: '#60a5fa',
    //         sc1: '#0f121a', sc2: '#0f121a',
    //         sct: '#ffffff', sct2: '#ffffff',
    //         cbg: '#0f121a', cborder: '#fb7185', ct: '#ffffff', tx: '#ffffff',
    //         sp1: '#fde047', sp2: '#fde047',
    //         hudKind: 'ssbu2v2'
    //       },
    //       desc: 'Doubles (2v2) edition of Smash Ultimate Pill: sleek capsule team bars with 4 aligned stock icons, circular score badges & circular tournament crest.'
    //     },
    // 
    //     /* 3. Apex Slant (Angled Esports Blades — 1v1 & 2v2) */
    //     {
    //       id: 'ssbu-slant-1v1',
    //       name: '★ Smash Ultimate Apex Slant 1v1',
    //       cat: 'ssbu',
    //       gameProfile: 'ssbu',
    //       gameTag: 'SMASH',
    //       is2v2: false,
    //       layout: 'Slant 1v1',
    //       colors: ['#ff5a1f', '#0d111d', '#06b6d4'],
    //       cfg: {
    //         gameProfile: 'ssbu',
    //         smashStyle: 'slant',
    //         smashVariant: 'slant-1v1',
    //         is2v2: false,
    //         layout: 'ssbu-native',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'logo',
    //         outerBlade: 'off',
    //         slant: 14,
    //         font: 'Chakra Petch',
    //         italic: true
    //       },
    //       pv: {
    //         lay: 'ssbu', sh: 'diag', fs: 'classic', cs: 'hex', edge: true, smStyle: 'slant',
    //         bg1: 'linear-gradient(135deg, #1b1116, #0d111c)',
    //         bg2: 'linear-gradient(225deg, #0b1a26, #0d111c)',
    //         p1: '#ff5a1f', p2: '#06b6d4',
    //         sc1: 'linear-gradient(135deg, #ff7b1c, #dc2626)',
    //         sc2: 'linear-gradient(135deg, #22d3ee, #0284c7)',
    //         sct: '#ffffff', sct2: '#06121c',
    //         cbg: '#0c101b', cborder: '#facc15', ct: '#fde047', tx: '#ffffff',
    //         sp1: '#fb923c', sp2: '#67e8f9',
    //         hudKind: 'ssbu'
    //       },
    //       desc: 'Aggressive Genesis/Apex-style angled esports blades for Smash 1v1: chamfered parallelogram plates, fire-orange vs. cyber-cyan trims & hexagonal crest.'
    //     },
    //     {
    //       id: 'ssbu-slant-2v2',
    //       name: '★ Smash Ultimate Apex Slant 2v2',
    //       cat: 'ssbu',
    //       gameProfile: 'ssbu',
    //       gameTag: 'SMASH',
    //       is2v2: true,
    //       layout: 'Slant 2v2',
    //       colors: ['#ff5a1f', '#0d111d', '#06b6d4'],
    //       cfg: {
    //         gameProfile: 'ssbu',
    //         smashStyle: 'slant',
    //         smashVariant: 'slant-2v2',
    //         is2v2: true,
    //         layout: 'ssbu-native',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'logo',
    //         outerBlade: 'off',
    //         slant: 14,
    //         font: 'Chakra Petch',
    //         italic: true
    //       },
    //       pv: {
    //         lay: 'ssbu', sh: 'diag', fs: 'classic', cs: 'hex', edge: true, smStyle: 'slant',
    //         bg1: 'linear-gradient(135deg, #1b1116, #0d111c)',
    //         bg2: 'linear-gradient(225deg, #0b1a26, #0d111c)',
    //         p1: '#ff5a1f', p2: '#06b6d4',
    //         sc1: 'linear-gradient(135deg, #ff7b1c, #dc2626)',
    //         sc2: 'linear-gradient(135deg, #22d3ee, #0284c7)',
    //         sct: '#ffffff', sct2: '#06121c',
    //         cbg: '#0c101b', cborder: '#facc15', ct: '#fde047', tx: '#ffffff',
    //         sp1: '#fb923c', sp2: '#67e8f9',
    //         hudKind: 'ssbu2v2'
    //       },
    //       desc: 'Doubles (2v2) Apex Slant blades: bold angled team plates with aligned stock icons beside every teammate and razor neon port slashes.'
    //     },
    // 
    //     /* 4. Kagaribi Light (Japanese Daylight Minimal Broadcast — 1v1 & 2v2) */
    //     {
    //       id: 'ssbu-kagaribi-1v1',
    //       name: '★ Smash Ultimate Kagaribi Light 1v1',
    //       cat: 'ssbu',
    //       gameProfile: 'ssbu',
    //       gameTag: 'SMASH',
    //       is2v2: false,
    //       layout: 'Light 1v1',
    //       colors: ['#dc2626', '#f8fafc', '#2563eb'],
    //       cfg: {
    //         gameProfile: 'ssbu',
    //         smashStyle: 'kagaribi',
    //         smashVariant: 'kagaribi-1v1',
    //         is2v2: false,
    //         layout: 'ssbu-native',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'logo',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Exo 2',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'ssbu', sh: 'flat', fs: 'classic', cs: 'flat', edge: false, smStyle: 'kagaribi', isLight: true,
    //         bg1: 'linear-gradient(180deg, #ffffff, #e8eef6)',
    //         bg2: 'linear-gradient(180deg, #ffffff, #e8eef6)',
    //         p1: '#dc2626', p2: '#2563eb',
    //         sc1: '#dc2626', sc2: '#2563eb',
    //         sct: '#ffffff', sct2: '#ffffff',
    //         cbg: '#ffffff', cborder: '#dc2626', ct: '#0f172a', tx: '#0f172a',
    //         sp1: '#dc2626', sp2: '#2563eb',
    //         hudKind: 'ssbu'
    //       },
    //       desc: 'Japanese Supermajor clean daylight aesthetic: razor-sharp alabaster white plates, jet-black typography, crimson vs. cobalt caps and zero clutter.'
    //     },
    //     {
    //       id: 'ssbu-kagaribi-2v2',
    //       name: '★ Smash Ultimate Kagaribi Light 2v2',
    //       cat: 'ssbu',
    //       gameProfile: 'ssbu',
    //       gameTag: 'SMASH',
    //       is2v2: true,
    //       layout: 'Light 2v2',
    //       colors: ['#dc2626', '#f8fafc', '#2563eb'],
    //       cfg: {
    //         gameProfile: 'ssbu',
    //         smashStyle: 'kagaribi',
    //         smashVariant: 'kagaribi-2v2',
    //         is2v2: true,
    //         layout: 'ssbu-native',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'logo',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Exo 2',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'ssbu', sh: 'flat', fs: 'classic', cs: 'flat', edge: false, smStyle: 'kagaribi', isLight: true,
    //         bg1: 'linear-gradient(180deg, #ffffff, #e8eef6)',
    //         bg2: 'linear-gradient(180deg, #ffffff, #e8eef6)',
    //         p1: '#dc2626', p2: '#2563eb',
    //         sc1: '#dc2626', sc2: '#2563eb',
    //         sct: '#ffffff', sct2: '#ffffff',
    //         cbg: '#ffffff', cborder: '#dc2626', ct: '#0f172a', tx: '#0f172a',
    //         sp1: '#dc2626', sp2: '#2563eb',
    //         hudKind: 'ssbu2v2'
    //       },
    //       desc: 'Doubles (2v2) Kagaribi Light broadcast: ultra-legible white TV team plates with stacked teammate rows, aligned stock icons & crisp high-contrast badges.'
    //     },
    // 
    //     /* 5. Aurora Frosted Glass (Liquid Glassmorphism — 1v1 & 2v2) */
    //     {
    //       id: 'ssbu-glass-1v1',
    //       name: '★ Smash Ultimate Aurora Glass 1v1',
    //       cat: 'ssbu',
    //       gameProfile: 'ssbu',
    //       gameTag: 'SMASH',
    //       is2v2: false,
    //       layout: 'Glass 1v1',
    //       colors: ['#f472b6', '#0f172a', '#38bdf8'],
    //       cfg: {
    //         gameProfile: 'ssbu',
    //         smashStyle: 'glass',
    //         smashVariant: 'glass-1v1',
    //         is2v2: false,
    //         layout: 'ssbu-native',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'logo',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Rajdhani',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'ssbu', sh: 'round', fs: 'classic', cs: 'pill', edge: false, smStyle: 'glass',
    //         bg1: 'linear-gradient(135deg, rgba(244,114,182,0.22), rgba(15,23,42,0.72))',
    //         bg2: 'linear-gradient(225deg, rgba(56,189,248,0.22), rgba(15,23,42,0.72))',
    //         p1: '#f472b6', p2: '#38bdf8',
    //         sc1: 'linear-gradient(135deg, rgba(244,114,182,0.88), rgba(190,24,93,0.92))',
    //         sc2: 'linear-gradient(135deg, rgba(56,189,248,0.88), rgba(3,105,161,0.92))',
    //         sct: '#ffffff', sct2: '#ffffff',
    //         cbg: 'rgba(15,23,42,0.76)', cborder: '#a78bfa', ct: '#f8fafc', tx: '#ffffff',
    //         sp1: '#fbcfe8', sp2: '#bae6fd',
    //         hudKind: 'ssbu'
    //       },
    //       desc: 'Liquid frosted glassmorphism 1v1 Smash scorebar with top neon sakura vs. glacier cyan rim glow — floats effortlessly over bright stages.'
    //     },
    //     {
    //       id: 'ssbu-glass-2v2',
    //       name: '★ Smash Ultimate Aurora Glass 2v2',
    //       cat: 'ssbu',
    //       gameProfile: 'ssbu',
    //       gameTag: 'SMASH',
    //       is2v2: true,
    //       layout: 'Glass 2v2',
    //       colors: ['#f472b6', '#0f172a', '#38bdf8'],
    //       cfg: {
    //         gameProfile: 'ssbu',
    //         smashStyle: 'glass',
    //         smashVariant: 'glass-2v2',
    //         is2v2: true,
    //         layout: 'ssbu-native',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'logo',
    //         outerBlade: 'off',
    //         slant: 0,
    //         font: 'Rajdhani',
    //         italic: false
    //       },
    //       pv: {
    //         lay: 'ssbu', sh: 'round', fs: 'classic', cs: 'pill', edge: false, smStyle: 'glass',
    //         bg1: 'linear-gradient(135deg, rgba(244,114,182,0.22), rgba(15,23,42,0.72))',
    //         bg2: 'linear-gradient(225deg, rgba(56,189,248,0.22), rgba(15,23,42,0.72))',
    //         p1: '#f472b6', p2: '#38bdf8',
    //         sc1: 'linear-gradient(135deg, rgba(244,114,182,0.88), rgba(190,24,93,0.92))',
    //         sc2: 'linear-gradient(135deg, rgba(56,189,248,0.88), rgba(3,105,161,0.92))',
    //         sct: '#ffffff', sct2: '#ffffff',
    //         cbg: 'rgba(15,23,42,0.76)', cborder: '#a78bfa', ct: '#f8fafc', tx: '#ffffff',
    //         sp1: '#fbcfe8', sp2: '#bae6fd',
    //         hudKind: 'ssbu2v2'
    //       },
    //       desc: 'Doubles (2v2) Aurora Glass: frosted translucent team cards with glowing port edges, 4 aligned stock icons & glassmorphic center logo.'
    //     },
    // 
    //     /* --- TEKKEN 8 ENHANCEMENT (Major Broadcast + Event Bar) --- */
    //     {
    //       id: 't8-pro-meta-strip',
    //       name: '★ T8 Pro Broadcast + Event Bar',
    //       cat: 'tekken',
    //       gameProfile: 'tekken8',
    //       gameTag: 'TK8',
    //       layout: 'T8 Broadcast',
    //       colors: ['#e11d48', '#0e1119', '#2563eb'],
    //       cfg: {
    //         gameProfile: 'tekken8',
    //         layout: 'blade',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'trapezoid',
    //         outerBlade: 'off',
    //         slant: 18,
    //         forceBottomBar: true
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'diag', fs: 'classic', cs: 'trap', edge: false,
    //         bg1: 'linear-gradient(180deg, #191d28, #0d1018)',
    //         bg2: 'linear-gradient(180deg, #191d28, #0d1018)',
    //         p1: '#e11d48', p2: '#2563eb',
    //         sc1: 'linear-gradient(135deg, #f43f5e, #be123c)',
    //         sc2: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
    //         sct: '#ffffff', sct2: '#ffffff',
    //         cbg: '#0f131c', cborder: '#e11d48', ct: '#ffffff', tx: '#ffffff',
    //         sp1: '#fda4af', sp2: '#93c5fd',
    //         hudKind: 't8'
    //       },
    //       desc: 'Major European Tekken 8 tournament broadcast style with crisp crimson/cobalt split wings, inline @Handle & bottom tournament bar.'
    //     },
    //     {
    //       id: 't8-volt-diamond',
    //       name: '⚡ T8 Volt Diamond',
    //       cat: 'blade',
    //       gameProfile: 'tekken8',
    //       gameTag: 'TK8',
    //       layout: 'Volt Orbs',
    //       colors: ['#e8f40c', '#18243c', '#dbe6f8'],
    //       cfg: {
    //         gameProfile: 'tekken8',
    //         layout: 'volt-diamond',
    //         scorePos: 'inner',
    //         flagStyle: 'classic',
    //         centerStyle: 'theme',
    //         outerBlade: 'off',
    //         slant: 21,
    //         font: 'Barlow Condensed'
    //       },
    //       pv: {
    //         lay: 'blade', sh: 'hex', fs: 'classic', cs: 'trap', edge: false,
    //         bg1: 'linear-gradient(180deg, rgba(28, 40, 64, 0.86), rgba(14, 24, 46, 0.94))',
    //         bg2: 'linear-gradient(180deg, rgba(28, 40, 64, 0.86), rgba(14, 24, 46, 0.94))',
    //         p1: '#e8f40c', p2: '#e8f40c',
    //         sc1: 'linear-gradient(180deg, #f2fc22, #dae600)',
    //         sc2: 'linear-gradient(180deg, #f2fc22, #dae600)',
    //         sct: '#0b0f14', sct2: '#0b0f14',
    //         cbg: 'linear-gradient(180deg, rgba(20, 30, 52, 0.92), rgba(11, 18, 34, 0.96))',
    //         cborder: '#e8f40c', ct: '#ffffff', tx: '#ffffff',
    //         sp1: '#e8f40c', sp2: '#e8f40c',
    //         hudKind: 't8'
    //       },
    //       desc: 'European major Tekken 8 broadcast HUD: smoked translucent navy fade wings, acid-volt hexagonal score badges, silver round-orb bridges framing all 3 orbs & yellow-trimmed center trapezoid.'
    //     }
  ];

  function resolveGameProfileForTheme(themeId) {
    const id = String(themeId || '');
    const match = GAME_THEMES.find(t => t.id === id);
    if (match && GAME_PROFILES[match.gameProfile]) return GAME_PROFILES[match.gameProfile];
    if (id.startsWith('sf6-') || id.startsWith('valq-sf6-') || id === 'fgc-metro-clash') return GAME_PROFILES.sf6;
    if (id.startsWith('2xko-') || id.startsWith('valq-2xko-') || id === 'fgc-hex-arcane') return GAME_PROFILES['2xko'];
    if (id.startsWith('ffcotw-') || id.startsWith('valq-cotw-')) return GAME_PROFILES.ffcotw;
    if (id.startsWith('ssbu-') || id.startsWith('valq-ssbu-')) return GAME_PROFILES.ssbu;
    if (id.startsWith('avatar-') || id.startsWith('valq-avatar-')) return GAME_PROFILES.avatar;
    if (id.startsWith('mk1-') || id.startsWith('valq-mk1-')) return GAME_PROFILES.mk1;
    return GAME_PROFILES.tekken8;
  }

  global.FGC_GAME_PROFILES = GAME_PROFILES;
  global.FGC_GAME_THEMES = GAME_THEMES;
  global.FGC_GAME_THEME_MAP = Object.fromEntries(GAME_THEMES.map(t => [t.id, t]));
  global.FGC_RESOLVE_GAME_PROFILE = resolveGameProfileForTheme;
})(typeof window !== 'undefined' ? window : globalThis);
