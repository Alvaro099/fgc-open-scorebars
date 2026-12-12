/* ============================================================================
 * FGC Open Scorebars v3.0 — Official Adobe Photoshop Exporter (.jsx)
 * Works on Photoshop CS6 through Photoshop 2026 (Windows & macOS)
 *
 * HOW TO USE:
 *   1. Design your 1920x1080 Scorebar in Photoshop.
 *   2. Name your graphic folders / guide layers using the convention below:
 *        Graphic Groups/Layers (rasterized with 100% Photoshop FX intact):
 *          [BG_MAIN]   - Unified background artwork (1-PNG mode)
 *          [BG_P1]     - Player 1 left wing artwork (auto slide-left intro)
 *          [BG_P2]     - Player 2 right wing artwork (auto slide-right intro)
 *          [BG_CENTER] - Center Round/Format plate (auto slide-down intro)
 *          [FG_TOP]    - Foreground art above text/flags (gloves, frames, glares)
 *          [MP_P1]     - Custom P1 Match Point artwork (auto-shows on P1 MP!)
 *          [MP_P2]     - Custom P2 Match Point artwork (auto-shows on P2 MP!)
 *        Dynamic Text Guide Layers (keep as Photoshop Text Layers for exact font/color/coords):
 *          [P1_NAME], [P1_SPONSOR], [P1_SCORE], [P1_CHAR], [P1_HANDLE], [P1_SEED]
 *          [P2_NAME], [P2_SPONSOR], [P2_SCORE], [P2_CHAR], [P2_HANDLE], [P2_SEED]
 *          [ROUND], [FORMAT], [ROUND_FORMAT], [TOURNAMENT]
 *        Placeholder Rectangles (Shape/Layer bounds become exact slots):
 *          [P1_FLAG], [P1_REGION], [P2_FLAG], [P2_REGION], [P1_AVATAR], [P2_AVATAR], [LOGO]
 *   3. In Photoshop: File -> Scripts -> Browse -> Export_to_FGC_Scorebars.jsx
 *   4. Zip the exported folder -> In FGC Open Scorebars -> Overlay Studio -> "Import Pack".
 * ============================================================================ */

#target photoshop

(function () {
  if (!app.documents.length) {
    alert("Please open your 1920x1080 scorebar PSD document first.");
    return;
  }

  var srcDoc = app.activeDocument;
  var prevRuler = app.preferences.rulerUnits;
  app.preferences.rulerUnits = Units.PIXELS;

  var docW = Math.round(srcDoc.width.as("px"));
  var docH = Math.round(srcDoc.height.as("px"));
  if (docW !== 1920 || docH !== 1080) {
    var cont = confirm("Document size is " + docW + "x" + docH + "px (recommended: 1920x1080px).\nContinue exporting anyway?");
    if (!cont) { app.preferences.rulerUnits = prevRuler; return; }
  }

  var outFolder = Folder.selectDialog("Choose output folder for FGC Open Scorebars pack");
  if (!outFolder) { app.preferences.rulerUnits = prevRuler; return; }

  var baseName = srcDoc.name.replace(/\.[^.]+$/, "");
  var slug = baseName.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "custom_overlay";
  var packFolder = new Folder(outFolder.fsName + "/" + slug + "_fgcpack");
  var assetsFolder = new Folder(packFolder.fsName + "/assets");
  if (!packFolder.exists) packFolder.create();
  if (!assetsFolder.exists) assetsFolder.create();

  // Map layer tag names -> FGC Schema v1 specs
  var GRAPHIC_TAGS = {
    "[BG_MAIN]":   { file: "bg_main.png",   name: "Main Artwork (BG)",     group: "global", z: 10, animIn: "fade",        cond: "always" },
    "[BG_P1]":     { file: "bg_p1.png",     name: "P1 Wing Art (BG)",      group: "p1",     z: 12, animIn: "slide-left",  cond: "always" },
    "[BG_P2]":     { file: "bg_p2.png",     name: "P2 Wing Art (BG)",      group: "p2",     z: 12, animIn: "slide-right", cond: "always" },
    "[BG_CENTER]": { file: "bg_center.png", name: "Center Plate (BG)",     group: "center", z: 14, animIn: "slide-down",  cond: "always" },
    "[FG_TOP]":    { file: "fg_top.png",    name: "Foreground Art (Top)",  group: "global", z: 80, animIn: "fade",        cond: "always" },
    "[MP_P1]":     { file: "mp_p1.png",     name: "P1 Match Point Art",    group: "p1",     z: 60, animIn: "fade",        cond: "p1.matchPoint" },
    "[MP_P2]":     { file: "mp_p2.png",     name: "P2 Match Point Art",    group: "p2",     z: 60, animIn: "fade",        cond: "p2.matchPoint" }
  };

  var TEXT_TAGS = {
    "[P1_NAME]":      { binding: "p1.sponsor_name", group: "p1",     align: "left",   animIn: "slide-left",  scoreAnim: "none", cond: "always" },
    "[P1_NAME_ONLY]": { binding: "p1.name",         group: "p1",     align: "left",   animIn: "slide-left",  scoreAnim: "none", cond: "always" },
    "[P1_SPONSOR]":   { binding: "p1.sponsor",      group: "p1",     align: "left",   animIn: "slide-left",  scoreAnim: "none", cond: "p1.hasSponsor" },
    "[P1_SCORE]":     { binding: "p1.score",        group: "p1",     align: "center", animIn: "scale-pop",   scoreAnim: "pop",  cond: "always" },
    "[P1_CHAR]":      { binding: "p1.character",    group: "p1",     align: "right",  animIn: "fade",        scoreAnim: "none", cond: "p1.hasChar" },
    "[P1_HANDLE]":    { binding: "p1.handle",       group: "p1",     align: "right",  animIn: "fade",        scoreAnim: "none", cond: "p1.hasHandle" },
    "[P1_SEED]":      { binding: "p1.seed",         group: "p1",     align: "center", animIn: "fade",        scoreAnim: "none", cond: "p1.hasSeed" },
    "[P2_NAME]":      { binding: "p2.sponsor_name", group: "p2",     align: "right",  animIn: "slide-right", scoreAnim: "none", cond: "always" },
    "[P2_NAME_ONLY]": { binding: "p2.name",         group: "p2",     align: "right",  animIn: "slide-right", scoreAnim: "none", cond: "always" },
    "[P2_SPONSOR]":   { binding: "p2.sponsor",      group: "p2",     align: "right",  animIn: "slide-right", scoreAnim: "none", cond: "p2.hasSponsor" },
    "[P2_SCORE]":     { binding: "p2.score",        group: "p2",     align: "center", animIn: "scale-pop",   scoreAnim: "pop",  cond: "always" },
    "[P2_CHAR]":      { binding: "p2.character",    group: "p2",     align: "left",   animIn: "fade",        scoreAnim: "none", cond: "p2.hasChar" },
    "[P2_HANDLE]":    { binding: "p2.handle",       group: "p2",     align: "left",   animIn: "fade",        scoreAnim: "none", cond: "p2.hasHandle" },
    "[P2_SEED]":      { binding: "p2.seed",         group: "p2",     align: "center", animIn: "fade",        scoreAnim: "none", cond: "p2.hasSeed" },
    "[ROUND]":        { binding: "match.round",        group: "center", align: "center", animIn: "slide-down", scoreAnim: "none", cond: "always" },
    "[FORMAT]":       { binding: "match.format",       group: "center", align: "center", animIn: "slide-down", scoreAnim: "none", cond: "match.hasFormat" },
    "[ROUND_FORMAT]": { binding: "match.round_format", group: "center", align: "center", animIn: "slide-down", scoreAnim: "none", cond: "always" },
    "[TOURNAMENT]":   { binding: "match.tournament",   group: "center", align: "center", animIn: "fade",       scoreAnim: "none", cond: "always" }
  };

  var SLOT_TAGS = {
    "[P1_FLAG]":   { type: "flag",  binding: "p1.flags_auto",  group: "p1",     animIn: "slide-left" },
    "[P1_REGION]": { type: "flag",  binding: "p1.region",      group: "p1",     animIn: "slide-left" },
    "[P2_FLAG]":   { type: "flag",  binding: "p2.flags_auto",  group: "p2",     animIn: "slide-right" },
    "[P2_REGION]": { type: "flag",  binding: "p2.region",      group: "p2",     animIn: "slide-right" },
    "[P1_AVATAR]": { type: "media", binding: "p1.avatar",      group: "p1",     animIn: "scale-pop" },
    "[P2_AVATAR]": { type: "media", binding: "p2.avatar",      group: "p2",     animIn: "scale-pop" },
    "[LOGO]":      { type: "media", binding: "match.logo",     group: "center", animIn: "fade" }
  };

  function normTag(name) {
    return String(name || "").replace(/^\s+|\s+$/g, "").toUpperCase();
  }

  function hexFromSolidColor(col) {
    try {
      var r = Math.round(col.rgb.red).toString(16);
      var g = Math.round(col.rgb.green).toString(16);
      var b = Math.round(col.rgb.blue).toString(16);
      if (r.length < 2) r = "0" + r;
      if (g.length < 2) g = "0" + g;
      if (b.length < 2) b = "0" + b;
      return "#" + r + g + b;
    } catch (e) {
      return "#ffffff";
    }
  }

  function jsonEsc(s) {
    return String(s || "")
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')
      .replace(/\r/g, "")
      .replace(/\n/g, "\\n");
  }

  function serializeJson(obj) {
    if (obj === null || obj === undefined) return "null";
    if (typeof obj === "number" || typeof obj === "boolean") return String(obj);
    if (typeof obj === "string") return '"' + jsonEsc(obj) + '"';
    if (obj instanceof Array) {
      var arr = [];
      for (var i = 0; i < obj.length; i++) arr.push(serializeJson(obj[i]));
      return "[" + arr.join(",") + "]";
    }
    var pairs = [];
    for (var k in obj) {
      if (obj.hasOwnProperty(k)) pairs.push('"' + jsonEsc(k) + '":' + serializeJson(obj[k]));
    }
    return "{" + pairs.join(",") + "}";
  }

  function saveDocAsPng(doc, outFile) {
    var opts = new ExportOptionsSaveForWeb();
    opts.format = SaveDocumentType.PNG;
    opts.PNG8 = false;
    opts.transparency = true;
    opts.interlaced = false;
    opts.quality = 100;
    doc.exportDocument(outFile, ExportType.SAVEFORWEB, opts);
  }

  function collectTagged(container, out) {
    for (var i = 0; i < container.layers.length; i++) {
      var lyr = container.layers[i];
      var tag = normTag(lyr.name);
      if (GRAPHIC_TAGS[tag] || TEXT_TAGS[tag] || SLOT_TAGS[tag]) {
        out.push({ tag: tag, layer: lyr });
      } else if (lyr.typename === "LayerSet") {
        collectTagged(lyr, out);
      }
    }
  }

  // Work on a duplicate so the artist's open PSD is NEVER modified!
  var workDoc = srcDoc.duplicate(baseName + "_fgc_export_tmp", false);
  var found = [];
  collectTagged(workDoc, found);

  // Save composite preview thumbnail first (using all currently visible layers)
  saveDocAsPng(workDoc, new File(packFolder.fsName + "/preview.png"));

  var manifestLayers = [];
  var exportedPngCount = 0;
  var layerIdx = 1;

  // Hide all top-level layers before isolating each graphic tag cleanly
  function setAllVisible(container, vis) {
    for (var i = 0; i < container.layers.length; i++) {
      container.layers[i].visible = vis;
    }
  }

  function revealAncestors(lyr) {
    var cur = lyr;
    while (cur && cur.typename !== "Document") {
      cur.visible = true;
      cur = cur.parent;
    }
  }

  for (var idx = 0; idx < found.length; idx++) {
    var item = found[idx];
    var tag = item.tag;
    var lyr = item.layer;
    var b = lyr.bounds; // [left, top, right, bottom] in px
    var x = Math.round(b[0].as("px"));
    var y = Math.round(b[1].as("px"));
    var w = Math.max(12, Math.round(b[2].as("px") - b[0].as("px")));
    var h = Math.max(12, Math.round(b[3].as("px") - b[1].as("px")));

    if (GRAPHIC_TAGS[tag]) {
      var gSpec = GRAPHIC_TAGS[tag];
      setAllVisible(workDoc, false);
      revealAncestors(lyr);
      saveDocAsPng(workDoc, new File(assetsFolder.fsName + "/" + gSpec.file));
      exportedPngCount++;
      manifestLayers.push({
        id: "psd_lyr_" + (layerIdx++),
        name: gSpec.name,
        type: "image",
        group: gSpec.group,
        visible: true,
        locked: false,
        z: gSpec.z,
        x: 0, y: 0, w: 1920, h: 1080,
        rotate: 0, skewX: 0, opacity: 100,
        asset: "assets/" + gSpec.file,
        objectFit: "contain",
        blendMode: "normal",
        condition: gSpec.cond,
        animIn: gSpec.animIn,
        animDelay: 0,
        scoreAnim: "none"
      });
    } else if (TEXT_TAGS[tag]) {
      var tSpec = TEXT_TAGS[tag];
      var fontFam = "Barlow Condensed";
      var fontSz = Math.max(12, Math.round(h * 0.72));
      var fontCol = "#ffffff";
      var alignVal = tSpec.align;
      try {
        if (lyr.kind === LayerKind.TEXT) {
          var ti = lyr.textItem;
          fontSz = Math.round(ti.size.as("px"));
          fontCol = hexFromSolidColor(ti.color);
          if (ti.font) fontFam = String(ti.font).replace(/[-_].*$/, "");
          if (ti.justification === Justification.CENTER) alignVal = "center";
          else if (ti.justification === Justification.RIGHT) alignVal = "right";
          else if (ti.justification === Justification.LEFT) alignVal = "left";
        }
      } catch (e) {}
      manifestLayers.push({
        id: "psd_lyr_" + (layerIdx++),
        name: tag.replace(/[\[\]]/g, ""),
        type: "text",
        binding: tSpec.binding,
        group: tSpec.group,
        visible: true,
        locked: false,
        z: 35,
        x: x, y: y, w: Math.max(w, 60), h: Math.max(h, fontSz + 8),
        rotate: 0, skewX: 0, opacity: 100,
        fontFamily: fontFam,
        fontSize: fontSz,
        minFontSize: Math.max(10, Math.round(fontSz * 0.45)),
        autoFit: true,
        fontWeight: 800,
        uppercase: tSpec.binding.indexOf("handle") < 0,
        align: alignVal,
        color: fontCol,
        sponsorColor: "#facc15",
        condition: tSpec.cond,
        animIn: tSpec.animIn,
        animDelay: 50,
        scoreAnim: tSpec.scoreAnim
      });
    } else if (SLOT_TAGS[tag]) {
      var sSpec = SLOT_TAGS[tag];
      manifestLayers.push({
        id: "psd_lyr_" + (layerIdx++),
        name: tag.replace(/[\[\]]/g, ""),
        type: sSpec.type,
        binding: sSpec.binding,
        group: sSpec.group,
        visible: true,
        locked: false,
        z: 30,
        x: x, y: y, w: w, h: h,
        rotate: 0, skewX: 0, opacity: 100,
        objectFit: sSpec.type === "flag" ? "cover" : "contain",
        borderRadius: sSpec.type === "flag" ? 3 : 0,
        condition: "always",
        animIn: sSpec.animIn,
        animDelay: 40,
        scoreAnim: "none"
      });
    }
  }

  workDoc.close(SaveOptions.DONOTSAVECHANGES);

  var manifest = {
    schemaVersion: 1,
    scope: "scorebar",
    name: baseName,
    author: "",
    description: "Exported directly from Adobe Photoshop with Export_to_FGC_Scorebars.jsx",
    targetGame: "tekken8",
    canvas: { width: 1920, height: 1080 },
    previewAsset: "preview.png",
    intro: { durationMs: 480, staggerMs: 65, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    fonts: [],
    layers: manifestLayers
  };

  var mfFile = new File(packFolder.fsName + "/manifest.json");
  mfFile.encoding = "UTF-8";
  mfFile.open("w");
  mfFile.write(serializeJson(manifest));
  mfFile.close();

  app.preferences.rulerUnits = prevRuler;
  alert(
    "FGC Open Scorebars pack exported!\n\n" +
    "Folder: " + packFolder.fsName + "\n" +
    "Exported PNG layers: " + exportedPngCount + "\n" +
    "Total manifest layers: " + manifestLayers.length + "\n\n" +
    "NEXT STEP:\n" +
    "1. Compress the folder into a .zip file.\n" +
    "2. In FGC Open Scorebars -> Overlay Studio -> click 'Import Pack' and select the .zip!"
  );
})();
