/**
 * FGC Open Scorebars — Bespoke Game-Integrated SVG Architectural Art Engine (0 dependencies)
 * Handcrafted 1920x1080 precision overlays with hardware-accelerated transparent orb cutouts,
 * Enso/Hourglass timer frames, clan weaponry (Kunai vs. Ice Spear), Four Nations Chinese fretwork,
 * elemental silhouettes (Fire/Water/Spirit/Jade/Scroll) that respond live to Style Studio colors.
 */
(function (global) {
  'use strict';

  /**
   * Returns { stageSvg, p1Svg, p2Svg, centerSvg } for themes that feature custom architectural art.
   * Coordinates in stageSvg are 1:1 on the 1920x140 top band of the 1920x1080 broadcast stage:
   *   - MK1 Round Orbs: P1 (858, 22) & (884, 22) | P2 (1036, 22) & (1062, 22)  [in-game r = 8px]
   *   - MK1 Enso Timer: (960, 54) [in-game r = 44px, top edge y = 10px, bottom y = 98px]
   *   - Avatar Diamond Timer: center (960, 102), top vertex y = 26px, x = 884..1036
   *   - Avatar WINS text: P1 (784..876, y=28..48) | P2 (1044..1136, y=28..48)
   */
  const PRESET_ART = {
    /* =========================================================================
       MK1 #1: DRAGON ORB SOCKETS (Kazuya-Fists Style Precision Round-Orb Cutouts!)
       Carved metallic dragon-scale filigree bridges with TRUE circular cutouts
       framing all 4 in-game MK1 round win orbs like mounted temple gems +
       gilded dragon-horn lower cradle framing the 89 Enso timer!
       ========================================================================= */
    'mk1-dragon-socket': () => ({
      stageSvg: `
        <svg viewBox="0 0 1920 140" width="1920" height="140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <defs>
            <linearGradient id="mkds-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="45%" stop-color="#d97706"/>
              <stop offset="100%" stop-color="#78350f"/>
            </linearGradient>
            <linearGradient id="mkds-p1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="var(--art-p1, #f59e0b)"/>
              <stop offset="100%" stop-color="#451a03"/>
            </linearGradient>
            <linearGradient id="mkds-p2" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--art-p2, #38bdf8)"/>
              <stop offset="100%" stop-color="#0c2a4a"/>
            </linearGradient>
            <!-- TRUE TRANSPARENT CUTOUTS AT EXACT MK1 ROUND ORB CENTERS (858,22), (884,22), (1036,22), (1062,22) -->
            <mask id="mkds-orb-cut-p1">
              <rect x="820" y="0" width="100" height="44" fill="#fff"/>
              <circle cx="858" cy="22" r="10.2" fill="#000"/>
              <circle cx="884" cy="22" r="10.2" fill="#000"/>
            </mask>
            <mask id="mkds-orb-cut-p2">
              <rect x="1000" y="0" width="100" height="44" fill="#fff"/>
              <circle cx="1036" cy="22" r="10.2" fill="#000"/>
              <circle cx="1062" cy="22" r="10.2" fill="#000"/>
            </mask>
            <filter id="mkds-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000" flood-opacity="0.82"/>
            </filter>
          </defs>
          <!-- P1 Carved Dragon-Scale Socket Plate with 2 Circular Cutouts -->
          <g filter="url(#mkds-glow)">
            <path d="M 832 4 L 898 4 L 907 14 L 901 34 L 838 34 L 829 22 Z"
                  fill="url(#mkds-p1)" stroke="url(#mkds-gold)" stroke-width="1.8" mask="url(#mkds-orb-cut-p1)"/>
            <!-- Etched Dragon Scale Chevrons & Precision Bezel Rings around P1 Orbs -->
            <circle cx="858" cy="22" r="10.8" fill="none" stroke="url(#mkds-gold)" stroke-width="2"/>
            <circle cx="884" cy="22" r="10.8" fill="none" stroke="url(#mkds-gold)" stroke-width="2"/>
            <path d="M 838 8 L 895 8" stroke="#fef08a" stroke-opacity="0.45" stroke-width="1"/>
            <polygon points="871,12 874,17 871,22 868,17" fill="#fef08a" opacity="0.8"/>
          </g>
          <!-- P2 Mirror Carved Dragon-Scale Socket Plate with 2 Circular Cutouts -->
          <g filter="url(#mkds-glow)">
            <path d="M 1088 4 L 1022 4 L 1013 14 L 1019 34 L 1082 34 L 1091 22 Z"
                  fill="url(#mkds-p2)" stroke="url(#mkds-gold)" stroke-width="1.8" mask="url(#mkds-orb-cut-p2)"/>
            <circle cx="1036" cy="22" r="10.8" fill="none" stroke="url(#mkds-gold)" stroke-width="2"/>
            <circle cx="1062" cy="22" r="10.8" fill="none" stroke="url(#mkds-gold)" stroke-width="2"/>
            <path d="M 1025 8 L 1082 8" stroke="#fef08a" stroke-opacity="0.45" stroke-width="1"/>
            <polygon points="1049,12 1052,17 1049,22 1046,17" fill="#fef08a" opacity="0.8"/>
          </g>
          <!-- Sculpted Lower Dragon Cradle Arc Hugging Beneath the 89 Enso Timer (ZERO Overlap!) -->
          <g filter="url(#mkds-glow)">
            <path d="M 907 58 A 53 45 0 0 0 1013 58" fill="none" stroke="url(#mkds-gold)" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M 899 53 L 910 60 M 1021 53 L 1010 60" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
            <polygon points="960,99 965,103 960,106 955,103" fill="url(#mkds-gold)"/>
          </g>
        </svg>`,
      p1Svg: `
        <svg viewBox="0 0 600 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 12 2 L 598 2 L 592 36 L 4 36 L 14 19 Z" fill="none" stroke="var(--art-accent, #eab308)" stroke-opacity="0.65" stroke-width="1.5"/>
          <polygon points="2,19 11,10 15,19 11,28" fill="var(--art-p1, #f59e0b)"/>
        </svg>`,
      p2Svg: `
        <svg viewBox="0 0 600 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 588 2 L 2 2 L 8 36 L 596 36 L 586 19 Z" fill="none" stroke="var(--art-accent, #eab308)" stroke-opacity="0.65" stroke-width="1.5"/>
          <polygon points="598,19 589,10 585,19 589,28" fill="var(--art-p2, #38bdf8)"/>
        </svg>`,
      centerSvg: ''
    }),

    /* =========================================================================
       MK1 #2: ENSO INK SCROLL (Authentic MK1 Sumi-e Brushstroke & Torn Parchment!)
       Mirrors the exact hand-painted dark ink Enso ring of MK1's timer!
       ========================================================================= */
    'mk1-enso-ink': () => ({
      stageSvg: `
        <svg viewBox="0 0 1920 140" width="1920" height="140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <defs>
            <linearGradient id="mkei-ink" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#1c110a" stop-opacity="0"/>
              <stop offset="20%" stop-color="#1c110a" stop-opacity="0.92"/>
              <stop offset="80%" stop-color="#1c110a" stop-opacity="0.92"/>
              <stop offset="100%" stop-color="#1c110a" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <!-- Delicate Sumi-e Ink Halo framing OUTSIDE the 89 circle (r=49, 100% open center!) -->
          <path d="M 914 42 A 49 49 0 1 0 1006 42" fill="none" stroke="#c2410c" stroke-width="2.5" stroke-opacity="0.72" stroke-dasharray="140 16 24 8"/>
          <path d="M 911 58 A 51 51 0 0 0 1009 58" fill="none" stroke="#fde68a" stroke-width="1.2" stroke-opacity="0.65"/>
          <!-- Tiny Subtle Ink-Brush Brackets framing P1 & P2 Round Orbs without touching them! -->
          <path d="M 845 31 Q 871 35 897 31" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
          <path d="M 1023 31 Q 1049 35 1075 31" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
          <circle cx="858" cy="22" r="10.5" fill="none" stroke="#f5e6c8" stroke-width="1" stroke-dasharray="3 3" opacity="0.55"/>
          <circle cx="884" cy="22" r="10.5" fill="none" stroke="#f5e6c8" stroke-width="1" stroke-dasharray="3 3" opacity="0.55"/>
          <circle cx="1036" cy="22" r="10.5" fill="none" stroke="#f5e6c8" stroke-width="1" stroke-dasharray="3 3" opacity="0.55"/>
          <circle cx="1062" cy="22" r="10.5" fill="none" stroke="#f5e6c8" stroke-width="1" stroke-dasharray="3 3" opacity="0.55"/>
        </svg>`,
      p1Svg: `
        <svg viewBox="0 0 600 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Torn parchment & ink splatter tail on outer left -->
          <path d="M 0 16 L 18 4 L 34 7 L 52 2 L 600 3 L 594 35 L 28 36 L 12 31 Z" fill="none" stroke="#d97706" stroke-width="1.6" stroke-opacity="0.7"/>
          <circle cx="10" cy="7" r="2.2" fill="#dc2626" opacity="0.75"/>
          <circle cx="22" cy="36" r="1.8" fill="#1c110a" opacity="0.8"/>
        </svg>`,
      p2Svg: `
        <svg viewBox="0 0 600 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 600 16 L 582 4 L 566 7 L 548 2 L 0 3 L 6 35 L 572 36 L 588 31 Z" fill="none" stroke="#d97706" stroke-width="1.6" stroke-opacity="0.7"/>
          <circle cx="590" cy="7" r="2.2" fill="#dc2626" opacity="0.75"/>
          <circle cx="578" cy="36" r="1.8" fill="#1c110a" opacity="0.8"/>
        </svg>`,
      centerSvg: ''
    }),

    /* =========================================================================
       MK1 #3: SHIRAI RYU KUNAI vs. LIN KUEI ICE SPEAR (Asymmetric Clan Weapons!)
       P1: Scorpion forged kunai spearpoint + chain links pointing at P1 orbs!
       P2: Sub-Zero faceted glacial ice crystal shard pointing at P2 orbs!
       ========================================================================= */
    'mk1-shirai-lin-kuei': () => ({
      stageSvg: `
        <svg viewBox="0 0 1920 140" width="1920" height="140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <defs>
            <linearGradient id="mksk-fire" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#f59e0b"/>
              <stop offset="60%" stop-color="#fbbf24"/>
              <stop offset="100%" stop-color="#fef08a"/>
            </linearGradient>
            <linearGradient id="mksk-ice" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stop-color="#0284c7"/>
              <stop offset="55%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#e0f2fe"/>
            </linearGradient>
            <filter id="mksk-sh" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000" flood-opacity="0.85"/>
            </filter>
          </defs>
          <!-- P1 Scorpion Kunai Tip & Chain Ring tucked right before P1 Orb 1 (x=834..849) -->
          <g filter="url(#mksk-sh)">
            <polygon points="831,7 848,18 831,29 836,18" fill="url(#mksk-fire)" stroke="#fff7ed" stroke-width="0.9"/>
            <line x1="836" y1="18" x2="846" y2="18" stroke="#78350f" stroke-width="1.2"/>
            <!-- Subtle amber claw frame under P1 orbs -->
            <path d="M 848 33 L 896 33 L 902 27" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
          </g>
          <!-- P2 Sub-Zero Faceted Ice Spear Tip tucked right before P2 Orb 2 (x=1071..1089) -->
          <g filter="url(#mksk-sh)">
            <polygon points="1089,6 1072,18 1089,30 1083,18" fill="url(#mksk-ice)" stroke="#f0f9ff" stroke-width="0.9"/>
            <polygon points="1089,6 1079,18 1084,18" fill="#ffffff" opacity="0.55"/>
            <!-- Subtle frost crystal rail under P2 orbs -->
            <path d="M 1072 33 L 1024 33 L 1018 27" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
          </g>
          <!-- Dual Fire/Ice Clash Chevron below 89 Timer -->
          <g filter="url(#mksk-sh)">
            <path d="M 915 72 A 48 48 0 0 0 960 102" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M 1005 72 A 48 48 0 0 1 960 102" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
          </g>
        </svg>`,
      p1Svg: `
        <svg viewBox="0 0 600 38" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Forged chain links on outer P1 edge -->
          <ellipse cx="14" cy="18" rx="7" ry="4" fill="none" stroke="#fbbf24" stroke-width="1.8" opacity="0.85"/>
          <ellipse cx="24" cy="18" rx="6" ry="3.2" fill="none" stroke="#f59e0b" stroke-width="1.5" opacity="0.7"/>
          <line x1="30" y1="3" x2="594" y2="3" stroke="#fbbf24" stroke-opacity="0.45" stroke-width="1.2"/>
        </svg>`,
      p2Svg: `
        <svg viewBox="0 0 600 38" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Faceted frost crystal shards on outer P2 edge -->
          <polygon points="598,18 584,5 578,18 584,31" fill="#38bdf8" fill-opacity="0.45" stroke="#bae6fd" stroke-width="1"/>
          <polygon points="582,18 572,10 568,18 572,26" fill="#7dd3fc" fill-opacity="0.35"/>
          <line x1="6" y1="3" x2="570" y2="3" stroke="#7dd3fc" stroke-opacity="0.55" stroke-width="1.2"/>
        </svg>`,
      centerSvg: ''
    }),

    /* =========================================================================
       MK1 #4: LIU KANG HOURGLASS ASTROLABE (Celestial Brass Rings + Glass!)
       Precision golden clockwork rings framing all 4 orbs + Sands of Time arc!
       ========================================================================= */
    'mk1-hourglass-glass': () => ({
      stageSvg: `
        <svg viewBox="0 0 1920 140" width="1920" height="140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <defs>
            <linearGradient id="mkhg-brass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef9c3"/>
              <stop offset="50%" stop-color="#eab308"/>
              <stop offset="100%" stop-color="#a16207"/>
            </linearGradient>
            <mask id="mkhg-cut-p1">
              <rect x="832" y="0" width="76" height="40" fill="#fff"/>
              <circle cx="858" cy="22" r="10.2" fill="#000"/>
              <circle cx="884" cy="22" r="10.2" fill="#000"/>
            </mask>
            <mask id="mkhg-cut-p2">
              <rect x="1012" y="0" width="76" height="40" fill="#fff"/>
              <circle cx="1036" cy="22" r="10.2" fill="#000"/>
              <circle cx="1062" cy="22" r="10.2" fill="#000"/>
            </mask>
          </defs>
          <!-- Celestial Brass Astrolabe Halo Concentric with 89 Timer (100% open center!) -->
          <circle cx="960" cy="54" r="50" fill="none" stroke="url(#mkhg-brass)" stroke-width="1.4" stroke-dasharray="10 6 2 6" opacity="0.88"/>
          <path d="M 906 54 L 912 54 M 1008 54 L 1014 54 M 960 100 L 960 104" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
          <!-- Smoked Glass + Brass Socket Bridge around P1 & P2 Orbs -->
          <rect x="838" y="8" width="62" height="28" rx="14" fill="rgba(12,15,26,0.72)" stroke="url(#mkhg-brass)" stroke-width="1.3" mask="url(#mkhg-cut-p1)"/>
          <circle cx="858" cy="22" r="10.6" fill="none" stroke="url(#mkhg-brass)" stroke-width="1.6"/>
          <circle cx="884" cy="22" r="10.6" fill="none" stroke="url(#mkhg-brass)" stroke-width="1.6"/>
          <rect x="1020" y="8" width="62" height="28" rx="14" fill="rgba(12,15,26,0.72)" stroke="url(#mkhg-brass)" stroke-width="1.3" mask="url(#mkhg-cut-p2)"/>
          <circle cx="1036" cy="22" r="10.6" fill="none" stroke="url(#mkhg-brass)" stroke-width="1.6"/>
          <circle cx="1062" cy="22" r="10.6" fill="none" stroke="url(#mkhg-brass)" stroke-width="1.6"/>
        </svg>`,
      p1Svg: `
        <svg viewBox="0 0 600 36" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 10 2 L 594 2 M 10 34 L 594 34" stroke="#fde047" stroke-opacity="0.55" stroke-width="1"/>
          <polygon points="4,18 10,12 16,18 10,24" fill="none" stroke="#fde047" stroke-width="1.4"/>
        </svg>`,
      p2Svg: `
        <svg viewBox="0 0 600 36" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 6 2 L 590 2 M 6 34 L 590 34" stroke="#fde047" stroke-opacity="0.55" stroke-width="1"/>
          <polygon points="596,18 590,12 584,18 590,24" fill="none" stroke="#fde047" stroke-width="1.4"/>
        </svg>`,
      centerSvg: ''
    }),

    /* =========================================================================
       MK1 #5: EVO BROADCAST PRO (Clean Recessed Orb Rail — Zero Overlap!)
       ========================================================================= */
    'mk1-evo-broadcast': () => ({
      stageSvg: `
        <svg viewBox="0 0 1920 140" width="1920" height="140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <!-- Ultra-clean recessed LED underline below P1 & P2 Round Orbs -->
          <rect x="844" y="33" width="54" height="2.2" rx="1" fill="var(--art-p1, #2563eb)" opacity="0.9"/>
          <rect x="1022" y="33" width="54" height="2.2" rx="1" fill="var(--art-p2, #2563eb)" opacity="0.9"/>
        </svg>`,
      p1Svg: '',
      p2Svg: '',
      centerSvg: ''
    }),

    /* =========================================================================
       AVATAR #1: CUATRO NACIONES · FILIGRANA IMPERIAL (1:1 ATLA Cel-Shaded HUD!)
       Hand-inked #0a0806 contours, double antique-gold bevels, authentic Chinese
       Huíwén (回) corner fretwork, and micro Four Nations elemental medallions
       strictly inside y=3..21 (100% clear of WINS text & 41 diamond timer!).
       ========================================================================= */
    'avatar-four-nations': () => ({
      stageSvg: `
        <svg viewBox="0 0 1920 140" width="1920" height="140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <defs>
            <linearGradient id="avfn-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fff4c2"/>
              <stop offset="48%" stop-color="#e5b336"/>
              <stop offset="100%" stop-color="#8c5e10"/>
            </linearGradient>
            <linearGradient id="avfn-lacq" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#291f16"/>
              <stop offset="100%" stop-color="#0d0a07"/>
            </linearGradient>
          </defs>
          <!-- Continuous cel-shaded lacquered beam tucking seamlessly behind P1/P2 wings & .sb-center (y=7..17) -->
          <rect x="736" y="8" width="448" height="8" fill="url(#avfn-lacq)" stroke="#090705" stroke-width="2"/>
          <line x1="736" y1="10" x2="1184" y2="10" stroke="url(#avfn-gold)" stroke-width="2.1"/>
          <line x1="736" y1="14.5" x2="1184" y2="14.5" stroke="#b3821c" stroke-width="1" stroke-opacity="0.8"/>
          <!-- Ornamental diamond junctions anchored cleanly beside P1 & P2 score plaques -->
          <polygon points="764,12 770,6.5 776,12 770,17.5" fill="url(#avfn-gold)" stroke="#090705" stroke-width="1.4"/>
          <polygon points="1156,12 1150,6.5 1144,12 1150,17.5" fill="url(#avfn-gold)" stroke="#090705" stroke-width="1.4"/>
          <!-- Authentic Chinese Huíwén (回) Key-Pattern Scrolls on outer clear shoulders -->
          <path d="M 780 15 L 780 5 L 795 5 L 795 11 L 787 11 L 787 8 L 791 8" fill="none" stroke="#090705" stroke-width="3.4" stroke-linecap="square" stroke-linejoin="miter"/>
          <path d="M 780 15 L 780 5 L 795 5 L 795 11 L 787 11 L 787 8 L 791 8" fill="none" stroke="#f7d87c" stroke-width="1.4" stroke-linecap="square" stroke-linejoin="miter"/>
          <path d="M 1140 15 L 1140 5 L 1125 5 L 1125 11 L 1133 11 L 1133 8 L 1129 8" fill="none" stroke="#090705" stroke-width="3.4" stroke-linecap="square" stroke-linejoin="miter"/>
          <path d="M 1140 15 L 1140 5 L 1125 5 L 1125 11 L 1133 11 L 1133 8 L 1129 8" fill="none" stroke="#f7d87c" stroke-width="1.4" stroke-linecap="square" stroke-linejoin="miter"/>
          <!-- Four Nations Micro-Medallions (Left: Fire Flame + Earth Coin | Right: Water Wave + Air Swirl) -->
          <g transform="translate(812, 12)">
            <circle r="7.5" fill="#1a120c" stroke="#090705" stroke-width="2"/>
            <circle r="6.4" fill="none" stroke="url(#avfn-gold)" stroke-width="1.1"/>
            <path d="M 0 -4.2 C 1.8 -1.5, 3.2 0.2, 2.2 2.4 C 1.4 3.8, -1.4 3.8, -2.2 2.4 C -3.2 0.2, -1.5 -1.4, 0 -4.2 Z" fill="#ef4444"/>
            <path d="M 0 -1.2 C 0.9 0.4, 1.3 1.4, 0.7 2.4 C 0.2 3, -0.5 2.9, -0.8 2.2 C -1.2 1.2, -0.6 0.2, 0 -1.2 Z" fill="#fde047"/>
          </g>
          <g transform="translate(831, 12)">
            <circle r="6.8" fill="#122118" stroke="#090705" stroke-width="1.8"/>
            <circle r="5.6" fill="none" stroke="#34d399" stroke-width="1.1"/>
            <rect x="-2.1" y="-2.1" width="4.2" height="4.2" fill="none" stroke="#a7f3d0" stroke-width="1.1"/>
          </g>
          <g transform="translate(1108, 12)">
            <circle r="7.5" fill="#0d1726" stroke="#090705" stroke-width="2"/>
            <circle r="6.4" fill="none" stroke="url(#avfn-gold)" stroke-width="1.1"/>
            <path d="M -3.5 0.5 Q 0 -2.2 3.5 0.5 M -3.2 2.6 Q 0 0.4 3.2 2.6" fill="none" stroke="#38bdf8" stroke-width="1.3" stroke-linecap="round"/>
            <path d="M -2.2 -2.6 A 2.6 2.6 0 1 0 2.2 -2.6 A 2 2 0 1 1 -2.2 -2.6 Z" fill="#e0f2fe"/>
          </g>
          <g transform="translate(1089, 12)">
            <circle r="6.8" fill="#23180d" stroke="#090705" stroke-width="1.8"/>
            <circle r="5.6" fill="none" stroke="#f59e0b" stroke-width="1.1"/>
            <path d="M -2.8 0.6 C -2.8 -2.2, 1.4 -2.8, 2.2 -0.6 C 2.8 1.2, 0.2 2.6, -1.1 1.3 C -1.8 0.5, -0.7 -0.8, 0.4 -0.3" fill="none" stroke="#fef08a" stroke-width="1.15" stroke-linecap="round"/>
          </g>
        </svg>`,
      p1Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="avfn-silk-l" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="12" stroke="#f5d47a" stroke-width="0.6" stroke-opacity="0.06"/>
            </pattern>
            <linearGradient id="avfn-rim-l" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#fff4c2"/>
              <stop offset="35%" stop-color="#e5b336"/>
              <stop offset="100%" stop-color="#9e6d16"/>
            </linearGradient>
          </defs>
          <path d="M 14 2 L 534 2 L 542 10 L 542 38 L 10 38 L 2 30 L 2 14 Z" fill="url(#avfn-silk-l)"/>
          <!-- Cel-Shaded Black+Gold Inner Double Bevel -->
          <path d="M 14 2.2 L 534 2.2 L 541.8 10 L 541.8 37.8 L 10 37.8 L 2.2 30 L 2.2 14 Z" fill="none" stroke="url(#avfn-rim-l)" stroke-width="1.6" stroke-opacity="0.92"/>
          <path d="M 16 4.8 L 531 4.8" stroke="#fff6d6" stroke-width="0.6" stroke-opacity="0.35"/>
          <!-- Authentic Huíwén (回) Corner Fretwork on Outer Left -->
          <path d="M 7 13 L 7 7 L 19 7 L 19 13 L 13 13 L 13 10" fill="none" stroke="#fbe8a6" stroke-width="1.4" stroke-linecap="square"/>
          <path d="M 7 27 L 7 33 L 19 33 L 19 27 L 13 27 L 13 30" fill="none" stroke="#fbe8a6" stroke-width="1.4" stroke-linecap="square"/>
          <!-- Subtle Outer Corner Gold Stud -->
          <polygon points="3.5,20 7.5,16.5 11.5,20 7.5,23.5" fill="#e5b336" stroke="#090705" stroke-width="0.9"/>
        </svg>`,
      p2Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="avfn-silk-r" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
              <line x1="0" y1="0" x2="0" y2="12" stroke="#f5d47a" stroke-width="0.6" stroke-opacity="0.06"/>
            </pattern>
            <linearGradient id="avfn-rim-r" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stop-color="#fff4c2"/>
              <stop offset="35%" stop-color="#e5b336"/>
              <stop offset="100%" stop-color="#9e6d16"/>
            </linearGradient>
          </defs>
          <path d="M 530 2 L 10 2 L 2 10 L 2 38 L 534 38 L 542 30 L 542 14 Z" fill="url(#avfn-silk-r)"/>
          <path d="M 530 2.2 L 10 2.2 L 2.2 10 L 2.2 37.8 L 534 37.8 L 541.8 30 L 541.8 14 Z" fill="none" stroke="url(#avfn-rim-r)" stroke-width="1.6" stroke-opacity="0.92"/>
          <path d="M 528 4.8 L 13 4.8" stroke="#fff6d6" stroke-width="0.6" stroke-opacity="0.35"/>
          <path d="M 537 13 L 537 7 L 525 7 L 525 13 L 531 13 L 531 10" fill="none" stroke="#fbe8a6" stroke-width="1.4" stroke-linecap="square"/>
          <path d="M 537 27 L 537 33 L 525 33 L 525 27 L 531 27 L 531 30" fill="none" stroke="#fbe8a6" stroke-width="1.4" stroke-linecap="square"/>
          <polygon points="540.5,20 536.5,16.5 532.5,20 536.5,23.5" fill="#e5b336" stroke="#090705" stroke-width="0.9"/>
        </svg>`,
      centerSvg: ''
    }),

    /* =========================================================================
       AVATAR #2: AGNI KAI (Asymmetric Fire Nation Flame Crest vs. Water Tribe Wave!)
       Cel-shaded Fire Nation triple-flame emblem & serrated imperial ridge on P1
       clashing against Northern Water Tribe crescent-moon & wave scrollwork on P2.
       ========================================================================= */
    'avatar-fire-vs-water': () => ({
      stageSvg: `
        <svg viewBox="0 0 1920 140" width="1920" height="140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <defs>
            <linearGradient id="avak-fire" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#b91c1c"/>
              <stop offset="48%" stop-color="#f97316"/>
              <stop offset="100%" stop-color="#fef08a"/>
            </linearGradient>
            <linearGradient id="avak-water" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stop-color="#1e40af"/>
              <stop offset="48%" stop-color="#0ea5e9"/>
              <stop offset="100%" stop-color="#e0f2fe"/>
            </linearGradient>
          </defs>
          <!-- P1 Cel-Shaded Sweeping Fire Nation Flame Ribbon tucking behind P1 wing (y=5..20) -->
          <path d="M 736 10 Q 778 3 808 8 Q 832 12 860 9 L 960 10 L 960 16 L 856 16 Q 824 18 796 15 Q 766 15 736 19 Z"
                fill="url(#avak-fire)" stroke="#1a0604" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M 744 11 Q 796 7 826 11 L 870 11" fill="none" stroke="#fef9c3" stroke-width="1" stroke-opacity="0.72"/>
          <!-- Fire Nation Triple-Flame Shoulder Crest (x=786, y=12) -->
          <g transform="translate(786, 12)">
            <circle r="7.2" fill="#2c0905" stroke="#1a0604" stroke-width="1.8"/>
            <circle r="6.1" fill="none" stroke="#f59e0b" stroke-width="1.1"/>
            <path d="M 0 -4.6 C 1.2 -2, 3.6 -1.4, 2.8 1.8 C 2.2 3.8, -2.2 3.8, -2.8 1.8 C -3.6 -1.4, -1.2 -2, 0 -4.6 Z" fill="#f97316"/>
            <path d="M 0 -1.8 C 0.8 0, 1.5 1.1, 0.8 2.4 C 0.2 3.1, -0.6 3, -0.9 2.2 C -1.3 1, -0.6 0, 0 -1.8 Z" fill="#fef08a"/>
          </g>
          <!-- P2 Cel-Shaded Flowing Water Tribe Ocean Wave Ribbon tucking behind P2 wing (y=5..20) -->
          <path d="M 1184 10 Q 1142 3 1112 8 Q 1088 12 1060 9 L 960 10 L 960 16 L 1064 16 Q 1096 18 1124 15 Q 1154 15 1184 19 Z"
                fill="url(#avak-water)" stroke="#051326" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M 1176 11 Q 1124 7 1094 11 L 1050 11" fill="none" stroke="#e0f2fe" stroke-width="1" stroke-opacity="0.78"/>
          <!-- Water Tribe Crescent & Waves Shoulder Crest (x=1134, y=12) -->
          <g transform="translate(1134, 12)">
            <circle r="7.2" fill="#061d36" stroke="#051326" stroke-width="1.8"/>
            <circle r="6.1" fill="none" stroke="#7dd3fc" stroke-width="1.1"/>
            <path d="M -2.5 -2.6 A 2.8 2.8 0 1 0 2.5 -2.6 A 2.1 2.1 0 1 1 -2.5 -2.6 Z" fill="#f0f9ff"/>
            <path d="M -3.8 1 Q 0 -1.4 3.8 1 M -3.2 3 Q 0 1.1 3.2 3" fill="none" stroke="#38bdf8" stroke-width="1.25" stroke-linecap="round"/>
          </g>
          <!-- Floating Ember & Mist Sparks in Clear Shoulders -->
          <polygon points="815,5 818,8 815,11 812,8" fill="#fef08a" opacity="0.88"/>
          <circle cx="1105" cy="8" r="2.2" fill="#e0f2fe" opacity="0.9"/>
        </svg>`,
      p1Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="avak-p1rim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="40%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#dc2626"/>
            </linearGradient>
          </defs>
          <!-- Fire Nation Imperial Armor Ridge + Angled Cel Bevel -->
          <path d="M 16 1.5 L 542 1.5 L 533 38.5 L 2 38.5 Z" fill="none" stroke="url(#avak-p1rim)" stroke-width="1.6" stroke-opacity="0.9"/>
          <!-- Compact Forged Fire-Crown Corner Accent strictly within x=4..25 -->
          <path d="M 5 35 L 17 4 L 26 4" fill="none" stroke="#fcd34d" stroke-width="1.8" stroke-linejoin="round" stroke-opacity="0.92"/>
          <polygon points="10,20 16,12 21,20 16,28" fill="#f97316" fill-opacity="0.82" stroke="#fef08a" stroke-width="0.9"/>
          <path d="M 28 35.5 L 526 35.5" stroke="#ef4444" stroke-width="1" stroke-opacity="0.55"/>
        </svg>`,
      p2Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="avak-p2rim" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stop-color="#e0f2fe"/>
              <stop offset="45%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#0284c7"/>
            </linearGradient>
          </defs>
          <!-- Northern Water Tribe Flowing Wave-Curved Inner Rim -->
          <path d="M 6 2 L 524 2 C 536 2, 542 10, 542 20 C 542 30, 536 38, 524 38 L 6 38" fill="none" stroke="url(#avak-p2rim)" stroke-width="1.6" stroke-opacity="0.92"/>
          <!-- Carved Ice-Wave Rim & Compact Crescent Moon Accent strictly at outer right x=524..538 -->
          <path d="M 534 9 C 526 8, 520 6, 506 6" fill="none" stroke="#bae6fd" stroke-width="1.25" stroke-linecap="round" stroke-opacity="0.72"/>
          <path d="M 533 31 C 525 32, 518 34, 506 34" fill="none" stroke="#38bdf8" stroke-width="1.15" stroke-linecap="round" stroke-opacity="0.65"/>
          <path d="M 533 15.5 A 5.4 5.4 0 1 0 533 24.5 A 4.2 4.2 0 1 1 533 15.5 Z" fill="#e0f2fe" opacity="0.92"/>
        </svg>`,
      centerSvg: ''
    }),

    /* =========================================================================
       AVATAR #3: ESTADO AVATAR · TEMPLO DEL AIRE (Aang's Luminous Arrow & Spirit Lotus!)
       Deep temple twilight stone illuminated by Aang's iconic sky-blue Airbender
       arrow chevrons, spirit-lotus filigree, and flowing luminous wind ribbons.
       ========================================================================= */
    'avatar-avatar-state': () => ({
      stageSvg: `
        <svg viewBox="0 0 1920 140" width="1920" height="140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <defs>
            <linearGradient id="avsp-l" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.96"/>
              <stop offset="65%" stop-color="#e0f2fe" stop-opacity="0.85"/>
              <stop offset="100%" stop-color="#7dd3fc" stop-opacity="0.4"/>
            </linearGradient>
            <linearGradient id="avsp-r" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stop-color="#f5c542" stop-opacity="0.96"/>
              <stop offset="65%" stop-color="#fef9c3" stop-opacity="0.85"/>
              <stop offset="100%" stop-color="#fde047" stop-opacity="0.4"/>
            </linearGradient>
          </defs>
          <!-- Flowing Spirit-Air Energy Ribbons tucking behind P1/P2 wings & .sb-center (y=6..19) -->
          <path d="M 736 14 C 780 6, 840 10, 960 11" fill="none" stroke="#041224" stroke-width="4.4" stroke-linecap="round"/>
          <path d="M 736 14 C 780 6, 840 10, 960 11" fill="none" stroke="url(#avsp-l)" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M 736 19 C 782 13, 842 16, 960 16" fill="none" stroke="#7dd3fc" stroke-width="1" stroke-opacity="0.65"/>
          <path d="M 1184 14 C 1140 6, 1080 10, 960 11" fill="none" stroke="#1a1204" stroke-width="4.4" stroke-linecap="round"/>
          <path d="M 1184 14 C 1140 6, 1080 10, 960 11" fill="none" stroke="url(#avsp-r)" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M 1184 19 C 1138 13, 1078 16, 960 16" fill="none" stroke="#fde68a" stroke-width="1" stroke-opacity="0.65"/>
          <!-- Iconic Aang Airbender Arrow Chevrons in Clear Shoulders (pointing toward center!) -->
          <g transform="translate(788, 12)">
            <path d="M -12 -3 L -1 -3 L -1 -6.5 L 11 0 L -1 6.5 L -1 3 L -12 3 Z" fill="#e0f2fe" stroke="#082f49" stroke-width="1.4" stroke-linejoin="round"/>
            <path d="M -9 -1.2 L 1 -1.2 L 6.5 0 L 1 1.2 L -9 1.2 Z" fill="#38bdf8" opacity="0.72"/>
          </g>
          <g transform="translate(1132, 12)">
            <path d="M 12 -3 L 1 -3 L 1 -6.5 L -11 0 L 1 6.5 L 1 3 L 12 3 Z" fill="#fef9c3" stroke="#451a03" stroke-width="1.4" stroke-linejoin="round"/>
            <path d="M 9 -1.2 L -1 -1.2 L -6.5 0 L -1 1.2 L 9 1.2 Z" fill="#f59e0b" opacity="0.72"/>
          </g>
          <!-- Tiny White Lotus Petals framing outer edge of center -->
          <polygon points="818,12 823,8 828,12 823,16" fill="#e0f2fe" stroke="#0c4a6e" stroke-width="0.9"/>
          <polygon points="1102,12 1097,8 1092,12 1097,16" fill="#fef9c3" stroke="#78350f" stroke-width="0.9"/>
        </svg>`,
      p1Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="avsp-p1f" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#e0f2fe"/>
              <stop offset="40%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#0284c7"/>
            </linearGradient>
          </defs>
          <!-- Temple Sanctuary Lotus-Arch Frame -->
          <path d="M 18 2.2 C 6 10, 6 30, 18 37.8 L 530 37.8 C 540 30, 540 10, 530 2.2 Z" fill="none" stroke="url(#avsp-p1f)" stroke-width="1.5" stroke-opacity="0.88"/>
          <!-- Compact Glowing Airbender Arrow Inlay on Outer Left Tip (x=4..22) -->
          <path d="M 4 20 L 14 13 L 14 17 L 22 17 L 22 23 L 14 23 L 14 27 Z" fill="#e0f2fe" fill-opacity="0.92" stroke="#082f49" stroke-width="1"/>
          <!-- Delicate Temple Wind-Cloud Etching -->
          <path d="M 32 6 Q 58 4 82 6.5 M 32 34 Q 58 36 82 33.5" fill="none" stroke="#7dd3fc" stroke-width="0.9" stroke-opacity="0.48"/>
        </svg>`,
      p2Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="avsp-p2f" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stop-color="#fef9c3"/>
              <stop offset="40%" stop-color="#f5c542"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
          </defs>
          <path d="M 14 2.2 C 4 10, 4 30, 14 37.8 L 526 37.8 C 538 30, 538 10, 526 2.2 Z" fill="none" stroke="url(#avsp-p2f)" stroke-width="1.5" stroke-opacity="0.88"/>
          <!-- Compact Glowing Spirit-Gold Arrow Inlay on Outer Right Tip (x=522..540) -->
          <path d="M 540 20 L 530 13 L 530 17 L 522 17 L 522 23 L 530 23 L 530 27 Z" fill="#fef9c3" fill-opacity="0.92" stroke="#451a03" stroke-width="1"/>
          <path d="M 512 6 Q 486 4 462 6.5 M 512 34 Q 486 36 462 33.5" fill="none" stroke="#fde68a" stroke-width="0.9" stroke-opacity="0.48"/>
        </svg>`,
      centerSvg: ''
    }),

    /* =========================================================================
       AVATAR #4: REINO TIERRA · MONEDA DE BA SING SE (Carved Jade & Basalt!)
       Chiseled Ba Sing Se stone monoliths, subtle jade mineral veining, stepped
       bronze brackets, and authentic Earth Kingdom circular square-holed coins.
       ========================================================================= */
    'avatar-earth-kingdom': () => ({
      stageSvg: `
        <svg viewBox="0 0 1920 140" width="1920" height="140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <defs>
            <linearGradient id="avek-jade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#194230"/>
              <stop offset="100%" stop-color="#091a12"/>
            </linearGradient>
            <linearGradient id="avek-bronze" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#3b2b10"/>
              <stop offset="100%" stop-color="#171006"/>
            </linearGradient>
          </defs>
          <!-- Carved Ba Sing Se Stone Lintel Beam tucking seamlessly behind P1/P2 wings & .sb-center (y=7..17) -->
          <polygon points="736,8 960,8 960,17 736,17" fill="url(#avek-jade)" stroke="#050e0a" stroke-width="2"/>
          <polygon points="1184,8 960,8 960,17 1184,17" fill="url(#avek-bronze)" stroke="#0e0a04" stroke-width="2"/>
          <line x1="736" y1="10" x2="960" y2="10" stroke="#34d399" stroke-width="1.3" stroke-opacity="0.85"/>
          <line x1="960" y1="10" x2="1184" y2="10" stroke="#f5b83d" stroke-width="1.3" stroke-opacity="0.85"/>
          <!-- Carved Earth Kingdom Circular Coin Emblems (Circle + Square Center Hole) in Clear Shoulders -->
          <g transform="translate(788, 12.5)">
            <circle r="7.5" fill="#0e2c1f" stroke="#050e0a" stroke-width="1.8"/>
            <circle r="6.3" fill="none" stroke="#34d399" stroke-width="1.4"/>
            <rect x="-2.4" y="-2.4" width="4.8" height="4.8" fill="#050e0a" stroke="#a7f3d0" stroke-width="1.1"/>
          </g>
          <g transform="translate(1132, 12.5)">
            <circle r="7.5" fill="#2a1e0a" stroke="#0e0a04" stroke-width="1.8"/>
            <circle r="6.3" fill="none" stroke="#f5b83d" stroke-width="1.4"/>
            <rect x="-2.4" y="-2.4" width="4.8" height="4.8" fill="#0e0a04" stroke="#fde68a" stroke-width="1.1"/>
          </g>
          <!-- Stepped Stone Keystones -->
          <rect x="804" y="10.5" width="12" height="4" fill="#10b981" stroke="#050e0a" stroke-width="0.9"/>
          <rect x="1104" y="10.5" width="12" height="4" fill="#d99b26" stroke="#0e0a04" stroke-width="0.9"/>
        </svg>`,
      p1Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="avek-vein-l" width="48" height="40" patternUnits="userSpaceOnUse">
              <path d="M 0 14 L 18 10 L 34 18 L 48 14 M 8 32 L 26 26 L 44 33" fill="none" stroke="#6ee7b7" stroke-width="0.7" stroke-opacity="0.08"/>
            </pattern>
          </defs>
          <path d="M 10 2 L 534 2 L 542 10 L 542 30 L 534 38 L 10 38 L 2 30 L 2 10 Z" fill="url(#avek-vein-l)"/>
          <!-- Stepped Chiseled Basalt & Jade Frame -->
          <path d="M 10 2.2 L 534 2.2 L 541.8 10 L 541.8 30 L 534 37.8 L 10 37.8 L 2.2 30 L 2.2 10 Z" fill="none" stroke="#34d399" stroke-width="1.7" stroke-opacity="0.88"/>
          <path d="M 12 5 L 531 5" stroke="#a7f3d0" stroke-width="0.7" stroke-opacity="0.38"/>
          <!-- Outer Earth Kingdom Stone Coin Inlay -->
          <g transform="translate(11, 20)">
            <circle r="5.5" fill="#091f15" stroke="#34d399" stroke-width="1.3"/>
            <rect x="-1.9" y="-1.9" width="3.8" height="3.8" fill="none" stroke="#a7f3d0" stroke-width="1"/>
          </g>
        </svg>`,
      p2Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="avek-vein-r" width="48" height="40" patternUnits="userSpaceOnUse">
              <path d="M 0 14 L 18 18 L 34 10 L 48 14 M 6 32 L 24 27 L 42 33" fill="none" stroke="#fde68a" stroke-width="0.7" stroke-opacity="0.08"/>
            </pattern>
          </defs>
          <path d="M 10 2 L 534 2 L 542 10 L 542 30 L 534 38 L 10 38 L 2 30 L 2 10 Z" fill="url(#avek-vein-r)"/>
          <path d="M 10 2.2 L 534 2.2 L 541.8 10 L 541.8 30 L 534 37.8 L 10 37.8 L 2.2 30 L 2.2 10 Z" fill="none" stroke="#e5a932" stroke-width="1.7" stroke-opacity="0.88"/>
          <path d="M 13 5 L 532 5" stroke="#fef08a" stroke-width="0.7" stroke-opacity="0.38"/>
          <g transform="translate(533, 20)">
            <circle r="5.5" fill="#211707" stroke="#f5b83d" stroke-width="1.3"/>
            <rect x="-1.9" y="-1.9" width="3.8" height="3.8" fill="none" stroke="#fde68a" stroke-width="1"/>
          </g>
        </svg>`,
      centerSvg: ''
    }),

    /* =========================================================================
       AVATAR #5: PERGAMINO NÓMADA DEL AIRE (ATLA Episode Title Scroll!)
       Unrolled aged rice-paper scroll with turned lacquered rosewood rollers,
       antique brass finial caps, silk cord ties, fine paper grain & Air Nomad
       triple-spiral cloud filigree bridging cleanly behind .sb-center.
       ========================================================================= */
    'avatar-air-temple-light': () => ({
      stageSvg: `
        <svg viewBox="0 0 1920 140" width="1920" height="140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <!-- Silk-Cord & Air Nomad Swirling Wind Filigree tucking seamlessly behind P1/P2 wings & .sb-center (y=4..20) -->
          <line x1="736" y1="12.5" x2="960" y2="12.5" stroke="#2c1608" stroke-width="3.4"/>
          <line x1="736" y1="12.5" x2="960" y2="12.5" stroke="#d95b16" stroke-width="1.7"/>
          <line x1="960" y1="12.5" x2="1184" y2="12.5" stroke="#0d2236" stroke-width="3.4"/>
          <line x1="960" y1="12.5" x2="1184" y2="12.5" stroke="#0284c7" stroke-width="1.7"/>
          <!-- Authentic Air Nomad Swirl Cloud Curls in Clear Outer Shoulders -->
          <path d="M 772 12.5 C 776 5, 786 4.5, 792 8.5 C 796 11.5, 793 16, 788 15.2 C 784.5 14.5, 785 10.5, 788.5 10.5"
                fill="none" stroke="#2c1608" stroke-width="3.1" stroke-linecap="round"/>
          <path d="M 772 12.5 C 776 5, 786 4.5, 792 8.5 C 796 11.5, 793 16, 788 15.2 C 784.5 14.5, 785 10.5, 788.5 10.5"
                fill="none" stroke="#f59e0b" stroke-width="1.45" stroke-linecap="round"/>
          <path d="M 1148 12.5 C 1144 5, 1134 4.5, 1128 8.5 C 1124 11.5, 1127 16, 1132 15.2 C 1135.5 14.5, 1135 10.5, 1131.5 10.5"
                fill="none" stroke="#0d2236" stroke-width="3.1" stroke-linecap="round"/>
          <path d="M 1148 12.5 C 1144 5, 1134 4.5, 1128 8.5 C 1124 11.5, 1127 16, 1132 15.2 C 1135.5 14.5, 1135 10.5, 1131.5 10.5"
                fill="none" stroke="#38bdf8" stroke-width="1.45" stroke-linecap="round"/>
          <!-- Air Nomad Spiral Medallions (x=812 & x=1108) -->
          <g transform="translate(812, 12.5)">
            <circle r="6.8" fill="#faf0d7" stroke="#3b1d0c" stroke-width="1.6"/>
            <path d="M -3 0.8 C -3 -2.2, 1.5 -3, 2.5 -0.6 C 3.2 1.4, 0.2 2.8, -1.2 1.4 C -2 0.6, -0.7 -0.8, 0.5 -0.3" fill="none" stroke="#c2410c" stroke-width="1.35" stroke-linecap="round"/>
          </g>
          <g transform="translate(1108, 12.5)">
            <circle r="6.8" fill="#faf0d7" stroke="#132e47" stroke-width="1.6"/>
            <path d="M 3 0.8 C 3 -2.2, -1.5 -3, -2.5 -0.6 C -3.2 1.4, -0.2 2.8, 1.2 1.4 C 2 0.6, 0.7 -0.8, -0.5 -0.3" fill="none" stroke="#0369a1" stroke-width="1.35" stroke-linecap="round"/>
          </g>
        </svg>`,
      p1Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" overflow="visible">
          <defs>
            <linearGradient id="avas-w1" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#2b1206"/>
              <stop offset="32%" stop-color="#7c3412"/>
              <stop offset="62%" stop-color="#b45309"/>
              <stop offset="85%" stop-color="#5c240a"/>
              <stop offset="100%" stop-color="#1f0c04"/>
            </linearGradient>
            <linearGradient id="avas-brass1" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#8c5e10"/>
              <stop offset="45%" stop-color="#fef08a"/>
              <stop offset="100%" stop-color="#78490a"/>
            </linearGradient>
            <pattern id="avas-paper1" width="32" height="10" patternUnits="userSpaceOnUse">
              <line x1="0" y1="3" x2="32" y2="3" stroke="#8c541d" stroke-width="0.5" stroke-opacity="0.09"/>
              <line x1="0" y1="8" x2="32" y2="8" stroke="#5c2d12" stroke-width="0.4" stroke-opacity="0.06"/>
            </pattern>
          </defs>
          <!-- Subtle Aged Rice-Paper Grain & Inner Sumi-e Scroll Rules -->
          <rect x="3" y="3" width="538" height="34" fill="url(#avas-paper1)"/>
          <line x1="5" y1="4" x2="539" y2="4" stroke="#9a4e1a" stroke-opacity="0.52" stroke-width="1"/>
          <line x1="5" y1="36" x2="539" y2="36" stroke="#9a4e1a" stroke-opacity="0.52" stroke-width="1"/>
          <!-- Subtle Corner Ink Bracket -->
          <path d="M 8 8 L 16 8 M 8 32 L 16 32" stroke="#c2410c" stroke-width="1.2" stroke-opacity="0.55"/>
          <!-- 3D Lacquered Rosewood Scroll Roller + Turned Brass Finials (glued to outer P1 edge) -->
          <rect x="-11" y="-3" width="13.5" height="46" rx="4.5" fill="url(#avas-w1)" stroke="#1c0b03" stroke-width="1.4"/>
          <line x1="-6.5" y1="-1" x2="-6.5" y2="41" stroke="#fde68a" stroke-opacity="0.32" stroke-width="1"/>
          <rect x="-8.5" y="-6.5" width="8.5" height="4.5" rx="1.8" fill="url(#avas-brass1)" stroke="#1c0b03" stroke-width="1.1"/>
          <rect x="-8.5" y="42" width="8.5" height="4.5" rx="1.8" fill="url(#avas-brass1)" stroke="#1c0b03" stroke-width="1.1"/>
          <!-- Vermilion Silk Binding Ring -->
          <rect x="-11.5" y="16" width="14.5" height="8" rx="1.5" fill="#b91c1c" stroke="#1c0b03" stroke-width="1"/>
          <line x1="-11" y1="20" x2="2.5" y2="20" stroke="#fef08a" stroke-width="0.9" stroke-opacity="0.8"/>
        </svg>`,
      p2Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" overflow="visible">
          <defs>
            <linearGradient id="avas-w2" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#1f0c04"/>
              <stop offset="15%" stop-color="#5c240a"/>
              <stop offset="38%" stop-color="#b45309"/>
              <stop offset="68%" stop-color="#7c3412"/>
              <stop offset="100%" stop-color="#2b1206"/>
            </linearGradient>
            <linearGradient id="avas-brass2" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#78490a"/>
              <stop offset="55%" stop-color="#fef08a"/>
              <stop offset="100%" stop-color="#8c5e10"/>
            </linearGradient>
            <pattern id="avas-paper2" width="32" height="10" patternUnits="userSpaceOnUse">
              <line x1="0" y1="3" x2="32" y2="3" stroke="#8c541d" stroke-width="0.5" stroke-opacity="0.09"/>
              <line x1="0" y1="8" x2="32" y2="8" stroke="#5c2d12" stroke-width="0.4" stroke-opacity="0.06"/>
            </pattern>
          </defs>
          <rect x="3" y="3" width="538" height="34" fill="url(#avas-paper2)"/>
          <line x1="5" y1="4" x2="539" y2="4" stroke="#0c5a8a" stroke-opacity="0.48" stroke-width="1"/>
          <line x1="5" y1="36" x2="539" y2="36" stroke="#0c5a8a" stroke-opacity="0.48" stroke-width="1"/>
          <path d="M 536 8 L 528 8 M 536 32 L 528 32" stroke="#0369a1" stroke-width="1.2" stroke-opacity="0.55"/>
          <!-- 3D Lacquered Rosewood Scroll Roller + Turned Brass Finials (glued to outer P2 edge) -->
          <rect x="541.5" y="-3" width="13.5" height="46" rx="4.5" fill="url(#avas-w2)" stroke="#1c0b03" stroke-width="1.4"/>
          <line x1="550.5" y1="-1" x2="550.5" y2="41" stroke="#fde68a" stroke-opacity="0.32" stroke-width="1"/>
          <rect x="544" y="-6.5" width="8.5" height="4.5" rx="1.8" fill="url(#avas-brass2)" stroke="#1c0b03" stroke-width="1.1"/>
          <rect x="544" y="42" width="8.5" height="4.5" rx="1.8" fill="url(#avas-brass2)" stroke="#1c0b03" stroke-width="1.1"/>
          <!-- Indigo Silk Binding Ring -->
          <rect x="541" y="16" width="14.5" height="8" rx="1.5" fill="#1d4ed8" stroke="#0c192c" stroke-width="1"/>
          <line x1="541.5" y1="20" x2="555" y2="20" stroke="#e0f2fe" stroke-width="0.9" stroke-opacity="0.8"/>
        </svg>`,
      centerSvg: ''
    }),

    /* =========================================================================
       VALQUIRIA AVATAR #1: OBSIDIAN CREST (Zero-overlap 1920x1080 Valquiria Rail + Armor Bevels)
       ========================================================================= */
    'valq-avatar-crest': () => ({
      stageSvg: `
        <svg viewBox="0 0 1920 140" width="1920" height="140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <!-- Razor Valquiria top rail strictly inside y=10..15 behind .sb-center (100% clear of WINS & 41 timer!) -->
          <line x1="764" y1="12" x2="1156" y2="12" stroke="#FF0050" stroke-width="2.2"/>
          <line x1="764" y1="15" x2="1156" y2="15" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="1"/>
          <polygon points="768,12 782,6 792,12 782,18" fill="#FF0050"/>
          <polygon points="1152,12 1138,6 1128,12 1138,18" fill="#FF0050"/>
        </svg>`,
      p1Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 12 1.5 L 535 1.5 L 542.5 9 L 542.5 38.5 L 9 38.5 L 1.5 31 L 1.5 12 Z" fill="none" stroke="#FF0050" stroke-width="1.4" stroke-opacity="0.72"/>
          <polygon points="0,12 12,0 24,0 12,12" fill="#FF0050" fill-opacity="0.9"/>
        </svg>`,
      p2Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 9 1.5 L 532 1.5 L 542.5 12 L 542.5 31 L 535 38.5 L 1.5 38.5 L 1.5 9 Z" fill="none" stroke="#FF0050" stroke-width="1.4" stroke-opacity="0.72"/>
          <polygon points="544,12 532,0 520,0 532,12" fill="#FF0050" fill-opacity="0.9"/>
        </svg>`,
      centerSvg: ''
    }),

    /* =========================================================================
       VALQUIRIA AVATAR #2: INK & CRIMSON (Editorial White Broadcast Frame — Zero Overlap!)
       ========================================================================= */
    'valq-avatar-white': () => ({
      stageSvg: `
        <svg viewBox="0 0 1920 140" width="1920" height="140" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <!-- Crisp #000000 + #FF0050 top hairline rail clearing WINS & 41 diamond timer -->
          <line x1="764" y1="12" x2="1156" y2="12" stroke="#000000" stroke-width="2.4"/>
          <line x1="764" y1="14.5" x2="1156" y2="14.5" stroke="#FF0050" stroke-width="1.4"/>
          <rect x="770" y="9" width="12" height="6" fill="#FF0050"/>
          <rect x="1138" y="9" width="12" height="6" fill="#000000"/>
        </svg>`,
      p1Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 1 1 L 543 1 L 543 39 L 1 39 Z" fill="none" stroke="#000000" stroke-width="2"/>
          <rect x="0" y="0" width="6" height="40" fill="#FF0050"/>
        </svg>`,
      p2Svg: `
        <svg viewBox="0 0 544 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 1 1 L 543 1 L 543 39 L 1 39 Z" fill="none" stroke="#000000" stroke-width="2"/>
          <rect x="538" y="0" width="6" height="40" fill="#000000"/>
        </svg>`,
      centerSvg: ''
    }),

    /* =========================================================================
       TEKKEN 8: VOLT DIAMOND — Precision 45° Hollow Metallic Round-Orb Brackets
       Exact parallelogram (y=38..68) framing all 3 Tekken 8 round orbs with
       1.5px top/bottom air, flush to hexagon's lower-inner 45° face & lifebar!
       ========================================================================= */
    't8-volt-diamond': () => ({
      stageSvg: '',
      p1Svg: `
        <svg class="vd-orb-svg vd-orb-p1" viewBox="0 0 204 30" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <polygon points="31,1.2 202,1.2 174.5,28.8 3.5,28.8" fill="none" stroke="rgba(6, 12, 24, 0.78)" stroke-width="3.2" stroke-linejoin="miter"/>
          <polygon points="31,1.2 202,1.2 174.5,28.8 3.5,28.8" fill="none" stroke="var(--vd-orb-rim, rgba(220, 234, 246, 0.94))" stroke-width="1.5" stroke-linejoin="miter"/>
          <polygon points="32.2,2.7 198.6,2.7 173.3,27.3 6.9,27.3" fill="none" stroke="rgba(6, 12, 24, 0.62)" stroke-width="1.1" stroke-linejoin="miter"/>
        </svg>`,
      p2Svg: `
        <svg class="vd-orb-svg vd-orb-p2" viewBox="0 0 204 30" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <polygon points="173,1.2 2,1.2 29.5,28.8 200.5,28.8" fill="none" stroke="rgba(6, 12, 24, 0.78)" stroke-width="3.2" stroke-linejoin="miter"/>
          <polygon points="173,1.2 2,1.2 29.5,28.8 200.5,28.8" fill="none" stroke="var(--vd-orb-rim, rgba(220, 234, 246, 0.94))" stroke-width="1.5" stroke-linejoin="miter"/>
          <polygon points="171.8,2.7 5.4,2.7 30.7,27.3 197.1,27.3" fill="none" stroke="rgba(6, 12, 24, 0.62)" stroke-width="1.1" stroke-linejoin="miter"/>
        </svg>`,
      centerSvg: ''
    })
  };

  function getPresetArt(themeId) {
    const fn = PRESET_ART[String(themeId || '')];
    return fn ? fn() : null;
  }

  global.FGC_PRESET_ART = PRESET_ART;
  global.FGC_GET_PRESET_ART = getPresetArt;
})(typeof window !== 'undefined' ? window : globalThis);
