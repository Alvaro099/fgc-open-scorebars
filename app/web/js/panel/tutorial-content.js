/**
 * FGC Open Scorebars — Complete Bilingual Tutorial Content (EN / ES)
 * 100% grounded in the real codebase controls, real design counts, and honest feature status.
 *
 * Modules:
 *  0. workflow    — Complete End-to-End Tournament & Broadcast Playbook (Prep, 4 Modes, Live Points, Next Match, OBS Scene Rhythm, Team Battle, Closing & Checklist)
 *  1. obs         — OBS Studio Integration, Scene Stack, Dock, Hotkeys, Stream Deck & Checklist
 *  2. scorebars   — Scorebar Designs (92), Preview, Style Studio (6 sub-tabs), Casters & Event, Audio & SFX, Players, OBS & LAN
 *  3. vs          — VS Splash (48 designs): 1v1 vs Matchups 2x2 (4-match board) vs Team Battle, Preview, Style Studio (8 tabs), Auto-Adaptation & Preservation
 *  4. brackets    — Brackets (12 designs): Bracket Top 8/16/32, Pools (Round Robin / Elim), Single Pool / Pool Tree, Standings, Entrants Roster, Draft vs Live, Demo, Tools, Style Studio
 *  5. results     — Results (38 designs): 16:9 / 4:5 / 1:1 / 9:16, Winner 1P Showcase, Preview, Style Studio, Global & Individual Framing, Manual vs Synced Players
 *  6. tournaments — Tournaments: 4-Step TO Workflow, Start.gg, Challonge, Sync Data (Layer 1 vs OBS Layer 2), Stream Queue & Prev/Next, Seeding, History/H2H, Demo & Clean Clear
 */
(() => {
  'use strict';

  const MODULES = [
    /* =====================================================================
       00. COMPLETE TOURNAMENT & BROADCAST WORKFLOW PLAYBOOK (START HERE!)
       ===================================================================== */
    {
      id: 'workflow',
      icon: '🎬',
      shortTitle: { en: 'Full Broadcast Flow', es: 'Flujo de Torneo Total' },
      badge: { en: 'START HERE · COMPLETE PLAYBOOK', es: 'EMPIEZA AQUÍ · GUÍA TOTAL DE DIRECTO' },
      title: { en: 'Complete Tournament & Broadcast Playbook (Start to Finish)', es: 'Flujo Completo de Retransmisión y Torneo (De Principio a Fin)' },
      summary: {
        en: 'Don\'t know how to plan your broadcast? Follow this intuitive step-by-step playbook from opening OBS to posting your final Top 8 PNG — covering how points work, Match Point, switching to the next match, OBS scene rhythm, Team Battles, 2v2 Doubles, and all possibilities.',
        es: '¿No sabes por dónde empezar a planear tu directo o torneo? Sigue esta guía práctica paso a paso desde abrir OBS hasta subir el cartel del Top 8: cómo funcionan los puntos, el Match Point, pasar al siguiente combate, ritmo de escenas OBS, Team Battles, Dobles 2v2 y todas las posibilidades.'
      },
      topics: [
        {
          id: 'wf-prep',
          icon: '🧰',
          shortTitle: { en: '0. Pre-Show Prep', es: '0. Preparación Previa' },
          title: { en: 'Stage 0 — 15 Minutes Before Going Live (Zero-Stress Setup)', es: 'Fase 0 — 15 Minutos Antes del Directo (Preparación sin Estrés)' },
          badge: { en: 'BEFORE LIVE', es: 'ANTES DE ABRIR DIRECTO' },
          diagram: 'liveBroadcastTimeline',
          what: {
            en: 'The exact one-time checklist before you click "Start Streaming" in OBS so every design, character portrait, flag, sound effect, and tournament list is ready offline.',
            es: 'Los pasos exactos que conviene hacer UNA sola vez antes de pulsar "Iniciar Transmisión" en OBS para tener diseños, retratos, banderas, sonidos y datos del torneo listos sin sustos.'
          },
          purpose: {
            en: 'Separates creative setup (picking looks, logos, fonts, character packs) from live broadcast operation (clicking +1, changing scenes, advancing matches).',
            es: 'Separa la parte creativa (elegir estética, logos, fuentes, packs de personajes) de la operación en directo (dar puntos, cambiar escenas y pasar al siguiente combate).'
          },
          steps: {
            en: [
              'Launch Start_Scorebar.bat (keep the terminal window open) and verify the top-right pill says "🟢 Local Server OK".',
              'In OBS Studio, create 4–5 clean 1920×1080 scenes: (1) Gameplay with http://localhost:8787/ above Game Capture, (2) VS Splash with /vs.html, (3) Brackets/Pools with /brackets, (4) Final Results with /top8, and optionally (5) Audio Hub /audio.html. Keep "Shutdown source when not visible" UNCHECKED on all of them.',
              'Optional pro comfort: add http://localhost:8787/panel.html as an OBS Custom Browser Dock (OBS → Docks → Custom Browser Docks), OR open the QR code in Scorebars → OBS & LAN on a tablet/phone so a co-TO can run scores!',
              'Pick your game & visual identity: select your Scorebar design (92 designs across 7 games), VS Splash design (48 designs), Brackets design (12), and Results design (38). Set your Event Bar title/logo & Casters names.',
              'In VS Splash → Style Studio → Packs, click Download Pack for your active game so all character portraits load locally offline (instant & zero CORS issues).',
              'Save your whole look in one click via "★ My Presets" (top header) → Save Broadcast Pack so you can reload your exact branding for future events.',
              'If using Start.gg or Challonge: open Tournaments, connect your event, click "🔄 Sync Data", and click "🚀 Load Into Overlays" once to pre-fill Event Title, Official Logo, Brackets, Standings & Entrants without touching your visual styles.'
            ],
            es: [
              'Abre Start_Scorebar.bat (deja la ventana negra abierta) y comprueba que arriba a la derecha pone "🟢 Servidor Local OK".',
              'En OBS Studio prepara 4–5 escenas en 1920×1080: (1) Juego con http://localhost:8787/ encima de tu Captura de Juego, (2) Pantalla VS con /vs.html, (3) Brackets/Pools con /brackets, (4) Resultados con /top8 y opcionalmente (5) Audio Hub /audio.html. Deja "Apagar fuente cuando no sea visible" SIN MARCAR en todas.',
              'Comodidad Pro: añade http://localhost:8787/panel.html como Panel Personalizado dentro de OBS (OBS → Paneles → Paneles de navegador personalizados), O abre el QR de Marcadores → OBS y LAN en un móvil/tablet para que un ayudante lleve los puntos.',
              'Elige la estética de tu evento: diseño de Marcador (92 diseños), Pantalla VS (48), Brackets (12) y Resultados (38). Rellena el título/logo en Barra de Evento y los nombres/@usuarios de tus Comentaristas.',
              'En Pantalla VS → Style Studio → Packs, descarga el Pack de Personajes de tu juego para que todos los retratos carguen al instante en local sin depender de internet.',
              'Guarda todo tu estilo en 1 clic desde "★ Mis Presets" (arriba a la derecha) → Guardar Pack de Retransmisión para reutilizarlo en futuros torneos.',
              'Si usas Start.gg o Challonge: entra en Torneos, conecta el enlace + token, pulsa "🔄 Sincronizar Datos" y pulsa una vez "🚀 Cargar a OBS" para rellenar título, logo oficial, Brackets, Standings e Inscritos manteniendo el 100% de tus diseños.'
            ]
          },
          tips: {
            en: [
              'Want to rehearse everything offline the night before? Go to Tournaments → ⚡ Demo (Offline), pick your game, practice the full tournament, and click "🧹 Clear Tournament" when done!',
              'If you run a Stinger transition in OBS, set the matching Entry Delay (ms) in Scorebars → Style Studio → FX & Entry so the Scorebar animates in right after the transition clears.'
            ],
            es: [
              '¿Quieres ensayar todo la noche anterior sin internet? Entra en Torneos → ⚡ Demo (Offline), elige tu juego, practica el flujo entero y al acabar pulsa "🧹 Limpiar Torneo".',
              'Si usas una transición Stinger en OBS, configura el Retraso de Entrada (ms) en Marcadores → Style Studio → FX y Entrada para que el marcador aparezca justo al terminar el stinger.'
            ]
          }
        },
        {
          id: 'wf-modes',
          icon: '🧭',
          shortTitle: { en: '1. Choose Event Mode', es: '1. Tipos de Evento' },
          title: { en: 'Stage 1 — All 4 Ways to Run an Event (Pick What Fits Yours)', es: 'Fase 1 — Todas las Posibilidades: Elige el Modo de tu Evento' },
          badge: { en: '4 WORKFLOWS', es: '4 MODALIDADES' },
          diagram: 'broadcastModesMatrix',
          what: {
            en: 'FGC Open Scorebars adapts to 4 distinct event types from the same control panel — and you can even mix them in the same stream.',
            es: 'FGC Open Scorebars cubre 4 tipos distintos de retransmisión desde el mismo panel — e incluso puedes mezclarlos en un mismo directo (por ejemplo, una exhibición Team Battle antes del torneo oficial).'
          },
          controls: [
            { name: '🏆 A. Official Tournament (Start.gg / Challonge)', desc: { en: 'Best for brackets of 8 to 512+ players. Automatic Entrants Roster, Pools (Round Robin & Elimination), Pool Trees, Top 32/16/8 Brackets, Stream Queue, 1-click Next Match, and direct Result Reporting.', es: 'Ideal para torneos de 8 a 512+ jugadores. Lista automática de Inscritos, Pools (Round Robin y Eliminación), Árbol de Pool, Brackets Top 32/16/8, Cola de Stream, Siguiente Combate en 1 clic y Reporte de resultados.' } },
            { name: '🎮 B. Local / Weekly / Casual (100% Manual)', desc: { en: 'Zero API tokens needed. Save regulars once into your Players Database (tag, country, region, character, avatar) and load anyone in 2 seconds from the Name ▾ dropdown. Edit Brackets & Top 8 Results manually anytime.', es: 'Cero tokens ni APIs. Guarda a tus jugadores habituales en la Base de Datos (tag, país, región, personaje, foto) y cárgalos en 2 segundos desde el desplegable Nombre ▾. También puedes rellenar Brackets y Top 8 a mano.' } },
            { name: '🛡️ C. Team Battle / Crew / Communities', desc: { en: 'Built for Country vs Country, Region vs Region, Club vs Club, or 5v5 Crew Battles. Separate big +1/−1 Team Score buttons (updates Scorebar Plaque & VS Splash live) while normal P1/P2 below handles the individual FT set.', es: 'Pensado para País vs País, Comunidad vs Comunidad, Club vs Club o Crew Battles 5v5. Botones grandes +1/−1 de Equipo (actualizan la Placa del Scorebar y Pantalla VS al instante) mientras J1/J2 abajo lleva el FT actual.' } },
            { name: '👥 D. 2v2 Doubles / Duo (SSBU & 2XKO)', desc: { en: 'Pick any "2v2 / Doubles" design in the Scorebars sidebar: Teammate fields, 2nd Champion & Fuse (2XKO), or Partner Country/Region flags unlock automatically.', es: 'Filtra por "2v2 / Dobles" en la barra de diseños de Marcadores: se activan automáticamente los campos de Compañero, 2.º Campeón y Fuse (2XKO) o banderas de pareja (SSBU).' } }
          ],
          tips: {
            en: [
              'Every change in Marcadores (Scorebars), Pantalla VS, Team Battle, and Results goes LIVE to OBS in real time (zero Publish clicks). ONLY Brackets has a Safe Draft toggle so you can inspect other pools/cuts without flashing OBS.'
            ],
            es: [
              'Todo lo que tocas en Marcadores, Pantalla VS, Team Battle y Resultados va EN DIRECTO y en tiempo real a OBS (sin botones de Publicar). SOLO Brackets tiene modo 🛡️ Borrador opcional para curiosear otras pools sin cambiar la pantalla del directo.'
            ]
          }
        },
        {
          id: 'wf-live-match',
          icon: '🎮',
          shortTitle: { en: '2. Points & Live Match', es: '2. Puntos y Combate Vivo' },
          title: { en: 'Stage 2 — How Points, Match Point, Sides, [W]/[L] & Hotkeys Work Live', es: 'Fase 2 — Cómo Funcionan los Puntos, Match Point, Lados, [W]/[L] y Atajos' },
          badge: { en: 'CORE OPERATION', es: 'EN PLENO COMBATE' },
          diagram: 'matchLoopDiagram',
          what: {
            en: 'Everything you actually touch while two players are fighting on stream: adding/correcting points, triggering automatic Match Point, swapping sides, setting Grand Finals [W]/[L], and hiding the HUD.',
            es: 'Todo lo que realmente tocas mientras dos jugadores están jugando en directo: sumar o corregir puntos, Match Point automático, cambiar lados si se sientan al revés, poner [W]/[L] en Grand Finals y ocultar el HUD en pausas.'
          },
          steps: {
            en: [
              'Check players & characters: verify P1 (Left) and P2 (Right) match the in-game screen. If the players sat on opposite sides on stage, press "⇄ Swap Sides" (Alt+S) — it swaps names, tags, flags, characters AND scores in 1 click (and automatically keeps Start.gg/Challonge reporting accurate!).',
              'Pick the Round & Format: click a quick round chip (Pools, Top 16, Top 8, W. Semis, W. Finals, L. Finals, Grand Finals, GF Reset) and choose the Format (FT2, FT3, FT5, BO3, BO5...).',
              'Understand Automatic Match Point (🔥): you NEVER need to toggle Match Point manually! Based on Format, the 🔥 badge & SFX appear automatically when a player is 1 game away from winning (FT2 = at 1 pt, FT3 = at 2 pts, FT5 = at 4 pts, FT10 = at 9 pts, BO3 = at 1 pt, BO5 = at 2 pts).',
              'Score each game in real time: click the big "+1 POINT P1" / "+1 POINT P2" buttons (or press Alt+1 / Alt+2). Made a mistake? Click "-1 Remove point" (or Alt+Shift+1 / Alt+Shift+2). Need to restart the set? Click "↺ Reset 0-0" (Alt+R).',
              'Grand Finals [W] / [L] & Reset: set Winners finalist to [W] and Losers finalist to [L]. If the [L] player wins the first set, change both players to [L], click the "GF Reset" round chip, and click "↺ Reset 0-0"!',
              'Clean pauses & character select: press Alt+H (or "👁 Overlay ON/OFF" in the top bar) to smoothly hide the Scorebar during loading screens or pauses, and press Alt+H again (or Alt+E for Intro Replay) when gameplay starts.'
            ],
            es: [
              'Comprueba lados y personajes: mira que J1 (Izquierda) y J2 (Derecha) coincidan con la pantalla del juego. Si en la consola se han sentado al revés, pulsa "⇄ Cambiar Lados" (Alt+S): intercambia nombres, tags, banderas, personajes Y puntos en 1 clic (y además el reporte a Start.gg/Challonge sigue sabiendo quién es quién).',
              'Pon la Ronda y el Formato: pulsa un botón rápido de ronda (Pools, Top 16, Top 8, W. Semis, W. Finals, L. Finals, Grand Finals, GF Reset) y elige el Formato (FT2, FT3, FT5, BO3, BO5...).',
              'Cómo funciona el Match Point automático (🔥): NO tienes que activarlo a mano. Según el Formato elegido, el aviso 🔥 MATCH POINT y su sonido saltan solos cuando un jugador está a 1 punto de ganar (en FT2 salta al llegar a 1, en FT3 al llegar a 2, en FT5 al llegar a 4, en BO3 a 1, en BO5 a 2).',
              'Suma puntos en directo: pulsa el botón grande naranja "+1 PUNTO J1" o el morado "+1 PUNTO J2" (o usa teclado: Alt+1 / Alt+2). ¿Te has equivocado? Pulsa "-1 Quitar punto" (Alt+Shift+1 / Alt+Shift+2). ¿Empezar de cero? "↺ Reiniciar 0-0" (Alt+R).',
              'Grand Finals [W] / [L] y Reset: pon [W] al que viene de Winners y [L] al de Losers. Si gana el de Losers y hay Reset, cambia los dos a [L], pulsa el chip "GF Reset" y pulsa "↺ Reiniciar 0-0".',
              'Pausas y selección de personaje limpias: pulsa Alt+H (o el botón verde "👁 Overlay ACTIVO" arriba) para esconder el marcador suavemente durante pausas o menús, y vuelve a pulsarlo al empezar el combate.'
            ]
          },
          controls: [
            { name: 'Alt + 1 / Alt + 2', desc: { en: '+1 Point to Player 1 / Player 2 (instant OBS update + SFX)', es: '+1 Punto a Jugador 1 / Jugador 2 (al instante en OBS + sonido SFX)' } },
            { name: 'Alt + Shift + 1 / 2', desc: { en: '-1 Point correction for P1 / P2', es: '-1 Punto para corregir errores en J1 / J2' } },
            { name: 'Alt + S / Alt + R', desc: { en: 'Swap Sides (P1 ⇄ P2) / Reset Score to 0–0', es: 'Cambiar Lados (J1 ⇄ J2) / Reiniciar marcador a 0–0' } },
            { name: 'Alt + H / Alt + E', desc: { en: 'Show-Hide Scorebar smoothly / Replay OBS Entry Intro', es: 'Mostrar-Ocultar Scorebar suavemente / Repetir animación de entrada' } }
          ],
          tips: {
            en: [
              'Match Point can be turned off anytime with the "MATCH POINT" checkbox in Round Control if you are playing casuals or exhibitions.'
            ],
            es: [
              'Si estáis echando casuals sin límite, simplemente desmarca la casilla "MATCH POINT" en Control de Ronda.'
            ]
          }
        },
        {
          id: 'wf-next-match',
          icon: '⏭',
          shortTitle: { en: '3. Next Match & Report', es: '3. Siguiente Combate' },
          title: { en: 'Stage 3 — Finishing a Set & Moving to the Next Match Smoothly', es: 'Fase 3 — Cómo Cerrar un Set y Pasar al Siguiente Combate sin Líos' },
          badge: { en: 'LIVE TRANSITION', es: 'CAMBIO DE COMBATE' },
          what: {
            en: 'The exact step-by-step sequence between the end of one set and the start of the next — both for Start.gg / Challonge tournaments AND for manual/offline events.',
            es: 'La secuencia exacta paso a paso desde que acaba un combate hasta que empieza el siguiente, tanto si usas Start.gg / Challonge como si llevas el torneo a mano.'
          },
          steps: {
            en: [
              '1. Let the final score breathe for 3–5 seconds on stream while players shake hands.',
              '2. (Start.gg / Challonge) If you report scores yourself, click "📤 Report Result" in the Active Match Bar — confirm the winner, and Layer 1 re-syncs automatically. If another TO reports at the bracket desk, just click "🔄 Sync Data" (or leave Auto-Sync 15s ON).',
              '3. Switch your OBS scene AWAY from Gameplay — cut to your "VS Splash" scene or your "Brackets / Pools" scene while commentators talk. (Never change player names while still on the winning gameplay screen!)',
              '4A. (With Start.gg / Challonge) Open the "🎯 Synced Match" drawer right below the preview (filter by 📺 Stream or 🔥 Open), pick the next match and click "✓ Apply Match" — OR simply click "⏭ Next Queue"! Also click "⚔️ Send to VS" (or load it in VS Splash) so the VS screen shows the upcoming matchup.',
              '4B. (Manual / No API) Save any new player with 💾, select the next two players from the Name ▾ Players DB dropdown (flags, sponsor, character & avatar auto-fill!), click "↺ Reset 0-0", and tap the new Round chip.',
              '5. Lifesaver Undo — "⏮ Prev": clicked Next too early or forgot to fix/report the last set? Click "⏮ Prev" to jump right back to the previous match with its EXACT score restored!',
              '6. Once players sit down and pick characters, cut OBS back to your Gameplay scene — your Scorebar enters cleanly at 0–0 ready for the next set!'
            ],
            es: [
              '1. Deja el marcador final en pantalla 3–5 segundos mientras los jugadores se dan la mano y comentan el final.',
              '2. (Si usas Start.gg / Challonge) Si reportas tú, pulsa "📤 Reportar Resultado" en la barra de Combate Activo: envía el ganador al torneo y actualiza el bracket solo. Si reporta otro organizador en mesa, solo pulsa "🔄 Sincronizar Datos" (o deja activado Auto-Sync 15s).',
              '3. ANTES de cambiar los nombres, cambia en OBS de tu escena de Juego a tu escena de "Pantalla VS" o "Brackets / Pools" mientras hablan los casters (así nunca se ven cambiar los nombres encima de la pantalla de victoria).',
              '4A. (Con Start.gg / Challonge) Abre el desplegable "🎯 Combate Sincronizado" justo debajo de la preview (filtra por 📺 Stream o 🔥 Pendientes), elige el siguiente combate y pulsa "✓ Aplicar Combate" — ¡o simplemente pulsa "⏭ Siguiente Cola"! Si vas a anunciar el cruce en grande, cárgalo también en Pantalla VS.',
              '4B. (Manual / Sin Start.gg) Si hubo algún jugador nuevo, pulsa 💾 para guardarlo en tu Base de Datos. Luego elige a los 2 siguientes desde el desplegable ▾ de Nombre (se rellenan solos tag, banderas, personaje y foto), pulsa "↺ Reiniciar 0-0" y marca la nueva Ronda.',
              '5. Salvavidas "⏮ Anterior": ¿pasaste al siguiente combate sin querer antes de corregir un punto o reportar? Pulsa "⏮ Anterior" y vuelves al combate previo CON EL MARCADOR EXACTO que tenía.',
              '6. Cuando los nuevos jugadores ya estén en selección/pantalla de carga, vuelve en OBS a tu escena de Juego: el marcador entra limpio a 0–0 listo para empezar.'
            ]
          },
          tips: {
            en: [
              'Loading a tournament match from Start.gg / Challonge NEVER touches your Scorebar theme, colors, fonts, or dragged positions.',
              'Use the 🔒 Lock button on the Active Match Bar if you want to prevent anyone from accidentally overwriting the active match.'
            ],
            es: [
              'Cargar un combate de Start.gg / Challonge NUNCA cambia tu diseño, colores, fuentes ni posiciones movidas.',
              'Si tienes a un ayudante conectado por móvil (LAN QR), él puede llevar +1/-1 y siguiente combate mientras tú solo manejas las escenas y cámaras en OBS.'
            ]
          }
        },
        {
          id: 'wf-between-matches',
          icon: '📺',
          shortTitle: { en: '4. OBS Scene Rhythm', es: '4. Escenas Entre Combates' },
          title: { en: 'Stage 4 — Between Matches: VS Splash (1v1 / 2×2), Pools, Brackets & Roster', es: 'Fase 4 — Qué Mostrar Entre Combates: VS Splash, Pools, Brackets e Inscritos' },
          badge: { en: 'PRO BROADCAST FEEL', es: 'RITMO PROFESIONAL' },
          diagram: 'bracketsFlowDiagram',
          what: {
            en: 'How to use all 4 visual modules during breaks and phase transitions so your stream always looks alive and informative.',
            es: 'Cómo combinar todos los overlays durante pausas y cambios de fase para que tu retransmisión parezca un torneo oficial sin tiempos muertos vacíos.'
          },
          controls: [
            { name: '👥 Pre-Show → Entrants Roster (/brackets?mode=entrants)', desc: { en: 'Before Pools begin, show the full list of ALL registered players (32, 64, 256+) with smooth GPU auto-scroll while casters talk about the favorites and seeds.', es: 'Antes de empezar, muestra la lista completa de TODOS los inscritos (32, 64, 256+) con auto-scroll suave mientras los comentaristas repasan favoritos y seeds.' } },
            { name: '📊 During Pools → Pools & Pool Tree (/brackets?mode=pools-groups)', desc: { en: 'Show all Round Robin tables or Elimination groups side by side, or zoom into a single Pool Tree. In Brackets, use 🛡️ Draft Mode to check updates privately and click 🚀 Send to OBS only when ready.', es: 'Muestra todas las tablas Round Robin o grupos de eliminación, o entra en el Árbol de una Pool concreta. En Brackets usa el modo 🛡️ Borrador para revisar cambios en privado y pulsa 🚀 Enviar a OBS cuando esté listo.' } },
            { name: '⚔️ Before Every Set → VS Splash 1v1 (/vs.html)', desc: { en: 'Show the full-screen 1v1 matchup card with character renders (or uploaded custom photos!), flags, sponsors, and Head-to-Head record while players plug in controllers.', es: 'Saca a pantalla completa el cruce 1v1 con los personajes (o fotos reales subidas), banderas, tags y cara a cara mientras conectan los mandos.' } },
            { name: '🧩 Entering Top 8 → Matchups 2×2 (/vs.html?mode=matchup-2x2)', desc: { en: 'Click "Matchups 2×2" in VS Splash and press "🧩 Pull Top 8" to display all 4 opening Top 8 sets (Winners Semis + Losers R1 = 8 players!) in one epic hype screen.', es: 'Al llegar al Top 8, cambia Pantalla VS a "Matchups 2×2" y pulsa "🧩 Cargar Top 8" para enseñar los 4 cruces de apertura (8 jugadores) en una sola pantalla épica.' } },
            { name: '🏆 Between Top 16 / Top 8 Sets → Live Bracket (/brackets)', desc: { en: 'Click "🔄 Sync Data" → "✓ Apply Top 8 / Top 16" → "🚀 Send to OBS" so viewers see the updated bracket after each elimination. Redemption brackets are excluded automatically!', es: 'Tras cada set de Top 16 / Top 8, sincroniza y envía el bracket actualizado a OBS para que el chat vea cómo avanza el cuadro (los brackets Redemption se filtran solos).' } },
            { name: '📋 Mid-Event Recap → Standings (/brackets?mode=top16-table)', desc: { en: 'Shows current Top 8/16/32/64 rankings with an automatic "PROVISIONAL STANDINGS" badge while live and "OFFICIAL FINAL STANDINGS" when finished.', es: 'Muestra la clasificación actual Top 8/16/32/64 con aviso automático de "PROVISIONAL" mientras sigue en curso y "FINAL OFICIAL" al terminar.' } }
          ]
        },
        {
          id: 'wf-team-battle',
          icon: '🛡️',
          shortTitle: { en: '5. Team Battle Playbook', es: '5. Flujo Team Battle' },
          title: { en: 'Stage 5 — Running a Team Battle / Crew Battle (Zero Confusion)', es: 'Fase 5 — Cómo Llevar un Team Battle / Crew Battle (Sin Confusiones)' },
          badge: { en: 'REAL-TIME · 1 CLICK', es: 'TIEMPO REAL · 1 CLIC' },
          what: {
            en: 'Complete, dead-simple guide to running Country vs Country, Region vs Region, Club vs Club, or 5v5 Crew Battles across Scorebars and VS Splash in real time.',
            es: 'Guía directa y sin rodeos para llevar un enfrentamiento por equipos (España vs Francia, Andalucía vs Extremadura, Club vs Club o Crew 5v5) en tiempo real entre Marcadores y Pantalla VS.'
          },
          steps: {
            en: [
              '1. Activate Team Battle: inside Scorebars → Round Control, check "🛡️ Team Battle Scoreboard". The collective team plaque appears immediately on OBS (bottom-center by default so it never covers health bars!).',
              '2. Set up both teams (once): click the "🛡️ Teams" tab. Enter the Event Title and "First to how many wins?" (e.g. 5). For Team A & Team B set Name, Short Tag, Country/Region Flag or Custom Logo, and 2 Colors.',
              '3. Add players fast: type manually OR switch to "📋 Players DB" (filter by Region/Country in 1 click and press + Add!). Click "▶ Play" on whoever is up first.',
              '4. Know the ONLY two score controls (never confuse them!):\n   • BIG COLORED "+1 ESP" / "+1 FRA" (top Team Battle bar OR inside Round Control) = TEAM SCORE (collective points). Made a mistake? Click "−1".\n   • BIG ORANGE/PURPLE "+1 POINT P1" / "+1 POINT P2" (normal Scorebar cockpit below) = INDIVIDUAL FT SET currently being played.',
              '5. When a player wins their FT: simply click "+1 ESP" (or "+1 FRA")! That team gets +1 point live on OBS, the match is logged in History, and the individual FT resets to 0–0 automatically.',
              '6. Bring in the next fighter: click the "⏭" button right next to the active player dropdown (or pick anyone from the dropdown). Their name, sponsor, flags & character load immediately into the Scorebar!',
              '7. Between matches on VS Splash: switch VS Splash to "🛡️ Team Battle" to show either "📋 Overview" (full rosters + who won/lost) or "⚔️ Active Match" (1v1 spotlight) with animated Team Flag Backdrops and 1-click 1920×1080 PNG export!'
            ],
            es: [
              '1. Activa Team Battle: dentro de Marcadores → Control de Ronda, marca la casilla "🛡️ Placa Team Battle". La placa colectiva aparece al instante en OBS (abajo al centro por defecto para no tapar las barras de vida).',
              '2. Configura los dos equipos (solo 1 vez): entra en la pestaña "🛡️ Equipos". Pon el Nombre del evento y "¿A cuántas victorias?" (ej. 5). En Equipo A y B pon Nombre, Siglas, País/Región o Logo y los 2 Colores.',
              '3. Mete a los jugadores en segundos: escríbelos a mano O pulsa "📋 Base de Datos" (puedes filtrar por su Región o País en 1 clic y darle a "+ Añadir"). Pulsa "▶ Jugar" en los dos que abren el combate.',
              '4. Recuerda la regla más fácil del mundo (dos botones, cero líos):\n   • BOTONES GRANDES DE COLOR "+1 ESP" / "+1 FRA" (barra superior de Team Battle O dentro de Control de Ronda) = PUNTOS DEL EQUIPO. ¿Te equivocaste? Pulsa "−1".\n   • BOTONES NARANJA/MORADO "+1 PUNTO J1" / "+1 PUNTO J2" (abajo en el Marcador normal) = PUNTOS DEL FT INDIVIDUAL que están jugando ahora.',
              '5. Cuando termina un FT: solo pulsa "+1 ESP" (o "+1 FRA"). Suma el punto colectivo al instante en OBS, se guarda en el Historial y el FT individual vuelve a 0–0 automáticamente.',
              '6. Saca al siguiente jugador del equipo: pulsa el botón "⏭" al lado del jugador en pista (o elígelo en el desplegable). Sus datos y personaje cargan solos en el Scorebar.',
              '7. Entre combates en Pantalla VS: pon Pantalla VS en modo "🛡️ Team Battle" para mostrar "📋 Vista General" (las dos plantillas completas con victorias/derrotas) o "⚔️ Combate Activo" (el 1v1 actual), con banderas animadas de fondo y ⬇ Exportar PNG 1080p exacto para redes.'
            ]
          },
          tips: {
            en: [
              'Want to change where the Team Battle plaque sits on screen? Open the bottom tab "🛡️ Team Battle Scoreboard" → pick any of the 6 layouts and click any of the 9 screen zones (or drag it directly on the preview with your mouse!).'
            ],
            es: [
              '¿Quieres mover o cambiar el diseño de la placa colectiva? Abre la pestaña inferior "🛡️ Placa Team Battle", elige cualquiera de los 6 diseños y pulsa cualquiera de las 9 zonas de pantalla (¡o arrástrala directamente con el ratón sobre la vista previa!).'
            ]
          }
        },
        {
          id: 'wf-closing',
          icon: '🏅',
          shortTitle: { en: '6. Top 8 PNG & Cleanup', es: '6. Cierre, PNG y Limpieza' },
          title: { en: 'Stage 6 — Grand Final Closing, Top 8 / Winner Social PNG & Clean Reset', es: 'Fase 6 — Cierre del Torneo: Gráfica Top 8 / Ganador para Redes y Limpieza Final' },
          badge: { en: 'POST-SHOW', es: 'CIERRE Y REDES' },
          diagram: 'resultsFormatsDiagram',
          what: {
            en: 'How to finish your broadcast like a major — showing the live Top 8 & Champion Spotlight in OBS, exporting instant Twitter/Instagram PNGs, saving match history, and resetting cleanly for your next event.',
            es: 'Cómo cerrar el directo por todo lo alto: sacar el Top 8 y el cartel de Campeón en OBS, exportar los PNG para Twitter/Instagram en 10 segundos, guardar el historial y dejarlo todo limpio para el próximo torneo.'
          },
          steps: {
            en: [
              '1. Final Sync: once Grand Finals is reported, click "🔄 Sync Data" one last time so final standings switch from PROVISIONAL to OFFICIAL FINAL.',
              '2. Load Final Results: open the Results tab and click "✓ Apply Standings" — 1st through 8th (or 12th) fill automatically with their tags, countries, regions, and characters while keeping your visual design.',
              '3. Show Live in OBS: cut to your Results scene (/top8) in 16:9 to celebrate the Top 8 — or switch to one of the 6 dedicated "👑 1-Player / Winner Showcase" designs to spotlight the Champion!',
              '4. Export Social Graphics in 10 seconds: drag any character portrait to frame it cleanly, switch format to 4:5 (1080×1350 for X/Instagram), 1:1 (Square), or 9:16 (Stories/Reels), and click "⬇ Export PNG"!',
              '5. (Optional) Export Match History: in Tournaments → History, export the full CSV/JSON log of every match played on stream.',
              '6. Clean Reset for Next Event: click "🧹 Clear Tournament" → "Clean Tournament Completely (Recommended)" to wipe old players, brackets, pools & auto-logos while preserving 100% of your designs, saved presets, SFX, and Players DB!'
            ],
            es: [
              '1. Última sincronización: al terminar Grand Finals y reportarse el resultado, pulsa "🔄 Sincronizar Datos" una última vez para que la clasificación pase de PROVISIONAL a FINAL OFICIAL.',
              '2. Carga los Resultados: entra en la pestaña Resultados y pulsa "✓ Aplicar Standings" — se rellenan automáticamente del 1.º al 8.º (o 12.º) con sus tags, banderas y personajes sin tocar tu diseño.',
              '3. Sácalo en directo en OBS: cambia a tu escena de Resultados (/top8) en 16:9 para celebrar el Top 8 — ¡o elige uno de los 6 diseños dedicados "👑 Ganador 1P" para homenajear al campeón a pantalla completa!',
              '4. Exporta el cartel para redes en 10 segundos: arrastra los retratos si quieres reencuadrarlos, cambia el formato a 4:5 (1080×1350 para X/Instagram), 1:1 (Cuadrado) o 9:16 (Stories/Reels) y pulsa "⬇ Exportar PNG".',
              '5. (Opcional) Guarda el historial: en Torneos → Historial puedes descargar todos los combates jugados en CSV o JSON.',
              '6. Deja todo limpio para el próximo evento: pulsa "🧹 Limpiar Torneo" → "Limpiar Torneo por Completo (Recomendado)". Borra los datos del torneo anterior sin tocar tus diseños, presets guardados, SFX ni tu Base de Datos de Jugadores.'
            ]
          },
          checklist: [
            { id: 'wf_srv', label: { en: 'Pre-Show: Start_Scorebar.bat running + OBS 1920×1080 scenes ready (Shutdown when hidden OFF)', es: 'Antes: Start_Scorebar.bat abierto + escenas OBS 1920×1080 listas ("Apagar al ocultar" desmarcado)' } },
            { id: 'wf_packs', label: { en: 'Pre-Show: Game design chosen + Character Pack downloaded offline + Audio SFX tested', es: 'Antes: Diseño del juego elegido + Pack de Personajes descargado offline + Audio SFX probado' } },
            { id: 'wf_sync', label: { en: 'Pre-Show: Start.gg / Challonge connected & loaded once (or Players DB / Team Battle teams ready)', es: 'Antes: Start.gg / Challonge conectado y cargado (o Base de Datos / Equipos de Team Battle listos)' } },
            { id: 'wf_live', label: { en: 'Live: Always cut OBS to VS Splash / Brackets BEFORE loading the next match players', es: 'Directo: Cambiar siempre en OBS a Pantalla VS / Brackets ANTES de cargar los jugadores del siguiente set' } },
            { id: 'wf_close', label: { en: 'Post-Show: Final Standings applied, Top 8 / Winner PNG exported, and Clean Tournament run', es: 'Cierre: Standings finales aplicados, PNG de Top 8 / Ganador exportado y Limpiar Torneo ejecutado' } }
          ]
        }
      ]
    },

    /* =====================================================================
       0. OBS STUDIO INTEGRATION & QUICK START
       ===================================================================== */
    {
      id: 'obs',
      icon: '🚀',
      shortTitle: { en: 'OBS Studio Setup', es: 'Integración OBS' },
      badge: { en: 'START HERE · OBS STUDIO', es: 'EMPIEZA AQUÍ · OBS STUDIO' },
      title: { en: 'OBS Studio Integration & Quick Start', es: 'Integración con OBS Studio y Guía Rápida' },
      summary: {
        en: 'Step-by-step visual guide to adding all 5 FGC Open Scorebars overlays into OBS Studio at 1920×1080, configuring zero-flicker scene transitions, embedding the Control Panel as an OBS Dock, and running a tournament-day checklist.',
        es: 'Guía visual paso a paso para añadir los 5 overlays de FGC Open Scorebars en OBS Studio a 1920×1080, configurar transiciones sin parpadeos, incrustar el Panel como Dock dentro de OBS y revisar tu lista de torneo.'
      },
      topics: [
        {
          id: 'obs-browser-source',
          icon: '🌐',
          shortTitle: { en: 'Add Browser Sources', es: 'Añadir Fuentes OBS' },
          title: { en: 'Step 1 — Add Browser Sources in OBS Studio (1920×1080)', es: 'Paso 1 — Añadir Fuentes de Navegador en OBS Studio (1920×1080)' },
          badge: { en: 'ESSENTIAL', es: 'ESENCIAL' },
          diagram: 'obsBrowserProps',
          what: {
            en: 'Each module in FGC Open Scorebars renders a transparent 1920×1080 web page served locally from your PC (http://localhost:8787). OBS loads them via Browser Sources.',
            es: 'Cada módulo de FGC Open Scorebars genera una página web transparente en 1920×1080 servida localmente desde tu PC (http://localhost:8787). OBS las carga como Fuentes de Navegador.'
          },
          purpose: {
            en: 'Connects your live stream visuals to the Control Panel in real time with zero cloud lag, zero green screen/chroma key, and full independence even if the panel tab is closed.',
            es: 'Conecta los gráficos de tu directo con el Panel de Control en tiempo real sin lag de nube, sin chroma key y de forma independiente incluso si cierras la pestaña del panel.'
          },
          steps: {
            en: [
              'Start the local server with Start_Scorebar.bat (keep the terminal window open during the stream).',
              'In OBS Studio, select your Gameplay scene, click "+" in Sources → Browser, and name it "FGC Scorebar".',
              'Paste http://localhost:8787/ in URL, set Width to 1920 and Height to 1080.',
              'Check "Control audio via OBS" if you want SFX sliders inside your OBS Audio Mixer.',
              'Leave "Shutdown source when not visible" UNCHECKED so scene transitions stay instant and flicker-free.',
              'Place the Scorebar source ABOVE your Console / Game Capture source and click OK.'
            ],
            es: [
              'Arranca el servidor local con Start_Scorebar.bat (deja esa ventana abierta durante todo el directo).',
              'En OBS Studio, ve a tu escena de Juego, pulsa "+" en Fuentes → Navegador y llámala "FGC Scorebar".',
              'Pega http://localhost:8787/ en URL, pon Ancho 1920 y Alto 1080.',
              'Marca "Controlar audio vía OBS" si quieres controlar el volumen de los SFX desde el Mezclador de OBS.',
              'Deja "Apagar fuente cuando no sea visible" SIN MARCAR para que las transiciones sean instantáneas y sin parpadeos.',
              'Coloca la fuente del Scorebar POR ENCIMA de tu Captura de Juego/Consola y pulsa Aceptar.'
            ]
          },
          urls: [
            { label: { en: '1. Scorebar + Event Bar + Casters', es: '1. Scorebar + Barra Evento + Comentaristas' }, path: '/', note: { en: 'Place above Game Capture (1920×1080)', es: 'Colocar encima de Captura de Juego (1920×1080)' } },
            { label: { en: '2. VS Splash (1v1, Matchups 2×2 & Team Battle)', es: '2. VS Splash (1v1, Matchups 2×2 y Team Battle)' }, path: '/vs.html', note: { en: 'Pin specific mode with ?mode=1v1, ?mode=matchup-2x2 or ?mode=team-battle', es: 'Fija un modo concreto con ?mode=1v1, ?mode=matchup-2x2 o ?mode=team-battle' } },
            { label: { en: '3. Brackets, Pools, Standings & Entrants Roster', es: '3. Brackets, Pools, Clasificación e Inscritos' }, path: '/brackets', note: { en: 'Pin scenes with ?mode=top8-de, ?mode=pools-groups, ?mode=top16-table or ?mode=entrants', es: 'Fija escenas con ?mode=top8-de, ?mode=pools-groups, ?mode=top16-table o ?mode=entrants' } },
            { label: { en: '4. Final Results (Top 8 / Top 12 Graphic)', es: '4. Results (Gráfica Top 8 / Top 12)' }, path: '/top8', note: { en: '1920×1080 for 16:9 broadcast (4:5 export via PNG button)', es: '1920×1080 para stream 16:9 (formato 4:5 ideal con ⬇ PNG)' } },
            { label: { en: '5. Dedicated Audio & SFX Hub (Optional)', es: '5. Hub Dedicado de Audio y SFX (Opcional)' }, path: '/audio.html', note: { en: 'Single OBS Mixer channel across all scenes when routing = Dedicated Hub', es: 'Un solo canal de SFX en el Mezclador de OBS para todas las escenas' } }
          ],
          tips: {
            en: [
              'Use the "📋 URL" button on VS Splash or Brackets to copy a URL pinned to a specific mode (e.g. /brackets?mode=entrants) so you can build dedicated OBS scenes.',
              'Every overlay listens to /api/state via Server-Sent Events (SSE) — changes propagate in milliseconds.'
            ],
            es: [
              'Usa el botón "📋 URL" en VS Splash o Brackets para copiar una URL fijada a un modo concreto (ej. /brackets?mode=entrants) y montar escenas separadas en OBS.',
              'Todos los overlays escuchan /api/state por Server-Sent Events (SSE): los cambios llegan en milisegundos.'
            ]
          },
          warnings: {
            en: [
              'Never set Width/Height smaller than 1920×1080 inside Browser Source properties — if your canvas is 720p, keep the source at 1920×1080 and press Ctrl+F in OBS to fit to screen cleanly.',
              'If you run a Stinger transition in OBS, set the matching Entry Delay (ms) in Scorebars → Style Studio → FX & Entry so the scorebar animates in right after your stinger clears.'
            ],
            es: [
              'Nunca pongas Ancho/Alto menor de 1920×1080 en las propiedades de la fuente: si tu lienzo es 720p, déjala en 1920×1080 y pulsa Ctrl+F en OBS para encajarla sin recortes.',
              'Si usas una transición Stinger en OBS, ajusta el Retraso de Entrada (ms) en Scorebars → Style Studio → FX & Entry para que el marcador entre justo al despejarse el stinger.'
            ]
          }
        },
        {
          id: 'obs-scenes-dock',
          icon: '📺',
          shortTitle: { en: 'Scenes, Dock & Shortcuts', es: 'Escenas, Dock y Atajos' },
          title: { en: 'Step 2 — Recommended OBS Scenes, Custom Dock & Hotkeys', es: 'Paso 2 — Escenas recomendadas, Dock en OBS y Atajos' },
          diagram: 'obsSceneStack',
          what: {
            en: 'A multi-scene OBS workflow plus the built-in OBS Custom Browser Dock so you can operate scores, VS screens, brackets, and tournament queues directly inside OBS Studio.',
            es: 'Estructura multi-escena en OBS más el Dock de Navegador Personalizado para controlar puntos, pantallas VS, brackets y cola del torneo sin salir de OBS Studio.'
          },
          purpose: {
            en: 'Eliminates alt-tabbing during live sets and lets you jump cleanly from Gameplay → VS Splash → Bracket/Pools → Results with broadcast-grade entry animations.',
            es: 'Evita tener que hacer Alt+Tab en mitad de un set y permite saltar con limpieza entre Juego → VS Splash → Brackets/Pools → Results con animaciones de entrada.'
          },
          steps: {
            en: [
              'In OBS Studio top menu, open Docks → Custom Browser Docks.',
              'Create a dock named "FGC Panel" with URL http://localhost:8787/panel.html and click Apply.',
              'Dock it on the side of OBS; narrow widths automatically collapse the Designs sidebar into a compact tab.',
              'Alternatively, open the Control Panel from a phone or tablet using the QR code in Scorebars → OBS & LAN.'
            ],
            es: [
              'En el menú superior de OBS Studio, abre Paneles (Docks) → Paneles de navegador personalizados.',
              'Crea uno llamado "FGC Panel" con la URL http://localhost:8787/panel.html y pulsa Aplicar.',
              'Acóplalo a un lateral de OBS; en anchos reducidos la barra lateral de Diseños se convierte automáticamente en pestaña.',
              'También puedes abrir el Panel desde un móvil o tablet escaneando el código QR en Scorebars → OBS & LAN.'
            ]
          },
          controls: [
            { name: 'Alt + 1 / Alt + Shift + 1', desc: { en: '+1 / -1 Point for Player 1 (when panel is focused)', es: '+1 / -1 Punto para Jugador 1 (con el panel enfocado)' } },
            { name: 'Alt + 2 / Alt + Shift + 2', desc: { en: '+1 / -1 Point for Player 2', es: '+1 / -1 Punto para Jugador 2' } },
            { name: 'Alt + S', desc: { en: 'Swap Sides P1 ⇄ P2 (names, sponsors, flags, characters, scores)', es: 'Intercambiar lados J1 ⇄ J2 (nombres, tags, banderas, personajes, puntos)' } },
            { name: 'Alt + R', desc: { en: 'Reset Match Scores to 0 - 0', es: 'Reiniciar marcador a 0 - 0' } },
            { name: 'Alt + H', desc: { en: 'Smoothly Show / Hide Scorebar Overlay in OBS', es: 'Mostrar / Ocultar el Scorebar suavemente en OBS' } },
            { name: 'Alt + E', desc: { en: 'Replay live OBS entry transition choreography', es: 'Repetir la animación de entrada en directo en OBS' } }
          ],
          urls: [
            { label: { en: 'OBS Custom Browser Dock URL', es: 'URL del Panel Personalizado (OBS Dock)' }, path: '/panel.html', note: { en: 'OBS → Docks → Custom Browser Docks', es: 'OBS → Paneles → Paneles de navegador personalizados' } }
          ],
          checklist: [
            { id: 'server', label: { en: 'Start_Scorebar.bat is running and top header pill shows "Local Server OK"', es: 'Start_Scorebar.bat está abierto y el indicador superior marca "Servidor Local OK"' } },
            { id: 'sources', label: { en: 'Scorebar (/), VS (/vs.html), Brackets (/brackets) and Results (/top8) added in OBS at 1920×1080', es: 'Scorebar (/), VS (/vs.html), Brackets (/brackets) y Results (/top8) añadidos en OBS en 1920×1080' } },
            { id: 'shutdown', label: { en: '"Shutdown source when not visible" is UNCHECKED on all Browser Sources', es: '"Apagar fuente cuando no sea visible" está DESMARCADO en todas las fuentes' } },
            { id: 'audio', label: { en: 'Audio routing mode selected in Audio & SFX and tested with "🔊 Test & Unlock Audio"', es: 'Modo de audio elegido en Audio & SFX y probado con "🔊 Test & Unlock Audio"' } },
            { id: 'packs', label: { en: 'Active game Character Pack downloaded offline in VS Splash → Style Studio → Packs', es: 'Pack de personajes del juego descargado offline en VS Splash → Style Studio → Packs' } },
            { id: 'trn', label: { en: 'Start.gg / Challonge connected, Sync Data verified, and "🚀 Load Into Overlays" tested', es: 'Start.gg / Challonge conectado, Sync Data verificado y "🚀 Cargar a OBS" comprobado' } }
          ]
        }
      ]
    },

    /* =====================================================================
       1. SCOREBARS WORKSPACE
       ===================================================================== */
    {
      id: 'scorebars',
      icon: '🎛',
      shortTitle: { en: 'Scorebars', es: 'Scorebars' },
      badge: { en: 'TAB 1 · LIVE MATCH HUD', es: 'PESTAÑA 1 · MARCADOR EN DIRECTO' },
      title: { en: 'Scorebars — Complete Broadcast Guide', es: 'Scorebars — Guía Completa del Marcador' },
      summary: {
        en: 'Master all 92 Scorebar designs across 7 fighting game families (including 7 Fatal Fury: CotW designs), interactive direct canvas editing, Team Battle real-time plaque, Style Studio (6 categories), My Presets & Broadcast Packs, Casters & Event Bar, OBS-safe Audio & SFX, Players DB, and OBS/LAN Remote Control.',
        es: 'Domina los 92 diseños de Scorebars en 7 juegos (incluyendo 7 diseños de Fatal Fury: CotW), la edición directa en la vista previa, la placa Team Battle en tiempo real, Style Studio (6 categorías), My Presets y Packs, Casters & Event, Audio & SFX seguro para OBS, base de datos de Players y control remoto OBS/LAN.'
      },
      topics: [
        {
          id: 'sb-designs',
          icon: '🎨',
          shortTitle: { en: 'Scorebar Designs', es: 'Scorebar Designs' },
          title: { en: 'Scorebar Designs Library (92 Designs · 7 Game Profiles + 🎨 Custom)', es: 'Biblioteca de Scorebar Designs (92 diseños · 7 juegos + 🎨 Custom)' },
          what: {
            en: 'A scrollable right-side library of 92 built-in HUD-calibrated broadcast scorebars spanning Tekken 8, Street Fighter 6, 2XKO, Fatal Fury: CotW, Super Smash Bros. Ultimate, Avatar Legends, Mortal Kombat 1, and Universal FGC styles — plus your own Custom Scorebars from Overlay Studio.',
            es: 'Biblioteca lateral derecha con 92 marcadores calibrados para HUD real de Tekken 8, Street Fighter 6, 2XKO, Fatal Fury: CotW, Super Smash Bros. Ultimate, Avatar Legends, Mortal Kombat 1 y estilos FGC universales — además de tus propios marcadores Custom creados en Overlay Studio.'
          },
          purpose: {
            en: 'Lets you match the exact in-game lifebar geometry and visual energy of the game on stream in one click, without manually aligning boxes over health bars.',
            es: 'Permite encajar la geometría exacta sobre las barras de vida del juego que estás emitiendo en 1 clic, sin tapar indicadores críticos del juego.'
          },
          steps: {
            en: [
              'Use the Game dropdown (Tekken 8, SF6, 2XKO, CotW, Smash, Avatar, MK1, Universal) or type keywords in the Search box.',
              'Filter by category chips: All, 🎨 Custom, ★ My Presets, 👤 1v1, 👥 2v2 / Doubles, ⚡ Blades, Characters, or Minimal.',
              'Click any built-in or Custom design card to apply its saved factory layout, typography, and colors immediately to both Preview and OBS (re-clicking an active card cleanly restores its saved baseline).',
              'Collapse the sidebar with "✕" on small screens or OBS Docks — it automatically moves into a "🎨 Designs" tab.'
            ],
            es: [
              'Usa el selector de Juego (Tekken 8, SF6, 2XKO, CotW, Smash, Avatar, MK1, Universal) o escribe palabras clave en el buscador.',
              'Filtra por categoría: Todos, 🎨 Custom, ★ Mis Presets, 👤 1v1, 👥 2v2 / Dobles, ⚡ Hojas, Personajes o Minimal.',
              'Haz clic en cualquier tarjeta (nativa o Custom) para aplicar al instante su diseño, tipografía y colores base en Preview y OBS (volver a pulsar la tarjeta activa restaura sus valores guardados).',
              'En pantallas pequeñas o OBS Dock puedes cerrar la barra lateral con "✕": pasará automáticamente a una pestaña "🎨 Diseños".'
            ]
          },
          modifies: {
            en: 'Changes state.theme and applies the design factory defaults (geometry, HUD profile, default colors, fonts, and layout mode 1v1 vs 2v2). Never deletes player names or scores.',
            es: 'Cambia state.theme y carga los ajustes base del diseño (geometría, perfil HUD, colores, fuentes y modo 1v1 o 2v2). Nunca borra nombres ni puntuaciones.'
          },
          when: {
            en: 'Example: Switching from Tekken 8 Singles to 2XKO Duos — select "2XKO" and filter "👥 2v2 / Doubles" so partner slots and dual health-bar clearance activate automatically.',
            es: 'Ejemplo: Al pasar de Tekken 8 Singles a 2XKO Dobles, filtra "2XKO" + "👥 2v2 / Dobles" para activar los huecos de compañero y el margen superior del HUD de 2XKO.'
          },
          tips: {
            en: [
              'Choose "Characters" designs when you want character portraits embedded in the HUD; choose "Minimal" when the game already has a busy top HUD.',
              'Before trying a brand-new official design after heavy customization, click "💾 Save" at the top of the sidebar to keep your look in ★ My Presets.'
            ],
            es: [
              'Elige diseños de categoría "Personajes" si quieres retratos integrados en el marcador, o "Minimal" si el juego ya tiene mucha información arriba.',
              'Antes de probar otro diseño oficial tras personalizar mucho el tuyo, pulsa "💾 Guardar" arriba de la barra lateral para conservar tu estilo en ★ Mis Presets.'
            ]
          }
        },
        {
          id: 'sb-preview',
          icon: '👁️',
          shortTitle: { en: 'Live Preview', es: 'Vista Previa' },
          title: { en: 'Interactive Preview & Direct Canvas Controls', es: 'Vista Previa Interactiva y Controles Directos' },
          what: {
            en: 'A live 16:9 broadcast monitor embedding index.html?preview=1 over selectable real gameplay screenshots (Tekken 8, SF6, 2XKO, Smash, etc.) so you can check HUD alignment before going live.',
            es: 'Monitor interactivo 16:9 que incrusta index.html?preview=1 sobre capturas reales de juegos (Tekken 8, SF6, 2XKO, Smash, etc.) para comprobar el encaje sobre el HUD.'
          },
          purpose: {
            en: 'Lets you click any element on the scorebar to jump straight to its controls, or drag and resize wings, center plate, Event Bar, and Casters directly on screen.',
            es: 'Te permite hacer clic en cualquier elemento del marcador para saltar a sus ajustes, o arrastrar y redimensionar placas, centro, Barra de Evento y Comentaristas directamente.'
          },
          controls: [
            { name: 'Background selector (Tekken 8 / SF6 / ...)', desc: { en: 'Panel-only gameplay mockup behind the transparent scorebar to verify lifebar clearance (never appears in OBS!).', es: 'Fondo de prueba solo en el panel para comprobar si tapas barras de vida (¡nunca sale en OBS!).' } },
            { name: '🎯 Edit', desc: { en: 'Enables click-to-inspect: clicking P1, P2, Round, Flags, Event Bar, or Casters opens its matching Style Studio or tab panel.', es: 'Activa clic-para-inspeccionar: pulsar J1, J2, Ronda, Banderas, Barra Evento o Comentaristas salta directo a su panel.' } },
            { name: '✋ Drag', desc: { en: 'Lets you drag whole groups (P1 Wing, P2 Wing, Center, Event Bar, Casters) directly on the 16:9 stage — works identically on both built-in presets and Custom Scorebars! Double-click any group to reset to (0, 0).', es: 'Permite arrastrar bloques completos (Ala J1, Ala J2, Centro, Barra Evento, Comentaristas) sobre el lienzo 16:9 — funciona igual tanto en presets nativos como en marcadores Custom. Doble clic en un grupo lo devuelve a (0, 0).' } },
            { name: '⇄ Mirror', desc: { en: 'Mirrors P1 and P2 horizontal drags/widths symmetrically so both sides stay perfectly balanced.', es: 'Refleja simétricamente los movimientos y anchos entre J1 y J2 para mantener equilibrio perfecto.' } },
            { name: '↺ (Reset Positions)', desc: { en: 'Resets custom dragged offsets and widths back to the active design factory layout.', es: 'Devuelve las posiciones arrastradas y anchos personalizados al diseño original.' } },
            { name: '📐 Guides & 🔍 HUD', desc: { en: 'Guides draws broadcast safe-area alignment rulers; HUD zooms/crops the monitor tightly onto the top scorebar.', es: 'Guías muestra reglas de alineación y áreas seguras; HUD hace zoom al área del marcador para ajustes finos.' } },
            { name: '📌 Pin & ⬇ PNG', desc: { en: 'Pin keeps the preview sticky while scrolling controls; ⬇ PNG exports a 1920×1080 transparent PNG snapshot.', es: 'Fijar deja la preview pegada arriba al hacer scroll; ⬇ PNG descarga una captura transparente en 1920×1080.' } }
          ],
          modifies: {
            en: 'Scorebar preview edits (scores, names, Style Studio, drag offsets) sync immediately to /api/state and your live OBS Scorebar source. Mockup background, Guides, HUD zoom, and Pin are local panel helpers only.',
            es: 'Las ediciones del marcador (puntos, nombres, Style Studio, posiciones arrastradas) se reflejan al instante en /api/state y en tu Scorebar de OBS. El fondo de juego, Guías, HUD y Fijar son solo visuales del panel.'
          },
          when: {
            en: 'Use before going live to calibrate the scorebar over your exact game screenshot, and toggle "👁 Overlay ON/OFF" in the top bar if you want to hide the OBS overlay while repositioning.',
            es: 'Úsalo antes del directo para calibrar el marcador sobre el juego real; si necesitas retocar algo en medio de un directo, apaga temporalmente "👁 Overlay ACTIVO" arriba.'
          }
        },
        {
          id: 'sb-style-colors',
          icon: '🎨',
          shortTitle: { en: 'Style: Colors & Surface', es: 'Style: Colores y Superficie' },
          title: { en: 'Style Studio — Colors & Surface', es: 'Style Studio — Colores y Superficie' },
          badge: { en: 'STYLE STUDIO', es: 'STYLE STUDIO' },
          what: {
            en: 'The visual surface & palette engine of Scorebars: controls surface material, gradient angle, glass blur/opacity, and individual colors for Plate Surface, P1, P2, Center, Text, and Sponsors.',
            es: 'El motor de materiales y paleta de Scorebars: controla el tipo de superficie, ángulo de degradado, desenfoque cristal, opacidad y colores independientes de Placa, J1, J2, Centro, Texto y Sponsors.'
          },
          purpose: {
            en: 'Re-skins any of the 92 built-in designs — or your own Custom Scorebars — to match your tournament branding (royal blue & gold, cyber magenta, clean light frosted glass, etc.) without editing CSS.',
            es: 'Re-estiliza cualquiera de los 92 diseños nativos — o tus propios marcadores Custom — con la identidad visual de tu torneo (azul/oro, neón, cristal esmerilado...) sin tocar una sola línea de CSS.'
          },
          steps: {
            en: [
              'Check "Enable Custom Colors & Surface" so your custom palette overrides the active design defaults.',
              'Pick a Surface mode: Gradient, Solid, Frosted Glass, Metallic, or Theme BG (keeps original background while letting you recolor accents).',
              'Click a 1-click Quick Gradient Palette or customize Color A / Color B, Angle (0°–360°), Glass Blur, Border Opacity, and Surface Opacity.',
              'Fine-tune P1 & P2 accent pairs, Center Plate colors, Name Text, and Sponsor Tag color.'
            ],
            es: [
              'Marca "Activar Colores y Superficie Personalizados" para que tu paleta sustituya los colores base del diseño.',
              'Elige el modo de Superficie: Degradado, Sólido, Cristal Esmerilado, Metálico o Fondo del Tema.',
              'Elige una paleta rápida en 1 clic o ajusta Color A / Color B, Ángulo (0°–360°), Desenfoque Cristal, Borde y Opacidad.',
              'Ajusta por separado los acentos de J1 y J2, colores del Centro, Texto principal y color de Sponsor/Tag.'
            ]
          },
          modifies: {
            en: 'Updates state.style color, gradient, glass, and opacity variables across the entire Scorebar wings, center plate, and text layers.',
            es: 'Modifica las variables de color, degradado, cristal y opacidad en state.style afectando alas J1/J2, bloque central y textos del Scorebar.'
          },
          tips: {
            en: [
              'Use "⇄ Flip" on Plate Surface or "⇄ Swap P1/P2 Colors" to quickly invert palettes.',
              'Unchecking "Enable Custom Colors & Surface" restores the design original palette cleanly without deleting your saved color picks.',
              'Using a Custom Scorebar? The "🎨 Live Custom Piece Colors" bar lets you tint individual pieces independently (even on top of a Gradient/Solid palette!), clear single pieces with ✕, or click "💾 Save to Custom" to bake your live look permanently!'
            ],
            es: [
              'Usa "⇄ Invertir" en la superficie o "⇄ Intercambiar colores J1/J2" para probar combinaciones al instante.',
              'Desmarcar "Activar Colores Personalizados" vuelve al tema original sin borrar los colores que habías elegido.',
              '¿Usas un marcador Custom? En la barra "🎨 Colores en Vivo de las Piezas" puedes teñir cada pieza suelta sin afectar a las demás (¡incluso sobre un degradado de Style Studio!), limpiar una pieza con ✕ o pulsar "💾 Guardar en Custom" para fijar el cambio para siempre.'
            ]
          }
        },
        {
          id: 'sb-style-fonts',
          icon: '🔤',
          shortTitle: { en: 'Style: Fonts', es: 'Style: Fuentes' },
          title: { en: 'Style Studio — Fonts & Custom PC Fonts', es: 'Style Studio — Tipografías y Fuentes Locales del PC' },
          badge: { en: 'STYLE STUDIO', es: 'STYLE STUDIO' },
          what: {
            en: 'Controls player/round Name Font, Score Numeral Font, Font Scale, Letter Spacing, Uppercase, Italic, Score Slant, Text Shadow, and lets you upload or pick local PC fonts.',
            es: 'Controla la fuente de Nombres/Ronda, la fuente de Números del marcador, Escala, Espaciado, Mayúsculas, Cursiva, Inclinación de puntos, Sombra y carga de fuentes locales del PC.'
          },
          purpose: {
            en: 'Ensures long tags remain legible on 720p/1080p streams and lets tournaments use their official custom .TTF/.OTF/.WOFF2 brand typeface across Scorebars, VS Splash, Brackets, and Results.',
            es: 'Garantiza legibilidad en streams 720p/1080p y permite cargar la tipografía oficial (.TTF/.OTF/.WOFF2) de tu torneo para usarla en Scorebars, VS Splash, Brackets y Results.'
          },
          steps: {
            en: [
              'Pick separate fonts for Names and Scores, then tune Font Scale and Letter Spacing.',
              'Toggle Uppercase, Italic, Score Slant, and Text Shadow depth.',
              'To add your own font: click "⬆ Upload Font" (.ttf/.otf/.woff2) to install it into data/fonts/ (works on OBS + LAN devices automatically), or use "💻 Local PC Font" for fonts installed on Windows.'
            ],
            es: [
              'Elige tipografías separadas para Nombres y Puntuación, y ajusta Escala y Espaciado entre letras.',
              'Activa o desactiva Mayúsculas, Cursiva, Inclinación de números y nivel de Sombra de texto.',
              'Para usar tu fuente oficial: pulsa "⬆ Subir Fuente" (.ttf/.otf/.woff2) para guardarla en data/fonts/ (funciona en OBS y móviles en LAN), o elige una fuente instalada en tu PC.'
            ]
          },
          modifies: {
            en: 'Name Font, Scale, Tracking, Uppercase, and Italic modify Player Names, Sponsors, and Round labels. Score Font and Score Slant modify numeric score blocks. Uploaded PC fonts become globally available across all 4 visual studios.',
            es: 'Fuente de nombres, escala, espaciado y cursiva afectan a Jugadores, Tags y Ronda. Fuente/Inclinación de marcador afectan a los dígitos. Las fuentes subidas quedan disponibles en los 4 estudios visuales.'
          }
        },
        {
          id: 'sb-style-shape',
          icon: '📐',
          shortTitle: { en: 'Style: Shape & HUD', es: 'Style: Forma y HUD' },
          title: { en: 'Style Studio — Shape, HUD Geometry, Center Plate, Flags & Match Point', es: 'Style Studio — Forma, Geometría HUD, Placa Central, Banderas y Match Point' },
          badge: { en: 'STYLE STUDIO', es: 'STYLE STUDIO' },
          what: {
            en: 'Precision structural studio controlling overall Scorebar layout, wing shape, outer blade slant, score block placement, center round plate dimensions/style, 6 Flag Integration styles, Match Point badge, and Smash-specific layout controls.',
            es: 'Estudio estructural de precisión: controla distribución, forma de alas, corte exterior, posición del marcador, dimensiones/estilo de la placa central, 6 estilos de integración de banderas, insignia Match Point y opciones específicas de Smash.'
          },
          purpose: {
            en: 'Adapts any scorebar to fit custom overlays, player cams, or different game HUDs down to the pixel.',
            es: 'Adapta cualquier marcador al milímetro para encajar con cámaras de jugadores, patrocinadores o HUDs concretos.'
          },
          controls: [
            { name: 'Global HUD Geometry', desc: { en: 'Layout, Shape, Outer Blade, Score Pos, Border Style, ISO Country Code, Scale, Y Offset, Wing Spread, Bar Height, Blade Slant, and Global Opacity.', es: 'Distribución, Forma, Corte Exterior, Posición Puntos, Borde, Código ISO, Escala, Posición Y, Separación Alas, Altura, Inclinación y Opacidad.' } },
            { name: 'Center Plate Studio', desc: { en: 'Dedicated Scale, Font Size, Width, Height, Padding, X/Y Offsets, Style, Radius, Border, Glow, Layout, and Custom Center Colors.', es: 'Escala, tamaño de fuente, ancho, alto, márgenes, posición X/Y, estilo, radio, borde, brillo, distribución y colores propios del bloque central.' } },
            { name: 'Flag Integration Styles (6 Modes)', desc: { en: 'Switch how country & regional flags sit in the wing (e.g. clean badge, full-height slash, fade background) + Flag Fit.', es: 'Cambia cómo se integran las banderas de país y región en las alas (insignia, barra inclinada, fondo difuminado, etc.) y su encaje.' } },
            { name: 'Match Point Indicator', desc: { en: 'Choose badge Style, Color, and custom Label (e.g. MATCH POINT / GAME POINT) shown automatically when a player is 1 point from winning.', es: 'Elige Estilo, Color y Etiqueta del aviso Match Point que aparece automáticamente cuando un jugador está a 1 punto de ganar.' } },
            { name: 'Super Smash Layout (Smash designs)', desc: { en: 'Flag Position, Logo Mode, and Info Position tailored for Super Smash Bros. Ultimate lower/upper plates.', es: 'Posición de banderas, modo de logo y posición de info adaptados a diseños de Super Smash Bros. Ultimate.' } }
          ],
          modifies: {
            en: 'Modifies geometric CSS custom properties and layout flags inside state.style and state.centerPlate for the live Scorebar.',
            es: 'Modifica variables geométricas CSS y opciones de diseño en state.style y state.centerPlate del Scorebar en vivo.'
          }
        },
        {
          id: 'sb-style-flagfade',
          icon: '🌊',
          shortTitle: { en: 'Style: Flag Fade', es: 'Style: Flag Fade' },
          title: { en: 'Style Studio — Flag Fade Studio', es: 'Style Studio — Estudio de Difuminado de Banderas (Flag Fade)' },
          badge: { en: 'STYLE STUDIO', es: 'STYLE STUDIO' },
          what: {
            en: 'A dedicated visual editor with its own live P1/P2 mini-preview for controlling how background flags blend into the player wings.',
            es: 'Editor dedicado con su propia mini-vista previa J1/J2 para controlar cómo se funden las banderas de fondo dentro de las alas del marcador.'
          },
          purpose: {
            en: 'Prevents bright flags (like white or yellow stripes) from reducing player name legibility by letting you sculpt exact solid hold, fade-in, fade-out, opacity, blur, and crest framing.',
            es: 'Evita que banderas muy claras resten contraste al nombre del jugador permitiéndote esculpir la zona sólida, entrada, salida, opacidad, desenfoque y encuadre del escudo.'
          },
          steps: {
            en: [
              'First ensure Flag Integration Style (in Shape & HUD) uses a Flag Fade / background flag mode — the status pill at the top tells you immediately if Flag Fade is active.',
              'Pick Fade Direction & Mode and Easing Curve (linear, smooth, dramatic).',
              'Adjust Solid Hold, Fade-Out, and Fade-In envelope sliders while watching the live P1/P2 wings preview.',
              'Fine-tune Flag Framing, Crest Alignment, Zoom, Blur, and Color Blend.'
            ],
            es: [
              'Comprueba primero que el Estilo de Bandera (en Shape & HUD) esté en modo difuminado/fondo: el indicador superior te avisa al instante si está activo.',
              'Elige la Dirección/Modo de difuminado y la Curva de transición.',
              'Ajusta Zona Sólida, Difuminado de Salida y Entrada mientras ves el cambio en tiempo real en la mini-preview J1/J2.',
              'Termina de afinar Encuadre, Alineación del escudo, Zoom, Desenfoque y Mezcla de color.'
            ]
          },
          modifies: {
            en: 'Adjusts CSS mask gradients, blend modes, opacity, and background positioning specifically on the Scorebar flag layers.',
            es: 'Ajusta las máscaras CSS de degradado, modos de fusión, opacidad y encuadre exclusivamente en la capa de banderas del Scorebar.'
          }
        },
        {
          id: 'sb-style-fx',
          icon: '✨',
          shortTitle: { en: 'Style: FX & Entry', es: 'Style: FX y Entrada' },
          title: { en: 'Style Studio — FX, Surface Texture, Score Pop & OBS Scene Entry', es: 'Style Studio — Efectos, Textura, Animación de Punto y Entrada OBS' },
          badge: { en: 'STYLE STUDIO', es: 'STYLE STUDIO' },
          what: {
            en: 'Configures automatic OBS Scene Entry choreography (animation, delay, duration), stackable Visual FX (Glow, Sheen, Animated Border), Surface Textures, and "+1 Point" Score Pop animations.',
            es: 'Configura la coreografía automática de entrada en escenas de OBS (animación, retraso, duración), efectos apilables (Brillo, Reflejo, Borde Animado), Textura de superficie y animación de "+1 Punto".'
          },
          purpose: {
            en: 'Gives your stream broadcast polish — synchronizing scorebar entry with OBS Stinger transitions and making every point feel impactful.',
            es: 'Aporta acabado televisivo al directo: sincroniza la aparición del marcador con tu Stinger de OBS y hace que cada punto tenga impacto visual.'
          },
          controls: [
            { name: 'Scene Transition Zone', desc: { en: 'Entry animation style, Entry Delay (ms — match your OBS Stinger cut point!), duration, and "▶ Test Entry" button.', es: 'Tipo de entrada, Retraso en ms (ajústalo al corte de tu Stinger de OBS), duración y botón de prueba.' } },
            { name: 'Visual FX (Stackable)', desc: { en: 'Glow intensity, animated metallic Sheen sweep, and Animated Border effect.', es: 'Intensidad de brillo (Glow), destello diagonal (Sheen) y borde animado.' } },
            { name: 'Surface Texture', desc: { en: 'Subtle carbon/grid/halftone/scanline overlays over the plate material.', es: 'Texturas sutiles (carbono, rejilla, trama, scanlines) sobre la placa.' } },
            { name: 'Score Pop Animation (+1 Point)', desc: { en: 'Elastic Pop + Flash, 3D Flip, Vertical Slot Roll, Shockwave Ring, or Instant + Duration slider and "▶ Test" button.', es: 'Elastic Pop, Giro 3D, Ruleta Vertical, Onda de Choque o Instantáneo + duración y botón "▶ Probar".' } }
          ],
          warnings: {
            en: [
              'Not all 87 designs display every texture or border effect identically — ultra-minimal or transparent blade designs intentionally keep borders subtle.'
            ],
            es: [
              'No todos los 87 diseños muestran las texturas o bordes con la misma intensidad: los diseños minimalistas o transparentes mantienen los bordes discretos a propósito.'
            ]
          }
        },
        {
          id: 'sb-presets',
          icon: '💾',
          shortTitle: { en: 'My Presets & Packs', es: 'My Presets y Packs' },
          title: { en: 'My Presets & Combined Tournament Broadcast Packs', es: 'My Presets y Packs de Retransmisión de Torneo' },
          what: {
            en: 'Two connected preset tools: Scorebars → Style Studio → 💾 My Presets (for single Scorebar presets + JSON Export/Import) and the top header "📦 My Presets" modal (for single-module presets AND combined Tournament Broadcast Packs across Scorebar, VS Splash, Brackets, and Results).',
            es: 'Dos herramientas conectadas: Scorebars → Style Studio → 💾 Mis Presets (para presets de Scorebar + Exportar/Importar JSON) y el botón superior "📦 Mis Presets" (para presets individuales Y Packs Completos que guardan Scorebar + VS + Brackets + Results).'
          },
          purpose: {
            en: 'Preserves your custom colors, fonts, geometry, FX, and dragged positions so you can switch tournaments or games in 1 click without rebuilding anything.',
            es: 'Conserva tus colores, fuentes, geometría, efectos y posiciones arrastradas para cambiar de torneo o juego en 1 clic sin rehacer nada.'
          },
          steps: {
            en: [
              'To save a Scorebar style: open Style Studio → 💾 My Presets (or click "💾 Save" in the Designs sidebar), enter a name, and click "💾 Save Current Style".',
              'To save a full Tournament Pack: click "📦 My Presets" in the top header, select which modules to include (Scorebar, VS, Brackets, Results), name your pack, and click "💾 Save Pack".',
              'To share or back up: use "⬇ Export JSON" and "⬆ Import JSON" (available both in Style Studio → My Presets and the Packs modal).',
              'To load later: click any card under "★ My Presets" in the sidebar or inside the modal. Loading a preset NEVER overwrites live player names, scores, or bracket results.'
            ],
            es: [
              'Para guardar un Scorebar: ve a Style Studio → 💾 Mis Presets (o pulsa "💾 Guardar" en la barra de Diseños), escribe un nombre y pulsa "💾 Guardar Estilo Actual".',
              'Para guardar un Pack completo de Torneo: pulsa "📦 Mis Presets" arriba, marca los módulos a incluir (Scorebar, VS, Brackets, Results), pon nombre y pulsa "💾 Guardar Pack".',
              'Para compartir o hacer copia de seguridad: usa "⬇ Exportar JSON" y "⬆ Importar JSON" (disponibles en ambos sitios).',
              'Para cargarlo después: haz clic en cualquier tarjeta en "★ Mis Presets". Aplicar un preset NUNCA borra jugadores, puntos ni resultados del bracket.'
            ]
          },
          warnings: {
            en: [
              'Selecting an official design from the Designs library replaces your current unsaved visual overrides with that design’s defaults — always save to My Presets first if you want to keep your custom tweaks.',
              'In-place preset renaming is not implemented yet: to rename a preset, apply it, save it under the new name, and delete the old entry.'
            ],
            es: [
              'Elegir un diseño oficial de la biblioteca sustituye tus ajustes visuales sin guardar por los valores base de ese diseño: guarda antes en Mis Presets si quieres conservar tu personalización.',
              'Renombrar un preset directamente en su tarjeta aún no está implementado: para renombrarlo, cárgalo, guárdalo con el nombre nuevo y borra el anterior.'
            ]
          }
        },
        {
          id: 'sb-casters',
          icon: '🎙',
          shortTitle: { en: 'Casters & Event', es: 'Casters & Event' },
          title: { en: 'Casters & Event Bar Studio (Lower Thirds)', es: 'Estudio de Comentaristas y Barra de Evento' },
          what: {
            en: 'An operational + branding tab inside Scorebars that renders an adaptive Event Bar (Tournament Title, Subtitle, Ticker, Event Logo) and a Commentators nameplate (up to 3 casters with Name, @Handle, and Role) inside the same "/" OBS Browser Source.',
            es: 'Pestaña operativa y de branding dentro de Scorebars que muestra la Barra de Evento (Título, Subtítulo, Ticker, Logo del Evento) y el rótulo de Comentaristas (hasta 3 casters con Nombre, @Usuario y Rol) dentro de la misma fuente "/" de OBS.'
          },
          purpose: {
            en: 'Displays event branding and caster credits cleanly with automatic anti-overlap logic so the Event Bar and Commentators never collide with each other or with lower-mounted Smash scorebars.',
            es: 'Muestra la marca del torneo y los créditos de casters con sistema anti-solapamiento automático para que nunca choquen entre sí ni con marcadores inferiores de Smash.'
          },
          steps: {
            en: [
              'Toggle Event Bar and/or Commentators visibility using the top switches (or "Bottom Bar" / "Casters" checkboxes in the Match Cockpit).',
              'Fill Event Title, Subtitle, Ticker, and pick/auto-sync the Event Logo via "🎨 Choose Logo" (Event Logo Studio).',
              'Enter up to 3 Commentators (Name, @Handle, Role), choose separator and microphone icon, and click "Test Both" to preview entry transitions.'
            ],
            es: [
              'Activa la visibilidad de Barra de Evento y/o Comentaristas desde los interruptores superiores (o desde el panel de Ronda).',
              'Rellena Título, Subtítulo, Ticker y elige o sincroniza el Logo del Evento con "🎨 Elegir Logo" (Event Logo Studio).',
              'Añade hasta 3 Comentaristas (Nombre, @Usuario, Rol), elige separador e icono, y pulsa el botón de prueba para ver su animación de entrada.'
            ]
          },
          modifies: {
            en: 'Updates state.eventBar and state.commentators rendered on index.html (Scorebar Browser Source).',
            es: 'Actualiza state.eventBar y state.commentators renderizados dentro de index.html (la fuente del Scorebar).'
          }
        },
        {
          id: 'sb-audio-sfx',
          icon: '🔊',
          shortTitle: { en: 'Audio & SFX', es: 'Audio & SFX' },
          title: { en: 'Broadcast Audio & Custom SFX Engine (OBS-Safe)', es: 'Motor de Audio y SFX Personalizados (Seguro para OBS)' },
          diagram: 'audioRoutingDiagram',
          what: {
            en: 'A complete zero-dependency broadcast sound engine with 16 built-in fighting-game SFX, custom audio file uploads (MP3/WAV/OGG/M4A/WEBM up to 6 MB in data/sfx/), 8 automatic event triggers, a live Soundboard, 5 one-click Sound Packs, per-preset overrides, and per-player signature SFX.',
            es: 'Motor de sonido de retransmisión con 16 SFX integrados de fighting games, subida de audios propios (MP3/WAV/OGG/M4A/WEBM hasta 6 MB en data/sfx/), 8 eventos automáticos, Soundboard en vivo, 5 packs en 1 clic, perfiles por preset y sonidos firma por jugador.'
          },
          purpose: {
            en: 'Triggers crisp sound effects on score updates, Match Point, Victory, Round changes, VS Splash, and Results reveals with strict server deduplication so OBS never plays double echo or ghost sounds on reload.',
            es: 'Dispara efectos de sonido en puntos, Match Point, Victoria, cambio de ronda, VS Splash y Results con deduplicación en servidor para evitar ecos dobles o sonidos fantasma al recargar OBS.'
          },
          controls: [
            { name: 'Master Audio & Routing', desc: { en: 'Enable SFX, Live Mute, Master Volume, Mute inside Panel Previews, Anti-Spam Cooldown (ms), and 3 OBS Routing Modes (Smart Per-Overlay / Single Source / Dedicated Hub /audio.html).', es: 'Activar SFX, Silenciar en vivo, Volumen Maestro, Silenciar en Previews del Panel, Cooldown anti-spam (ms) y 3 modos de enrutamiento OBS.' } },
            { name: 'Quick Live Soundboard', desc: { en: 'Click any pad to fire live in OBS; Shift+Click to audition locally in your browser without playing on stream.', es: 'Clic normal dispara en directo en OBS; Shift+Clic lo prueba solo en tu navegador sin salir al stream.' } },
            { name: '8 Automatic Event Triggers', desc: { en: 'Point Scored, Score Undo/Reset, Match Point, Match Start, Victory, Round Change, VS Splash, and Results Reveal — each with ▶ local preview & 📡 live OBS test.', es: 'Punto, Restar/Reset, Match Point, Inicio de Combate, Victoria, Cambio de Ronda, VS Splash y Results — cada uno con prueba local ▶ y en vivo 📡.' } },
            { name: 'Custom SFX Library', desc: { en: 'Drag & drop or upload custom audio clips stored persistently in data/sfx/.', es: 'Arrastra o sube clips de audio propios guardados de forma persistente en data/sfx/.' } },
            { name: 'Per-Preset & Per-Player Priority', desc: { en: 'Bind custom sound packs to specific Scorebar presets or individual players. Priority order: Player Name > Slot P1/P2 > Active Preset > Global.', es: 'Asigna packs de sonido a presets concretos o a jugadores concretos. Prioridad: Nombre del Jugador > Hueco J1/J2 > Preset Activo > Global.' } }
          ],
          warnings: {
            en: [
              'Browser autoplay policy: click "🔊 Test & Unlock Audio" once if you want to audition sounds inside the Control Panel. In OBS Studio, always enable "Control audio via OBS" on the Browser Source properties so OBS Audio Mixer receives the audio.',
              'If you keep Scorebar, VS, and Results open simultaneously and want one single mixer fader across all scenes, set Routing to "Dedicated OBS Audio Hub" and add http://localhost:8787/audio.html.'
            ],
            es: [
              'Política de autoplay del navegador: pulsa "🔊 Test & Unlock Audio" una vez si quieres preescuchar sonidos en el Panel. En OBS Studio marca siempre "Controlar audio vía OBS" en la fuente para verla en el Mezclador.',
              'Si usas varias escenas y prefieres un único deslizador de SFX para todo el stream, cambia el enrutamiento a "Dedicated OBS Audio Hub" y añade http://localhost:8787/audio.html.'
            ]
          }
        },
        {
          id: 'sb-players',
          icon: '👥',
          shortTitle: { en: 'Players & Match Cockpit', es: 'Players y Cabina' },
          title: { en: 'Match Cockpit & Saved Players Database', es: 'Cabina de Combate y Base de Datos de Jugadores' },
          what: {
            en: 'The live match input panels (P1 Left, Center Round Control, P2 Right) plus the Saved Players tab (#tab-players) and Synced Match Picker Drawer.',
            es: 'Los paneles de control del combate en vivo (J1 Izquierda, Control de Ronda Central, J2 Derecha), la pestaña Jugadores guardados (#tab-players) y el desplegable de Combate Sincronizado.'
          },
          purpose: {
            en: 'Separates manual quick entry from tournament-synced data so you can run either casual locals by hand or synced Start.gg/Challonge matches in 1 click.',
            es: 'Separa la edición manual rápida de los datos sincronizados del torneo para que puedas llevar tanto un torneo local a mano como sets sincronizados de Start.gg/Challonge en 1 clic.'
          },
          controls: [
            { name: 'P1 / P2 Cockpit Fields', desc: { en: 'Sponsor/Tag, Name, Quick Player Picker, 💾 Save to DB, Country Flag (252) & Region/State (3,148), Bracket [W]/[L], Main & Secondary Character, Costume/Variant, Seed #, Pronouns, @Handle, Profile Avatar upload, +1/-1 Score, plus 2v2 Partner fields on Doubles designs.', es: 'Tag/Sponsor, Nombre, Selector rápido, 💾 Guardar en BD, Bandera País (252) y Región (3.148), Bracket [W]/[L], Personaje principal/secundario, Variante, Seed #, Pronombres, @Usuario, Foto de perfil, +1/-1 Puntos y campos de compañero en diseños 2v2.' } },
            { name: 'Center Round & Visibility Toggles', desc: { en: 'Round label, Format (FT2/FT3/FT5/BO3/BO5), ⇄ Swap Sides, ↺ Reset Scores, Smash Stage picker, and visibility checkboxes for Format, Match Point, Characters, Stocks, Variant, Seed, Pronouns, Stage, Meta Strip, Event Bar, and Casters.', es: 'Ronda, Formato (FT2/FT3/FT5/BO3/BO5), ⇄ Intercambiar, ↺ Reset Marcador, Escenario Smash e interruptores de visibilidad para Formato, Match Point, Personajes, Vidas, Seed, Pronombres, Barra Evento y Casters.' } },
            { name: 'Synced Match Drawer + ⏮ Prev / ⏭ Next', desc: { en: 'Visual match card picker (Stream / Open / Completed / All + Search) loading sets directly from Start.gg, Challonge, or Demo without touching visual styles. ⏮ Prev restores your previous set and score if you advanced by mistake.', es: 'Desplegable visual de tarjetas (Stream / Pendientes / Completados / Todos + Buscador) que carga sets de Start.gg, Challonge o Demo sin tocar tus estilos. ⏮ Anterior recupera el combate y marcador previos si avanzaste por error.' } },
            { name: 'Players Tab (Saved DB)', desc: { en: 'Lists every player saved via 💾 or bulk-imported from Tournaments. Click P1 or P2 on any row to auto-fill name, sponsor, flags, and character.', es: 'Lista todos los jugadores guardados con 💾 o importados desde Torneos. Pulsa J1 o J2 en cualquier fila para rellenar nombre, tag, banderas y personaje.' } }
          ],
          modifies: {
            en: 'Modifies state.p1, state.p2, state.round, state.format, and display toggles. Manual edits are always allowed even when a tournament set is linked.',
            es: 'Modifica state.p1, state.p2, state.round, state.format e interruptores visuales. Siempre puedes editar cualquier campo a mano aunque el combate venga sincronizado.'
          }
        },
        {
          id: 'sb-team-battle',
          icon: '🛡️',
          shortTitle: { en: 'Team Battle Mode', es: 'Modo Team Battle' },
          title: { en: 'Team Battle Mode in Scorebars (Collective + Individual Score)', es: 'Modo Team Battle en Scorebars (Marcador Colectivo + Individual)' },
          badge: { en: 'NEW · SHARED MODE', es: 'NUEVO · COMPARTIDO' },
          what: {
            en: 'A dedicated broadcast competition mode for country vs country, region vs region, club, or crew battles. It displays a Collective Team Score banner alongside the active Individual FT Scorebar using a single shared dataset with VS Splash.',
            es: 'Modalidad dedicada para enfrentamientos entre países, regiones/CCAA, clubes o crews. Muestra un banner independiente de Marcador Colectivo junto al Scorebar individual FT compartiendo exactamente los mismos datos con VS Splash.'
          },
          purpose: {
            en: 'Keeps the overall team match count completely separate from the sets of the current FT match — never reset or lose your collective team score when changing players.',
            es: 'Mantiene completamente separados los puntos totales del equipo frente a los sets del FT individual actual, sin perder jamás el marcador global al cambiar de jugadores.'
          },
          steps: {
            en: [
              'Inside ROUND CONTROL, check 🛡️ Team Battle Scoreboard to activate Team Battle LIVE in real time on both your preview and OBS — no separate Publish button needed! Unchecking it hides the plaque cleanly in real time while preserving all team scores and history.',
              'Right below the toggle inside ROUND CONTROL, use the direct +1 / −1 buttons to add or remove team points in 1 click, toggle Team A / Team B Match Point independently in Auto/Manual/Off mode, or click ⚙️ Edit Plaque to jump straight into styling.',
              'In the dedicated bottom tab "🛡️ Team Battle Scoreboard", choose between 6 Broadcast Layouts (Broadcast Dock, Blade Wings, Compact Pill, Split Badges, TV Corner Bug, Minimal Strip), 3 visual harmony modes (Match Active Scorebar / Team Battle Theme / Custom Palette), a 9-Zone relocation map (3×3, defaulting to ⬇ Bottom Center), direct mouse Drag on the 16:9 preview, Custom PC Fonts, colors, and Match Point FX — all updating OBS live in real time.',
              'In the top Team Battle bar, click the big colored +1 / −1 buttons right next to each team score to award or undo team points instantly, pick who is playing (or click ⏭ Next), and keep controlling individual FT points right below in the normal P1 / P2 Scorebar cockpit with zero duplication.'
            ],
            es: [
              'Dentro de ROUND CONTROL, activa la casilla 🛡️ Placa Team Battle para mostrar Team Battle EN DIRECTO y en tiempo real tanto en la preview como en OBS (sin botón extra de Publicar). Desactivarla oculta la placa al instante conservando puntos e historial.',
              'Justo debajo dentro de ROUND CONTROL tienes botones directos +1 / −1 para sumar o restar puntos al equipo en 1 clic, el Match Point de cada equipo (Auto / Manual / Off) y ⚙️ Editar Placa.',
              'En la pestaña dedicada inferior "🛡️ Placa Team Battle" elige entre 6 Arquitecturas Broadcast (Barra Broadcast, Alas Biseladas, Cápsula, Placas Separadas, Esquina TV, Cinta Minimal), 3 modos de armonía visual (Igualar al Scorebar / Tema Team Battle / Colores Propios), mapa de 9 zonas (3×3, por defecto en ⬇ Inf. Centro), arrastre directo con ratón sobre la preview 16:9, Fuentes del PC, colores y Match Point FX — todo en tiempo real en OBS.',
              'En la barra superior de Team Battle pulsa directamente los botones grandes de color +1 / −1 junto a cada equipo para sumar o quitar puntos al instante, cambia de jugador en pista (con ⏭) y sigue controlando el FT individual abajo en el Marcador J1 / J2 sin controles duplicados.'
            ]
          },
          modifies: {
            en: 'Changes save automatically to data/team-battle.json and stream LIVE to Scorebar & VS Splash OBS Browser Sources in real time.',
            es: 'Todos los cambios se guardan en data/team-battle.json y se envían EN DIRECTO y en tiempo real a los overlays Scorebar y VS Splash de OBS.'
          }
        },
        {
          id: 'sb-obs-lan',
          icon: '📡',
          shortTitle: { en: 'OBS & LAN Remote', es: 'OBS & LAN Remoto' },
          title: { en: 'OBS & Mobile / Tablet LAN Remote Control', es: 'OBS y Control Remoto en Red Local (Móvil / Tablet)' },
          what: {
            en: 'Central dashboard containing all 5 OBS Browser Source URLs, the OBS Custom Dock URL, Keyboard Shortcuts, and an automatic offline QR code pointing to your PC’s local Wi-Fi/LAN IP address (port 8787).',
            es: 'Panel central con las 5 URLs de fuentes OBS, la URL del Dock personalizado, los atajos de teclado y un código QR offline que apunta a la IP local Wi-Fi/LAN de tu PC (puerto 8787).'
          },
          purpose: {
            en: 'Lets a co-organizer, commentator, or bracket runner update scores, swap sides, or load the next set from a phone or tablet on the same Wi-Fi — without touching the stream PC.',
            es: 'Permite que un co-organizador o comentarista actualice puntos, intercambie lados o cargue el siguiente set desde un móvil o tablet en el mismo Wi-Fi, sin tocar el PC del stream.'
          },
          steps: {
            en: [
              'Connect your phone/tablet to the exact same Wi-Fi router / local network as the stream PC.',
              'Open Scorebars → 📡 OBS & LAN and scan the QR code (click "🔍 Enlarge QR" to scan from a distance).',
              'If your PC has multiple network adapters (VPNs like Radmin/Hamachi/WSL are auto-skipped), click an alternate IP chip below the QR if needed.',
              'If the mobile browser times out, click "🛡️ Copy Firewall Fix" and run that one-line Windows PowerShell rule to open TCP port 8787 on your local network.'
            ],
            es: [
              'Conecta tu móvil o tablet exactamente al mismo router Wi-Fi / red local que el PC del stream.',
              'Abre Scorebars → 📡 OBS & LAN y escanea el código QR (pulsa "🔍 Ampliar QR" para escanearlo a distancia).',
              'Si tu PC tiene varios adaptadores de red (las VPN como Radmin/Hamachi/WSL se omiten automáticamente), puedes elegir otra IP en los chips de abajo.',
              'Si el móvil no llega a cargar por el Firewall de Windows, pulsa "🛡️ Copiar solución Firewall" y ejecuta ese comando en PowerShell para abrir el puerto local 8787.'
            ]
          },
          warnings: {
            en: [
              'LAN Remote works strictly on your local network (it never uploads your data to the internet). Public venue Wi-Fi with "AP Isolation / Client Isolation" enabled may block device-to-device traffic — use a dedicated local router or hotspot in venues.'
            ],
            es: [
              'El control remoto LAN funciona únicamente en tu red local (nunca sube datos a internet). En redes públicas de recintos con "Aislamiento de clientes (AP Isolation)" activado, el router puede bloquear conexiones entre dispositivos: en eventos presenciales conviene usar un router local propio.'
            ]
          }
        }
      ]
    },

    /* =====================================================================
       2. VS SPLASH WORKSPACE
       ===================================================================== */
    {
      id: 'vs',
      icon: '⚔️',
      shortTitle: { en: 'VS Splash', es: 'VS Splash' },
      badge: { en: 'TAB 2 · MATCH INTRO & 2×2 BOARD', es: 'PESTAÑA 2 · PANTALLA VS Y TABLERO 2×2' },
      title: { en: 'VS Splash — 1v1 Match Intro & Matchups 2×2 Guide', es: 'VS Splash — Guía de Pantalla 1v1 y Tablero Matchups 2×2' },
      summary: {
        en: 'Create high-impact 1v1 VS match splash screens and 4-match Top 8 Matchups 2×2 boards across 48 designs and 240+ games, with direct canvas drag framing, independent 1v1/2×2 Style Studio preservation, and 1080p PNG export.',
        es: 'Crea pantallas de presentación VS 1v1 y tableros Matchups 2×2 de 4 combates de Top 8 con 48 diseños y más de 240 juegos, encuadre arrastrando en el lienzo, estilos independientes 1v1/2×2 en Style Studio y exportación PNG 1080p.'
      },
      topics: [
        {
          id: 'vs-concepts',
          icon: '⚔️',
          shortTitle: { en: '1v1 vs Matchups 2×2', es: '1v1 vs Matchups 2×2' },
          title: { en: 'General Concepts: 1v1 VS vs Matchups 2×2 (Important Distinction!)', es: 'Conceptos Generales: 1v1 VS frente a Matchups 2×2 (¡Aclaración importante!)' },
          diagram: 'vsModesDiagram',
          what: {
            en: 'VS Splash renders full-screen 1920×1080 matchup graphics on /vs.html in two distinct modes: ⚔️ 1v1 VS (a dramatic single-match showcase between P1 and P2) and 🧩 Matchups 2×2 (a 2×2 grid displaying 4 simultaneous Top 8 bracket matches — 8 player portraits total).',
            es: 'VS Splash genera gráficos a pantalla completa 1920×1080 en /vs.html con dos modalidades distintas: ⚔️ 1v1 VS (presentación de un combate 1 contra 1 entre J1 y J2) y 🧩 Matchups 2×2 (un tablero 2×2 con 4 combates simultáneos de Top 8: 8 retratos en total).'
          },
          purpose: {
            en: 'Use 1v1 VS right before a match starts (or during intermissions as "Up Next"), and use Matchups 2×2 to announce the opening Top 8, Quarterfinals, or Finals bracket matchups on stream and social media.',
            es: 'Usa 1v1 VS justo antes de empezar cada set (o en descansos como "Próximo Combate"), y usa Matchups 2×2 para anunciar los 4 cruces de Top 8 o Finales en directo y redes sociales.'
          },
          controls: [
            { name: '🎮 Live / ⏭ Queue / ✏️ Custom (1v1)', desc: { en: 'Live mirrors your active Scorebar match; Queue displays the next match picked from your Synced VS Match drawer without altering the live Scorebar; Custom lets you type any one-off matchup manually.', es: 'Actual refleja el combate en vivo del Scorebar; Cola muestra el siguiente set elegido en el desplegable sin tocar el Scorebar en directo; Manual te deja escribir un cruce puntual.' } },
            { name: '⚔️ Synced VS Match Drawer', desc: { en: 'Visual filterable match picker (Stream / Open / Completed / All) with 1-click "⚔️ Send to VS" and "🧩 Apply Top 8 (2×2)".', es: 'Desplegable visual de tarjetas (Stream / Pendientes / Completados / Todos) con carga en 1 clic a VS 1v1 o al tablero Top 8 (2×2).' } }
          ],
          warnings: {
            en: [
              'Honest distinction: "Matchups 2×2" in VS Splash is a 4-match Top 8 board (4 cards × 2 players = 8 portraits), NOT a single 2v2 team splash screen. For 2v2 / Doubles team matches, use Scorebars → filter "👥 2v2 / Doubles". A dedicated 2v2 Teams mode for VS 1v1 is not implemented yet.'
            ],
            es: [
              'Aclaración real de implementación: "Matchups 2×2" en VS Splash es un tablero de 4 combates simultáneos de Top 8 (4 tarjetas × 2 jugadores = 8 retratos), NO una pantalla de 2v2 por equipos. Para combates de equipos 2v2 / Dobles utiliza Scorebars → filtro "👥 2v2 / Dobles". El modo 2v2 por equipos dentro de VS 1v1 todavía no está implementado.'
            ]
          }
        },
        {
          id: 'vs-preview',
          icon: '👁️',
          shortTitle: { en: 'Preview & Direct Drag', es: 'Preview y Arrastre' },
          title: { en: 'VS Preview, Click-to-Inspect, Direct Drag & PNG Export', es: 'Vista Previa VS, Clic para Editar, Arrastre y Exportación PNG' },
          what: {
            en: 'An interactive 16:9 canvas embedding vs.html?preview=1 where every visual layer (Backdrop, Frame, Divider, VS Emblem, Header, P1/P2 Characters, Plates, Flags, Event Logo, and all 8 Matchups 2×2 portraits) can be clicked or dragged directly.',
            es: 'Lienzo interactivo 16:9 con vs.html?preview=1 donde puedes clicar o arrastrar directamente cada capa visual (Fondo, Marco, Divisor, Insignia VS, Cabecera, Personajes J1/J2, Placas, Banderas, Logo y los 8 retratos del tablero 2×2).'
          },
          purpose: {
            en: 'Eliminates trial-and-error slider guessing: drag a character portrait directly until the face is framed perfectly, scroll the mouse wheel to zoom in 2×2 mode, or click the event logo to swap it.',
            es: 'Elimina el prueba-y-error con deslizadores: arrastra el personaje hasta encuadrar el rostro, usa la rueda del ratón en modo 2×2 o haz clic directo sobre el logo del evento para cambiarlo.'
          },
          steps: {
            en: [
              'Keep "🎯 Edit" and "✋ Drag" active in the VS toolbar.',
              'Click any element on the preview (or use the quick-jump chips below the canvas) to open its exact Style Studio tab.',
              'Drag characters, plates, VS emblem, or header directly into position.',
              'Click "⬇ PNG" to export a crisp 1920×1080 graphic for Twitter/X or Discord, or "📋 URL" to copy the mode-pinned OBS URL (/vs?mode=1v1 or /vs?mode=matchup-2x2).'
            ],
            es: [
              'Mantén activos "🎯 Editar" y "✋ Arrastrar" en la barra superior de VS.',
              'Haz clic en cualquier elemento de la preview (o usa los accesos rápidos bajo el lienzo) para abrir su pestaña exacta de Style Studio.',
              'Arrastra personajes, placas, insignia VS o cabecera directamente a su posición.',
              'Pulsa "⬇ PNG" para descargar un gráfico 1920×1080 listo para redes, o "📋 URL" para copiar la URL fijada al modo activo en OBS.'
            ]
          },
          modifies: {
            en: 'Edits update state.vs immediately and sync live to /vs.html in OBS. Changing VS Splash NEVER alters your live Scorebar players or scores (unless you click "▶ Send to Live Scorebar" in Queue mode).',
            es: 'Los cambios actualizan state.vs al instante y se reflejan en /vs.html en OBS. Editar VS Splash NUNCA modifica el Scorebar en directo (salvo que pulses explícitamente "▶ Enviar al Marcador").'
          }
        },
        {
          id: 'vs-2x2',
          icon: '🧩',
          shortTitle: { en: '2×2 Board & Mode Switch', es: 'Tablero 2×2 y Cambio' },
          title: { en: 'Matchups 2×2 Board & Automatic 1v1 ↔ 2×2 Style Adaptation', es: 'Tablero Matchups 2×2 y Adaptación Automática 1v1 ↔ 2×2' },
          badge: { en: 'STYLE STUDIO', es: 'STYLE STUDIO' },
          what: {
            en: 'A dedicated 4-card Top 8 board editor inside VS Style Studio with round presets (Opening Top 8, Mid Top 8, Finals Board, or Custom 4 Bracket Slots), custom card/banner colors, game roster randomizer, and global + individual framing for all 8 character portraits.',
            es: 'Editor dedicado dentro de VS Style Studio para el tablero de 4 cruces de Top 8: incluye presets de ronda (Inicio Top 8, Cuartos, Finales o 4 ranuras manuales), colores de tarjeta/columna, aleatorizador de personajes y encuadre global e individual para los 8 retratos.'
          },
          purpose: {
            en: 'Lets you build broadcast-ready Top 8 Matchups boards in seconds while automatically adapting Style Studio controls between 1v1 and 2×2 modes and preserving each mode’s independent visual settings.',
            es: 'Te permite montar tableros Top 8 en segundos mientras Style Studio se adapta automáticamente entre 1v1 y 2×2 conservando por separado los ajustes visuales de cada modalidad.'
          },
          steps: {
            en: [
              'Click "🧩 Matchups 2×2" at the top-left of VS Splash. The preview switches to the 2×2 board and Style Studio opens "🧩 2×2 Board" automatically (dimming 1v1-only tabs like Divider & VS, Plates & Flags, and Characters).',
              'Click "✓ Apply Synced Top 8" (or "⚡ Demo Bracket") to populate the 4 matches from your tournament without losing your portrait framing.',
              'Choose the Round Preset (Opening, Mid Top 8, Finals, or Custom 4 Slots) and customize Card, Border, Winners, Losers, and VS colors.',
              'Drag any of the 8 portraits directly on the preview (scroll wheel to zoom, double-click to reset) or use the Global/Individual sliders.',
              'When you click back to "⚔️ 1v1 VS", your previous 1v1 design, backdrop, frame, and active Style Studio tab are automatically restored intact!'
            ],
            es: [
              'Pulsa "🧩 Matchups 2×2" arriba a la izquierda en VS Splash. La preview cambia al tablero 2×2 y Style Studio abre automáticamente "🧩 Tablero 2×2" (marcando como solo-1v1 las pestañas Divisor, Placas y Personajes).',
              'Pulsa "✓ Aplicar Top 8 Sincronizado" (o "⚡ Demo Bracket") para rellenar los 4 combates desde tu torneo conservando tus encuadres.',
              'Elige el preset de ronda (Inicio Top 8, Cuartos, Finales o 4 ranuras personalizadas) y personaliza colores de Tarjeta, Borde, Winners, Losers y VS.',
              'Arrastra cualquiera de los 8 retratos directamente en la preview (rueda para zoom, doble clic para reiniciar) o usa los deslizadores Globales/Individuales.',
              'Al volver a pulsar "⚔️ 1v1 VS", se recupera automáticamente tu configuración visual previa de 1v1 (diseño, fondo, marco y pestaña activa) sin sobreescribir nada.'
            ]
          },
          modifies: {
            en: 'Saves 2×2 board layout/colors/8-portrait positions in state.vs.matchup* and stores separate mode visual profiles in state.vs.modeProfiles so editing Backdrop/Frame/Design in 2×2 never overwrites your 1v1 styling.',
            es: 'Guarda el tablero y los 8 encuadres en state.vs.matchup* y conserva perfiles visuales separados en state.vs.modeProfiles para que cambiar Fondo/Marco/Diseño en 2×2 nunca sobrescriba tu 1v1.'
          }
        },
        {
          id: 'vs-style-studio',
          icon: '✨',
          shortTitle: { en: 'VS Style Studio (8 Tabs)', es: 'VS Style Studio (8 pestañas)' },
          title: { en: 'VS Style Studio — All Visual Categories Explained', es: 'VS Style Studio — Explicación de todas las categorías' },
          badge: { en: 'STYLE STUDIO', es: 'STYLE STUDIO' },
          what: {
            en: 'The centralized visual customization hub for VS Splash, organized into 8 contextual tabs: Backdrop, 2×2 Board, Frame, Divider & VS, Plates & Flags, Characters, Header & FX, and Packs.',
            es: 'El centro de personalización visual de VS Splash, organizado en 8 categorías contextuales: Fondo, Tablero 2×2, Marco, Divisor y VS, Placas y Banderas, Personajes, Cabecera y FX, y Packs.'
          },
          purpose: {
            en: 'Gives you millimeter-level control over every layer of your VS graphics — from global backdrops and animated edge bands to individual player plate orders and character zoom.',
            es: 'Te da control milimétrico sobre cada capa de la pantalla VS: desde fondos globales y bandas animadas hasta el orden interno de las placas y el zoom de personajes.'
          },
          controls: [
            { name: '🖼️ Backdrop (Shared 1v1 & 2×2)', desc: { en: 'Background Mode (Theme / Custom / Transparent), Split Override (diagonal/vertical/chevron — 1v1), P1/P2/BG/Accent palette, and Animated Background Pattern (style, speed, direction, opacity, scale).', es: 'Modo de Fondo (Tema / Personalizado / Transparente), División central (1v1), paleta J1/J2/Fondo/Acento y Patrón animado (estilo, velocidad, dirección, opacidad, escala).' } },
            { name: '🧩 2×2 Board (2×2 Only)', desc: { en: '4-match Top 8 presets, custom 4 slots, card/column colors, radius, backdrop tint, toggles, and 8-portrait global + individual framing.', es: 'Presets de 4 combates Top 8, ranuras manuales, colores de tarjeta/columna, radio, opacidad y encuadre global + individual de los 8 retratos.' } },
            { name: '✨ Frame (Shared 1v1 & 2×2)', desc: { en: 'Outer Frame style (arcade teeth, cyber corners, double gold, neon tube, manga ink, etc.), thickness, inset, glow, plus 4-Side Stylized Edge Bands (Top/Bottom/Left/Right with dual P1/P2 color & scroll animation).', es: 'Marco exterior (arcade, esquinas cyber, doble oro, neón, manga, etc.), grosor, margen, brillo y Bandas Laterales estilizadas en los 4 lados con color dual J1/J2 y animación.' } },
            { name: '⚡ Divider & VS (1v1 Only)', desc: { en: 'Animated Center Divider Line (x-tape, chevron stream, hazard, energy beam, lightning, tilt, width, speed) + Center VS Badge/Emblem (winged, diamond, hex, comic burst, custom text, scale, rotation, glow).', es: 'Línea divisoria central animada (cinta X, chevrón, energía, rayo, inclinación, grosor, velocidad) + Insignia VS central (alada, escudo, hexágono, cómic, texto propio, escala, giro, brillo).' } },
            { name: '🏷️ Plates & Flags (1v1 Only)', desc: { en: 'Player Plate surface/colors/size/skew/alignment, internal element ordering (Score, Avatar, Flag positions), Flag-BG Studio (blend country/region flag inside plates), and Flag display modes.', es: 'Placas de jugador (superficie, colores, tamaño, inclinación, alineación), orden interno (Puntos, Avatar, Banderas), Estudio de Bandera de Fondo y modos de bandera.' } },
            { name: '🧑 Characters (1v1 Only)', desc: { en: 'Player Profile Photo mode, Idle motion (Static/Breathe/Float), Shadow depth, 🔍 General Zoom (P1 + P2) with 150% default (50%–260%) + quick presets (100–200%), Direct Custom 1v1 Image upload & reusable Gallery for P1 and P2, plus individual P1/P2 Zoom, X/Y offset, and Flip.', es: 'Modo de Foto de Perfil, movimiento en reposo (Estático/Respirar/Flotar), profundidad de sombra, 🔍 Zoom General (J1 + J2) con base 150% (50%–260%) + presets rápidos, subida directa de Imagen Personalizada 1v1 y Galería reutilizable para J1 y J2, y Zoom/X/Y/Volteo individual.' } },
            { name: '🏆 Header & FX (Header 1v1 · FX & Logo Shared)', desc: { en: 'Top Header Full Studio (shape, alignment, order, format badge, colors), Entry Animation & Speed, Ambient FX, and Event Logo position/scale/studio.', es: 'Estudio completo de Cabecera superior (forma, alineación, orden, formato, colores), Animación de entrada y velocidad, FX ambientales y posición/escala/estudio del Logo.' } },
            { name: '📦 Packs & Custom Packs (240+ Games + Local)', desc: { en: 'Download official StreamHelperAssets packs offline, upload single Custom PNGs (override official renders or add extra fighters), Bulk Import entire folders of images with editable names, and create reusable local Custom Packs usable across VS Splash 1v1, Matchups 2×2, Results, and Scorebar.', es: 'Descarga packs oficiales de StreamHelperAssets offline, sube PNGs personalizados individuales (sobrescribiendo un luchador o añadiendo personajes extra), usa Importar Carpeta en lote con nombres editables y crea Custom Packs locales reutilizables en Pantalla VS 1v1, Matchups 2×2, Resultados y Marcador.' } }
          ],
          tips: {
            en: [
              'Custom 1v1 Images uploaded in Characters (P1 / P2) are stored in data/assets/_vs_custom/ and preserved when switching VS designs — click ✕ at any time to revert to the active game character render.',
              'Custom Packs work 100% offline in VS Splash, Matchups 2×2, Results, and Scorebar without touching StreamHelperAssets or needing internet.'
            ],
            es: [
              'Las Imágenes Personalizadas 1v1 subidas en Personajes (J1 / J2) se guardan en data/assets/_vs_custom/ y se conservan al cambiar de diseño VS — pulsa ✕ en cualquier momento para volver al render del personaje.',
              'Los Custom Packs funcionan 100% sin internet en Pantalla VS, Matchups 2×2, Resultados y Marcador.'
            ]
          }
        },
        {
          id: 'vs-team-battle',
          icon: '🛡️',
          shortTitle: { en: 'Team Battle Mode', es: 'Modo Team Battle' },
          title: { en: 'VS Splash Team Battle Mode — Complete Step-by-Step Guide', es: 'Modo Team Battle en VS Splash — Guía Completa Paso a Paso' },
          badge: { en: '3RD VS MODE · SHARED', es: '3.ER MODO VS · COMPARTIDO' },
          what: {
            en: 'The 3rd native VS Splash mode (alongside ⚔️ 1v1 VS and 🧩 Matchups 2×2), sharing one live Team Battle dataset with Scorebars. It renders full-screen 1920×1080 graphics in two sub-views: 📋 Overview (full rosters, flags/logos & collective score) and ⚔️ Active Match (current 1v1 FT match wrapped inside the Team Battle header).',
            es: 'El 3.er modo nativo de VS Splash (junto a ⚔️ VS 1v1 y 🧩 Matchups 2×2), compartiendo una única base de datos de Team Battle con Scorebars. Renderiza gráficos 1920×1080 en dos sub-vistas: 📋 Vista General (plantillas completas, banderas/logos y marcador colectivo) y ⚔️ Combate Activo (el combate FT actual con la cabecera de equipos arriba).'
          },
          purpose: {
            en: 'Lets you run Team Spain vs Team France, Andalusia vs Extremadura, or Crew/Club battles effortlessly without confusing Collective Team Score with Individual FT Match Score, while adapting ALL 48 existing VS Designs or 6 dedicated Team Battle styles.',
            es: 'Permite organizar enfrentamientos como Team España vs Team Francia, Andalucía vs Extremadura o Crew Battles sin confundir nunca el Marcador Colectivo con el tanteo del FT actual, pudiendo adaptar cualquiera de los 48 Diseños VS existentes o los 6 estilos propios.'
          },
          steps: {
            en: [
              'Click "🛡️ Team Battle" in the top-left mode bar of VS Splash. Toggle between "📋 Overview" (full lineups) and "⚔️ Active Match" (current 1v1 spotlight) right beside it.',
              'Use "🛡️ Teams" to set Team Names, Abbreviations, Types (National/Regional/Club/Crew), Country/Region Flags, Custom Logos, Colors, and unlimited/uneven Rosters (adding manually or straight from your Players DB).',
              'Use "⚔ Score" during the live broadcast: click the big colored +1 / −1 buttons right next to each team score to add or remove team points live in 1 click (updates both VS Splash and Scorebar OBS in real time)!',
              'Made a mistake? Either click −1 right beside the team score, or open "📜 History" to edit/delete any individual match entry cleanly.',
              'Click ANY element directly on the VS preview (Header, Team A, Team B, Collective Score, Roster Cards, VS Center, Backdrop) or use the quick chips below the preview to select & jump straight to its editor.',
              'In "🎨 Design & Colors", click ANY of the 48 VS Designs in the right sidebar to adapt it automatically to Team Battle, fine-tune every color/shape/border/pattern/card style, and watch OBS update live in real time!'
            ],
            es: [
              'Pulsa "🛡️ Team Battle" en la barra superior izquierda de VS Splash. Justo al lado puedes alternar entre "📋 Vista General" (plantillas completas) y "⚔️ Combate Activo" (el 1v1 actual destacado).',
              'En "🛡️ Equipos" configura Nombres, Siglas, Tipo (Nacional/Regional/Club/Crew), Banderas nacionales o regionales, Logos propios, Colores y Plantillas (añadiendo a mano o directamente desde tu Base de Datos de jugadores).',
              'En "⚔ Marcador" durante el directo: pulsa los botones grandes de color +1 / −1 junto al marcador de cada equipo para sumar o quitar puntos al instante en OBS (tanto en Pantalla VS como en Marcadores).',
              '¿Te equivocaste? Pulsa −1 directamente junto al punto del equipo o abre "📜 Historial" para corregir o borrar cualquier combate.',
              'Haz clic directamente sobre CUALQUIER elemento de la preview (Cabecera, Equipo A, Equipo B, Marcador Colectivo, Tarjetas, Centro VS, Fondo) o usa los botones rápidos de debajo para seleccionarlo y saltar a sus controles.',
              'En "🎨 Diseño y Colores", haz clic en CUALQUIERA de los 48 Diseños VS de la barra derecha para adaptarlo automáticamente a Team Battle y personaliza colores, fondos animados, formas y tipografías en tiempo real en OBS.'
            ]
          },
          controls: [
            { name: '⚔ Score (Direct Team Scoreboard)', desc: { en: 'Big direct +1 / −1 buttons right next to each team score (updates OBS live in 1 click!), 1-row active player picker with ⏭ Next button, plus an optional compact individual FT line for Active Match mode.', es: 'Botones grandes y directos +1 / −1 junto al marcador de cada equipo (actualizan OBS al instante en 1 clic), selector en 1 línea del jugador en pista con botón ⏭ Siguiente y franja compacta opcional para el FT individual.' } },
            { name: '🛡️ Teams & Rosters', desc: { en: 'Competition title/rules (Target Score, Default FT, Pts/Win), Team A & Team B identity, world/regional flag picker, custom logo upload, primary/secondary colors, add/edit/reorder/substitute/delete players + Players DB picker.', es: 'Título y reglas (Meta de puntos, FT por defecto, Pts/Victoria), identidad Equipo A y B, selector mundial/regional de banderas, logo propio, colores y gestión completa de jugadores con Base de Datos y sustituciones.' } },
            { name: '📜 History & Correction', desc: { en: 'Automatic ledger of every point awarded with ✏️ Correct (recalculates collective score with zero duplicates) and 2-click Delete.', es: 'Registro automático de cada punto sumado con ✏️ Corregir (recalcula el marcador colectivo sin duplicados) y borrado seguro en 2 clics.' } },
            { name: '🎨 Design & Colors (5 Sub-Studios)', desc: { en: '🎨 Themes & 48 VS Designs Sync · 🏳️ Animated Team Flag Backdrop (5 layouts, Fade In/Out/Both, independent Team A & B flags/logos/custom images) · 📐 Real Card Scale, Geometry & Direct Preview Drag-and-Drop · 🔤 Global & Per-Element Typography with Custom PC Fonts (.TTF/.OTF upload + local system font detection) · 🔥 Match Point FX & Isolated Team Battle Presets.', es: '🎨 Temas y 48 Diseños VS · 🏳️ Banderas Animadas de Fondo (5 disposiciones, Fade In/Out/Bucle, banderas/logos/imágenes independientes por equipo) · 📐 Card Scale real, Geometría y Arrastre Directo en Preview · 🔤 Tipografía Global y por Elemento con Fuentes del PC (subida .TTF/.OTF + fuente local con comprobación) · 🔥 Match Point FX y Presets propios aislados.' } },
            { name: '📸 Exact 1:1 PNG Export & Real-Time OBS', desc: { en: 'Every change syncs LIVE to OBS in real time (zero Publish clicks), and clicking ⬇ Export PNG exports the exact 1920×1080 Team Battle composition.', es: 'Todos los cambios van EN DIRECTO y en tiempo real a OBS (sin botones de Publicar), y pulsar ⬇ Exportar PNG guarda la composición exacta 1920×1080.' } }
          ],
          modifies: {
            en: 'Shared Team Battle state (data/team-battle.json) + live Scorebar & VS Splash overlays in real time.',
            es: 'Estado compartido de Team Battle (data/team-battle.json) + overlays de Marcador y Pantalla VS en tiempo real.'
          },
          warnings: {
            en: [
              'Big colored +1 / −1 buttons = Team Score (collective). In Scorebars, the normal P1 / P2 buttons right below = Individual FT set score!',
              'Everything syncs live in real time between Scorebars, Round Control, VS Splash, and OBS with zero Publish buttons.'
            ],
            es: [
              'Botones grandes de color +1 / −1 = Marcador de Equipos (colectivo). En Marcadores, los botones de J1 / J2 de abajo = Set individual FT.',
              'Todo se sincroniza en tiempo real entre Marcadores, Round Control, Pantalla VS y OBS sin darle a ningún botón de Publicar.'
            ]
          }
        }
      ]
    },

    /* =====================================================================
       3. BRACKETS WORKSPACE
       ===================================================================== */
    {
      id: 'brackets',
      icon: '🌿',
      shortTitle: { en: 'Brackets', es: 'Brackets' },
      badge: { en: 'TAB 3 · BRACKET, POOLS, STANDINGS & ROSTER', es: 'PESTAÑA 3 · BRACKET, POOLS, CLASIFICACIÓN E INSCRITOS' },
      title: { en: 'Brackets — Elimination, Round Robin Pools, Standings & Entrants Guide', es: 'Brackets — Guía de Eliminatorias, Pools Round Robin, Clasificación e Inscritos' },
      summary: {
        en: 'Understand competitive structures (Top 8/16/32 elimination vs Round Robin Pools vs Standings vs unlimited Entrants Roster), operate safely with 🛡️ Draft vs ⚡ Live OBS modes, and customize visuals inside Brackets Style Studio.',
        es: 'Domina todas las estructuras competitivas (Eliminatoria Top 8/16/32, Pools Round Robin, Clasificación y Roster ilimitado de Inscritos), opera sin cortes con 🛡️ Borrador vs ⚡ Directo y personaliza todo desde Brackets Style Studio.'
      },
      topics: [
        {
          id: 'bk-concepts',
          icon: '🧭',
          shortTitle: { en: 'Concepts & Draft/Live', es: 'Conceptos y Borrador/Directo' },
          title: { en: 'Core Concepts: Views, TBD, Progressions & 🛡️ Draft vs ⚡ Live Mode', es: 'Conceptos Clave: Vistas, TBD, Progresiones y 🛡️ Borrador vs ⚡ Directo' },
          diagram: 'bracketsFlowDiagram',
          what: {
            en: 'Brackets powers /brackets (1920×1080) with 4 distinct broadcast views: 🏆 Bracket (Top 8 / 16 / 32 elimination), 📊 Pools (All Pools overview + Focused Single Pool), 📋 Standings (Top 8–64 leaderboard), and 👥 Entrants (unlimited Tournament Roster).',
            es: 'Brackets alimenta /brackets (1920×1080) con 4 vistas de emisión distintas: 🏆 Bracket (eliminatoria Top 8/16/32), 📊 Grupos (vista general + detalle de Pool), 📋 Clasificación (Top 8–64) y 👥 Inscritos (Roster completo sin límite).'
          },
          purpose: {
            en: 'Distinguishes real tournament formats instead of forcing everything into one tree, and lets you decide whether preview clicks stay private (🛡️ Draft) or update OBS instantly (⚡ Live).',
            es: 'Respeta cada formato competitivo real en lugar de forzar todo en un mismo árbol, y te deja elegir si navegar por la preview es privado (🛡️ Borrador) o cambia OBS al instante (⚡ Directo).'
          },
          controls: [
            { name: '🛡️ Draft vs ⚡ Live Toggle', desc: { en: 'Draft Mode (OBS Studio-style): preview views/cuts/pools locally without touching live OBS until you click "🚀 Send [View] to OBS" (or "↺ Live" to revert). Live Mode: every click updates OBS immediately.', es: 'Modo Borrador (estilo Modo Estudio de OBS): revisa vistas/cortes/pools en la preview sin tocar OBS hasta pulsar "🚀 Enviar a OBS" (o "↺ Volver a OBS"). Modo Directo: cada clic actualiza OBS al instante.' } },
            { name: '↻ Sync All Views', desc: { en: 'Refreshes ALL 4 views (Bracket + Pools + Standings + Entrants) in OBS at once from Sync Data (or Demo) without changing which view is active — ideal when using separate OBS scenes with ?mode=... URLs.', es: 'Refresca de golpe los datos de las 4 vistas en OBS (Bracket + Pools + Clasificación + Inscritos) sin cambiar la vista activa: ideal si tienes varias escenas en OBS con URLs ?mode=....' } },
            { name: 'TBD & Progressions', desc: { en: '"TBD" means the previous match has not finished yet. Qualifying brackets without a Grand Final (like Top 16 → Top 8) display exact progression badges (e.g. → TOP8 TEKKEN) instead of a fake Champion crown.', es: '"TBD" indica que el combate previo aún no ha terminado. Las fases clasificatorias sin Grand Final (como Top 16 → Top 8) muestran insignias reales de avance (ej. → TOP8 TEKKEN) en lugar de una corona falsa.' } }
          ],
          warnings: {
            en: [
              'Visual Bracket cut size (Top 8, Top 16, or Top 32) NEVER limits how many total entrants your tournament can have — a 256-player event shows all 256 in Entrants Roster, all groups in Pools, and Top 32/16/8 in Bracket.'
            ],
            es: [
              'El tamaño del Bracket visual (Top 8, Top 16 o Top 32) NUNCA limita cuántos inscritos puede tener tu torneo: un evento de 256 jugadores muestra los 256 en Inscritos, todas sus pools en Grupos y el corte final en Bracket.'
            ]
          }
        },
        {
          id: 'bk-bracket-view',
          icon: '🏆',
          shortTitle: { en: 'Bracket (Top 8/16/32)', es: 'Bracket (Top 8/16/32)' },
          title: { en: 'Elimination Bracket (Top 8 / Top 16 / Top 32 · Winners & Losers)', es: 'Bracket de Eliminación (Top 8 / Top 16 / Top 32 · Winners y Losers)' },
          what: {
            en: 'Double or Single Elimination bracket display with Winners always on top, Losers below, Grand Finals (plus optional GF Reset), verified Pool Origin badges (e.g. P6·#1), and automatic Redemption/Side-bracket exclusion.',
            es: 'Árbol de Doble o Simple Eliminación con Winners siempre arriba, Losers abajo, Grand Finals (con Reset opcional), chips verificados de Origen de Pool (ej. P6·#1) y exclusión automática de fases Redemption/secundarias.'
          },
          purpose: {
            en: 'Presents clear tournament progression on 1920×1080 streams without scrolling, adapting automatically to the cuts your tournament actually has (dimming unavailable cuts like Top 32 in a 12-player event).',
            es: 'Presenta con claridad la progresión eliminatoria en 1920×1080 sin scroll, adaptándose automáticamente a los cortes reales del torneo (atenuando cortes inexistentes como Top 32 en un torneo de 12 jugadores).'
          },
          steps: {
            en: [
              'Select Top 8, Top 16, or Top 32 on the contextual HUD bar.',
              'Filter by Both, ▲ Winners, or ▼ Losers when you want larger focus on one half of the bracket.',
              'Toggle "Pool Origin" to show/hide verified provenance chips linking players back to their Round Robin or Elimination pool.',
              'For manual tweaks or offline tournaments, edit any of the 11 Top 8 matches in the "🏆 Top 8 Slots" operational tab (with Lock checkbox to protect manual edits during re-sync).'
            ],
            es: [
              'Elige Top 8, Top 16 o Top 32 en la barra contextual.',
              'Filtra por Ambos, ▲ Winners o ▼ Losers si quieres enfocar a mayor tamaño una sola rama.',
              'Activa o desactiva "Origen Pool" para mostrar los chips verificados de procedencia desde las pools anteriores.',
              'Para retoques manuales o torneos offline, edita cualquiera de los 11 combates en la pestaña "🏆 Ranuras Top 8" (puedes marcar el candado para proteger una ranura al re-sincronizar).'
            ]
          },
          modifies: {
            en: 'Updates state.brackets.bracketCut, bracketSide, showOrigin, bracketTree, and state.top8.sourceSlots (only published to OBS on Send/Apply in Draft mode, or immediately in Live mode).',
            es: 'Actualiza state.brackets.bracketCut, bracketSide, showOrigin, bracketTree y state.top8.sourceSlots (publicado a OBS al pulsar Enviar en modo Borrador, o al instante en modo Directo).'
          }
        },
        {
          id: 'bk-pools-tree',
          icon: '📊',
          shortTitle: { en: 'Pools & Single Pool / Tree', es: 'Pools y Árbol de Pool' },
          title: { en: 'Pools (Round Robin & Elimination) + Single Pool / Pool Tree', es: 'Grupos / Pools (Round Robin y Eliminación) + Ver Pool / Árbol' },
          what: {
            en: 'A unified Pools view with two sub-modes: "📊 All Pools" (multi-pool paginated grid respecting real mixed sizes like 4, 5, 6, or 8+ players) and "🔍 Single Pool" (adapts automatically to the real format: Round Robin Standings + Match Schedule OR Elimination Pool Tree).',
            es: 'Vista unificada de Pools con dos submodos: "📊 Todas las Pools" (cuadrícula paginada que respeta tamaños reales mixtos de 4, 5, 6 u 8+ jugadores) y "🔍 Ver Pool" (se adapta automáticamente al formato real: Tabla + Partidos Round Robin o Árbol de Eliminación).'
          },
          purpose: {
            en: 'Round Robin pools are NEVER misrepresented as fake Winners/Losers brackets: Single Pool renders a 40% standings table (W-L, ±G, verified advancement) beside a 60% round-by-round match schedule. When a pool IS Double/Single Elimination, Single Pool renders its true Pool Bracket Tree.',
            es: 'Las pools Round Robin NUNCA se dibujan como árboles falsos de Winners/Losers: Ver Pool muestra una tabla de clasificación (40% con W-L, ±G y avance verificado) junto a los enfrentamientos por rondas (60%). Si la pool es de Eliminación, muestra su Árbol de Pool real.'
          },
          steps: {
            en: [
              'Click "📊 Pools" in the Brackets toolbar.',
              'In "📊 All Pools", use ◀ / ▶ to page through groups (adjust Pools/Page in Style Studio → Branding & Display or the Pools editor).',
              'Click "🔍 Single Pool" and choose any Pool from the dropdown (or click a pool card directly in the preview) to inspect its full Round Robin matches or Elimination Pool Tree.',
              'Manual edits are available in the "📊 Pools" and "📋 Tree & Standings" operational tabs below.'
            ],
            es: [
              'Pulsa "📊 Grupos" en la barra superior de Brackets.',
              'En "📊 Todas las Pools", navega con ◀ / ▶ entre páginas de grupos.',
              'Pulsa "🔍 Ver Pool" y elige una pool concreta (o haz clic directo en su tarjeta en la preview) para ver su tabla y partidos Round Robin o su Árbol de Eliminación.',
              'Puedes editar pools manualmente desde las pestañas operativas "📊 Grupos" y "📋 Árbol y Clasif.".'
            ]
          }
        },
        {
          id: 'bk-standings-roster',
          icon: '👥',
          shortTitle: { en: 'Standings & Entrants Roster', es: 'Clasificación e Inscritos' },
          title: { en: 'Standings Leaderboard (Top 8–64) & Unlimited Entrants / Tournament Roster', es: 'Clasificación (Top 8–64) y Roster Ilimitado de Inscritos' },
          what: {
            en: 'Two distinct views: 📋 Standings ranks competitive placements up to Top 64 with automatic PROVISIONAL vs OFFICIAL FINAL badges, while 👥 Entrants displays ALL registered participants (16, 64, 128, 256+) with zero cap.',
            es: 'Dos vistas distintas: 📋 Clasificación ordena posiciones competitivas hasta Top 64 con cintillo PROVISIONAL u OFICIAL FINAL, mientras 👥 Inscritos muestra a TODOS los participantes registrados (16, 64, 128, 256+) sin límite.'
          },
          purpose: {
            en: 'Standings tracks live tournament rankings during/after pools and finals; Entrants Roster lets you showcase the entire player list on pre-show or intermission scenes with smooth GPU auto-scroll.',
            es: 'Clasificación sirve para enseñar el ranking vivo o final del evento; Inscritos permite lucir toda la lista de participantes en la previa o descansos con auto-scroll fluido acelerado por GPU.'
          },
          controls: [
            { name: 'Standings Cut & Layout', desc: { en: 'Choose Top 8 / 16 / 32 / 64 and switch between 📄 Broadcast Pages (16/page with ◀/▶) or 📜 Smooth Scroll.', es: 'Elige Top 8 / 16 / 32 / 64 y alterna entre 📄 Páginas (16 por página) o 📜 Scroll continuo.' } },
            { name: 'Entrants Roster Controls', desc: { en: 'Columns (Auto or 2–6), Sort (Seed, A–Z, Pool, Rank), Scroll Mode (Auto / Scroll / Static), ⏸ Pause, Speed & Start/End Pause sliders, Pool/Status/Search filters, and dedicated URL /brackets?mode=entrants.', es: 'Columnas (Auto o 2–6), Orden (Seed, A–Z, Pool, Posición), Modo Scroll (Auto / Scroll / Estático), ⏸ Pausa, Velocidad y pausas inicial/final, filtros por Pool/Estado/Búsqueda y URL dedicada /brackets?mode=entrants.' } }
          ]
        },
        {
          id: 'bk-demo-tools',
          icon: '🧰',
          shortTitle: { en: 'Demo & Toolbar Tools', es: 'Demo y Herramientas' },
          title: { en: 'Demo Mode & Additional Tools (Logo, Intro, PNG, URL, Reset, Pin)', es: 'Modo Demo y Herramientas Adicionales (Logo, Intro, PNG, URL, Reset, Fijar)' },
          what: {
            en: 'Built-in test data generator plus quick broadcast utilities along the right side of the Brackets preview bar.',
            es: 'Generador integrado de datos ficticios de prueba más utilidades rápidas de emisión en la barra superior de Brackets.'
          },
          controls: [
            { name: '⚡ Demo', desc: { en: 'Loads fictional 64-player tournament data (Bracket, Pools, Standings, Entrants) to test styles safely without a live event. Always clearly tagged with DEMO badge; to return to your real tournament, click Sync Data + Apply/Send or Clear Tournament.', es: 'Carga un torneo ficticio de 64 jugadores para probar estilos sin evento real. Siempre lleva insignia DEMO; para volver al torneo real usa Sincronizar + Enviar o Limpiar Torneo.' } },
            { name: '🏷️ Logo', desc: { en: 'Opens Event Logo Studio to auto-sync the tournament logo, pick from saved branding gallery, upload a PNG, or adjust logo scale (you can also click the logo directly on the preview!).', es: 'Abre el Event Logo Studio para auto-sincronizar el logo del torneo, elegir de la galería, subir un PNG o ajustar escala (¡también puedes clicar el logo directo en la preview!).' } },
            { name: '🎬 Intro', desc: { en: 'Replays the broadcast entry choreography on both the preview and live OBS.', es: 'Repite la animación de entrada tanto en la preview como en OBS.' } },
            { name: '⬇ PNG', desc: { en: 'Renders and downloads a pixel-perfect 1920×1080 PNG of whichever view is currently shown in the preview.', es: 'Renderiza y descarga un PNG 1920×1080 exacto de la vista actual en la preview.' } },
            { name: '📋 URL', desc: { en: 'Copies the OBS Browser Source URL pinned to the active mode (e.g. /brackets?mode=pools-groups).', es: 'Copia la URL de OBS fijada al modo activo (ej. /brackets?mode=pools-groups).' } },
            { name: '↺ (Reset Brackets Style)', desc: { en: 'Resets ONLY visual style & color overrides back to the active design defaults — never deletes players, pools, or scores.', es: 'Reinicia SOLO los ajustes visuales y colores al diseño activo, sin borrar jamás jugadores, pools ni resultados.' } },
            { name: '📌 Pin', desc: { en: 'Keeps the 16:9 preview monitor pinned at the top while you scroll through inspector settings.', es: 'Mantiene la preview 16:9 fijada arriba mientras bajas por los ajustes.' } }
          ]
        },
        {
          id: 'bk-style-studio',
          icon: '✨',
          shortTitle: { en: 'Brackets Style Studio', es: 'Brackets Style Studio' },
          title: { en: 'Brackets Style Studio — Unified Visual Customization', es: 'Brackets Style Studio — Centro de Personalización Visual' },
          badge: { en: 'STYLE STUDIO', es: 'STYLE STUDIO' },
          what: {
            en: 'Groups every visual setting of Brackets inside one unified "✨ Style Studio" tab with 4 focused sub-categories (Colors & Surface, Fonts & Layout, Pattern & FX, Branding & Display), cleanly separated from the operational data editors (Top 8 Slots, Pools, Tree & Standings, Entrants Roster).',
            es: 'Agrupa toda la apariencia de Brackets dentro de la pestaña unificada "✨ Style Studio" en 4 subcategorías (Colores y Superficie, Fuentes y Geometría, Patrón y FX, Marca y Visibilidad), separándola limpiamente de los editores de datos.'
          },
          purpose: {
            en: 'Lets you re-theme Brackets, Pools, Standings, and Entrants consistently across all 12 built-in designs (CPT, EVO, TWT, EWC, Glass, SF6, Smash, etc.) and save them into My Presets / Tournament Packs.',
            es: 'Permite personalizar Brackets, Pools, Clasificación e Inscritos de forma coherente sobre los 12 diseños integrados (CPT, EVO, TWT, EWC, Glass, SF6, Smash, etc.) y guardarlos en Mis Presets o Packs.'
          },
          controls: [
            { name: '🎨 Colors & Surface', desc: { en: 'Background Mode (Theme / Custom / Transparent), Gradient colors, Enable Full Palette Override (Card BG, Card Border, Primary Text, Winner Highlight, Connector Wires, Accent).', es: 'Modo de Fondo (Tema / Personalizado / Transparente), colores de fondo y Paleta Completa (Fondo de tarjeta, Borde, Texto, Destacado Ganador, Cables conectores, Acento).' } },
            { name: '🔤 Fonts & Layout', desc: { en: 'Display Font, Body Font, Global Font Scale (with custom PC fonts support), Header Style, Match Cell Cut, Connector Wire Style & Thickness, and Card Corner Radius.', es: 'Fuente Títulos, Fuente Cuerpo, Escala global (con soporte de fuentes locales del PC), Estilo Cabecera, Corte de Tarjeta, Estilo y Grosor de Cables conectores y Radio de esquina.' } },
            { name: '✨ Pattern & FX', desc: { en: 'Animated Backdrop Pattern (Theme / Symbols / Grid / Halftone / Diagonal / Hex / None), Direction, Speed, Opacity, Scale, and Entry Choreography.', es: 'Patrón de fondo animado (Tema / Símbolos / Rejilla / Trama / Diagonal / Hex / Ninguno), Dirección, Velocidad, Opacidad, Escala y Animación de entrada.' } },
            { name: '🏷️ Branding & Display', desc: { en: 'Title, Subtitle, Mode Badge, Footer Ticker, Event Logo Studio picker, Show/Hide toggles (Flags, ISO codes, Seeds, Sponsors, Logo, Ticker, GF Reset), and Pools Per Page.', es: 'Título, Subtítulo, Insignia de modo, Ticker inferior, acceso al Event Logo Studio, interruptores de visibilidad (Banderas, ISO, Seeds, Sponsors, Logo, Ticker, GF Reset) y Pools por página.' } }
          ]
        }
      ]
    },

    /* =====================================================================
       4. RESULTS WORKSPACE
       ===================================================================== */
    {
      id: 'results',
      icon: '🏅',
      shortTitle: { en: 'Results', es: 'Results' },
      badge: { en: 'TAB 4 · TOP 8 / TOP 12 GRAPHICS', es: 'PESTAÑA 4 · GRÁFICAS TOP 8 / TOP 12' },
      title: { en: 'Results — Top 8, Top 4, Podium & Social Graphics Guide', es: 'Results — Guía de Gráficas Top 8, Top 4, Podio y Redes' },
      summary: {
        en: 'Generate broadcast-grade Top 8 / Top 12 / Top 4 / Podium AND 1-Player Winner Showcase graphics in 4 native formats — 16:9 (OBS), 4:5 (Instagram/X), 1:1 (Square), and 9:16 (Stories/TikTok/Shorts) — across 38 designs and 13 layouts, with direct portrait drag-framing, Results Style Studio, and Start.gg/Challonge standings sync.',
        es: 'Genera gráficas profesionales Top 8 / Top 12 / Top 4 / Podio Y carteles individuales 1-Player / Winner Showcase en 4 formatos nativos — 16:9 (OBS), 4:5 (Instagram/X), 1:1 (Cuadrado) y 9:16 (Stories/TikTok/Shorts) — con 38 diseños y 13 layouts, encuadre directo arrastrando retratos, Results Style Studio y sincronización de standings.'
      },
      topics: [
        {
          id: 'res-designs-layouts',
          icon: '🖼️',
          shortTitle: { en: 'Designs, Winner 1P & Formats', es: 'Diseños, Winner 1P y Formatos' },
          title: { en: '38 Designs, 13 Layouts (incl. Winner 1P) & 4 Flexible Formats', es: '38 Diseños, 13 Layouts (incl. Ganador 1P) y 4 Formatos Flexibles' },
          diagram: 'resultsFormatsDiagram',
          what: {
            en: 'A library of 38 Results templates built on 13 real layout engines — including the dedicated 👑 1-Player / Winner Showcase (with Hero Split, Center Poster, and Vector Framed Card compositions) — plus instant 16:9 (1920×1080), 4:5 (1080×1350), 1:1 (1080×1080), and 9:16 (1080×1920) switching and optional Top 12 strip (9th × 4).',
            es: 'Biblioteca de 38 plantillas de Results sobre 13 motores de layout reales — incluyendo el modo dedicado 👑 Ganador 1 Jugador / Winner Showcase (con composiciones Dividido, Póster Centrado y Tarjeta Vectorial) — más cambio instantáneo entre 16:9 (1920×1080), 4:5 (1080×1350), 1:1 (1080×1080) y 9:16 (1080×1920), y tira opcional Top 12 (9º × 4).'
          },
          purpose: {
            en: 'Produces your live OBS celebration screen (16:9 on /top8), social feed posters (4:5 & 1:1), vertical Stories/Shorts (9:16), and individual Champion or Top 8 spotlight cards from the exact same player list.',
            es: 'Genera tu pantalla de celebración en OBS (16:9 en /top8), carteles para redes (4:5 y 1:1), Stories/Shorts verticales (9:16) y carteles individuales del Campeón o de cada jugador del Top 8 desde la misma lista.'
          },
          tips: {
            en: [
              'Click "👑 Winner 1P" in the top bar (or pick any design under the 👑 Winner 1P filter) to spotlight 1st place — or switch "Spotlighted Player" (1st–8th) to export a complete set of individual Top 8 social cards!',
              'You can also upload a Custom Winner Image (e.g. player holding the trophy) in the Winner Showcase panel, or use ?aspect=9:16 on a second OBS Browser Source URL.'
            ],
            es: [
              'Pulsa «👑 Ganador 1P» arriba (o elige un diseño en el filtro 👑 Ganador 1P) para destacar al campeón — o cambia «Jugador Destacado» (1.º–8.º) para exportar una tarjeta individual de cada jugador del Top 8.',
              'También puedes subir una Imagen Personalizada del Ganador (ej. foto levantando el trofeo) o usar ?aspect=9:16 en una segunda fuente de navegador en OBS.'
            ]
          }
        },
        {
          id: 'res-preview-framing',
          icon: '🎯',
          shortTitle: { en: 'Preview & Direct Framing', es: 'Preview y Encuadre' },
          title: { en: 'Live Preview & Direct Character Portrait Framing', es: 'Vista Previa y Encuadre Directo de Retratos' },
          what: {
            en: 'An interactive preview monitor (results.html?preview=1) where you can drag ANY of the 8/12 character portraits directly, zoom with the mouse wheel, jump to placements 1st–8th, and export high-res PNGs.',
            es: 'Monitor interactivo (results.html?preview=1) donde puedes arrastrar CUALQUIERA de los 8/12 retratos de personaje, hacer zoom con la rueda del ratón, saltar a los puestos 1º–8º y exportar PNG en alta resolución.'
          },
          steps: {
            en: [
              'Choose 🖥 16:9 (OBS broadcast) or 📱 4:5 (Twitter/Instagram poster) in the top-right toolbar.',
              'Drag any portrait directly on the preview to center the character face (scroll wheel to zoom).',
              'Use "🎛 Global Image Framing (All 8 Players Together)" in the Players tab to shift or zoom all renders at once, then fine-tune individual cards via 🎯.',
              'Click "🎬 Intro" to preview staggered reveal animations or "⬇ PNG" to download the finished graphic.'
            ],
            es: [
              'Elige 🖥 16:9 (emisión OBS) o 📱 4:5 (cartel Twitter/Instagram) arriba a la derecha.',
              'Arrastra cualquier retrato directamente sobre la preview para centrar el rostro (rueda del ratón para zoom).',
              'Usa "🎛 Encuadre Global (Los 8 Jugadores)" en la pestaña Jugadores para mover o escalar todos a la vez, y afina cada tarjeta individual con 🎯.',
              'Pulsa "🎬 Intro" para ver la animación escalonada o "⬇ PNG" para descargar la gráfica final.'
            ]
          },
          modifies: {
            en: 'Updates state.results live in /top8. Re-syncing tournament standings NEVER wipes your manual portrait framing (charZoom, charX, charY, charFlip) or individual card shapes!',
            es: 'Actualiza state.results en directo en /top8. Volver a sincronizar standings del torneo NUNCA borra tus encuadres de retrato (zoom, X, Y, volteo) ni la forma individual de cada tarjeta.'
          }
        },
        {
          id: 'res-style-studio',
          icon: '✨',
          shortTitle: { en: 'Results Style Studio', es: 'Results Style Studio' },
          title: { en: 'Results Style Studio — Unified Visual Center', es: 'Results Style Studio — Centro Visual Unificado' },
          badge: { en: 'STYLE STUDIO', es: 'STYLE STUDIO' },
          what: {
            en: 'Organizes every visual customization of Results inside "✨ Style Studio" with 4 clear sub-categories (Layout & Info, Shapes & Colors, FX & Pattern, Header & Pack), cleanly separated from the "🏅 Players (Top 8/12)" data editor.',
            es: 'Organiza toda la personalización visual de Results dentro de "✨ Style Studio" en 4 subcategorías claras (Layout e Info, Formas y Colores, FX y Patrón, Cabecera y Pack), separadas del editor de datos "🏅 Jugadores (Top 8/12)".'
          },
          controls: [
            { name: '📐 Layout & Info', desc: { en: 'Player Info alignment/vertical pos/scrim/scale/X-Y offsets, Rank Badge (1ST–8TH) position/scale & Card Gap, and Character Art Window (Fit, Focus Y, Strip Width, Edge Fade + 1-click Close-Up / Full Body / Wide Left presets).', es: 'Alineación, posición vertical, fondo legible, escala y X/Y de info del jugador; insignia de puesto (1º–8º), separación entre tarjetas y ventana de arte (Encaje, Foco Y, Ancho, Difuminado + presets Primer Plano / Cuerpo Completo).' } },
            { name: '🎨 Shapes & Colors', desc: { en: 'Layout Override (all 12 engines), Global Card Shape & Border Style/FX/Width/Cut/Color, Display Font, Flag & Avatar modes, Backdrop Mode (Theme/Custom/Transparent), Accent & Champion Gold colors, Global Zoom/Y, and visibility toggles (Crown, Sponsor, Char Name, Handles, Seed, Entrants).', es: 'Override de Layout (los 12 motores), Forma y Borde/FX/Grosor/Corte/Color de tarjeta, Fuente, modos de Bandera/Avatar, Fondo (Tema/Personalizado/Transparente), Acento y Oro Campeón, e interruptores de visibilidad.' } },
            { name: '✨ FX & Pattern', desc: { en: 'Staggered Entry Animation, Speed, Stagger Delay (ms), Ambient FX, Card Idle Motion, and Animated Backdrop Pattern (type, direction, speed, opacity, scale).', es: 'Animación de entrada escalonada, velocidad, retraso entre tarjetas (ms), FX ambientales, movimiento en reposo y Patrón de fondo animado.' } },
            { name: '🏷️ Header & Pack', desc: { en: 'Event Title, Subtitle, Entrants count, Date/Footer, Event Logo Studio picker, and Game & Character Render Pack selector.', es: 'Título del evento, Subtítulo, nº de Inscritos, Fecha/Pie, acceso al Event Logo Studio y selector de Juego / Pack de personajes.' } }
          ]
        },
        {
          id: 'res-players',
          icon: '🏅',
          shortTitle: { en: 'Players & Standings Sync', es: 'Jugadores y Sincronización' },
          title: { en: 'Managing Players, Individual Cards & Start.gg / Challonge Standings', es: 'Gestión de Jugadores, Tarjetas Individuales y Standings de Start.gg / Challonge' },
          what: {
            en: 'Allows both manual Top 8/Top 12 editing and 1-click import from Layer 1 synced standings (Start.gg / Challonge) or the live Scorebar match.',
            es: 'Permite tanto editar a mano el Top 8/Top 12 como importar en 1 clic los standings sincronizados de Capa 1 (Start.gg / Challonge) o del combate activo del Scorebar.'
          },
          steps: {
            en: [
              'For synced tournaments: click "✓ Apply Standings" (top bar) or "🔄 Sync Now" — badge displays PROVISIONAL during live play or FINAL when completed.',
              'Toggle "Show Top 12 (9th × 4)" if you want to include the 4 players tied for 9th place.',
              'Edit any player’s Sponsor, Name, Country/Region Flags, Character, @Handle, or upload a custom player photo.',
              'Click the 🎯 button on any player row to expand their individual framing (Zoom, X, Y, Flip), Seed, Secondary Characters, and Individual Card Shape override!'
            ],
            es: [
              'En torneos sincronizados: pulsa "✓ Aplicar Clasificación" (barra superior) o "🔄 Sincronizar ahora" — la insignia indica PROVISIONAL en curso o FINAL al concluir.',
              'Activa "Mostrar Top 12 (9º × 4)" si quieres incluir la fila extra de los cuatro 9º puestos.',
              'Edita a mano Sponsor, Nombre, Banderas, Personaje, @Usuario o sube una foto de perfil.',
              'Pulsa el botón 🎯 en cualquier fila para desplegar su encuadre individual (Zoom, X, Y, Volteo), Seed, Personajes secundarios y Forma individual de esa tarjeta.'
            ]
          },
          tips: {
            en: [
              'Applying Standings in Results NEVER overwrites your Brackets or Scorebar overlays — each workspace stays safely isolated.'
            ],
            es: [
              'Aplicar standings en Results NUNCA modifica ni sobrescribe tus overlays de Brackets ni de Scorebar: cada espacio de trabajo está aislado.'
            ]
          }
        }
      ]
    },

    /* =====================================================================
       5. TOURNAMENTS WORKSPACE
       ===================================================================== */
    {
      id: 'tournaments',
      icon: '🏆',
      shortTitle: { en: 'Tournaments', es: 'Tournaments' },
      badge: { en: 'TAB 5 · START.GG, CHALLONGE & TO WORKFLOW', es: 'PESTAÑA 5 · START.GG, CHALLONGE Y FLUJO TO' },
      title: { en: 'Tournaments — Start.gg, Challonge, Sync Data & Live Workflow Guide', es: 'Tournaments — Guía de Start.gg, Challonge, Sync Data y Flujo en Directo' },
      summary: {
        en: 'Connect Start.gg, Challonge, or Offline Demo in 1 click, follow the 4-Step Tournament Organizer Workflow, understand Layer 1 Sync Data vs OBS Live safety, manage the Stream Queue with ⏮ Prev / ⏭ Next, track Seeding, and export Match History.',
        es: 'Conecta Start.gg, Challonge o Demo Offline en 1 clic, sigue el Flujo Guiado de 4 Pasos para organizadores, comprende Capa 1 Sync Data vs OBS Live, gestiona la Cola de Stream con ⏮ Anterior / ⏭ Siguiente, controla Seeding e Historial.'
      },
      topics: [
        {
          id: 'trn-sync-data',
          icon: '🔄',
          shortTitle: { en: 'Sync Data (Layer 1 vs OBS)', es: 'Sync Data (Capa 1 vs OBS)' },
          title: { en: 'Sync Data Architecture: Why Syncing NEVER Overwrites OBS Automatically', es: 'Arquitectura de Sync Data: por qué Sincronizar NUNCA pisa OBS automáticamente' },
          badge: { en: 'CRITICAL CONCEPT', es: 'CONCEPTO CLAVE' },
          diagram: 'layer1VsLayer2',
          what: {
            en: 'A unified two-layer data pipeline: clicking "🔄 Sync Data" (or connecting a tournament) downloads entrants, seeds, pools, pool trees, Top 8/16/32 brackets, standings, sets, and stream queue into Layer 1 (data/tournament-sync.json) without touching live OBS (Layer 2: data/state.json).',
            es: 'Pipeline de datos en dos capas: al pulsar "🔄 Sincronizar Datos" (o conectar un torneo) se descargan inscritos, seeds, pools, árboles, brackets Top 8/16/32, standings, sets y cola de stream en Capa 1 (data/tournament-sync.json) sin tocar OBS en directo (Capa 2: data/state.json).'
          },
          purpose: {
            en: 'Gives you total confidence to refresh tournament data mid-stream, inspect upcoming sets, or check bracket updates without ever surprising viewers with an unintended overlay flash.',
            es: 'Te da seguridad total para actualizar datos en mitad del directo, revisar próximos combates o comprobar avances sin provocar nunca cambios imprevistos en pantalla.'
          },
          steps: {
            en: [
              'Step 1 (Import): Connect Start.gg, Challonge, or Demo — Connect automatically fetches & syncs all tournament data into Layer 1.',
              'Step 2 (Prepare OBS Overlays): Click "🚀 Load Into Overlays" ("Apply to OBS" in the top bar) once to populate Title, Official Logo, Brackets, Results, and VS Up Next while keeping 100% of your visual styles.',
              'Step 3 (Run Live Matches): Load stream sets from Tournaments or from the visual Synced Match drawer inside Scorebars / VS Splash.',
              'Step 4 (Switch / Close Event): Click "🧹 Clear Tournament" → "Clean Tournament Completely (Recommended)" to wipe old tournament data and caches with zero leftover residues while keeping all your visual designs.'
            ],
            es: [
              'Paso 1 (Importar): Conecta Start.gg, Challonge o Demo — Conectar importa y sincroniza todo automáticamente en Capa 1.',
              'Paso 2 (Preparar Overlays OBS): Pulsa "🚀 Cargar a OBS" una vez para volcar título, logo oficial, Brackets, Resultados y VS manteniendo el 100% de tus diseños.',
              'Paso 3 (Gestionar Directo): Carga sets desde Torneos o desde el desplegable visual de Combate Sincronizado en Scorebars / VS Splash.',
              'Paso 4 (Cambiar / Cerrar Evento): Pulsa "🧹 Limpiar Torneo" → "Limpiar Torneo por Completo (Recomendado)" para borrar todos los datos y cachés del evento anterior sin residuos y sin perder tus estilos.'
            ]
          },
          tips: {
            en: [
              'The top sync bar displays the provider (START.GG / CHALLONGE / DEMO), last sync timestamp, entrants/sets/pools/standings counts, and detected capabilities (e.g. Top 8/16 · 8 Pools).',
              'If a Start.gg/Challonge tournament has not started yet (UPCOMING) or has partial results, sync succeeds cleanly showing TBD slots and PROVISIONAL status.'
            ],
            es: [
              'La barra superior muestra el proveedor (START.GG / CHALLONGE / DEMO), hora de última sincronización, contadores de inscritos/sets/pools y capacidades detectadas (ej. Top 8/16 · 8 Pools).',
              'Si un torneo aún no ha empezado o está en curso, la sincronización funciona igualmente mostrando ranuras TBD y estado PROVISIONAL.'
            ]
          }
        },
        {
          id: 'trn-startgg',
          icon: '🟣',
          shortTitle: { en: 'Start.gg Setup', es: 'Conectar Start.gg' },
          title: { en: 'Start.gg Integration, Event Selection & Token Privacy', es: 'Integración con Start.gg, Eventos y Privacidad del Token' },
          what: {
            en: 'Direct GraphQL integration with Start.gg supporting full paginated entrants (no 64-player cap), multi-phase detection (Round Robin Pools → Top 16 → Top 8), Redemption exclusion, Stream Queue, official Event Logo caching, and score reporting.',
            es: 'Integración directa por GraphQL con Start.gg con paginación completa de inscritos (sin límite de 64), detección multifase (Pools Round Robin → Top 16 → Top 8), exclusión de Redemption, Cola de Stream, caché del Logo Oficial y reporte de resultados.'
          },
          steps: {
            en: [
              'Generate a free personal API token in Start.gg → Developer Settings (never share your token on stream!).',
              'In Tournaments → 🟣 Start.gg, paste your tournament URL or slug (e.g. https://www.start.gg/tournament/your-event/event/tekken-8) and paste your API token.',
              'By default, "Save Token on PC" is UNCHECKED (RAM-only for this session, never written to disk). Only check it on your personal trusted broadcast PC.',
              'Click "🔌 Connect & Import". If the tournament has multiple games/events, use the Event dropdown to switch — it re-syncs all sets, pools, brackets, standings, and entrants automatically.',
              'Optionally enable "Auto-Sync (15s)" to refresh Layer 1 in the background every 15 seconds (still never auto-overwriting OBS!).'
            ],
            es: [
              'Genera un token gratuito en Start.gg → Configuración de Desarrollador (¡nunca muestres tu token en pantalla en directo!).',
              'En Torneos → 🟣 Start.gg, pega el enlace o slug del torneo y pega tu token (aparece oculto con asteriscos).',
              'Por defecto "Guardar Token en PC" está DESMARCADO (solo vive en memoria RAM durante la sesión, nunca en disco). Márcalo solo en tu PC personal de confianza.',
              'Pulsa "🔌 Conectar e Importar". Si el torneo tiene varios juegos/eventos, cambia de evento en el desplegable: re-sincronizará automáticamente sets, pools, brackets, standings e inscritos.',
              'Opcionalmente activa "Auto-Sync (15s)" para refrescar Capa 1 cada 15 segundos en segundo plano (sin pisar jamás OBS).'
            ]
          },
          warnings: {
            en: [
              'If Start.gg returns an auth error (401/403), regenerate your token and verify you have admin/reporting permissions if you want to use "📤 Report Result". Reading public brackets works with any personal Start.gg token.'
            ],
            es: [
              'Si Start.gg devuelve error de autenticación (401/403), comprueba que el token sea válido y sin espacios. Para leer brackets públicos vale cualquier token personal; para usar "📤 Reportar Resultado" necesitas permisos de TO/admin en ese torneo.'
            ]
          }
        },
        {
          id: 'trn-challonge',
          icon: '🟠',
          shortTitle: { en: 'Challonge Setup', es: 'Conectar Challonge' },
          title: { en: 'Challonge Integration (Single-Stage & Group Stage Pools)', es: 'Integración con Challonge (Directo y Fase de Grupos)' },
          what: {
            en: 'Unified Challonge REST integration producing the exact same Layer 1 schema as Start.gg: Top 8/16/32 brackets, Group Stage Pools + Pool Trees, live provisional/final standings, full entrants roster, and score reporting.',
            es: 'Integración REST unificada con Challonge que produce el mismo esquema Capa 1 que Start.gg: brackets Top 8/16/32, Pools de Fase de Grupos + Árboles, clasificación provisional/final, lista completa de inscritos y reporte de resultados.'
          },
          steps: {
            en: [
              'Switch the provider tab to "🟠 Challonge".',
              'Paste the tournament URL or slug (for organization/subdomain events, use subdomain-slug format or paste the full URL) and enter your Challonge API key.',
              'Click "🔌 Connect & Import" — a single unified sync populates Sets, Brackets, Pools (if Two-Stage), Standings, and Entrants.',
              'Use "🚀 Load Into Overlays" to populate your OBS overlays while preserving all visual styles.'
            ],
            es: [
              'Cambia el proveedor a "🟠 Challonge".',
              'Pega la URL o slug del torneo (incluyendo subdominio si pertenece a una organización) e introduce tu clave API de Challonge.',
              'Pulsa "🔌 Conectar e Importar": una sola llamada carga Sets, Brackets, Pools (si es torneo en dos fases), Clasificación e Inscritos.',
              'Pulsa "🚀 Cargar a OBS" para rellenar tus overlays conservando todos tus diseños.'
            ]
          }
        },
        {
          id: 'trn-live-queue',
          icon: '🎮',
          shortTitle: { en: 'Queue, Prev/Next & Report', es: 'Cola, Anterior/Sig. y Reportar' },
          title: { en: 'Stream Queue, Active Match Bar (⏮ Prev / ⏭ Next / Report) & Seeding', es: 'Cola de Stream, Barra de Combate Activo (⏮ Anterior / ⏭ Siguiente) y Seeding' },
          what: {
            en: 'Live broadcast match management across the Tournaments queue, the global Active Match Bar (#active-match-bar), and the visual Synced Match Drawers in Scorebars & VS Splash.',
            es: 'Gestión en directo de combates desde la cola de Torneos, la barra global de Combate Activo (#active-match-bar) y los desplegables visuales de Scorebars y VS Splash.'
          },
          controls: [
            { name: '⏮ Prev (with Session History)', desc: { en: 'Jumps back to the previous match you operated (up to 20 matches) AND restores the score you had before advancing — lifesaver if you forgot to fix a point or report a set!', es: 'Vuelve al combate anterior en el que estuviste (historial de hasta 20 combates) Y restaura el marcador que tenías antes de cambiar: salvavidas si olvidaste corregir un punto o reportar un set.' } },
            { name: '⏭ Next in Queue', desc: { en: 'Advances cleanly to the next open/stream set in your queue.', es: 'Avanza al siguiente combate abierto o asignado a stream en tu cola.' } },
            { name: '📤 Report Result', desc: { en: 'Submits the current Scorebar result back to Start.gg / Challonge (with confirmation summary) and automatically re-syncs Layer 1 so brackets update right away.', es: 'Envía el resultado actual del Scorebar a Start.gg / Challonge (con resumen de confirmación) y re-sincroniza automáticamente Capa 1 para actualizar el bracket.' } },
            { name: '⚔️ VS / 💾 History / 🔒 Lock', desc: { en: 'Send active set to VS Splash, save set to local Match History, or Lock the active match against accidental overwrites.', es: 'Envía el set activo a VS Splash, guárdalo en el Historial local o bloquéalo con candado contra cambios accidentales.' } },
            { name: '🎯 Seeding & Phases Sub-Tab', desc: { en: 'Toggle Initial Event Seed vs Phase Seed, control seed visibility across Scorebar / VS / Results, search entrants, and click "Sync Live P1/P2 Seeds".', es: 'Alterna entre Seed Inicial del Evento y Seed de Fase, activa/desactiva semillas en Scorebar / VS / Results, busca participantes y sincroniza seeds en vivo.' } },
            { name: '📜 Match History & H2H Sub-Tab', desc: { en: 'Tracks recorded sets, computes live Head-to-Head records for the active P1 vs P2 matchup, and exports history to JSON or CSV.', es: 'Registra sets jugados, calcula el cara a cara (Head-to-Head) en vivo para el J1 vs J2 actual y exporta el historial a JSON o CSV.' } }
          ]
        },
        {
          id: 'trn-demo-clear',
          icon: '🧹',
          shortTitle: { en: 'Demo & Clean Clear', es: 'Demo y Limpieza Total' },
          title: { en: 'Offline Demo Mode (13 Games) & Atomic Clean Tournament', es: 'Modo Demo Offline (13 Juegos) y Limpieza Atómica de Torneo' },
          what: {
            en: 'A 100% offline tournament simulator (64 entrants, 4 pools, stream queue, Top 8/16/32 brackets, standings across 13 games) plus the atomic "🧹 Clear Tournament" tool.',
            es: 'Simulador 100% offline de torneo (64 inscritos, 4 pools, cola de stream, brackets Top 8/16/32 y standings en 13 juegos) más la herramienta atómica "🧹 Limpiar Torneo".'
          },
          purpose: {
            en: 'Lets you rehearse your entire OBS show and Style Studio offline before tournament day, then cleanly wipe all demo or previous-event data with zero leftover names, logos, or cached brackets.',
            es: 'Te permite ensayar todo el stream en OBS y tu Style Studio sin internet antes del evento, y luego limpiar por completo cualquier torneo demo o anterior con 0% de nombres, logos o cachés residuales.'
          },
          steps: {
            en: [
              'To rehearse offline: select "⚡ Demo (Offline)", pick any of the 13 games, and click "🔌 Connect & Import".',
              'When switching to a real tournament (or ending the event): click "🧹 Clear Tournament" (in Tournaments or the top global bar).',
              'Choose "🧹 Clean Tournament Completely (Recommended)" to atomically erase old tournament data, pools, brackets, active match, and auto-logos across ALL overlays while preserving 100% of your designs, presets, SFX, and API tokens.'
            ],
            es: [
              'Para ensayar sin internet: elige "⚡ Demo (Offline)", selecciona cualquiera de los 13 juegos y pulsa "🔌 Conectar e Importar".',
              'Al cambiar a un torneo real (o terminar el evento): pulsa "🧹 Limpiar Torneo" (en Torneos o en la barra global superior).',
              'Elige "🧹 Limpiar Torneo por Completo (Recomendado)" para vaciar de forma atómica datos, pools, brackets, combate activo y logos automáticos en TODOS los overlays conservando el 100% de tus diseños, presets, SFX y tokens.'
            ]
          }
        }
      ]
    },

    /* =====================================================================
       07. OVERLAY STUDIO — CUSTOM SCOREBARS, WINGS, RECOLOR & LOWER-THIRDS
       ===================================================================== */
    {
      id: 'overlay-studio',
      icon: '🎨',
      shortTitle: { en: 'Overlay Studio', es: 'Overlay Studio' },
      badge: { en: 'CUSTOM SCOREBARS · ZERO CODE', es: 'MARCADORES CUSTOM · SIN CÓDIGO' },
      title: { en: 'Overlay Studio — Create Custom Scorebars from Your Own PNGs', es: 'Overlay Studio — Crea tus Propios Marcadores desde PNG' },
      summary: {
        en: 'Practical visual guide to every Overlay Studio screen & submenu: what "Wings" and "Center Plate" mean, the fastest way to start (upload ONLY P1 Wing and auto-mirror to P2!), multi-layer live recoloring, round-orb hole punching, custom Event Bar / Commentators plates, contrast backdrops, and .fgcpack.zip sharing.',
        es: 'Guía visual y directa al grano de cada pantalla y submenú de Overlay Studio: qué son las "Alas" y la "Placa Central", la forma más rápida de empezar (subir SOLO el Ala P1 y clonarla en espejo a P2), piezas recoloreables por capas, perforar huecos de orbes de ronda, placas de Evento/Comentaristas, pantallas de contraste Blanco/Negro y compartir en .fgcpack.zip.'
      },
      topics: [
        {
          id: 'os-concepto-alas',
          icon: '🦅',
          shortTitle: { en: 'Wings Concept & Paths', es: 'Qué son las Alas y Opciones' },
          title: { en: 'What Are "Wings", "Center Plate" & the 3 Ways to Build Your Overlay', es: '¿Qué llamamos "Alas", "Placa Central" y las 3 Formas de Crear tu Marcador?' },
          badge: { en: 'START HERE · 30 SECONDS', es: 'EMPIEZA AQUÍ · 30 SEGUNDOS' },
          diagram: 'overlayStudioAnatomyDiagram',
          what: {
            en: 'We call the left player bar "P1 Wing" and the right player bar "P2 Wing" because they extend outward like wings from the middle "Center Plate" (where Round & Format sit above the game timer).',
            es: 'Llamamos "Ala P1" a la barra/placa del Jugador 1 (izquierda) y "Ala P2" a la del Jugador 2 (derecha) porque salen desde el centro hacia los lados como las alas de un avión. En medio va la "Placa Central" (Ronda y Formato, encima del reloj del juego).'
          },
          purpose: {
            en: 'Shows you the exact pieces of a fighting-game scorebar and lets you choose the easiest workflow for your artwork without getting overwhelmed.',
            es: 'Entender en 30 segundos qué piezas forman un marcador y elegir la forma más rápida y cómoda según cómo tengas dibujado tu diseño.'
          },
          controls: [
            { name: { en: '◀️ P1 Wing (Left Bar)', es: '◀️ Ala P1 (Barra Izquierda)' }, desc: { en: 'The left graphic plate holding P1 Flag, Sponsor + Name, and Score. Export it EMPTY (transparent PNG, zero text or flags painted on it).', es: 'La placa izquierda donde irán la bandera, sponsor, nombre y puntuación de J1. Expórtala VACÍA (PNG transparente, sin textos ni números pintados encima).' } },
            { name: { en: '▶️ P2 Wing (Right Bar — Auto-Cloned!)', es: '▶️ Ala P2 (Derecha — ¡Se clona sola!)' }, desc: { en: 'You do NOT need to draw P2 separately if both sides are symmetric: upload ONLY P1 Wing and the studio mirrors it to P2 automatically (and lets you shift P2 color independently!).', es: 'Si los dos lados son simétricos NO hace falta dibujar P2: sube SOLO el Ala P1 y la app la clona volteada en espejo hacia P2 (¡y además te deja cambiarle el color a P2 sin Photoshop!).' } },
            { name: { en: '🏆 Center Plate (Optional)', es: '🏆 Placa Central (Opcional)' }, desc: { en: 'Small top-center bar/badge for "WINNERS FINALS · FT3" above the timer. Skip it if your design puts the round text clean without a plate.', es: 'Placa o pastilla central superior para "WINNERS FINALS · FT3" encima del reloj. Si tu diseño lleva el texto limpio sin fondo, déjala vacía.' } },
            { name: { en: '🏷️ Event Bar & 🎙️ Commentators (Optional)', es: '🏷️ Barra de Evento y 🎙️ Comentaristas' }, desc: { en: 'Optional bottom broadcast plates. If you upload them, they automatically replace the built-in Event Bar / Commentators in OBS.', es: 'Placas inferiores opcionales. Si las subes, sustituyen automáticamente la Barra de Evento y Comentaristas estándar en OBS.' } }
          ],
          tips: {
            en: [
              'Recommended for 90% of designs: choose "🧩 Modular Pieces (Wings + Center)" and upload ONLY your P1 Wing PNG first. You can clone/mirror to P2 in 1 click, recolor P2, and keep independent Left (←) / Right (→) OBS entry animations.',
              'Want asymmetric art (different graphic on P1 vs P2)? Simply uncheck "🪞 Mirror P1" and upload a separate P2 Wing PNG.',
              'Want multiple recolorable parts (like Kazuya gloves + name shadow + FT plate)? Export each part as its own PNG and add them with "+ Side Piece (P1+P2)" or "+ Center Piece".',
              'Already flattened everything into one 1920×1080 transparent PNG? Use "🖼️ 1 Full Image (1920×1080)" — just remember it animates as a single block instead of split wings.'
            ],
            es: [
              'Recomendación práctica para empezar: elige "🧩 Por Piezas (Alas + Centro)" y sube ÚNICAMENTE tu Ala P1. La app la voltea a P2 al instante, te deja cambiarle el color y mantiene animaciones separadas (izquierda ←, derecha →, centro ↓) en OBS.',
              '¿Tu P1 y P2 son dibujos distintos (asimétricos)? Desmarca "🪞 Espejar P1" y sube el PNG de P2 por separado.',
              '¿Quieres poder cambiar el color de cada parte por separado (ej. Guante, Sombra del Nombre, Barra FT)? Exporta cada capa en PNG suelto y añádelas con "+ Pieza Lateral (P1+P2)" o "+ Pieza Central".',
              '¿Ya tienes todo unido en un solo PNG 1920×1080 transparente? Usa "🖼️ 1 Imagen Completa (1920×1080)" (ten en cuenta que entrará animado como 1 bloque único).'
            ]
          }
        },
        {
          id: 'os-hub-referencias',
          icon: '🏠',
          shortTitle: { en: 'Hub & 1080p Base Refs', es: 'Inicio y Referencias 1080p' },
          title: { en: 'Studio Hub & 1080p Base References Downloader (Before Photoshop/Canva)', es: 'Inicio Studio y Referencias Base 1080p (Antes de abrir Photoshop / Canva)' },
          badge: { en: 'STEP 0 · DESIGN PREP', es: 'PASO 0 · ANTES DE DISEÑAR' },
          diagram: 'overlayStudioWorkflowDiagram',
          media: [
            {
              src: '/assets/tutorials/os-hub-overview.jpg',
              kind: 'img',
              badge: { en: 'STUDIO HUB', es: 'INICIO STUDIO' },
              caption: { en: 'Studio Hub: switch modules (Scorebars / upcoming Results), create new overlays, grab 1080p game references, or manage saved custom scorebars.', es: 'Inicio Studio: cambia de módulo (Marcadores / futuros Resultados), crea diseños nuevos, descarga referencias 1080p o gestiona tus marcadores guardados.' }
            },
            {
              src: '/assets/tutorials/os-refs-download.webp',
              kind: 'gif',
              badge: { en: 'GIF · 7 GAMES', es: 'GIF · 7 JUEGOS' },
              caption: { en: '1-click Base References (1080p) picker: download the real gameplay screenshot (Preview) OR transparent HUD Safe-Zone Guide for any of the 7 games.', es: 'Selector Referencias Base (1080p): descarga en 1 clic la captura real del juego (Preview) o la Guía HUD transparente de los 7 juegos.' }
            }
          ],
          what: {
            en: 'The landing screen of Overlay Studio where you start new custom scorebars, open/duplicate/export/delete existing ones, and download pixel-accurate 1920×1080 game reference files.',
            es: 'La pantalla principal de Overlay Studio donde creas marcadores nuevos, gestionas los que ya tienes guardados y descargas las imágenes de referencia exactas en 1920×1080 para diseñar sin fallar ni un píxel.'
          },
          steps: {
            en: [
              'Before drawing in Photoshop, Canva, Figma, Photopea or GIMP, click "🖼️ Base References (1080p) ▾".',
              'Click "🖼️ Preview" next to your game (Tekken 8, SF6, 2XKO, Fatal Fury, Smash, Avatar, MK1) to download a pixel-exact 1920×1080 gameplay screenshot — place it as your bottom layer in Photoshop so you see health bars, portraits and round orbs in real scale.',
              'Optionally click "📐 Guide" to also download the transparent 1920×1080 HUD Safe-Zone PNG (RED = game HUD do not cover, GREEN = safe wing zone, CYAN CIRCLES = exact round orbs).',
              'IMPORTANT: hide or delete the Preview/Guide layer before exporting your transparent PNG!',
              'Back in Studio Hub, type a Scorebar Name, pick your Target Game, and click "🧩 Modular Pieces (Wings + Center)" (or drag your PNG straight onto the card!).'
            ],
            es: [
              'Antes de ponerte a diseñar en Photoshop, Canva, Figma, Photopea o GIMP, pulsa "🖼️ Referencias Base (1080p) ▾".',
              'Pulsa "🖼️ Preview" en tu juego (Tekken 8, SF6, 2XKO, Fatal Fury, Smash, Avatar o MK1) para descargar la captura real 1920×1080 del juego: ponla como capa base abajo del todo en tu editor para cuadrar barras de vida, retratos y orbes al píxel.',
              'Si además quieres las cajas de zona segura, pulsa "📐 Guía HUD": ROJO = HUD del juego (no tapar), VERDE = zona segura de Alas/Centro, CÍRCULOS CIAN = posición exacta de los orbes de ronda.',
              'IMPORTANTE: oculta esa capa de Preview/Guía antes de exportar tu PNG transparente.',
              'De vuelta en Inicio Studio, escribe un nombre, elige el juego y pulsa "🧩 Por Piezas (Alas + Centro)" (¡o arrastra tu PNG directamente encima de la tarjeta!).'
            ]
          },
          controls: [
            { name: { en: '🎛️ Scorebars / 🏆 Results (Soon)', es: '🎛️ Marcadores / 🏆 Resultados (Pronto)' }, desc: { en: 'Top scope switcher preparing Overlay Studio for future Custom Results / Top 8 templates alongside Scorebars.', es: 'Selector superior preparado para cuando se añadan también plantillas custom de Resultados / Top 8 junto a Marcadores.' } },
            { name: { en: '✏️ Resume "<Overlay>" → / 🏠 Studio Hub', es: '✏️ Continuar "<Overlay>" → / 🏠 Inicio Studio' }, desc: { en: 'Jump straight back into your last edited overlay from Hub, or return to Hub anytime from the Editor topbar.', es: 'Vuelve en 1 clic a tu último diseño abierto, o regresa al Inicio Studio desde la barra superior del editor.' } },
            { name: { en: '📂 My Custom Scorebars', es: '📂 Mis Marcadores Custom' }, desc: { en: 'Live miniature gallery showing BOTH wings at real scale with 1-click Edit, Use/Live, Export .zip, Duplicate & 2-click Delete.', es: 'Galería con miniaturas reales (ambas alas + centro) y botones rápidos de Editar, Usar/Activo, Exportar .zip, Duplicar y Eliminar en 2 clics.' } }
          ]
        },
        {
          id: 'os-paso1-alas',
          icon: '🖼️',
          shortTitle: { en: 'Step 1 · Upload Wings', es: 'Paso 1 · Subir Alas' },
          title: { en: 'Step 1 (Artwork): What to Upload, How to Upload & Auto-Mirror P1 → P2', es: 'Paso 1 (Imagen): Qué Subir, Cómo Subirlo y Clonar Ala P1 → P2 en Espejo' },
          badge: { en: 'STEP 1 · CORE ARTWORK', es: 'PASO 1 · ARTE BASE' },
          media: [
            {
              src: '/assets/tutorials/os-step1-wings.jpg',
              kind: 'img',
              badge: { en: 'STEP 1 · WINGS', es: 'PASO 1 · ALAS' },
              caption: { en: 'Step 1 Artwork sidebar: upload P1 Wing, keep Mirror P1 enabled (auto-flips to P2 with independent color), and optionally add Center Plate.', es: 'Paso 1 Imagen: sube el Ala P1, deja Espejar P1 activado (se clona volteada a P2 con color propio) y añade la Placa Central si quieres.' }
            }
          ],
          what: {
            en: 'Where you upload your graphic files (PNG, WebP, SVG, GIF or transparent WebM video) and decide whether P2 mirrors P1 automatically or uses its own artwork.',
            es: 'El submenú donde subes tus imágenes (PNG, WebP, SVG, GIF o vídeo WebM transparente) y eliges si el Ala P2 se clona automáticamente en espejo desde P1 o lleva un archivo aparte.'
          },
          steps: {
            en: [
              'Upload ONLY "◀️ P1 Wing (Left Bar)": drag & drop or click Upload PNG. Cropped wings of any size (e.g. 520×64 px) work great — no need to pad them to 1920×1080!',
              'Check "▶️ P2 Wing (Right Bar)": with "🪞 MIRROR P1" checked (default), P2 appears flipped horizontally right away. Drag P1 on the canvas and P2 mirrors symmetrically.',
              'Want different art on P2 (e.g. asymmetric badge or text)? Uncheck "🪞 MIRROR P1" and upload your separate P2 PNG.',
              'Optional "🏆 Center Plate": upload your center round/FT graphic and it centers automatically at the top middle.',
              'Optional Extra Graphics (bottom of Step 1): "🧤 Front Overlay Art" sits ABOVE player names (ideal for overlapping gloves/sparks/frames), and "🔥 Custom Match Point Image" appears ONLY when a player reaches Match Point.'
            ],
            es: [
              'Sube ÚNICAMENTE "◀️ Ala P1 (Barra Izquierda)": arrastra tu PNG transparente o pulsa Subir PNG. Puedes subirla recortada a su tamaño real (ej. 520×64 px), ¡no hace falta rellenarla a 1920×1080!',
              'Mira "▶️ Ala P2 (Barra Derecha)": al tener "🪞 ESPEJAR P1" activado por defecto, tu Ala P1 se clona volteada al lado derecho al instante. Si la mueves o redimensionas en el lienzo, P2 se mueve simétrico.',
              '¿Necesitas un dibujo distinto en P2 (por ejemplo, texto fijo o adorno asimétrico)? Desmarca "🪞 ESPEJAR P1" y sube el archivo de P2 aparte.',
              'Opcional "🏆 Placa Central": sube tu placa de ronda/FT y se centra sola arriba en medio.',
              'Opcional al final del Paso 1: "🧤 Adorno Delantero" se dibuja POR ENCIMA de los textos (brillos, puños o marcos que muerden la barra), e "🔥 Imagen Match Point" solo aparece automáticamente cuando alguien llega a punto de partido.'
            ]
          },
          tips: {
            en: [
              'Smart Cropped-Wing Rescue: if you accidentally drop a small cropped wing into the "1 Full 1080p PNG" slot, Overlay Studio automatically detects it and converts it to P1 Wing + Mirrored P2 Wing so it never stretches!',
              'Use the 🔒 Lock icon on any artwork card once positioned so you never accidentally drag the background while moving player names.'
            ],
            es: [
              'Rescate inteligente: si por despiste sueltas un ala recortada en el modo "1 PNG Completo 1080p", Overlay Studio la detecta sola y la convierte en Ala P1 + Espejo P2 para que jamás se deforme.',
              'Cuando una pieza ya esté clavada en su sitio, pulsa su icono 🔒 Candado para no moverla sin querer al arrastrar nombres o banderas.'
            ]
          }
        },
        {
          id: 'os-paso1-piezas-recolor',
          icon: '🎨',
          shortTitle: { en: 'Multi-Part & Live Recolor', es: 'Piezas por Capas y Color' },
          title: { en: 'Multi-Layer Pieces & Live Recoloring (Glove, Name Shadow, FT Bar, Studs...)', es: 'Piezas por Capas y Recoloreado en Vivo (Guante, Sombra, Barra FT, Tachuelas...)' },
          badge: { en: 'PRO DESIGN · ZERO PHOTOSHOP', es: 'CAMBIO DE COLOR EN VIVO' },
          diagram: 'overlayStudioRecolorDiagram',
          media: [
            {
              src: '/assets/tutorials/os-recolor-modes.webp',
              kind: 'gif',
              badge: { en: 'GIF · LIVE PALETTES', es: 'GIF · COLOR EN VIVO' },
              caption: { en: 'One single custom scorebar recolored live across Crimson, Obsidian Gold, Reina Purple, Emerald & EVO Navy using Color 3D + Color Links.', es: 'Un mismo marcador custom recoloreado al vuelo en Carmesí, Oro, Morado, Esmeralda y Azul EVO gracias a Color 3D y los Enlaces de Color.' }
            }
          ],
          what: {
            en: 'Lets you upload separate PNG layers (e.g. Glove, Name Shadow Bar, Center FT Plate, Metallic Studs) and recolor each one independently — either in Overlay Studio OR live during a tournament from Marcadores → Style Studio.',
            es: 'Te permite subir partes separadas en PNG (ej. Guante, Sombra del Nombre, Placa FT, Tachuelas) y cambiar el color de cada parte independientemente tanto en Overlay Studio como en directo desde Marcadores → Style Studio.'
          },
          steps: {
            en: [
              'In Photoshop/Canva, hide all other layers and export each colorable part as its own transparent PNG (e.g. glove_p1.png, name_shadow_p1.png, studs_p1.png, ft_bar.png).',
              'In Step 1 → "🧩 Add Extra Graphic Piece (Multi-Part Overlay)", click "+ 🪞 Side Piece (P1+P2)" for parts that exist on both sides (auto-clones P1 → P2!) or "+ 🏆 Center Piece" for center elements.',
              'Name each piece clearly (e.g. "Glove", "Name Shadow") and order which piece sits in front using the ▲ / ▼ arrows.',
              'Choose the recolor mode on each piece: use "🎨 3D Color" for shaded/beveled graphics (keeps all 3D volume & shadows!), "💧 Alpha Fill" for flat shapes/shadows, "🌈 Hue" to shift an accent stripe on a dark bar, or "Original" to leave it untouched.',
              'Pick its "Scorebars Color Link": bind main plates to 🔗 P1/P2 Primary, background shadows to 🔗 Plate Surface / Fondo, FT bars to 🔗 Center / FT, independent parts to 🎛 Own Color, or metallic logos/studs to 🔒 Keep Original Art (Never Tint).'
            ],
            es: [
              'En tu editor (Photoshop/Canva), exporta cada parte que quieras poder teñir en su propio PNG transparente (ej. guante_p1.png, sombra_nombre_p1.png, tachuelas_p1.png, barra_ft.png).',
              'En Paso 1 → "🧩 Añadir Otra Pieza Gráfica (Por Capas)", pulsa "+ 🪞 Pieza Lateral (P1+P2)" para piezas que van a ambos lados (¡se clona P1 → P2 sola!) o "+ 🏆 Pieza Central" para el centro.',
              'Ponle un nombre claro a cada pieza ("Guante", "Sombra") y ajusta qué pieza va delante o detrás con las flechas ▲ / ▼.',
              'Elige el modo de color en cada pieza: "🎨 Color 3D" para piezas con volumen, brillos o degradados (conserva todo el sombreado 3D), "💧 Tinte Alfa" para sombras o barras planas, "🌈 Tono" para rotar solo un acento de color, u "Original" para dejarla tal cual.',
              'Elige su "Enlace de Color en Marcadores": vincula las placas principales a 🔗 J1/J2 Primario, la sombra de fondo a 🔗 Superficie / Fondo, la barra FT a 🔗 Centro / FT, piezas libres a 🎛 Color Propio, o logos/tachuelas a 🔒 Mantener Arte Original (No Teñir).'
            ]
          },
          tips: {
            en: [
              'Tip for best recoloring results: export your base piece in clean WHITE, LIGHT GRAY, or bright saturated color — "🎨 3D Color" even recolors dark/black shaded bars cleanly while preserving highlights!',
              'Once active in Marcadores, EVERY visible graphic piece appears in the "🎨 Live Custom Piece Colors" chip bar: click a piece on the preview to highlight its chip in cyan, recolor THAT single piece independently (even while a Style Studio Gradient/Solid palette is active!), clear single overrides with ✕, copy P1 → P2, or click "💾 Save to Custom" to save your new look permanently!'
            ],
            es: [
              'Truco maestro: si quieres máximo brillo al recolorear, exporta la pieza base en blanco/gris claro o color vivo; aun así, "🎨 Color 3D" también tiñe piezas rojas u oscuras conservando luces y degradados.',
              'Al activarlo en Marcadores, TODAS las piezas visibles aparecen en "🎨 Colores en Vivo de las Piezas": haz clic en una pieza en la preview para resaltarla en cian, cambia el color de ESA única pieza sin alterar las demás (¡incluso con una paleta/degradado activo!), limpia piezas sueltas con ✕, copia J1 → J2 o pulsa "💾 Guardar en Custom" para guardarlo como diseño base.'
            ]
          }
        },
        {
          id: 'os-paso1-inferiores',
          icon: '🏷️',
          shortTitle: { en: 'Step 1 · Event & Casters', es: 'Paso 1 · Evento y Casters' },
          title: { en: 'Step 1 (Bottom Plates): Custom Event Bar & Commentators Lower-Thirds', es: 'Paso 1 (Placas Inferiores): Barra de Evento y Comentaristas Custom' },
          badge: { en: 'OPTIONAL · AUTO-REPLACE OBS', es: 'OPCIONAL · AUTO-SUSTITUYE OBS' },
          media: [
            {
              src: '/assets/tutorials/os-step1-lowerthirds.jpg',
              kind: 'img',
              badge: { en: 'LOWER-THIRDS', es: 'PLACAS INFERIORES' },
              caption: { en: 'Upload custom Event Bar & Commentators PNGs in Step 1: live Title/Subtitle and Caster 1/2 slots auto-create at the bottom of the 1080p canvas.', es: 'Sube tus PNG de Barra de Evento y Comentaristas en el Paso 1: los textos en vivo (Título, Subtítulo y Caster 1/2) se colocan solos abajo.' }
            }
          ],
          what: {
            en: 'Optional custom graphic plates at the bottom of the 1920×1080 frame for your Tournament Event Bar and Commentators booth, fully synced with Marcadores toggles and Event Bar Studio.',
            es: 'Placas gráficas opcionales en la parte inferior del lienzo 1920×1080 para tu Barra de Evento y Comentaristas, 100% conectadas con los interruptores y controles de Marcadores.'
          },
          steps: {
            en: [
              'Scroll down inside Step 1 to "🏷️ Event Bar & 🎙️ Commentators Plates".',
              'Drop or upload your Event Bar PNG (e.g. 600×84 px transparent) — Overlay Studio places it at bottom-center and auto-creates live Event Title & Subtitle text layers inside it.',
              'Drop or upload your Commentators PNG (e.g. 760×84 px transparent) — Caster 1 & Caster 2 Name + @Handle slots are auto-created inside it.',
              'Toggle "🏷️ Test Event" and "🎙️ Test Casters" in the top Studio toolbar to preview and adjust text placement (you can also enable Event Ticker, Event Logo, Caster 3, or Casters Logo in Step 2!).',
              'Each plate has its own 3D Color / Alpha Fill / Hue strip so it matches your broadcast palette or reacts live to Event Bar custom colors.'
            ],
            es: [
              'Baja un poco en el Paso 1 hasta "🏷️ Placas de Evento y 🎙️ Comentaristas".',
              'Sube o arrastra tu PNG de Barra de Evento (ej. 600×84 px transparente): se coloca abajo al centro y crea automáticamente los textos en vivo de Título y Subtítulo del Evento dentro de la placa.',
              'Sube o arrastra tu PNG de Comentaristas (ej. 760×84 px transparente): crea automáticamente los huecos en vivo de Comentarista 1 y 2 (Nombre + @Usuario).',
              'Usa los botones "🏷️ Ver Evento" y "🎙️ Ver Casters" en la barra superior para previsualizarlas y ajustarlas (en el Paso 2 puedes activar también Ticker, Logo de Evento, Caster 3 o Logo de Casters).',
              'Cada placa tiene sus controles de Color 3D / Tinte Alfa / Tono y responde en directo a los colores de Event Bar Studio.'
            ]
          },
          tips: {
            en: [
              'Smart Auto-Replace: if you do NOT upload a custom Event Bar or Commentators plate, the normal built-in Event Bar / Commentators still work automatically in OBS.',
              'Zero-Overlap Auto-Stack: turning ON both Event Bar and Commentators simultaneously in OBS stacks Commentators cleanly above Event Bar automatically — and top Scorebar Global Scale/Offset NEVER pushes bottom plates off-screen!'
            ],
            es: [
              'Sustitución inteligente: si NO subes placa custom de Evento o Comentaristas, OBS seguirá mostrando las nativas con total normalidad.',
              'Cero solapamientos: si activas Barra de Evento y Comentaristas a la vez en directo, Comentaristas sube automáticamente encima de la Barra de Evento sin pisarse nunca.'
            ]
          }
        },
        {
          id: 'os-paso2-elementos',
          icon: '🧩',
          shortTitle: { en: 'Step 2 · Live Elements', es: 'Paso 2 · Elementos en Vivo' },
          title: { en: 'Step 2 (Elements): Auto-Fit Scanner, Live Data & Live Mirror Dragging', es: 'Paso 2 (Elementos): Auto-Encajar Textos, Datos en Vivo y Arrastre en Espejo' },
          badge: { en: 'STEP 2 · PLACEMENT', es: 'PASO 2 · COLOCACIÓN' },
          media: [
            {
              src: '/assets/tutorials/os-step2-elements.jpg',
              kind: 'img',
              badge: { en: 'STEP 2 · MIRROR DRAG', es: 'PASO 2 · ESPEJO VIVO' },
              caption: { en: 'Move or resize any P1 box (blue outline) and P2 (purple dashed mirror outline) aligns symmetrically in real time!', es: 'Al mover o redimensionar cualquier caja de J1 (marco azul), J2 (marco morado espejo) se alinea simétricamente al milímetro.' }
            }
          ],
          what: {
            en: 'Toggle which live broadcast data elements appear on your overlay (Names, Scores, Round, Flags, Country ISO, @Handles, Seeds, Characters, [W]/[L], Match Point, Logos & Lower-Third texts) and drag them directly onto your art.',
            es: 'El checklist donde enciendes solo los datos que lleva tu diseño (Nombres, Puntos, Ronda, Banderas, Código ISO, @Twitter, Seed, Personaje, [W]/[L], Match Point, Logos y textos inferiores) y los colocas sobre tu arte.'
          },
          steps: {
            en: [
              'Click the purple button "✨ Auto-Fit Texts Inside My Art": the alpha scanner reads the exact opaque pixels of your PNG wings and places Flags, Player Names, Scores & Round cleanly inside them in 1 second.',
              'Check ONLY the elements your scorebar uses (leave unchecked ones off to keep your HUD clean).',
              'Drag & resize any element directly on the canvas. Keep "🪞 Live Mirror P1 ⇄ P2" ON so aligning P1 automatically mirrors P2!',
              'Hold Alt while dragging if you ever want to move just ONE side without touching the other. Use Arrow keys for 1px micro-nudges (Shift + Arrows = 10px) and Ctrl+Z to Undo.',
              'Click the little 🎨 palette icon next to any element row to jump straight to its fonts/colors in Step 3.'
            ],
            es: [
              'Pulsa el botón morado "✨ Auto-Encajar Textos en mi Arte": escanea la silueta real de tus PNG y coloca Banderas, Nombres, Puntos y Ronda dentro de tus barras en 1 segundo.',
              'Marca SOLO las casillas que realmente necesite tu marcador (lo que dejes desmarcado no estorba ni aparece en OBS).',
              'Arrastra y redimensiona cualquier caja directamente en el lienzo. Con "🪞 Espejo P1 ⇄ P2 en Vivo" activado, al ajustar J1 se cuadra J2 automáticamente.',
              'Mantén pulsada la tecla Alt mientras arrastras si quieres mover SOLO un lado. Usa las flechas del teclado para mover de 1 en 1 px (Shift + Flechas = 10 px) y Ctrl+Z para deshacer.',
              'Pulsa el icono 🎨 al lado de cualquier fila para saltar directo a editar su fuente, color o recorte en el Paso 3.'
            ]
          }
        },
        {
          id: 'os-paso3-estilo',
          icon: '✨',
          shortTitle: { en: 'Step 3 · Style, Clip & Holes', es: 'Paso 3 · Estilo, Cortes y Huecos' },
          title: { en: 'Step 3 (Style): Custom Fonts, Wing Flag Clipping & Round-Orb Hole Puncher', es: 'Paso 3 (Estilo): Fuentes, Recorte de Banderas y Perforar Huecos de Orbes' },
          badge: { en: 'STEP 3 · FINISH & SAVE', es: 'PASO 3 · ACABADO Y GUARDAR' },
          media: [
            {
              src: '/assets/tutorials/os-step3-style.jpg',
              kind: 'img',
              badge: { en: 'STEP 3 · CONTROLS', es: 'PASO 3 · AJUSTES' },
              caption: { en: 'Select any element on canvas or via the top chips to customize Fonts, Colors, Wing Mask Clipping, Round-Orb Cutouts & OBS Intro.', es: 'Haz clic en cualquier capa (o chip superior) para ajustar Fuentes, Colores, Recorte al Ala, Perforar Huecos de Orbes y Animación de Entrada.' }
            },
            {
              src: '/assets/tutorials/os-holepunch-flagclip.webp',
              kind: 'gif',
              badge: { en: 'GIF · HOLE PUNCHER', es: 'GIF · PERFORAR ORBES' },
              caption: { en: 'Real-time Round-Orb Hole Puncher: punch 100% transparent Tekken 8 circles, pill windows or diamonds straight through your PNG without reopening Photoshop!', es: 'Perforador de Huecos en vivo: troquela agujeros 100% transparentes (3 círculos T8, cápsula o rombos) en tu PNG sin volver a Photoshop.' }
            }
          ],
          what: {
            en: 'Context-aware style editor: click a Text layer to tune fonts/colors/outlines, click a Flag/Character to clip it pixel-perfect to your Wing silhouette or cut diagonal corners, or click an Artwork layer to punch transparent Round-Orb holes!',
            es: 'Editor de estilo inteligente que cambia según lo que toques: al clicar un Texto editas fuentes/colores/contorno; al clicar una Bandera la recortas a la forma de tu Ala o en diagonal; y al clicar una Pieza de Arte puedes perforarle agujeros transparentes para los orbes de ronda.'
          },
          controls: [
            { name: { en: '🔤 Fonts & + Upload Font (.TTF/.OTF/.WOFF2)', es: '🔤 Fuentes y + Subir Fuente (.TTF/.OTF/.WOFF2)' }, desc: { en: 'Pick any built-in broadcast font, PC custom font, or bundle a font directly inside your overlay pack. Auto-Fit keeps ultra-long tags readable.', es: 'Elige fuentes broadcast, tus fuentes instaladas del PC o sube un archivo .ttf/.otf/.woff2 empaquetado dentro del overlay. Auto-Ajuste encoge nombres largos solos.' } },
            { name: { en: '🎭 Clip to Wing Art (Photoshop Clipping Mask)', es: '🎭 Recortar al Ala (Máscara de Recorte)' }, desc: { en: 'Select a Flag/Avatar layer and toggle this ON: the flag trims pixel-perfect inside your Wing PNG curves & borders, with optional 1–10px Inner Margin (Inset).', es: 'Selecciona una Bandera o Personaje y actívalo: se recorta al píxel siguiendo las curvas y bordes de tu Ala PNG (como Máscara de Recorte en Photoshop), con margen interior opcional.' } },
            { name: { en: '✂️ Cut Shape Presets & 4-Corner Canvas Editor', es: '✂️ Cortes Rápidos y Editar 4 Esquinas en Lienzo' }, desc: { en: 'Slant flags cleanly (/ \\ Blade, Trapezoid, Chevron, Hexagon) OR click "✂️ Edit 4 Corners on Canvas" to drag each corner freely (auto-mirrors P1 ⇄ P2!).', es: 'Corta banderas en ángulo (/ \\ Hoja, Trapecio, Flecha, Hexágono) o pulsa "✂️ Editar 4 Esquinas en Lienzo" para mover cada esquina a mano (con espejo P1 ⇄ P2).' } },
            { name: { en: '🕳️ Round Orb Cutouts (Hole Puncher)', es: '🕳️ Perforar Huecos (Orbes de Ronda)' }, desc: { en: 'Select any Wing/Art layer to punch 100% transparent holes (Tekken 8 3 ○, T8 Pill Window, SF6 2 ○, Diamond, Square) with live X/Y/Radius/Spacing sliders — zero Photoshop rework!', es: 'Selecciona tu Ala o Pieza gráfica para troquelar agujeros 100% transparentes (Tekken 8 3 ○, Ventana T8, SF6 2 ○, Rombo, Cuadrado) con controles de posición, radio y separación.' } },
            { name: { en: '🎬 OBS Entry Animation & 💾 Save Overlay', es: '🎬 Animación de Entrada OBS y 💾 Guardar Overlay' }, desc: { en: 'Choose how your scorebar animates into OBS (Wings + Center Drop, Center Wipe, Drop Top, Zoom Pop), test with ▶ Intro, and click 💾 Save Overlay to update your live card.', es: 'Elige la entrada en OBS (Alas + Caída Centro, Apertura Central, Caer Arriba, Zoom Pop), pruébala con ▶ Intro y pulsa 💾 Guardar Overlay para guardar y regenerar la miniatura.' } }
          ]
        },
        {
          id: 'os-lienzo-pruebas',
          icon: '🖥️',
          shortTitle: { en: 'Canvas, Black/White & Tests', es: 'Lienzo, Contraste y Pruebas' },
          title: { en: 'Canvas Toolbar: Solid Black & White Contrast Backdrops, Guides & Stress Tests', es: 'Barra del Lienzo: Pantallas Blanco/Negro de Contraste, Guías HUD y Pruebas' },
          badge: { en: 'QUALITY CHECK', es: 'CONTROL DE CALIDAD' },
          media: [
            {
              src: '/assets/tutorials/os-contrast-backdrops.webp',
              kind: 'gif',
              badge: { en: 'GIF · CONTRAST & GUIDES', es: 'GIF · CONTRASTE Y GUÍAS' },
              caption: { en: 'Cycle Tekken 8 → Solid White → Solid Black → HUD Safe Guides (with cyan round orbs) → Top HUD Crop in 1 click without altering your saved Target Game!', es: 'Alterna Tekken 8 → Pantalla Blanca → Pantalla Negra → Guías HUD (con orbes cian) → Zoom Barra HUD en 1 clic sin cambiar el juego guardado.' }
            }
          ],
          what: {
            en: 'The live inspection strip directly above the 1920×1080 canvas so you can verify alignment, alpha edges, contrast, and live match edge-cases before ever going live on stream.',
            es: 'La barra de inspección encima del lienzo 1920×1080 para comprobar alineación, transparencias, legibilidad sobre claro/oscuro y casos límite antes de abrir directo.'
          },
          controls: [
            { name: { en: '🖼️ Backdrop (7 Games + Transparent + ⬛ Black + ⬜ White)', es: '🖼️ Fondo (7 Juegos + Transparente + ⬛ Negro + ⬜ Blanco)' }, desc: { en: 'Test over any of the 7 real fighting games, Transparent Grid for alpha checks, or Solid Black / Solid White to verify drop shadows, glows and text contrast. Utility backdrops NEVER overwrite your overlay Target Game.', es: 'Prueba sobre cualquiera de los 7 juegos reales, Fondo Transparente para revisar canales alfa, o ⬛ Pantalla Negra / ⬜ Pantalla Blanca para verificar contraste de textos, brillos y sombras (no pisa el juego guardado de tu diseño).' } },
            { name: { en: '🔍 Top HUD Crop & 📐 HUD Guides', es: '🔍 Zoom Barra HUD y 📐 Guías HUD' }, desc: { en: 'Top HUD Crop zooms deeply into the top scorebar strip for pixel-accurate alignment; HUD Guides overlays red game-HUD boxes + cyan round-orb circles.', es: 'Zoom Barra HUD amplía la franja superior al máximo para alinear al píxel; Guías HUD superpone las cajas rojas del juego y círculos cian de orbes.' } },
            { name: { en: '🪞 Mirror ON · 🧲 Snap · ✏️ Long Name · ⚡ +1 FX', es: '🪞 Espejo ON · 🧲 Imán · ✏️ Nombre Largo · ⚡ +1 FX' }, desc: { en: 'Mirror keeps P1⇄P2 symmetric; Snap aligns edges/centers magnetically; Long Name stress-tests Auto-Fit with huge tags; +1 FX tests score pop animations live.', es: 'Espejo mantiene simetría P1⇄P2; Imán ajusta bordes y centro; Nombre Largo prueba el Auto-Ajuste con nicks gigantes; +1 FX dispara la animación al sumar punto.' } },
            { name: { en: '🔥 Test MP · 🏷️ Test Event · 🎙️ Test Casters · ▶ Intro', es: '🔥 Probar MP · 🏷️ Ver Evento · 🎙️ Ver Casters · ▶ Intro' }, desc: { en: 'Top-right preview switches to trigger Match Point badges, bottom Event Bar, Commentators plate, and full OBS entry animation on demand.', es: 'Botones arriba a la derecha para simular Match Point, Barra de Evento, Comentaristas y la animación completa de entrada OBS al instante.' } }
          ]
        },
        {
          id: 'os-modo-pro',
          icon: '🛠️',
          shortTitle: { en: 'Pro Mode, WebM & .jsx', es: 'Modo Pro, WebM y .jsx' },
          title: { en: 'Pro Mode (Layers): Manual Z-Index, Transparent WebM, CSS & Photoshop .jsx', es: 'Modo Pro (Capas): Z-Index, Vídeo WebM Transparente, CSS y Script Photoshop .jsx' },
          badge: { en: 'ADVANCED · OPTIONAL', es: 'AVANZADO · OPCIONAL' },
          media: [
            {
              src: '/assets/tutorials/os-pro-mode.jpg',
              kind: 'img',
              badge: { en: 'PRO MODE · LAYERS', es: 'MODO PRO · CAPAS' },
              caption: { en: '3-column Pro Mode: complete front-to-back Layer stack on the left, live 1080p canvas in the middle, and full Layer / Blend / Condition / CSS Inspector on the right.', es: 'Modo Pro en 3 columnas: pila completa de capas a la izquierda, lienzo 1080p en medio e inspector total de propiedades, condiciones y CSS a la derecha.' }
            }
          ],
          what: {
            en: 'Full 3-column layer editor for motion designers and power users. You never HAVE to use it for standard PNG scorebars — switch between ✨ Easy Mode and 🛠️ Pro Mode anytime without losing anything.',
            es: 'Editor completo por capas en 3 columnas para diseñadores avanzados. NO hace falta usarlo para marcadores normales: puedes alternar entre ✨ Modo Fácil y 🛠️ Modo Pro cuando quieras sin perder ningún cambio.'
          },
          controls: [
            { name: { en: '+ 🎬 WebM Video (VP9 Alpha)', es: '+ 🎬 Vídeo WebM (VP9 Alfa)' }, desc: { en: 'Upload looping or intro-triggered transparent WebM animations (glowing frames, energy bars, sparks) directly into your scorebar.', es: 'Sube animaciones en vídeo .webm transparente (VP9 alfa) en bucle o sincronizadas con la Intro OBS (marcos animados, llamas, energía).' } },
            { name: { en: '+ ▭ Shape Plate / + 🔤 Text / + 🏳️ Flag / + 🎨 Char', es: '+ ▭ Placa Forma / + 🔤 Texto / + 🏳️ Bandera / + 🎨 Personaje' }, desc: { en: 'Add unlimited extra layers with exact X/Y/W/H/Z/Skew/Rotate/Opacity, 30+ live data bindings, 28 visibility conditions (e.g. only if P1 in Winners [W]), and Blend Modes.', es: 'Añade capas ilimitadas con X/Y/W/H/Z/Inclinación/Rotación/Opacidad exactas, más de 30 enlaces de datos en vivo, 28 condiciones de visibilidad (ej. solo si J1 está en [W]) y Modos de Fusión.' } },
            { name: { en: '🎨 Overlay & CSS Tab', es: '🎨 Pestaña Overlay y CSS' }, desc: { en: 'Write custom scoped CSS rules or inspect bundled custom fonts & preview thumbnails.', es: 'Escribe reglas CSS avanzadas aisladas a tu overlay o revisa las fuentes y recursos empaquetados.' } },
            { name: { en: '🧩 Export_to_FGC_Scorebars.jsx (Photoshop Script)', es: '🧩 Export_to_FGC_Scorebars.jsx (Script Photoshop)' }, desc: { en: '1-click script for Adobe Photoshop: prefix layers with p1_, p2_, center_, text_ and run File → Scripts → Browse to auto-export every piece + manifest.json.', es: 'Script 1-clic para Adobe Photoshop: nombra tus capas con prefijos p1_, p2_, center_, text_ y ejecútalo en Archivo → Secuencias de comandos → Explorar para exportar todas las piezas listas.' } }
          ]
        },
        {
          id: 'os-usar-compartir',
          icon: '🚀',
          shortTitle: { en: 'Go Live & .fgcpack.zip', es: 'Usar en OBS y .zip' },
          title: { en: 'Going Live in Marcadores, Style Studio Compatibility & Sharing .fgcpack.zip', es: 'Activar en Marcadores, Control Total desde Style Studio y Compartir en .fgcpack.zip' },
          badge: { en: 'LIVE IN OBS · SHAREABLE', es: 'EN DIRECTO OBS · COMPARTIBLE' },
          media: [
            {
              src: '/assets/tutorials/os-marcadores-live.jpg',
              kind: 'img',
              badge: { en: 'LIVE IN MARCADORES', es: 'EN VIVO EN MARCADORES' },
              caption: { en: 'Native-preset parity in Scorebars: unified P1 Wing group dragging, independent per-piece live colors (dark wings + gradient gloves), cyan selected-piece chip, ✕ per-piece reset, and 💾 Save to Custom.', es: 'Paridad total con presets nativos en Marcadores: arrastre en bloque del Ala J1, colores independientes pieza a pieza (alas oscuras + guantes en degradado), chip seleccionado en cian, ✕ individual y 💾 Guardar en Custom.' }
            }
          ],
          what: {
            en: 'How to put your custom overlay live on OBS in 2 clicks, control it inside Marcadores exactly like a built-in preset (cohesive group drag, independent per-piece colors, 1-click factory restore, 💾 Save to Custom), and share it as a portable .fgcpack.zip file.',
            es: 'Cómo activar tu marcador custom en OBS en 2 clics, manejarlo en Marcadores exactamente igual que un preset nativo (arrastre por bloques, colores pieza a pieza, restauración a fábrica, 💾 Guardar en Custom) y compartirlo en un único .fgcpack.zip.'
          },
          controls: [
            { name: { en: '✋ Cohesive Group Dragging (Native Preset Parity)', es: '✋ Arrastre por Bloques (Igual que un Preset Nativo)' }, desc: { en: 'Dragging ANY piece of P1 moves the ENTIRE P1 Wing together (art + glove + flags + name + score) with live Mirror to P2 (hold Alt for 1 side; double-click to snap back to 0,0) — without ever altering your saved Studio layout!', es: 'Arrastrar cualquier pieza de J1 mueve TODO el bloque del Ala J1 unido (arte + guante + banderas + nombre + puntos) con Espejo en vivo en J2 (mantén Alt para 1 lado; doble clic devuelve a 0,0) sin descolocar jamás tu diseño guardado en Overlay Studio.' } },
            { name: { en: '🎨 Independent Live Piece Colors + ✕ & ↺ Reset Overrides', es: '🎨 Colores en Vivo Pieza a Pieza + ✕ y ↺ Reset Piezas' }, desc: { en: 'Every visible graphic piece has its own live color chip (clicking a piece in preview highlights its chip in cyan). Recolor ONE single piece even on top of a Style Studio Gradient/Solid palette without bleeding into sibling pieces; clear single pieces with ✕, copy P1 → P2, or view raw untinted art with ↺ Original Art.', es: 'Cada pieza gráfica visible tiene su propio chip (clicarla en la preview la resalta en cian). Cambia el color de UNA sola pieza incluso con un degradado/paleta de Style Studio activo sin afectar a sus piezas hermanas; borra cambios sueltos con ✕, copia J1 → J2 o muestra los PNG sin teñir con ↺ Arte Original.' } },
            { name: { en: '↺ Safe Factory Restore (Re-Click Card or Reset Theme)', es: '↺ Restauración Segura a Fábrica (Re-clic o Restablecer)' }, desc: { en: 'Live tweaks & drags stay temporary and safe during a stream. Re-clicking your Custom card in Designs → Custom (or clicking ↺ Reset Theme / ↺ Reset Pos) instantly restores your saved Overlay Studio layout & colors.', es: 'Los retoques y arrastres en directo son temporales y seguros. Volver a pulsar tu tarjeta en Diseños → Custom (o pulsar ↺ Restablecer / ↺ Reset Pos) devuelve al instante tu diseño exacto guardado.' } },
            { name: { en: '💾 Save to Custom (✓ Overwrite Custom?)', es: '💾 Guardar en Custom (✓ ¿Sobrescribir?)' }, desc: { en: 'Love the live combo you dialed in inside Marcadores? Click 💾 Save to Custom twice (2-click safety confirm) to permanently bake your piece colors, Style Studio gradients, dragged positions & fonts into your custom overlay with ZERO visual jump and instant sidebar thumbnail update!', es: '¿Te flipa cómo te ha quedado en Marcadores? Pulsa 💾 Guardar en Custom dos veces (confirmación rápida anti-accidentes) para hornear de forma permanente tus colores, degradados, posiciones arrastradas y fuentes en el marcador custom, sin ningún salto visual y actualizando su miniatura al momento.' } }
          ],
          steps: {
            en: [
              'Click "💾 Save Overlay" in Overlay Studio so your initial layout & live miniature preview are saved to data/custom-overlays/.',
              'Go to Scorebars → Designs sidebar → click the "🎨 Custom" filter chip → click "▶ Use" on your overlay card. Done! OBS updates immediately on your normal http://localhost:8787/ Browser Source.',
              'Tune freely live in Scorebars: drag entire Wings/Center as cohesive blocks, apply Style Studio palettes/gradients/FX, and override single pieces in "🎨 Live Custom Piece Colors".',
              'If you want to keep your live tweaks permanently, click "💾 Save to Custom" → "✓ Overwrite Custom?". If you just experimented, re-click your Custom card or "↺ Reset Theme" to snap cleanly back to factory!',
              'Share or back up your pack anytime: click "📤 Export .zip" to download a portable .fgcpack.zip (all PNGs, WebMs, fonts & baked styles included) that anyone installs in 1 click via "📥 Import .zip".'
            ],
            es: [
              'Pulsa "💾 Guardar Overlay" en Overlay Studio para guardar tu diseño y su miniatura en data/custom-overlays/.',
              'Ve a Marcadores → barra de Diseños → filtra por "🎨 Custom" → pulsa "▶ Usar" en tu tarjeta. ¡Listo! Se actualiza al instante en tu misma fuente de OBS http://localhost:8787/ sin tocar nada.',
              'Retoca con total libertad en Marcadores: arrastra Alas/Centro en bloque, aplica paletas/degradados/FX de Style Studio y tiñe piezas individuales desde "🎨 Colores en Vivo de las Piezas".',
              '¿Quieres guardar esa combinación como nuevo diseño base? Pulsa "💾 Guardar en Custom" → "✓ ¿Sobrescribir?". ¿Solo estabas probando? Vuelve a clicar tu tarjeta en Diseños → Custom o pulsa "↺ Restablecer" para volver al original.',
              'Compartir o hacer copia de seguridad: pulsa "📤 Exportar .zip" para descargar un .fgcpack.zip autocontenido (PNGs, WebMs, fuentes y colores guardados) que cualquiera instala en 1 clic con "📥 Importar .zip".'
            ]
          },
          tips: {
            en: [
              'Safe across updates: your custom overlays live inside data/custom-overlays/ and are NEVER deleted when updating FGC Open Scorebars.',
              'Remember: individual piece positioning lives inside Overlay Studio; Marcadores dragging moves whole cohesive groups just like native presets.'
            ],
            es: [
              'A salvo en actualizaciones: tus creaciones se guardan en data/custom-overlays/ y NUNCA se borran al actualizar FGC Open Scorebars.',
              'Regla rápida: para mover una pieza suelta dentro de un ala usa Overlay Studio; para mover el ala completa en directo usa ✋ Arrastrar en Marcadores (igual que un preset nativo).'
            ]
          }
        }
      ]
    }
  ];

  window.FGC_TUTORIAL_CONTENT = { MODULES };
})();
