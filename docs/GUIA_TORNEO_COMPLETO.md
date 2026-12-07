# 🎬 Guía Completa de Retransmisión y Torneo — FGC Open Scorebars

> **Manual práctico paso a paso** para planificar y llevar un directo completo de principio a fin (sin adivinanzas, sin estrés y aprovechando todo lo que incluye la suite).
> Esta misma guía también está integrada de forma interactiva dentro de la app pulsando **`📘 Guía`** arriba a la derecha.

---

## 🗺️ Mapa Rápido de un Torneo Completo

```text
[FASE 0: Preparación]  →  [FASE 1: Apertura / Pools]  →  [FASE 2: Bucle de Combates]  →  [FASE 3: Top 8 y Finales]  →  [FASE 4: Cierre y Redes]
• Start_Scorebar.bat      • Escena Inscritos (Roster)    • VS Splash → Juego            • Tablero Matchups 2×2         • Aplicar Standings Final
• 4–5 Escenas en OBS      • Escena Pools / Grupos        • +1 / -1 · Lados · MP         • Bracket Top 8 en vivo        • Escena Top 8 / Ganador
• Packs offline + SFX     • Conectar Start.gg / BD       • Reportar → Siguiente         • [W]/[L] y GF Reset           • ⬇ Exportar PNG (4:5/16:9)
• Guardar Broadcast Pack  • Llamar 1.er combate          • Salvavidas ⏮ Anterior        • Audio / Comentaristas        • 🧹 Limpiar Torneo
```

### Regla de Oro (cómo reacciona OBS)
- **Marcadores (Scorebars), Pantalla VS, Team Battle y Resultados:** todo va **en tiempo real al instante en OBS** (sin ningún botón extra de Publicar).
- **Brackets:** dispone de modo **`🛡️ Borrador`** (para mirar otras pools, cortes o tablas sin cambiar el stream hasta pulsar **`🚀 Enviar a OBS`**) o modo directo si prefieres instantáneo.
- **Torneos (Start.gg / Challonge):** pulsar **`🔄 Sincronizar Datos`** descarga todo en seguro (Capa 1) **sin pisar nunca tu OBS** hasta que tú elijas cargar un combate o pulsar `Aplicar`.

---

## 🧰 Fase 0 — Preparación (15 minutos antes de abrir directo)

### 1. Arranca el servidor local
1. Haz doble clic en **`Start_Scorebar.bat`** (deja la ventana negra abierta durante todo el torneo).
2. Abre `http://localhost:8787/panel.html` y comprueba arriba a la derecha que pone **`🟢 Servidor Local OK`**.

### 2. Crea tus escenas en OBS Studio (siempre `1920 × 1080`)

| Escena OBS recomendada | Qué añadir (Fuente → Navegador) | URL exacta | Orden / Nota clave |
|---|---|---|---|
| **1. Juego (Gameplay)** | `FGC Scorebar` | `http://localhost:8787/` | **ENCIMA** de tu Captura de Juego/Consola |
| **2. Próximo Combate (VS)** | `FGC VS Splash` | `http://localhost:8787/vs.html` | Funciona para 1v1, Matchups 2×2 y Team Battle |
| **3. Brackets / Pools** | `FGC Brackets` | `http://localhost:8787/brackets` | Puedes crear escenas fijas con `?mode=entrants`, `?mode=pools-groups` o `?mode=top8-de` |
| **4. Resultados Top 8** | `FGC Results` | `http://localhost:8787/top8` | Gráfica Top 8 / Top 12 / Podio / Ganador 1P |
| **5. Audio Hub *(Opcional)*** | `FGC Audio` | `http://localhost:8787/audio.html` | Un solo canal de SFX para todas las escenas |

> **Ajuste imprescindible en TODAS las Fuentes de Navegador de OBS:**
> - Ancho: **`1920`** · Alto: **`1080`** (aunque tu stream salga a 720p, deja la fuente a `1920×1080` y pulsa `Ctrl + F` en OBS).
> - Marca **`Controlar audio vía OBS`** si quieres regular el volumen de los SFX desde el mezclador de OBS.
> - Deja **`Apagar fuente cuando no sea visible` DESMARCADO** para evitar parpadeos al cambiar de escena.

### 3. Comodidad Pro para operar sin hacer Alt+Tab
- **Dentro de OBS (Dock):** en OBS ve a *Paneles → Paneles de navegador personalizados* y añade `http://localhost:8787/panel.html`.
- **Ayudante con móvil o tablet:** ve a **Marcadores → OBS y LAN** y escanea el **código QR** desde un móvil/tablet conectado al mismo Wi-Fi. Un ayudante puede llevar los puntos y el siguiente combate mientras tú solo manejas OBS y cámaras.

### 4. Deja lista la estética una sola vez
1. Elige tus diseños: **Marcadores** (92 diseños calibrados para 7 juegos), **Pantalla VS** (48), **Brackets** (12) y **Resultados** (38).
2. Ve a **Pantalla VS → Style Studio → Packs** y descarga el **Pack de Personajes** de tu juego (así todos los retratos cargan offline al instante).
3. En **Marcadores → Comentaristas y Evento**, pon el título del evento, tu logo (o deja el logo automático de Start.gg) y los nombres/`@usuario` de los comentaristas.
4. En **Marcadores → Audio y SFX**, elige el modo de audio y pulsa **`🔊 Probar`** para confirmar que suena limpio.
5. Arriba a la derecha pulsa **`★ Mis Presets` → Guardar Pack de Retransmisión** para tener toda tu identidad visual guardada en 1 clic.

---

## 🧭 Fase 1 — Elige qué tipo de evento vas a retransmitir

Puedes elegir cualquiera de estas **4 modalidades** (e incluso combinarlas en un mismo directo):

| Modalidad | Cuándo usarla | Qué haces al empezar |
|---|---|---|
| **🏆 A. Torneo con Start.gg o Challonge** | Torneos oficiales de 8 a 512+ personas | **Torneos** → pega URL + Token → **`🔌 Conectar e Importar`** → pulsa una vez **`🚀 Cargar a OBS`** (rellena título, logo, Brackets, Standings e Inscritos sin borrar tus diseños). |
| **🎮 B. Torneo local / casual (Manual)** | Torneos sin API, quedadas, exhibiciones 1v1 | Escribe nombres en **Marcadores** o elígelos con **`▾`** de tu **Base de Datos de Jugadores** (pulsa `💾` para guardar nuevos jugadores con bandera, región, tag y personaje). |
| **🛡️ C. Team Battle / Crew / Comunidades** | España vs Francia, Andalucía vs Extremadura, Club vs Club, Crew 5v5 | **Marcadores → Control de Ronda** → marca **`☑ Placa Team Battle`**. En **`🛡️ Equipos`** pon los 2 equipos y añade jugadores a mano o desde tu **Base de Datos**. |
| **👥 D. Dobles 2v2 (SSBU / 2XKO)** | Torneos por parejas / Duo | En la barra derecha de **Marcadores**, filtra por **`2v2 / Dobles`** y elige un diseño 2v2: se desbloquean automáticamente Compañero, 2.º Campeón y Fuse. |

---

## 🎮 Fase 2 — Durante un Combate: Puntos, Match Point, Lados y `[W]/[L]`

Mientras dos jugadores están jugando en directo, **solo necesitas dominar 5 acciones**:

### 1. Cómo funcionan los puntos y el Match Point automático
- **Sumar punto:** pulsa **`+1 PUNTO J1`** (`Alt + 1`) o **`+1 PUNTO J2`** (`Alt + 2`).
- **Corregir si te equivocas:** pulsa **`-1 Quitar punto`** (`Alt + Shift + 1` / `Alt + Shift + 2`).
- **Poner a cero:** pulsa **`↺ Reiniciar 0-0`** (`Alt + R`).
- **🔥 Match Point automático:** NO tienes que encenderlo a mano. Salta solo (insignia + sonido SFX) según el **Formato** elegido en Control de Ronda:

| Formato elegido | Gana al llegar a... | 🔥 Match Point salta automáticamente en... |
|---|---|---|
| **FT2 / BO3** | 2 puntos | **1 punto** |
| **FT3 / BO5** | 3 puntos | **2 puntos** |
| **FT5** | 5 puntos | **4 puntos** |
| **FT7** | 7 puntos | **6 puntos** |
| **FT10** | 10 puntos | **9 puntos** |

*(Si jugáis casuals sin límite, desmarca la casilla **`MATCH POINT`** en Control de Ronda).*

### 2. ¿Se han sentado al revés en el escenario? (`⇄ Cambiar Lados`)
- Pulsa **`⇄ Cambiar Lados`** (o **`Alt + S`**).
- Intercambia en 1 clic nombres, patrocinadores, banderas, regiones, personajes, fotos y puntos.
- Si estás conectado a **Start.gg / Challonge**, el sistema recuerda el intercambio para que **`📤 Reportar Resultado`** siga enviando el ganador correcto sin liarse.

### 3. Grand Finals: `[W]`, `[L]` y Grand Final Reset
1. Al empezar Grand Finals, pon **`[W]`** al jugador que viene de Winners y **`[L]`** al que viene de Losers, y marca la ronda **`Grand Finals`**.
2. Si gana el jugador de `[W]`, ¡se acabó el torneo!
3. Si gana el jugador de `[L]` (hay **Reset**):
   - Cambia a **ambos jugadores a `[L]`**.
   - Pulsa el botón de ronda **`GF Reset`**.
   - Pulsa **`↺ Reiniciar 0-0`**.

### 4. Pausas y pantallas de carga limpias
- Pulsa **`Alt + H`** (o el botón verde **`👁 Overlay ACTIVO`** arriba) para ocultar el Scorebar suavemente durante pausas o menús.
- Pulsa **`Alt + H`** de nuevo al volver al combate (o **`Alt + E`** para repetir la animación de entrada).

---

## ⏭ Fase 3 — Cómo Pasar al Siguiente Combate (El Bucle Perfecto)

Repite siempre este orden de **5 pasos** al terminar cada combate y tu retransmisión parecerá un torneo internacional:

1. **Deja respirar el marcador final 3–5 segundos** mientras los jugadores terminan.
2. **Reporta / Actualiza (solo si usas Start.gg o Challonge):**
   - Si reportas tú: pulsa **`📤 Reportar Resultado`** en la barra de Combate Activo → confirma → el bracket se actualiza solo.
   - Si reporta otro TO en mesa: pulsa **`🔄 Sincronizar Datos`** (o deja marcado **`Auto-Sync 15s`** en Torneos).
3. **Cambia primero de escena en OBS:** pasa de **Juego** a **Pantalla VS** o **Brackets / Pools**.
   - *Truco Pro:* así los espectadores nunca ven cómo borras o cambias nombres sobre la pantalla de victoria del combate anterior.
4. **Carga el siguiente combate:**
   - **Con Start.gg / Challonge:** abre **`🎯 Combate Sincronizado`** (filtra por `📺 Stream` o `🔥 Pendientes`) → elige el set y pulsa **`✓ Aplicar Combate`**, o pulsa directamente **`⏭ Siguiente Cola`**. Cárgalo también en **Pantalla VS** si quieres anunciar el duelo en grande.
   - **Manual (sin API):** pulsa `💾` en jugadores nuevos para guardarlos en la BD → elige los 2 nuevos desde el desplegable **`▾`** → pulsa **`↺ Reiniciar 0-0`** → selecciona la ronda.
5. **Vuelve a tu escena de Juego en OBS** cuando empiece la partida (el marcador entrará limpio a `0–0`).

> **🆘 Salvavidas `⏮ Anterior`:** si pasaste al siguiente combate antes de corregir un punto o reportar el anterior, pulsa **`⏮ Anterior`** y vuelves exactamente al combate anterior **recuperando el marcador que tenía**.

---

## 📺 Fase 4 — Qué Mostrar en OBS Entre Combates

| Momento del torneo | Escena OBS a mostrar | Cómo actualizarla desde el Panel |
|---|---|---|
| **Pre-Show (antes de empezar)** | `/brackets?mode=entrants` | Muestra a **todos los inscritos** (32, 64, 256+) con auto-scroll suave mientras hablan los casters. |
| **Durante Pools / Grupos** | `/brackets?mode=pools-groups` | En **Brackets** elige `Pools` o `Árbol de Pool`, revisa en Borrador y pulsa **`🚀 Enviar a OBS`**. |
| **Antes de cada combate** | `/vs.html` *(modo 1v1)* | Muestra personajes (o fotos propias), banderas, tags y cara a cara mientras conectan mandos. |
| **Al entrar en Top 8** | `/vs.html?mode=matchup-2x2` | En **Pantalla VS** pulsa **`Matchups 2×2`** → **`🧩 Cargar Top 8`**: enseña los 4 cruces de golpe (8 jugadores). |
| **Entre sets de Top 16 / Top 8** | `/brackets` *(Top 16 / Top 8)* | Sincroniza y pulsa **`✓ Aplicar Top 8`** → **`🚀 Enviar a OBS`** para mostrar quién avanza y quién cae a Losers. |
| **Resumen de clasificación** | `/brackets?mode=top16-table` | Muestra clasificación Top 8/16/32/64 con aviso automático `PROVISIONAL` en directo o `FINAL` al terminar. |

---

## 🛡️ Fase 5 — Cómo Llevar un Team Battle / Crew Battle (Cero Confusión)

Pensado para **Team España vs Team Francia**, **Andalucía vs Extremadura**, **Club A vs Club B** o **Crew Battles 5v5**:

1. **Actívalo en 1 clic:** en **Marcadores → Control de Ronda**, marca **`☑ Placa Team Battle`** (aparece al instante en OBS abajo al centro para no tapar barras de vida).
2. **Prepara los equipos (solo 1 vez):** entra en la pestaña **`🛡️ Equipos`**:
   - Pon el **Nombre del evento** y **`¿A cuántas victorias?`** (ej. `5`, o `0` si es sin límite).
   - En cada equipo pon Nombre, Siglas, País/Región/Logo y Colores.
   - Mete a los jugadores escribiéndolos o desde **`📋 Base de Datos`** (puedes filtrar por Región/País en 1 clic). Pulsa **`▶ Jugar`** en los dos que empiezan.
3. **La regla más fácil del mundo (dos marcadores, cero líos):**
   - **Botones grandes de color `+1 ESP` / `+1 FRA`** (arriba en la barra de Team Battle O dentro de Control de Ronda) = **PUNTOS DEL EQUIPO** (marcador colectivo). ¿Te equivocaste? Pulsa **`−1`**.
   - **Botones grandes naranja/morado `+1 PUNTO J1` / `+1 PUNTO J2`** (abajo en el Marcador normal) = **PUNTOS DEL SET INDIVIDUAL (FT)** actual.
4. **Cuando acaba un FT:** pulsa **`+1 ESP`** (o **`+1 FRA`**). Suma 1 punto al equipo en tiempo real en OBS, lo guarda en el Historial y pone el FT individual a `0–0` automáticamente.
5. **Sacar al siguiente jugador del equipo:** pulsa **`⏭`** junto al desplegable `En pista` (o elige cualquier jugador de la lista). Sus datos se cargan solos en el Scorebar.
6. **En Pantalla VS:** selecciona **`🛡️ Team Battle`** para alternar en directo entre **`📋 Vista General`** (las dos plantillas completas con victorias/derrotas) y **`⚔️ Combate Activo`** (el 1v1 en curso), con banderas animadas de fondo y **`⬇ Exportar PNG`** `1920×1080` exacto para redes.

---

## 🏅 Fase 6 — Cierre del Torneo, Cartel Top 8 para Redes y Limpieza

1. **Última sincronización:** al acabar Grand Finals, pulsa **`🔄 Sincronizar Datos`** una última vez (la clasificación pasa de `PROVISIONAL` a `FINAL OFICIAL`).
2. **Cargar Resultados:** entra en la pestaña **`Resultados`** y pulsa **`✓ Aplicar Standings`** (rellena del 1.º al 8.º o 12.º automáticamente sin tocar tu diseño).
3. **Mostrar en OBS:** cambia a tu escena **`/top8`** (`16:9`) para celebrar el Top 8 — o elige uno de los 6 diseños **`👑 Ganador 1P`** para sacar al campeón a pantalla completa.
4. **Subir a Twitter / Instagram en 10 segundos:**
   - Arrastra con el ratón cualquier retrato en la preview (y usa la rueda para zoom) si quieres ajustar el encuadre.
   - Cambia el formato a **`4:5` (`1080×1350`)**, **`1:1`** o **`9:16`**.
   - Pulsa **`⬇ Exportar PNG`** y súbelo al instante.
5. **Guardar historial *(opcional)*:** en **Torneos → Historial**, exporta todos los combates en CSV o JSON.
6. **Dejar todo limpio para el próximo torneo:** pulsa **`🧹 Limpiar Torneo` → `Limpiar Torneo por Completo (Recomendado)`**. Borra los datos y logos del torneo anterior manteniendo intactos tus diseños, presets guardados, SFX y tu Base de Datos de Jugadores.

---

## ⌨️ Chuleta Rápida de Atajos de Teclado

*(Con el Panel enfocado y sin escribir dentro de un campo de texto)*

| Atajo | Acción en tiempo real |
|---|---|
| **`Alt + 1`** / **`Alt + 2`** | `+1 Punto` para Jugador 1 / Jugador 2 |
| **`Alt + Shift + 1`** / **`Alt + Shift + 2`** | `-1 Punto` (corregir error) en J1 / J2 |
| **`Alt + S`** | `⇄ Cambiar Lados` (J1 ⇄ J2 completo) |
| **`Alt + R`** | `↺ Reiniciar 0–0` el marcador actual |
| **`Alt + H`** | Mostrar / Ocultar suavemente el Scorebar en OBS |
| **`Alt + E`** | Repetir la animación de entrada del Scorebar en OBS |
