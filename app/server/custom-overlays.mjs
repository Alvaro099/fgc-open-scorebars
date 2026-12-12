/**
 * FGC Open Scorebars v3.0 — Custom Overlays Manager & Portable .fgcpack.zip Engine
 * Zero external dependencies (pure Node.js fs + path + zlib + crypto).
 *
 * Storage layout (100% inside data/ so GitHub 1-click updates never touch user creations):
 *   data/custom-overlays/<id>/
 *     manifest.json    (Schema v1 — scope-agnostic: scorebar | vs | results)
 *     preview.png      (Optional thumbnail for sidebar gallery)
 *     assets/          (PNG, WebP, JPG, SVG [sanitized], GIF, WebM VP9 alpha)
 *     fonts/           (Optional bundled .ttf, .otf, .woff2)
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';

export const CUSTOM_OVERLAY_PREFIX = 'custom_ov_';
export const SCHEMA_VERSION = 1;

const ALLOWED_SCOPES = new Set(['scorebar', 'vs', 'results']);
const ALLOWED_LAYER_TYPES = new Set(['image', 'video', 'shape', 'text', 'flag', 'media']);
const ALLOWED_GROUPS = new Set(['p1', 'p2', 'center', 'eventbar', 'commentators', 'global']);
const ALLOWED_CONDITIONS = new Set([
  'always',
  'p1.matchPoint', 'p2.matchPoint',
  'p1.hasSponsor', 'p2.hasSponsor',
  'p1.hasFlag', 'p2.hasFlag',
  'p1.hasHandle', 'p2.hasHandle',
  'p1.hasSeed', 'p2.hasSeed',
  'p1.hasChar', 'p2.hasChar',
  'p1.bracketW', 'p1.bracketL',
  'p2.bracketW', 'p2.bracketL',
  'match.hasFormat', 'match.hasLogo',
  'match.showEventBar', 'match.showCommentators',
  'eventBar.hasLogo', 'eventBar.hasSubtitle', 'eventBar.hasTicker',
  'casters.hasC1', 'casters.hasC2', 'casters.hasC3', 'casters.hasLogo'
]);
const ALLOWED_ANIMS = new Set([
  'none', 'fade', 'slide-left', 'slide-right', 'slide-up', 'slide-down', 'scale-pop', 'wipe-left', 'wipe-right', 'center-wipe'
]);
const ALLOWED_SCORE_ANIMS = new Set(['none', 'pop', 'flash', 'shake', 'glow']);

const ASSET_EXT_MIME = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.webm': 'video/webm',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff2': 'font/woff2'
};

const MAX_ASSET_BYTES = 18 * 1024 * 1024; // 18 MB per asset (allows crisp 1080p WebM VP9 loops!)
const MAX_ZIP_BYTES = 45 * 1024 * 1024;   // 45 MB uploaded pack
const MAX_UNZIP_BYTES = 85 * 1024 * 1024; // 85 MB decompressed zip-bomb guard
const MAX_ZIP_FILES = 120;

/* ---------------------------------------------------------------------------
   CRC-32 + Pure Zero-Dependency PKZIP Reader & Writer (STORE + DEFLATE)
   --------------------------------------------------------------------------- */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function buildZipBuffer(entries) {
  // entries: [{ name: 'manifest.json', data: Buffer }]
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const cleanName = String(entry.name || '').replace(/\\/g, '/').replace(/^\/+/, '');
    if (!cleanName) continue;
    const nameBuf = Buffer.from(cleanName, 'utf8');
    const raw = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data || '');
    const crc = crc32(raw);

    // Compress JSON/SVG/text; store already-compressed PNG/WebP/WebM/WOFF2 directly for speed
    const alreadyCompressed = /\.(png|webp|jpe?g|gif|webm|woff2)$/i.test(cleanName);
    let method = 0;
    let payload = raw;
    if (!alreadyCompressed && raw.length > 64) {
      const def = zlib.deflateRawSync(raw, { level: 6 });
      if (def.length < raw.length) {
        method = 8;
        payload = def;
      }
    }

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);         // version needed
    lfh.writeUInt16LE(0x0800, 6);     // UTF-8 filename flag
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(0, 10);         // time
    lfh.writeUInt16LE(0x5421, 12);    // date
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(payload.length, 18);
    lfh.writeUInt32LE(raw.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);

    localParts.push(lfh, nameBuf, payload);

    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0x0800, 8);
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt16LE(0, 12);
    cdh.writeUInt16LE(0x5421, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(payload.length, 20);
    cdh.writeUInt32LE(raw.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt16LE(0, 34);
    cdh.writeUInt16LE(0, 36);
    cdh.writeUInt32LE(0, 38);
    cdh.writeUInt32LE(offset, 42);

    centralParts.push(cdh, nameBuf);
    offset += lfh.length + nameBuf.length + payload.length;
  }

  const centralBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  const count = centralParts.length / 2;
  eocd.writeUInt16LE(count, 8);
  eocd.writeUInt16LE(count, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralBuf, eocd]);
}

export function parseZipBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 22) {
    throw new Error('Invalid or truncated ZIP archive.');
  }
  if (buf.length > MAX_ZIP_BYTES) {
    throw new Error(`ZIP archive exceeds ${Math.round(MAX_ZIP_BYTES / 1024 / 1024)} MB limit.`);
  }
  // Locate End of Central Directory (search backwards up to 64 KB comment window)
  const minPos = Math.max(0, buf.length - 65557);
  let eocdPos = -1;
  for (let i = buf.length - 22; i >= minPos; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdPos = i;
      break;
    }
  }
  if (eocdPos < 0) throw new Error('Not a valid ZIP file (missing EOCD signature).');

  const totalEntries = buf.readUInt16LE(eocdPos + 10);
  const cdSize = buf.readUInt32LE(eocdPos + 12);
  const cdOffset = buf.readUInt32LE(eocdPos + 16);
  if (totalEntries > MAX_ZIP_FILES) {
    throw new Error(`ZIP archive has too many entries (${totalEntries} > ${MAX_ZIP_FILES}).`);
  }
  if (cdOffset + cdSize > buf.length) {
    throw new Error('Corrupted ZIP central directory bounds.');
  }

  const out = [];
  let pos = cdOffset;
  let totalUncompressed = 0;

  for (let idx = 0; idx < totalEntries; idx++) {
    if (pos + 46 > buf.length || buf.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error('Corrupted ZIP central directory entry.');
    }
    const method = buf.readUInt16LE(pos + 10);
    const expectedCrc = buf.readUInt32LE(pos + 16);
    const compSize = buf.readUInt32LE(pos + 20);
    const uncompSize = buf.readUInt32LE(pos + 24);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOffset = buf.readUInt32LE(pos + 42);
    const name = buf.subarray(pos + 46, pos + 46 + nameLen).toString('utf8').replace(/\\/g, '/');
    pos += 46 + nameLen + extraLen + commentLen;

    if (!name || name.endsWith('/')) continue;
    // Strict zip-slip protection
    if (name.startsWith('/') || name.includes('..') || /^[a-zA-Z]:/.test(name) || name.includes('\0')) {
      throw new Error(`Blocked unsafe ZIP entry path: ${name}`);
    }
    if (uncompSize > MAX_ASSET_BYTES) {
      throw new Error(`File "${name}" exceeds ${Math.round(MAX_ASSET_BYTES / 1024 / 1024)} MB limit.`);
    }
    totalUncompressed += uncompSize;
    if (totalUncompressed > MAX_UNZIP_BYTES) {
      throw new Error('ZIP uncompressed size exceeds safety limit (zip-bomb guard).');
    }

    if (localOffset + 30 > buf.length || buf.readUInt32LE(localOffset) !== 0x04034b50) {
      throw new Error(`Corrupted local header for "${name}".`);
    }
    const lNameLen = buf.readUInt16LE(localOffset + 26);
    const lExtraLen = buf.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    const dataEnd = dataStart + compSize;
    if (dataEnd > buf.length) throw new Error(`Truncated data for "${name}".`);

    const compSlice = buf.subarray(dataStart, dataEnd);
    let data;
    if (method === 0) {
      data = Buffer.from(compSlice);
    } else if (method === 8) {
      data = zlib.inflateRawSync(compSlice, { maxOutputLength: MAX_ASSET_BYTES + 1024 });
    } else {
      throw new Error(`Unsupported ZIP compression method (${method}) for "${name}".`);
    }
    if (crc32(data) !== expectedCrc) {
      throw new Error(`CRC checksum mismatch for "${name}".`);
    }
    out.push({ name, data });
  }

  return out;
}

/* ---------------------------------------------------------------------------
   Security Validators (Magic Bytes, SVG Sanitizer, CSS Sanitizer, Path Guards)
   --------------------------------------------------------------------------- */
export function isCustomOverlayId(id) {
  return /^custom_ov_[a-z0-9_-]{1,56}$/i.test(String(id || '').trim());
}

function slugify(s, maxLen = 40) {
  const clean = String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, maxLen);
  return clean || 'overlay';
}

function sanitizeAssetFilename(rawName, fallbackExt = '.png') {
  const base = path.basename(String(rawName || 'asset')).replace(/[^\w.\-]/g, '_');
  const ext = path.extname(base).toLowerCase() || fallbackExt;
  const stem = slugify(base.slice(0, base.length - ext.length), 48);
  return `${stem}${ext}`;
}

export function verifyMagicBytes(buf, ext) {
  if (!Buffer.isBuffer(buf) || buf.length < 4) return false;
  const e = String(ext || '').toLowerCase();
  if (e === '.png') {
    return buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (e === '.jpg' || e === '.jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (e === '.webp') {
    return buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  if (e === '.gif') {
    const h = buf.subarray(0, 6).toString('ascii');
    return h === 'GIF87a' || h === 'GIF89a';
  }
  if (e === '.webm') {
    // EBML header: 1A 45 DF A3
    return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
  }
  if (e === '.svg') {
    const head = buf.subarray(0, Math.min(buf.length, 512)).toString('utf8').trim();
    return /<svg[\s>]/i.test(head);
  }
  if (e === '.woff2') {
    return buf.subarray(0, 4).toString('ascii') === 'wOF2';
  }
  if (e === '.ttf') {
    return (buf[0] === 0x00 && buf[1] === 0x01 && buf[2] === 0x00 && buf[3] === 0x00) ||
      buf.subarray(0, 4).toString('ascii') === 'true';
  }
  if (e === '.otf') {
    return buf.subarray(0, 4).toString('ascii') === 'OTTO';
  }
  return false;
}

export function sanitizeSvgBuffer(buf) {
  let s = buf.toString('utf8');
  s = s.replace(/<script[\s\S]*?<\/script>/gi, '');
  s = s.replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '');
  s = s.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  s = s.replace(/javascript\s*:/gi, '');
  return Buffer.from(s, 'utf8');
}

export function sanitizeCustomCss(rawCss) {
  let css = String(rawCss || '').slice(0, 12000);
  // Block external imports, javascript URLs, IE expressions, and breaking out of <style>
  css = css.replace(/<\/style/gi, '');
  css = css.replace(/@import\b[^;]*;?/gi, '');
  css = css.replace(/expression\s*\(/gi, '/*blocked*/(');
  css = css.replace(/javascript\s*:/gi, '');
  css = css.replace(/url\(\s*['"]?\s*https?:\/\//gi, 'url(/*external-blocked*/');
  return css;
}

function clampNum(v, lo, hi, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(lo, Math.min(hi, n));
}

function sanitizeRelAssetPath(rel) {
  const clean = String(rel || '').replace(/\\/g, '/').replace(/^\/+/, '').trim();
  if (!clean) return '';
  if (clean.includes('..') || clean.includes('\0') || /^[a-zA-Z]:/.test(clean)) return '';
  if (!/^(assets|fonts)\/[a-zA-Z0-9._-]+$|^preview\.(png|webp|jpg)$/i.test(clean)) return '';
  return clean;
}

export function sanitizeLayer(raw, idx = 0) {
  const src = (raw && typeof raw === 'object') ? raw : {};
  const type = ALLOWED_LAYER_TYPES.has(src.type) ? src.type : 'text';
  const id = String(src.id || `lyr_${idx + 1}_${crypto.randomBytes(2).toString('hex')}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  const group = ALLOWED_GROUPS.has(src.group) ? src.group : 'global';
  const condition = ALLOWED_CONDITIONS.has(src.condition) ? src.condition : 'always';
  const animIn = ALLOWED_ANIMS.has(src.animIn) ? src.animIn : 'fade';
  const scoreAnim = ALLOWED_SCORE_ANIMS.has(src.scoreAnim) ? src.scoreAnim : 'none';

  const base = {
    id: id || `lyr_${idx + 1}`,
    name: String(src.name || `Layer ${idx + 1}`).trim().slice(0, 60) || `Layer ${idx + 1}`,
    type,
    group,
    visible: src.visible !== false,
    locked: Boolean(src.locked),
    z: Math.round(clampNum(src.z, 0, 999, (idx + 1) * 10)),
    x: Math.round(clampNum(src.x, -1920, 3840, 0)),
    y: Math.round(clampNum(src.y, -1080, 2160, 0)),
    w: Math.round(clampNum(src.w, 8, 3840, type === 'image' || type === 'video' ? 1920 : 280)),
    h: Math.round(clampNum(src.h, 8, 2160, type === 'image' || type === 'video' ? 1080 : 48)),
    rotate: Math.round(clampNum(src.rotate, -180, 180, 0) * 10) / 10,
    skewX: Math.round(clampNum(src.skewX, -45, 45, 0) * 10) / 10,
    opacity: Math.round(clampNum(src.opacity, 0, 100, 100)),
    condition,
    animIn,
    animDelay: Math.round(clampNum(src.animDelay, 0, 3000, 0)),
    scoreAnim
  };

const ALLOWED_COLOR_BINDINGS = new Set(['', 'bg', 'p1', 'p1_2', 'p2', 'p2_2', 'center', 'custom', 'lock']);
const ALLOWED_CUTOUT_SHAPES = new Set(['circle', 'pill', 'diamond', 'rect']);

function sanitizeCutouts(raw) {
  if (!raw || typeof raw !== 'object' || !raw.enabled) return null;
  const shape = ALLOWED_CUTOUT_SHAPES.has(raw.shape) ? raw.shape : 'circle';
  return {
    enabled: true,
    shape,
    count: Math.round(clampNum(raw.count, 1, 6, shape === 'pill' ? 1 : 3)),
    cx: Math.round(clampNum(raw.cx, 0, 1920, 770)),
    cy: Math.round(clampNum(raw.cy, 0, 1080, 54)),
    radius: Math.round(clampNum(raw.radius, 4, 70, 13)),
    width: Math.round(clampNum(raw.width, 16, 460, 106)),
    height: Math.round(clampNum(raw.height, 10, 180, 28)),
    spacing: Math.round(clampNum(raw.spacing, 10, 140, 34))
  };
}

  if (type === 'image' || type === 'video') {
    const rawTintColor = String(src.tintColor || '').trim().slice(0, 120);
    const rawTintMode = ['none', 'colorize', 'solid', 'shaded'].includes(src.tintMode)
      ? src.tintMode
      : (rawTintColor ? 'solid' : 'none');
    return {
      ...base,
      pairKey: String(src.pairKey || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40),
      asset: sanitizeRelAssetPath(src.asset),
      objectFit: ['contain', 'cover', 'fill'].includes(src.objectFit) ? src.objectFit : 'contain',
      flipX: Boolean(src.flipX),
      hueRotate: Math.round(clampNum(src.hueRotate, -180, 180, 0)),
      saturate: Math.round(clampNum(src.saturate, 0, 300, 100)),
      brightness: Math.round(clampNum(src.brightness, 30, 200, 100)),
      tintMode: rawTintMode,
      tintColor: rawTintColor,
      colorBinding: ALLOWED_COLOR_BINDINGS.has(src.colorBinding) ? src.colorBinding : '',
      blendMode: ['normal', 'screen', 'multiply', 'overlay', 'soft-light', 'hard-light', 'lighten', 'darken', 'plus-lighter'].includes(src.blendMode) ? src.blendMode : 'normal',
      borderRadius: Math.round(clampNum(src.borderRadius, 0, 500, 0)),
      clipPath: String(src.clipPath || '').trim().slice(0, 260),
      cutouts: sanitizeCutouts(src.cutouts),
      shadow: String(src.shadow || '').trim().slice(0, 160),
      ...(type === 'video' ? {
        loop: src.loop !== false,
        playOnIntro: src.playOnIntro !== false
      } : {})
    };
  }

  if (type === 'shape') {
    return {
      ...base,
      pairKey: String(src.pairKey || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40),
      bgColor: String(src.bgColor || 'linear-gradient(180deg, rgba(16,20,32,0.92), rgba(8,11,18,0.96))').trim().slice(0, 260),
      colorBinding: ALLOWED_COLOR_BINDINGS.has(src.colorBinding) ? src.colorBinding : '',
      borderColor: String(src.borderColor || 'rgba(255,255,255,0.22)').trim().slice(0, 80),
      borderWidth: Math.round(clampNum(src.borderWidth, 0, 24, 2)),
      borderRadius: Math.round(clampNum(src.borderRadius, 0, 500, 6)),
      backdropBlur: Math.round(clampNum(src.backdropBlur, 0, 40, 0)),
      blendMode: ['normal', 'screen', 'multiply', 'overlay', 'soft-light', 'hard-light', 'lighten', 'darken', 'plus-lighter'].includes(src.blendMode) ? src.blendMode : 'normal',
      clipPath: String(src.clipPath || '').trim().slice(0, 260),
      clipToWing: Boolean(src.clipToWing),
      clipInset: Math.round(clampNum(src.clipInset, 0, 12, 0)),
      cutouts: sanitizeCutouts(src.cutouts),
      shadow: String(src.shadow || '0 6px 20px rgba(0,0,0,0.45)').trim().slice(0, 160)
    };
  }

  if (type === 'flag') {
    return {
      ...base,
      binding: String(src.binding || 'p1.flags_auto').trim().slice(0, 40),
      objectFit: ['cover', 'contain'].includes(src.objectFit) ? src.objectFit : 'cover',
      borderRadius: Math.round(clampNum(src.borderRadius, 0, 500, 3)),
      clipPath: String(src.clipPath || '').trim().slice(0, 260),
      clipToWing: Boolean(src.clipToWing),
      clipInset: Math.round(clampNum(src.clipInset, 0, 12, 0)),
      flagFade: ['none', 'left', 'right', 'both'].includes(src.flagFade) ? src.flagFade : 'none',
      flagFadeStrength: Math.round(clampNum(src.flagFadeStrength, 5, 75, 34)),
      flagGap: Math.round(clampNum(src.flagGap, 0, 16, 4)),
      maskAsset: sanitizeRelAssetPath(src.maskAsset),
      maskFlipX: Boolean(src.maskFlipX),
      blendMode: ['normal', 'screen', 'multiply', 'overlay', 'soft-light', 'hard-light', 'lighten', 'darken', 'plus-lighter'].includes(src.blendMode) ? src.blendMode : 'normal',
      borderColor: String(src.borderColor || '').trim().slice(0, 80),
      borderWidth: Math.round(clampNum(src.borderWidth, 0, 12, 0)),
      shadow: String(src.shadow || '0 2px 6px rgba(0,0,0,0.45)').trim().slice(0, 160)
    };
  }

  if (type === 'media') {
    return {
      ...base,
      binding: String(src.binding || 'p1.char_render').trim().slice(0, 40),
      objectFit: ['contain', 'cover'].includes(src.objectFit) ? src.objectFit : 'contain',
      borderRadius: Math.round(clampNum(src.borderRadius, 0, 500, 0)),
      clipPath: String(src.clipPath || '').trim().slice(0, 260),
      clipToWing: Boolean(src.clipToWing),
      clipInset: Math.round(clampNum(src.clipInset, 0, 12, 0)),
      flagFade: ['none', 'left', 'right', 'both'].includes(src.flagFade) ? src.flagFade : 'none',
      flagFadeStrength: Math.round(clampNum(src.flagFadeStrength, 5, 75, 34)),
      maskAsset: sanitizeRelAssetPath(src.maskAsset),
      maskFlipX: Boolean(src.maskFlipX),
      blendMode: ['normal', 'screen', 'multiply', 'overlay', 'soft-light', 'hard-light', 'lighten', 'darken', 'plus-lighter'].includes(src.blendMode) ? src.blendMode : 'normal',
      flipX: Boolean(src.flipX),
      shadow: String(src.shadow || '').trim().slice(0, 160)
    };
  }

  // type === 'text'
  return {
    ...base,
    binding: String(src.binding || 'p1.sponsor_name').trim().slice(0, 40),
    staticText: String(src.staticText || '').slice(0, 120),
    prefix: String(src.prefix || '').slice(0, 24),
    suffix: String(src.suffix || '').slice(0, 24),
    fontFamily: String(src.fontFamily || 'Barlow Condensed').trim().slice(0, 80),
    fontSize: Math.round(clampNum(src.fontSize, 8, 180, 30)),
    minFontSize: Math.round(clampNum(src.minFontSize, 8, 120, 13)),
    autoFit: src.autoFit !== false,
    fontWeight: Math.round(clampNum(src.fontWeight, 100, 900, 800)),
    italic: Boolean(src.italic),
    uppercase: src.uppercase !== false,
    letterSpacing: Math.round(clampNum(src.letterSpacing, -4, 30, 1) * 10) / 10,
    align: ['left', 'center', 'right'].includes(src.align) ? src.align : 'left',
    vAlign: ['top', 'center', 'bottom'].includes(src.vAlign) ? src.vAlign : 'center',
    color: String(src.color || '#ffffff').trim().slice(0, 40),
    sponsorColor: String(src.sponsorColor || '#facc15').trim().slice(0, 40),
    gradient: String(src.gradient || '').trim().slice(0, 200),
    strokeWidth: Math.round(clampNum(src.strokeWidth, 0, 12, 0) * 10) / 10,
    strokeColor: String(src.strokeColor || '#000000').trim().slice(0, 40),
    shadow: String(src.shadow ?? '0 2px 6px rgba(0,0,0,0.75)').trim().slice(0, 160),
    bgColor: String(src.bgColor || '').trim().slice(0, 200),
    borderColor: String(src.borderColor || '').trim().slice(0, 80),
    borderWidth: Math.round(clampNum(src.borderWidth, 0, 12, 0)),
    borderRadius: Math.round(clampNum(src.borderRadius, 0, 100, 0)),
    padX: Math.round(clampNum(src.padX, 0, 80, 6)),
    padY: Math.round(clampNum(src.padY, 0, 60, 0)),
    clipPath: String(src.clipPath || '').trim().slice(0, 200)
  };
}

export function sanitizeManifest(raw, forcedId = '') {
  const src = (raw && typeof raw === 'object') ? raw : {};
  const id = isCustomOverlayId(forcedId) ? forcedId : (isCustomOverlayId(src.id) ? src.id : `${CUSTOM_OVERLAY_PREFIX}overlay`);
  const scope = ALLOWED_SCOPES.has(src.scope) ? src.scope : 'scorebar';
  const layers = Array.isArray(src.layers)
    ? src.layers.slice(0, 80).map((l, i) => sanitizeLayer(l, i))
    : [];
  const fonts = Array.isArray(src.fonts)
    ? src.fonts.slice(0, 16)
      .map(f => ({
        family: String(f?.family || '').trim().slice(0, 64),
        file: sanitizeRelAssetPath(f?.file)
      }))
      .filter(f => f.family && f.file)
    : [];

  const inferredArtMode = ['pieces', 'full'].includes(src.artworkMode)
    ? src.artworkMode
    : (layers.some(l => l.id === 'lyr_wing_p1' || l.id === 'lyr_wing_p2') ? 'pieces' : 'full');

  return {
    schemaVersion: SCHEMA_VERSION,
    id,
    scope,
    artworkMode: inferredArtMode,
    mirrorWingArt: src.mirrorWingArt !== false,
    reactiveColors: {
      bg: String(src.reactiveColors?.bg || '#141824').trim().slice(0, 40),
      p1: String(src.reactiveColors?.p1 || '#f97316').trim().slice(0, 40),
      p1_2: String(src.reactiveColors?.p1_2 || '#1e293b').trim().slice(0, 40),
      p2: String(src.reactiveColors?.p2 || '#3b82f6').trim().slice(0, 40),
      p2_2: String(src.reactiveColors?.p2_2 || '#1e293b').trim().slice(0, 40),
      center: String(src.reactiveColors?.center || '#facc15').trim().slice(0, 40)
    },
    name: String(src.name || 'My Custom Overlay').trim().slice(0, 64) || 'My Custom Overlay',
    author: String(src.author || '').trim().slice(0, 48),
    description: String(src.description || '').trim().slice(0, 200),
    targetGame: String(src.targetGame || 'tekken8').trim().slice(0, 32) || 'tekken8',
    canvas: {
      width: 1920,
      height: 1080
    },
    createdAt: Number(src.createdAt) || Date.now(),
    updatedAt: Date.now(),
    previewAsset: sanitizeRelAssetPath(src.previewAsset),
    intro: {
      durationMs: Math.round(clampNum(src.intro?.durationMs, 150, 2500, 480)),
      staggerMs: Math.round(clampNum(src.intro?.staggerMs, 0, 500, 65)),
      easing: String(src.intro?.easing || 'cubic-bezier(0.22, 1, 0.36, 1)').slice(0, 80)
    },
    customCss: sanitizeCustomCss(src.customCss || ''),
    fonts,
    layers
  };
}

/* ---------------------------------------------------------------------------
   Starter Templates (1-PNG Quick Starter, Split-Wings Broadcast Pro, Blank)
   --------------------------------------------------------------------------- */
export function buildStarterManifest(templateKey, { id, name, targetGame = 'tekken8' }) {
  const now = Date.now();
  if (templateKey === 'blank') {
    return sanitizeManifest({
      id, name: name || 'Blank Custom Overlay', targetGame, createdAt: now,
      description: 'Clean 1920x1080 canvas ready for your custom layers.',
      layers: []
    }, id);
  }

  if (templateKey === 'pieces') {
    // Modular Pieces Starter: P1 Wing + Auto-Mirrored P2 Wing + Center Plate + Live Data Slots!
    return sanitizeManifest({
      id, name: name || 'My Modular Scorebar', targetGame, createdAt: now,
      artworkMode: 'pieces',
      mirrorWingArt: true,
      reactiveColors: { p1: '#f97316', p2: '#3b82f6', center: '#facc15' },
      description: 'Upload your P1 Wing (auto-mirrored to P2 or upload P2 separately) and optional Center Plate.',
      layers: [
        { id: 'lyr_wing_p1', name: '◀️ P1 Wing Art', type: 'image', group: 'p1', z: 10, x: 188, y: 10, w: 520, h: 58, asset: '', objectFit: 'contain', flipX: false, animIn: 'slide-left', animDelay: 0 },
        { id: 'lyr_wing_p2', name: '▶️ P2 Wing Art', type: 'image', group: 'p2', z: 10, x: 1212, y: 10, w: 520, h: 58, asset: '', objectFit: 'contain', flipX: true, animIn: 'slide-right', animDelay: 0 },
        { id: 'lyr_center_art', name: '🏆 Center Plate Art', type: 'image', group: 'center', z: 12, x: 804, y: 6, w: 312, h: 46, asset: '', objectFit: 'contain', animIn: 'slide-down', animDelay: 20 },
        { id: 'lyr_p1_flag', name: 'P1 Flags', type: 'flag', binding: 'p1.flags_auto', group: 'p1', z: 25, x: 204, y: 20, w: 54, h: 36, borderRadius: 3, animIn: 'slide-left', animDelay: 40 },
        { id: 'lyr_p1_name', name: 'P1 Sponsor + Name', type: 'text', binding: 'p1.sponsor_name', group: 'p1', z: 30, x: 268, y: 14, w: 344, h: 48, fontSize: 30, minFontSize: 13, autoFit: true, align: 'left', color: '#ffffff', sponsorColor: '#facc15', animIn: 'slide-left', animDelay: 60 },
        { id: 'lyr_p1_score', name: 'P1 Score', type: 'text', binding: 'p1.score', group: 'p1', z: 35, x: 626, y: 12, w: 72, h: 52, fontSize: 38, minFontSize: 18, align: 'center', fontWeight: 900, color: '#ffffff', animIn: 'scale-pop', animDelay: 90, scoreAnim: 'pop' },
        { id: 'lyr_p1_mp', name: 'P1 Match Point', type: 'text', binding: 'static', staticText: 'MATCH POINT', group: 'p1', z: 45, x: 268, y: 70, w: 130, h: 22, fontSize: 12, fontWeight: 900, align: 'center', color: '#ffffff', bgColor: 'linear-gradient(90deg,#ef4444,#f97316)', borderRadius: 4, condition: 'p1.matchPoint', animIn: 'fade' },
        { id: 'lyr_p2_flag', name: 'P2 Flags', type: 'flag', binding: 'p2.flags_auto', group: 'p2', z: 25, x: 1662, y: 20, w: 54, h: 36, borderRadius: 3, animIn: 'slide-right', animDelay: 40 },
        { id: 'lyr_p2_name', name: 'P2 Sponsor + Name', type: 'text', binding: 'p2.sponsor_name', group: 'p2', z: 30, x: 1308, y: 14, w: 344, h: 48, fontSize: 30, minFontSize: 13, autoFit: true, align: 'right', color: '#ffffff', sponsorColor: '#38bdf8', animIn: 'slide-right', animDelay: 60 },
        { id: 'lyr_p2_score', name: 'P2 Score', type: 'text', binding: 'p2.score', group: 'p2', z: 35, x: 1222, y: 12, w: 72, h: 52, fontSize: 38, minFontSize: 18, align: 'center', fontWeight: 900, color: '#ffffff', animIn: 'scale-pop', animDelay: 90, scoreAnim: 'pop' },
        { id: 'lyr_p2_mp', name: 'P2 Match Point', type: 'text', binding: 'static', staticText: 'MATCH POINT', group: 'p2', z: 45, x: 1522, y: 70, w: 130, h: 22, fontSize: 12, fontWeight: 900, align: 'center', color: '#ffffff', bgColor: 'linear-gradient(90deg,#f97316,#ef4444)', borderRadius: 4, condition: 'p2.matchPoint', animIn: 'fade' },
        { id: 'lyr_round', name: 'Round / Phase', type: 'text', binding: 'match.round_format', group: 'center', z: 35, x: 814, y: 11, w: 292, h: 36, fontSize: 18, minFontSize: 11, align: 'center', fontWeight: 800, color: '#f8fafc', animIn: 'slide-down', animDelay: 30 }
      ]
    }, id);
  }

  if (templateKey === 'one-png') {
    // Ready-to-drop 1-PNG Quick Import: full-canvas artwork slot + crisp P1/P2/Center dynamic bindings!
    return sanitizeManifest({
      id, name: name || 'My 1-PNG Custom Scorebar', targetGame, createdAt: now,
      artworkMode: 'full',
      reactiveColors: { p1: '#f97316', p2: '#3b82f6', center: '#facc15' },
      description: 'Upload your transparent 1920x1080 PNG onto the Artwork layer and drag the text/flag slots into place.',
      layers: [
        { id: 'lyr_art_bg', name: '🖼️ Main Overlay PNG (1920×1080)', type: 'image', group: 'global', locked: true, z: 10, x: 0, y: 0, w: 1920, h: 1080, asset: '', objectFit: 'contain', animIn: 'center-wipe', animDelay: 0 },
        { id: 'lyr_p1_flag', name: 'P1 Flags', type: 'flag', binding: 'p1.flags_auto', group: 'p1', z: 25, x: 205, y: 20, w: 54, h: 36, borderRadius: 3, animIn: 'slide-left', animDelay: 40 },
        { id: 'lyr_p1_name', name: 'P1 Sponsor + Name', type: 'text', binding: 'p1.sponsor_name', group: 'p1', z: 30, x: 268, y: 14, w: 340, h: 48, fontSize: 30, minFontSize: 14, autoFit: true, align: 'left', color: '#ffffff', sponsorColor: '#facc15', animIn: 'slide-left', animDelay: 60 },
        { id: 'lyr_p1_score', name: 'P1 Score', type: 'text', binding: 'p1.score', group: 'p1', z: 35, x: 622, y: 12, w: 72, h: 52, fontSize: 38, minFontSize: 18, align: 'center', fontWeight: 900, color: '#ffffff', animIn: 'scale-pop', animDelay: 90, scoreAnim: 'pop' },
        { id: 'lyr_p1_mp', name: 'P1 Match Point', type: 'text', binding: 'static', staticText: 'MATCH POINT', group: 'p1', z: 40, x: 268, y: 66, w: 130, h: 22, fontSize: 12, fontWeight: 900, align: 'center', color: '#ffffff', bgColor: 'linear-gradient(90deg,#ef4444,#f97316)', borderRadius: 4, condition: 'p1.matchPoint', animIn: 'fade' },
        { id: 'lyr_p2_flag', name: 'P2 Flags', type: 'flag', binding: 'p2.flags_auto', group: 'p2', z: 25, x: 1661, y: 20, w: 54, h: 36, borderRadius: 3, animIn: 'slide-right', animDelay: 40 },
        { id: 'lyr_p2_name', name: 'P2 Sponsor + Name', type: 'text', binding: 'p2.sponsor_name', group: 'p2', z: 30, x: 1312, y: 14, w: 340, h: 48, fontSize: 30, minFontSize: 14, autoFit: true, align: 'right', color: '#ffffff', sponsorColor: '#38bdf8', animIn: 'slide-right', animDelay: 60 },
        { id: 'lyr_p2_score', name: 'P2 Score', type: 'text', binding: 'p2.score', group: 'p2', z: 35, x: 1226, y: 12, w: 72, h: 52, fontSize: 38, minFontSize: 18, align: 'center', fontWeight: 900, color: '#ffffff', animIn: 'scale-pop', animDelay: 90, scoreAnim: 'pop' },
        { id: 'lyr_p2_mp', name: 'P2 Match Point', type: 'text', binding: 'static', staticText: 'MATCH POINT', group: 'p2', z: 40, x: 1522, y: 66, w: 130, h: 22, fontSize: 12, fontWeight: 900, align: 'center', color: '#ffffff', bgColor: 'linear-gradient(90deg,#f97316,#ef4444)', borderRadius: 4, condition: 'p2.matchPoint', animIn: 'fade' },
        { id: 'lyr_round', name: 'Round / Phase', type: 'text', binding: 'match.round_format', group: 'center', z: 35, x: 810, y: 14, w: 300, h: 36, fontSize: 18, minFontSize: 12, align: 'center', fontWeight: 800, color: '#f8fafc', animIn: 'slide-down', animDelay: 30 }
      ]
    }, id);
  }

  // Default: 'pro-split' — Fully playable Broadcast Split-Wings Starter (looks awesome immediately even before uploading custom PNGs!)
  return sanitizeManifest({
    id, name: name || 'Custom Split-Wing Broadcast', targetGame, createdAt: now,
    description: 'Layered broadcast starter with P1/P2 wings, center plate, flags, auto-fit names, @Handle & Match Point badges. Replace shapes with your own PNG/WebM layers anytime!',
    layers: [
      { id: 'lyr_p1_plate', name: 'P1 Wing Plate', type: 'shape', group: 'p1', z: 10, x: 190, y: 12, w: 515, h: 54, bgColor: 'linear-gradient(135deg, rgba(17,22,36,0.95), rgba(9,12,20,0.97))', borderColor: '#f97316', borderWidth: 2, borderRadius: 6, clipPath: 'polygon(0 0, calc(100% - 14px) 0, 100% 100%, 14px 100%)', animIn: 'slide-left', animDelay: 0 },
      { id: 'lyr_p1_score_bg', name: 'P1 Score Box', type: 'shape', group: 'p1', z: 15, x: 632, y: 12, w: 73, h: 54, bgColor: 'linear-gradient(135deg, #f97316, #dc2626)', borderColor: '#fdba74', borderWidth: 1, borderRadius: 4, clipPath: 'polygon(0 0, calc(100% - 14px) 0, 100% 100%, 14px 100%)', animIn: 'slide-left', animDelay: 40, scoreAnim: 'flash' },
      { id: 'lyr_p1_flag', name: 'P1 Flags', type: 'flag', binding: 'p1.flags_auto', group: 'p1', z: 25, x: 210, y: 20, w: 56, h: 38, borderRadius: 3, animIn: 'slide-left', animDelay: 50 },
      { id: 'lyr_p1_name', name: 'P1 Sponsor + Name', type: 'text', binding: 'p1.sponsor_name', group: 'p1', z: 30, x: 274, y: 15, w: 265, h: 48, fontSize: 30, minFontSize: 14, autoFit: true, align: 'left', color: '#ffffff', sponsorColor: '#facc15', animIn: 'slide-left', animDelay: 70 },
      { id: 'lyr_p1_handle', name: 'P1 @Handle', type: 'text', binding: 'p1.handle', group: 'p1', z: 32, x: 540, y: 26, w: 92, h: 26, fontSize: 12, minFontSize: 10, autoFit: true, uppercase: false, align: 'right', color: '#cbd5e1', condition: 'p1.hasHandle', animIn: 'fade', animDelay: 120 },
      { id: 'lyr_p1_score', name: 'P1 Score', type: 'text', binding: 'p1.score', group: 'p1', z: 35, x: 634, y: 14, w: 68, h: 50, fontSize: 36, minFontSize: 20, align: 'center', fontWeight: 900, color: '#ffffff', animIn: 'scale-pop', animDelay: 90, scoreAnim: 'pop' },
      { id: 'lyr_p1_mp', name: 'P1 Match Point', type: 'text', binding: 'static', staticText: 'MATCH POINT', group: 'p1', z: 45, x: 216, y: 70, w: 126, h: 22, fontSize: 11, fontWeight: 900, letterSpacing: 1.5, align: 'center', color: '#ffffff', bgColor: 'linear-gradient(90deg, #dc2626, #f97316)', borderColor: '#fde047', borderWidth: 1, borderRadius: 4, condition: 'p1.matchPoint', animIn: 'fade' },

      { id: 'lyr_center_plate', name: 'Center Round Plate', type: 'shape', group: 'center', z: 12, x: 820, y: 8, w: 280, h: 40, bgColor: 'linear-gradient(180deg, rgba(16,20,34,0.96), rgba(9,12,20,0.98))', borderColor: '#facc15', borderWidth: 2, borderRadius: 4, clipPath: 'polygon(0 0, 100% 0, calc(100% - 14px) 100%, 14px 100%)', animIn: 'slide-down', animDelay: 20 },
      { id: 'lyr_round', name: 'Round + Format', type: 'text', binding: 'match.round_format', group: 'center', z: 35, x: 834, y: 11, w: 252, h: 34, fontSize: 17, minFontSize: 11, autoFit: true, align: 'center', fontWeight: 800, letterSpacing: 1.4, color: '#fef08a', animIn: 'slide-down', animDelay: 50 },

      { id: 'lyr_p2_plate', name: 'P2 Wing Plate', type: 'shape', group: 'p2', z: 10, x: 1215, y: 12, w: 515, h: 54, bgColor: 'linear-gradient(225deg, rgba(17,22,36,0.95), rgba(9,12,20,0.97))', borderColor: '#3b82f6', borderWidth: 2, borderRadius: 6, clipPath: 'polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%)', animIn: 'slide-right', animDelay: 0 },
      { id: 'lyr_p2_score_bg', name: 'P2 Score Box', type: 'shape', group: 'p2', z: 15, x: 1215, y: 12, w: 73, h: 54, bgColor: 'linear-gradient(135deg, #2563eb, #7c3aed)', borderColor: '#93c5fd', borderWidth: 1, borderRadius: 4, clipPath: 'polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%)', animIn: 'slide-right', animDelay: 40, scoreAnim: 'flash' },
      { id: 'lyr_p2_flag', name: 'P2 Flags', type: 'flag', binding: 'p2.flags_auto', group: 'p2', z: 25, x: 1654, y: 20, w: 56, h: 38, borderRadius: 3, animIn: 'slide-right', animDelay: 50 },
      { id: 'lyr_p2_name', name: 'P2 Sponsor + Name', type: 'text', binding: 'p2.sponsor_name', group: 'p2', z: 30, x: 1381, y: 15, w: 265, h: 48, fontSize: 30, minFontSize: 14, autoFit: true, align: 'right', color: '#ffffff', sponsorColor: '#7dd3fc', animIn: 'slide-right', animDelay: 70 },
      { id: 'lyr_p2_handle', name: 'P2 @Handle', type: 'text', binding: 'p2.handle', group: 'p2', z: 32, x: 1288, y: 26, w: 92, h: 26, fontSize: 12, minFontSize: 10, autoFit: true, uppercase: false, align: 'left', color: '#cbd5e1', condition: 'p2.hasHandle', animIn: 'fade', animDelay: 120 },
      { id: 'lyr_p2_score', name: 'P2 Score', type: 'text', binding: 'p2.score', group: 'p2', z: 35, x: 1218, y: 14, w: 68, h: 50, fontSize: 36, minFontSize: 20, align: 'center', fontWeight: 900, color: '#ffffff', animIn: 'scale-pop', animDelay: 90, scoreAnim: 'pop' },
      { id: 'lyr_p2_mp', name: 'P2 Match Point', type: 'text', binding: 'static', staticText: 'MATCH POINT', group: 'p2', z: 45, x: 1578, y: 70, w: 126, h: 22, fontSize: 11, fontWeight: 900, letterSpacing: 1.5, align: 'center', color: '#ffffff', bgColor: 'linear-gradient(90deg, #f97316, #dc2626)', borderColor: '#fde047', borderWidth: 1, borderRadius: 4, condition: 'p2.matchPoint', animIn: 'fade' }
    ]
  }, id);
}

/* ---------------------------------------------------------------------------
   Main Manager Factory
   --------------------------------------------------------------------------- */
export function createCustomOverlayManager(dataDir) {
  const ROOT = path.join(dataDir, 'custom-overlays');
  fs.mkdirSync(ROOT, { recursive: true });

  function getDir(id) {
    if (!isCustomOverlayId(id)) throw new Error('Invalid custom overlay ID.');
    const resolvedBase = path.resolve(ROOT);
    const target = path.resolve(resolvedBase, id);
    if (!target.startsWith(resolvedBase + path.sep)) throw new Error('Unsafe overlay path.');
    return target;
  }

  function writeJsonAtomic(fp, obj) {
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    const tmp = `${fp}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
    fs.renameSync(tmp, fp);
  }

  function generateUniqueId(name) {
    const base = `${CUSTOM_OVERLAY_PREFIX}${slugify(name, 36)}`;
    let id = base;
    let n = 2;
    while (fs.existsSync(path.join(ROOT, id))) {
      id = `${base}_${n++}`;
    }
    return id;
  }

  function listAssets(id) {
    const dir = getDir(id);
    const out = [];
    for (const sub of ['assets', 'fonts']) {
      const subDir = path.join(dir, sub);
      if (!fs.existsSync(subDir)) continue;
      for (const fn of fs.readdirSync(subDir)) {
        const ext = path.extname(fn).toLowerCase();
        if (!ASSET_EXT_MIME[ext]) continue;
        const fp = path.join(subDir, fn);
        let size = 0;
        try { size = fs.statSync(fp).size; } catch {}
        out.push({
          relPath: `${sub}/${fn}`,
          name: fn,
          kind: sub === 'fonts' ? 'font' : (ext === '.webm' ? 'video' : 'image'),
          ext,
          size,
          url: `/media/custom-overlays/${encodeURIComponent(id)}/${sub}/${encodeURIComponent(fn)}`
        });
      }
    }
    return out;
  }

  function readManifest(id) {
    const dir = getDir(id);
    const mfPath = path.join(dir, 'manifest.json');
    if (!fs.existsSync(mfPath)) return null;
    try {
      const raw = JSON.parse(fs.readFileSync(mfPath, 'utf8'));
      const manifest = sanitizeManifest(raw, id);
      // Preserve original updatedAt on read
      if (raw.updatedAt) manifest.updatedAt = Number(raw.updatedAt);
      const hasPreview = Boolean(manifest.previewAsset && fs.existsSync(path.join(dir, manifest.previewAsset)));
      return {
        ...manifest,
        previewUrl: hasPreview ? `/media/custom-overlays/${encodeURIComponent(id)}/${manifest.previewAsset}?v=${manifest.updatedAt}` : '',
        assets: listAssets(id)
      };
    } catch {
      return null;
    }
  }

  function list(scope = '') {
    if (!fs.existsSync(ROOT)) return [];
    const items = [];
    for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
      if (!entry.isDirectory() || !isCustomOverlayId(entry.name)) continue;
      const m = readManifest(entry.name);
      if (!m) continue;
      if (scope && m.scope !== scope) continue;
      items.push(m);
    }
    items.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    return items;
  }

  function create({ name = 'My Custom Overlay', template = 'pro-split', targetGame = 'tekken8', manifest = null } = {}) {
    const id = generateUniqueId(name);
    const dir = getDir(id);
    fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'fonts'), { recursive: true });

    const mf = manifest
      ? sanitizeManifest({ ...manifest, id, name: name || manifest.name, targetGame: targetGame || manifest.targetGame }, id)
      : buildStarterManifest(template, { id, name, targetGame });

    writeJsonAtomic(path.join(dir, 'manifest.json'), mf);
    return readManifest(id);
  }

  function update(id, patch) {
    const dir = getDir(id);
    const mfPath = path.join(dir, 'manifest.json');
    if (!fs.existsSync(mfPath)) throw new Error('Custom overlay not found.');
    const cur = JSON.parse(fs.readFileSync(mfPath, 'utf8'));
    const merged = {
      ...cur,
      ...(patch && typeof patch === 'object' ? patch : {}),
      id,
      createdAt: cur.createdAt || Date.now()
    };
    const next = sanitizeManifest(merged, id);
    writeJsonAtomic(mfPath, next);
    return readManifest(id);
  }

  function duplicate(id, newName = '') {
    const srcDir = getDir(id);
    const src = readManifest(id);
    if (!src) throw new Error('Source overlay not found.');
    const copyName = String(newName || `${src.name} (Copy)`).trim().slice(0, 64);
    const nextId = generateUniqueId(copyName);
    const destDir = getDir(nextId);
    fs.cpSync(srcDir, destDir, { recursive: true });
    const nextManifest = sanitizeManifest({
      ...src,
      id: nextId,
      name: copyName,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }, nextId);
    writeJsonAtomic(path.join(destDir, 'manifest.json'), nextManifest);
    return readManifest(nextId);
  }

  function remove(id) {
    const dir = getDir(id);
    if (!fs.existsSync(dir)) return { ok: true, deletedId: id };
    fs.rmSync(dir, { recursive: true, force: true });
    return { ok: true, deletedId: id };
  }

  function decodeDataUrl(dataUrl) {
    const m = String(dataUrl || '').match(/^data:([^;]+);base64,(.+)$/i);
    if (!m) throw new Error('Invalid base64 data URL.');
    const mime = m[1].toLowerCase().trim();
    const buf = Buffer.from(m[2], 'base64');
    if (buf.length < 4) throw new Error('Uploaded file is empty.');
    if (buf.length > MAX_ASSET_BYTES) {
      throw new Error(`File exceeds ${Math.round(MAX_ASSET_BYTES / 1024 / 1024)} MB limit.`);
    }
    return { mime, buf };
  }

  function inferExtFromMimeOrName(mime, filename) {
    const fnExt = path.extname(String(filename || '')).toLowerCase();
    if (ASSET_EXT_MIME[fnExt]) return fnExt;
    const map = {
      'image/png': '.png',
      'image/webp': '.webp',
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/svg+xml': '.svg',
      'image/gif': '.gif',
      'video/webm': '.webm',
      'font/ttf': '.ttf',
      'application/x-font-ttf': '.ttf',
      'font/otf': '.otf',
      'font/woff2': '.woff2'
    };
    return map[mime] || '';
  }

  function uploadAsset(id, { filename = 'layer.png', dataUrl = '', isPreview = false } = {}) {
    const dir = getDir(id);
    if (!fs.existsSync(path.join(dir, 'manifest.json'))) throw new Error('Custom overlay not found.');
    const { mime, buf: rawBuf } = decodeDataUrl(dataUrl);
    const ext = inferExtFromMimeOrName(mime, filename);
    if (!ext || !ASSET_EXT_MIME[ext]) {
      throw new Error('Unsupported file format. Allowed: PNG, WebP, JPG, SVG, GIF, WebM, TTF, OTF, WOFF2.');
    }
    if (!verifyMagicBytes(rawBuf, ext)) {
      throw new Error(`File content does not match a valid ${ext.toUpperCase()} file.`);
    }
    const buf = ext === '.svg' ? sanitizeSvgBuffer(rawBuf) : rawBuf;

    if (isPreview) {
      if (!['.png', '.webp', '.jpg'].includes(ext)) throw new Error('Preview must be PNG, WebP, or JPG.');
      const rel = `preview${ext}`;
      const fp = path.join(dir, rel);
      fs.writeFileSync(fp, buf);
      const cur = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
      cur.previewAsset = rel;
      cur.updatedAt = Date.now();
      writeJsonAtomic(path.join(dir, 'manifest.json'), sanitizeManifest(cur, id));
      return {
        ok: true,
        relPath: rel,
        url: `/media/custom-overlays/${encodeURIComponent(id)}/${rel}?v=${cur.updatedAt}`
      };
    }

    const isFont = ['.ttf', '.otf', '.woff2'].includes(ext);
    const sub = isFont ? 'fonts' : 'assets';
    const subDir = path.join(dir, sub);
    fs.mkdirSync(subDir, { recursive: true });
    let safeName = sanitizeAssetFilename(filename, ext);
    // Avoid accidental overwrite of another layer's different file unless explicitly same name? Add short suffix if needed?
    // Keeping clean name with unique stem when collision occurs preserves Photoshop/multi-layer names cleanly!
    const stem = safeName.slice(0, safeName.length - ext.length);
    const targetFp = path.join(subDir, safeName);
    if (fs.existsSync(targetFp)) {
      safeName = `${stem}_${crypto.randomBytes(2).toString('hex')}${ext}`;
    }
    fs.writeFileSync(path.join(subDir, safeName), buf);
    const relPath = `${sub}/${safeName}`;

    // If font, register automatically inside manifest.fonts[]
    if (isFont) {
      const cur = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
      const fam = stem.replace(/[_-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).slice(0, 48);
      cur.fonts = Array.isArray(cur.fonts) ? cur.fonts : [];
      if (!cur.fonts.some(f => f.file === relPath)) cur.fonts.push({ family: fam, file: relPath });
      writeJsonAtomic(path.join(dir, 'manifest.json'), sanitizeManifest(cur, id));
    }

    return {
      ok: true,
      relPath,
      kind: isFont ? 'font' : (ext === '.webm' ? 'video' : 'image'),
      ext,
      size: buf.length,
      url: `/media/custom-overlays/${encodeURIComponent(id)}/${relPath}`
    };
  }

  function deleteAsset(id, relPath) {
    const dir = getDir(id);
    const safeRel = sanitizeRelAssetPath(relPath);
    if (!safeRel) throw new Error('Invalid asset path.');
    const fp = path.resolve(dir, safeRel);
    if (!fp.startsWith(path.resolve(dir) + path.sep)) throw new Error('Unsafe asset path.');
    if (fs.existsSync(fp)) fs.unlinkSync(fp);
    return { ok: true, deleted: safeRel };
  }

  function resolveMediaFile(id, relPath) {
    if (!isCustomOverlayId(id)) return null;
    const safeRel = sanitizeRelAssetPath(relPath);
    if (!safeRel) return null;
    const dir = getDir(id);
    const fp = path.resolve(dir, safeRel);
    if (!fp.startsWith(path.resolve(dir) + path.sep)) return null;
    if (!fs.existsSync(fp) || !fs.statSync(fp).isFile()) return null;
    const ext = path.extname(fp).toLowerCase();
    const mime = ASSET_EXT_MIME[ext];
    if (!mime) return null;
    return { fp, mime, ext };
  }

  function exportPackZip(id) {
    const dir = getDir(id);
    const mfPath = path.join(dir, 'manifest.json');
    if (!fs.existsSync(mfPath)) throw new Error('Custom overlay not found.');
    const mf = sanitizeManifest(JSON.parse(fs.readFileSync(mfPath, 'utf8')), id);
    const entries = [
      { name: 'manifest.json', data: Buffer.from(JSON.stringify(mf, null, 2), 'utf8') }
    ];
    if (mf.previewAsset && fs.existsSync(path.join(dir, mf.previewAsset))) {
      entries.push({ name: mf.previewAsset, data: fs.readFileSync(path.join(dir, mf.previewAsset)) });
    }
    for (const sub of ['assets', 'fonts']) {
      const subDir = path.join(dir, sub);
      if (!fs.existsSync(subDir)) continue;
      for (const fn of fs.readdirSync(subDir)) {
        const ext = path.extname(fn).toLowerCase();
        if (!ASSET_EXT_MIME[ext]) continue;
        entries.push({ name: `${sub}/${fn}`, data: fs.readFileSync(path.join(subDir, fn)) });
      }
    }
    const zipBuf = buildZipBuffer(entries);
    const safeFile = `${slugify(mf.name, 40)}.fgcpack.zip`;
    return { filename: safeFile, buffer: zipBuf };
  }

  function importPackZip(zipBuf) {
    const entries = parseZipBuffer(zipBuf);
    // Allow either root-level manifest.json or single top-level folder (e.g. my_pack/manifest.json)
    let prefix = '';
    const mfEntry = entries.find(e => /(^|\/)manifest\.json$/i.test(e.name));
    if (!mfEntry) {
      throw new Error('ZIP does not contain a manifest.json file. Export a pack from Overlay Studio or Photoshop script first.');
    }
    const slashIdx = mfEntry.name.lastIndexOf('/');
    if (slashIdx >= 0) prefix = mfEntry.name.slice(0, slashIdx + 1);

    let rawManifest;
    try {
      rawManifest = JSON.parse(mfEntry.data.toString('utf8'));
    } catch {
      throw new Error('manifest.json inside ZIP is not valid JSON.');
    }

    const newId = generateUniqueId(rawManifest.name || 'Imported Overlay');
    const dir = getDir(newId);
    fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
    fs.mkdirSync(path.join(dir, 'fonts'), { recursive: true });

    const warnings = [];
    let importedAssets = 0;
    let importedFonts = 0;

    try {
      for (const entry of entries) {
        if (entry === mfEntry) continue;
        let rel = entry.name;
        if (prefix && rel.startsWith(prefix)) rel = rel.slice(prefix.length);
        if (!rel || rel === 'manifest.json') continue;

        const ext = path.extname(rel).toLowerCase();
        if (!ASSET_EXT_MIME[ext]) {
          warnings.push(`Skipped unsupported file: ${rel}`);
          continue;
        }
        const safeRel = sanitizeRelAssetPath(rel);
        if (!safeRel) {
          warnings.push(`Skipped unrecognized path: ${rel}`);
          continue;
        }
        if (!verifyMagicBytes(entry.data, ext)) {
          warnings.push(`Skipped invalid ${ext.toUpperCase()} signature: ${rel}`);
          continue;
        }
        const finalBuf = ext === '.svg' ? sanitizeSvgBuffer(entry.data) : entry.data;
        const outFp = path.join(dir, safeRel);
        fs.mkdirSync(path.dirname(outFp), { recursive: true });
        fs.writeFileSync(outFp, finalBuf);
        if (safeRel.startsWith('fonts/')) importedFonts++;
        else if (safeRel.startsWith('assets/')) importedAssets++;
      }

      const cleanManifest = sanitizeManifest({
        ...rawManifest,
        id: newId,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }, newId);
      writeJsonAtomic(path.join(dir, 'manifest.json'), cleanManifest);

      return {
        ok: true,
        overlay: readManifest(newId),
        report: {
          canvas: `${cleanManifest.canvas.width}x${cleanManifest.canvas.height}`,
          layers: cleanManifest.layers.length,
          assets: importedAssets,
          fonts: importedFonts,
          warnings
        }
      };
    } catch (err) {
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
      throw err;
    }
  }

  return {
    ROOT,
    list,
    get: readManifest,
    create,
    update,
    duplicate,
    remove,
    uploadAsset,
    deleteAsset,
    resolveMediaFile,
    exportPackZip,
    importPackZip
  };
}
