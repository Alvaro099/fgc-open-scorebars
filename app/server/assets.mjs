/**
 * FGC Open Scorebars — Multi-Game Character Asset & Cache Manager (0 dependencies)
 * Powered by the open community StreamHelperAssets repository (github.com/joaorb64/StreamHelperAssets).
 *
 * All downloaded character renders & metadata are cached locally inside data/assets/
 * (excluded from Git via .gitignore) so tournaments run 100% offline once cached.
 */

import fs from 'node:fs';
import path from 'node:path';

const RAW_BASE = 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main';

export const FEATURED_GAMES = [
  // Modern Majors & Headliners
  { id: 'tekken8',        name: 'Tekken 8',                                 defaultPack: 'full',   packs: ['full', 'vs_renders', 'costume_select'] },
  { id: 'sf6',            name: 'Street Fighter 6',                         defaultPack: 'full',   packs: ['full', 'versus_screen', 'art', 'comic', 'chibi', 'pixel_art'] },
  { id: 'ggst',           name: 'Guilty Gear -STRIVE-',                     defaultPack: 'full',   packs: ['full', 'chibi'] },
  { id: 'riotpl',         name: '2XKO',                                     defaultPack: 'full',   packs: ['full', 'lol'] },
  { id: 'ffcotw',         name: 'Fatal Fury: City of the Wolves',           defaultPack: 'full',   packs: ['full'] },
  { id: 'kofxv',          name: 'The King of Fighters XV',                  defaultPack: 'full',   packs: ['full'] },
  { id: 'gbvsr',          name: 'Granblue Fantasy Versus: Rising',          defaultPack: 'full',   packs: ['full'] },
  { id: 'uni2',           name: 'Under Night In-Birth II [Sys:Celes]',      defaultPack: 'full',   packs: ['full', 'chibi'] },
  { id: 'mk1',            name: 'Mortal Kombat 1',                          defaultPack: 'full',   packs: ['full', 'portrait', 'costume'] },
  { id: 'ssbu',           name: 'Super Smash Bros. Ultimate',               defaultPack: 'full',   packs: ['full', 'vs_renders', 'portrait', 'mural_art'] },
  { id: 'roa2',           name: 'Rivals of Aether II',                      defaultPack: 'full',   packs: ['full', 'art', 'costume', 'css', 'profile'] },
  { id: 'mtfs',           name: 'Marvel Tōkon: Fighting Souls',             defaultPack: 'full',   packs: ['full', 'costume', 'stand'] },
  { id: 'hxhnxi',         name: 'Hunter × Hunter: Nen × Impact',            defaultPack: 'full',   packs: ['full'] },
  { id: 'invs',           name: 'Invincible VS',                            defaultPack: 'full',   packs: ['full'] },
  { id: 'vf6',            name: 'Virtua Fighter Crossroads',                defaultPack: 'full',   packs: ['full'] },
  { id: 'altfg',          name: 'Avatar Legends: The Fighting Game',        defaultPack: 'full',   packs: ['full', 'art', 'support'] },
  // Beloved FGC Staples, Anime & Tag Fighters
  { id: 'sg',             name: 'Skullgirls: 2nd Encore+',                  defaultPack: 'full',   packs: ['full'] },
  { id: 'mbtl',           name: 'Melty Blood: Type Lumina',                 defaultPack: 'full',   packs: ['full', 'full_website', 'tsukihime'] },
  { id: 'bbcf',           name: 'BlazBlue: Central Fiction',                defaultPack: 'full',   packs: ['full'] },
  { id: 'bbtag',          name: 'BlazBlue Cross Tag Battle',                defaultPack: 'full',   packs: ['full'] },
  { id: 'dbfz',           name: 'Dragon Ball FighterZ',                     defaultPack: 'full',   packs: ['full'] },
  { id: 'umvc3',          name: 'Ultimate Marvel vs. Capcom 3',             defaultPack: 'full',   packs: ['full'] },
  { id: 'dnfduel',        name: 'DNF Duel',                                 defaultPack: 'full',   packs: ['full', 'mobile'] },
  { id: 'sc6',            name: 'SoulCalibur VI',                           defaultPack: 'full',   packs: ['full'] },
  { id: 'samsho2019',     name: 'Samurai Shodown (2019)',                   defaultPack: 'full',   packs: ['full'] },
  { id: 'killerinstinct', name: 'Killer Instinct (2013)',                   defaultPack: 'full',   packs: ['full'] },
  { id: 'p4au',           name: 'Persona 4 Arena Ultimax',                  defaultPack: 'full',   packs: ['full', 'top8'] },
  { id: 'doa6',           name: 'Dead or Alive 6',                          defaultPack: 'full',   packs: ['full'] },
  { id: 'pbrave',         name: 'Pocket Bravery',                           defaultPack: 'full',   packs: ['full', 'victory', 'defeat'] },
  { id: 'idols',          name: 'Idol Showdown: Next Fes',                  defaultPack: 'full',   packs: ['full', 'art'] },
  { id: 'prbftg',         name: 'Power Rangers: Battle for the Grid',       defaultPack: 'full',   packs: ['full'] },
  { id: 'bh',             name: 'Brawlhalla',                               defaultPack: 'full',   packs: ['full'] },
  // Legendary Retro & Classic Tournament Titles
  { id: 'sf3ts',          name: 'Street Fighter III: 3rd Strike',           defaultPack: 'full',   packs: ['full', 'full_new', 'portrait'] },
  { id: 'mvc2',           name: 'Marvel vs. Capcom 2',                      defaultPack: 'full',   packs: ['full'] },
  { id: 'ssf2x',          name: 'Super Street Fighter II Turbo',            defaultPack: 'full',   packs: ['full', 'hyper_full', 'remix_sprite'] },
  { id: 'usfiv',          name: 'Ultra Street Fighter IV',                  defaultPack: 'full',   packs: ['full'] },
  { id: 'ssbm',           name: 'Super Smash Bros. Melee',                  defaultPack: 'full',   packs: ['full', 'portrait'] },
  { id: 'kof02um',        name: 'The King of Fighters 2002: Unlimited Match', defaultPack: 'full', packs: ['full', 'full_win'] },
  { id: 'kof98umfe',      name: 'The King of Fighters \'98 UM Final Edition', defaultPack: 'mobile', packs: ['mobile'] },
  { id: 'kofxiii',        name: 'The King of Fighters XIII',                defaultPack: 'full',   packs: ['full', 'portrait'] },
  { id: 'garoumotw',      name: 'Garou: Mark of the Wolves',                defaultPack: 'full',   packs: ['full', 'portrait'] },
  { id: 'ggxrd2',         name: 'Guilty Gear Xrd REV 2',                    defaultPack: 'full',   packs: ['full'] },
  { id: 'ggxxacpr',       name: 'Guilty Gear XX Accent Core Plus R',        defaultPack: 'full',   packs: ['full'] },
  { id: 'vsav',           name: 'Vampire Savior',                           defaultPack: 'full',   packs: ['full', 'full_new', 'portrait'] },
  { id: 'mbaacc',         name: 'Melty Blood Actress Again Current Code',   defaultPack: 'full',   packs: ['full', 'banner'] },
  { id: 'tekken7',        name: 'Tekken 7',                                 defaultPack: 'full',   packs: ['full'] }
];

const FALLBACK_T8_ROSTER = [
  'Alisa', 'Anna', 'Armor King', 'Asuka', 'Azucena', 'Bryan Fury', 'Claudio', 'Clive',
  'Devil Jin', 'Dragunov', 'Eddy', 'Fahkumram', 'Feng', 'Heihachi', 'Hwoarang', 'Jack-8',
  'Jin Kazama', 'Jun Kazama', 'Kazuya Mishima', 'King', 'Kuma', 'Lars', 'Lee Chaolan',
  'Leo', 'Leroy', 'Lidia', 'Lili', 'Marshall Law', 'Nina Williams', 'Panda', 'Paul Phoenix',
  'Raven', 'Reina', 'Shaheen', 'Steve', 'Victor', 'Xiaoyu', 'Yoshimitsu', 'Zafina'
];

function safeSeg(s) {
  return String(s || '').replace(/[^a-zA-Z0-9._-]/g, '');
}

function norm(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function cleanDisplayNameFromFilename(rawName) {
  const base = String(rawName || '').replace(/^.*[\\/]/, '').replace(/\.[^.]+$/, '');
  let cleaned = base
    .replace(/^chara[_-]?\d+[_-]?/i, '')
    .replace(/^(render|portrait|full|art|char|fighter|splash|img)[_-]+/i, '')
    .replace(/^\d{1,3}[_\s.-]+(?=[a-zA-Z])/, '')
    .replace(/[_-]+(0?\d|render|portrait|full|art|splash|vs|hd|4k|cutout|transparent)$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) cleaned = base.replace(/[_-]+/g, ' ').trim() || 'Character';
  // Preserve already-mixed casing (e.g. "KOF XV", "A.K.I."), otherwise Title Case
  if (cleaned === cleaned.toLowerCase() || cleaned === cleaned.toUpperCase()) {
    cleaned = cleaned.toLowerCase().replace(/\b([a-z])/g, (_, ch) => ch.toUpperCase());
  }
  return cleaned.slice(0, 60);
}

function isCustomPackId(id) {
  return /^custom_[a-z0-9_-]{1,64}$/i.test(String(id || '').trim());
}

export function createAssetManager(dataDir) {
  const ASSETS_DIR = path.join(dataDir, 'assets');
  const AVATARS_DIR = path.join(dataDir, 'avatars');
  const BRANDING_DIR = path.join(dataDir, 'branding');
  const CUSTOM_CHAR_DIR = path.join(ASSETS_DIR, '_custom');
  const CUSTOM_CHAR_MANIFEST = path.join(CUSTOM_CHAR_DIR, 'manifest.json');
  const CUSTOM_PACKS_DIR = path.join(ASSETS_DIR, '_custom_packs');
  const CUSTOM_PACKS_INDEX = path.join(CUSTOM_PACKS_DIR, 'packs.json');
  const VS_CUSTOM_DIR = path.join(ASSETS_DIR, '_vs_custom');
  const CASTERS_ART_DIR = path.join(ASSETS_DIR, '_casters_art');
  const INDEX_CACHE_FILE = path.join(ASSETS_DIR, 'catalog_index.json');

  for (const d of [ASSETS_DIR, AVATARS_DIR, BRANDING_DIR, CUSTOM_CHAR_DIR, CUSTOM_PACKS_DIR, VS_CUSTOM_DIR, CASTERS_ART_DIR]) {
    fs.mkdirSync(d, { recursive: true });
  }

  const memConfigCache = new Map();
  const inFlightRenders = new Map();
  const packPadHint = new Map();
  let remoteCatalogCache = null;

  const downloadJob = {
    running: false,
    game: '',
    pack: '',
    done: 0,
    total: 0,
    cached: 0,
    failed: 0,
    currentChar: '',
    error: ''
  };

  function readJsonFile(fp) {
    try {
      if (fs.existsSync(fp)) return JSON.parse(fs.readFileSync(fp, 'utf8'));
    } catch {}
    return null;
  }

  function writeJsonAtomic(fp, obj) {
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    const tmp = `${fp}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
    fs.renameSync(tmp, fp);
  }

  async function fetchRemoteJson(relPath, localCachePath, maxAgeMs = 12 * 3600 * 1000) {
    const cached = readJsonFile(localCachePath);
    if (cached && cached._fetchedAt && (Date.now() - cached._fetchedAt) < maxAgeMs) {
      return cached;
    }
    try {
      const res = await fetch(`${RAW_BASE}/${relPath}`, {
        headers: { 'User-Agent': 'FGC-Open-Scorebars/1.1' },
        signal: AbortSignal.timeout(10000)
      });
      if (!res.ok) {
        if (cached) return cached;
        throw new Error(`Asset config HTTP ${res.status} for ${relPath}`);
      }
      const data = await res.json();
      data._fetchedAt = Date.now();
      writeJsonAtomic(localCachePath, data);
      return data;
    } catch (err) {
      if (cached) return cached;
      throw err;
    }
  }

  async function getFullRemoteIndex(forceRefresh = false) {
    if (remoteCatalogCache && !forceRefresh) return remoteCatalogCache;
    try {
      const idx = await fetchRemoteJson('assets.json', INDEX_CACHE_FILE, forceRefresh ? 0 : 24 * 3600 * 1000);
      remoteCatalogCache = idx;
      return idx;
    } catch {
      return remoteCatalogCache || readJsonFile(INDEX_CACHE_FILE) || null;
    }
  }

  function countCachedPngs(gameId, packId) {
    const dir = path.join(ASSETS_DIR, safeSeg(gameId), safeSeg(packId));
    try {
      if (!fs.existsSync(dir)) return 0;
      return fs.readdirSync(dir).filter(f => /\.(png|webp|jpg|jpeg)$/i.test(f)).length;
    } catch {
      return 0;
    }
  }

  const ALLOWED_CHAR_EXTS = ['.png', '.webp', '.jpg', '.jpeg', '.svg'];

  function readCustomCharManifest() {
    const raw = readJsonFile(CUSTOM_CHAR_MANIFEST);
    const entries = (raw && raw.entries && typeof raw.entries === 'object') ? { ...raw.entries } : {};
    let changed = false;
    // Drop entries whose backing file no longer exists
    for (const [key, item] of Object.entries(entries)) {
      const fp = item?.filename ? path.join(CUSTOM_CHAR_DIR, path.basename(item.filename)) : '';
      if (!fp || !fs.existsSync(fp)) {
        delete entries[key];
        changed = true;
      }
    }
    // Reconcile any legacy/orphan <game>__<slug>.<ext> files on disk
    try {
      for (const de of fs.readdirSync(CUSTOM_CHAR_DIR, { withFileTypes: true })) {
        if (!de.isFile()) continue;
        const fname = de.name;
        if (fname.startsWith('.') || fname.endsWith('.json') || fname.endsWith('.tmp')) continue;
        const ext = path.extname(fname).toLowerCase();
        if (!ALLOWED_CHAR_EXTS.includes(ext)) continue;
        const stem = fname.slice(0, -ext.length);
        const sepIdx = stem.indexOf('__');
        if (sepIdx <= 0) continue;
        const gameId = safeSeg(stem.slice(0, sepIdx));
        const slug = safeSeg(stem.slice(sepIdx + 2));
        if (!gameId || !slug) continue;
        const key = `${gameId}__${slug}`;
        if (!entries[key]) {
          let mtime = Date.now();
          try { mtime = Math.round(fs.statSync(path.join(CUSTOM_CHAR_DIR, fname)).mtimeMs); } catch {}
          entries[key] = {
            game: gameId,
            slug,
            name: cleanDisplayNameFromFilename(slug),
            filename: fname,
            updatedAt: mtime
          };
          changed = true;
        }
      }
    } catch {}
    if (changed) {
      try { writeJsonAtomic(CUSTOM_CHAR_MANIFEST, { entries }); } catch {}
    }
    return entries;
  }

  function writeCustomCharManifest(entries) {
    writeJsonAtomic(CUSTOM_CHAR_MANIFEST, { entries });
  }

  function listCustomCharsForGame(gameId) {
    const g = safeSeg(gameId || 'tekken8');
    const entries = readCustomCharManifest();
    return Object.values(entries)
      .filter(e => e && e.game === g && e.filename)
      .map(e => ({
        game: e.game,
        slug: e.slug,
        name: e.name || cleanDisplayNameFromFilename(e.slug),
        filename: e.filename,
        url: `/media/custom/${encodeURIComponent(e.filename)}?v=${e.updatedAt || 1}`,
        updatedAt: e.updatedAt || 0
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  function deleteCustomCharacter(gameId, charQuery) {
    const g = safeSeg(gameId || 'tekken8');
    const slug = norm(charQuery || '').replace(/\s+/g, '_');
    if (!g || !slug) throw new Error('Missing game or character name.');
    const entries = readCustomCharManifest();
    const key = `${g}__${slug}`;
    let removed = false;
    if (entries[key]?.filename) {
      const fp = path.join(CUSTOM_CHAR_DIR, path.basename(entries[key].filename));
      if (fs.existsSync(fp)) { fs.unlinkSync(fp); removed = true; }
      delete entries[key];
    }
    for (const ext of ALLOWED_CHAR_EXTS) {
      const fp = path.join(CUSTOM_CHAR_DIR, `${key}${ext}`);
      if (fs.existsSync(fp)) { fs.unlinkSync(fp); removed = true; }
    }
    writeCustomCharManifest(entries);
    return { ok: true, removed, game: g, slug };
  }

  function readCustomPacksIndex() {
    const raw = readJsonFile(CUSTOM_PACKS_INDEX);
    const packs = (raw && raw.packs && typeof raw.packs === 'object') ? { ...raw.packs } : {};
    let changed = false;
    for (const [id, pack] of Object.entries(packs)) {
      if (!isCustomPackId(id) || !pack || typeof pack !== 'object') {
        delete packs[id];
        changed = true;
        continue;
      }
      const pDir = path.join(CUSTOM_PACKS_DIR, id);
      const chars = (pack.characters && typeof pack.characters === 'object') ? { ...pack.characters } : {};
      for (const [slug, ch] of Object.entries(chars)) {
        const fp = ch?.filename ? path.join(pDir, path.basename(ch.filename)) : '';
        if (!fp || !fs.existsSync(fp)) {
          delete chars[slug];
          changed = true;
        }
      }
      // Also pick up any files dropped directly inside the pack folder on disk
      if (fs.existsSync(pDir)) {
        try {
          for (const de of fs.readdirSync(pDir, { withFileTypes: true })) {
            if (!de.isFile()) continue;
            const fname = de.name;
            if (fname.startsWith('.') || fname.endsWith('.tmp') || fname.endsWith('.json')) continue;
            const ext = path.extname(fname).toLowerCase();
            if (!ALLOWED_CHAR_EXTS.includes(ext)) continue;
            const stem = fname.slice(0, -ext.length);
            const slug = norm(stem).replace(/\s+/g, '_');
            if (!slug) continue;
            const alreadyByFile = Object.values(chars).some(c => c?.filename === fname);
            if (!chars[slug] && !alreadyByFile) {
              let mtime = Date.now();
              try { mtime = Math.round(fs.statSync(path.join(pDir, fname)).mtimeMs); } catch {}
              chars[slug] = {
                slug,
                name: cleanDisplayNameFromFilename(fname),
                filename: fname,
                updatedAt: mtime
              };
              changed = true;
            }
          }
        } catch {}
      }
      packs[id] = {
        id,
        name: String(pack.name || id).trim() || id,
        description: String(pack.description || '').trim(),
        createdAt: Number(pack.createdAt) || Date.now(),
        updatedAt: Number(pack.updatedAt) || Date.now(),
        characters: chars
      };
    }
    if (changed) {
      try { writeJsonAtomic(CUSTOM_PACKS_INDEX, { packs }); } catch {}
    }
    return packs;
  }

  function writeCustomPacksIndex(packs) {
    writeJsonAtomic(CUSTOM_PACKS_INDEX, { packs });
  }

  function listCustomPacks() {
    const packs = readCustomPacksIndex();
    return Object.values(packs)
      .map(p => {
        const chars = Object.values(p.characters || {}).sort((a, b) => a.name.localeCompare(b.name));
        return {
          id: p.id,
          name: p.name,
          description: p.description || '',
          isCustomPack: true,
          featured: true,
          defaultPack: 'custom',
          charCount: chars.length,
          previewUrls: chars.slice(0, 4).map(c => `/api/assets/render?game=${encodeURIComponent(p.id)}&pack=custom&char=${encodeURIComponent(c.name)}&v=${c.updatedAt || 1}`),
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
          packs: [{ id: 'custom', name: 'Custom Pack', cachedCount: chars.length }]
        };
      })
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  function createCustomPack({ name, description = '' }) {
    const cleanName = String(name || '').trim().slice(0, 64);
    if (!cleanName) throw new Error('Please enter a name for the Custom Pack.');
    const packs = readCustomPacksIndex();
    const baseSlug = (norm(cleanName).replace(/\s+/g, '_') || 'pack').slice(0, 42);
    let id = `custom_${baseSlug}`;
    let n = 2;
    while (packs[id]) {
      id = `custom_${baseSlug}_${n++}`;
    }
    const pDir = path.join(CUSTOM_PACKS_DIR, id);
    fs.mkdirSync(pDir, { recursive: true });
    const now = Date.now();
    packs[id] = {
      id,
      name: cleanName,
      description: String(description || '').trim().slice(0, 140),
      createdAt: now,
      updatedAt: now,
      characters: {}
    };
    writeCustomPacksIndex(packs);
    return listCustomPacks().find(p => p.id === id);
  }

  function renameCustomPack({ id, name, description }) {
    const pid = safeSeg(id);
    if (!isCustomPackId(pid)) throw new Error('Invalid Custom Pack ID.');
    const packs = readCustomPacksIndex();
    if (!packs[pid]) throw new Error('Custom Pack not found.');
    const cleanName = String(name || '').trim().slice(0, 64);
    if (!cleanName) throw new Error('Pack name cannot be empty.');
    packs[pid].name = cleanName;
    if (description !== undefined) {
      packs[pid].description = String(description || '').trim().slice(0, 140);
    }
    packs[pid].updatedAt = Date.now();
    writeCustomPacksIndex(packs);
    return listCustomPacks().find(p => p.id === pid);
  }

  function deleteCustomPack(id) {
    const pid = safeSeg(id);
    if (!isCustomPackId(pid)) throw new Error('Invalid Custom Pack ID.');
    const packs = readCustomPacksIndex();
    if (!packs[pid]) throw new Error('Custom Pack not found.');
    const resolvedBase = path.resolve(CUSTOM_PACKS_DIR);
    const pDir = path.resolve(resolvedBase, pid);
    if (pDir.startsWith(resolvedBase + path.sep) && fs.existsSync(pDir)) {
      fs.rmSync(pDir, { recursive: true, force: true });
    }
    delete packs[pid];
    writeCustomPacksIndex(packs);
    return { ok: true, deletedId: pid };
  }

  function decodeAndValidateImageDataUrl(dataUrl) {
    const m = String(dataUrl || '').match(/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,(.+)$/i);
    if (!m) throw new Error('Invalid image format. Please upload PNG, JPG, WebP, or SVG.');
    const rawExt = m[1].toLowerCase();
    const ext = rawExt === 'jpeg' ? '.jpg' : rawExt === 'svg+xml' ? '.svg' : `.${rawExt}`;
    let buf = Buffer.from(m[2], 'base64');
    if (buf.length < 12) throw new Error('Image file is empty or corrupted.');
    const maxBytes = kind === 'casters-art' ? 12 * 1024 * 1024 : 6 * 1024 * 1024;
    if (buf.length > maxBytes) throw new Error(`Image exceeds ${Math.round(maxBytes / (1024 * 1024))} MB limit.`);
    if (!verifyImageMagic(buf, ext)) {
      throw new Error(`File signature does not match a valid ${ext.toUpperCase()} image.`);
    }
    if (ext === '.svg') buf = sanitizeSvgBuffer(buf);
    return { ext, buf };
  }

  function saveCharacterToCustomPack({ packId, name, dataUrl, overwrite = true }) {
    const pid = safeSeg(packId);
    if (!isCustomPackId(pid)) throw new Error('Invalid Custom Pack ID.');
    const packs = readCustomPacksIndex();
    const pack = packs[pid];
    if (!pack) throw new Error('Custom Pack not found.');
    const cleanName = String(name || '').trim().slice(0, 64);
    const slug = norm(cleanName).replace(/\s+/g, '_').slice(0, 56);
    if (!slug) throw new Error('Character name is required.');
    if (!overwrite && pack.characters?.[slug]) {
      return { ok: true, skipped: true, slug, name: pack.characters[slug].name };
    }
    const { ext, buf } = decodeAndValidateImageDataUrl(dataUrl);
    const pDir = path.join(CUSTOM_PACKS_DIR, pid);
    fs.mkdirSync(pDir, { recursive: true });
    for (const oldExt of ALLOWED_CHAR_EXTS) {
      const oldFp = path.join(pDir, `${slug}${oldExt}`);
      if (fs.existsSync(oldFp)) { try { fs.unlinkSync(oldFp); } catch {} }
    }
    const fname = `${slug}${ext}`;
    const fp = path.join(pDir, fname);
    const tmp = `${fp}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, buf);
    fs.renameSync(tmp, fp);
    const now = Date.now();
    pack.characters[slug] = { slug, name: cleanName, filename: fname, updatedAt: now };
    pack.updatedAt = now;
    writeCustomPacksIndex(packs);
    return {
      ok: true,
      skipped: false,
      slug,
      name: cleanName,
      filename: fname,
      url: `/api/assets/render?game=${encodeURIComponent(pid)}&pack=custom&char=${encodeURIComponent(cleanName)}&v=${now}`
    };
  }

  function deleteCustomPackCharacter(packId, charQuery) {
    const pid = safeSeg(packId);
    if (!isCustomPackId(pid)) throw new Error('Invalid Custom Pack ID.');
    const packs = readCustomPacksIndex();
    const pack = packs[pid];
    if (!pack) throw new Error('Custom Pack not found.');
    const slug = norm(charQuery || '').replace(/\s+/g, '_');
    if (!slug) throw new Error('Character name is required.');
    const entry = pack.characters[slug] || Object.values(pack.characters).find(c => c.slug === charQuery || norm(c.name) === norm(charQuery));
    const targetSlug = entry?.slug || slug;
    const pDir = path.join(CUSTOM_PACKS_DIR, pid);
    if (entry?.filename) {
      const fp = path.join(pDir, path.basename(entry.filename));
      if (fs.existsSync(fp)) { try { fs.unlinkSync(fp); } catch {} }
    }
    for (const ext of ALLOWED_CHAR_EXTS) {
      const fp = path.join(pDir, `${targetSlug}${ext}`);
      if (fs.existsSync(fp)) { try { fs.unlinkSync(fp); } catch {} }
    }
    delete pack.characters[targetSlug];
    pack.updatedAt = Date.now();
    writeCustomPacksIndex(packs);
    return { ok: true, packId: pid, slug: targetSlug };
  }

  function bulkImportCharacters({ targetType = 'custom-pack', game = 'tekken8', packId = '', newPackName = '', newPackDescription = '', overwrite = true, items = [] }) {
    if (!Array.isArray(items) || !items.length) {
      throw new Error('No image files provided for import.');
    }
    let resolvedPackId = safeSeg(packId);
    let resolvedGame = safeSeg(game || 'tekken8');

    if (targetType === 'new-pack' || (newPackName && !resolvedPackId)) {
      const created = createCustomPack({ name: newPackName || 'Custom Pack', description: newPackDescription || '' });
      resolvedPackId = created.id;
      resolvedGame = created.id;
      targetType = 'custom-pack';
    } else if (targetType === 'custom-pack' || isCustomPackId(resolvedPackId) || isCustomPackId(resolvedGame)) {
      resolvedPackId = isCustomPackId(resolvedPackId) ? resolvedPackId : resolvedGame;
      resolvedGame = resolvedPackId;
      targetType = 'custom-pack';
    }

    let imported = 0;
    let skipped = 0;
    const failed = [];
    const savedNames = [];

    for (const item of items) {
      const rawName = String(item?.name || '').trim() || cleanDisplayNameFromFilename(item?.filename || '');
      try {
        if (targetType === 'custom-pack') {
          const out = saveCharacterToCustomPack({
            packId: resolvedPackId,
            name: rawName,
            dataUrl: item?.dataUrl,
            overwrite: overwrite !== false
          });
          if (out.skipped) skipped++;
          else { imported++; savedNames.push(out.name); }
        } else {
          const slug = norm(rawName).replace(/\s+/g, '_');
          if (!slug) throw new Error('Empty character name');
          if (overwrite === false && getCustomCharFile(resolvedGame, rawName)) {
            skipped++;
            continue;
          }
          saveUploadedImage({ kind: 'character', name: rawName, dataUrl: item?.dataUrl, game: resolvedGame });
          imported++;
          savedNames.push(rawName);
        }
      } catch (err) {
        failed.push({ name: rawName || item?.filename || 'file', error: err.message });
      }
    }

    return {
      ok: true,
      targetType,
      targetGame: resolvedGame,
      packId: targetType === 'custom-pack' ? resolvedPackId : '',
      imported,
      skipped,
      failed,
      savedNames
    };
  }

  async function listGames(includeAll = true, forceRefresh = false) {
    const idx = await getFullRemoteIndex(forceRefresh);
    const featuredIds = new Set(FEATURED_GAMES.map(g => g.id));
    const customPacks = listCustomPacks();

    const EXCLUDED_PACKS = new Set(['base_files', 'stage_icon', 'stage_bg', 'variant_icon', 'webm', 'video']);
    const buildGameInfo = (id, fallbackName, fallbackPacks) => {
      const remote = idx?.[id];
      const packsObj = remote?.assets || {};
      const packKeys = Object.keys(packsObj).filter(p => !EXCLUDED_PACKS.has(p));
      const packs = packKeys.length ? packKeys : (fallbackPacks || ['full']);
      const defaultPack = packs.includes('full') ? 'full' : packs[0] || 'full';
      const cachedCounts = {};
      for (const p of packs) cachedCounts[p] = countCachedPngs(id, p);
      return {
        id,
        name: remote?.name || fallbackName || id.toUpperCase(),
        featured: featuredIds.has(id),
        defaultPack,
        packs: packs.map(p => ({
          id: p,
          name: packsObj[p]?.name || p.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
          cachedCount: cachedCounts[p] || 0
        }))
      };
    };

    const featured = FEATURED_GAMES.map(g => buildGameInfo(g.id, g.name, g.packs));
    if (!includeAll || !idx) {
      return {
        customPacks,
        featured,
        totalCatalogGames: (idx ? Object.keys(idx).filter(k => !k.startsWith('_')).length : featured.length) + customPacks.length,
        all: [...customPacks, ...featured]
      };
    }

    const others = [];
    for (const key of Object.keys(idx)) {
      if (key.startsWith('_') || featuredIds.has(key)) continue;
      const g = idx[key];
      const packsObj = g?.assets || {};
      const packKeys = Object.keys(packsObj).filter(p => !EXCLUDED_PACKS.has(p));
      if (!packKeys.length) continue;
      others.push(buildGameInfo(key, g.name || key, packKeys));
    }
    others.sort((a, b) => a.name.localeCompare(b.name));
    return {
      customPacks,
      featured,
      totalCatalogGames: customPacks.length + featured.length + others.length,
      all: [...customPacks, ...featured, ...others]
    };
  }

  async function getGameConfigs(gameId, packId = 'full') {
    const g = safeSeg(gameId || 'tekken8');
    const p = safeSeg(packId || 'full');
    const memKey = `${g}/${p}`;
    if (memConfigCache.has(memKey)) return memConfigCache.get(memKey);

    const baseFile = path.join(ASSETS_DIR, g, 'base_config.json');
    const packFile = path.join(ASSETS_DIR, g, `${p}_config.json`);

    const [baseCfg, packCfg] = await Promise.all([
      fetchRemoteJson(`games/${g}/base_files/config.json`, baseFile),
      fetchRemoteJson(`games/${g}/${p}/config.json`, packFile)
    ]);

    const result = { game: g, pack: p, baseCfg, packCfg };
    memConfigCache.set(memKey, result);
    return result;
  }

  /**
   * Generates ordered candidate filenames for StreamHelperAssets packs.
   * Handles both single-digit (`_0.png`, Tekken/SF6/GGST/MK1/etc.) and 2-digit zero-padded
   * (`_00.png`, Super Smash Bros. Ultimate & other Smash/platform titles), plus no-skin & WebP fallbacks.
   */
  function buildCharFilenameCandidates(gameId, packId, packCfg, codename, skinIdx = 0) {
    const prefix = packCfg?.prefix || '';
    const postfix = packCfg?.postfix || '';
    const raw1 = `${prefix}${codename}${postfix}${skinIdx}.png`;
    const pad2 = `${prefix}${codename}${postfix}${String(skinIdx).padStart(2, '0')}.png`;
    const hintKey = `${gameId}/${packId}`;
    const preferPad2 =
      packPadHint.get(hintKey) === '2' ||
      (packPadHint.get(hintKey) !== '1' && (gameId === 'ssbu' || /^chara_/i.test(prefix)));

    const list = [];
    const pushUnique = (fn) => { if (fn && !list.includes(fn)) list.push(fn); };
    if (preferPad2) {
      pushUnique(pad2);
      pushUnique(raw1);
    } else {
      pushUnique(raw1);
      pushUnique(pad2);
    }
    if (skinIdx === 0) {
      pushUnique(`${prefix}${codename}.png`);
      pushUnique(preferPad2
        ? `${prefix}${codename}${postfix}${String(skinIdx).padStart(2, '0')}.webp`
        : `${prefix}${codename}${postfix}${skinIdx}.webp`);
    }
    return { candidates: list, pad2, raw1 };
  }

  function findCachedCharFile(packDir, candidates) {
    for (const fn of candidates) {
      const lp = path.join(packDir, fn);
      if (fs.existsSync(lp)) {
        try {
          if (fs.statSync(lp).size > 200) return { filename: fn, localPath: lp };
        } catch {}
      }
    }
    return null;
  }

  function getCustomCharFile(gameId, charName) {
    const g = safeSeg(gameId || 'tekken8');
    const slug = norm(charName).replace(/\s+/g, '_');
    if (!g || !slug) return null;
    const key = `${g}__${slug}`;
    for (const ext of ALLOWED_CHAR_EXTS) {
      const fp = path.join(CUSTOM_CHAR_DIR, `${key}${ext}`);
      if (fs.existsSync(fp)) return fp;
    }
    return null;
  }

  function matchCustomPackCharacter(pack, queryName) {
    const chars = Object.values(pack?.characters || {});
    const q = norm(queryName);
    if (!q || !chars.length) return null;
    for (const c of chars) {
      if (norm(c.name) === q || norm(c.slug) === q) return c;
    }
    for (const c of chars) {
      const cn = norm(c.name);
      if (cn && (cn.includes(q) || q.includes(cn))) return c;
    }
    return null;
  }

  function matchCharacterEntry(baseCfg, queryName) {
    const map = baseCfg?.character_to_codename || {};
    const q = norm(queryName);
    if (!q) return null;

    // 1. Exact full name / smashgg_name / codename match
    for (const [displayName, meta] of Object.entries(map)) {
      if (displayName.toLowerCase() === 'random') continue;
      if (
        norm(displayName) === q ||
        norm(meta?.smashgg_name) === q ||
        norm(meta?.codename) === q ||
        norm(meta?.en_name) === q
      ) {
        return { displayName, ...meta };
      }
    }
    // 2. Clean prefix / word match (e.g., "Bryan Fury" <-> "Bryan", "Xiao" <-> "Ling Xiaoyu")
    for (const [displayName, meta] of Object.entries(map)) {
      if (displayName.toLowerCase() === 'random') continue;
      const dn = norm(displayName);
      const sn = norm(meta?.smashgg_name || '');
      if (dn.includes(q) || q.includes(dn) || (sn && (sn.includes(q) || q.includes(sn)))) {
        return { displayName, ...meta };
      }
    }
    return null;
  }

  async function getRoster(gameId = 'tekken8', packId = 'full') {
    const g = safeSeg(gameId || 'tekken8');
    const p = safeSeg(packId || 'full');

    // Custom Pack roster (100% local offline)
    if (isCustomPackId(g)) {
      const packs = readCustomPacksIndex();
      const pack = packs[g];
      if (!pack) throw new Error(`Custom Pack not found: ${g}`);
      const characters = Object.values(pack.characters || {})
        .map(c => ({
          name: c.name,
          shortName: c.name,
          codename: c.slug,
          filename: c.filename,
          cached: true,
          custom: true,
          customOnly: true,
          hasAsset: true,
          thumbUrl: `/api/assets/render?game=${encodeURIComponent(g)}&pack=custom&char=${encodeURIComponent(c.name)}&v=${c.updatedAt || 1}`,
          updatedAt: c.updatedAt || 0,
          eyesight: null,
          size: null,
          rescale: 1
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
      return {
        game: g,
        gameName: pack.name,
        description: pack.description || '',
        pack: 'custom',
        packName: 'Custom Pack',
        isCustomPack: true,
        credits: 'Local Custom Pack',
        total: characters.length,
        cachedCount: characters.length,
        customCount: characters.length,
        characters
      };
    }

    const customCharsForGame = listCustomCharsForGame(g);
    const customBySlug = new Map(customCharsForGame.map(c => [c.slug, c]));

    const appendExtraCustomChars = (characters) => {
      const seenSlugs = new Set(characters.map(c => norm(c.name).replace(/\s+/g, '_')));
      for (const cc of customCharsForGame) {
        if (seenSlugs.has(cc.slug)) continue;
        seenSlugs.add(cc.slug);
        characters.push({
          name: cc.name,
          shortName: cc.name,
          codename: cc.slug,
          filename: cc.filename,
          cached: true,
          custom: true,
          customOnly: true,
          hasAsset: true,
          thumbUrl: cc.url,
          updatedAt: cc.updatedAt,
          eyesight: null,
          size: null,
          rescale: 1
        });
      }
    };

    try {
      const { baseCfg, packCfg } = await getGameConfigs(g, p);
      const packDir = path.join(ASSETS_DIR, g, p);
      const map = baseCfg.character_to_codename || {};
      const characters = [];

      for (const [displayName, meta] of Object.entries(map)) {
        if (displayName.toLowerCase() === 'random') continue;
        const codename = meta?.codename;
        if (!codename) continue;
        const { candidates, pad2, raw1 } = buildCharFilenameCandidates(g, p, packCfg, codename, 0);
        const hit = findCachedCharFile(packDir, candidates);
        if (hit && !packPadHint.has(`${g}/${p}`)) {
          if (hit.filename === pad2 && pad2 !== raw1) packPadHint.set(`${g}/${p}`, '2');
          else if (hit.filename === raw1) packPadHint.set(`${g}/${p}`, '1');
        }
        const filename = hit ? hit.filename : candidates[0];
        const customFile = getCustomCharFile(g, displayName);
        const customMeta = customBySlug.get(norm(displayName).replace(/\s+/g, '_')) || null;
        const eye = packCfg?.eyesights?.[codename]?.['0'] || packCfg?.eyesights?.[codename] || null;
        const size = packCfg?.image_sizes?.[codename]?.['0'] || packCfg?.image_sizes?.[codename] || null;
        const rescale = packCfg?.rescaling_factor?.[codename]?.['0'] || 1;
        const hasPackMeta = Boolean(
          (packCfg?.eyesights && Object.keys(packCfg.eyesights).length) ||
          (packCfg?.image_sizes && Object.keys(packCfg.image_sizes).length)
        );
        const hasAsset = Boolean(customFile) || Boolean(hit) || !hasPackMeta || Boolean(eye) || Boolean(size);
        characters.push({
          name: displayName,
          shortName: meta?.smashgg_name || displayName,
          codename,
          filename,
          cached: Boolean(customFile) || Boolean(hit),
          custom: Boolean(customFile),
          customOnly: false,
          thumbUrl: customMeta ? customMeta.url : '',
          updatedAt: customMeta?.updatedAt || 0,
          hasAsset,
          eyesight: eye,
          size,
          rescale
        });
      }
      appendExtraCustomChars(characters);
      characters.sort((a, b) => a.name.localeCompare(b.name));
      const cachedCount = characters.filter(c => c.cached).length;
      const customCount = characters.filter(c => c.custom).length;
      return {
        game: g,
        gameName: baseCfg.name || g.toUpperCase(),
        pack: p,
        packName: packCfg.name || p,
        isCustomPack: false,
        credits: packCfg.credits || 'StreamHelperAssets Community',
        total: characters.length,
        cachedCount,
        customCount,
        characters
      };
    } catch (err) {
      // Offline fallback for Tekken 8 if never fetched yet
      if (g === 'tekken8') {
        const characters = FALLBACK_T8_ROSTER.map(name => {
          const cf = getCustomCharFile('tekken8', name);
          const cm = customBySlug.get(norm(name).replace(/\s+/g, '_')) || null;
          return {
            name, shortName: name, codename: norm(name),
            cached: Boolean(cf), custom: Boolean(cf), customOnly: false,
            thumbUrl: cm ? cm.url : '', updatedAt: cm?.updatedAt || 0,
            hasAsset: true, eyesight: null, size: null, rescale: 1
          };
        });
        appendExtraCustomChars(characters);
        characters.sort((a, b) => a.name.localeCompare(b.name));
        return {
          game: 'tekken8',
          gameName: 'Tekken 8',
          pack: p,
          packName: p,
          isCustomPack: false,
          offlineFallback: true,
          error: err.message,
          total: characters.length,
          cachedCount: characters.filter(c => c.cached).length,
          customCount: characters.filter(c => c.custom).length,
          characters
        };
      }
      throw err;
    }
  }

  /**
   * Resolves a character render PNG on disk; if not cached yet, fetches it on demand
   * from StreamHelperAssets and caches it atomically under data/assets/<game>/<pack>/.
   */
  async function ensureCharacterRender(gameId, packId, charQuery, skinIdx = 0) {
    const g = safeSeg(gameId || 'tekken8');
    const p = safeSeg(packId || 'full');

    // 0. Custom Pack direct local resolution (100% offline)
    if (isCustomPackId(g)) {
      const packs = readCustomPacksIndex();
      const pack = packs[g];
      if (!pack) return null;
      const hit = matchCustomPackCharacter(pack, charQuery);
      if (!hit?.filename) return null;
      const resolvedBase = path.resolve(CUSTOM_PACKS_DIR, g);
      const fp = path.resolve(resolvedBase, path.basename(hit.filename));
      if (!fp.startsWith(resolvedBase + path.sep) || !fs.existsSync(fp)) return null;
      return {
        filePath: fp,
        custom: true,
        codename: hit.slug,
        displayName: hit.name
      };
    }

    // 1. Check custom user-uploaded PNG first (exact slug or manifest match)
    const customFile = getCustomCharFile(g, charQuery);
    if (customFile) {
      return { filePath: customFile, custom: true };
    }
    const qNorm = norm(charQuery);
    if (qNorm) {
      const customList = listCustomCharsForGame(g);
      const mCustom = customList.find(c => norm(c.name) === qNorm || norm(c.slug) === qNorm);
      if (mCustom?.filename) {
        const fp = path.join(CUSTOM_CHAR_DIR, path.basename(mCustom.filename));
        if (fs.existsSync(fp)) return { filePath: fp, custom: true, displayName: mCustom.name };
      }
    }

    const { baseCfg, packCfg } = await getGameConfigs(g, p);
    const matched = matchCharacterEntry(baseCfg, charQuery);
    if (!matched?.codename) return null;

    // Also check custom upload keyed by canonical displayName
    const customCanon = getCustomCharFile(g, matched.displayName);
    if (customCanon) return { filePath: customCanon, custom: true };

    const { candidates, pad2, raw1 } = buildCharFilenameCandidates(g, p, packCfg, matched.codename, skinIdx);
    const packDir = path.join(ASSETS_DIR, g, p);
    fs.mkdirSync(packDir, { recursive: true });

    const cachedHit = findCachedCharFile(packDir, candidates);
    if (cachedHit) {
      return {
        filePath: cachedHit.localPath,
        codename: matched.codename,
        displayName: matched.displayName,
        eyesight: packCfg?.eyesights?.[matched.codename]?.[String(skinIdx)] || null,
        size: packCfg?.image_sizes?.[matched.codename]?.[String(skinIdx)] || null
      };
    }

    // Download from StreamHelperAssets raw CDN and cache atomically (coalesce concurrent requests)
    const flightKey = `${g}/${p}/${matched.codename}/${skinIdx}`;
    if (inFlightRenders.has(flightKey)) {
      return inFlightRenders.get(flightKey);
    }
    const task = (async () => {
      for (const filename of candidates) {
        const remoteUrl = `${RAW_BASE}/games/${g}/${p}/${encodeURIComponent(filename)}`;
        const res = await fetch(remoteUrl, {
          headers: { 'User-Agent': 'FGC-Open-Scorebars/1.1' },
          signal: AbortSignal.timeout(12000)
        });
        if (!res.ok) continue;

        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length <= 200) continue;
        const localPath = path.join(packDir, filename);
        const tmp = `${localPath}.${process.pid}.${Date.now()}.tmp`;
        fs.writeFileSync(tmp, buf);
        fs.renameSync(tmp, localPath);

        if (filename === pad2 && pad2 !== raw1) packPadHint.set(`${g}/${p}`, '2');
        else if (filename === raw1) packPadHint.set(`${g}/${p}`, '1');

        return {
          filePath: localPath,
          codename: matched.codename,
          displayName: matched.displayName,
          eyesight: packCfg?.eyesights?.[matched.codename]?.[String(skinIdx)] || null,
          size: packCfg?.image_sizes?.[matched.codename]?.[String(skinIdx)] || null
        };
      }
      // Fallback to skin 0 if requested alt skin doesn't exist
      if (skinIdx !== 0) return ensureCharacterRender(g, p, charQuery, 0);
      return null;
    })();
    inFlightRenders.set(flightKey, task);
    try {
      return await task;
    } finally {
      inFlightRenders.delete(flightKey);
    }
  }

  /**
   * Bulk-downloads all character renders in a chosen game/pack into data/assets/<game>/<pack>/
   * with a concurrency pool of 6 so an entire roster caches offline in seconds.
   */
  async function startPackDownload(gameId, packId = 'full') {
    if (downloadJob.running) {
      return { alreadyRunning: true, ...downloadJob };
    }
    const g = safeSeg(gameId || 'tekken8');
    if (isCustomPackId(g)) {
      throw new Error('Custom Packs are already stored 100% locally offline.');
    }
    const p = safeSeg(packId || 'full');
    const roster = await getRoster(g, p);

    Object.assign(downloadJob, {
      running: true,
      game: g,
      pack: p,
      done: 0,
      total: roster.characters.length,
      cached: 0,
      failed: 0,
      currentChar: 'Starting...',
      error: ''
    });

    const queue = [...roster.characters];
    const concurrency = 6;

    const worker = async () => {
      while (queue.length > 0 && downloadJob.running) {
        const ch = queue.shift();
        if (!ch) break;
        downloadJob.currentChar = ch.name;
        try {
          const ok = await ensureCharacterRender(g, p, ch.name, 0);
          if (ok) downloadJob.cached++;
          else downloadJob.failed++;
        } catch {
          downloadJob.failed++;
        }
        downloadJob.done++;
      }
    };

    Promise.all(Array.from({ length: concurrency }, () => worker()))
      .catch(err => { downloadJob.error = err.message; })
      .finally(() => {
        downloadJob.running = false;
        downloadJob.currentChar = 'Done';
      });

    return { started: true, ...downloadJob };
  }

  function getDownloadStatus() {
    return { ...downloadJob };
  }

  function clearPackCache(gameId, packId) {
    const g = safeSeg(gameId);
    const p = safeSeg(packId);
    if (!g || !p) throw new Error('Missing game or pack id');
    if (isCustomPackId(g)) {
      throw new Error('Use Delete Custom Pack to remove a local Custom Pack.');
    }
    const dir = path.join(ASSETS_DIR, g, p);
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
    memConfigCache.delete(`${g}/${p}`);
    return { cleared: true, game: g, pack: p };
  }

  const ALLOWED_REMOTE_IMAGE_HOSTS = [
    'images.start.gg', 'www.start.gg', 'start.gg', 'images.smash.gg',
    'challonge.com', 'assets.challonge.com', 's3.amazonaws.com', 'secure.gravatar.com'
  ];

  function isAllowedRemoteImageUrl(rawUrl) {
    try {
      const u = new URL(rawUrl);
      if (u.protocol !== 'https:') return false;
      return ALLOWED_REMOTE_IMAGE_HOSTS.some(h => u.hostname === h || u.hostname.endsWith(`.${h}`));
    } catch {
      return false;
    }
  }

  function verifyImageMagic(buf, ext) {
    if (!Buffer.isBuffer(buf) || buf.length < 12) return false;
    if (ext === '.png') {
      return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    }
    if (ext === '.jpg' || ext === '.jpeg') {
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (ext === '.webp') {
      return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
    }
    if (ext === '.svg') {
      const head = buf.subarray(0, Math.min(buf.length, 1024)).toString('utf8');
      return /<svg[\s>]/i.test(head);
    }
    return false;
  }

  function sanitizeSvgBuffer(buf) {
    const clean = buf.toString('utf8')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/javascript\s*:/gi, '');
    return Buffer.from(clean, 'utf8');
  }

  /**
   * Saves a base64 data URL image uploaded from the Control Panel into
   * data/avatars/, data/branding/, or data/assets/_custom/.
   */
  function saveUploadedImage({ kind, name, dataUrl, game }) {
    const m = String(dataUrl || '').match(/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,(.+)$/i);
    if (!m) throw new Error('Invalid image format. Please upload PNG, JPG, WebP, or SVG.');
    const rawExt = m[1].toLowerCase();
    const ext = rawExt === 'jpeg' ? '.jpg' : rawExt === 'svg+xml' ? '.svg' : `.${rawExt}`;
    let buf = Buffer.from(m[2], 'base64');
    if (buf.length < 12) throw new Error('Image file is empty or corrupted.');
    const maxBytes = kind === 'casters-art' ? 12 * 1024 * 1024 : 6 * 1024 * 1024;
    if (buf.length > maxBytes) throw new Error(`Image exceeds ${Math.round(maxBytes / (1024 * 1024))} MB limit.`);
    if (!verifyImageMagic(buf, ext)) {
      throw new Error(`File signature does not match a valid ${ext.toUpperCase()} image.`);
    }
    if (ext === '.svg') buf = sanitizeSvgBuffer(buf);

    if (kind === 'avatar') {
      const slug = (norm(name || `player_${Date.now()}`).replace(/\s+/g, '_') || `player_${Date.now()}`).slice(0, 48);
      const fname = `${slug}_${Date.now().toString(36)}${ext}`;
      const fp = path.join(AVATARS_DIR, fname);
      fs.writeFileSync(fp, buf);
      return { url: `/media/avatars/${encodeURIComponent(fname)}`, filePath: fp };
    }

    if (kind === 'logo' || kind === 'branding') {
      const rawBase = String(name || '')
        .replace(/\.[^.]+$/, '')
        .replace(/^(brackets|results|vs|eventbar|tournament)[_-]*(event[_-]*)?logo$/i, '');
      const safeBase = norm(rawBase).replace(/\s+/g, '_').slice(0, 36);
      const fname = safeBase
        ? `custom_${safeBase}_${Date.now().toString(36)}${ext}`
        : `tournament_logo_${Date.now().toString(36)}${ext}`;
      const fp = path.join(BRANDING_DIR, fname);
      fs.writeFileSync(fp, buf);
      return { url: `/media/branding/${encodeURIComponent(fname)}`, filename: fname, filePath: fp };
    }

    if (kind === 'character') {
      const g = safeSeg(game || 'tekken8');
      const displayName = String(name || '').trim().slice(0, 64);
      if (isCustomPackId(g)) {
        return saveCharacterToCustomPack({ packId: g, name: displayName, dataUrl, overwrite: true });
      }
      const slug = norm(displayName).replace(/\s+/g, '_').slice(0, 56);
      if (!slug) throw new Error('Select or enter a character name first.');
      // Remove any older extension for the same game+character
      for (const oldExt of ALLOWED_CHAR_EXTS) {
        const oldFp = path.join(CUSTOM_CHAR_DIR, `${g}__${slug}${oldExt}`);
        if (fs.existsSync(oldFp)) fs.unlinkSync(oldFp);
      }
      const fname = `${g}__${slug}${ext}`;
      const fp = path.join(CUSTOM_CHAR_DIR, fname);
      const tmp = `${fp}.${process.pid}.${Date.now()}.tmp`;
      fs.writeFileSync(tmp, buf);
      fs.renameSync(tmp, fp);
      const now = Date.now();
      const entries = readCustomCharManifest();
      entries[`${g}__${slug}`] = { game: g, slug, name: displayName, filename: fname, updatedAt: now };
      writeCustomCharManifest(entries);
      return {
        url: `/media/custom/${encodeURIComponent(fname)}?v=${now}`,
        filename: fname,
        name: displayName,
        slug,
        filePath: fp
      };
    }

    if (kind === 'vs-art') {
      const cleanBase = cleanDisplayNameFromFilename(name || 'vs_art');
      const safeBase = (norm(cleanBase).replace(/\s+/g, '_') || 'vs_art').slice(0, 40);
      const fname = `vsart_${safeBase}_${Date.now().toString(36)}${ext}`;
      const fp = path.join(VS_CUSTOM_DIR, fname);
      const tmp = `${fp}.${process.pid}.${Date.now()}.tmp`;
      fs.writeFileSync(tmp, buf);
      fs.renameSync(tmp, fp);
      return {
        url: `/media/vs-art/${encodeURIComponent(fname)}`,
        filename: fname,
        label: cleanBase,
        filePath: fp
      };
    }

    if (kind === 'casters-art') {
      const cleanBase = cleanDisplayNameFromFilename(name || 'casters_bg');
      const safeBase = (norm(cleanBase).replace(/\s+/g, '_') || 'casters_bg').slice(0, 40);
      const fname = `casters_${safeBase}_${Date.now().toString(36)}${ext}`;
      const fp = path.join(CASTERS_ART_DIR, fname);
      const tmp = `${fp}.${process.pid}.${Date.now()}.tmp`;
      fs.writeFileSync(tmp, buf);
      fs.renameSync(tmp, fp);
      return {
        url: `/media/casters-art/${encodeURIComponent(fname)}`,
        filename: fname,
        label: cleanBase,
        filePath: fp
      };
    }

    throw new Error(`Unsupported upload kind: ${kind}`);
  }

  /**
   * Downloads and caches an official tournament/event logo from Start.gg / Challonge
   * into data/branding/ so VS Splash & 1920x1080 PNG export work 100% offline with zero CORS taint.
   */
  async function cacheRemoteBrandingLogo(remoteUrl, slugHint = 'event') {
    const raw = String(remoteUrl || '').trim();
    if (!raw) return null;
    if (raw.startsWith('/media/') || raw.startsWith('data:image/')) {
      return { url: raw };
    }
    if (!isAllowedRemoteImageUrl(raw)) {
      return null;
    }

    const res = await fetch(raw, {
      headers: { 'User-Agent': 'FGC-Open-Scorebars/2.1' },
      redirect: 'follow',
      signal: AbortSignal.timeout(8000)
    });
    if (!res.ok) return null;
    // Re-validate final URL after any HTTP redirect (prevents SSRF redirect bypass)
    if (res.url && !isAllowedRemoteImageUrl(res.url)) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.startsWith('image/')) return null;
    let buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 12 || buf.length > 6 * 1024 * 1024) return null;

    const ext =
      ct.includes('png') ? '.png' :
      ct.includes('webp') ? '.webp' :
      ct.includes('svg') ? '.svg' : '.jpg';
    if (!verifyImageMagic(buf, ext)) return null;
    if (ext === '.svg') buf = sanitizeSvgBuffer(buf);
    const safeSlug = (norm(slugHint || 'event').replace(/\s+/g, '_') || 'event').slice(0, 48);
    // Clean older extension for same tournament slug
    for (const oldExt of ['.png', '.jpg', '.jpeg', '.webp', '.svg']) {
      const oldFp = path.join(BRANDING_DIR, `event_${safeSlug}${oldExt}`);
      if (fs.existsSync(oldFp)) { try { fs.unlinkSync(oldFp); } catch {} }
    }
    const fname = `event_${safeSlug}${ext}`;
    const fp = path.join(BRANDING_DIR, fname);
    const tmp = `${fp}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, buf);
    fs.renameSync(tmp, fp);
    return { url: `/media/branding/${encodeURIComponent(fname)}?v=${Date.now()}`, filePath: fp };
  }

  function formatBrandingLogoLabel(filename) {
    const stem = String(filename || '').replace(/\.[^.]+$/, '');
    let cleaned = stem
      .replace(/^event_tournament_/i, '')
      .replace(/^event_/i, '')
      .replace(/^custom_/i, '')
      .replace(/^tournament_logo_/i, 'Custom Logo ')
      .replace(/_[a-z0-9]{6,9}$/i, (m) => (/^custom_/i.test(stem) ? '' : m))
      .replace(/[_-]+/g, ' ')
      .trim();
    if (!cleaned) cleaned = stem || 'Event Logo';
    return cleaned.replace(/\b[a-z]/g, ch => ch.toUpperCase());
  }

  function listBrandingLogos() {
    const allowedExts = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg']);
    if (!fs.existsSync(BRANDING_DIR)) return [];
    const items = [];
    for (const entry of fs.readdirSync(BRANDING_DIR, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const fname = entry.name;
      if (fname.startsWith('.') || fname.endsWith('.tmp') || fname.endsWith('.json')) continue;
      const ext = path.extname(fname).toLowerCase();
      if (!allowedExts.has(ext)) continue;
      const fp = path.join(BRANDING_DIR, fname);
      try {
        const st = fs.statSync(fp);
        items.push({
          filename: fname,
          url: `/media/branding/${encodeURIComponent(fname)}`,
          label: formatBrandingLogoLabel(fname),
          source: /^event_/i.test(fname) ? 'tournament' : 'custom',
          ext: ext.slice(1).toUpperCase(),
          size: st.size,
          mtime: Math.round(st.mtimeMs)
        });
      } catch { }
    }
    return items.sort((a, b) => b.mtime - a.mtime);
  }

  function deleteBrandingLogo(filename) {
    const fp = resolveMediaFile('branding', filename);
    if (!fp) throw new Error('Logo file not found or invalid filename.');
    fs.unlinkSync(fp);
    return { ok: true, filename: path.basename(fp) };
  }

  function listVsCustomImages() {
    const allowedExts = new Set(ALLOWED_CHAR_EXTS);
    if (!fs.existsSync(VS_CUSTOM_DIR)) return [];
    const items = [];
    for (const entry of fs.readdirSync(VS_CUSTOM_DIR, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const fname = entry.name;
      if (fname.startsWith('.') || fname.endsWith('.tmp') || fname.endsWith('.json')) continue;
      const ext = path.extname(fname).toLowerCase();
      if (!allowedExts.has(ext)) continue;
      const fp = path.join(VS_CUSTOM_DIR, fname);
      try {
        const st = fs.statSync(fp);
        const labelBase = fname.replace(/^vsart_/i, '').replace(/_[a-z0-9]{6,10}(?=\.[^.]+$)/i, '');
        items.push({
          filename: fname,
          url: `/media/vs-art/${encodeURIComponent(fname)}`,
          label: cleanDisplayNameFromFilename(labelBase),
          ext: ext.slice(1).toUpperCase(),
          size: st.size,
          mtime: Math.round(st.mtimeMs)
        });
      } catch {}
    }
    return items.sort((a, b) => b.mtime - a.mtime);
  }

  function deleteVsCustomImage(filename) {
    const fp = resolveMediaFile('vs-art', filename);
    if (!fp) throw new Error('VS image file not found or invalid filename.');
    fs.unlinkSync(fp);
    return { ok: true, filename: path.basename(fp) };
  }

  function listCastersArtImages() {
    const allowedExts = new Set(ALLOWED_CHAR_EXTS);
    if (!fs.existsSync(CASTERS_ART_DIR)) return [];
    const items = [];
    for (const entry of fs.readdirSync(CASTERS_ART_DIR, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const fname = entry.name;
      if (fname.startsWith('.') || fname.endsWith('.tmp') || fname.endsWith('.json')) continue;
      const ext = path.extname(fname).toLowerCase();
      if (!allowedExts.has(ext)) continue;
      const fp = path.join(CASTERS_ART_DIR, fname);
      try {
        const st = fs.statSync(fp);
        const labelBase = fname.replace(/^casters_/i, '').replace(/_[a-z0-9]{6,10}(?=\.[^.]+$)/i, '');
        items.push({
          filename: fname,
          url: `/media/casters-art/${encodeURIComponent(fname)}`,
          label: cleanDisplayNameFromFilename(labelBase),
          ext: ext.slice(1).toUpperCase(),
          size: st.size,
          mtime: Math.round(st.mtimeMs),
          deletable: true
        });
      } catch {}
    }
    return items.sort((a, b) => b.mtime - a.mtime);
  }

  function deleteCastersArtImage(filename) {
    const fp = resolveMediaFile('casters-art', filename);
    if (!fp) throw new Error('Casters image file not found or invalid filename.');
    fs.unlinkSync(fp);
    return { ok: true, filename: path.basename(fp) };
  }

  function resolveMediaFile(kind, filename) {
    let decoded = '';
    try { decoded = decodeURIComponent(String(filename || '')); } catch { return null; }
    const cleanName = path.basename(decoded);
    if (!cleanName || cleanName !== decoded || cleanName.includes('..') || cleanName.endsWith('.json')) return null;
    const baseDir =
      kind === 'avatars' ? AVATARS_DIR :
      kind === 'branding' ? BRANDING_DIR :
      kind === 'custom' ? CUSTOM_CHAR_DIR :
      kind === 'vs-art' ? VS_CUSTOM_DIR :
      kind === 'casters-art' ? CASTERS_ART_DIR : null;
    if (!baseDir) return null;
    const resolvedBase = path.resolve(baseDir);
    const fp = path.resolve(resolvedBase, cleanName);
    if (!fp.startsWith(resolvedBase + path.sep) || !fs.existsSync(fp)) return null;
    return fp;
  }

  async function getGameMeta(gameId = 'tekken8') {
    const g = safeSeg(gameId || 'tekken8');
    if (isCustomPackId(g)) {
      const packs = readCustomPacksIndex();
      const pack = packs[g];
      if (!pack) throw new Error(`Custom Pack not found: ${g}`);
      const characters = Object.values(pack.characters || {})
        .map(c => ({ name: c.name, shortName: c.name, codename: c.slug, custom: true }))
        .sort((a, b) => a.name.localeCompare(b.name));
      return {
        game: g,
        name: pack.name,
        isCustomPack: true,
        characters,
        variants: [],
        stages: [],
        presetColors: []
      };
    }
    const baseFile = path.join(ASSETS_DIR, g, 'base_config.json');
    const baseCfg = await fetchRemoteJson(`games/${g}/base_files/config.json`, baseFile);
    const characters = Object.entries(baseCfg.character_to_codename || {})
      .filter(([name]) => name.toLowerCase() !== 'random')
      .map(([name, meta]) => ({ name, shortName: meta?.smashgg_name || name, codename: meta?.codename || '' }))
      .filter(c => c.codename);
    const seen = new Set(characters.map(c => norm(c.name).replace(/\s+/g, '_')));
    for (const cc of listCustomCharsForGame(g)) {
      if (!seen.has(cc.slug)) {
        seen.add(cc.slug);
        characters.push({ name: cc.name, shortName: cc.name, codename: cc.slug, custom: true });
      }
    }
    characters.sort((a, b) => a.name.localeCompare(b.name));
    const variants = Object.entries(baseCfg.variant_to_codename || {})
      .map(([name, meta]) => ({ name, codename: meta?.codename || '' }))
      .filter(v => v.codename);
    const stages = Object.entries(baseCfg.stage_to_codename || {})
      .map(([name, meta]) => ({ name, codename: meta?.codename || '' }))
      .filter(s => s.codename)
      .sort((a, b) => a.name.localeCompare(b.name));
    return {
      game: g,
      name: baseCfg.name || g.toUpperCase(),
      characters,
      variants,
      stages,
      presetColors: baseCfg.preset_colors || []
    };
  }

  /**
   * Resolves & caches a compact sub-asset icon (SSBU stock head icon, 2XKO Fuse icon,
   * Fatal Fury CotW Control Style icon, or SSBU stage icon) inside data/assets/<game>/<bucket>/.
   */
  async function ensureSubAssetIcon(kind, gameId, queryName, skinIdx = 0) {
    const g = safeSeg(gameId || 'ssbu');
    const q = norm(queryName);
    if (!q) return null;

    const baseFile = path.join(ASSETS_DIR, g, 'base_config.json');
    const baseCfg = await fetchRemoteJson(`games/${g}/base_files/config.json`, baseFile);

    let remoteFolder = '';
    let localBucket = '';
    let cfgRelPath = '';
    let codename = '';
    let useSkin = false;

    if (kind === 'stock') {
      const matched = matchCharacterEntry(baseCfg, queryName);
      if (!matched?.codename) return null;
      codename = matched.codename;
      remoteFolder = `games/${g}/base_files/icon`;
      cfgRelPath = `games/${g}/base_files/icon/config.json`;
      localBucket = 'stock_icon';
      useSkin = true;
    } else if (kind === 'variant') {
      const vMap = baseCfg.variant_to_codename || {};
      for (const [vName, meta] of Object.entries(vMap)) {
        if (norm(vName) === q || norm(meta?.codename) === q || norm(vName).includes(q) || q.includes(norm(vName))) {
          codename = meta?.codename || '';
          break;
        }
      }
      if (!codename) return null;
      remoteFolder = `games/${g}/variant_icon`;
      cfgRelPath = `games/${g}/variant_icon/config.json`;
      localBucket = 'variant_icon';
    } else if (kind === 'stage') {
      const sMap = baseCfg.stage_to_codename || {};
      for (const [sName, meta] of Object.entries(sMap)) {
        if (norm(sName) === q || norm(meta?.codename) === q || norm(sName).includes(q) || q.includes(norm(sName))) {
          codename = meta?.codename || '';
          break;
        }
      }
      if (!codename) return null;
      remoteFolder = `games/${g}/stage_icon`;
      cfgRelPath = `games/${g}/stage_icon/config.json`;
      localBucket = 'stage_icon';
    } else {
      return null;
    }

    const cfgLocal = path.join(ASSETS_DIR, g, `${localBucket}_config.json`);
    const subCfg = await fetchRemoteJson(cfgRelPath, cfgLocal).catch(() => ({ prefix: '', postfix: '' }));
    const prefix = subCfg?.prefix || '';
    const postfix = subCfg?.postfix || '';
    const skinPadded = String(skinIdx).padStart(2, '0');
    const candidates = useSkin
      ? [`${prefix}${codename}${postfix}${skinPadded}.png`, `${prefix}${codename}${postfix}${skinIdx}.png`]
      : [`${prefix}${codename}${postfix}.png`];

    const bucketDir = path.join(ASSETS_DIR, g, localBucket);
    fs.mkdirSync(bucketDir, { recursive: true });
    for (const cand of candidates) {
      const lp = path.join(bucketDir, cand);
      if (fs.existsSync(lp) && fs.statSync(lp).size > 100) {
        return { filePath: lp, codename, filename: cand };
      }
    }

    const flightKey = `sub/${g}/${localBucket}/${candidates[0]}`;
    if (inFlightRenders.has(flightKey)) return inFlightRenders.get(flightKey);
    const task = (async () => {
      for (const filename of candidates) {
        const remoteUrl = `${RAW_BASE}/${remoteFolder}/${encodeURIComponent(filename)}`;
        const res = await fetch(remoteUrl, {
          headers: { 'User-Agent': 'FGC-Open-Scorebars/1.1' },
          signal: AbortSignal.timeout(10000)
        });
        if (!res.ok) continue;
        const buf = Buffer.from(await res.arrayBuffer());
        const localPath = path.join(bucketDir, filename);
        const tmp = `${localPath}.${process.pid}.${Date.now()}.tmp`;
        fs.writeFileSync(tmp, buf);
        fs.renameSync(tmp, localPath);
        return { filePath: localPath, codename, filename };
      }
      if (useSkin && skinIdx !== 0) return ensureSubAssetIcon(kind, g, queryName, 0);
      return null;
    })();
    inFlightRenders.set(flightKey, task);
    try {
      return await task;
    } finally {
      inFlightRenders.delete(flightKey);
    }
  }

  return {
    listGames,
    listCustomPacks,
    createCustomPack,
    renameCustomPack,
    deleteCustomPack,
    saveCharacterToCustomPack,
    deleteCustomPackCharacter,
    listCustomCharsForGame,
    deleteCustomCharacter,
    bulkImportCharacters,
    getRoster,
    getGameMeta,
    ensureCharacterRender,
    ensureSubAssetIcon,
    startPackDownload,
    getDownloadStatus,
    clearPackCache,
    saveUploadedImage,
    cacheRemoteBrandingLogo,
    listBrandingLogos,
    deleteBrandingLogo,
    listVsCustomImages,
    deleteVsCustomImage,
    listCastersArtImages,
    deleteCastersArtImage,
    resolveMediaFile
  };
}
