/**
 * FGC Open Scorebars — Live Interactive Spotlight Walkthrough Tour Engine (Zero-Dependency)
 * Steps the user interactively across real UI controls & submenus inside each of the 5 workspaces:
 *   - scorebars (13 steps)
 *   - vs (10 steps)
 *   - brackets (9 steps)
 *   - results (8 steps)
 *   - tournaments (6 steps)
 *
 * Public API:
 *   window.FGC_TOUR.start(workspaceId, startIdx = 0)
 *   window.FGC_TOUR.stop(restore = true)
 *   window.FGC_TOUR.next()
 *   window.FGC_TOUR.prev()
 *   window.FGC_TOUR.isActive()
 */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const clickSel = (sel) => {
    const el = document.querySelector(sel);
    if (el) el.click();
  };

  const UI = {
    en: {
      stepOf: (i, n) => `Step ${i} of ${n}`,
      prev: '← Prev',
      next: 'Next →',
      finish: '✅ Finish Tour',
      fullGuide: '📖 Full Guide & OBS',
      close: 'Exit tour (Esc)',
      keysHint: '← / → keys · Esc to exit'
    },
    es: {
      stepOf: (i, n) => `Paso ${i} de ${n}`,
      prev: '← Anterior',
      next: 'Siguiente →',
      finish: '✅ Terminar Tour',
      fullGuide: '📖 Guía completa y OBS',
      close: 'Salir del tour (Esc)',
      keysHint: 'Teclas ← / → · Esc para salir'
    }
  };

  const TOURS = {
    scorebars: {
      icon: '🎛',
      name: { en: 'Scorebars Interactive Tour', es: 'Tour Interactivo · Scorebars' },
      steps: [
        {
          target: '#preview-card',
          guide: 'scorebars:sb-preview',
          icon: '👁️',
          title: { en: 'Live Preview & Direct Editing', es: 'Vista Previa y Edición Directa' },
          body: {
            en: 'Preview your transparent 1920×1080 Scorebar over real gameplay mockups (Tekken 8, SF6, 2XKO, Smash...). Use 🎯 Edit to click elements, ✋ Drag to reposition, 🪞 Mirror for symmetry, 📐 Guides for HUD clearance, and ⬇ PNG to export.',
            es: 'Previsualiza tu Scorebar transparente 1920×1080 sobre fondos reales de juego (Tekken 8, SF6, 2XKO, Smash...). Usa 🎯 Editar para clicar elementos, ✋ Arrastrar para moverlos, 🪞 Espejo para simetría, 📐 Guías para no tapar barras de vida y ⬇ PNG para exportar.'
          },
          tip: {
            en: 'The gameplay mockup behind the scorebar is panel-only — it NEVER appears in OBS.',
            es: 'La imagen de juego del fondo solo se ve en el panel: NUNCA aparece en tu directo de OBS.'
          }
        },
        {
          target: () => {
            const sb = $('designs-sidebar');
            if (sb && getComputedStyle(sb).display !== 'none' && sb.getBoundingClientRect().width > 40) return sb;
            clickSel('#bottom-tabs [data-tab="designs"]');
            return $('tab-designs') || $('bottom-tabs');
          },
          guide: 'scorebars:sb-designs',
          icon: '🎨',
          title: { en: '92 Scorebar Designs (1v1 & 2v2)', es: '92 Diseños de Scorebar (1v1 y 2v2)' },
          body: {
            en: 'Browse 92 HUD-calibrated designs across 7 fighting games + 🎨 Custom overlays from Overlay Studio. Filter by Game, 🎨 Custom, ★ My Presets, 1v1, 2v2 / Doubles, Blades, Characters, or Minimal, and click 💾 Save anytime to preserve your customized look.',
            es: 'Explora 92 diseños calibrados para 7 juegos de lucha + tus marcadores 🎨 Custom de Overlay Studio. Filtra por Juego, 🎨 Custom, ★ Mis Presets, 1v1, 2v2 / Dobles, Hojas, Personajes o Minimal, y pulsa 💾 Guardar cuando personalices un diseño.'
          },
          tip: {
            en: 'Selecting an official design loads its factory defaults — save custom tweaks to ★ My Presets first!',
            es: 'Al elegir un diseño oficial se cargan sus valores de fábrica: guarda antes tus retoques en ★ Mis Presets.'
          }
        },
        {
          target: '#sb-sync-match-bar',
          guide: 'scorebars:sb-players',
          icon: '🎯',
          title: { en: 'Synced Match Drawer & ⏮ Prev / ⏭ Next', es: 'Desplegable de Combates y ⏮ Anterior / ⏭ Siguiente' },
          body: {
            en: 'When a tournament (Start.gg, Challonge, or Demo) is synced, click this bar to open a visual card list filtered by 📺 Stream, 🔥 Open, ✅ Completed, or 📋 All. Use ⏮ Prev to return to the previous match with its exact score restored!',
            es: 'Con un torneo sincronizado (Start.gg, Challonge o Demo), pulsa esta barra para abrir tarjetas visuales filtrables por 📺 Stream, 🔥 Pendientes, ✅ Completados o 📋 Todos. Usa ⏮ Anterior para volver al combate previo recuperando su marcador.'
          },
          tip: {
            en: 'Loading a tournament match NEVER overwrites your Scorebar design or colors.',
            es: 'Cargar un combate del torneo NUNCA borra tu diseño ni tus colores personalizados.'
          }
        },
        {
          target: '#ws-scorebars .cockpit',
          before: () => { window.FGC_TB_PANEL?.setScorebarPreviewMode?.(false); },
          guide: 'scorebars:sb-players',
          icon: '🎮',
          title: { en: 'Match Cockpit (P1, Round & P2)', es: 'Cabina de Combate (J1, Ronda y J2)' },
          body: {
            en: 'Your live match controls: Sponsor/Tag, Player Name, 💾 Save to DB, 252 Country + 3,148 Region flags, [W]/[L], Characters, +1/-1 Score, ⇄ Swap Sides, Format (FT2/FT3/BO3...), and visibility switches for Match Point, Seed, Pronouns, Event Bar & Casters.',
            es: 'Tus controles en directo: Tag/Sponsor, Nombre, 💾 Guardar jugador, 252 banderas de país + 3.148 regiones, [W]/[L], Personajes, +1/-1 puntos, ⇄ Intercambiar lados, Formato (FT2/FT3/BO3...) e interruptores de Match Point, Seed, Pronombres, Barra Evento y Casters.'
          },
          tip: {
            en: 'Hotkeys when focused: Alt+1 / Alt+2 (+1 point), Alt+S (Swap), Alt+R (Reset 0-0), Alt+H (Show/Hide).',
            es: 'Atajos rápidos: Alt+1 / Alt+2 (+1 punto), Alt+S (Intercambiar), Alt+R (Reset 0-0), Alt+H (Mostrar/Ocultar).'
          }
        },
        {
          before: () => {
            window.FGC_TB_PANEL?.setScorebarPreviewMode?.(true);
            window.FGC_TB_PANEL?.openSubTab?.('match');
          },
          target: '#rc-tb-box',
          guide: 'scorebars:sb-team-battle',
          icon: '🔥',
          title: { en: 'Round Control → Team Battle (+1/−1 & Team Match Point)', es: 'Control de Ronda → Team Battle (+1/−1 y Match Point)' },
          body: {
            en: 'Right inside Round Control you can Show/Hide the Team Battle Scoreboard plaque LIVE in real time, add/remove team points in 1 click (+1 / −1), AND toggle Team A / Team B Match Point independently in Auto, Manual, or Off mode!',
            es: 'Directamente dentro de Control de Ronda puedes activar u ocultar la Placa Team Battle en tiempo real, sumar o restar puntos de equipo en 1 clic (+1 / −1) y gestionar el Match Point de cada equipo (Auto / Manual / Off).'
          },
          tip: {
            en: 'Your normal P1 / Round Control / P2 cockpit stays 100% accessible even while Team Battle is active!',
            es: 'Tu cabina normal de J1 / Round Control / J2 sigue 100% visible y utilizable aunque Team Battle esté activo.'
          }
        },
        {
          before: () => {
            window.FGC_TB_PANEL?.setScorebarPreviewMode?.(true);
            window.FGC_TB_PANEL?.openScoreboardStudio?.('layout');
          },
          target: '#tab-tb-scoreboard',
          guide: 'scorebars:sb-team-battle',
          icon: '🛡️',
          title: { en: 'Dedicated Submenu: 🛡️ Team Battle Scoreboard (6 Layouts & 9 Zones)', es: 'Submenú Dedicado: 🛡️ Placa Team Battle (6 Diseños y 9 Zonas)' },
          body: {
            en: 'Customize the collective plaque independently: 6 Broadcast Layouts, 3 visual harmony modes (auto-matches active Scorebar!), a 9-Zone relocation map (3×3, defaulting to ⬇ Bottom Center) + direct mouse Drag on preview, Custom PC Fonts, Surface/Colors, and Match Point FX.',
            es: 'Personaliza la placa colectiva por completo: 6 Diseños Broadcast, 3 modos de armonía visual (iguala al Scorebar activo automáticamente), mapa de 9 zonas (3×3, por defecto en ⬇ Inf. Centro) + arrastre directo con ratón, Fuentes del PC, Superficie/Colores y Match Point FX.'
          },
          tip: {
            en: 'Use ⬇ Bottom Center when playing Tekken 8 or SF6 so the top game health bars stay 100% clear — every edit updates OBS live in real time!',
            es: 'Usa ⬇ Inf. Centro en Tekken 8 o SF6 para dejar las barras de vida superiores 100% libres: cada cambio se aplica en OBS al instante y en tiempo real.'
          }
        },
        {
          before: () => { clickSel('#bottom-tabs [data-tab="tweaks"]'); clickSel('#studio-subtabs [data-spane="colors"]'); },
          target: '#tab-tweaks',
          guide: 'scorebars:sb-style-colors',
          icon: '🎨',
          title: { en: 'Style Studio → Colors & Surface', es: 'Style Studio → Colores y Superficie' },
          body: {
            en: 'Welcome to Scorebars Style Studio! Here in Colors & Surface you toggle Custom Colors, switch materials (Gradient, Solid, Frosted Glass, Metallic, Theme BG), apply 1-click palettes, and tune P1/P2/Center/Text colors independently.',
            es: '¡Bienvenido a Scorebars Style Studio! Aquí en Colores y Superficie activas colores propios, cambias el material (Degradado, Sólido, Cristal, Metálico, Fondo del Tema), aplicas paletas en 1 clic y ajustas J1/J2/Centro/Texto.'
          }
        },
        {
          before: () => { clickSel('#bottom-tabs [data-tab="tweaks"]'); clickSel('#studio-subtabs [data-spane="fonts"]'); },
          target: '#spane-fonts',
          guide: 'scorebars:sb-style-fonts',
          icon: '🔤',
          title: { en: 'Style Studio → Fonts & PC Fonts', es: 'Style Studio → Tipografías y Fuentes del PC' },
          body: {
            en: 'Choose separate fonts for Names and Score numerals, adjust Scale, Spacing, Uppercase, Slant, and Shadow — or upload your own .TTF/.OTF/.WOFF2 tournament font so it works globally in Scorebars, VS Splash, Brackets & Results.',
            es: 'Elige fuentes distintas para Nombres y Puntuación, ajusta Escala, Espaciado, Mayúsculas, Inclinación y Sombra, o sube tu fuente oficial (.TTF/.OTF/.WOFF2) para usarla en Scorebars, VS Splash, Brackets y Results.'
          }
        },
        {
          before: () => { clickSel('#bottom-tabs [data-tab="tweaks"]'); clickSel('#studio-subtabs [data-spane="shape"]'); },
          target: '#spane-shape',
          guide: 'scorebars:sb-style-shape',
          icon: '📐',
          title: { en: 'Style Studio → Shape & HUD Geometry', es: 'Style Studio → Forma y Geometría HUD' },
          body: {
            en: 'Fine-tune every millimeter of the Scorebar: overall Scale, Wing Spread, Bar Height, Blade Slant, Center Round Plate dimensions/style, 6 Flag Integration styles, and the automatic Match Point badge.',
            es: 'Ajusta al milímetro el Scorebar: Escala, Separación de alas, Altura, Inclinación, estudio completo de la Placa Central, 6 modos de integración de Banderas y la insignia automática de Match Point.'
          }
        },
        {
          before: () => { clickSel('#bottom-tabs [data-tab="tweaks"]'); clickSel('#studio-subtabs [data-spane="flagfade"]'); },
          target: '#spane-flagfade',
          guide: 'scorebars:sb-style-flagfade',
          icon: '🌊',
          title: { en: 'Style Studio → Flag Fade Studio', es: 'Style Studio → Difuminado de Banderas' },
          body: {
            en: 'Sculpt how background country/region flags melt into the player plates using a live P1/P2 mini-preview, 1-click Fade presets, Solid Hold / Fade-Out / Fade-In sliders, and Crest Alignment.',
            es: 'Esculpe cómo se funden las banderas de fondo en las alas usando la mini-preview J1/J2 en tiempo real, presets rápidos, deslizadores de Zona Sólida/Difuminado y alineación de escudo.'
          }
        },
        {
          before: () => { clickSel('#bottom-tabs [data-tab="tweaks"]'); clickSel('#studio-subtabs [data-spane="fx"]'); },
          target: '#spane-fx',
          guide: 'scorebars:sb-style-fx',
          icon: '✨',
          title: { en: 'Style Studio → FX, Score Pop & OBS Entry', es: 'Style Studio → FX, Animación de Punto y Entrada OBS' },
          body: {
            en: 'Configure automatic OBS scene entry delay (ideal to sync with OBS Stinger transitions!), stackable Glow/Sheen/Border FX, Surface Textures, and "+1 Point" Score Pop animations with instant ▶ Test buttons.',
            es: 'Configura el retraso de entrada en escenas OBS (ideal para cuadrar con tu transición Stinger), efectos Glow/Sheen/Borde, texturas de superficie y la animación "+1 Punto" con botones de prueba ▶.'
          }
        },
        {
          before: () => { clickSel('#bottom-tabs [data-tab="tweaks"]'); clickSel('#studio-subtabs [data-spane="presets"]'); },
          target: '#spane-presets',
          guide: 'scorebars:sb-presets',
          icon: '💾',
          title: { en: 'Style Studio → My Presets & JSON Backup', es: 'Style Studio → Mis Presets y Copia JSON' },
          body: {
            en: 'Save your complete Scorebar visual style + dragged positions, or Export/Import JSON files to share with co-organizers. For combined packs across ALL 4 visual modules, use "📦 My Presets" in the top header.',
            es: 'Guarda tu estilo visual completo y posiciones arrastradas, o Exporta/Importa JSON para compartirlo. Para packs combinados de los 4 módulos visuales, usa "📦 Mis Presets" en la cabecera superior.'
          }
        },
        {
          before: () => clickSel('#bottom-tabs [data-tab="casters"]'),
          target: '#tab-casters',
          guide: 'scorebars:sb-casters',
          icon: '🎙',
          title: { en: 'Casters & Event Bar (Lower Thirds)', es: 'Comentaristas y Barra de Evento' },
          body: {
            en: 'Configure your Event Bar (Title, Subtitle, Ticker, Event Logo Studio) and up to 3 Commentators with @Handles and roles — automatically protected against overlapping each other or Smash lower HUDs.',
            es: 'Configura la Barra de Evento (Título, Subtítulo, Ticker, Event Logo Studio) y hasta 3 Comentaristas con @Usuario y rol, con sistema automático anti-solapamiento.'
          }
        },
        {
          before: () => clickSel('#bottom-tabs [data-tab="audio"]'),
          target: '#tab-audio',
          guide: 'scorebars:sb-audio-sfx',
          icon: '🔊',
          title: { en: 'OBS-Safe Audio & Custom SFX', es: 'Audio y SFX Seguros para OBS' },
          body: {
            en: '16 built-in fighting game SFX, custom audio uploads (MP3/WAV/OGG), 8 automatic triggers, live Soundboard, per-preset packs, per-player signature SFX, and 3 OBS routing modes (zero double-echo!).',
            es: '16 SFX integrados de fighting games, subida de audios propios (MP3/WAV/OGG), 8 eventos automáticos, Soundboard en vivo, packs por preset, sonidos firma por jugador y 3 modos de enrutamiento OBS sin eco doble.'
          },
          tip: {
            en: 'Remember to check "Control audio via OBS" on your Browser Source in OBS Studio.',
            es: 'Recuerda marcar "Controlar audio vía OBS" en las propiedades de la fuente de navegador en OBS.'
          }
        },
        {
          before: () => clickSel('#bottom-tabs [data-tab="obs"]'),
          target: '#tab-obs',
          guide: 'obs:obs-browser-source',
          icon: '📡',
          title: { en: 'OBS URLs, Custom Dock & Mobile LAN QR', es: 'URLs de OBS, Dock y Control Remoto por QR' },
          body: {
            en: 'Copy all 5 OBS Browser Source URLs (1920×1080), the OBS Custom Dock URL (/panel.html), keyboard shortcuts, or scan the offline QR code with a phone/tablet on the same Wi-Fi to operate scores remotely!',
            es: 'Copia las 5 URLs de fuentes OBS (1920×1080), la URL del Dock integrado (/panel.html), consulta atajos o escanea el código QR offline desde un móvil/tablet en el mismo Wi-Fi para controlar el marcador a distancia.'
          },
          tip: {
            en: 'Need step-by-step OBS screenshots? Click "📖 Full Guide & OBS" right below!',
            es: '¿Quieres ver los diagramas paso a paso de OBS Studio? ¡Pulsa "📖 Guía completa y OBS" aquí abajo!'
          }
        }
      ]
    },

    vs: {
      icon: '⚔️',
      name: { en: 'VS Splash Interactive Tour', es: 'Tour Interactivo · VS Splash' },
      steps: [
        {
          target: '#vs-preview-card',
          guide: 'vs:vs-concepts',
          icon: '⚔️',
          title: { en: 'Preview: 1v1 VS, Matchups 2×2 & 🛡️ Team Battle', es: 'Preview: VS 1v1, Matchups 2×2 y 🛡️ Team Battle' },
          body: {
            en: 'Switch cleanly between ⚔️ 1v1 VS (single match intro), 🧩 Matchups 2×2 (4-match Top 8 board), and 🛡️ Team Battle (full team rosters + active FT match). Click any element directly on the canvas to select & edit it, drag portraits, or export a 1080p PNG!',
            es: 'Alterna entre ⚔️ VS 1v1 (presentación de 1 combate), 🧩 Matchups 2×2 (tablero de 4 combates Top 8) y 🛡️ Team Battle (plantillas completas por equipos + combate activo). Clica cualquier elemento del lienzo para seleccionarlo y editarlo, arrastra retratos o exporta PNG 1080p.'
          },
          tip: {
            en: 'All 3 modes preserve their own visual settings independently — and Team Battle previews locally without touching live OBS until you click Publish!',
            es: 'Los 3 modos guardan sus estilos por separado sin pisarse jamás — y Team Battle se previsualiza en local sin tocar OBS hasta que pulses Publicar.'
          }
        },
        {
          target: '#ws-vs .vs-designs-sidebar',
          guide: 'vs:vs-preview',
          icon: '🎨',
          title: { en: '48 Built-in VS Designs (Adapt to 1v1, 2×2 & Team Battle!)', es: '48 Diseños VS Integrados (¡Se adaptan a 1v1, 2×2 y Team Battle!)' },
          body: {
            en: 'Choose from 48 broadcast designs across Arcade, Tekken, Esports, Anime, and Minimal categories. Every design automatically adapts not only to 1v1 and 2×2, but also to 🛡️ Team Battle when clicked in Team Battle mode!',
            es: 'Elige entre 48 diseños en Arcade, Tekken, Esports, Anime y Minimal. Cada diseño se adapta automáticamente no solo a 1v1 y 2×2, sino también a 🛡️ Team Battle al hacer clic en él desde modo Team Battle.'
          }
        },
        {
          target: '#vs-sync-match-bar',
          guide: 'vs:vs-concepts',
          icon: '🎯',
          title: { en: 'Visual Synced VS Match Picker', es: 'Selector Visual de Combates para VS' },
          body: {
            en: 'Open this drawer to pick any synced tournament match (Stream / Open / Completed / All) and send it to VS Splash 1v1 (without touching your live Scorebar!) or click 🧩 Apply Top 8 (2×2) to fill the 4-match board.',
            es: 'Abre este desplegable para elegir cualquier set del torneo (Stream / Pendientes / Completados / Todos) y mandarlo a VS 1v1 sin tocar el Scorebar en directo, o pulsa 🧩 Aplicar Top 8 (2×2) para rellenar el tablero.'
          }
        },
        {
          before: () => clickSel('#vs-insp-tabs [data-vspane="backdrop"]'),
          target: '#vs-style-studio-card',
          guide: 'vs:vs-style-studio',
          icon: '🖼️',
          title: { en: 'VS Style Studio → Backdrop & Patterns', es: 'VS Style Studio → Fondo y Patrones' },
          body: {
            en: 'All VS visual customization lives right here in VS Style Studio! Backdrop controls BG Mode (Theme / Custom / Transparent), P1/P2 split colors, split geometry (1v1), and animated patterns.',
            es: 'Toda la personalización visual de VS está reunida aquí en VS Style Studio. En Fondo controlas Modo (Tema / Personalizado / Transparente), colores J1/J2, división central (1v1) y patrones animados.'
          }
        },
        {
          before: () => clickSel('#vs-insp-tabs [data-vspane="matchups"]'),
          target: '#vspane-matchups',
          guide: 'vs:vs-2x2',
          icon: '🧩',
          title: { en: 'VS Style Studio → 2×2 Board (4 Top 8 Matches)', es: 'VS Style Studio → Tablero 2×2 (4 Cruces Top 8)' },
          body: {
            en: 'Dedicated editor for Matchups 2×2: pick round presets (Opening Top 8, Quarters, Finals, or Custom 4 Slots), randomize 8 characters, tune card/column colors, and frame all 8 portraits globally or individually (drag + wheel on preview!).',
            es: 'Editor dedicado para Matchups 2×2: elige presets de ronda (Inicio Top 8, Cuartos, Finales o 4 ranuras manuales), aleatoriza 8 personajes, ajusta colores y encuadra los 8 retratos global o individualmente.'
          }
        },
        {
          before: () => clickSel('#vs-insp-tabs [data-vspane="frame"]'),
          target: '#vspane-frame',
          guide: 'vs:vs-style-studio',
          icon: '✨',
          title: { en: 'VS Style Studio → Frame & 4-Side Edge Bands', es: 'VS Style Studio → Marco y Bandas Laterales' },
          body: {
            en: 'Customize outer frame styles (arcade teeth, cyber corners, double gold, neon tube...) and add optional animated Stylized Edge Bands on Top, Bottom, Left, or Right with dual P1/P2 colors.',
            es: 'Personaliza el marco exterior (arcade, esquinas cyber, doble oro, neón...) y añade Bandas Estilizadas animadas en cualquiera de los 4 bordes con color dual J1/J2.'
          }
        },
        {
          before: () => clickSel('#vs-insp-tabs [data-vspane="divider"]'),
          target: '#vspane-divider',
          guide: 'vs:vs-style-studio',
          icon: '⚡',
          title: { en: 'VS Style Studio → Divider & VS Emblem (1v1)', es: 'VS Style Studio → Divisor e Insignia VS (1v1)' },
          body: {
            en: 'Style the animated center divider line (x-tape, chevron stream, energy beam, lightning, tilt, speed) and the center VS Badge (winged, diamond, hex, comic burst, custom text, scale & glow).',
            es: 'Estiliza la línea divisoria animada (cinta X, chevrón, energía, rayo, inclinación, velocidad) y la insignia VS central (alada, escudo, hexágono, cómic, texto propio, escala y brillo).'
          }
        },
        {
          before: () => clickSel('#vs-insp-tabs [data-vspane="plates"]'),
          target: '#vspane-plates',
          guide: 'vs:vs-style-studio',
          icon: '🏷️',
          title: { en: 'VS Style Studio → Plates & Flags (1v1)', es: 'VS Style Studio → Placas y Banderas (1v1)' },
          body: {
            en: 'Customize player nameplates (surface, skew, alignment, size), reorder internal elements (Score, Avatar, Flags), and blend country/region flags into plate backgrounds with the Flag-BG Studio.',
            es: 'Personaliza las placas de jugador (superficie, inclinación, alineación, tamaño), reordena elementos internos (Puntos, Avatar, Banderas) y funde banderas de fondo en las placas.'
          }
        },
        {
          before: () => clickSel('#vs-insp-tabs [data-vspane="chars"]'),
          target: '#vspane-chars',
          guide: 'vs:vs-style-studio',
          icon: '🧑',
          title: { en: 'VS Style Studio → Characters, Custom 1v1 Images & Zoom (150%)', es: 'VS Style Studio → Personajes, Imágenes 1v1 y Zoom (150%)' },
          body: {
            en: 'Adjust profile photo mode, idle motion, shadow depth, upload or pick Custom 1v1 Images directly for P1/P2 (with Gallery), and use 🔍 General Zoom (P1 + P2, default 150% up to 260%) or individual Zoom, X, Y & Flip.',
            es: 'Ajusta foto de perfil, movimiento en reposo, sombra, sube o elige Imágenes Personalizadas 1v1 para J1/J2 (con Galería), y usa 🔍 Zoom General (J1 + J2, base 150% hasta 260%) o afina J1/J2 por separado.'
          }
        },
        {
          before: () => clickSel('#vs-insp-tabs [data-vspane="packs"]'),
          target: '#vspane-packs',
          guide: 'vs:vs-style-studio',
          icon: '📦',
          title: { en: 'VS Style Studio → 240+ Game Packs, Bulk Folder Import & Custom Packs', es: 'VS Style Studio → Packs de 240+ Juegos, Importar Carpetas y Custom Packs' },
          body: {
            en: 'Download offline packs for 240+ official games, upload single Custom PNGs, click 📁 Import Folder to bulk-import entire character folders, or create reusable local Custom Packs for VS 1v1, 2×2, Results & Scorebar!',
            es: 'Descarga packs offline de más de 240 juegos, sube PNGs propios, pulsa 📁 Importar Carpeta para cargar carpetas enteras en lote, o crea Custom Packs locales reutilizables en VS 1v1, 2×2, Resultados y Marcador.'
          }
        },
        {
          before: () => {
            clickSel('#seg-vs-viewMode [data-val="team-battle"]');
            window.FGC_TB_PANEL?.openSubTab?.('match');
          },
          target: '#vs-preview-card',
          guide: 'vs:vs-team-battle',
          icon: '🛡️',
          title: { en: 'Team Battle Mode → Overview, Active Match & Click-to-Select', es: 'Modo Team Battle → Vista General, Combate Activo y Clic Directo' },
          body: {
            en: 'In 🛡️ Team Battle mode, switch between 📋 Overview (full Team A vs Team B rosters + collective score) and ⚔️ Active Match (current 1v1 FT match with the collective score banner on top). Click ANY element directly on the preview (Header, Team A/B, Score, Cards, Backdrop) or use the quick chips below it to jump straight to its editor!',
            es: 'En modo 🛡️ Team Battle puedes alternar entre 📋 Vista General (plantillas completas Equipo A vs Equipo B + marcador colectivo) y ⚔️ Combate Activo (el 1v1 actual con el marcador colectivo arriba). ¡Haz clic en CUALQUIER elemento de la preview (Cabecera, Equipos, Marcador, Tarjetas, Fondo) o usa los chips de debajo para editarlo al instante!'
          },
          tip: {
            en: 'Changes preview locally in 60fps — live OBS stays 100% safe until you click 🚀 Publish!',
            es: 'Todo se previsualiza en local al instante: tu directo en OBS no cambia hasta que pulses 🚀 Publicar.'
          }
        },
        {
          before: () => {
            clickSel('#seg-vs-viewMode [data-val="team-battle"]');
            window.FGC_TB_PANEL?.openSubTab?.('match');
          },
          target: '#tb-vs-mount',
          guide: 'vs:vs-team-battle',
          icon: '⚔️',
          title: { en: 'Team Battle → 1️⃣ Match (Two Scores), 2️⃣ Teams & 3️⃣ History', es: 'Team Battle → 1️⃣ Combate (Dos Marcadores), 2️⃣ Equipos y 3️⃣ Historial' },
          body: {
            en: 'Team Battle manages TWO independent scores: (1) Collective Team Score at the top (matches won by each team) and (2) Individual FT Score below (+1/-1 for the active players). When an FT finishes, click ✅ Record Match Result to award the team point & auto-reset the next FT to 0–0! Edit teams/flags/logos/subs in 2️⃣ Teams, fix mistakes without duplicates in 3️⃣ History, and push live with 🚀 Publish.',
            es: 'Team Battle separa DOS marcadores independientes: (1) Marcador de Equipos arriba (combates ganados por cada equipo) y (2) Set Individual FT abajo (+1/-1 de los jugadores actuales). Al acabar un FT, pulsa ✅ Registrar Resultado para sumar el punto colectivo y preparar el siguiente FT a 0–0. Edita equipos/banderas/logos/suplentes en 2️⃣ Equipos, corrige errores sin duplicar en 3️⃣ Historial y envía a OBS con 🚀 Publicar.'
          },
          tip: {
            en: 'Data is shared automatically between Scorebars and VS Splash — never enter teams or scores twice!',
            es: 'Los datos se comparten automáticamente entre Scorebars y VS Splash: nunca tendrás que meter equipos ni puntos dos veces.'
          }
        },
        {
          before: () => {
            clickSel('#seg-vs-viewMode [data-val="team-battle"]');
            window.FGC_TB_PANEL?.openStyleSub?.('flagbg');
          },
          target: '#tb-vs-mount',
          guide: 'vs:vs-team-battle',
          icon: '🎨',
          title: { en: 'Team Battle → 4️⃣ Design, 🏳️ Flag Backdrop, Card Scale & PC Fonts', es: 'Team Battle → 4️⃣ Diseño, 🏳️ Banderas de Fondo, Card Scale y Fuentes PC' },
          body: {
            en: 'Inside 4️⃣ Design & Colors you have 5 clean sub-studios: 🎨 Themes & 48 VS Designs Sync, 🏳️ Animated Team Flag Backdrop (dual flags/logos with smooth Fade In/Out & 5 layouts), 📐 Real Card Scale, Geometry & Direct Preview Drag, 🔤 Global & Per-Element Typography with Custom PC Fonts (.TTF/.OTF or local Windows font), and 🔥 Match Point & Presets! Plus ⬇ Export PNG captures an exact 1:1 1920×1080 Team Battle image without touching live OBS.',
            es: 'Dentro de 4️⃣ Diseño y Colores tienes 5 sub-estudios ordenados: 🎨 Temas y 48 Diseños VS, 🏳️ Banderas Animadas de Fondo (dos banderas/logos con Fade In/Out suave y 5 disposiciones), 📐 Card Scale real, Geometría y Arrastre directo en la preview, 🔤 Tipografía por elemento con Fuentes del PC (.TTF/.OTF o fuente instalada) y 🔥 Match Point y Presets. Además, ⬇ Exportar PNG saca un PNG 1920×1080 exacto 1:1 de Team Battle sin tocar tu directo en OBS.'
          }
        }
      ]
    },

    brackets: {
      icon: '🌿',
      name: { en: 'Brackets Interactive Tour', es: 'Tour Interactivo · Brackets' },
      steps: [
        {
          target: '#bk-preview-card .preview-toolbar',
          guide: 'brackets:bk-concepts',
          icon: '🛡️',
          title: { en: '4 Views & 🛡️ Draft vs ⚡ Live OBS Mode', es: '4 Vistas y 🛡️ Modo Borrador vs ⚡ Directo' },
          body: {
            en: 'Switch between 🏆 Bracket, 📊 Pools, 📋 Standings & 👥 Entrants. In 🛡️ Draft Mode you browse safely without interrupting live OBS until clicking 🚀 Send to OBS; switch to ⚡ Live Mode if you want every click to update OBS immediately!',
            es: 'Alterna entre 🏆 Bracket, 📊 Grupos, 📋 Clasificación y 👥 Inscritos. En 🛡️ Borrador navegas sin cortar el directo hasta pulsar 🚀 Enviar a OBS; cambia a ⚡ Directo si prefieres que cada clic actualice OBS al instante.'
          },
          tip: {
            en: 'Use ↻ Sync All Views to refresh all 4 views in OBS at once (great when using separate OBS scenes!).',
            es: 'Usa ↻ Actualizar Vistas para refrescar las 4 vistas a la vez en OBS (ideal con escenas separadas).'
          }
        },
        {
          target: '#bk-ctx-bar',
          guide: 'brackets:bk-bracket-view',
          icon: '🎚️',
          title: { en: 'Contextual Bar (Top 8 / 16 / 32 & Filters)', es: 'Barra Contextual (Top 8 / 16 / 32 y Filtros)' },
          body: {
            en: 'This bar adapts automatically to your active view: Top 8/16/32 + Winners/Losers + Pool Origin in Bracket; All Pools / Single Pool (Round Robin Table+Matches OR Elimination Tree) in Pools; Cut/Pages/Scroll in Standings; Columns & GPU Auto-Scroll in Entrants.',
            es: 'Esta barra se adapta a cada vista: Top 8/16/32 + Winners/Losers + Origen Pool en Bracket; Todas las Pools / Ver Pool (Round Robin o Árbol) en Grupos; Cortes/Páginas en Clasificación; Columnas y Auto-Scroll en Inscritos.'
          }
        },
        {
          target: '#ws-brackets .vs-designs-sidebar',
          guide: 'brackets:bk-style-studio',
          icon: '🎨',
          title: { en: '12 Broadcast Bracket Designs', es: '12 Diseños Broadcast de Brackets' },
          body: {
            en: 'Switch between 12 distinct esports layouts (CPT, EVO, TWT, EWC, Glass, SF6, Smash...) or load saved presets from ★ My Presets — your bracket data, pools, and standings always stay intact.',
            es: 'Cambia entre 12 estilos esports (CPT, EVO, TWT, EWC, Glass, SF6, Smash...) o carga tus presets de ★ Mis Presets sin perder jamás los datos del torneo.'
          }
        },
        {
          before: () => clickSel('#bk-insp-tabs [data-bkpane="top8"]'),
          target: '#bkpane-top8',
          guide: 'brackets:bk-bracket-view',
          icon: '🏆',
          title: { en: 'Operational Data: Top 8 Match Slots', es: 'Datos Operativos: Ranuras Top 8' },
          body: {
            en: 'Manually edit any of the 11 Top 8 matches (players, flags, scores, status, winner), send a match straight to Scorebar or VS 1v1, or check 🔒 Lock to protect a manual edit during tournament re-syncs.',
            es: 'Edita manualmente cualquiera de los 11 combates del Top 8 (jugadores, banderas, puntos, ganador), envíalo al Scorebar o VS 1v1, o marca 🔒 Bloquear para protegerlo al re-sincronizar.'
          }
        },
        {
          before: () => clickSel('#bk-insp-tabs [data-bkpane="pools"]'),
          target: '#bkpane-pools',
          guide: 'brackets:bk-pools-tree',
          icon: '📊',
          title: { en: 'Operational Data: Pools & Single Pool / Tree', es: 'Datos Operativos: Grupos y Árbol de Pool' },
          body: {
            en: 'Inspect or manually adjust group sizes (4, 5, 6, 8+ players), W-L records, and advancement statuses. Round Robin pools display a clean standings table + round schedule; Elimination pools render a real Pool Bracket Tree.',
            es: 'Revisa o edita grupos con cualquier tamaño (4, 5, 6, 8+ jugadores), récords W-L y estados. Las pools Round Robin muestran tabla + calendario de rondas; las de Eliminación muestran su Árbol de Pool real.'
          }
        },
        {
          before: () => clickSel('#bk-insp-tabs [data-bkpane="entrants"]'),
          target: '#bkpane-entrants',
          guide: 'brackets:bk-standings-roster',
          icon: '👥',
          title: { en: 'Operational Data: Unlimited Entrants Roster', es: 'Datos Operativos: Roster Ilimitado de Inscritos' },
          body: {
            en: 'Showcase ALL tournament entrants (64, 128, 256+ with zero limit!) using configurable columns, Pool/Status/Search filters, smooth GPU auto-scroll speed & pauses, and the dedicated /brackets?mode=entrants OBS URL.',
            es: 'Muestra a TODOS los inscritos del torneo (64, 128, 256+ sin límite) con columnas configurables, filtros, auto-scroll fluido por GPU y su URL dedicada /brackets?mode=entrants para OBS.'
          }
        },
        {
          before: () => { clickSel('#bk-insp-tabs [data-bkpane="studio"]'); clickSel('#bk-studio-subtabs [data-bkst="colors"]'); },
          target: '#bkpane-studio',
          guide: 'brackets:bk-style-studio',
          icon: '🎨',
          title: { en: 'Brackets Style Studio → Colors & Surface', es: 'Brackets Style Studio → Colores y Superficie' },
          body: {
            en: 'All Brackets visual customization is unified inside ✨ Style Studio! Here in Colors & Surface you pick Theme / Custom Gradient / Transparent (for OBS cameras behind the bracket) and override every palette color.',
            es: 'Toda la personalización visual de Brackets está unificada dentro de ✨ Style Studio. En Colores y Superficie eliges Fondo del Tema / Degradado / Transparente (para cámaras en OBS) y toda la paleta.'
          }
        },
        {
          before: () => { clickSel('#bk-insp-tabs [data-bkpane="studio"]'); clickSel('#bk-studio-subtabs [data-bkst="fonts"]'); },
          target: '#bkst-fonts',
          guide: 'brackets:bk-style-studio',
          icon: '🔤',
          title: { en: 'Brackets Style Studio → Fonts & Layout', es: 'Brackets Style Studio → Fuentes y Geometría' },
          body: {
            en: 'Pick Header & Body fonts (including custom PC fonts!), Text Scale, Header Style, Match Cell Geometry (Sharp, Chamfer, Angled, Glass, Rounded), and Connector Wire style & thickness.',
            es: 'Elige fuentes de cabecera y cuerpo (¡incluyendo fuentes propias del PC!), escala, estilo de cabecera, forma de las tarjetas de combate y estilo/grosor de los cables conectores.'
          }
        },
        {
          before: () => { clickSel('#bk-insp-tabs [data-bkpane="studio"]'); clickSel('#bk-studio-subtabs [data-bkst="branding"]'); },
          target: '#bkst-branding',
          guide: 'brackets:bk-demo-tools',
          icon: '🏷️',
          title: { en: 'Brackets Style Studio → FX & Event Branding', es: 'Brackets Style Studio → FX y Marca del Evento' },
          body: {
            en: 'Use ✨ Pattern & FX for animated backgrounds and entry choreography, and here in 🏷️ Branding & Display customize Titles, Ticker, Event Logo Studio & scale, and Flags/ISO/Seeds/Sponsors visibility.',
            es: 'Usa ✨ Patrón y FX para fondos animados y animación de entrada, y aquí en 🏷️ Marca y Visibilidad personaliza Títulos, Ticker, Event Logo Studio + escala e interruptores de Banderas/ISO/Seeds/Sponsors.'
          }
        }
      ]
    },

    results: {
      icon: '🏅',
      name: { en: 'Results Interactive Tour', es: 'Tour Interactivo · Results' },
      steps: [
        {
          target: '#res-preview-card',
          guide: 'results:res-preview-framing',
          icon: '🖼️',
          title: { en: 'Preview, Winner 1P, 4 Formats (16:9 / 4:5 / 1:1 / 9:16) & Framing', es: 'Preview, Ganador 1P, 4 Formatos (16:9 / 4:5 / 1:1 / 9:16) y Encuadre' },
          body: {
            en: 'Toggle 👑 Winner 1P for a 1-Player Champion Showcase, switch between 16:9 (OBS), 4:5 (Feed), 1:1 (Square), and 9:16 (Stories/Shorts), drag ANY character portrait + scroll wheel to zoom, and export native high-res PNGs!',
            es: 'Pulsa 👑 Ganador 1P para el cartel individual del Campeón, cambia entre 16:9 (OBS), 4:5 (Feed), 1:1 (Cuadrado) y 9:16 (Stories/Shorts), arrastra cualquier retrato + rueda para zoom y exporta PNG nativos en alta resolución.'
          }
        },
        {
          target: '#ws-results .vs-designs-sidebar',
          guide: 'results:res-designs-layouts',
          icon: '🎨',
          title: { en: '38 Results & Winner 1P Designs Across 13 Layouts', es: '38 Diseños de Results y Ganador 1P sobre 13 Layouts' },
          body: {
            en: 'Filter 38 templates (👑 Winner 1P, Majors, SF6, Tekken, Anime, Minimal, 📱 Social, ★ My Presets) covering Winner Showcase, Top 8, Top 4, Podium 3, Ladder, Editorial, and Comic Panels.',
            es: 'Filtra 38 plantillas (👑 Ganador 1P, Majors, SF6, Tekken, Anime, Minimal, 📱 Social, ★ Mis Presets) cubriendo Ganador 1P, Top 8, Top 4, Podio 3, Escalera, Editorial y Cómic.'
          }
        },
        {
          target: '#res-trn-bar',
          guide: 'results:res-players',
          icon: '🔄',
          title: { en: 'Live Tournament Standings Link', es: 'Sincronización de Standings del Torneo' },
          body: {
            en: 'Pull live PROVISIONAL or FINAL Top 8 / Top 12 standings straight from Start.gg or Challonge — without ever altering your Brackets or Scorebar, and preserving 100% of your portrait framing!',
            es: 'Importa standings PROVISIONALES o FINALES de Top 8 / Top 12 desde Start.gg o Challonge sin tocar nunca Brackets ni Scorebar, y conservando el 100% de tus encuadres.'
          }
        },
        {
          before: () => clickSel('#res-insp-tabs [data-respane="players"]'),
          target: '#respane-players',
          guide: 'results:res-players',
          icon: '🏅',
          title: { en: 'Operational Data: Players (Top 8 / Top 12)', es: 'Datos Operativos: Jugadores (Top 8 / Top 12)' },
          body: {
            en: 'Adjust all 8 renders at once with Global Image Framing, toggle Show Top 12 (9th × 4), edit names/flags/characters/@handles, or click 🎯 on any row to customize that player’s zoom, secondary characters, and individual card shape.',
            es: 'Mueve/escala los 8 renders a la vez con el Encuadre Global, activa Top 12 (9º × 4), edita nombres/banderas/personajes/@usuarios o pulsa 🎯 en cualquier fila para su zoom, personajes secundarios y forma individual.'
          }
        },
        {
          before: () => { clickSel('#res-insp-tabs [data-respane="studio"]'); clickSel('#res-studio-subtabs [data-resst="elements"]'); },
          target: '#respane-studio',
          guide: 'results:res-style-studio',
          icon: '📐',
          title: { en: 'Results Style Studio → Layout & Info', es: 'Results Style Studio → Layout e Info' },
          body: {
            en: 'Welcome to Results Style Studio! Here in Layout & Info you align player info, add readable scrims, position 1ST–8TH rank badges, tune card spacing, and use 1-click Character Art Window presets (Close-Up / Full Body / Wide Left).',
            es: '¡Bienvenido a Results Style Studio! En Layout e Info alineas nombres, añades fondo legible, colocas las insignias 1º–8º, ajustas separación y usas presets rápidos de ventana de arte (Primer Plano / Cuerpo Completo).'
          }
        },
        {
          before: () => { clickSel('#res-insp-tabs [data-respane="studio"]'); clickSel('#res-studio-subtabs [data-resst="style"]'); },
          target: '#respane-style',
          guide: 'results:res-style-studio',
          icon: '🎨',
          title: { en: 'Results Style Studio → Shapes & Colors', es: 'Results Style Studio → Formas y Colores' },
          body: {
            en: 'Override any of the 12 layout architectures, pick card shapes & animated borders, customize Backdrop (Theme / Custom / Transparent), Accent & Champion Gold, and toggle Crown, Sponsor, Handles, Seed & Entrants.',
            es: 'Cambia entre los 12 layouts base, elige formas y bordes de tarjeta, personaliza Fondo (Tema / Personalizado / Transparente), Acento y Oro Campeón, y activa/oculta Corona, Sponsor, Handles, Seed e Inscritos.'
          }
        },
        {
          before: () => { clickSel('#res-insp-tabs [data-respane="studio"]'); clickSel('#res-studio-subtabs [data-resst="fx"]'); },
          target: '#respane-fx',
          guide: 'results:res-style-studio',
          icon: '✨',
          title: { en: 'Results Style Studio → FX & Pattern', es: 'Results Style Studio → FX y Patrón' },
          body: {
            en: 'Choreograph staggered reveal entry animations (with ms delay between cards), ambient glows, card idle motion, and animated background patterns.',
            es: 'Configura la entrada escalonada de las tarjetas (con retraso en ms), efectos ambientales, movimiento en reposo y patrones de fondo animados.'
          }
        },
        {
          before: () => { clickSel('#res-insp-tabs [data-respane="studio"]'); clickSel('#res-studio-subtabs [data-resst="header"]'); },
          target: '#respane-header',
          guide: 'results:res-style-studio',
          icon: '🏷️',
          title: { en: 'Results Style Studio → Header & Render Pack', es: 'Results Style Studio → Cabecera y Pack' },
          body: {
            en: 'Set Event Title, Subtitle, Entrants count, Date/Footer, pick/scale your Event Logo via Event Logo Studio, and select which Game & Character Render Pack powers the graphic.',
            es: 'Edita Título, Subtítulo, Inscritos y Fecha, elige/escala el Logo del Evento con Event Logo Studio y selecciona qué Juego y Pack de renders se usa en la gráfica.'
          }
        }
      ]
    },

    tournaments: {
      icon: '🏆',
      name: { en: 'Tournaments Interactive Tour', es: 'Tour Interactivo · Tournaments' },
      steps: [
        {
          target: '#trn-sync-bar',
          guide: 'tournaments:trn-sync-data',
          icon: '🛡️',
          title: { en: 'Global Sync Bar (Layer 1 vs OBS Live)', es: 'Barra Global Sync (Capa 1 vs OBS Live)' },
          body: {
            en: '🔄 Sync Data downloads your tournament into the internal Layer 1 store WITHOUT altering live OBS overlays! When you are ready, click 🚀 Apply to OBS once, or 🧹 Clear when switching events.',
            es: '🔄 Sincronizar Datos descarga tu torneo al almacén interno (Capa 1) SIN tocar tus overlays en directo en OBS. Cuando estés listo pulsa 🚀 Cargar a OBS, o 🧹 Limpiar al terminar el torneo.'
          }
        },
        {
          before: () => clickSel('#trn-subtabs [data-trnpane="bracket"]'),
          target: '#trn-connect-form',
          guide: 'tournaments:trn-startgg',
          icon: '🔌',
          title: { en: 'Connect Start.gg, Challonge or Offline Demo', es: 'Conectar Start.gg, Challonge o Demo Offline' },
          body: {
            en: 'Pick Start.gg, Challonge, or Demo (13 games offline), paste the event URL & API token (RAM-only by default — never written to disk unless you check Save Token on PC), and click 🔌 Connect & Import.',
            es: 'Elige Start.gg, Challonge o Demo (13 juegos offline), pega el enlace del torneo y tu token API (solo en memoria RAM por defecto para tu privacidad) y pulsa 🔌 Conectar e Importar.'
          }
        },
        {
          before: () => clickSel('#trn-subtabs [data-trnpane="bracket"]'),
          target: '#trn-workflow-strip',
          guide: 'tournaments:trn-sync-data',
          icon: '🪜',
          title: { en: 'Guided 4-Step Organizer Workflow', es: 'Flujo Guiado de 4 Pasos para Organizadores' },
          body: {
            en: 'Follow the 4 numbered steps from start to finish: 1 · Import Tournament → 2 · Prepare OBS Overlays (🚀 Load Into Overlays preserves all designs!) → 3 · Run Live Matches → 4 · Switch / Close Event (🧹 atomic clean reset with 0% cache leaks!).',
            es: 'Sigue los 4 pasos de principio a fin: 1 · Importar Torneo → 2 · Preparar Overlays OBS (🚀 Cargar a OBS respeta todos tus diseños) → 3 · Gestionar Combates → 4 · Cerrar/Cambiar Evento (🧹 limpieza atómica sin residuos).'
          }
        },
        {
          before: () => clickSel('#trn-subtabs [data-trnpane="bracket"]'),
          target: '#trnpane-bracket',
          guide: 'tournaments:trn-live-queue',
          icon: '📺',
          title: { en: 'Stream Queue, Filters & 1-Click Match Loading', es: 'Cola de Stream, Filtros y Carga en 1 Clic' },
          body: {
            en: 'Switch events if your tournament has multiple games, filter sets by Stream Queue / Open / Completed / All, search any player, and click ▶ Load to Scorebar or ⚔️ VS. Use ⏮ Prev on the active match bar if you ever need to go back!',
            es: 'Cambia de juego/evento en torneos multi-juego, filtra combates por Cola de Stream / Abiertos / Completados / Todos, busca jugadores y pulsa ▶ Cargar al Marcador o ⚔️ VS. ¡Y recuerda ⏮ Anterior en la barra activa para retroceder!'
          }
        },
        {
          before: () => clickSel('#trn-subtabs [data-trnpane="seeding"]'),
          target: '#trnpane-seeding',
          guide: 'tournaments:trn-live-queue',
          icon: '🎯',
          title: { en: 'Seeding & Phases Manager', es: 'Gestor de Seeding y Fases' },
          body: {
            en: 'Switch between Initial Event Seed and Phase Seed, toggle seed visibility across Scorebar / VS Splash / Results, search all entrants, and click Sync Live P1/P2 Seeds anytime.',
            es: 'Alterna entre Seed Inicial del Evento y Seed de Fase, decide en qué overlays mostrar las semillas (Scorebar / VS / Results), busca inscritos y sincroniza los seeds de J1/J2 al instante.'
          }
        },
        {
          before: () => clickSel('#trn-subtabs [data-trnpane="history"]'),
          target: '#trnpane-history',
          guide: 'tournaments:trn-live-queue',
          icon: '📜',
          title: { en: 'Match History & Live Head-to-Head (H2H)', es: 'Historial de Combates y Cara a Cara (H2H)' },
          body: {
            en: 'Automatically tracks recorded sets, displays the live Head-to-Head score for your current P1 vs P2 matchup (and feeds it into VS Splash), and lets you export your event match log as JSON or CSV.',
            es: 'Registra todos los sets guardados, calcula en vivo el historial Cara a Cara (H2H) del cruce J1 vs J2 actual (y lo muestra en VS Splash) y permite exportar el registro en JSON o CSV.'
          }
        }
      ]
    },
    'overlay-studio': {
      icon: '🎨',
      name: { en: 'Overlay Studio Interactive Tour', es: 'Tour Interactivo · Overlay Studio' },
      steps: [
        {
          before: () => { clickSel('[data-co-act="open-hub"]'); },
          target: () => document.querySelector('.co-hub-header') || document.querySelector('.co-studio-topbar'),
          guide: 'overlay-studio:os-hub-referencias',
          icon: '🏠',
          title: { en: 'Studio Hub & Scope Switcher', es: 'Inicio Studio y Selector de Módulos' },
          body: {
            en: 'Welcome to Overlay Studio! From this Hub you create new Custom Scorebars, switch modules (Results / Top 8 coming soon), download 1080p Base References for all 7 games, and open/manage all your saved overlays.',
            es: '¡Bienvenido a Overlay Studio! Desde aquí creas nuevos Marcadores Custom, cambias de módulo (Resultados / Top 8 próximamente), descargas Referencias Base 1080p de los 7 juegos y gestionas tus diseños guardados.'
          },
          tip: {
            en: 'Start by uploading ONLY your P1 Wing PNG — Overlay Studio clones and mirrors it to P2 automatically!',
            es: 'Recomendación práctica: empieza subiendo SOLO tu Ala P1 en PNG — la app la clona volteada a P2 sola.'
          }
        },
        {
          before: () => { clickSel('[data-co-act="open-hub"]'); },
          target: () => document.querySelector('[data-co-ref-toggle="hub-refs"]') || document.querySelector('.co-hub-create-panel'),
          guide: 'overlay-studio:os-hub-referencias',
          icon: '🖼️',
          title: { en: '1080p Base References & HUD Guides (7 Games)', es: 'Referencias Base 1080p y Guías HUD (7 Juegos)' },
          body: {
            en: 'Click here before opening Photoshop or Canva to download the exact 1920×1080 gameplay screenshot (Preview) OR transparent HUD Safe-Zone Guide (with round-orb circles) for any of the 7 supported games.',
            es: 'Pulsa aquí antes de abrir Photoshop o Canva para descargar la captura real 1920×1080 del juego (Preview) o la Guía HUD transparente (con círculos de orbes de ronda) de los 7 juegos.'
          }
        },
        {
          before: () => {
            if (document.querySelector('[data-co-act="resume-draft"]')) clickSel('[data-co-act="resume-draft"]');
            else if (document.querySelector('[data-co-hub-edit]')) clickSel('[data-co-hub-edit]');
            setTimeout(() => clickSel('.co-step-tab[data-co-step="1"]'), 60);
          },
          target: () => document.querySelector('.co-easy-sidebar') || document.querySelector('.co-hub-create-panel'),
          guide: 'overlay-studio:os-paso1-alas',
          icon: '🖼️',
          title: { en: 'Step 1 · Artwork (Wings, Extra Pieces & Lower Plates)', es: 'Paso 1 · Imagen (Alas, Piezas por Capas y Placas Inferiores)' },
          body: {
            en: 'Upload your P1 Wing PNG (auto-mirrors to P2 with independent 3D Color / Alpha Fill / Hue), add extra colorable parts (+ Side / Center Piece), or upload custom bottom Event Bar & Commentators plates.',
            es: 'Sube tu Ala P1 en PNG (se espeja a P2 con Color 3D / Tinte Alfa / Tono propios), añade capas sueltas recoloreables (+ Pieza Lateral/Centro) o sube placas inferiores de Barra de Evento y Comentaristas.'
          }
        },
        {
          before: () => { clickSel('.co-step-tab[data-co-step="2"]'); },
          target: () => document.querySelector('.co-easy-sidebar') || document.querySelector('.co-hub-wrap'),
          guide: 'overlay-studio:os-paso2-elementos',
          icon: '🧩',
          title: { en: 'Step 2 · Live Elements & Auto-Fit Scanner', es: 'Paso 2 · Elementos en Vivo y Auto-Encaje' },
          body: {
            en: 'Click ✨ Auto-Fit Texts Inside My Art to automatically align Flags, Names, Scores & Round inside your PNGs, toggle only the data your overlay needs, and drag boxes with live P1 ⇄ P2 mirror.',
            es: 'Pulsa ✨ Auto-Encajar Textos en mi Arte para colocar Banderas, Nombres, Puntos y Ronda dentro de tus PNG en 1 clic, activa solo los datos que uses y arrastra en espejo P1 ⇄ P2.'
          }
        },
        {
          before: () => { clickSel('.co-step-tab[data-co-step="3"]'); },
          target: () => document.querySelector('.co-easy-sidebar') || document.querySelector('.co-hub-wrap'),
          guide: 'overlay-studio:os-paso3-estilo',
          icon: '🎨',
          title: { en: 'Step 3 · Fonts, Flag Clipping & Hole Puncher', es: 'Paso 3 · Fuentes, Recorte de Bandera y Perforar Huecos' },
          body: {
            en: 'Click any layer to tune Fonts & Colors, clip Flags pixel-perfect to your Wing silhouette (🎭 Clip to Wing Art), punch 100% transparent Round-Orb holes (🕳️ Hole Puncher), and pick your OBS Entry Animation.',
            es: 'Haz clic en cualquier capa para editar Fuentes y Colores, recortar Banderas a la silueta de tu Ala (🎭 Recortar al Ala), perforar huecos transparentes para orbes de ronda (🕳️ Perforar Huecos) y elegir la entrada OBS.'
          }
        },
        {
          target: () => document.querySelector('.co-stage-bar') || document.querySelector('.co-studio-topbar'),
          guide: 'overlay-studio:os-lienzo-pruebas',
          icon: '🖥️',
          title: { en: 'Canvas Toolbar: Contrast Backdrops, Guides & Live Tests', es: 'Barra del Lienzo: Contraste Blanco/Negro, Guías y Pruebas' },
          body: {
            en: 'Switch Backdrop between all 7 games, Transparent Grid, ⬛ Solid Black or ⬜ Solid White to inspect contrast without changing your Target Game. Test 🔍 Top HUD Crop, 📐 HUD Guides, ✏️ Long Name, 🔥 Test MP, 🏷️ Test Event & 🎙️ Test Casters!',
            es: 'Cambia el Fondo entre los 7 juegos, Transparente, ⬛ Pantalla Negra o ⬜ Pantalla Blanca para revisar contrastes sin cambiar el juego guardado. Prueba 🔍 Zoom Barra HUD, 📐 Guías HUD, ✏️ Nombre Largo, 🔥 Probar MP, 🏷️ Ver Evento y 🎙️ Ver Casters.'
          }
        },
        {
          target: () => document.querySelector('.co-studio-topbar') || document.querySelector('.co-hub-wrap'),
          guide: 'overlay-studio:os-usar-compartir',
          icon: '🚀',
          title: { en: 'Pro Mode, Live Marcadores Parity, Save to Custom & .zip', es: 'Modo Pro, Control en Marcadores, Guardar en Custom y .zip' },
          body: {
            en: 'Switch to 🛠️ Pro Mode anytime for WebM video, Z-Index & CSS. Once saved, your Custom Scorebar acts 1:1 like a native preset in Marcadores (whole-group dragging, independent per-piece colors & 💾 Save to Custom to bake live changes permanently) — or 📤 Export .zip to share!',
            es: 'Cambia a 🛠️ Modo Pro cuando necesites vídeo WebM, Z-Index o CSS. Una vez guardado, tu marcador Custom funciona 1:1 como un preset nativo en Marcadores (arrastre por bloques, colores pieza a pieza y 💾 Guardar en Custom para fijar tus retoques) o 📤 Exportar .zip para compartirlo.'
          }
        }
      ]
    }
  };

  let activeWs = '';
  let stepIdx = 0;
  let running = false;
  let savedTabSnapshot = null;
  let repositionRaf = 0;

  function getLang() {
    try {
      if (window.FGC_I18N?.getLang) return window.FGC_I18N.getLang() === 'es' ? 'es' : 'en';
      return localStorage.getItem('fgc_panel_lang') === 'es' ? 'es' : 'en';
    } catch { return 'en'; }
  }

  function loc(val, lang) {
    if (!val) return '';
    return typeof val === 'string' ? val : (val[lang] || val.en || val.es || '');
  }

  function ensureDom() {
    if ($('tour-layer')) return;
    const host = document.createElement('div');
    host.id = 'tour-layer';
    host.className = 'tour-layer';
    host.setAttribute('data-no-i18n', '');
    host.innerHTML = `
      <div class="tour-click-shield" id="tour-click-shield"></div>
      <div class="tour-spotlight" id="tour-spotlight" aria-hidden="true"></div>
      <div class="tour-popover" id="tour-popover" role="dialog" aria-modal="true" aria-labelledby="tour-pop-title"></div>
    `;
    document.body.appendChild(host);

    $('tour-click-shield').addEventListener('click', () => stop(true));
    $('tour-popover').addEventListener('click', (e) => {
      if (e.target.closest('[data-tour-act="close"]')) { stop(true); return; }
      if (e.target.closest('[data-tour-act="prev"]')) { prev(); return; }
      if (e.target.closest('[data-tour-act="next"]')) { next(); return; }
      const dot = e.target.closest('[data-tour-step]');
      if (dot) { goTo(Number(dot.dataset.tourStep || 0)); return; }
      const gBtn = e.target.closest('[data-tour-guide]');
      if (gBtn) {
        const [mId, tId] = String(gBtn.dataset.tourGuide || '').split(':');
        stop(true);
        if (window.FGC_TUTORIAL?.open) window.FGC_TUTORIAL.open(mId || activeWs || 'obs', tId || '');
      }
    });
  }

  function snapshotActiveTabs(ws) {
    if (ws === 'scorebars') {
      return {
        ws,
        sbTb: Boolean(window.FGC_TB_PANEL?.isScorebarPreviewMode?.()),
        tab: document.querySelector('#bottom-tabs button.active-chip')?.dataset?.tab || 'tweaks',
        spane: document.querySelector('#studio-subtabs button.active-chip')?.dataset?.spane || 'colors'
      };
    }
    if (ws === 'vs') {
      return {
        ws,
        vsTb: Boolean(window.FGC_TB_PANEL?.isVsPreviewMode?.()),
        vspane: document.querySelector('#vs-insp-tabs button.active-chip')?.dataset?.vspane || 'backdrop'
      };
    }
    if (ws === 'brackets') {
      return {
        ws,
        bkpane: document.querySelector('#bk-insp-tabs button.active-chip')?.dataset?.bkpane || 'top8',
        bkst: document.querySelector('#bk-studio-subtabs button.active-chip')?.dataset?.bkst || 'colors'
      };
    }
    if (ws === 'results') {
      return {
        ws,
        respane: document.querySelector('#res-insp-tabs button.active-chip')?.dataset?.respane || 'players',
        resst: document.querySelector('#res-studio-subtabs button.active-chip')?.dataset?.resst || 'elements'
      };
    }
    if (ws === 'tournaments') {
      return { ws, trnpane: document.querySelector('#trn-subtabs button.active-chip')?.dataset?.trnpane || 'bracket' };
    }
    return null;
  }

  function restoreActiveTabs(snap) {
    if (!snap) return;
    if (snap.ws === 'scorebars') {
      if (snap.sbTb !== undefined) window.FGC_TB_PANEL?.setScorebarPreviewMode?.(Boolean(snap.sbTb));
      clickSel(`#bottom-tabs [data-tab="${snap.tab}"]`);
      if (snap.tab === 'tweaks' && snap.spane) clickSel(`#studio-subtabs [data-spane="${snap.spane}"]`);
    } else if (snap.ws === 'vs') {
      if (snap.vsTb !== undefined && snap.vsTb !== Boolean(window.FGC_TB_PANEL?.isVsPreviewMode?.())) {
        if (snap.vsTb) clickSel('#seg-vs-viewMode [data-val="team-battle"]');
        else clickSel('#seg-vs-viewMode [data-val="1v1"]');
      }
      if (snap.vspane) clickSel(`#vs-insp-tabs [data-vspane="${snap.vspane}"]`);
    } else if (snap.ws === 'brackets') {
      clickSel(`#bk-insp-tabs [data-bkpane="${snap.bkpane}"]`);
      if (snap.bkpane === 'studio' && snap.bkst) clickSel(`#bk-studio-subtabs [data-bkst="${snap.bkst}"]`);
    } else if (snap.ws === 'results') {
      clickSel(`#res-insp-tabs [data-respane="${snap.respane}"]`);
      if (snap.respane === 'studio' && snap.resst) clickSel(`#res-studio-subtabs [data-resst="${snap.resst}"]`);
    } else if (snap.ws === 'tournaments' && snap.trnpane) {
      clickSel(`#trn-subtabs [data-trnpane="${snap.trnpane}"]`);
    }
  }

  function resolveTargetEl(step) {
    if (!step) return null;
    if (typeof step.target === 'function') return step.target();
    return document.querySelector(step.target);
  }

  function positionSpotlightAndPopover(el) {
    const spot = $('tour-spotlight');
    const pop = $('tour-popover');
    if (!spot || !pop) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 8;

    let box;
    if (el && el.getBoundingClientRect) {
      const r = el.getBoundingClientRect();
      const top = Math.max(8, r.top - pad);
      const left = Math.max(8, r.left - pad);
      const width = Math.min(vw - left - 8, Math.max(80, r.width + pad * 2));
      // Cap tall panels to 56% of viewport height so spotlight + floating popover never collide!
      const maxH = Math.max(160, Math.min(vh * 0.56, vh - top - 16));
      const height = Math.min(maxH, Math.max(44, r.height + pad * 2));
      box = { top, left, width, height, right: left + width, bottom: top + height };
    } else {
      box = { top: vh / 2 - 40, left: vw / 2 - 120, width: 240, height: 80, right: vw / 2 + 120, bottom: vh / 2 + 40 };
    }

    spot.style.top = `${Math.round(box.top)}px`;
    spot.style.left = `${Math.round(box.left)}px`;
    spot.style.width = `${Math.round(box.width)}px`;
    spot.style.height = `${Math.round(box.height)}px`;

    // Measure popover after rendering content
    const pw = Math.min(430, vw - 24);
    pop.style.width = `${pw}px`;
    const ph = pop.offsetHeight || 240;
    const gap = 14;

    let pTop = 16;
    let pLeft = 16;

    // Smart placement priority: Below -> Above -> Left -> Right -> Bottom-Right safe corner
    if (box.bottom + gap + ph <= vh - 12) {
      pTop = box.bottom + gap;
      pLeft = Math.min(vw - pw - 12, Math.max(12, box.left + (box.width - pw) / 2));
    } else if (box.top - gap - ph >= 12) {
      pTop = box.top - gap - ph;
      pLeft = Math.min(vw - pw - 12, Math.max(12, box.left + (box.width - pw) / 2));
    } else if (box.left - gap - pw >= 12) {
      pLeft = box.left - gap - pw;
      pTop = Math.min(vh - ph - 12, Math.max(12, box.top));
    } else if (box.right + gap + pw <= vw - 12) {
      pLeft = box.right + gap;
      pTop = Math.min(vh - ph - 12, Math.max(12, box.top));
    } else {
      pLeft = Math.max(12, vw - pw - 18);
      pTop = Math.max(12, vh - ph - 18);
    }

    pop.style.top = `${Math.round(pTop)}px`;
    pop.style.left = `${Math.round(pLeft)}px`;
  }

  function renderStep() {
    const tour = TOURS[activeWs];
    if (!tour || !running) return;
    const steps = tour.steps;
    if (stepIdx < 0) stepIdx = 0;
    if (stepIdx >= steps.length) { stop(true); return; }

    const step = steps[stepIdx];
    const lang = getLang();
    const ui = UI[lang];

    // Activate matching workspace tab and submenu BEFORE locating target!
    clickSel(`button[data-ws="${activeWs}"]`);
    if (typeof step.before === 'function') {
      try { step.before(); } catch {}
    }

    const pop = $('tour-popover');
    if (pop) {
      const isFirst = stepIdx === 0;
      const isLast = stepIdx === steps.length - 1;
      const tipText = loc(step.tip, lang);
      pop.innerHTML = `
        <div class="tour-pop-head">
          <div class="tour-pop-meta">
            <span class="tour-pop-badge">${tour.icon} ${esc(loc(tour.name, lang))}</span>
            <span class="tour-pop-count">${esc(ui.stepOf(stepIdx + 1, steps.length))}</span>
          </div>
          <button type="button" class="tour-pop-x" data-tour-act="close" title="${esc(ui.close)}">✕</button>
        </div>
        <h3 class="tour-pop-title" id="tour-pop-title">${step.icon ? `<span>${step.icon}</span>` : ''}${esc(loc(step.title, lang))}</h3>
        <p class="tour-pop-body">${esc(loc(step.body, lang))}</p>
        ${tipText ? `<div class="tour-pop-tip">💡 ${esc(tipText)}</div>` : ''}
        <div class="tour-dots" role="tablist" aria-label="Tour Steps">
          ${steps.map((s, idx) => `<button type="button" class="tour-dot ${idx === stepIdx ? 'active' : idx < stepIdx ? 'done' : ''}" data-tour-step="${idx}" title="${idx + 1}. ${esc(loc(s.title, lang))}"></button>`).join('')}
        </div>
        <div class="tour-pop-foot">
          <button type="button" class="tour-guide-btn" data-tour-guide="${esc(step.guide || `${activeWs}:`)}">${esc(ui.fullGuide)}</button>
          <div class="tour-nav-btns">
            <button type="button" data-tour-act="prev" ${isFirst ? 'disabled' : ''}>${esc(ui.prev)}</button>
            <button type="button" class="primary" data-tour-act="next">${esc(isLast ? ui.finish : ui.next)}</button>
          </div>
        </div>
        <div class="tour-keys-hint">${esc(ui.keysHint)}</div>
      `;
    }

    const el = resolveTargetEl(step);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    }
    // Position immediately and again after smooth scroll settles
    positionSpotlightAndPopover(el);
    setTimeout(() => { if (running) positionSpotlightAndPopover(resolveTargetEl(TOURS[activeWs]?.steps[stepIdx])); }, 160);
    setTimeout(() => { if (running) positionSpotlightAndPopover(resolveTargetEl(TOURS[activeWs]?.steps[stepIdx])); }, 380);
  }

  function onScrollOrResize() {
    if (!running) return;
    cancelAnimationFrame(repositionRaf);
    repositionRaf = requestAnimationFrame(() => {
      const step = TOURS[activeWs]?.steps[stepIdx];
      if (step) positionSpotlightAndPopover(resolveTargetEl(step));
    });
  }

  function onKeyDown(e) {
    if (!running) return;
    if (e.key === 'Escape') { e.preventDefault(); stop(true); }
    else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  }

  function start(workspaceId, idx = 0) {
    const ws = TOURS[workspaceId] ? workspaceId : 'scorebars';
    // Close reference modal if open
    $('tutorial-modal')?.classList.remove('open');
    ensureDom();
    if (!running) {
      savedTabSnapshot = snapshotActiveTabs(ws);
    }
    activeWs = ws;
    stepIdx = Math.max(0, Math.min(TOURS[ws].steps.length - 1, Number(idx) || 0));
    running = true;
    document.body.classList.add('tour-active');
    $('tour-layer')?.classList.add('open');
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('keydown', onKeyDown, true);
    renderStep();
  }

  function stop(restore = true) {
    if (!running) return;
    running = false;
    document.body.classList.remove('tour-active');
    $('tour-layer')?.classList.remove('open');
    window.removeEventListener('scroll', onScrollOrResize, true);
    window.removeEventListener('resize', onScrollOrResize);
    window.removeEventListener('keydown', onKeyDown, true);
    if (restore && savedTabSnapshot) {
      restoreActiveTabs(savedTabSnapshot);
    }
    savedTabSnapshot = null;
  }

  function next() {
    if (!running) return;
    const len = TOURS[activeWs]?.steps?.length || 0;
    if (stepIdx + 1 >= len) stop(true);
    else { stepIdx++; renderStep(); }
  }

  function prev() {
    if (!running || stepIdx <= 0) return;
    stepIdx--;
    renderStep();
  }

  function goTo(i) {
    if (!running) return;
    const len = TOURS[activeWs]?.steps?.length || 0;
    if (i >= 0 && i < len) { stepIdx = i; renderStep(); }
  }

  // Re-render popover live if language EN/ES toggles while tour is active
  document.addEventListener('click', (e) => {
    if (running && e.target.closest('#seg-lang')) {
      setTimeout(() => { if (running) renderStep(); }, 25);
    }
  });

  function startTeamBattleTour(ws = 'vs') {
    if (ws === 'scorebars') {
      const idx = TOURS.scorebars.steps.findIndex(s => s.guide === 'scorebars:sb-team-battle');
      start('scorebars', idx >= 0 ? idx : 0);
      return;
    }
    const idx = TOURS.vs.steps.findIndex(s => s.guide === 'vs:vs-team-battle');
    start('vs', idx >= 0 ? idx : 0);
  }

  window.FGC_TOUR = {
    start,
    startTeamBattleTour,
    stop,
    next,
    prev,
    goTo,
    isActive: () => running,
    TOURS
  };
})();
