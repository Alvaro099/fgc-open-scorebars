# 🎨 FGC Overlay Studio — Guía Visual Práctica (Paso a Paso)

Crea tus propios marcadores en **Photoshop, Canva, Figma, Photopea o GIMP** y úsalos en directo en OBS **sin escribir una sola línea de código**, manteniendo exactamente tu misma URL (`http://localhost:8787/`).

> 💡 **También disponible dentro de la app:** pulsa el botón **`📘 TUTORIAL`** arriba en **Overlay Studio** (o cualquier botón **`?`** junto a cada submenú) para abrir esta guía interactiva con GIFs ampliables y tour guiado en vivo.

---

## 📑 Índice rápido

1. [¿Qué son las "Alas", la "Placa Central" y cómo conviene empezar?](#1-qué-son-las-alas-la-placa-central-y-las-3-formas-de-empezar)
2. [Antes de diseñar: Inicio Studio y Referencias Base 1080p](#2-antes-de-diseñar-inicio-studio-y-referencias-base-1080p)
3. [Paso 1 · Imagen: Qué subir, cómo subirlo y truco de 1 sola Ala → Espejo P2](#3-paso-1--imagen-qué-subir-cómo-subirlo-y-clonar-ala-p1--p2)
4. [Paso 1 · Piezas por Capas y Recoloreado en Vivo (Guante, Sombra, Barra FT...)](#4-paso-1--piezas-por-capas-y-recoloreado-en-vivo)
5. [Paso 1 · Placas Inferiores: Barra de Evento y Comentaristas](#5-paso-1--placas-inferiores-barra-de-evento-y-comentaristas)
6. [Paso 2 · Elementos: Auto-Encajar Textos, Datos en Vivo y Espejo](#6-paso-2--elementos-auto-encajar-textos-datos-en-vivo-y-espejo)
7. [Paso 3 · Estilo: Fuentes, Recortar Banderas y Perforar Huecos de Orbes](#7-paso-3--estilo-fuentes-recortar-banderas-y-perforar-huecos-de-orbes)
8. [Barra del Lienzo: Pantallas Blanco/Negro de Contraste, Guías y Pruebas](#8-barra-del-lienzo-pantallas-blanconegro-de-contraste-guías-y-pruebas)
9. [Modo Pro (Capas): Z-Index, Vídeo WebM Transparente, CSS y Photoshop `.jsx`](#9-modo-pro-capas-z-index-vídeo-webm-transparente-css-y-photoshop-jsx)
10. [Activar en Marcadores, Control Nativo en Vivo, `💾 Guardar en Custom` y `.fgcpack.zip`](#10-activar-en-marcadores-control-nativo-en-vivo--guardar-en-custom-y-fgcpackzip)

---

## 1. ¿Qué son las "Alas", la "Placa Central" y las 3 formas de empezar?

Para que nadie se pierda con nombres raros, así dividimos un marcador en **Overlay Studio**:

- **◀️ Ala P1 (Barra Izquierda):** la placa del **Jugador 1** donde van su bandera, sponsor, nombre y puntuación. *La llamamos "Ala" porque sale del centro hacia la izquierda, como el ala de un avión.*
- **▶️ Ala P2 (Barra Derecha):** la placa del **Jugador 2** (lado derecho).
- **🏆 Placa Central** *(opcional)*: la pastilla de arriba en medio donde va la **Ronda y Formato** (`WINNERS FINALS · FT3`), justo sobre el reloj del juego.
- **🏷️ Barra de Evento y 🎙️ Comentaristas** *(opcionales)*: placas inferiores que sustituyen automáticamente a las nativas si decides subirlas.

> ✅ **Regla de Oro (ahorra el 90% de errores):** exporta tus PNG **VACÍOS y con fondo transparente**. **NO** pintes nombres, números ni banderas encima de tu imagen — los coloca Overlay Studio en vivo sobre tu arte.

### ¿Cuál de las 3 formas te conviene elegir?

| Camino | Cuándo usarlo | Ventaja clave |
| :--- | :--- | :--- |
| **1. 🧩 Solo Ala P1 → Espejo P2** *(Recomendado para empezar)* | Cuando los dos lados tienen la misma forma (aunque cambie el color). | Diseñas **SOLO el lado izquierdo (P1)**. La app lo clona volteado a P2 al instante, te deja cambiarle el color sin Photoshop y en OBS cada ala entra animada por separado (`←` y `→`). |
| **2. 🎨 Piezas por Capas (estilo PBRD)** | Cuando quieres cambiar en directo el color de partes sueltas (Guante, Sombra del nombre, Barra FT, Tachuelas). | Exportas cada parte en su propio PNG transparente y luego en **Marcadores → Style Studio** recoloreas cada pieza en vivo manteniendo logos/tachuelas intactos. |
| **3. 🖼️ 1 Imagen Completa (`1920×1080`)** | Cuando ya tienes P1 + Centro + P2 juntos en un único PNG transparente de 1080p. | Lo sueltas y se fija bloqueado en `(0, 0)` listo para poner textos encima. *(Nota: anima como 1 bloque único, no por alas separadas).* |

*(¿Tu P1 y P2 son dibujos asimétricos? Usa **Por Piezas**, desmarca **`🪞 Espejar P1`** y sube tu PNG de P2 aparte).*

---

## 2. Antes de diseñar: Inicio Studio y Referencias Base 1080p

Al entrar en **Overlay Studio** llegas al **Inicio Studio**: desde aquí creas marcadores nuevos, alternas módulos (`Marcadores` y próximamente `Resultados / Top 8`) y gestionas todos tus marcadores guardados en **`📂 Mis Marcadores Custom`**.

![Inicio de Overlay Studio](../assets/tutorials/os-hub-overview.jpg)

### Descarga tus referencias reales `1920×1080` antes de abrir Photoshop / Canva

Pulsa **`🖼️ Referencias Base (1080p) ▾`** (disponible tanto en Inicio Studio como dentro del Paso 1) para elegir cualquiera de los **7 juegos** (`Tekken 8`, `Street Fighter 6`, `2XKO`, `Fatal Fury: CotW`, `Smash Ultimate`, `Avatar Legends`, `Mortal Kombat 1`):

- **`🖼️ Preview`:** descarga la **captura real del juego en 1920×1080 PNG**. Métela como **capa base abajo del todo** en Photoshop, Canva o Photopea para ver exactamente dónde caen las barras de vida, caras de personajes y orbes de ronda.
- **`📐 Guía HUD`:** descarga la plantilla transparente 1920×1080 con zonas **ROJAS** (HUD del juego, no tapar), **VERDES** (zona segura) y **CÍRCULOS CIAN** (orbes de ronda exactos).
- **Acuérdate de ocultar la capa de referencia** antes de exportar tu `.png` transparente.

![Selector de Referencias Base 1080p y Guías HUD](../assets/tutorials/os-refs-download.webp)

---

## 3. Paso 1 · Imagen: Qué subir, cómo subirlo y clonar Ala P1 → P2

El flujo más rápido y práctico:

1. En **Inicio Studio**, pon nombre a tu marcador, elige tu juego y pulsa **`🧩 Por Piezas (Alas + Centro)`** *(o arrastra directamente tu PNG encima de la tarjeta)*.
2. Sube **únicamente tu `◀️ Ala P1 (Barra Izquierda)`**:
   - **Formatos válidos:** `.png` (recomendado), `.webp`, `.svg`, `.gif` o vídeo `.webm` transparente (VP9 alfa).
   - **Tamaño:** puedes subir tu ala recortada a su tamaño real (por ejemplo `520×64 px`). ¡No hace falta rellenar un lienzo entero de 1920×1080!
3. Con **`🪞 ESPEJAR P1`** activado (viene activo por defecto):
   - Tu Ala P1 **se clona volteada automáticamente a `▶️ Ala P2`**.
   - Aunque esté clonada, **P1 y P2 son elementos independientes**: puedes darle un color distinto a P2 aquí mismo sin abrir Photoshop y en OBS animan por separado (`←` izquierda, `→` derecha, `↓` centro).
   - Si P2 lleva otro dibujo distinto, desmarca **`🪞 ESPEJAR P1`** y sube tu `ala_p2.png`.
4. **Huecos opcionales del Paso 1** (úsalos solo si tu diseño los lleva):
   - **`🏆 Placa Central`:** placa superior de Ronda/Formato (se centra sola arriba).
   - **`🧤 Adorno Delantero (Encima del Texto)`:** gráfico que pasa *por delante* de nombres o banderas (brillos, puños, marcos).
   - **`🔥 Imagen Propia de Match Point`:** llama o placa que solo aparece automáticamente cuando alguien llega a punto de partido.

![Paso 1 Imagen: Alas P1, Espejo P2 y Placa Central](../assets/tutorials/os-step1-wings.jpg)

> 💡 **Truco anti-errores:** cuando una imagen ya esté en su sitio exacto, pulsa su icono **`🔒`** para bloquearla y no moverla sin querer al arrastrar textos.

---

## 4. Paso 1 · Piezas por Capas y Recoloreado en Vivo

¿Quieres un diseño tipo **PBRD (puños de Kazuya)** donde puedas cambiar por separado el color del **guante**, la **sombra del nombre** y la **barra FT**, dejando las **tachuelas metálicas** sin teñir?

1. Exporta cada parte que quieras teñir como un **PNG transparente independiente** (`guante_p1.png`, `sombra_p1.png`, `tachuelas_p1.png`, `barra_ft.png`).
2. En **Paso 1 → `🧩 Añadir Otra Pieza Gráfica (Por Capas)`**:
   - Pulsa **`+ 🪞 Pieza Lateral (P1+P2)`** para piezas que van en ambos lados *(se clona P1 → P2 sola)*.
   - Pulsa **`+ 🏆 Pieza Central`** para piezas del centro.
3. Ponles nombre claro y usa **`▲ / ▼`** para decidir qué capa va delante o detrás.
4. **Elige el modo de color en cada pieza (explicado simple):**
   - **`Original`:** deja la imagen tal cual la subiste (logos, tachuelas, cromados).
   - **`🎨 Color 3D`** *(el más recomendable)*: cambia el color **conservando luces, brillos y volumen 3D** (ideal para guantes, biseles y barras con degradado).
   - **`💧 Tinte Alfa`:** tiñe toda la silueta a un color sólido uniforme (ideal para sombras planas o líneas).
   - **`🌈 Tono`:** rota el color manteniendo negros y blancos intactos (ideal para barras negras con una franja neón).
5. **Enlace de Color en Marcadores:** decide qué botón de **Style Studio** controla esa pieza (`🔗 J1 Primario`, `🔗 J2 Primario`, `🔗 Superficie / Fondo`, `🔗 Centro / FT`, `🎛 Color Propio`, o **`🔒 Mantener Arte Original`** para que nunca se tiña). *(Aun así, luego en **Marcadores** siempre podrás sobreescribir el color de cualquier pieza suelta sin afectar a las demás).*

![Recoloreado en vivo con paletas y piezas por capas](../assets/tutorials/os-recolor-modes.webp)

---

## 5. Paso 1 · Placas Inferiores: Barra de Evento y Comentaristas

Al final del **Paso 1** puedes subir opcionalmente tus propias placas inferiores:

- **`🏷️ Placa Barra de Evento (Abajo)`:** al subir tu PNG se colocan automáticamente dentro el **Título** y **Subtítulo/Ronda** en vivo.
- **`🎙️ Placa Comentaristas (Abajo)`:** al subir tu PNG se crean automáticamente los huecos de **Caster 1** y **Caster 2** (Nombre + `@usuario`).

![Placas custom de Barra de Evento y Comentaristas](../assets/tutorials/os-step1-lowerthirds.jpg)

- Pulsa **`🏷️ Ver Evento`** y **`🎙️ Ver Casters`** en la barra superior para previsualizarlas y cuadrarlas.
- **Sustitución inteligente en OBS:** si subes estas placas, sustituyen automáticamente a las nativas cuando las enciendes en Marcadores; si no las subes, las nativas siguen funcionando igual.
- **Anti-solapamiento automático:** si en directo enciendes Barra de Evento y Comentaristas a la vez, Comentaristas sube automáticamente encima sin pisarse nunca.

---

## 6. Paso 2 · Elementos: Auto-Encajar Textos, Datos en Vivo y Espejo

En el **Paso 2 (Elementos)** enciendes solo los datos que usa tu diseño y los colocas encima de tus PNG:

1. Pulsa **`✨ Auto-Encajar Textos en mi Arte`**: escanea los píxeles visibles de tus barras y coloca Banderas, Nombres, Puntos y Ronda dentro en 1 clic.
2. Marca únicamente los elementos que necesites:
   - **Marcador:** `Nombres (Auto-Ajuste)`, `Puntos (0 - 0)`, `Ronda y Formato`, `Banderas`, `Código País (ESP/JPN)`, `@Twitter/X`, `Seed`, `Personaje`, `Bracket [W]/[L]`, `Match Point`, `Logo Torneo`.
   - **Placas inferiores:** `Título Evento`, `Subtítulo`, `Ticker`, `Logo Evento`, `Comentarista 1 / 2 / 3`, `Logo Casters`.
3. **Colocación al píxel:**
   - Con **`🪞 Espejo P1 ⇄ P2 en Vivo`** activado, mueves o redimensionas J1 (marco azul) y J2 (marco morado) se alinea simétrico al instante.
   - Mantén **`Alt`** mientras arrastras para mover **solo un lado**.
   - **Flechas del teclado:** `1 px` · **`Shift + Flechas`:** `10 px` · **`Ctrl + Z`:** Deshacer.

![Paso 2 Elementos con arrastre en espejo P1 y P2](../assets/tutorials/os-step2-elements.jpg)

---

## 7. Paso 3 · Estilo: Fuentes, Recortar Banderas y Perforar Huecos de Orbes

El **Paso 3 (Estilo)** cambia sus herramientas según qué capa tengas seleccionada en el lienzo (o eligiendo su chip arriba):

- **Al tocar un Texto:** Fuente (incluye **`+ Subir Fuente`** `.ttf/.otf/.woff2`), Tamaño + Auto-Ajuste automático para nicks largos, Negrita/Mayúsculas, Color principal + Color de Sponsor, Contorno, Sombra y **`🪞 Copiar Color a P2`**.
- **Al tocar una Bandera o Personaje:**
  - **`🎭 Recortar al Ala (Clip to Wing Art)`:** recorta la bandera exactamente a la silueta curva o inclinada de tu Ala PNG (como Máscara de Recorte en Photoshop) + margen interior (`Inset`).
  - **`✂️ Cortes Rápidos` y `Editar 4 Esquinas en Lienzo`:** corta la bandera en ángulo `/` `\` o mueve sus 4 esquinas directamente sobre el lienzo (con espejo P1 ⇄ P2).
  - **`🌊 Fundido de Bandera`:** difumina el borde de la bandera hacia el nombre.
- **Al tocar una Pieza de Arte → `🕳️ Perforar Huecos (Orbes de Ronda)`:**
  - Troquela agujeros **100% transparentes** directamente sobre tu PNG para que se vean los orbes de ronda del juego en OBS (`Tekken 8 3 ○`, `Ventana T8`, `SF6 2 Orbes`, `Rombo`, `Cuadrado`) con sliders de X, Y, Radio y Separación — ¡sin volver a Photoshop!

![Paso 3 Estilo y controles de capa](../assets/tutorials/os-step3-style.jpg)

![Perforador de Huecos de Orbes en tiempo real](../assets/tutorials/os-holepunch-flagclip.webp)

Al terminar, elige tu **Animación de Entrada** (`Alas + Caída Centro`, `Apertura Central`, `Caer desde Arriba`, `Zoom Pop`) y pulsa **`💾 Guardar Overlay`**.

---

## 8. Barra del Lienzo: Pantallas Blanco/Negro de Contraste, Guías y Pruebas

Encima del lienzo `1920×1080` tienes todos los botones de control de calidad antes de salir a directo:

- **`Fondo`:** alterna entre los **7 juegos reales**, **`Fondo Transparente`**, **`⬛ Pantalla Negra (Contraste)`** y **`⬜ Pantalla Blanca (Contraste)`** para comprobar que tus sombras, textos y bordes se ven perfectos tanto sobre escenarios muy oscuros como muy claros *(cambiar a Negro, Blanco o Transparente no modifica el juego guardado de tu marcador)*.
- **`🔍 Zoom Barra HUD`:** acerca al máximo la franja superior del marcador.
- **`📐 Guías HUD`:** muestra cajas de peligro del HUD del juego + círculos cian exactos de los orbes de ronda.
- **Pruebas reales:** **`✏️ Nombre Largo`** (estrés de Auto-Ajuste), **`⚡ +1 FX`** (animación de punto), **`🔥 Probar MP`**, **`🏷️ Ver Evento`**, **`🎙️ Ver Casters`** y **`▶ Intro`**.

![Pantallas de Contraste Blanco y Negro, Guías HUD y Zoom](../assets/tutorials/os-contrast-backdrops.webp)

---

## 9. Modo Pro (Capas): Z-Index, Vídeo WebM Transparente, CSS y Photoshop `.jsx`

No hace falta tocarlo para crear marcadores increíbles, pero cuando necesites control total cambia en cualquier momento al interruptor superior **`🛠️ Modo Pro (Capas)`** (puedes volver a `✨ Modo Fácil` sin perder nada):

- **Pila completa de capas** con orden `Z-Index`, ocultar (`👁`), bloquear (`🔒`), clonar y espejar capa individual.
- **Capas avanzadas:** **`+ 🎬 Vídeo WebM (VP9 alfa)`** para animaciones transparentes en bucle o de intro, **`+ ▭ Placa de Forma`**, más de **30 enlaces en vivo**, **28 condiciones de visibilidad** (ej. *solo si J1 está en `[W]`*), Modos de Fusión y **CSS personalizado** por overlay.
- **Script 1-clic de Photoshop (`docs/photoshop/Export_to_FGC_Scorebars.jsx`):** nombra tus capas en Photoshop con prefijos `p1_`, `p2_`, `center_`, `text_` y ejecútalo en *Archivo → Secuencias de comandos → Explorar*.

![Modo Pro por Capas en 3 columnas](../assets/tutorials/os-pro-mode.jpg)

---

## 10. Activar en Marcadores, Control Nativo en Vivo, `💾 Guardar en Custom` y `.fgcpack.zip`

1. Pulsa **`💾 Guardar Overlay`** en Overlay Studio.
2. Ve a **Marcadores → Diseños → `🎨 Custom`** y pulsa **`▶ Usar`** en tu tarjeta.
3. En OBS **no cambies nada**: sigue usando tu Fuente de Navegador `http://localhost:8787/` (`1920×1080`).

### Tu marcador Custom funciona 1:1 como un preset nativo en Marcadores
- **✋ Arrastre por bloques (sin romper tu diseño de Studio):** arrastrar cualquier parte del Ala J1 (guante, barra, nombre...) mueve **todo el bloque del Ala J1 junto** — y con **`🪞 Espejo`** activo mueve simétricamente todo el bloque de J2 *(mantén `Alt` para mover solo un lado; haz **doble clic** en un bloque para devolverlo a `(0, 0)`)*. Mover piezas individuales dentro del ala sigue haciéndose desde **Overlay Studio**.
- **🎨 Colores independientes pieza por pieza (`Colores en Vivo de las Piezas`):** todas las piezas gráficas visibles aparecen en su propia pastilla justo encima de Style Studio. Al clicar una pieza en la preview su pastilla se ilumina en cian, y cambiar su color tiñe **únicamente esa pieza** (incluso con una paleta o degradado global de Style Studio activo).
  - Usa **`✕`** en una pastilla para quitar el cambio solo de esa pieza, **`↺ Reset Piezas`** para limpiar todos los overrides por pieza, **`🪞 Copiar J1 → J2`** para igualar ambos lados, o **`↺ Arte Original`** para ver los PNG sin teñir.
- **↺ Restauración segura a fábrica:** todos los cambios y arrastres en Marcadores son temporales mientras haces pruebas en directo. Si quieres volver al estado guardado, basta con **volver a pulsar tu tarjeta en `Diseños → Custom`** o pulsar **`↺ Restablecer`** / **`↺ Reset Pos`**.
- **💾 `Guardar en Custom` (fijar tus retoques para siempre):** ¿has conseguido en Marcadores una combinación que te encanta (alas oscuras + guantes en degradado + posiciones + fuentes)? Pulsa **`💾 Guardar en Custom`** → **`✓ ¿Sobrescribir?`** (confirmación en 2 clics para evitar accidentes en directo): hornea todos tus colores, degradados, posiciones arrastradas y fuentes directamente en tu marcador custom **sin ningún salto visual** y actualiza al instante su miniatura en `Diseños → Custom`.
- **📤 Compartir o hacer copia (`.fgcpack.zip`):** pulsa **`📤 Exportar .zip`** para descargar un archivo `.fgcpack.zip` autocontenido (PNGs + WebMs + fuentes + colores y posiciones guardados) que cualquiera instala en 1 clic con **`📥 Importar .zip`**.

![Overlay Custom activo en Marcadores con arrastre en bloque, colores pieza por pieza y Guardar en Custom](../assets/tutorials/os-marcadores-live.jpg)

> 🛡️ **Tus diseños están a salvo:** todos se guardan dentro de `data/custom-overlays/` y **nunca se borran** al actualizar FGC Open Scorebars.
