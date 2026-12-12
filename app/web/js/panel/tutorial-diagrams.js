/**
 * FGC Open Scorebars — Localized Visual Diagrams & OBS Integration Mockups (Zero-Dependency SVG)
 * Used by tutorial-engine.js inside the integrated Tutorial System.
 * All SVGs are 100% offline, crisp at any DPI, and localize automatically to EN / ES.
 */
(() => {
  'use strict';

  const L = (lang, en, es) => (lang === 'es' ? es : en);

  function obsBrowserProps(lang) {
    const t = (en, es) => L(lang, en, es);
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 340" role="img" aria-label="${t('OBS Studio Browser Source Properties', 'Propiedades de Fuente de Navegador en OBS Studio')}">
          <defs>
            <linearGradient id="td-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f1524"/><stop offset="100%" stop-color="#090d17"/></linearGradient>
            <linearGradient id="td-accent" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2563eb"/><stop offset="100%" stop-color="#7c3aed"/></linearGradient>
          </defs>
          <rect width="820" height="340" rx="12" fill="url(#td-bg)" stroke="#24314c" stroke-width="1.5"/>
          <!-- Left: OBS Sources Panel -->
          <rect x="18" y="20" width="210" height="300" rx="8" fill="#151b2b" stroke="#2a3857"/>
          <rect x="18" y="20" width="210" height="30" rx="8" fill="#1e273d"/>
          <text x="32" y="40" fill="#e2e8f0" font-size="12" font-weight="800" font-family="system-ui,sans-serif">${t('OBS: Sources Dock', 'OBS: Panel Fuentes')}</text>
          <rect x="28" y="62" width="190" height="28" rx="5" fill="#1d4ed8" stroke="#60a5fa"/>
          <text x="40" y="80" fill="#ffffff" font-size="11.5" font-weight="700" font-family="system-ui,sans-serif">🌐 FGC Scorebar (1920×1080)</text>
          <rect x="28" y="96" width="190" height="26" rx="5" fill="#111827" stroke="#25324e"/>
          <text x="40" y="113" fill="#cbd5e1" font-size="11" font-family="system-ui,sans-serif">🎮 ${t('Game Capture / Console', 'Captura de Juego / Consola')}</text>
          <rect x="28" y="128" width="190" height="26" rx="5" fill="#111827" stroke="#25324e"/>
          <text x="40" y="145" fill="#94a3b8" font-size="11" font-family="system-ui,sans-serif">📷 ${t('Player Cams (Optional)', 'Cámaras (Opcional)')}</text>
          <!-- + Menu popup -->
          <rect x="28" y="170" width="190" height="96" rx="6" fill="#0b101d" stroke="#38bdf8" stroke-dasharray="4 3"/>
          <text x="40" y="191" fill="#38bdf8" font-size="11" font-weight="800" font-family="system-ui,sans-serif">${t('1. Click "+" → Browser', '1. Pulsa "+" → Navegador')}</text>
          <text x="40" y="211" fill="#cbd5e1" font-size="10.5" font-family="system-ui,sans-serif">${t('• Keep Scorebar ABOVE Game', '• Pon el Scorebar ARRIBA del juego')}</text>
          <text x="40" y="229" fill="#cbd5e1" font-size="10.5" font-family="system-ui,sans-serif">${t('• Put VS / Brackets / Results', '• Pon VS / Brackets / Results')}</text>
          <text x="48" y="245" fill="#cbd5e1" font-size="10.5" font-family="system-ui,sans-serif">${t('in their own OBS scenes', 'en sus propias escenas de OBS')}</text>
          <!-- Bottom toolbar of Sources -->
          <rect x="28" y="282" width="26" height="24" rx="4" fill="#2563eb"/><text x="37" y="299" fill="#fff" font-size="16" font-weight="900">+</text>
          <rect x="60" y="282" width="24" height="24" rx="4" fill="#1e293b"/><text x="68" y="298" fill="#94a3b8" font-size="14">-</text>
          <rect x="90" y="282" width="24" height="24" rx="4" fill="#1e293b"/><text x="96" y="298" fill="#94a3b8" font-size="12">⚙</text>
          <!-- Arrow -->
          <path d="M236 165 L268 165" stroke="#60a5fa" stroke-width="2.5" stroke-linecap="round"/>
          <polygon points="268,159 280,165 268,171" fill="#60a5fa"/>
          <!-- Right: OBS Properties Dialog -->
          <rect x="286" y="20" width="516" height="300" rx="8" fill="#161c2d" stroke="#33456b"/>
          <rect x="286" y="20" width="516" height="32" rx="8" fill="url(#td-accent)"/>
          <text x="302" y="40" fill="#ffffff" font-size="12.5" font-weight="800" font-family="system-ui,sans-serif">⚙ ${t("Properties for 'FGC Scorebar' (Browser Source)", "Propiedades de 'FGC Scorebar' (Fuente de Navegador)")}</text>
          <!-- URL row -->
          <text x="304" y="77" fill="#94a3b8" font-size="11" font-weight="700" font-family="system-ui,sans-serif">URL</text>
          <rect x="375" y="60" width="408" height="26" rx="5" fill="#0a0f1c" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="386" y="77" fill="#7dd3fc" font-size="12" font-family="Consolas,monospace">http://localhost:8787/</text>
          <rect x="676" y="64" width="99" height="18" rx="4" fill="#0284c7"/><text x="685" y="76" fill="#fff" font-size="9.5" font-weight="800" font-family="system-ui,sans-serif">${t('2. PASTE URL', '2. PEGAR URL')}</text>
          <!-- Width / Height -->
          <text x="304" y="114" fill="#94a3b8" font-size="11" font-weight="700" font-family="system-ui,sans-serif">${t('Width', 'Ancho')}</text>
          <rect x="375" y="97" width="120" height="25" rx="5" fill="#0a0f1c" stroke="#22c55e" stroke-width="1.3"/>
          <text x="388" y="114" fill="#86efac" font-size="12" font-weight="800" font-family="Consolas,monospace">1920</text>
          <text x="515" y="114" fill="#94a3b8" font-size="11" font-weight="700" font-family="system-ui,sans-serif">${t('Height', 'Alto')}</text>
          <rect x="572" y="97" width="120" height="25" rx="5" fill="#0a0f1c" stroke="#22c55e" stroke-width="1.3"/>
          <text x="585" y="114" fill="#86efac" font-size="12" font-weight="800" font-family="Consolas,monospace">1080</text>
          <text x="702" y="114" fill="#4ade80" font-size="10" font-weight="800" font-family="system-ui,sans-serif">← ${t('Always 1080p', 'Siempre 1080p')}</text>
          <!-- Checkboxes -->
          <rect x="375" y="138" width="16" height="16" rx="3" fill="#16a34a" stroke="#4ade80"/>
          <text x="379" y="150" fill="#fff" font-size="12" font-weight="900">✓</text>
          <text x="400" y="150" fill="#f8fafc" font-size="11.5" font-weight="700" font-family="system-ui,sans-serif">${t('Control audio via OBS', 'Controlar audio vía OBS')}</text>
          <text x="580" y="150" fill="#86efac" font-size="10" font-family="system-ui,sans-serif">${t('← Lets you mix SFX in OBS Mixer', '← Mezcla los SFX desde OBS')}</text>
          <rect x="375" y="166" width="16" height="16" rx="3" fill="#0a0f1c" stroke="#ef4444" stroke-width="1.3"/>
          <text x="400" y="178" fill="#e2e8f0" font-size="11.5" font-family="system-ui,sans-serif">${t('Shutdown source when not visible', 'Apagar fuente cuando no sea visible')}</text>
          <text x="646" y="178" fill="#fca5a5" font-size="10" font-weight="700" font-family="system-ui,sans-serif">${t('← LEAVE UNCHECKED', '← DEJAR SIN MARCAR')}</text>
          <rect x="375" y="194" width="16" height="16" rx="3" fill="#0a0f1c" stroke="#475569"/>
          <text x="400" y="206" fill="#94a3b8" font-size="11.5" font-family="system-ui,sans-serif">${t('Refresh browser when scene becomes active', 'Actualizar navegador al activar la escena')}</text>
          <text x="676" y="206" fill="#94a3b8" font-size="10" font-family="system-ui,sans-serif">${t('← Optional', '← Opcional')}</text>
          <!-- Tip box -->
          <rect x="304" y="226" width="480" height="48" rx="6" fill="rgba(56,189,248,0.1)" stroke="rgba(56,189,248,0.4)"/>
          <text x="316" y="245" fill="#7dd3fc" font-size="11" font-weight="800" font-family="system-ui,sans-serif">💡 ${t('Zero-Flicker Secret:', 'Truco Cero Parpadeos:')}</text>
          <text x="316" y="263" fill="#e2e8f0" font-size="10.5" font-family="system-ui,sans-serif">${t('Leaving "Shutdown when not visible" OFF keeps SSE connected so transitions replay cleanly with zero white flash.', 'Dejar "Apagar cuando no sea visible" desmarcado mantiene SSE vivo y reproduce intros sin parpadeos.')}</text>
          <!-- OK button -->
          <rect x="704" y="284" width="80" height="24" rx="5" fill="#2563eb"/><text x="734" y="300" fill="#fff" font-size="11.5" font-weight="800" font-family="system-ui,sans-serif">OK</text>
        </svg>
        <figcaption>${t('Exact OBS Studio Browser Source configuration for every FGC Open Scorebars overlay.', 'Configuración exacta de Fuente de Navegador en OBS Studio para cualquier overlay de FGC Open Scorebars.')}</figcaption>
      </figure>`;
  }

  function obsSceneStack(lang) {
    const t = (en, es) => L(lang, en, es);
    const cards = [
      { x: 18, c: '#38bdf8', icon: '🎛', title: '1. Gameplay', url: '/', desc: t('Scorebar + Event Bar + Casters', 'Marcador + Barra Evento + Casters') },
      { x: 176, c: '#a78bfa', icon: '⚔️', title: '2. Next Match', url: '/vs.html', desc: t('1v1 VS or 2×2 Matchups', 'VS 1v1 o Tablero 2×2') },
      { x: 334, c: '#4ade80', icon: '🌿', title: '3. Bracket / Pools', url: '/brackets', desc: t('Top 8/16/32, Pools, Roster', 'Top 8/16/32, Pools, Inscritos') },
      { x: 492, c: '#fbbf24', icon: '🏅', title: '4. Final Results', url: '/top8', desc: t('Top 8/12 Graphic (16:9 / 4:5)', 'Gráfica Top 8/12 (16:9 / 4:5)') },
      { x: 650, c: '#f472b6', icon: '🔊', title: '5. Audio Hub', url: '/audio.html', desc: t('Optional single SFX mixer', 'Mixer SFX único opcional') }
    ];
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 220" role="img" aria-label="${t('Recommended OBS Scene Layout', 'Estructura recomendada de escenas en OBS')}">
          <rect width="820" height="220" rx="12" fill="#0b101d" stroke="#24314c" stroke-width="1.5"/>
          <text x="20" y="28" fill="#f8fafc" font-size="13" font-weight="800" font-family="system-ui,sans-serif">📺 ${t('Recommended OBS Studio Scene Architecture (All 1920×1080)', 'Arquitectura recomendada de escenas en OBS Studio (Todas en 1920×1080)')}</text>
          ${cards.map(k => `
            <rect x="${k.x}" y="44" width="150" height="110" rx="8" fill="#131a2b" stroke="${k.c}" stroke-opacity="0.65"/>
            <text x="${k.x + 12}" y="68" fill="#ffffff" font-size="12" font-weight="800" font-family="system-ui,sans-serif">${k.icon} ${k.title}</text>
            <rect x="${k.x + 10}" y="80" width="130" height="24" rx="5" fill="#090d17" stroke="#263452"/>
            <text x="${k.x + 18}" y="96" fill="${k.c}" font-size="11.5" font-weight="800" font-family="Consolas,monospace">${k.url}</text>
            <text x="${k.x + 12}" y="124" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${k.desc}</text>
            <text x="${k.x + 12}" y="142" fill="#64748b" font-size="9.5" font-family="system-ui,sans-serif">1920×1080 · SSE Live</text>
          `).join('')}
          <rect x="18" y="168" width="784" height="36" rx="7" fill="rgba(37,99,235,0.16)" stroke="rgba(96,165,250,0.45)"/>
          <text x="32" y="191" fill="#bfdbfe" font-size="11.5" font-weight="700" font-family="system-ui,sans-serif">🧩 ${t('Bonus: Add http://localhost:8787/panel.html in OBS → Docks → Custom Browser Docks to control everything inside OBS!', 'Extra: Añade http://localhost:8787/panel.html en OBS → Paneles → Paneles personalizados para controlarlo todo dentro de OBS.')}</text>
        </svg>
        <figcaption>${t('Every overlay runs independently from your local server — even if you close the Control Panel browser tab.', 'Cada overlay funciona de forma independiente desde tu servidor local, incluso si cierras la pestaña del Panel de Control.')}</figcaption>
      </figure>`;
  }

  function layer1VsLayer2(lang) {
    const t = (en, es) => L(lang, en, es);
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 210" role="img" aria-label="${t('Layer 1 Sync Data vs Layer 2 OBS Live Flow', 'Flujo Capa 1 Sync Data vs Capa 2 OBS Live')}">
          <rect width="820" height="210" rx="12" fill="#0b101d" stroke="#24314c" stroke-width="1.5"/>
          <text x="20" y="28" fill="#f8fafc" font-size="13" font-weight="800" font-family="system-ui,sans-serif">🛡️ ${t('Why Sync Data NEVER Disrupts Your Live Broadcast', 'Por qué Sync Data NUNCA interrumpe tu retransmisión en directo')}</text>
          <!-- Box 1 -->
          <rect x="20" y="48" width="170" height="106" rx="8" fill="#171d32" stroke="#8b5cf6"/>
          <text x="34" y="72" fill="#ddd6fe" font-size="12" font-weight="800" font-family="system-ui,sans-serif">🌐 Start.gg / Challonge</text>
          <text x="34" y="94" fill="#cbd5e1" font-size="10.5" font-family="system-ui,sans-serif">${t('• Entrants & Seeds', '• Inscritos y Seeds')}</text>
          <text x="34" y="112" fill="#cbd5e1" font-size="10.5" font-family="system-ui,sans-serif">${t('• Pools & Brackets', '• Pools y Brackets')}</text>
          <text x="34" y="130" fill="#cbd5e1" font-size="10.5" font-family="system-ui,sans-serif">${t('• Stream Queue & Sets', '• Cola de Stream y Sets')}</text>
          <!-- Arrow 1 -->
          <path d="M196 101 L236 101" stroke="#60a5fa" stroke-width="2.5"/>
          <polygon points="236,95 248,101 236,107" fill="#60a5fa"/>
          <text x="195" y="88" fill="#93c5fd" font-size="9.5" font-weight="800" font-family="system-ui,sans-serif">Sync Data</text>
          <!-- Box 2 -->
          <rect x="252" y="48" width="248" height="106" rx="8" fill="#101b33" stroke="#38bdf8" stroke-width="1.6"/>
          <text x="266" y="72" fill="#7dd3fc" font-size="12" font-weight="800" font-family="system-ui,sans-serif">📦 ${t('Layer 1: Internal Sync Store', 'Capa 1: Almacén Sincronizado')}</text>
          <text x="266" y="92" fill="#e2e8f0" font-size="10.5" font-family="system-ui,sans-serif">${t('Saved in data/tournament-sync.json', 'Guardado en data/tournament-sync.json')}</text>
          <text x="266" y="111" fill="#86efac" font-size="10.5" font-weight="700" font-family="system-ui,sans-serif">✓ ${t('Zero changes to OBS yet!', '¡Cero cambios en OBS todavía!')}</text>
          <text x="266" y="129" fill="#94a3b8" font-size="10" font-family="system-ui,sans-serif">${t('Browse sets, preview Drafts & check standings safely', 'Revisa combates, borradores y tablas sin riesgo')}</text>
          <!-- Arrow 2 -->
          <path d="M506 101 L564 101" stroke="#4ade80" stroke-width="2.5"/>
          <polygon points="564,95 576,101 564,107" fill="#4ade80"/>
          <text x="506" y="86" fill="#86efac" font-size="9.5" font-weight="800" font-family="system-ui,sans-serif">${t('Apply / Send', 'Aplicar / Enviar')}</text>
          <!-- Box 3 -->
          <rect x="580" y="48" width="220" height="106" rx="8" fill="#0f231d" stroke="#22c55e" stroke-width="1.6"/>
          <text x="594" y="72" fill="#86efac" font-size="12" font-weight="800" font-family="system-ui,sans-serif">🔴 ${t('Layer 2: Live OBS Overlays', 'Capa 2: Overlays en Directo')}</text>
          <text x="594" y="92" fill="#e2e8f0" font-size="10.5" font-family="system-ui,sans-serif">${t('Saved in data/state.json', 'Guardado en data/state.json')}</text>
          <text x="594" y="111" fill="#fde68a" font-size="10.5" font-weight="700" font-family="system-ui,sans-serif">★ ${t('100% of Visual Styles Preserved', '100% de Diseños y Estilos Intactos')}</text>
          <text x="594" y="129" fill="#94a3b8" font-size="10" font-family="system-ui,sans-serif">${t('Updates Scorebar, VS, Brackets or Results on demand', 'Actualiza Marcador, VS, Brackets o Resultados cuando tú decidas')}</text>
          <!-- Footer bar -->
          <rect x="20" y="168" width="780" height="28" rx="6" fill="rgba(245,158,11,0.12)" stroke="rgba(251,191,36,0.38)"/>
          <text x="34" y="186" fill="#fde68a" font-size="10.5" font-weight="700" font-family="system-ui,sans-serif">💡 ${t('Shortcut: Use "🚀 Load Into Overlays" (Step 2) once after importing to populate Brackets, Results & VS in 1 click!', 'Atajo: Usa "🚀 Cargar a OBS" (Paso 2) tras importar para llenar Brackets, Resultados y VS en 1 solo clic.')}</text>
        </svg>
        <figcaption>${t('Two-layer broadcast architecture: sync freely at any time without worrying about accidental stream jumps.', 'Arquitectura de doble capa: sincroniza tantas veces como quieras sin miedo a cambiar el stream por accidente.')}</figcaption>
      </figure>`;
  }

  function audioRoutingDiagram(lang) {
    const t = (en, es) => L(lang, en, es);
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 190" role="img" aria-label="${t('OBS Audio Routing Modes', 'Modos de enrutamiento de audio en OBS')}">
          <rect width="820" height="190" rx="12" fill="#0b101d" stroke="#24314c" stroke-width="1.5"/>
          <text x="20" y="28" fill="#f8fafc" font-size="13" font-weight="800" font-family="system-ui,sans-serif">🔊 ${t('3 OBS-Safe Audio Routing Modes (Zero Double-Echo Guarantee)', '3 Modos de Audio Seguros para OBS (Cero Eco Doble Garantizado)')}</text>
          <rect x="20" y="44" width="250" height="128" rx="8" fill="#131c31" stroke="#38bdf8"/>
          <text x="34" y="66" fill="#7dd3fc" font-size="12" font-weight="800" font-family="system-ui,sans-serif">1. Smart Per-Overlay</text>
          <text x="34" y="88" fill="#e2e8f0" font-size="10.5" font-family="system-ui,sans-serif">${t('• Scorebar plays score/round SFX', '• Scorebar suena puntos/rondas')}</text>
          <text x="34" y="106" fill="#e2e8f0" font-size="10.5" font-family="system-ui,sans-serif">${t('• VS Splash plays VS clash SFX', '• VS Splash suena el impacto VS')}</text>
          <text x="34" y="124" fill="#e2e8f0" font-size="10.5" font-family="system-ui,sans-serif">${t('• Results plays reveal fanfare', '• Results suena la fanfarria Top 8')}</text>
          <text x="34" y="152" fill="#86efac" font-size="10" font-weight="700" font-family="system-ui,sans-serif">${t('Best for: Default multi-scene OBS', 'Ideal para: Configuración estándar')}</text>

          <rect x="285" y="44" width="250" height="128" rx="8" fill="#131c31" stroke="#a78bfa"/>
          <text x="299" y="66" fill="#ddd6fe" font-size="12" font-weight="800" font-family="system-ui,sans-serif">2. Single Source (/)</text>
          <text x="299" y="88" fill="#e2e8f0" font-size="10.5" font-family="system-ui,sans-serif">${t('• ONLY Scorebar (/) plays SFX', '• SOLO Scorebar (/) reproduce SFX')}</text>
          <text x="299" y="106" fill="#e2e8f0" font-size="10.5" font-family="system-ui,sans-serif">${t('• VS / Results stay silent', '• VS y Results quedan en silencio')}</text>
          <text x="299" y="124" fill="#e2e8f0" font-size="10.5" font-family="system-ui,sans-serif">${t('• 1 OBS Audio Mixer slider', '• 1 solo deslizador en OBS Mixer')}</text>
          <text x="299" y="152" fill="#fde68a" font-size="10" font-weight="700" font-family="system-ui,sans-serif">${t('Best for: Simple 1-scene streams', 'Ideal para: Streams sencillos')}</text>

          <rect x="550" y="44" width="250" height="128" rx="8" fill="#11241e" stroke="#22c55e"/>
          <text x="564" y="66" fill="#86efac" font-size="12" font-weight="800" font-family="system-ui,sans-serif">3. Dedicated Hub (/audio.html)</text>
          <text x="564" y="88" fill="#e2e8f0" font-size="10.5" font-family="system-ui,sans-serif">${t('• All visual overlays stay muted', '• Todos los overlays visuales mudos')}</text>
          <text x="564" y="106" fill="#e2e8f0" font-size="10.5" font-family="system-ui,sans-serif">${t('• /audio.html handles 100% SFX', '• /audio.html gestiona el 100% SFX')}</text>
          <text x="564" y="124" fill="#e2e8f0" font-size="10.5" font-family="system-ui,sans-serif">${t('• Works across ALL scenes via Nested', '• Global en todas las escenas')}</text>
          <text x="564" y="152" fill="#4ade80" font-size="10" font-weight="700" font-family="system-ui,sans-serif">${t('Best for: Pro tournament production', 'Ideal para: Producción profesional')}</text>
        </svg>
        <figcaption>${t('All modes use server event deduplication so reloading OBS never replays old sounds.', 'Todos los modos usan deduplicación en servidor: recargar OBS nunca dispara sonidos antiguos.')}</figcaption>
      </figure>`;
  }

  function vsModesDiagram(lang) {
    const t = (en, es) => L(lang, en, es);
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 205" role="img" aria-label="${t('VS Splash 1v1 vs Matchups 2x2', 'VS Splash 1v1 frente a Tablero Matchups 2x2')}">
          <rect width="820" height="205" rx="12" fill="#0b101d" stroke="#24314c" stroke-width="1.5"/>
          <!-- Left: 1v1 VS -->
          <rect x="20" y="20" width="375" height="165" rx="8" fill="#13192b" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="36" y="42" fill="#7dd3fc" font-size="12.5" font-weight="800" font-family="system-ui,sans-serif">⚔️ 1v1 VS (${t('Single Match Intro', 'Presentación 1 contra 1')})</text>
          <rect x="36" y="54" width="166" height="92" rx="6" fill="rgba(239,68,68,0.22)" stroke="#f87171"/>
          <text x="88" y="96" fill="#fecaca" font-size="14" font-weight="900" font-family="system-ui,sans-serif">P1 CHAR</text>
          <rect x="48" y="118" width="142" height="20" rx="4" fill="#090d17"/><text x="72" y="132" fill="#fff" font-size="10" font-weight="700">🇯🇵 PLAYER 1</text>
          <rect x="212" y="54" width="166" height="92" rx="6" fill="rgba(59,130,246,0.22)" stroke="#60a5fa"/>
          <text x="262" y="96" fill="#bfdbfe" font-size="14" font-weight="900" font-family="system-ui,sans-serif">P2 CHAR</text>
          <rect x="224" y="118" width="142" height="20" rx="4" fill="#090d17"/><text x="248" y="132" fill="#fff" font-size="10" font-weight="700">🇰🇷 PLAYER 2</text>
          <circle cx="207" cy="100" r="18" fill="#facc15" stroke="#090d17" stroke-width="3"/><text x="197" y="105" fill="#090d17" font-size="12" font-weight="900">VS</text>
          <text x="36" y="170" fill="#94a3b8" font-size="10" font-family="system-ui,sans-serif">${t('Uses: Backdrop · Frame · Divider & VS · Plates & Flags · Characters · Header', 'Usa: Fondo · Marco · Divisor y VS · Placas y Banderas · Personajes · Cabecera')}</text>
          <!-- Right: 2x2 Matchups Board -->
          <rect x="425" y="20" width="375" height="165" rx="8" fill="#13192b" stroke="#f59e0b" stroke-width="1.5"/>
          <text x="441" y="42" fill="#fde68a" font-size="12.5" font-weight="800" font-family="system-ui,sans-serif">🧩 Matchups 2×2 (${t('4 Top 8 Matches · 8 Portraits', '4 Combates Top 8 · 8 Retratos')})</text>
          <rect x="441" y="54" width="166" height="42" rx="5" fill="#0f172a" stroke="#f97316"/><text x="452" y="72" fill="#fdba74" font-size="9.5" font-weight="800">WINNERS SF 1</text><text x="452" y="88" fill="#e2e8f0" font-size="10">P1 vs P2</text>
          <rect x="441" y="104" width="166" height="42" rx="5" fill="#0f172a" stroke="#f97316"/><text x="452" y="122" fill="#fdba74" font-size="9.5" font-weight="800">WINNERS SF 2</text><text x="452" y="138" fill="#e2e8f0" font-size="10">P3 vs P4</text>
          <rect x="617" y="54" width="166" height="42" rx="5" fill="#0f172a" stroke="#3b82f6"/><text x="628" y="72" fill="#93c5fd" font-size="9.5" font-weight="800">LOSERS R1 A</text><text x="628" y="88" fill="#e2e8f0" font-size="10">P5 vs P6</text>
          <rect x="617" y="104" width="166" height="42" rx="5" fill="#0f172a" stroke="#3b82f6"/><text x="628" y="122" fill="#93c5fd" font-size="9.5" font-weight="800">LOSERS R1 B</text><text x="628" y="138" fill="#e2e8f0" font-size="10">P7 vs P8</text>
          <text x="441" y="170" fill="#94a3b8" font-size="10" font-family="system-ui,sans-serif">${t('Uses: 2×2 Board + Shared Backdrop / Frame / FX (1v1 styles stay preserved!)', 'Usa: Tablero 2×2 + Fondo / Marco / FX compartidos (¡sin pisar tu 1v1!)')}</text>
        </svg>
        <figcaption>${t('Matchups 2×2 showcases 4 simultaneous bracket matches (8 players), whereas 2v2 Teams mode is available in Scorebars.', 'Matchups 2×2 muestra 4 combates de Top 8 simultáneos (8 jugadores); el modo Equipos 2v2 está disponible en Scorebars.')}</figcaption>
      </figure>`;
  }

  function bracketsFlowDiagram(lang) {
    const t = (en, es) => L(lang, en, es);
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 185" role="img" aria-label="${t('Tournament Competitive Stages in Brackets', 'Fases competitivas en Brackets')}">
          <rect width="820" height="185" rx="12" fill="#0b101d" stroke="#24314c" stroke-width="1.5"/>
          <text x="20" y="28" fill="#f8fafc" font-size="13" font-weight="800" font-family="system-ui,sans-serif">🌿 ${t('How FGC Open Scorebars Represents Each Competitive Stage', 'Cómo representa FGC Open Scorebars cada fase del torneo')}</text>
          <rect x="20" y="44" width="180" height="122" rx="8" fill="#131c31" stroke="#a78bfa"/>
          <text x="32" y="66" fill="#ddd6fe" font-size="11.5" font-weight="800" font-family="system-ui,sans-serif">👥 Entrants Roster</text>
          <text x="32" y="86" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('ALL registered players', 'TODOS los inscritos')}</text>
          <text x="32" y="102" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('(unlimited: 32, 64, 256+)', '(sin límite: 32, 64, 256+)')}</text>
          <text x="32" y="122" fill="#94a3b8" font-size="9.5" font-family="system-ui,sans-serif">${t('Smooth GPU auto-scroll', 'Auto-scroll fluido GPU')}</text>
          <text x="32" y="148" fill="#c4b5fd" font-size="9.5" font-weight="700">/brackets?mode=entrants</text>

          <path d="M204 105 L220 105" stroke="#64748b" stroke-width="2"/><polygon points="220,100 228,105 220,110" fill="#64748b"/>

          <rect x="232" y="44" width="180" height="122" rx="8" fill="#131c31" stroke="#38bdf8"/>
          <text x="244" y="66" fill="#7dd3fc" font-size="11.5" font-weight="800" font-family="system-ui,sans-serif">📊 Pools (RR / DE)</text>
          <text x="244" y="86" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Round Robin: Table + Rounds', 'Round Robin: Tabla + Rondas')}</text>
          <text x="244" y="102" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Elimination: Pool Tree', 'Eliminación: Árbol de Pool')}</text>
          <text x="244" y="122" fill="#94a3b8" font-size="9.5" font-family="system-ui,sans-serif">${t('Mixed sizes (4/5/6/8+P)', 'Tamaños mixtos (4/5/6/8+P)')}</text>
          <text x="244" y="148" fill="#7dd3fc" font-size="9.5" font-weight="700">/brackets?mode=pools-groups</text>

          <path d="M416 105 L432 105" stroke="#64748b" stroke-width="2"/><polygon points="432,100 440,105 432,110" fill="#64748b"/>

          <rect x="444" y="44" width="176" height="122" rx="8" fill="#131c31" stroke="#22c55e"/>
          <text x="456" y="66" fill="#86efac" font-size="11.5" font-weight="800" font-family="system-ui,sans-serif">🏆 Top 32 / 16 / 8</text>
          <text x="456" y="86" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Winners top · Losers bottom', 'Winners arriba · Losers abajo')}</text>
          <text x="456" y="102" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Verified Pool Origin chips', 'Chips de Origen de Pool')}</text>
          <text x="456" y="122" fill="#94a3b8" font-size="9.5" font-family="system-ui,sans-serif">${t('Redemption auto-excluded', 'Redemption excluido')}</text>
          <text x="456" y="148" fill="#86efac" font-size="9.5" font-weight="700">/brackets?mode=top8-de</text>

          <path d="M624 105 L640 105" stroke="#64748b" stroke-width="2"/><polygon points="640,100 648,105 640,110" fill="#64748b"/>

          <rect x="652" y="44" width="148" height="122" rx="8" fill="#131c31" stroke="#facc15"/>
          <text x="664" y="66" fill="#fde047" font-size="11.5" font-weight="800" font-family="system-ui,sans-serif">📋 Standings</text>
          <text x="664" y="86" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Top 8 / 16 / 32 / 64', 'Top 8 / 16 / 32 / 64')}</text>
          <text x="664" y="102" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Provisional vs Final', 'Provisional vs Final')}</text>
          <text x="664" y="122" fill="#94a3b8" font-size="9.5" font-family="system-ui,sans-serif">${t('Pages or Smooth Scroll', 'Páginas o Scroll suave')}</text>
          <text x="664" y="148" fill="#fde047" font-size="9.5" font-weight="700">/brackets?mode=top16-table</text>
        </svg>
        <figcaption>${t('Switch safely in 🛡️ Draft Mode (OBS stays frozen until Send to OBS) or instantly in ⚡ Live Mode.', 'Cambia seguro en 🛡️ Modo Borrador (OBS no cambia hasta pulsar Enviar) o al instante en ⚡ Modo Directo.')}</figcaption>
      </figure>`;
  }

  function resultsFormatsDiagram(lang) {
    const t = (en, es) => L(lang, en, es);
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 185" role="img" aria-label="${t('Results 16:9 Broadcast vs 4:5 Social', 'Resultados 16:9 Stream vs 4:5 Redes Sociales')}">
          <rect width="820" height="185" rx="12" fill="#0b101d" stroke="#24314c" stroke-width="1.5"/>
          <!-- 16:9 -->
          <rect x="26" y="24" width="230" height="130" rx="8" fill="#141d34" stroke="#38bdf8" stroke-width="1.6"/>
          <text x="40" y="46" fill="#7dd3fc" font-size="12" font-weight="800" font-family="system-ui,sans-serif">🖥 16:9 (1920×1080)</text>
          <rect x="40" y="58" width="76" height="82" rx="5" fill="rgba(250,204,21,0.18)" stroke="#facc15"/><text x="64" y="104" fill="#fde047" font-size="13" font-weight="900">1ST</text>
          <rect x="124" y="58" width="54" height="38" rx="4" fill="#1e293b" stroke="#475569"/><text x="140" y="81" fill="#e2e8f0" font-size="10" font-weight="700">2ND</text>
          <rect x="184" y="58" width="54" height="38" rx="4" fill="#1e293b" stroke="#475569"/><text x="201" y="81" fill="#e2e8f0" font-size="10" font-weight="700">3RD</text>
          <rect x="124" y="102" width="114" height="38" rx="4" fill="#1e293b" stroke="#475569"/><text x="150" y="125" fill="#94a3b8" font-size="10" font-weight="700">4TH – 8TH</text>
          <!-- 4:5 -->
          <rect x="284" y="16" width="118" height="148" rx="8" fill="#141d34" stroke="#a78bfa" stroke-width="1.6"/>
          <text x="294" y="36" fill="#ddd6fe" font-size="11" font-weight="800" font-family="system-ui,sans-serif">📱 4:5 (1080×1350)</text>
          <rect x="296" y="46" width="94" height="44" rx="5" fill="rgba(250,204,21,0.18)" stroke="#facc15"/><text x="331" y="73" fill="#fde047" font-size="12" font-weight="900">1ST</text>
          <rect x="296" y="96" width="44" height="28" rx="4" fill="#1e293b" stroke="#475569"/><text x="308" y="114" fill="#e2e8f0" font-size="9.5" font-weight="700">2ND</text>
          <rect x="346" y="96" width="44" height="28" rx="4" fill="#1e293b" stroke="#475569"/><text x="358" y="114" fill="#e2e8f0" font-size="9.5" font-weight="700">3RD</text>
          <rect x="296" y="130" width="94" height="24" rx="4" fill="#1e293b" stroke="#475569"/><text x="314" y="146" fill="#94a3b8" font-size="9" font-weight="700">4TH – 8TH (+12)</text>
          <!-- Right tips -->
          <rect x="430" y="24" width="366" height="130" rx="8" fill="#111827" stroke="#293855"/>
          <text x="446" y="48" fill="#f8fafc" font-size="12" font-weight="800" font-family="system-ui,sans-serif">✨ ${t('32 Designs · 12 Layouts · Direct Portrait Framing', '32 Diseños · 12 Layouts · Encuadre Directo')}</text>
          <text x="446" y="72" fill="#cbd5e1" font-size="10.5" font-family="system-ui,sans-serif">${t('• OBS Broadcast (16:9): add /top8 as a 1920×1080 scene', '• Directo OBS (16:9): añade /top8 como escena 1920×1080')}</text>
          <text x="446" y="92" fill="#cbd5e1" font-size="10.5" font-family="system-ui,sans-serif">${t('• Social Graphics (4:5): 1-click ⬇ PNG for X / IG / Discord', '• Redes Sociales (4:5): ⬇ PNG en 1 clic para X / IG / Discord')}</text>
          <text x="446" y="112" fill="#86efac" font-size="10.5" font-family="system-ui,sans-serif">${t('• Drag any portrait directly on preview + wheel to zoom!', '• ¡Arrastra cualquier retrato en la preview + rueda para zoom!')}</text>
          <text x="446" y="132" fill="#fde68a" font-size="10.5" font-family="system-ui,sans-serif">${t('• Syncing standings preserves your framing & Style Studio!', '• ¡Sincronizar standings respeta tu encuadre y Style Studio!')}</text>
        </svg>
        <figcaption>${t('Switch effortlessly between 16:9 broadcast and 4:5 vertical social posters without re-entering player names.', 'Cambia al vuelo entre emisión 16:9 y cartel vertical 4:5 para redes sin volver a escribir nombres.')}</figcaption>
      </figure>`;
  }

  function liveBroadcastTimeline(lang) {
    const t = (en, es) => L(lang, en, es);
    const phases = [
      { x: 18,  w: 146, c: '#38bdf8', num: '0', title: t('Pre-Show', 'Antes del Directo'), lines: [t('Start_Scorebar.bat', 'Abrir servidor local'), t('Pick designs & Packs', 'Elegir diseño + Packs'), t('Sync Start.gg / DB', 'Conectar torneo / BD')] },
      { x: 178, w: 146, c: '#a78bfa', num: '1', title: t('Opening / Pools', 'Inicio y Pools'), lines: [t('Show Entrants Roster', 'Mostrar Inscritos'), t('Show Pools / Groups', 'Mostrar Pools/Grupos'), t('Call 1st stream set', 'Sacar 1er combate')] },
      { x: 338, w: 146, c: '#22c55e', num: '2', title: t('Live Match Loop', 'Combates en Vivo'), lines: [t('VS Splash → Gameplay', 'VS Splash → Juego'), t('+1 / -1 · Swap · MP', '+1 / -1 · Lados · MP'), t('Report → Next Match', 'Reportar → Siguiente')] },
      { x: 498, w: 146, c: '#f59e0b', num: '3', title: t('Top 8 & Finals', 'Top 8 y Finales'), lines: [t('Matchups 2×2 Board', 'Tablero 2×2 Top 8'), t('Live Top 8 Bracket', 'Bracket Top 8 vivo'), t('[W]/[L] & GF Reset', '[W]/[L] y GF Reset')] },
      { x: 658, w: 144, c: '#f472b6', num: '4', title: t('Closing & Social', 'Cierre y Redes'), lines: [t('Apply Final Standings', 'Aplicar Standings'), t('Show Top 8 / Winner', 'Mostrar Top 8 / 1.º'), t('Export PNG & Clear', 'Exportar PNG y Limpiar')] }
    ];
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 218" role="img" aria-label="${t('Complete Tournament Broadcast Timeline', 'Línea temporal completa de retransmisión de torneo')}">
          <rect width="820" height="218" rx="12" fill="#0b101d" stroke="#24314c" stroke-width="1.5"/>
          <text x="20" y="28" fill="#f8fafc" font-size="13" font-weight="800" font-family="system-ui,sans-serif">🎬 ${t('End-to-End Tournament Broadcast Timeline (From Opening OBS to Final PNG)', 'Línea Temporal de un Torneo Completo (Desde abrir OBS hasta el PNG final)')}</text>
          ${phases.map((p, i) => `
            <rect x="${p.x}" y="44" width="${p.w}" height="122" rx="8" fill="#131c31" stroke="${p.c}" stroke-width="1.5"/>
            <circle cx="${p.x + 18}" cy="64" r="11" fill="${p.c}"/>
            <text x="${p.x + 14.5}" y="68.5" fill="#090d17" font-size="11.5" font-weight="900" font-family="system-ui,sans-serif">${p.num}</text>
            <text x="${p.x + 35}" y="68" fill="#ffffff" font-size="11" font-weight="800" font-family="system-ui,sans-serif">${p.title}</text>
            <text x="${p.x + 12}" y="94" fill="#e2e8f0" font-size="10" font-family="system-ui,sans-serif">• ${p.lines[0]}</text>
            <text x="${p.x + 12}" y="114" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">• ${p.lines[1]}</text>
            <text x="${p.x + 12}" y="134" fill="#94a3b8" font-size="10" font-family="system-ui,sans-serif">• ${p.lines[2]}</text>
            <rect x="${p.x + 10}" y="145" width="${p.w - 20}" height="12" rx="6" fill="${p.c}" fill-opacity="0.22"/>
            ${i < phases.length - 1 ? `<path d="M${p.x + p.w + 2} 105 L${p.x + p.w + 11} 105" stroke="#64748b" stroke-width="2"/><polygon points="${p.x + p.w + 10},101 ${p.x + p.w + 16},105 ${p.x + p.w + 10},109" fill="#64748b"/>` : ''}
          `).join('')}
          <rect x="18" y="178" width="784" height="28" rx="6" fill="rgba(34,197,94,0.13)" stroke="rgba(74,222,128,0.42)"/>
          <text x="32" y="196" fill="#86efac" font-size="10.5" font-weight="700" font-family="system-ui,sans-serif">🟢 ${t('Golden Rule: Scorebars, VS Splash & Team Battle update OBS in real time — Brackets uses Safe Draft Mode until you click Send to OBS!', 'Regla de Oro: Marcadores, Pantalla VS y Team Battle van en tiempo real en OBS — Brackets usa Modo Borrador seguro hasta pulsar Enviar a OBS.')}</text>
        </svg>
        <figcaption>${t('Follow these 5 clear stages to run any tournament smoothly from start to finish.', 'Sigue estas 5 fases claras para llevar cualquier torneo sin estrés de principio a fin.')}</figcaption>
      </figure>`;
  }

  function broadcastModesMatrix(lang) {
    const t = (en, es) => L(lang, en, es);
    const modes = [
      { x: 18,  c: '#8b5cf6', icon: '🏆', title: t('Start.gg / Challonge', 'Torneo Start.gg / Challonge'), sub: t('Automated Official Tournament', 'Torneo oficial sincronizado'), b1: t('Auto Entrants, Pools & Brackets', 'Inscritos, Pools y Brackets auto'), b2: t('1-click Next Match from Queue', 'Siguiente combate en 1 clic'), b3: t('Report results straight back', 'Reporta resultados al torneo') },
      { x: 218, c: '#38bdf8', icon: '🎮', title: t('Manual / Local Event', 'Torneo Local / Manual'), sub: t('Zero API · 100% Instant', 'Sin API · 100% al instante'), b1: t('Pick players from Players DB', 'Elige jugadores de tu Base de Datos'), b2: t('Quick round chips & +1/-1', 'Chips rápidos de ronda y +1/-1'), b3: t('Edit Bracket & Top 8 by hand', 'Edita Bracket y Top 8 a mano') },
      { x: 418, c: '#f59e0b', icon: '🛡️', title: t('Team / Crew Battle', 'Team Battle / Comunidades'), sub: t('Countries, Regions, Clubs, Crews', 'Países, Regiones, Clubes, Crews'), b1: t('Big +1/-1 for TEAM SCORE', 'Botones +1/-1 de EQUIPO arriba'), b2: t('Normal P1/P2 for FT Set', 'J1/J2 abajo para el FT actual'), b3: t('Live Plaque + VS Lineups', 'Placa viva + VS de plantillas') },
      { x: 618, c: '#22c55e', icon: '👥', title: t('2v2 Doubles / Duo', 'Dobles 2v2 (SSBU / 2XKO)'), sub: t('Partner & Dual-Character HUD', 'Compañeros y 2 personajes'), b1: t('Pick a 2v2 Scorebar preset', 'Elige un diseño 2v2 en barra lateral'), b2: t('Teammate + 2nd Char / Fuse', 'Compañero + 2.º personaje / Fuse'), b3: t('Same fast +1/-1 & OBS flow', 'Mismo flujo rápido +1/-1 en OBS') }
    ];
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 198" role="img" aria-label="${t('4 Event Types Supported by FGC Open Scorebars', '4 Tipos de Evento Soportados por FGC Open Scorebars')}">
          <rect width="820" height="198" rx="12" fill="#0b101d" stroke="#24314c" stroke-width="1.5"/>
          <text x="20" y="28" fill="#f8fafc" font-size="13" font-weight="800" font-family="system-ui,sans-serif">🧭 ${t('Choose Your Event Type — All 4 Run From the Same Panel', 'Elige tu Tipo de Evento — Los 4 Funcionan desde el Mismo Panel')}</text>
          ${modes.map(m => `
            <rect x="${m.x}" y="44" width="186" height="138" rx="8" fill="#131c31" stroke="${m.c}" stroke-width="1.5"/>
            <text x="${m.x + 12}" y="68" fill="#ffffff" font-size="11.5" font-weight="800" font-family="system-ui,sans-serif">${m.icon} ${m.title}</text>
            <text x="${m.x + 12}" y="85" fill="${m.c}" font-size="9.5" font-weight="700" font-family="system-ui,sans-serif">${m.sub}</text>
            <line x1="${m.x + 12}" y1="95" x2="${m.x + 174}" y2="95" stroke="#24314c"/>
            <text x="${m.x + 12}" y="116" fill="#e2e8f0" font-size="10" font-family="system-ui,sans-serif">✓ ${m.b1}</text>
            <text x="${m.x + 12}" y="138" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">✓ ${m.b2}</text>
            <text x="${m.x + 12}" y="160" fill="#94a3b8" font-size="10" font-family="system-ui,sans-serif">✓ ${m.b3}</text>
          `).join('')}
        </svg>
        <figcaption>${t('You can even combine them — e.g. run a Team Battle exhibition right before your Start.gg Singles bracket!', 'Incluso puedes combinarlos: por ejemplo, hacer una exhibición Team Battle justo antes de tu torneo de Start.gg.')}</figcaption>
      </figure>`;
  }

  function matchLoopDiagram(lang) {
    const t = (en, es) => L(lang, en, es);
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 205" role="img" aria-label="${t('Live Match Cycle Step by Step', 'Ciclo paso a paso de un combate en directo')}">
          <rect width="820" height="205" rx="12" fill="#0b101d" stroke="#24314c" stroke-width="1.5"/>
          <text x="20" y="28" fill="#f8fafc" font-size="13" font-weight="800" font-family="system-ui,sans-serif">🔁 ${t('The Live Match Loop (Repeat This Clean Cycle Every Set)', 'El Bucle de Cada Combate en Directo (Repite Esto en Cada Set)')}</text>
          <!-- Step 1 -->
          <rect x="20" y="46" width="176" height="106" rx="8" fill="#171e35" stroke="#a78bfa" stroke-width="1.5"/>
          <text x="32" y="68" fill="#ddd6fe" font-size="11.5" font-weight="800" font-family="system-ui,sans-serif">1. ${t('Show VS / Bracket', 'Pon VS o Bracket')}</text>
          <text x="32" y="88" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Switch OBS to VS Splash', 'Cambia OBS a Pantalla VS')}</text>
          <text x="32" y="106" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Load next set (0–0)', 'Carga el siguiente set (0–0)')}</text>
          <text x="32" y="124" fill="#94a3b8" font-size="9.5" font-family="system-ui,sans-serif">${t('Pick characters & [W]/[L]', 'Pon personajes y [W]/[L]')}</text>
          <path d="M200 99 L216 99" stroke="#60a5fa" stroke-width="2.2"/><polygon points="215,94 223,99 215,104" fill="#60a5fa"/>
          <!-- Step 2 -->
          <rect x="226" y="46" width="176" height="106" rx="8" fill="#132235" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="238" y="68" fill="#7dd3fc" font-size="11.5" font-weight="800" font-family="system-ui,sans-serif">2. ${t('Cut to Gameplay', 'Corta a Juego')}</text>
          <text x="238" y="88" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Scorebar enters cleanly', 'El Scorebar entra solo')}</text>
          <text x="238" y="106" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Wrong side? Press Alt+S', '¿Lados al revés? Alt+S')}</text>
          <text x="238" y="124" fill="#94a3b8" font-size="9.5" font-family="system-ui,sans-serif">${t('Hide HUD on pause: Alt+H', 'Ocultar en pausa: Alt+H')}</text>
          <path d="M406 99 L422 99" stroke="#60a5fa" stroke-width="2.2"/><polygon points="421,94 429,99 421,104" fill="#60a5fa"/>
          <!-- Step 3 -->
          <rect x="432" y="46" width="176" height="106" rx="8" fill="#231c12" stroke="#f59e0b" stroke-width="1.5"/>
          <text x="444" y="68" fill="#fde68a" font-size="11.5" font-weight="800" font-family="system-ui,sans-serif">3. ${t('Track Points Live', 'Lleva los Puntos')}</text>
          <text x="444" y="88" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Alt+1 / Alt+2 (+1 Point)', 'Alt+1 / Alt+2 (+1 Punto)')}</text>
          <text x="444" y="106" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('🔥 Match Point is AUTO', '🔥 Match Point es AUTO')}</text>
          <text x="444" y="124" fill="#94a3b8" font-size="9.5" font-family="system-ui,sans-serif">${t('Mistake? -1 or Alt+Shift', '¿Error? -1 o Alt+Shift')}</text>
          <path d="M612 99 L628 99" stroke="#4ade80" stroke-width="2.2"/><polygon points="627,94 635,99 627,104" fill="#4ade80"/>
          <!-- Step 4 -->
          <rect x="638" y="46" width="162" height="106" rx="8" fill="#10241d" stroke="#22c55e" stroke-width="1.5"/>
          <text x="650" y="68" fill="#86efac" font-size="11.5" font-weight="800" font-family="system-ui,sans-serif">4. ${t('Finish & Advance', 'Cerrar y Seguir')}</text>
          <text x="650" y="88" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Report (or +1 Team TB)', 'Reportar (o +1 Equipo)')}</text>
          <text x="650" y="106" fill="#cbd5e1" font-size="10" font-family="system-ui,sans-serif">${t('Switch OBS to VS/Bracket', 'Vuelve a VS / Bracket')}</text>
          <text x="650" y="124" fill="#86efac" font-size="9.5" font-weight="700" font-family="system-ui,sans-serif">${t('⏭ Next · ⏮ Prev Undo', '⏭ Sig. · ⏮ Anterior')}</text>
          <!-- Bottom loop note -->
          <rect x="20" y="164" width="780" height="28" rx="6" fill="rgba(56,189,248,0.12)" stroke="rgba(56,189,248,0.38)"/>
          <text x="34" y="182" fill="#bae6fd" font-size="10.5" font-weight="700" font-family="system-ui,sans-serif">💡 ${t('Pro Tip: Always cut OBS to VS Splash or Brackets BEFORE loading the next players so viewers never see names changing mid-victory!', 'Truco Pro: Cambia en OBS a Pantalla VS o Brackets ANTES de cargar los siguientes jugadores para que nunca se vea cambiar nombres sobre la victoria anterior.')}</text>
        </svg>
        <figcaption>${t('Master this 4-step rhythm and your stream will look like an international major from match 1.', 'Domina este ritmo de 4 pasos y tu transmisión parecerá un major internacional desde el primer combate.')}</figcaption>
      </figure>`;
  }

  function overlayStudioAnatomyDiagram(lang) {
    const t = (en, es) => L(lang, en, es);
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 278" role="img" aria-label="${t('Anatomy of a Scorebar: P1 Wing, Center Plate, P2 Wing & Lower Thirds', 'Anatomía de un Scorebar: Ala P1, Placa Central, Ala P2 y Placas Inferiores')}">
          <rect width="820" height="278" rx="12" fill="#0b101d" stroke="#24314c" stroke-width="1.5"/>
          <text x="20" y="27" fill="#f8fafc" font-size="13" font-weight="800" font-family="system-ui,sans-serif">🦅 ${t('What are "Wings", "Center Plate", "Orb Holes" & "Lower Plates"? (1920×1080 Map)', '¿Qué llamamos "Alas", "Placa Central", "Huecos de Orbes" y "Placas Inferiores"?')}</text>
          <!-- 16:9 Screen Frame -->
          <rect x="20" y="40" width="780" height="196" rx="9" fill="#0f172a" stroke="#334155" stroke-width="1.4"/>
          <!-- Game Health Bars (Red Avoid Zone) -->
          <rect x="30" y="50" width="66" height="44" rx="5" fill="rgba(239,68,68,0.16)" stroke="#f87171" stroke-dasharray="4 3"/>
          <text x="63" y="75" text-anchor="middle" fill="#fca5a5" font-size="8.5" font-weight="800" font-family="system-ui,sans-serif">${t('P1 FACE', 'CARA J1')}</text>
          <rect x="104" y="80" width="268" height="15" rx="3" fill="rgba(239,68,68,0.18)" stroke="#f87171" stroke-dasharray="3 2"/>
          <text x="238" y="91" text-anchor="middle" fill="#fecaca" font-size="8.5" font-weight="700" font-family="system-ui,sans-serif">${t('IN-GAME HEALTH BAR (DO NOT COVER)', 'BARRA DE VIDA DEL JUEGO (NO TAPAR)')}</text>
          <rect x="382" y="72" width="56" height="32" rx="4" fill="rgba(239,68,68,0.18)" stroke="#f87171" stroke-dasharray="3 2"/>
          <text x="410" y="92" text-anchor="middle" fill="#fecaca" font-size="11" font-weight="900" font-family="system-ui,sans-serif">58</text>
          <rect x="448" y="80" width="268" height="15" rx="3" fill="rgba(239,68,68,0.18)" stroke="#f87171" stroke-dasharray="3 2"/>
          <text x="582" y="91" text-anchor="middle" fill="#fecaca" font-size="8.5" font-weight="700" font-family="system-ui,sans-serif">${t('IN-GAME HEALTH BAR (DO NOT COVER)', 'BARRA DE VIDA DEL JUEGO (NO TAPAR)')}</text>
          <rect x="724" y="50" width="66" height="44" rx="5" fill="rgba(239,68,68,0.16)" stroke="#f87171" stroke-dasharray="4 3"/>
          <text x="757" y="75" text-anchor="middle" fill="#fca5a5" font-size="8.5" font-weight="800" font-family="system-ui,sans-serif">${t('P2 FACE', 'CARA J2')}</text>
          <!-- ALA P1 (Left Wing) -->
          <rect x="104" y="48" width="212" height="28" rx="6" fill="rgba(249,115,22,0.32)" stroke="#fb923c" stroke-width="2"/>
          <text x="115" y="66" fill="#fff7ed" font-size="10.5" font-weight="900" font-family="system-ui,sans-serif">◀️ ${t('P1 WING (Left Bar)', 'ALA P1 (Barra Izq.)')}</text>
          <text x="294" y="66" fill="#fed7aa" font-size="11" font-weight="900" font-family="system-ui,sans-serif">0</text>
          <!-- P1 Round Orbs -->
          <circle cx="328" cy="68" r="6" fill="rgba(56,189,248,0.25)" stroke="#38bdf8" stroke-width="1.6"/>
          <circle cx="343" cy="68" r="6" fill="rgba(56,189,248,0.25)" stroke="#38bdf8" stroke-width="1.6"/>
          <circle cx="358" cy="68" r="6" fill="rgba(56,189,248,0.25)" stroke="#38bdf8" stroke-width="1.6"/>
          <!-- CENTER PLATE -->
          <rect x="372" y="46" width="76" height="22" rx="5" fill="rgba(250,204,21,0.28)" stroke="#facc15" stroke-width="2"/>
          <text x="410" y="60" text-anchor="middle" fill="#fef08a" font-size="8.5" font-weight="900" font-family="system-ui,sans-serif">${t('CENTER', 'CENTRO')}</text>
          <!-- P2 Round Orbs -->
          <circle cx="462" cy="68" r="6" fill="rgba(56,189,248,0.25)" stroke="#38bdf8" stroke-width="1.6"/>
          <circle cx="477" cy="68" r="6" fill="rgba(56,189,248,0.25)" stroke="#38bdf8" stroke-width="1.6"/>
          <circle cx="492" cy="68" r="6" fill="rgba(56,189,248,0.25)" stroke="#38bdf8" stroke-width="1.6"/>
          <!-- ALA P2 (Right Wing - Auto Mirrored!) -->
          <rect x="504" y="48" width="212" height="28" rx="6" fill="rgba(59,130,246,0.32)" stroke="#60a5fa" stroke-width="2"/>
          <text x="515" y="66" fill="#bfdbfe" font-size="11" font-weight="900" font-family="system-ui,sans-serif">0</text>
          <text x="536" y="66" fill="#eff6ff" font-size="10.5" font-weight="900" font-family="system-ui,sans-serif">${t('P2 WING (Auto-Mirror 🪞)', 'ALA P2 (Espejo Auto 🪞)')} ▶️</text>
          <!-- Callout pointers in middle -->
          <rect x="64" y="108" width="215" height="44" rx="6" fill="#131c31" stroke="#fb923c" stroke-opacity="0.6"/>
          <text x="74" y="125" fill="#fdba74" font-size="10" font-weight="800" font-family="system-ui,sans-serif">◀️ ${t('Upload ONLY P1 Wing PNG!', '¡Sube SOLO el Ala P1!')}</text>
          <text x="74" y="142" fill="#cbd5e1" font-size="9.5" font-family="system-ui,sans-serif">${t('Empty PNG (NO text/flags baked in)', 'PNG vacío (SIN texto ni banderas)')}</text>
          <rect x="296" y="108" width="228" height="44" rx="6" fill="#131c31" stroke="#38bdf8" stroke-opacity="0.6"/>
          <text x="306" y="125" fill="#7dd3fc" font-size="10" font-weight="800" font-family="system-ui,sans-serif">🕳️ ${t('Round Orbs & Center Plate', 'Orbes de Ronda y Placa Central')}</text>
          <text x="306" y="142" fill="#cbd5e1" font-size="9.5" font-family="system-ui,sans-serif">${t('Punch transparent holes live in Step 3', 'Perfora huecos en vivo en el Paso 3')}</text>
          <rect x="541" y="108" width="215" height="44" rx="6" fill="#131c31" stroke="#60a5fa" stroke-opacity="0.6"/>
          <text x="551" y="125" fill="#93c5fd" font-size="10" font-weight="800" font-family="system-ui,sans-serif">🪞 ${t('P2 Clones & Flips Automatically', 'P2 se clona y voltea solo')}</text>
          <text x="551" y="142" fill="#cbd5e1" font-size="9.5" font-family="system-ui,sans-serif">${t('Or uncheck Mirror for asymmetric P2', 'O desmarca Espejo para P2 distinto')}</text>
          <!-- Lower-Thirds (Optional) -->
          <rect x="220" y="166" width="380" height="24" rx="6" fill="rgba(14,165,233,0.2)" stroke="#38bdf8" stroke-dasharray="4 3"/>
          <text x="410" y="182" text-anchor="middle" fill="#bae6fd" font-size="10" font-weight="800" font-family="system-ui,sans-serif">🎙️ ${t('OPTIONAL: Custom Commentators Plate (Auto-stacks above Event Bar)', 'OPCIONAL: Placa Comentaristas (Se apila sola encima del Evento)')}</text>
          <rect x="255" y="198" width="310" height="26" rx="6" fill="rgba(167,139,250,0.22)" stroke="#a78bfa" stroke-dasharray="4 3"/>
          <text x="410" y="215" text-anchor="middle" fill="#ddd6fe" font-size="10" font-weight="800" font-family="system-ui,sans-serif">🏷️ ${t('OPTIONAL: Custom Event Bar Plate (Tournament Title & Round)', 'OPCIONAL: Placa Barra de Evento (Título del Torneo y Ronda)')}</text>
          <!-- Footer rule -->
          <rect x="20" y="244" width="780" height="24" rx="6" fill="rgba(34,197,94,0.12)" stroke="rgba(74,222,128,0.4)"/>
          <text x="34" y="260" fill="#86efac" font-size="10.5" font-weight="700" font-family="system-ui,sans-serif">💡 ${t('Golden Rule: Export your PNG shapes EMPTY (transparent background) — Overlay Studio puts live Names, Scores & Flags on top!', 'Regla de Oro: Exporta tus PNG VACÍOS (fondo transparente) — Overlay Studio coloca encima Nombres, Puntos y Banderas en vivo.')}</text>
        </svg>
        <figcaption>${t('Visual map of every slot in Overlay Studio — upload only the pieces your design needs.', 'Mapa visual de todas las piezas en Overlay Studio: sube solo las que necesite tu diseño.')}</figcaption>
      </figure>`;
  }

  function overlayStudioWorkflowDiagram(lang) {
    const t = (en, es) => L(lang, en, es);
    const paths = [
      {
        x: 18, c: '#8b5cf6', tag: t('RECOMMENDED · FASTEST', 'RECOMENDADO · RÁPIDO'),
        title: t('1. Single P1 Wing → Auto Mirror', '1. Solo Ala P1 → Espejo P2'),
        lines: [
          t('• Draw ONLY Left Wing (P1) PNG', '• Diseña SOLO el Ala Izquierda (P1)'),
          t('• App flips & clones P2 live 🪞', '• La app la clona volteada a P2 🪞'),
          t('• Recolor P2 without Photoshop', '• Cambias color de P2 sin Photoshop'),
          t('• Independent ← & → OBS intros', '• Intros separadas ← y → en OBS')
        ]
      },
      {
        x: 284, c: '#38bdf8', tag: t('PRO · PBRD STYLE', 'NIVEL PRO · POR CAPAS'),
        title: t('2. Multi-Part Layers (Glove + BG)', '2. Piezas Sueltas (Guante + Sombra)'),
        lines: [
          t('• Export parts separately (PNG)', '• Exporta cada parte por separado'),
          t('• Add via "+ Side / Center Piece"', '• Súbelas en "+ Pieza Lateral/Centro"'),
          t('• Recolor EACH part live on OBS', '• Recolorea CADA parte en directo'),
          t('• Lock silver/logos so they stay', '• Bloquea logos/tachuelas intactos')
        ]
      },
      {
        x: 550, c: '#f59e0b', tag: t('SIMPLE · ALL-IN-ONE', 'SIMPLE · TODO JUNTO'),
        title: t('3. 1 Full 1920×1080 PNG', '3. 1 Imagen Completa 1080p'),
        lines: [
          t('• P1 + Center + P2 in ONE PNG', '• P1 + Centro + P2 en UN solo PNG'),
          t('• Drop it → locks at (0,0) auto', '• Lo sueltas → se fija en (0,0) solo'),
          t('• Click Auto-Fit for live texts', '• Pulsa Auto-Encajar para textos'),
          t('• Note: animates as 1 single bar', '• Nota: anima como 1 bloque único')
        ]
      }
    ];
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 212" role="img" aria-label="${t('3 Practical Ways to Build Your Custom Scorebar', '3 Formas Prácticas de Crear tu Marcador Custom')}">
          <rect width="820" height="212" rx="12" fill="#0b101d" stroke="#24314c" stroke-width="1.5"/>
          <text x="20" y="27" fill="#f8fafc" font-size="13" font-weight="800" font-family="system-ui,sans-serif">🧭 ${t('Pick the Easiest Path for Your Artwork (All 3 Work 100% Live in OBS)', 'Elige el Camino Más Cómodo para tu Diseño (Los 3 Funcionan 100% en OBS)')}</text>
          ${paths.map(p => `
            <rect x="${p.x}" y="42" width="252" height="154" rx="9" fill="#131c31" stroke="${p.c}" stroke-width="1.6"/>
            <rect x="${p.x + 12}" y="53" width="156" height="17" rx="8" fill="${p.c}" fill-opacity="0.22"/>
            <text x="${p.x + 20}" y="65" fill="${p.c}" font-size="9" font-weight="900" font-family="system-ui,sans-serif">${p.tag}</text>
            <text x="${p.x + 12}" y="89" fill="#ffffff" font-size="12" font-weight="800" font-family="system-ui,sans-serif">${p.title}</text>
            <line x1="${p.x + 12}" y1="98" x2="${p.x + 240}" y2="98" stroke="#24314c"/>
            <text x="${p.x + 12}" y="118" fill="#e2e8f0" font-size="10.2" font-family="system-ui,sans-serif">${p.lines[0]}</text>
            <text x="${p.x + 12}" y="138" fill="#cbd5e1" font-size="10.2" font-family="system-ui,sans-serif">${p.lines[1]}</text>
            <text x="${p.x + 12}" y="158" fill="#cbd5e1" font-size="10.2" font-family="system-ui,sans-serif">${p.lines[2]}</text>
            <text x="${p.x + 12}" y="178" fill="#94a3b8" font-size="10" font-family="system-ui,sans-serif">${p.lines[3]}</text>
          `).join('')}
        </svg>
        <figcaption>${t('Not sure which one to pick? Start with Option 1 (upload only P1 Wing) — you can always add extra layers later!', '¿Dudas cuál elegir? Empieza por la Opción 1 (subir solo Ala P1): siempre puedes añadir más capas luego.')}</figcaption>
      </figure>`;
  }

  function overlayStudioRecolorDiagram(lang) {
    const t = (en, es) => L(lang, en, es);
    const modes = [
      { x: 18,  c: '#94a3b8', title: 'Original', desc1: t('Untouched PNG colors', 'Colores intactos del PNG'), desc2: t('Logos, metallic studs', 'Logos, tachuelas, cromos') },
      { x: 218, c: '#a78bfa', title: t('🎨 3D Color (Best)', '🎨 Color 3D (Ideal)'), desc1: t('Keeps 3D shading & light', 'Conserva luces y volumen 3D'), desc2: t('Gloves, bevels, dark bars', 'Guantes, biseles, degradados') },
      { x: 418, c: '#38bdf8', title: t('💧 Alpha Fill', '💧 Tinte Alfa'), desc1: t('Flat solid silhouette tint', 'Color plano uniforme en alfa'), desc2: t('Name shadows, flat strips', 'Sombras planas, líneas limpias') },
      { x: 618, c: '#f59e0b', title: t('🌈 Hue Shift', '🌈 Tono (Hue)'), desc1: t('Rotates color accent only', 'Rota solo el color acento'), desc2: t('Dark bar + neon stripe', 'Barra negra + raya de color') }
    ];
    return `
      <figure class="tut-diagram">
        <svg viewBox="0 0 820 176" role="img" aria-label="${t('4 Live Recolor Modes for Custom PNG Pieces', '4 Modos de Recoloreado en Vivo para Piezas PNG')}">
          <rect width="820" height="176" rx="12" fill="#0b101d" stroke="#24314c" stroke-width="1.5"/>
          <text x="20" y="27" fill="#f8fafc" font-size="13" font-weight="800" font-family="system-ui,sans-serif">🎨 ${t('Which Recolor Mode Should I Use on Each PNG Piece?', '¿Qué Modo de Recoloreado Conviene Usar en Cada Pieza PNG?')}</text>
          ${modes.map(m => `
            <rect x="${m.x}" y="42" width="186" height="84" rx="8" fill="#131c31" stroke="${m.c}" stroke-width="1.5"/>
            <text x="${m.x + 12}" y="65" fill="#ffffff" font-size="12" font-weight="800" font-family="system-ui,sans-serif">${m.title}</text>
            <text x="${m.x + 12}" y="88" fill="#e2e8f0" font-size="10.2" font-family="system-ui,sans-serif">${m.desc1}</text>
            <text x="${m.x + 12}" y="109" fill="${m.c}" font-size="9.8" font-weight="700" font-family="system-ui,sans-serif">→ ${m.desc2}</text>
          `).join('')}
          <rect x="18" y="138" width="784" height="26" rx="6" fill="rgba(139,92,246,0.14)" stroke="rgba(167,139,250,0.42)"/>
          <text x="32" y="155" fill="#ddd6fe" font-size="10.5" font-weight="700" font-family="system-ui,sans-serif">🔗 ${t('Color Link: Bind any piece to P1 Primary, P2 Primary, Surface BG, Center/FT, Own Color — or 🔒 Lock Original Art so Style Studio never tints it!', 'Enlace de Color: Vincula cada pieza a J1 Primario, J2 Primario, Fondo, Centro/FT, Color Propio — o 🔒 Mantener Arte Original para no teñirla nunca.')}</text>
        </svg>
        <figcaption>${t('Combine Color 3D on main plates + Lock Original on logos/studs for instant tournament re-theming.', 'Combina Color 3D en tus placas + Mantener Arte Original en logos/tachuelas para cambiar de tema en 1 clic.')}</figcaption>
      </figure>`;
  }

  window.FGC_TUTORIAL_DIAGRAMS = {
    liveBroadcastTimeline,
    broadcastModesMatrix,
    matchLoopDiagram,
    obsBrowserProps,
    obsSceneStack,
    layer1VsLayer2,
    audioRoutingDiagram,
    vsModesDiagram,
    bracketsFlowDiagram,
    resultsFormatsDiagram,
    overlayStudioAnatomyDiagram,
    overlayStudioWorkflowDiagram,
    overlayStudioRecolorDiagram
  };
})();
