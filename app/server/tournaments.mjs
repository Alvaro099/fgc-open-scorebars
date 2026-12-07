/**
 * FGC Open Scorebars — Native Zero-Dependency Start.gg & Challonge Integration
 *
 * Features:
 *  - Start.gg GraphQL API v4 (https://api.start.gg/gql/alpha)
 *      • Parse any start.gg tournament/event URL or slug
 *      • Fetch Tournament metadata, Events list, and Stream Queue
 *      • Fetch Event Sets (Stream Queue, Active/Pending, Completed) with scores & round names
 *      • Import entire Event Participant Roster with Sponsors & Auto-Mapped Flags (Country + CCAA/State!)
 *      • Report Set Results via `reportBracketSet` mutation (with game-by-game score data)
 *  - Challonge REST API v1 (https://api.challonge.com/v1)
 *      • Parse any challonge.com URL (including subdomain orgs: org.challonge.com/slug -> org-slug)
 *      • Fetch Tournament, Participants (auto-splitting Sponsor | Name), and Matches
 *      • Convert Challonge round integers into clean FGC phase names + [W]/[L] badges
 *      • Report / Sync Match Scores via PUT matches/{id}.json
 *  - Demo Mode (100% offline local test tournament to try every workflow without an API key)
 */

const STARTGG_ENDPOINT = 'https://api.start.gg/gql/alpha';
const CHALLONGE_BASE = 'https://api.challonge.com/v1';

/* =========================================================================
   SEEDING & UPSET FACTOR HELPERS + SHORT TTL CACHE (Protects Start.gg Rate Limit)
   ========================================================================= */
const SEED_CACHE_TTL_MS = 20000;
const seedCache = new Map();

export function clearSeedCache() {
  seedCache.clear();
}

export function cleanSeedNum(val) {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(String(val).replace(/^seeds*/i, '').replace(/^#/, '').trim());
  return Number.isInteger(n) && n >= 1 ? n : null;
}

// PGStats / Start.gg standard bracket seed tier (1->0, 2->1, 3-4->2, 5-6->3, 7-8->4, 9-12->5, 13-16->6, ...)
function seedToBracketTier(seed) {
  const s = cleanSeedNum(seed);
  if (!s) return null;
  if (s === 1) return 0;
  if (s === 2) return 1;
  const p = Math.floor(Math.log2(s - 1));
  const base = 1 << p;
  const mid = base + (base >> 1);
  return (2 * p) + (s > mid ? 1 : 0);
}

export function computeUpsetInfo(p1Seed, p2Seed, winnerSide) {
  const s1 = cleanSeedNum(p1Seed);
  const s2 = cleanSeedNum(p2Seed);
  if (!s1 || !s2 || !winnerSide) return null;
  const winSeed = winnerSide === 'p1' ? s1 : s2;
  const loseSeed = winnerSide === 'p1' ? s2 : s1;
  if (winSeed <= loseSeed) return null;
  const tWin = seedToBracketTier(winSeed);
  const tLose = seedToBracketTier(loseSeed);
  const upsetFactor = Math.max(0, (tWin ?? 0) - (tLose ?? 0));
  return {
    isUpset: true,
    winnerSeed: winSeed,
    loserSeed: loseSeed,
    seedGap: winSeed - loseSeed,
    upsetFactor
  };
}

function getCachedSeeds(key) {
  const hit = seedCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.ts > SEED_CACHE_TTL_MS) {
    seedCache.delete(key);
    return null;
  }
  return hit.data;
}

function setCachedSeeds(key, data) {
  seedCache.set(key, { ts: Date.now(), data });
  if (seedCache.size > 40) {
    const oldest = seedCache.keys().next().value;
    if (oldest) seedCache.delete(oldest);
  }
}

/* =========================================================================
   SMART LOCATION -> 114-FLAG AUTO-MAPPER (Country + Spanish CCAA / US States / EU Regions)
   ========================================================================= */
function norm(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const COUNTRY_NAME_MAP = {
  spain: 'ES', espana: 'ES', es: 'ES', esp: 'ES',
  japan: 'JP', japon: 'JP', jp: 'JP', jpn: 'JP',
  'south korea': 'KR', 'korea, republic of': 'KR', korea: 'KR', 'corea del sur': 'KR', kr: 'KR', kor: 'KR',
  pakistan: 'PK', pk: 'PK', pak: 'PK',
  'united states': 'US', 'united states of america': 'US', usa: 'US', us: 'US', 'estados unidos': 'US',
  'united kingdom': 'GB', uk: 'GB', gb: 'GB', 'great britain': 'GB', 'reino unido': 'GB',
  france: 'FR', francia: 'FR', fr: 'FR', fra: 'FR',
  germany: 'DE', alemania: 'DE', deutschland: 'DE', de: 'DE', ger: 'DE',
  italy: 'IT', italia: 'IT', it: 'IT', ita: 'IT',
  portugal: 'PT', pt: 'PT', por: 'PT',
  netherlands: 'NL', holland: 'NL', 'paises bajos': 'NL', nl: 'NL', ned: 'NL',
  belgium: 'BE', belgica: 'BE', be: 'BE',
  switzerland: 'CH', suiza: 'CH', ch: 'CH',
  austria: 'AT', at: 'AT',
  ireland: 'IE', irlanda: 'IE', ie: 'IE',
  sweden: 'SE', suecia: 'SE', se: 'SE',
  norway: 'NO', noruega: 'NO', no: 'NO',
  finland: 'FI', finlandia: 'FI', fi: 'FI',
  denmark: 'DK', dinamarca: 'DK', dk: 'DK',
  poland: 'PL', polonia: 'PL', pl: 'PL',
  'czech republic': 'CZ', czechia: 'CZ', cz: 'CZ',
  greece: 'GR', grecia: 'GR', gr: 'GR',
  hungary: 'HU', hungria: 'HU', hu: 'HU',
  romania: 'RO', rumania: 'RO', ro: 'RO',
  ukraine: 'UA', ucrania: 'UA', ua: 'UA',
  croatia: 'HR', croacia: 'HR', hr: 'HR',
  serbia: 'RS', rs: 'RS',
  bulgaria: 'BG', bg: 'BG',
  slovakia: 'SK', eslovaquia: 'SK', sk: 'SK',
  iceland: 'IS', islandia: 'IS', is: 'IS',
  luxembourg: 'LU', luxemburgo: 'LU', lu: 'LU',
  turkey: 'TR', turkiye: 'TR', turquia: 'TR', tr: 'TR',
  canada: 'CA', ca: 'CA',
  mexico: 'MX', mx: 'MX',
  brazil: 'BR', brasil: 'BR', br: 'BR',
  argentina: 'AR', ar: 'AR',
  chile: 'CL', cl: 'CL',
  colombia: 'CO', co: 'CO',
  peru: 'PE', pe: 'PE',
  venezuela: 'VE', ve: 'VE',
  ecuador: 'EC', ec: 'EC',
  uruguay: 'UY', uy: 'UY',
  'dominican republic': 'DO', 'republica dominicana': 'DO', do: 'DO',
  'costa rica': 'CR', cr: 'CR',
  'puerto rico': 'PR', pr: 'PR',
  australia: 'AU', au: 'AU',
  'new zealand': 'NZ', 'nueva zelanda': 'NZ', nz: 'NZ',
  philippines: 'PH', filipinas: 'PH', ph: 'PH', phl: 'PH',
  indonesia: 'ID', id: 'ID',
  'hong kong': 'HK', hk: 'HK',
  taiwan: 'TW', tw: 'TW',
  china: 'CN', cn: 'CN',
  singapore: 'SG', singapur: 'SG', sg: 'SG',
  malaysia: 'MY', malasia: 'MY', my: 'MY',
  thailand: 'TH', tailandia: 'TH', th: 'TH', tha: 'TH',
  india: 'IN', in: 'IN',
  'saudi arabia': 'SA', 'arabia saudi': 'SA', sa: 'SA',
  'united arab emirates': 'AE', uae: 'AE', ae: 'AE',
  morocco: 'MA', marruecos: 'MA', ma: 'MA',
  egypt: 'EG', egipto: 'EG', eg: 'EG',
  'south africa': 'ZA', sudafrica: 'ZA', za: 'ZA'
};

const SPAIN_REGION_KEYWORDS = [
  ['ES-AN', ['andalucia', 'andalusia', 'an', 'sevilla', 'seville', 'malaga', 'granada', 'cadiz', 'cordoba', 'huelva', 'jaen', 'almeria', 'jerez', 'marbella']],
  ['ES-AR', ['aragon', 'ar', 'zaragoza', 'huesca', 'teruel']],
  ['ES-AS', ['asturias', 'as', 'oviedo', 'gijon', 'aviles']],
  ['ES-IB', ['baleares', 'balears', 'balearic', 'ib', 'mallorca', 'palma', 'menorca', 'ibiza']],
  ['ES-CN', ['canarias', 'canary', 'cn', 'tenerife', 'las palmas', 'gran canaria', 'santa cruz', 'lanzarote']],
  ['ES-CB', ['cantabria', 'cb', 'santander', 'torrelavega']],
  ['ES-CM', ['castilla-la mancha', 'castilla la mancha', 'cm', 'toledo', 'albacete', 'ciudad real', 'cuenca', 'guadalajara']],
  ['ES-CL', ['castilla y leon', 'castile and leon', 'cl', 'valladolid', 'salamanca', 'burgos', 'leon', 'segovia', 'avila', 'zamora', 'soria', 'palencia']],
  ['ES-CT', ['cataluna', 'catalunya', 'catalonia', 'ct', 'barcelona', 'girona', 'tarragona', 'lleida', 'hospitalet', 'badalona', 'sabadell']],
  ['ES-VC', ['valenciana', 'valencia', 'vc', 'alicante', 'alacant', 'castellon', 'elche', 'elx']],
  ['ES-EX', ['extremadura', 'ex', 'badajoz', 'caceres', 'merida']],
  ['ES-GA', ['galicia', 'galiza', 'ga', 'vigo', 'coruna', 'santiago', 'lugo', 'ourense', 'pontevedra']],
  ['ES-MD', ['madrid', 'md', 'm', 'getafe', 'alcala', 'leganes', 'mostoles', 'fuenlabrada', 'alcorcon']],
  ['ES-MC', ['murcia', 'mc', 'cartagena', 'lorca']],
  ['ES-NC', ['navarra', 'navarre', 'nafarroa', 'nc', 'pamplona', 'iruna', 'tudela']],
  ['ES-PV', ['pais vasco', 'euskadi', 'basque', 'pv', 'bilbao', 'bilbo', 'donostia', 'san sebastian', 'vitoria', 'gasteiz', 'barakaldo']],
  ['ES-RI', ['la rioja', 'rioja', 'ri', 'logrono', 'calahorra']],
  ['ES-CE', ['ceuta', 'ce']],
  ['ES-ML', ['melilla', 'ml']]
];

const US_STATE_CODES = new Set([
  'CA', 'TX', 'NY', 'FL', 'IL', 'NV', 'GA', 'WA', 'NJ', 'PA',
  'MA', 'MI', 'OH', 'MD', 'AZ', 'CO', 'NC', 'TN', 'HI', 'VA', 'DC'
]);

const US_STATE_NAMES = {
  california: 'US-CA', texas: 'US-TX', 'new york': 'US-NY', florida: 'US-FL',
  illinois: 'US-IL', nevada: 'US-NV', georgia: 'US-GA', washington: 'US-WA',
  'new jersey': 'US-NJ', pennsylvania: 'US-PA', massachusetts: 'US-MA',
  michigan: 'US-MI', ohio: 'US-OH', maryland: 'US-MD', arizona: 'US-AZ',
  colorado: 'US-CO', 'north carolina': 'US-NC', tennessee: 'US-TN',
  hawaii: 'US-HI', virginia: 'US-VA', 'district of columbia': 'US-DC'
};

export function mapLocationToFlags(country, state, city) {
  const cNorm = norm(country);
  const sNorm = norm(state);
  const ciNorm = norm(city);
  let flag = COUNTRY_NAME_MAP[cNorm] || '';
  let region = '';

  // Auto-detect UK constituent nations even if country is listed as England/Scotland/Wales
  if (cNorm === 'scotland' || sNorm === 'scotland' || sNorm === 'sct') { flag = 'GB'; region = 'GB-SCT'; }
  else if (cNorm === 'wales' || sNorm === 'wales' || sNorm === 'wls') { flag = 'GB'; region = 'GB-WLS'; }
  else if (cNorm === 'england' || sNorm === 'england' || sNorm === 'eng') { flag = 'GB'; region = 'GB-ENG'; }
  else if (cNorm === 'northern ireland' || sNorm === 'northern ireland') { flag = 'GB'; region = 'GB-NIR'; }

  // Spanish Autonomous Communities (match state OR city!)
  if (flag === 'ES') {
    const combined = `${sNorm} ${ciNorm}`.trim();
    for (const [code, kws] of SPAIN_REGION_KEYWORDS) {
      if (kws.some(k => k.length <= 2 ? (sNorm === k) : combined.includes(k))) {
        region = code;
        break;
      }
    }
  } else if (flag === 'US') {
    const stUp = String(state || '').trim().toUpperCase();
    if (US_STATE_CODES.has(stUp)) region = `US-${stUp}`;
    else if (US_STATE_NAMES[sNorm]) region = US_STATE_NAMES[sNorm];
    else if (ciNorm.includes('las vegas')) region = 'US-NV';
    else if (ciNorm.includes('los angeles') || ciNorm.includes('san francisco')) region = 'US-CA';
    else if (ciNorm.includes('chicago')) region = 'US-IL';
    else if (ciNorm.includes('new york') || ciNorm.includes('brooklyn')) region = 'US-NY';
  } else if (flag === 'CA' && (sNorm === 'qc' || sNorm === 'quebec' || ciNorm.includes('montreal'))) {
    region = 'CA-QC';
  } else if (flag === 'DE' && (sNorm === 'by' || sNorm.includes('bavaria') || sNorm.includes('bayern') || ciNorm.includes('munich'))) {
    region = 'DE-BY';
  } else if (flag === 'FR') {
    if (sNorm.includes('bretagne') || sNorm.includes('brittany') || ciNorm.includes('rennes')) region = 'FR-BRE';
    else if (sNorm.includes('corse') || sNorm.includes('corsica')) region = 'FR-20R';
  } else if (flag === 'IT') {
    if (sNorm.includes('sicil') || ciNorm.includes('palermo')) region = 'IT-82';
    else if (sNorm.includes('sard') || ciNorm.includes('cagliari')) region = 'IT-88';
  } else if (flag === 'BE') {
    if (sNorm.includes('fland') || sNorm.includes('vlaand') || ciNorm.includes('antwerp')) region = 'BE-VLG';
    else if (sNorm.includes('wallon') || ciNorm.includes('liege')) region = 'BE-WAL';
  }

  return { flag, region };
}

/* =========================================================================
   URL PARSERS (Start.gg & Challonge)
   ========================================================================= */
export function parseStartGGUrl(input) {
  const raw = String(input || '').trim();
  if (!raw) return { tournamentSlug: '', eventSlug: '' };
  const clean = raw.replace(/^https?:\/\/(www\.)?(start|smash)\.gg\//i, '').replace(/[?#].*$/, '').replace(/^\/+|\/+$/g, '');
  const parts = clean.split('/').filter(Boolean);
  let tournamentSlug = '';
  let eventSlug = '';

  const tIdx = parts.findIndex(p => p.toLowerCase() === 'tournament');
  if (tIdx >= 0 && parts[tIdx + 1]) {
    tournamentSlug = parts[tIdx + 1];
    const eIdx = parts.findIndex((p, i) => i > tIdx + 1 && p.toLowerCase() === 'event');
    if (eIdx >= 0 && parts[eIdx + 1]) {
      eventSlug = `tournament/${tournamentSlug}/event/${parts[eIdx + 1]}`;
    }
  } else if (parts.length >= 1) {
    tournamentSlug = parts[0];
  }
  return { tournamentSlug, eventSlug };
}

export function parseChallongeUrl(input) {
  const raw = String(input || '').trim();
  if (!raw) return { slug: '' };
  // Handle org subdomain: https://myorg.challonge.com/es/my_tourney -> myorg-my_tourney
  const subMatch = raw.match(/^https?:\/\/([a-z0-9-]+)\.challonge\.com\/(.+)$/i);
  if (subMatch) {
    const sub = subMatch[1].toLowerCase();
    const rest = subMatch[2].replace(/[?#].*$/, '').split('/').filter(Boolean);
    const langs = new Set(['es', 'en', 'fr', 'de', 'ja', 'ko', 'pt', 'it', 'zh_cn', 'ru']);
    const filtered = rest.filter(p => !langs.has(p.toLowerCase()) && p.toLowerCase() !== 'tournaments' && p.toLowerCase() !== 'standings' && p.toLowerCase() !== 'module');
    const tourney = filtered[0] || '';
    if (!tourney) return { slug: '' };
    return { slug: sub === 'www' ? tourney : `${sub}-${tourney}` };
  }
  // Plain challonge.com/slug or raw slug
  const clean = raw.replace(/^https?:\/\/(www\.)?challonge\.com\//i, '').replace(/[?#].*$/, '');
  const parts = clean.split('/').filter(Boolean);
  const langs = new Set(['es', 'en', 'fr', 'de', 'ja', 'ko', 'pt', 'it']);
  const filtered = parts.filter(p => !langs.has(p.toLowerCase()) && p.toLowerCase() !== 'tournaments' && p.toLowerCase() !== 'standings');
  return { slug: filtered[0] || '' };
}

/* =========================================================================
   HELPER: SPLIT SPONSOR / TAG & DETECT [W] / [L] BRACKET BADGES
   ========================================================================= */
function splitSponsorAndName(displayName, explicitPrefix) {
  if (explicitPrefix && String(explicitPrefix).trim()) {
    return { sponsor: String(explicitPrefix).trim(), name: String(displayName || '').trim() };
  }
  const raw = String(displayName || '').trim();
  // Match "TAG | PlayerName" or "[TAG] PlayerName"
  const pipe = raw.match(/^([^|]{1,16})\s*\|\s*(.+)$/);
  if (pipe) return { sponsor: pipe[1].trim(), name: pipe[2].trim() };
  const brk = raw.match(/^\[([^\]]{1,16})\]\s*(.+)$/);
  if (brk) return { sponsor: brk[1].trim(), name: brk[2].trim() };
  return { sponsor: '', name: raw };
}

function inferBracketBadges(roundText, roundNum) {
  const rt = norm(roundText);
  if (rt.includes('grand final') && rt.includes('reset')) return { p1Bracket: 'L', p2Bracket: 'L' };
  if (rt.includes('grand final')) return { p1Bracket: 'W', p2Bracket: 'L' };
  if (rt.includes('loser') || (typeof roundNum === 'number' && roundNum < 0)) return { p1Bracket: 'L', p2Bracket: 'L' };
  if (rt.includes('winner')) return { p1Bracket: 'W', p2Bracket: 'W' };
  return { p1Bracket: '', p2Bracket: '' };
}

/* =========================================================================
   START.GG GRAPHQL V4 CLIENT
   ========================================================================= */
async function startggQuery(token, query, variables = {}) {
  if (!token || !String(token).trim()) {
    throw new Error('Please paste your free start.gg API token (start.gg/admin/profile/developer).');
  }
  const res = await fetch(STARTGG_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${String(token).trim()}`
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(12000)
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(`Start.gg HTTP ${res.status}: ${json?.message || res.statusText}`);
  }
  if (json?.errors?.length) {
    throw new Error(`Start.gg GraphQL: ${json.errors.map(e => e.message).join(' · ')}`);
  }
  return json.data;
}

function extractProfileAvatar(user) {
  const imgs = user?.images;
  if (!Array.isArray(imgs) || !imgs.length) return '';
  const prof = imgs.find(i => i?.type === 'profile' && i?.url) || imgs.find(i => i?.url);
  return prof?.url ? String(prof.url).trim() : '';
}

function extractTournamentImages(t) {
  const imgs = Array.isArray(t?.images) ? t.images.filter(i => i?.url) : [];
  const profile = imgs.find(i => String(i.type || '').toLowerCase() === 'profile');
  const banner = imgs.find(i => String(i.type || '').toLowerCase() === 'banner');
  const fallback = imgs.find(i => String(i.type || '').toLowerCase() !== 'banner') || imgs[0];
  return {
    logoUrl: String(profile?.url || fallback?.url || '').trim(),
    bannerUrl: String(banner?.url || '').trim()
  };
}

function extractTwitterHandle(user) {
  const tw = user?.authorizations?.find?.(a => a?.externalUsername)?.externalUsername || '';
  return tw ? `@${String(tw).replace(/^@/, '').trim()}` : '';
}

function normalizeEntrantInfo(entrant, explicitPhaseSeed = null) {
  if (!entrant) return null;
  const parts = Array.isArray(entrant.participants) ? entrant.participants : [];
  const part = parts[0];
  const rawName = part?.gamerTag || entrant.name || 'TBD';
  const { sponsor, name } = splitSponsorAndName(rawName, part?.prefix);
  const loc = part?.user?.location || {};
  const { flag, region } = mapLocationToFlags(loc.country, loc.state, loc.city);
  const avatar = extractProfileAvatar(part?.user);
  const pronouns = String(part?.user?.genderPronoun || '').trim();
  const handle = extractTwitterHandle(part?.user);
  const initialSeed = cleanSeedNum(entrant.initialSeedNum);
  const phaseSeed = cleanSeedNum(explicitPhaseSeed);
  const seed = initialSeed ?? phaseSeed;

  // Optional 2v2 Doubles / Team teammate (Start.gg returns 2 participants on team entrants!)
  let partnerName = '';
  let partnerSponsor = '';
  let partnerFlag = '';
  let partnerRegion = '';
  let partnerPronouns = '';
  if (parts.length > 1 && parts[1]) {
    const p2 = parts[1];
    const sp2 = splitSponsorAndName(p2.gamerTag || '', p2.prefix);
    const loc2 = p2.user?.location || {};
    const fl2 = mapLocationToFlags(loc2.country, loc2.state, loc2.city);
    partnerName = sp2.name;
    partnerSponsor = sp2.sponsor;
    partnerFlag = fl2.flag;
    partnerRegion = fl2.region;
    partnerPronouns = String(p2.user?.genderPronoun || '').trim();
  }

  return {
    entrantId: entrant.id != null ? String(entrant.id) : null,
    name,
    sponsor,
    flag,
    region,
    avatar,
    pronouns,
    handle,
    seed,
    initialSeed,
    phaseSeed,
    partnerName,
    partnerSponsor,
    partnerFlag,
    partnerRegion,
    partnerPronouns
  };
}

function normalizeStartGGSlot(slot) {
  const info = normalizeEntrantInfo(slot?.entrant, slot?.seed?.seedNum);
  const rawScore = slot?.standing?.stats?.score?.value;
  const isDq = rawScore === -1;
  const score = (typeof rawScore === 'number' && rawScore >= 0) ? rawScore : 0;
  const prereqId = slot?.prereqId != null ? String(slot.prereqId) : null;
  const prereqType = slot?.prereqType || null;
  const prereqPlacement = slot?.prereqPlacement != null ? Number(slot.prereqPlacement) : null;
  const placement = slot?.standing?.placement != null ? Number(slot.standing.placement) : null;
  if (!info) {
    return {
      entrantId: null,
      name: 'TBD',
      sponsor: '',
      flag: '',
      region: '',
      avatar: '',
      pronouns: '',
      handle: '',
      seed: null,
      initialSeed: null,
      phaseSeed: cleanSeedNum(slot?.seed?.seedNum),
      prereqId,
      prereqType,
      prereqPlacement,
      placement,
      isDq,
      score
    };
  }
  return {
    ...info,
    prereqId,
    prereqType,
    prereqPlacement,
    placement,
    isDq,
    score
  };
}

function normalizeStartGGSet(s, streamNameOverride = '') {
  const rawSlots = Array.isArray(s.slots) ? [...s.slots] : [];
  // Sort strictly by Start.gg slotIndex (0 = top/P1, 1 = bottom/P2) so visual bracket order matches Start.gg
  if (rawSlots.some(sl => sl && sl.slotIndex != null)) {
    rawSlots.sort((a, b) => Number(a?.slotIndex ?? 99) - Number(b?.slotIndex ?? 99));
  }
  const p1Base = normalizeStartGGSlot(rawSlots[0]);
  const p2Base = normalizeStartGGSlot(rawSlots[1]);
  const roundNum = Number(s.round || 0);
  const roundText = s.fullRoundText || (roundNum < 0 ? `Losers Round ${Math.abs(roundNum)}` : `Winners Round ${roundNum || 1}`);
  const { p1Bracket, p2Bracket } = inferBracketBadges(roundText, roundNum);
  // Start.gg states: 1=Created/Open, 2=Active/In Progress, 3=Completed, 6=Called
  const stateMap = { 1: 'open', 2: 'active', 3: 'complete', 6: 'called' };
  const st = stateMap[s.state] || 'open';
  const winnerId = s.winnerId ? String(s.winnerId) : null;
  const p1Obj = { ...p1Base, bracket: p1Bracket };
  const p2Obj = { ...p2Base, bracket: p2Bracket };
  const winnerSide = winnerId && p1Obj.entrantId && winnerId === String(p1Obj.entrantId)
    ? 'p1'
    : (winnerId && p2Obj.entrantId && winnerId === String(p2Obj.entrantId) ? 'p2' : null);
  return {
    id: String(s.id),
    identifier: String(s.identifier || ''),
    provider: 'startgg',
    roundText: roundText.toUpperCase(),
    roundNum,
    displayScore: s.displayScore || '',
    phaseName: s.phaseGroup?.phase?.name || '',
    phaseId: s.phaseGroup?.phase?.id ? String(s.phaseGroup.phase.id) : null,
    phaseOrder: s.phaseGroup?.phase?.phaseOrder != null ? Number(s.phaseGroup.phase.phaseOrder) : null,
    phaseGroupId: s.phaseGroup?.id ? String(s.phaseGroup.id) : null,
    phaseGroupDisplay: s.phaseGroup?.displayIdentifier || '',
    bracketType: s.phaseGroup?.bracketType || s.phaseGroup?.phase?.bracketType || '',
    wPlacement: s.wPlacement != null ? Number(s.wPlacement) : null,
    lPlacement: s.lPlacement != null ? Number(s.lPlacement) : null,
    state: st,
    winnerId,
    streamName: streamNameOverride || s.stream?.streamName || '',
    upset: st === 'complete' ? computeUpsetInfo(p1Obj.seed, p2Obj.seed, winnerSide) : null,
    p1: p1Obj,
    p2: p2Obj
  };
}

function enrichSetsWithSeeds(sets, seedsList) {
  if (!Array.isArray(sets) || !Array.isArray(seedsList) || !seedsList.length) return sets;
  const byEntrantId = new Map();
  const byName = new Map();
  for (const row of seedsList) {
    if (row.entrantId) byEntrantId.set(String(row.entrantId), row);
    if (row.name) byName.set(norm(row.name), row);
  }
  const patchSlot = (slot) => {
    if (!slot || !slot.name || slot.name === 'TBD') return slot;
    const ref = (slot.entrantId && byEntrantId.get(String(slot.entrantId))) || byName.get(norm(slot.name));
    if (!ref) return slot;
    const initialSeed = slot.initialSeed ?? ref.initialSeed ?? null;
    const phaseSeed = slot.phaseSeed ?? ref.phaseSeed ?? null;
    return {
      ...slot,
      initialSeed,
      phaseSeed,
      seed: initialSeed ?? phaseSeed ?? slot.seed ?? null,
      pronouns: slot.pronouns || ref.pronouns || '',
      handle: slot.handle || ref.handle || '',
      flag: slot.flag || ref.flag || '',
      region: slot.region || ref.region || '',
      avatar: slot.avatar || ref.avatar || ''
    };
  };
  return sets.map(s => {
    const p1 = patchSlot(s.p1);
    const p2 = patchSlot(s.p2);
    const winnerSide = s.winnerId && p1?.entrantId && String(s.winnerId) === String(p1.entrantId)
      ? 'p1'
      : (s.winnerId && p2?.entrantId && String(s.winnerId) === String(p2.entrantId) ? 'p2' : null);
    return {
      ...s,
      p1,
      p2,
      upset: s.state === 'complete' ? computeUpsetInfo(p1?.seed, p2?.seed, winnerSide) : null
    };
  });
}

export async function connectStartGG(urlOrSlug, token) {
  const { tournamentSlug, eventSlug } = parseStartGGUrl(urlOrSlug);
  if (!tournamentSlug) throw new Error('Invalid start.gg URL or slug. Example: https://www.start.gg/tournament/my-tournament');

  // 1. Ultra-lightweight metadata + events + tournament logo query (~35 objects, never hits 1000-object limit)
  const metaQuery = `
    query ConnectTournamentMeta($slug: String!) {
      tournament(slug: $slug) {
        id
        name
        slug
        city
        countryCode
        images {
          url
          type
        }
        events {
          id
          name
          slug
          numEntrants
          videogame { name }
          phases {
            id
            name
            numSeeds
            phaseOrder
            bracketType
            groupCount
            state
          }
        }
      }
    }`;

  const data = await startggQuery(token, metaQuery, { slug: tournamentSlug });
  const t = data?.tournament;
  if (!t) throw new Error(`Tournament "${tournamentSlug}" was not found on start.gg.`);
  const { logoUrl, bannerUrl } = extractTournamentImages(t);

  const events = (t.events || []).map(ev => ({
    id: String(ev.id),
    name: ev.name,
    slug: ev.slug,
    numEntrants: ev.numEntrants || 0,
    game: ev.videogame?.name || '',
    phases: (ev.phases || [])
      .map(ph => ({
        id: String(ph.id),
        name: ph.name || 'Bracket',
        numSeeds: Number(ph.numSeeds || 0),
        phaseOrder: Number(ph.phaseOrder || 0),
        bracketType: String(ph.bracketType || ''),
        groupCount: Number(ph.groupCount || 1),
        state: String(ph.state || '')
      }))
      .sort((a, b) => a.phaseOrder - b.phaseOrder)
  }));

  // Pick matched event from URL, else Tekken/SF6/2XKO/Smash/FGC event, else first event
  let selectedEvent = events.find(e => eventSlug && e.slug.toLowerCase() === eventSlug.toLowerCase());
  if (!selectedEvent) selectedEvent = events.find(e => /tekken|street fighter|2xko|smash|fatal fury|mortal kombat/i.test(`${e.name} ${e.game}`));
  if (!selectedEvent) selectedEvent = events[0] || null;

  // 2. Separate Stream Queue query (with automatic low-complexity fallback for huge majors)
  let streamSets = await fetchStartGGStreamQueue(tournamentSlug, token, selectedEvent?.id);

  // 3. Paginated Event Sets + Phase Seeding (strictly <500 objects per request, cached 20s)
  let sets = [];
  let seeding = { phases: selectedEvent?.phases || [], selectedPhaseId: null, seedingAvailable: false, seeds: [] };
  if (selectedEvent) {
    sets = await fetchStartGGEventSets(selectedEvent.id, token);
    try {
      seeding = await fetchStartGGEventSeeds(selectedEvent.id, token, null, selectedEvent.phases);
    } catch {
      seeding = { phases: selectedEvent.phases || [], selectedPhaseId: selectedEvent.phases?.[0]?.id || null, seedingAvailable: false, seeds: [] };
    }
    if (seeding.seeds.length) {
      sets = enrichSetsWithSeeds(sets, seeding.seeds);
      streamSets = enrichSetsWithSeeds(streamSets, seeding.seeds);
    }
  }

  return {
    provider: 'startgg',
    tournament: {
      id: String(t.id),
      name: t.name,
      slug: t.slug,
      location: [t.city, t.countryCode].filter(Boolean).join(', '),
      logoUrl,
      bannerUrl
    },
    events,
    selectedEventId: selectedEvent?.id || null,
    phases: seeding.phases,
    selectedPhaseId: seeding.selectedPhaseId,
    seedingAvailable: seeding.seedingAvailable,
    seeds: seeding.seeds,
    streamQueue: streamSets,
    sets
  };
}

export async function fetchStartGGTournamentLogo(urlOrSlug, token) {
  const { tournamentSlug } = parseStartGGUrl(urlOrSlug);
  if (!tournamentSlug) throw new Error('Enter a valid start.gg tournament URL or slug first.');
  const q = `
    query TournamentLogoOnly($slug: String!) {
      tournament(slug: $slug) {
        id
        name
        slug
        images { url type }
      }
    }`;
  const data = await startggQuery(token, q, { slug: tournamentSlug });
  const t = data?.tournament;
  if (!t) throw new Error(`Tournament "${tournamentSlug}" not found on start.gg.`);
  const { logoUrl, bannerUrl } = extractTournamentImages(t);
  return { name: t.name, slug: t.slug, logoUrl, bannerUrl };
}

async function fetchStartGGStreamQueue(tournamentSlug, token, preferredEventId) {
  const fullQuery = `
    query TournamentStreamQueue($slug: String!) {
      tournament(slug: $slug) {
        streamQueue {
          stream { streamName }
          sets {
            id
            state
            round
            fullRoundText
            winnerId
            event { id name }
            slots {
              prereqId
              prereqType
              seed { id seedNum }
              standing { stats { score { value } } }
              entrant {
                id
                name
                initialSeedNum
                participants {
                  gamerTag
                  prefix
                  user {
                    genderPronoun
                    location { country state city }
                    images(type: "profile") { url type }
                  }
                }
              }
            }
          }
        }
      }
    }`;

  const slimQuery = `
    query TournamentStreamQueueSlim($slug: String!) {
      tournament(slug: $slug) {
        streamQueue {
          stream { streamName }
          sets {
            id
            state
            round
            fullRoundText
            winnerId
            event { id name }
            slots {
              prereqId
              prereqType
              seed { seedNum }
              standing { stats { score { value } } }
              entrant {
                id
                name
                initialSeedNum
                participants { gamerTag prefix }
              }
            }
          }
        }
      }
    }`;

  let sqData = null;
  try {
    sqData = await startggQuery(token, fullQuery, { slug: tournamentSlug });
  } catch (err) {
    if (/complexity/i.test(err.message)) {
      sqData = await startggQuery(token, slimQuery, { slug: tournamentSlug });
    } else {
      throw err;
    }
  }

  const streamSets = [];
  for (const q of (sqData?.tournament?.streamQueue || [])) {
    const sName = q.stream?.streamName || 'Stream';
    for (const s of (q.sets || [])) {
      const evId = s.event?.id ? String(s.event.id) : null;
      const normSet = normalizeStartGGSet(s, sName);
      normSet.eventId = evId;
      streamSets.push(normSet);
    }
  }

  // If the tournament has multiple games on streamQueue, keep selected event sets first (or only them if present)
  if (preferredEventId) {
    const matching = streamSets.filter(s => s.eventId === String(preferredEventId));
    if (matching.length > 0) return matching;
  }
  return streamSets;
}

export async function fetchStartGGEventSets(eventId, token) {
  const buildQuery = (includeLocation) => `
    query EventSets($eventId: ID!, $page: Int!, $perPage: Int!) {
      event(id: $eventId) {
        id
        sets(page: $page, perPage: $perPage, sortType: MAGIC) {
          pageInfo { totalPages }
          nodes {
            id
            state
            round
            fullRoundText
            winnerId
            stream { streamName }
            phaseGroup { phase { id name } }
            slots {
              prereqId
              prereqType
              seed { id seedNum }
              standing { stats { score { value } } }
              entrant {
                id
                name
                initialSeedNum
                participants {
                  gamerTag
                  prefix
                  ${includeLocation ? 'user { genderPronoun location { country state city } images(type: "profile") { url type } }' : ''}
                }
              }
            }
          }
        }
      }
    }`;

  // Fetch up to 2 pages x 20 sets (= 40 sets), keeping every single GraphQL request ~380 objects (<1000 max!)
  const fetchPage = async (page, perPage, includeLocation) => {
    try {
      return await startggQuery(token, buildQuery(includeLocation), { eventId, page, perPage });
    } catch (err) {
      if (/complexity/i.test(err.message)) {
        if (perPage > 10) return fetchPage(page, 10, includeLocation);
        if (includeLocation) return fetchPage(page, 15, false);
      }
      throw err;
    }
  };

  const allNodes = [];
  for (let page = 1; page <= 2; page++) {
    const data = await fetchPage(page, 20, true);
    const conn = data?.event?.sets;
    const nodes = conn?.nodes || [];
    allNodes.push(...nodes);
    if (!conn?.pageInfo?.totalPages || page >= conn.pageInfo.totalPages) break;
  }

  return allNodes
    .filter(s => s.slots?.some(sl => sl?.entrant))
    .map(s => normalizeStartGGSet(s));
}

export async function fetchStartGGEventSeeds(eventId, token, phaseId = null, knownPhases = null, forceRefresh = false) {
  if (!eventId) throw new Error('Connect a start.gg event first.');
  const cacheKey = `startgg:${eventId}:${phaseId || 'auto'}`;
  if (!forceRefresh) {
    const cached = getCachedSeeds(cacheKey);
    if (cached) return cached;
  }

  let phases = Array.isArray(knownPhases) && knownPhases.length ? knownPhases : null;
  if (!phases) {
    const phQuery = `
      query EventPhases($eventId: ID!) {
        event(id: $eventId) {
          id
          name
          phases {
            id
            name
            numSeeds
            phaseOrder
          }
        }
      }`;
    const phData = await startggQuery(token, phQuery, { eventId });
    phases = (phData?.event?.phases || [])
      .map(ph => ({ id: String(ph.id), name: ph.name || 'Bracket', numSeeds: Number(ph.numSeeds || 0), phaseOrder: Number(ph.phaseOrder || 0) }))
      .sort((a, b) => a.phaseOrder - b.phaseOrder);
  }

  const chosenPhase = (phaseId && phases.find(p => String(p.id) === String(phaseId)))
    || phases.find(p => p.numSeeds > 0)
    || phases[0]
    || null;

  if (!chosenPhase) {
    const emptyRes = { phases, selectedPhaseId: null, seedingAvailable: false, seeds: [] };
    setCachedSeeds(cacheKey, emptyRes);
    return emptyRes;
  }

  const buildSeedsQuery = (includeUserDetails) => `
    query PhaseSeeds($phaseId: ID!, $page: Int!, $perPage: Int!) {
      phase(id: $phaseId) {
        id
        name
        numSeeds
        seeds(query: { page: $page, perPage: $perPage }) {
          pageInfo { totalPages }
          nodes {
            id
            seedNum
            entrant {
              id
              name
              initialSeedNum
              participants {
                id
                gamerTag
                prefix
                ${includeUserDetails ? 'user { genderPronoun location { country state city } images(type: "profile") { url type } authorizations(types: [TWITTER]) { externalUsername } }' : ''}
              }
            }
          }
        }
      }
    }`;

  const fetchSeedPage = async (page, perPage, includeUserDetails) => {
    try {
      return await startggQuery(token, buildSeedsQuery(includeUserDetails), { phaseId: chosenPhase.id, page, perPage });
    } catch (err) {
      if (/complexity/i.test(err.message)) {
        if (perPage > 20) return fetchSeedPage(page, 20, includeUserDetails);
        if (includeUserDetails) return fetchSeedPage(page, 40, false);
      }
      throw err;
    }
  };

  const seeds = [];
  for (let page = 1; page <= 5; page++) {
    const data = await fetchSeedPage(page, 40, true);
    const conn = data?.phase?.seeds;
    const nodes = conn?.nodes || [];
    for (const node of nodes) {
      const info = normalizeEntrantInfo(node?.entrant, node?.seedNum);
      if (info && info.name && info.name !== 'TBD') {
        seeds.push({
          ...info,
          phaseId: chosenPhase.id,
          phaseName: chosenPhase.name
        });
      }
    }
    if (!conn?.pageInfo?.totalPages || page >= conn.pageInfo.totalPages) break;
  }

  seeds.sort((a, b) => {
    const sa = a.phaseSeed ?? a.initialSeed ?? 99999;
    const sb = b.phaseSeed ?? b.initialSeed ?? 99999;
    return sa - sb;
  });

  const seedingAvailable = seeds.some(s => Boolean(s.initialSeed || s.phaseSeed));
  const out = {
    phases,
    selectedPhaseId: chosenPhase.id,
    seedingAvailable,
    seeds
  };
  setCachedSeeds(cacheKey, out);
  return out;
}

export async function fetchStartGGEventEntrantsAll(eventId, token, opts = {}) {
  if (!eventId) throw new Error('Connect a start.gg event first.');
  const maxPages = Math.max(1, Math.min(80, Number(opts.maxPages || 40)));
  const initialPerPage = Math.max(10, Math.min(60, Number(opts.perPage || 50)));
  const queryRunner = typeof opts.queryFn === 'function' ? opts.queryFn : startggQuery;

  const buildQuery = (includeUserDetails) => `
    query EventEntrantsAll($eventId: ID!, $page: Int!, $perPage: Int!) {
      event(id: $eventId) {
        id
        numEntrants
        entrants(query: { page: $page, perPage: $perPage }) {
          pageInfo { total totalPages }
          nodes {
            id
            name
            initialSeedNum
            participants {
              gamerTag
              prefix
              ${includeUserDetails ? 'user { genderPronoun location { country state city } images(type: "profile") { url type } authorizations(types: [TWITTER]) { externalUsername } }' : ''}
            }
          }
        }
      }
    }`;

  let activePerPage = initialPerPage;
  let activeIncludeUser = opts.includeUserDetails !== false;

  const fetchPage = async (page, perPage, includeUserDetails) => {
    try {
      return await queryRunner(token, buildQuery(includeUserDetails), { eventId, page, perPage });
    } catch (err) {
      if (/complexity/i.test(String(err?.message || ''))) {
        if (perPage > 25) {
          activePerPage = 25;
          return fetchPage(page, 25, includeUserDetails);
        }
        if (includeUserDetails) {
          activeIncludeUser = false;
          activePerPage = 40;
          return fetchPage(page, 40, false);
        }
        if (perPage > 15) {
          activePerPage = 15;
          return fetchPage(page, 15, false);
        }
      }
      throw err;
    }
  };

  const byId = new Map();
  const list = [];
  let totalPages = 1;
  let totalCount = 0;
  let pagesFetched = 0;

  for (let page = 1; page <= maxPages; page++) {
    // Gentle rate-limit pacing for large majors (256+ entrants)
    if (page > 4 && typeof opts.queryFn !== 'function') {
      await new Promise(r => setTimeout(r, 110));
    }
    const data = await fetchPage(page, activePerPage, activeIncludeUser);
    const ev = data?.event;
    const conn = ev?.entrants;
    const nodes = conn?.nodes || [];
    pagesFetched = page;
    totalPages = Number(conn?.pageInfo?.totalPages || page);
    totalCount = Number(conn?.pageInfo?.total || ev?.numEntrants || totalCount || 0);

    for (const ent of nodes) {
      const info = normalizeEntrantInfo(ent);
      if (!info?.name) continue;
      const stableKey = info.entrantId ? `id:${info.entrantId}` : `nm:${norm(info.name)}`;
      if (byId.has(stableKey)) continue;
      const row = {
        entrantId: info.entrantId,
        name: info.name,
        sponsor: info.sponsor || '',
        flag: info.flag || '',
        region: info.region || '',
        avatar: info.avatar || '',
        pronouns: info.pronouns || '',
        handle: info.handle || '',
        seed: info.initialSeed ?? null,
        initialSeed: info.initialSeed ?? null,
        phaseSeed: null,
        poolId: '',
        poolName: '',
        phaseName: '',
        placement: null,
        isPlacementFinal: false,
        wins: 0,
        losses: 0,
        record: '',
        status: 'pending',
        character: ''
      };
      byId.set(stableKey, row);
      list.push(row);
    }

    if (!conn?.pageInfo?.totalPages || page >= totalPages || nodes.length === 0) break;
  }

  return {
    entrants: list,
    totalCount: Math.max(totalCount, list.length),
    pagesFetched,
    totalPages,
    truncated: pagesFetched < totalPages
  };
}

export async function fetchStartGGEntrants(eventId, token) {
  const res = await fetchStartGGEventEntrantsAll(eventId, token);
  return res.entrants;
}

/**
 * Consolidates entrants across event.entrants, phase seeds, pools, standings & sets
 * using stable `entrantId` keys — ZERO duplicates, supports unlimited tournament sizes (16..512+).
 */
export function consolidateTournamentEntrants({
  entrants = [],
  seeds = [],
  pools = [],
  standings = [],
  sets = []
} = {}) {
  const map = new Map();
  const byNameFallback = new Map();

  const getOrCreate = (raw) => {
    if (!raw) return null;
    const rawName = String(raw.name || '').trim();
    const idStr = raw.entrantId != null && String(raw.entrantId).trim() !== '' ? String(raw.entrantId).trim() : null;
    if (!idStr && (!rawName || rawName.toUpperCase() === 'TBD')) return null;

    const idKey = idStr ? `id:${idStr}` : null;
    const nameKey = rawName ? `nm:${norm(rawName)}` : null;

    let entry = (idKey && map.get(idKey)) || (nameKey && byNameFallback.get(nameKey)) || null;
    if (!entry) {
      const seedVal = cleanSeedNum(raw.initialSeed ?? raw.seed ?? raw.phaseSeed);
      entry = {
        entrantId: idStr,
        name: rawName || 'TBD',
        sponsor: String(raw.sponsor || ''),
        flag: String(raw.flag || ''),
        region: String(raw.region || ''),
        avatar: String(raw.avatar || ''),
        pronouns: String(raw.pronouns || ''),
        handle: String(raw.handle || ''),
        seed: seedVal,
        initialSeed: cleanSeedNum(raw.initialSeed ?? raw.seed),
        phaseSeed: cleanSeedNum(raw.phaseSeed),
        poolId: String(raw.poolId || ''),
        poolName: String(raw.poolName || ''),
        phaseName: String(raw.phaseName || ''),
        placement: raw.placement != null ? Number(raw.placement) : (raw.place != null ? Number(raw.place) : null),
        isPlacementFinal: Boolean(raw.isPlacementFinal ?? raw.isFinal),
        wins: Number(raw.wins ?? 0),
        losses: Number(raw.losses ?? 0),
        record: String(raw.record || ''),
        status: String(raw.status || 'pending'),
        character: String(raw.character || '')
      };
      const primaryKey = idKey || nameKey;
      map.set(primaryKey, entry);
      if (nameKey && !byNameFallback.has(nameKey)) byNameFallback.set(nameKey, entry);
      return entry;
    }

    // Upgrade identity if previously created without entrantId
    if (idStr && !entry.entrantId) {
      entry.entrantId = idStr;
      map.set(`id:${idStr}`, entry);
    }
    if ((!entry.name || entry.name === 'TBD') && rawName && rawName !== 'TBD') entry.name = rawName;
    if (!entry.sponsor && raw.sponsor) entry.sponsor = String(raw.sponsor);
    if (!entry.flag && raw.flag) entry.flag = String(raw.flag);
    if (!entry.region && raw.region) entry.region = String(raw.region);
    if (!entry.avatar && raw.avatar) entry.avatar = String(raw.avatar);
    if (!entry.pronouns && raw.pronouns) entry.pronouns = String(raw.pronouns);
    if (!entry.handle && raw.handle) entry.handle = String(raw.handle);
    if (!entry.character && raw.character) entry.character = String(raw.character);
    const inSeed = cleanSeedNum(raw.initialSeed ?? raw.seed);
    if (inSeed && !entry.initialSeed) entry.initialSeed = inSeed;
    if (inSeed && !entry.seed) entry.seed = inSeed;
    const phSeed = cleanSeedNum(raw.phaseSeed);
    if (phSeed && !entry.phaseSeed) entry.phaseSeed = phSeed;
    if (!entry.seed && phSeed) entry.seed = phSeed;
    if (raw.poolId && !entry.poolId) entry.poolId = String(raw.poolId);
    if (raw.poolName && !entry.poolName) entry.poolName = String(raw.poolName);
    if (raw.phaseName && !entry.phaseName) entry.phaseName = String(raw.phaseName);
    return entry;
  };

  // 1. Base event entrants (authoritative full roster)
  for (const e of (Array.isArray(entrants) ? entrants : [])) getOrCreate(e);

  // 2. Phase seeds (adds initial/phase seeding + user location/twitter details)
  for (const s of (Array.isArray(seeds) ? seeds : [])) {
    const row = getOrCreate(s);
    if (!row) continue;
    if (s.phaseName && !row.phaseName) row.phaseName = String(s.phaseName);
  }

  // 3. Pools (assigns exact poolName/poolId + live pool W-L & pool status)
  for (const pool of (Array.isArray(pools) ? pools : [])) {
    const pId = String(pool?.id || '');
    const pName = String(pool?.name || '');
    for (const pl of (Array.isArray(pool?.players) ? pool.players : [])) {
      const row = getOrCreate(pl);
      if (!row) continue;
      if (pId) row.poolId = pId;
      if (pName) row.poolName = pName;
      if (pl.wins != null || pl.losses != null) {
        row.wins = Number(pl.wins ?? row.wins ?? 0);
        row.losses = Number(pl.losses ?? row.losses ?? 0);
        if (row.wins > 0 || row.losses > 0) row.record = `${row.wins}-${row.losses}`;
      }
      const st = String(pl.status || '').toLowerCase();
      if (st === 'out') row.status = 'eliminated';
      else if (st === 'winners') row.status = 'winners';
      else if (st === 'losers') row.status = 'losers';
      else if (st === 'alive' && (row.wins > 0 || row.losses > 0 || pool.status === 'live')) row.status = 'active';
    }
  }

  // 4. Standings (applies official placement + final/provisional status)
  for (const stRow of (Array.isArray(standings) ? standings : [])) {
    const row = getOrCreate(stRow);
    if (!row) continue;
    if (stRow.place != null) row.placement = Number(stRow.place);
    else if (stRow.placement != null) row.placement = Number(stRow.placement);
    if (stRow.isFinal != null) row.isPlacementFinal = Boolean(stRow.isFinal);
    if (stRow.record) row.record = String(stRow.record);
    if (stRow.wins != null) row.wins = Number(stRow.wins);
    if (stRow.losses != null) row.losses = Number(stRow.losses);
    const sLow = String(stRow.status || '').toLowerCase();
    if (sLow === 'out') row.status = 'eliminated';
    else if (sLow === 'winners') row.status = 'winners';
    else if (sLow === 'losers') row.status = 'losers';
    else if (sLow === 'alive' && row.status === 'pending' && (row.wins > 0 || row.losses > 0)) row.status = 'active';
  }

  // 5. Sets (detects DQ / active sets cleanly without overriding final placement)
  for (const s of (Array.isArray(sets) ? sets : [])) {
    for (const side of ['p1', 'p2']) {
      const pl = s?.[side];
      if (!pl || (!pl.entrantId && (!pl.name || pl.name === 'TBD'))) continue;
      const row = getOrCreate(pl);
      if (!row) continue;
      if (pl.isDq && row.status !== 'winners') row.status = 'dq';
      else if ((s.state === 'active' || s.state === 'called') && row.status === 'pending') row.status = 'active';
    }
  }

  // Deduplicate map values (in case an entry was registered under both nm: and id:)
  const unique = [...new Set(map.values())];
  unique.sort((a, b) => {
    const sa = a.seed ?? 999999;
    const sb = b.seed ?? 999999;
    if (sa !== sb) return sa - sb;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
  return unique;
}

export async function fetchStartGGStandings(eventId, token, limit = 12) {
  if (!eventId) throw new Error('Connect a start.gg event first.');
  const maxRows = Math.max(8, Math.min(64, Number(limit || 12)));
  const perPage = Math.min(32, maxRows);
  const maxPages = Math.ceil(maxRows / perPage);

  const buildQuery = (includeUserDetails) => `
    query EventStandings($eventId: ID!, $page: Int!, $perPage: Int!) {
      event(id: $eventId) {
        id
        name
        state
        numEntrants
        videogame { name }
        tournament {
          name
          slug
          city
          countryCode
          images { url type }
        }
        standings(query: { perPage: $perPage, page: $page }) {
          pageInfo { totalPages total }
          nodes {
            placement
            isFinal
            entrant {
              id
              name
              initialSeedNum
              participants {
                gamerTag
                prefix
                ${includeUserDetails ? 'user { genderPronoun location { country state city } images(type: "profile") { url type } authorizations(types: [TWITTER]) { externalUsername } }' : ''}
              }
            }
          }
        }
      }
    }`;

  const fetchPage = async (page, pp, includeUserDetails) => {
    try {
      return await startggQuery(token, buildQuery(includeUserDetails), { eventId, page, perPage: pp });
    } catch (err) {
      if (/complexity/i.test(err.message)) {
        if (pp > 16) return fetchPage(page, 16, includeUserDetails);
        if (includeUserDetails) return fetchPage(page, 32, false);
      }
      throw err;
    }
  };

  let evMeta = null;
  const allNodes = [];
  for (let page = 1; page <= maxPages; page++) {
    const data = await fetchPage(page, perPage, true);
    const ev = data?.event;
    if (!ev) {
      if (page === 1) throw new Error('Event standings not found on start.gg.');
      break;
    }
    if (!evMeta) evMeta = ev;
    const conn = ev.standings;
    const nodes = conn?.nodes || [];
    allNodes.push(...nodes);
    if (allNodes.length >= maxRows || !conn?.pageInfo?.totalPages || page >= conn.pageInfo.totalPages) break;
  }

  const t = evMeta.tournament || {};
  const { logoUrl } = extractTournamentImages(t);
  const rawState = String(evMeta.state || '').toUpperCase();
  const isCompleted = rawState === 'COMPLETED';
  const status = isCompleted ? 'completed' : (rawState === 'ACTIVE' || allNodes.length > 0 ? 'live' : 'upcoming');

  // If event hasn't generated standings yet (e.g. upcoming), populate cleanly from official seeding!
  let placements = [];
  if (allNodes.length > 0) {
    placements = allNodes.slice(0, maxRows).map((n, idx) => {
      const ent = n.entrant || {};
      const info = normalizeEntrantInfo(ent);
      const place = Number(n.placement || (idx + 1));
      const isFinal = Boolean(n.isFinal);
      let rowStatus = 'alive';
      if (isCompleted) {
        rowStatus = place === 1 ? 'winners' : 'out';
      } else if (isFinal) {
        rowStatus = place === 1 ? 'winners' : 'out';
      } else {
        rowStatus = place <= 4 ? 'winners' : 'alive';
      }
      return {
        entrantId: info?.entrantId || (ent.id != null ? String(ent.id) : null),
        place,
        name: info?.name || `Player ${idx + 1}`,
        sponsor: info?.sponsor || '',
        flag: info?.flag || '',
        region: info?.region || '',
        seed: info?.initialSeed ?? null,
        initialSeed: info?.initialSeed ?? null,
        character: '',
        avatar: info?.avatar || '',
        handle: info?.handle || '',
        wins: null,
        losses: null,
        record: '',
        status: rowStatus,
        isFinal
      };
    });
  } else {
    try {
      const seeding = await fetchStartGGEventSeeds(eventId, token, null, null, false);
      placements = (seeding.seeds || []).slice(0, maxRows).map((s, idx) => ({
        entrantId: s.entrantId || null,
        place: idx + 1,
        name: s.name || `Player ${idx + 1}`,
        sponsor: s.sponsor || '',
        flag: s.flag || '',
        region: s.region || '',
        seed: s.initialSeed ?? s.seed ?? (idx + 1),
        initialSeed: s.initialSeed ?? s.seed ?? (idx + 1),
        character: '',
        avatar: s.avatar || '',
        handle: s.handle || '',
        wins: 0,
        losses: 0,
        record: '0-0',
        status: 'alive',
        isFinal: false
      }));
    } catch { /* leave empty */ }
  }

  return {
    provider: 'startgg',
    tournamentName: t.name || evMeta.name || 'Tournament',
    tournamentSlug: t.slug || '',
    eventName: evMeta.name || '',
    gameName: evMeta.videogame?.name || '',
    entrantsCount: Number(evMeta.numEntrants || 0),
    location: [t.city, t.countryCode].filter(Boolean).join(', '),
    logoUrl,
    status,
    isCompleted,
    placements
  };
}

export async function reportStartGGSet({ setId, winnerEntrantId, p1EntrantId, p2EntrantId, p1Score, p2Score, token }) {
  if (!setId || !winnerEntrantId) throw new Error('Missing setId or winnerEntrantId for start.gg report.');
  const s1 = Math.max(0, Number(p1Score || 0));
  const s2 = Math.max(0, Number(p2Score || 0));

  // Build game-by-game records so start.gg records the exact score (e.g., 3-1)
  const gameData = [];
  let gameNum = 1;
  const winnerIsP1 = String(winnerEntrantId) === String(p1EntrantId);
  const loserId = winnerIsP1 ? p2EntrantId : p1EntrantId;
  const loserWins = winnerIsP1 ? s2 : s1;
  const winnerWins = winnerIsP1 ? s1 : s2;

  for (let i = 0; i < loserWins; i++) {
    if (loserId) gameData.push({ winnerId: loserId, gameNum: gameNum++ });
  }
  for (let i = 0; i < Math.max(1, winnerWins); i++) {
    gameData.push({ winnerId: winnerEntrantId, gameNum: gameNum++ });
  }

  const mutation = `
    mutation ReportSet($setId: ID!, $winnerId: ID!, $gameData: [BracketSetGameDataInput]) {
      reportBracketSet(setId: $setId, winnerId: $winnerId, gameData: $gameData) {
        id
        state
      }
    }`;

  const data = await startggQuery(token, mutation, {
    setId,
    winnerId: winnerEntrantId,
    gameData
  });
  return { ok: true, result: data?.reportBracketSet };
}

/* =========================================================================
   CHALLONGE REST API V1 CLIENT (Final Stage + Group Stages + Standings up to Top 64)
   ========================================================================= */
function mapChallongeRoundName(round, maxWinRound, minLosRound, isDoubleElim = true) {
  if (round > 0) {
    if (isDoubleElim) {
      if (round === maxWinRound) return 'GRAND FINAL';
      if (round === maxWinRound - 1) return 'WINNERS FINAL';
      if (round === maxWinRound - 2) return 'WINNERS SEMI-FINAL';
      if (round === maxWinRound - 3) return 'WINNERS QUARTER-FINAL';
    } else {
      if (round === maxWinRound) return 'GRAND FINAL';
      if (round === maxWinRound - 1) return 'SEMI-FINAL';
      if (round === maxWinRound - 2) return 'QUARTER-FINAL';
    }
    return `WINNERS ROUND ${round}`;
  }
  if (round < 0) {
    if (round === minLosRound) return 'LOSERS FINAL';
    if (round === minLosRound + 1) return 'LOSERS SEMI-FINAL';
    if (round === minLosRound + 2) return 'LOSERS QUARTER-FINAL';
    return `LOSERS ROUND ${Math.abs(round)}`;
  }
  return 'ROUND 1';
}

function parseChallongeScores(scoresCsv) {
  const raw = String(scoresCsv || '').trim();
  if (!raw) return [0, 0];
  const parts = raw.split(',').map(s => s.trim()).filter(Boolean);
  if (parts.length === 1) {
    const m = parts[0].match(/^(-?\d+)\s*-\s*(-?\d+)$/);
    if (!m) return [0, 0];
    return [Math.max(0, parseInt(m[1], 10)), Math.max(0, parseInt(m[2], 10))];
  }
  // Multi-set CSV (e.g. "1-0,0-1,1-0"): sum wins or take cumulative
  let s1 = 0, s2 = 0;
  for (const seg of parts) {
    const m = seg.match(/^(-?\d+)\s*-\s*(-?\d+)$/);
    if (!m) continue;
    const a = parseInt(m[1], 10), b = parseInt(m[2], 10);
    if (a > b) s1++;
    else if (b > a) s2++;
  }
  return [s1, s2];
}

function buildChallongeParticipantMaps(rawParticipants) {
  const participantsById = new Map();
  const groupPlayerToParticipant = new Map();
  const participantsList = [];

  for (const wrap of (rawParticipants || [])) {
    const p = wrap.participant || wrap;
    const { sponsor, name } = splitSponsorAndName(p.display_name || p.name || p.username || 'Player');
    const sNum = cleanSeedNum(p.seed);
    const info = {
      entrantId: String(p.id),
      groupPlayerIds: Array.isArray(p.group_player_ids) ? p.group_player_ids.map(id => String(id)) : [],
      finalRank: p.final_rank != null ? Number(p.final_rank) : null,
      name,
      sponsor,
      flag: '',
      region: '',
      pronouns: '',
      handle: p.challonge_username ? `@${p.challonge_username}` : '',
      seed: sNum,
      initialSeed: sNum,
      phaseSeed: sNum,
      character: ''
    };
    participantsById.set(String(p.id), info);
    for (const gpid of info.groupPlayerIds) {
      groupPlayerToParticipant.set(String(gpid), info);
    }
    if (name) participantsList.push(info);
  }
  return { participantsById, groupPlayerToParticipant, participantsList };
}

function normalizeChallongeMatchList(rawMatches, participantsById, groupPlayerToParticipant, opts = {}) {
  const { isDoubleElim = true, bracketType = '', phaseId = 'main', phaseName = 'Main Bracket', groupLabel = '' } = opts;
  const winRounds = rawMatches.map(m => Number(m.round || 0)).filter(r => r > 0);
  const losRounds = rawMatches.map(m => Number(m.round || 0)).filter(r => r < 0);
  const maxWin = winRounds.length ? Math.max(...winRounds) : 1;
  const minLos = losRounds.length ? Math.min(...losRounds) : -1;
  const hasLosers = losRounds.length > 0;
  const effDe = isDoubleElim && hasLosers;
  const maxRoundMatches = rawMatches.filter(m => Number(m.round || 0) === maxWin)
    .sort((a, b) => Number(a.suggested_play_order ?? a.id ?? 0) - Number(b.suggested_play_order ?? b.id ?? 0));
  const gfResetId = (effDe && maxRoundMatches.length > 1) ? String(maxRoundMatches[maxRoundMatches.length - 1].id) : null;

  const lookupPlayer = (rawId) => {
    if (rawId == null) return null;
    const key = String(rawId);
    return participantsById.get(key) || groupPlayerToParticipant.get(key) || null;
  };

  return rawMatches.map(m => {
    const idStr = String(m.id);
    const rNum = Number(m.round || 0);
    let roundText = bracketType === 'ROUND_ROBIN'
      ? `ROUND ${Math.max(1, Math.abs(rNum))}`
      : mapChallongeRoundName(rNum, maxWin, minLos, effDe);
    if (gfResetId && idStr === gfResetId) roundText = 'GRAND FINAL RESET';

    const [s1, s2] = parseChallongeScores(m.scores_csv);
    const { p1Bracket, p2Bracket } = inferBracketBadges(roundText, rNum);
    const p1Found = lookupPlayer(m.player1_id);
    const p2Found = lookupPlayer(m.player2_id);
    const emptyP = { entrantId: null, name: 'TBD', sponsor: '', flag: '', region: '', seed: null, initialSeed: null, phaseSeed: null, pronouns: '', handle: '' };
    const p1Info = p1Found || emptyP;
    const p2Info = p2Found || emptyP;
    const st = m.state === 'complete' ? 'complete' : (m.underway_at ? 'active' : (m.state === 'open' ? 'open' : 'pending'));
    // Normalize winner_id through participant map so group_player_ids match entrantId!
    const winPlayer = lookupPlayer(m.winner_id);
    const winnerId = winPlayer ? String(winPlayer.entrantId) : (m.winner_id ? String(m.winner_id) : null);
    const winnerSide = winnerId && p1Info.entrantId && winnerId === String(p1Info.entrantId)
      ? 'p1'
      : (winnerId && p2Info.entrantId && winnerId === String(p2Info.entrantId) ? 'p2' : null);

    return {
      id: idStr,
      identifier: String(m.identifier || m.suggested_play_order || ''),
      suggestedPlayOrder: m.suggested_play_order != null ? Number(m.suggested_play_order) : null,
      provider: 'challonge',
      roundText,
      roundNum: rNum,
      phaseId,
      phaseName,
      phaseGroupId: m.group_id != null ? String(m.group_id) : null,
      phaseGroupDisplay: groupLabel,
      bracketType: bracketType || (effDe ? 'DOUBLE_ELIMINATION' : 'SINGLE_ELIMINATION'),
      state: st,
      winnerId,
      streamName: m.underway_at ? 'Live' : '',
      upset: st === 'complete' ? computeUpsetInfo(p1Info.seed, p2Info.seed, winnerSide) : null,
      p1: {
        ...p1Info,
        prereqId: m.player1_prereq_match_id ? String(m.player1_prereq_match_id) : null,
        prereqIsLoser: Boolean(m.player1_is_prereq_match_loser),
        score: s1,
        bracket: p1Bracket
      },
      p2: {
        ...p2Info,
        prereqId: m.player2_prereq_match_id ? String(m.player2_prereq_match_id) : null,
        prereqIsLoser: Boolean(m.player2_is_prereq_match_loser),
        score: s2,
        bracket: p2Bracket
      }
    };
  });
}

async function fetchChallongeTournamentRaw(urlOrSlug, apiKey) {
  const { slug } = parseChallongeUrl(urlOrSlug);
  if (!slug) throw new Error('Invalid Challonge URL or slug. Example: https://challonge.com/my_tournament');
  if (!apiKey || !String(apiKey).trim()) {
    throw new Error('Please paste your free Challonge API key (challonge.com/settings/developer).');
  }
  const url = `${CHALLONGE_BASE}/tournaments/${encodeURIComponent(slug)}.json?api_key=${encodeURIComponent(String(apiKey).trim())}&include_participants=1&include_matches=1`;
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const errMsg = Array.isArray(json?.errors) ? json.errors.join(' · ') : res.statusText;
    throw new Error(`Challonge HTTP ${res.status}: ${errMsg}`);
  }
  const t = json?.tournament;
  if (!t) throw new Error('Unexpected response from Challonge.');
  return { slug, t };
}

export async function connectChallonge(urlOrSlug, apiKey) {
  const { slug, t } = await fetchChallongeTournamentRaw(urlOrSlug, apiKey);
  const { participantsById, groupPlayerToParticipant, participantsList } = buildChallongeParticipantMaps(t.participants);
  const rawMatches = (t.matches || []).map(w => w.match || w);

  const hasGroups = Boolean(t.group_stages_enabled) || rawMatches.some(m => m.group_id != null);
  const finalRaw = rawMatches.filter(m => m.group_id == null);
  const groupRaw = rawMatches.filter(m => m.group_id != null);
  const tTypeStr = String(t.tournament_type || '').toLowerCase();
  const isDe = tTypeStr.includes('double');
  const finalBracketType = tTypeStr.includes('round robin') ? 'ROUND_ROBIN' : (tTypeStr.includes('swiss') ? 'SWISS' : (isDe ? 'DOUBLE_ELIMINATION' : 'SINGLE_ELIMINATION'));

  const finalSets = normalizeChallongeMatchList(finalRaw, participantsById, groupPlayerToParticipant, {
    isDoubleElim: isDe,
    bracketType: finalBracketType,
    phaseId: 'final',
    phaseName: hasGroups ? 'Final Stage' : 'Main Bracket'
  });

  // Group stage sets (sorted by group_id)
  const groupIds = [...new Set(groupRaw.map(m => String(m.group_id)))].sort((a, b) => Number(a) - Number(b));
  const groupSets = [];
  groupIds.forEach((gid, idx) => {
    const gLetter = String.fromCharCode(65 + (idx % 26)) + (idx >= 26 ? String(Math.floor(idx / 26)) : '');
    const gMatches = groupRaw.filter(m => String(m.group_id) === gid);
    const gHasNeg = gMatches.some(m => Number(m.round || 0) < 0);
    const gType = gHasNeg ? 'DOUBLE_ELIMINATION' : 'ROUND_ROBIN';
    groupSets.push(...normalizeChallongeMatchList(gMatches, participantsById, groupPlayerToParticipant, {
      isDoubleElim: gHasNeg,
      bracketType: gType,
      phaseId: 'groups',
      phaseName: 'Group Stage / Pools',
      groupLabel: gLetter
    }));
  });

  const allSetsWithPlayers = [...finalSets, ...groupSets].filter(s => s.p1?.entrantId || s.p2?.entrantId);
  const seedsSorted = [...participantsList].sort((a, b) => (a.seed ?? 99999) - (b.seed ?? 99999));
  const seedingAvailable = seedsSorted.some(p => Boolean(p.seed));
  const phases = [];
  if (hasGroups) {
    phases.push({ id: 'groups', name: `Group Stage (${groupIds.length} Pools)`, numSeeds: seedsSorted.length, phaseOrder: 1, bracketType: 'ROUND_ROBIN', groupCount: groupIds.length });
  }
  phases.push({ id: 'final', name: hasGroups ? 'Final Stage' : 'Main Bracket', numSeeds: seedsSorted.length, phaseOrder: hasGroups ? 2 : 1, bracketType: finalBracketType, groupCount: 1 });
  const challongeLogo = String(t.organization_logo_url || t.logo_url || t.avatar_url || t.image_url || '').trim();

  return {
    provider: 'challonge',
    tournament: {
      id: String(t.id),
      name: t.name,
      slug,
      location: t.game_name || 'Challonge',
      logoUrl: challongeLogo,
      groupStagesEnabled: hasGroups,
      tournamentType: finalBracketType
    },
    events: [{ id: slug, name: t.game_name || t.name, slug, numEntrants: participantsList.length, game: t.game_name || '', phases }],
    selectedEventId: slug,
    phases,
    selectedPhaseId: 'final',
    seedingAvailable,
    seeds: seedsSorted,
    streamQueue: allSetsWithPlayers.filter(s => s.state === 'active' || s.state === 'open').slice(0, 8),
    sets: allSetsWithPlayers,
    finalSets,
    groupSets,
    participants: participantsList
  };
}

export async function fetchChallongeTournamentLogo(urlOrSlug, apiKey) {
  const { slug } = parseChallongeUrl(urlOrSlug);
  if (!slug) throw new Error('Enter a valid Challonge tournament URL or slug first.');
  if (!apiKey || !String(apiKey).trim()) throw new Error('Missing Challonge API key.');
  const url = `${CHALLONGE_BASE}/tournaments/${encodeURIComponent(slug)}.json?api_key=${encodeURIComponent(String(apiKey).trim())}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.tournament) throw new Error(`Challonge HTTP ${res.status}`);
  const t = json.tournament;
  const logoUrl = String(t.organization_logo_url || t.logo_url || t.avatar_url || t.image_url || '').trim();
  return { name: t.name, slug, logoUrl };
}

/**
 * Mathematically exact Elimination Bracket Placement Engine (Double Elim & Single Elim).
 * Works identically for:
 *   - Completed tournaments WITH or WITHOUT Challonge final_rank (e.g. awaiting_review!)
 *   - Completed Grand Final WITHOUT reset AND WITH Grand Final Reset (Set 2)
 *   - Live mid-bracket tournaments (including live mid-Grand-Final Reset!)
 *   - Any bracket size (3, 4, 8, 12, 16, 17, 24, 32, 64, 128, 256+ entrants)
 *
 * Double Elimination Losers Round placement theorem:
 *   1st = Winner of deciding Grand Final
 *   2nd = Loser of deciding Grand Final
 *   place(Losers depth d) = 3 + sum(totalMatches(d') for all losers depths d' > d)
 */
function computeEliminationBracketPlacements(matches, {
  isDoubleElim = true,
  isSingleElim = false,
  isCompleted = false,
  grandFinalsModifier = '',
  detectQualifyingPool = false
} = {}) {
  const byEntrant = new Map();
  const ensure = (pid) => {
    if (!pid) return null;
    const k = String(pid);
    if (!byEntrant.has(k)) {
      byEntrant.set(k, {
        entrantId: k,
        placement: null,
        isChampion: false,
        isRunnerUp: false,
        isEliminated: false,
        elimRound: null,
        elimLosDepth: 0,
        maxWinRound: 0,
        maxLosDepth: 0,
        wins: 0,
        losses: 0,
        gamesWon: 0,
        gamesLost: 0,
        activeInWinners: false,
        activeInLosers: false,
        appeared: false
      });
    }
    return byEntrant.get(k);
  };

  const list = Array.isArray(matches) ? matches : [];
  const winRoundCounts = new Map();
  const losRoundCounts = new Map();
  const thirdPlaceMatches = [];
  let maxWinRound = 0;

  for (const m of list) {
    const r = Number(m.round || 0);
    if (r > 0) {
      if (r > maxWinRound) maxWinRound = r;
      winRoundCounts.set(r, (winRoundCounts.get(r) || 0) + 1);
    } else if (r < 0) {
      const d = Math.abs(r);
      losRoundCounts.set(d, (losRoundCounts.get(d) || 0) + 1);
    } else {
      thirdPlaceMatches.push(m);
    }

    const p1 = ensure(m.p1Id);
    const p2 = ensure(m.p2Id);
    if (p1) {
      p1.appeared = true;
      if (r > 0 && r > p1.maxWinRound) p1.maxWinRound = r;
      if (r < 0 && Math.abs(r) > p1.maxLosDepth) p1.maxLosDepth = Math.abs(r);
    }
    if (p2) {
      p2.appeared = true;
      if (r > 0 && r > p2.maxWinRound) p2.maxWinRound = r;
      if (r < 0 && Math.abs(r) > p2.maxLosDepth) p2.maxLosDepth = Math.abs(r);
    }

    if (m.state === 'complete' && m.winnerId) {
      const w = ensure(m.winnerId);
      const l = ensure(m.loserId);
      if (w) {
        w.wins++;
        if (r > 0 && (r + 1) > w.maxWinRound) w.maxWinRound = r + 1;
        if (r < 0 && (Math.abs(r) + 1) > w.maxLosDepth) w.maxLosDepth = Math.abs(r) + 1;
      }
      if (l) l.losses++;
      if (p1 && Number.isFinite(m.p1Games) && Number.isFinite(m.p2Games)) {
        p1.gamesWon += m.p1Games; p1.gamesLost += m.p2Games;
      }
      if (p2 && Number.isFinite(m.p1Games) && Number.isFinite(m.p2Games)) {
        p2.gamesWon += m.p2Games; p2.gamesLost += m.p1Games;
      }
    } else if (m.state === 'open' || m.state === 'active') {
      for (const pl of [p1, p2]) {
        if (!pl) continue;
        if (r < 0) pl.activeInLosers = true;
        else pl.activeInWinners = true;
      }
    }
  }

  const hasLosers = losRoundCounts.size > 0;
  const effDe = isDoubleElim && hasLosers;
  const effSe = isSingleElim || (!effDe && maxWinRound > 0);
  const gfMod = String(grandFinalsModifier || '').toLowerCase();

  let championId = null;
  let runnerUpId = null;
  let hasTrueGrandFinal = false;

  if (effDe && maxWinRound > 0) {
    const isResetMatch = (m) => /reset/i.test(String(m.roundText || ''));
    const gfMatches = list
      .filter(m => Number(m.round || 0) === maxWinRound)
      .sort((a, b) => {
        const ra = isResetMatch(a) ? 1 : 0;
        const rb = isResetMatch(b) ? 1 : 0;
        if (ra !== rb) return ra - rb;
        if (a.id && (b.p1PrereqId === a.id || b.p2PrereqId === a.id)) return -1;
        if (b.id && (a.p1PrereqId === b.id || a.p2PrereqId === b.id)) return 1;
        return Number(a.order ?? 0) - Number(b.order ?? 0);
      });

    // Distinguish a full DE bracket (has Grand Final) vs a qualifying DE pool (ends at Winners Final + Losers Final with NO Grand Final)
    if (detectQualifyingPool) {
      const hasGfName = gfMatches.some(m => /grand\s*final/i.test(String(m.roundText || '')));
      const gfPlayerWasInLosers = gfMatches.some(m => {
        const a = m.p1Id ? byEntrant.get(String(m.p1Id)) : null;
        const b = m.p2Id ? byEntrant.get(String(m.p2Id)) : null;
        return (a && a.maxLosDepth > 0) || (b && b.maxLosDepth > 0);
      });
      hasTrueGrandFinal = hasGfName || gfPlayerWasInLosers || gfMatches.length >= 2;
    } else {
      hasTrueGrandFinal = gfMod !== 'skip';
    }

    if (hasTrueGrandFinal) {
      const completedGf = gfMatches.filter(m => m.state === 'complete' && m.winnerId);
      const hasOpenGf = gfMatches.some(m => m.state === 'open' || m.state === 'active');

      let gfDecided = false;
      let decidingGf = null;
      if (completedGf.length >= 2) {
        // Grand Final Reset played & completed — Set 2 decides 1st & 2nd!
        decidingGf = completedGf[completedGf.length - 1];
        gfDecided = true;
      } else if (completedGf.length === 1 && !hasOpenGf) {
        const gf1 = completedGf[0];
        const wRec = byEntrant.get(String(gf1.winnerId));
        // Decided when completed, single-match GF, single GF slot, OR winner came from Winners side (0 losses)
        if (isCompleted || gfMod === 'single match' || gfMatches.length === 1 || (wRec && wRec.losses === 0)) {
          decidingGf = gf1;
          gfDecided = true;
        }
      }

      if (gfDecided && decidingGf) {
        championId = String(decidingGf.winnerId);
        runnerUpId = decidingGf.loserId ? String(decidingGf.loserId) : null;
        const wRec = ensure(championId);
        if (wRec) { wRec.placement = 1; wRec.isChampion = true; wRec.isEliminated = false; }
        if (runnerUpId) {
          const lRec = ensure(runnerUpId);
          if (lRec) { lRec.placement = 2; lRec.isRunnerUp = true; lRec.isEliminated = true; lRec.elimRound = maxWinRound; }
        }
      }
    } else if (gfMod === 'skip') {
      const wfM = gfMatches.find(m => m.state === 'complete' && m.winnerId);
      if (wfM) {
        championId = String(wfM.winnerId);
        const wRec = ensure(championId);
        if (wRec) { wRec.placement = 1; wRec.isChampion = true; wRec.isEliminated = false; }
      }
      const maxLosD = losRoundCounts.size ? Math.max(...losRoundCounts.keys()) : 0;
      const lfM = maxLosD > 0
        ? list.find(m => Math.abs(Number(m.round || 0)) === maxLosD && Number(m.round || 0) < 0 && m.state === 'complete' && m.winnerId)
        : null;
      if (lfM) {
        runnerUpId = String(lfM.winnerId);
        const rRec = ensure(runnerUpId);
        if (rRec) { rRec.placement = 2; rRec.isRunnerUp = true; rRec.isEliminated = true; rRec.elimRound = -maxLosD; }
      }
    }

    // Exact mathematical Losers Round placement:
    //   Full DE bracket: 3rd (LF), 4th (LSF), 5th (LQF), 7th (LR4), 9th (LR3), 13th (LR2), 17th (LR1)...
    //   Qualifying DE pool (no GF): base offset starts after qualifying winners + losers survivors
    const losDepthsDesc = [...losRoundCounts.keys()].sort((a, b) => b - a);
    const placeByLosDepth = new Map();
    let accPlace = hasTrueGrandFinal ? 3 : ((winRoundCounts.get(maxWinRound) || 1) + (losRoundCounts.get(losDepthsDesc[0]) || 1) + 1);
    for (const d of losDepthsDesc) {
      placeByLosDepth.set(d, accPlace);
      accPlace += losRoundCounts.get(d) || 0;
    }

    for (const m of list) {
      const r = Number(m.round || 0);
      if (r >= 0 || m.state !== 'complete' || !m.loserId) continue;
      const lid = String(m.loserId);
      if (lid === championId || lid === runnerUpId) continue;
      const lRec = ensure(lid);
      if (!lRec) continue;
      const d = Math.abs(r);
      const exactPlace = placeByLosDepth.get(d);
      if (lRec.placement == null || (exactPlace != null && exactPlace < lRec.placement)) {
        lRec.placement = exactPlace ?? null;
        lRec.isEliminated = true;
        lRec.elimRound = r;
        lRec.elimLosDepth = Math.max(lRec.elimLosDepth, d);
      }
    }
  } else if (effSe && maxWinRound > 0) {
    const finalM = list.find(m => Number(m.round || 0) === maxWinRound && m.state === 'complete' && m.winnerId);
    if (finalM) {
      championId = String(finalM.winnerId);
      runnerUpId = finalM.loserId ? String(finalM.loserId) : null;
      const wRec = ensure(championId);
      if (wRec) { wRec.placement = 1; wRec.isChampion = true; wRec.isEliminated = false; }
      if (runnerUpId) {
        const lRec = ensure(runnerUpId);
        if (lRec) { lRec.placement = 2; lRec.isRunnerUp = true; lRec.isEliminated = true; lRec.elimRound = maxWinRound; }
      }
    }
    const thirdM = thirdPlaceMatches.find(m => m.state === 'complete' && m.winnerId);
    const hasThirdPlace = thirdPlaceMatches.length > 0;
    if (thirdM) {
      const w3 = ensure(thirdM.winnerId);
      if (w3 && w3.placement == null) { w3.placement = 3; w3.isEliminated = true; w3.elimRound = 0; }
      if (thirdM.loserId) {
        const l4 = ensure(thirdM.loserId);
        if (l4 && l4.placement == null) { l4.placement = 4; l4.isEliminated = true; l4.elimRound = 0; }
      }
    }
    const winRoundsDesc = [...winRoundCounts.keys()].filter(r => r < maxWinRound).sort((a, b) => b - a);
    const placeByWinRound = new Map();
    let accPlace = 3;
    for (const r of winRoundsDesc) {
      placeByWinRound.set(r, accPlace);
      accPlace += winRoundCounts.get(r) || 0;
    }
    for (const m of list) {
      const r = Number(m.round || 0);
      if (r <= 0 || r >= maxWinRound || m.state !== 'complete' || !m.loserId) continue;
      if (hasThirdPlace && r === maxWinRound - 1) continue;
      const lid = String(m.loserId);
      if (lid === championId || lid === runnerUpId) continue;
      const lRec = ensure(lid);
      if (!lRec || lRec.placement != null) continue;
      lRec.placement = placeByWinRound.get(r) ?? null;
      lRec.isEliminated = true;
      lRec.elimRound = r;
    }
  }

  return { byEntrant, championId, runnerUpId, effDe, effSe, hasTrueGrandFinal, maxWinRound };
}

/**
 * Unified, single-source-of-truth Challonge Standings Engine (used by BOTH
 * fetchChallongeStandings AND buildChallongeSyncedSnapshotFromRaw!).
 * Never falls back to sorting Double Elimination by raw wins DESC!
 */
function computeChallongeStandings({
  t,
  participantsList,
  participantsById,
  groupPlayerToParticipant,
  rawMatches,
  limit = 64
}) {
  const resolvePid = (rawId) => {
    if (rawId == null) return null;
    const key = String(rawId);
    return participantsById.get(key)?.entrantId || groupPlayerToParticipant.get(key)?.entrantId || null;
  };

  const tTypeStr = String(t?.tournament_type || '').toLowerCase();
  const isRR = tTypeStr.includes('round robin');
  const isSwiss = tTypeStr.includes('swiss');
  const finalRaw = rawMatches.filter(m => m.group_id == null);
  const groupRaw = rawMatches.filter(m => m.group_id != null);
  const hasGroups = Boolean(t?.group_stages_enabled) || groupRaw.length > 0;
  const isDe = tTypeStr.includes('double') || finalRaw.some(m => Number(m.round || 0) < 0);
  const isSe = !isDe && !isRR && !isSwiss;

  const tState = String(t?.state || '').toLowerCase();
  const isCompleted = tState === 'complete' || tState === 'awaiting_review';
  const status = isCompleted ? 'completed' : (tState === 'underway' || rawMatches.some(m => m.state === 'complete') ? 'live' : 'upcoming');

  // Accumulate total (group + final) W-L and game diff cleanly
  const stats = new Map();
  for (const p of participantsList) {
    stats.set(p.entrantId, {
      wins: 0, losses: 0, finalWins: 0, finalLosses: 0,
      gamesWon: 0, gamesLost: 0,
      activeInLosers: false, activeInWinners: false,
      inFinalStage: false
    });
  }

  const normFinalForElim = [];
  for (const m of rawMatches) {
    const p1 = resolvePid(m.player1_id);
    const p2 = resolvePid(m.player2_id);
    const isFinal = m.group_id == null;
    const [g1, g2] = parseChallongeScores(m.scores_csv);
    const wid = (m.state === 'complete' && m.winner_id != null) ? resolvePid(m.winner_id) : null;
    const lid = wid
      ? ((p1 && wid === p1) ? p2 : ((p2 && wid === p2) ? p1 : resolvePid(m.loser_id)))
      : null;

    if (isFinal) {
      if (p1 && stats.has(p1)) stats.get(p1).inFinalStage = true;
      if (p2 && stats.has(p2)) stats.get(p2).inFinalStage = true;
      normFinalForElim.push({
        id: String(m.id ?? ''),
        round: Number(m.round || 0),
        order: Number(m.suggested_play_order ?? m.id ?? 0),
        p1PrereqId: m.player1_prereq_match_id != null ? String(m.player1_prereq_match_id) : null,
        p2PrereqId: m.player2_prereq_match_id != null ? String(m.player2_prereq_match_id) : null,
        state: m.state === 'complete' ? 'complete' : (m.state === 'open' || m.underway_at ? 'open' : 'pending'),
        p1Id: p1,
        p2Id: p2,
        winnerId: wid,
        loserId: lid,
        p1Games: g1,
        p2Games: g2
      });
    }

    if (m.state === 'complete' && wid) {
      if (stats.has(wid)) {
        stats.get(wid).wins++;
        if (isFinal) stats.get(wid).finalWins++;
      }
      if (lid && stats.has(lid)) {
        stats.get(lid).losses++;
        if (isFinal) stats.get(lid).finalLosses++;
      }
      if (p1 && stats.has(p1)) { stats.get(p1).gamesWon += g1; stats.get(p1).gamesLost += g2; }
      if (p2 && stats.has(p2)) { stats.get(p2).gamesWon += g2; stats.get(p2).gamesLost += g1; }
    } else if (m.state === 'open' || m.underway_at) {
      for (const pid of [p1, p2]) {
        if (!pid || !stats.has(pid)) continue;
        if (Number(m.round || 0) < 0) stats.get(pid).activeInLosers = true;
        else stats.get(pid).activeInWinners = true;
      }
    }
  }

  // Run exact mathematical elimination bracket placement solver on Final Stage matches!
  const elim = (!isRR && !isSwiss && normFinalForElim.length > 0)
    ? computeEliminationBracketPlacements(normFinalForElim, {
        isDoubleElim: isDe,
        isSingleElim: isSe,
        isCompleted,
        grandFinalsModifier: t?.grand_finals_modifier || ''
      })
    : { byEntrant: new Map(), championId: null, runnerUpId: null, effDe: false, effSe: false, maxWinRound: 0 };

  const finalStageCount = [...stats.values()].filter(s => s.inFinalStage).length;

  const getDerivedPlace = (p) => {
    const eRec = elim.byEntrant.get(p.entrantId);
    // 1. Verified bracket champion / runner-up from deciding Grand Final ALWAYS wins!
    if (eRec?.isChampion) return 1;
    if (eRec?.isRunnerUp) return 2;
    // 2. Official Challonge final_rank when finalized & present
    if (p.finalRank != null && Number.isFinite(Number(p.finalRank)) && Number(p.finalRank) >= 1) {
      // Guard: if a bracket champion is known, nobody else may claim rank 1
      if (Number(p.finalRank) === 1 && elim.championId && elim.championId !== p.entrantId) {
        return eRec?.placement ?? 2;
      }
      return Number(p.finalRank);
    }
    // 3. Exact mathematically computed elimination round placement (works on awaiting_review & live!)
    if (eRec?.placement != null) return eRec.placement;
    return null;
  };

  const computeRowStatus = (p) => {
    const st = stats.get(p.entrantId) || { wins: 0, losses: 0, finalLosses: 0, inFinalStage: false };
    const eRec = elim.byEntrant.get(p.entrantId);
    const place = getDerivedPlace(p);
    if (eRec?.isChampion || place === 1) return 'winners';
    if (isCompleted) return 'out';
    if (eRec?.isEliminated) return 'out';
    if (place != null && place > 1) return 'out';
    if (hasGroups && !st.inFinalStage && finalRaw.some(m => m.state === 'complete' || m.state === 'open')) return 'out';
    if (isDe && st.finalLosses >= 2) return 'out';
    if (isSe && st.finalLosses >= 1 && !hasGroups) return 'out';
    if (st.activeInLosers || (isDe && st.finalLosses === 1)) return 'losers';
    if (st.wins > 0 || st.activeInWinners) return 'winners';
    return 'alive';
  };

  const statusOrder = { winners: 0, losers: 1, alive: 2, out: 3 };
  const ranked = [...participantsList].sort((a, b) => {
    const pa = getDerivedPlace(a);
    const pb = getDerivedPlace(b);
    const sa = statusOrder[computeRowStatus(a)] ?? 9;
    const sb = statusOrder[computeRowStatus(b)] ?? 9;
    const ea = elim.byEntrant.get(a.entrantId);
    const eb = elim.byEntrant.get(b.entrantId);
    const sta = stats.get(a.entrantId) || { wins: 0, losses: 0, finalWins: 0, gamesWon: 0, gamesLost: 0, inFinalStage: false };
    const stb = stats.get(b.entrantId) || { wins: 0, losses: 0, finalWins: 0, gamesWon: 0, gamesLost: 0, inFinalStage: false };

    if (isCompleted || (isRR || isSwiss)) {
      // Completed bracket (or RR/Swiss): exact placement first!
      const ra = pa ?? 9999;
      const rb = pb ?? 9999;
      if (ra !== rb) return ra - rb;
      // In two-stage tournaments, Final Stage participants rank above group-stage-only participants
      if (hasGroups && sta.inFinalStage !== stb.inFinalStage) return sta.inFinalStage ? -1 : 1;
    } else {
      // Live bracket: still-alive Winners > still-alive Losers > alive > eliminated!
      if (sa !== sb) return sa - sb;
      if (sa === 3 && sb === 3) {
        const ra = pa ?? 9999;
        const rb = pb ?? 9999;
        if (ra !== rb) return ra - rb;
      } else if (sa === 0 && sb === 0) {
        // Both alive in Winners -> deeper Winners round reached ranks higher!
        if ((ea?.maxWinRound || 0) !== (eb?.maxWinRound || 0)) return (eb?.maxWinRound || 0) - (ea?.maxWinRound || 0);
      } else if (sa === 1 && sb === 1) {
        // Both alive in Losers -> deeper Losers round reached ranks higher!
        if ((ea?.maxLosDepth || 0) !== (eb?.maxLosDepth || 0)) return (eb?.maxLosDepth || 0) - (ea?.maxLosDepth || 0);
      }
      if (hasGroups && sta.inFinalStage !== stb.inFinalStage) return sta.inFinalStage ? -1 : 1;
    }

    // Tiebreakers within the exact same placement (e.g. tied 5th, tied 7th, tied 9th) or RR/Swiss:
    if (sta.finalWins !== stb.finalWins) return stb.finalWins - sta.finalWins;
    if (sta.wins !== stb.wins) return stb.wins - sta.wins;
    if (sta.losses !== stb.losses) return sta.losses - stb.losses;
    const gdA = sta.gamesWon - sta.gamesLost;
    const gdB = stb.gamesWon - stb.gamesLost;
    if (gdA !== gdB) return gdB - gdA;
    return (a.seed ?? 9999) - (b.seed ?? 9999);
  });

  const maxRows = Math.max(8, Math.min(64, Number(limit || 64)));
  const rows = ranked.slice(0, maxRows).map((p, idx) => {
    const st = stats.get(p.entrantId) || { wins: 0, losses: 0, inFinalStage: false };
    const derived = getDerivedPlace(p);
    const fallbackPlace = (hasGroups && !st.inFinalStage && finalStageCount > 0)
      ? Math.max(finalStageCount + 1, idx + 1)
      : (idx + 1);
    const rowPlace = Number(derived != null ? derived : fallbackPlace);
    const rowStatus = (isCompleted && idx === 0 && (isRR || isSwiss)) ? 'winners' : computeRowStatus(p);
    return {
      entrantId: p.entrantId,
      place: rowPlace,
      name: p.name || `Player ${idx + 1}`,
      sponsor: p.sponsor || '',
      flag: '',
      region: '',
      seed: p.seed,
      initialSeed: p.seed,
      character: '',
      avatar: '',
      handle: p.handle || '',
      wins: st.wins,
      losses: st.losses,
      record: `${st.wins}-${st.losses}`,
      status: rowStatus,
      isFinal: isCompleted || derived != null
    };
  });

  return { rows, status, isCompleted, stats, elim };
}

/**
 * Self-heals already-cached Challonge snapshots (e.g. loaded from data/tournament-sync.json)
 * using the exact bracket sets so users with pre-fix cached tournaments get accurate placements immediately.
 */
export function repairCachedChallongeStandings(snap) {
  if (!snap || snap.provider !== 'challonge') return snap;
  const finalSets = Array.isArray(snap.finalSets) && snap.finalSets.length ? snap.finalSets : (Array.isArray(snap.sets) ? snap.sets : []);
  const participants = Array.isArray(snap.participants) && snap.participants.length ? snap.participants : (Array.isArray(snap.entrants) ? snap.entrants : []);
  if (!finalSets.length || !participants.length) return snap;

  const isDe = String(snap.tournament?.tournamentType || '').toUpperCase().includes('DOUBLE') || finalSets.some(s => Number(s.roundNum || 0) < 0);
  const isRR = String(snap.tournament?.tournamentType || '').toUpperCase().includes('ROUND_ROBIN');
  const isSwiss = String(snap.tournament?.tournamentType || '').toUpperCase().includes('SWISS');
  if (isRR || isSwiss) return snap;

  const isCompleted = Boolean(snap.standings?.isCompleted || snap.lifecycle?.state === 'completed');
  const normMatches = finalSets.map((s, idx) => {
    const p1Id = s.p1?.entrantId ? String(s.p1.entrantId) : null;
    const p2Id = s.p2?.entrantId ? String(s.p2.entrantId) : null;
    const wid = s.winnerId ? String(s.winnerId) : null;
    const lid = wid ? (p1Id === wid ? p2Id : (p2Id === wid ? p1Id : null)) : null;
    return {
      id: String(s.id || idx),
      round: Number(s.roundNum || 0),
      order: Number(s.suggestedPlayOrder ?? idx),
      roundText: s.roundText || '',
      p1PrereqId: s.p1?.prereqId ? String(s.p1.prereqId) : null,
      p2PrereqId: s.p2?.prereqId ? String(s.p2.prereqId) : null,
      state: s.state === 'complete' ? 'complete' : (s.state === 'open' || s.state === 'active' ? 'open' : 'pending'),
      p1Id, p2Id, winnerId: wid, loserId: lid,
      p1Games: Math.max(0, Number(s.p1?.score || 0)),
      p2Games: Math.max(0, Number(s.p2?.score || 0))
    };
  });

  const elim = computeEliminationBracketPlacements(normMatches, {
    isDoubleElim: isDe,
    isSingleElim: !isDe,
    isCompleted
  });
  if (!elim.byEntrant.size) return snap;

  const existingRows = Array.isArray(snap.standings?.rows) ? snap.standings.rows : [];
  if (!existingRows.length) return snap;

  const hasGroupStage = Boolean(snap.tournament?.groupStagesEnabled || (Array.isArray(snap.groupSets) && snap.groupSets.length > 0));
  const finalStageCount = elim.byEntrant.size;
  const statusOrder = { winners: 0, losers: 1, alive: 2, out: 3 };
  const updatedRows = existingRows.map(row => {
    const eid = row.entrantId ? String(row.entrantId) : '';
    const eRec = eid ? elim.byEntrant.get(eid) : null;
    if (!eRec) {
      if (hasGroupStage && finalStageCount > 0 && row.place != null && Number(row.place) <= finalStageCount) {
        return { ...row, place: finalStageCount + 1, status: isCompleted ? 'out' : row.status };
      }
      return row;
    }
    let nextPlace = row.place;
    let nextStatus = row.status;
    if (eRec.isChampion) {
      nextPlace = 1;
      nextStatus = 'winners';
    } else if (eRec.isRunnerUp) {
      nextPlace = 2;
      nextStatus = 'out';
    } else if (eRec.placement != null) {
      nextPlace = eRec.placement;
      nextStatus = 'out';
    }
    return { ...row, place: nextPlace, status: nextStatus };
  }).sort((a, b) => {
    const ea = a.entrantId ? elim.byEntrant.get(String(a.entrantId)) : null;
    const eb = b.entrantId ? elim.byEntrant.get(String(b.entrantId)) : null;
    if (isCompleted) {
      if (hasGroupStage && Boolean(ea) !== Boolean(eb)) return ea ? -1 : 1;
      const ra = a.place ?? 9999;
      const rb = b.place ?? 9999;
      if (ra !== rb) return ra - rb;
    } else {
      const sa = statusOrder[a.status] ?? 9;
      const sb = statusOrder[b.status] ?? 9;
      if (sa !== sb) return sa - sb;
      if (sa === 3 && sb === 3) {
        if (hasGroupStage && Boolean(ea) !== Boolean(eb)) return ea ? -1 : 1;
        const ra = a.place ?? 9999;
        const rb = b.place ?? 9999;
        if (ra !== rb) return ra - rb;
      } else if (sa === 0 && sb === 0 && (ea?.maxWinRound || 0) !== (eb?.maxWinRound || 0)) {
        return (eb?.maxWinRound || 0) - (ea?.maxWinRound || 0);
      } else if (sa === 1 && sb === 1 && (ea?.maxLosDepth || 0) !== (eb?.maxLosDepth || 0)) {
        return (eb?.maxLosDepth || 0) - (ea?.maxLosDepth || 0);
      }
    }
    if ((b.wins || 0) !== (a.wins || 0)) return (b.wins || 0) - (a.wins || 0);
    if ((a.losses || 0) !== (b.losses || 0)) return (a.losses || 0) - (b.losses || 0);
    return (a.seed ?? 9999) - (b.seed ?? 9999);
  });

  snap.standings = { ...(snap.standings || {}), rows: updatedRows };
  const placeById = new Map(updatedRows.map(r => [String(r.entrantId || ''), r]));
  if (Array.isArray(snap.entrants)) {
    snap.entrants = snap.entrants.map(e => {
      const hit = e.entrantId ? placeById.get(String(e.entrantId)) : null;
      if (!hit) return e;
      const mappedStatus = hit.status === 'winners' ? 'winners' : (hit.status === 'losers' ? 'losers' : (hit.status === 'out' ? 'eliminated' : e.status));
      return { ...e, placement: hit.place, status: mappedStatus };
    });
  }
  // Also repair single-stage ch-main pool summary so Pool view mirrors the exact repaired order
  if (!hasGroupStage && Array.isArray(snap.pools?.list)) {
    for (const pool of snap.pools.list) {
      if (pool?.id === 'ch-main' && Array.isArray(pool.players)) {
        const repairedPlayers = pool.players.map(pl => {
          const hit = pl.entrantId ? placeById.get(String(pl.entrantId)) : null;
          return hit ? { ...pl, rank: hit.place, isOfficialPlacement: true, status: hit.status } : pl;
        }).sort((a, b) => {
          if ((a.rank ?? 9999) !== (b.rank ?? 9999)) return (a.rank ?? 9999) - (b.rank ?? 9999);
          if ((b.wins || 0) !== (a.wins || 0)) return (b.wins || 0) - (a.wins || 0);
          return (a.losses || 0) - (b.losses || 0);
        });
        pool.players = repairedPlayers;
      }
    }
  }
  return snap;
}

export async function fetchChallongeStandings(urlOrSlug, apiKey, limit = 12) {
  const { slug, t } = await fetchChallongeTournamentRaw(urlOrSlug, apiKey);
  const { participantsById, groupPlayerToParticipant, participantsList } = buildChallongeParticipantMaps(t.participants);
  const rawMatches = (t.matches || []).map(w => w.match || w);

  const { rows: placements, status, isCompleted } = computeChallongeStandings({
    t,
    participantsList,
    participantsById,
    groupPlayerToParticipant,
    rawMatches,
    limit
  });

  return {
    provider: 'challonge',
    tournamentName: t.name || slug,
    tournamentSlug: slug,
    eventName: t.game_name || t.name || '',
    gameName: t.game_name || '',
    entrantsCount: participantsList.length,
    location: 'Challonge',
    logoUrl: String(t.organization_logo_url || t.logo_url || t.avatar_url || t.image_url || '').trim(),
    status,
    isCompleted,
    placements
  };
}

export async function fetchChallongeBracket(urlOrSlug, apiKey, cut = 8, phaseId = null) {
  const snap = await connectChallonge(urlOrSlug, apiKey);
  const targetSets = (phaseId === 'groups' && snap.groupSets?.length) ? snap.groupSets : (snap.finalSets?.length ? snap.finalSets : snap.sets);
  const built = buildBracketTreeFromSets(targetSets, {
    seeds: snap.seeds || [],
    cut,
    phaseId: phaseId || 'final',
    phaseName: phaseId === 'groups' ? 'Group Stage' : (snap.tournament?.groupStagesEnabled ? 'Final Stage' : 'Main Bracket'),
    bracketType: snap.tournament?.tournamentType || 'DOUBLE_ELIMINATION'
  });
  return {
    provider: 'challonge',
    tournamentName: snap.tournament?.name || 'BRACKET',
    eventName: snap.events?.[0]?.name || '',
    entrantsCount: snap.participants?.length || 0,
    logoUrl: snap.tournament?.logoUrl || '',
    phases: snap.phases || [],
    selectedPhaseId: phaseId || 'final',
    selectedPhaseName: built.bracketTree.phaseName,
    hasReset: built.hasReset,
    slots: built.slots,
    bracketTree: built.bracketTree,
    snap
  };
}

export async function fetchChallongePools(urlOrSlug, apiKey, selectedPoolId = null) {
  const { slug, t } = await fetchChallongeTournamentRaw(urlOrSlug, apiKey);
  const { participantsById, groupPlayerToParticipant, participantsList } = buildChallongeParticipantMaps(t.participants);
  const rawMatches = (t.matches || []).map(w => w.match || w);
  const groupRaw = rawMatches.filter(m => m.group_id != null);
  const groupIds = [...new Set(groupRaw.map(m => String(m.group_id)))].sort((a, b) => Number(a) - Number(b));

  const pools = [];
  const treesByPoolId = new Map();

  if (groupIds.length > 0) {
    const groupStageMeta = Array.isArray(t.group_stages_array) ? t.group_stages_array[0] : null;
    const advanceCount = Number(groupStageMeta?.participant_count_to_advance_per_group || 2);

    groupIds.forEach((gid, idx) => {
      const gLetter = String.fromCharCode(65 + (idx % 26)) + (idx >= 26 ? String(Math.floor(idx / 26)) : '');
      const gMatchesRaw = groupRaw.filter(m => String(m.group_id) === gid);
      const hasNeg = gMatchesRaw.some(m => Number(m.round || 0) < 0);
      const gBracketType = hasNeg ? 'DOUBLE_ELIMINATION' : (String(groupStageMeta?.stage_type || '').toLowerCase().includes('single') ? 'SINGLE_ELIMINATION' : 'ROUND_ROBIN');
      const normSets = normalizeChallongeMatchList(gMatchesRaw, participantsById, groupPlayerToParticipant, {
        isDoubleElim: hasNeg,
        bracketType: gBracketType,
        phaseId: 'groups',
        phaseName: `Pool ${gLetter}`,
        groupLabel: gLetter
      });

      const poolId = `ch-grp-${gid}`;
      const builtPool = summarizePoolFromSeedsAndSets({
        poolId,
        poolName: `POOL ${gLetter}`,
        subtitle: `${gBracketType.replace(/_/g, ' ')} · GROUP ${gLetter}`,
        bracketType: gBracketType,
        seeds: [],
        sets: normSets,
        advanceWinners: gBracketType === 'DOUBLE_ELIMINATION' ? Math.max(1, Math.floor(advanceCount / 2)) : advanceCount,
        advanceLosers: gBracketType === 'DOUBLE_ELIMINATION' ? Math.max(0, advanceCount - Math.max(1, Math.floor(advanceCount / 2))) : 0
      });
      pools.push(builtPool.pool);
      treesByPoolId.set(poolId, builtPool.poolTreeData);
    });
  } else {
    // Single-stage Challonge without group stages: expose the main bracket as 1 structured pool/tree so it's never fake demo!
    const isDe = String(t.tournament_type || '').toLowerCase().includes('double');
    const bType = String(t.tournament_type || '').toLowerCase().includes('round robin') ? 'ROUND_ROBIN' : (isDe ? 'DOUBLE_ELIMINATION' : 'SINGLE_ELIMINATION');
    const normSets = normalizeChallongeMatchList(rawMatches, participantsById, groupPlayerToParticipant, {
      isDoubleElim: isDe,
      bracketType: bType,
      phaseId: 'final',
      phaseName: 'Main Bracket',
      groupLabel: 'MAIN'
    });
    const poolId = 'ch-main';
    const builtPool = summarizePoolFromSeedsAndSets({
      poolId,
      poolName: 'MAIN BRACKET',
      subtitle: `${bType.replace(/_/g, ' ')} · ${participantsList.length} ENTRANTS`,
      bracketType: bType,
      seeds: participantsList,
      sets: normSets,
      advanceWinners: 1,
      advanceLosers: isDe ? 1 : 0
    });
    pools.push(builtPool.pool);
    treesByPoolId.set(poolId, builtPool.poolTreeData);
  }

  const activePool = (selectedPoolId && pools.find(p => p.id === String(selectedPoolId))) || pools[0] || null;
  const standings = await fetchChallongeStandings(urlOrSlug, apiKey, 64);

  return {
    provider: 'challonge',
    tournamentName: t.name || slug,
    eventName: t.game_name || t.name || '',
    hasGroups: groupIds.length > 0,
    pools,
    poolTreePoolId: activePool?.id || '',
    poolTreeTitle: activePool ? `${activePool.name} — ${activePool.subtitle}` : 'POOL BRACKET',
    poolTreeData: activePool ? (treesByPoolId.get(activePool.id) || null) : null,
    top16Rows: standings.placements || []
  };
}

export async function reportChallongeMatch({ tournamentSlug, matchId, winnerEntrantId, p1Score, p2Score, apiKey, liveOnly = false }) {
  if (!tournamentSlug || !matchId) throw new Error('Missing Challonge tournament slug or matchId.');
  if (!apiKey || !String(apiKey).trim()) throw new Error('Missing Challonge API key.');

  const scoresCsv = `${Math.max(0, Number(p1Score || 0))}-${Math.max(0, Number(p2Score || 0))}`;
  const params = new URLSearchParams();
  params.set('api_key', String(apiKey).trim());
  params.set('match[scores_csv]', scoresCsv);
  if (!liveOnly && winnerEntrantId) {
    params.set('match[winner_id]', String(winnerEntrantId));
  }

  const url = `${CHALLONGE_BASE}/tournaments/${encodeURIComponent(tournamentSlug)}/matches/${encodeURIComponent(matchId)}.json`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: params.toString(),
    signal: AbortSignal.timeout(12000)
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const errMsg = Array.isArray(json?.errors) ? json.errors.join(' · ') : res.statusText;
    throw new Error(`Challonge HTTP ${res.status}: ${errMsg}`);
  }
  return { ok: true, match: json?.match };
}

/* =========================================================================
   OFFLINE DEMO TOURNAMENT — 64 ENTRANTS · MULTI-GAME CONFIGURATIONS
   Lets TOs test Start.gg/Challonge workflows across Tekken 8, SSBU, SF6, GGST,
   2XKO, Fatal Fury CotW, MK1, GBVSR, DBFZ, UNI2, UMvC3, DNF Duel & Avatar!
   ========================================================================= */
export const DEMO_GAME_CONFIGS = {
  tekken8: {
    id: 'tekken8',
    name: 'Tekken 8',
    eventName: 'Tekken 8 Singles',
    chars: [
      'Jin Kazama', 'Kazuya Mishima', 'Reina', 'Jun Kazama', 'Bryan Fury', 'Sergei Dragunov', 'Victor', 'King II',
      'Lee Chaolan', 'Emilie "Lili" de Rochefort', 'Steve Fox', 'Eddy', 'Raven', 'Lars Alexandersson', 'Hwoarang', 'Ling Xiaoyu',
      'Nina Williams', 'Paul Phoenix', 'Marshall Law', 'Heihachi', 'Devil Jin', 'Asuka Kazama', 'Alisa', 'Feng Wei',
      'Claudio Serafino', 'Yoshimitsu', 'Leroy Smith', 'Lidia', 'Azucena Milagros Ortiz Castillo', 'Jack-8', 'Shaheen', 'Leo Kliesen',
      'Zafina', 'Anna', 'Armor King', 'Kuma II', 'Panda', 'Fahkumram', 'Clive'
    ]
  },
  ssbu: {
    id: 'ssbu',
    name: 'Super Smash Bros. Ultimate',
    eventName: 'Super Smash Bros. Ultimate Singles',
    chars: [
      'Steve', 'Sonic', 'Kazuya', 'Pyra / Mythra', 'Cloud', 'Fox', 'Joker', 'Pikachu',
      'Mario', 'Sora', 'Dark Samus', 'Captain Falcon', 'Roy', 'Bayonetta', 'R.O.B.', 'Snake',
      'Wolf', 'Palutena', 'Falco', 'Samus', 'Link', 'Diddy Kong', 'Peach', 'Donkey Kong',
      'Kirby', 'Ness', 'Luigi', 'Shulk', 'Terry', 'Sephiroth', 'Byleth', 'Min Min',
      'Mr. Game & Watch', 'Pac-Man', 'Lucina', 'Chrom', 'Ryu', 'Ken', 'Hero', 'Banjo & Kazooie',
      'Wario', 'Greninja', 'Zero Suit Samus', 'Inkling', 'Bowser', 'Yoshi', 'Marth', 'Mewtwo',
      'Sheik', 'Zelda', 'Ganondorf', 'King Dedede', 'Olimar', 'Lucario', 'Mega Man', 'Meta Knight',
      'Pit', 'Dark Pit', 'Ike', 'Pokémon Trainer', 'Corrin', 'Ridley', 'King K. Rool', 'Incineroar'
    ]
  },
  sf6: {
    id: 'sf6',
    name: 'Street Fighter 6',
    eventName: 'Street Fighter 6 Singles',
    chars: [
      'Ken', 'Akuma', 'Ryu', 'Chun-Li', 'Luke', 'Cammy', 'Rashid', 'Juri',
      'Guile', 'Ed', 'Zangief', 'Dee Jay', 'Marisa', 'JP', 'Jamie', 'Kimberly',
      'Blanka', 'E. Honda', 'Dhalsim', 'Lily', 'Manon', 'A.K.I.', 'M. Bison', 'Terry',
      'Mai', 'Elena', 'Sagat', 'Ingrid'
    ]
  },
  ggst: {
    id: 'ggst',
    name: 'Guilty Gear -STRIVE-',
    eventName: 'Guilty Gear -STRIVE- Singles',
    chars: [
      'Sol Badguy', 'Ky Kiske', 'Nagoriyuki', 'Happy Chaos', 'Slayer', 'Sin Kiske', 'Ramlethal Valentine', 'May',
      'Chipp Zanuff', 'Potemkin', 'Millia Rage', 'Zato=1', 'Axl Low', 'Leo Whitefang', 'Faust', 'Giovanna',
      'Anji Mito', 'I-No', 'Goldlewis Dickinson', 'Jack-O\'', 'Baiken', 'Testament', 'Bridget', 'Bedman?',
      'Asuka R#', 'Johnny', 'Elphelt Valentine', 'A.B.A'
    ]
  },
  riotpl: {
    id: 'riotpl',
    name: '2XKO',
    eventName: '2XKO Singles',
    chars: [
      'Ahri', 'Ekko', 'Darius', 'Yasuo', 'Illaoi', 'Braum', 'Jinx', 'Vi',
      'Blitzcrank', 'Teemo', 'Warwick', 'Caitlyn', 'Akali', 'Senna', 'Thresh', 'Lux', 'Samira', 'Sett'
    ]
  },
  ffcotw: {
    id: 'ffcotw',
    name: 'Fatal Fury: City of the Wolves',
    eventName: 'Fatal Fury: CotW Singles',
    chars: [
      'Terry Bogard', 'Rock Howard', 'Hotaru Futaba', 'Tizoc', 'Preecha', 'Marco Rodrigues', 'B. Jenet', 'Kevin Rian',
      'Vox Reaper', 'Billy Kane', 'Mai Shiranui', 'Kim Dong Hwan', 'Gato', 'Kain R. Heinlein', 'Andy Bogard', 'Joe Higashi',
      'Ken Masters', 'Chun-Li', 'Hokutomaru', 'Blue Mary', 'Kim Jae Hoon', 'Mr. Big', 'Nightmare Geese', 'Wolfgang Krauser'
    ]
  },
  mk1: {
    id: 'mk1',
    name: 'Mortal Kombat 1',
    eventName: 'Mortal Kombat 1 Singles',
    chars: [
      'Liu Kang', 'Scorpion', 'Sub-Zero', 'Johnny Cage', 'Kenshi Takahashi', 'Kitana', 'Mileena', 'Raiden',
      'Kung Lao', 'Baraka', 'Reptile', 'Smoke', 'Rain', 'Li Mei', 'Tanya', 'Sindel',
      'General Shao', 'Geras', 'Havik', 'Ashrah', 'Nitara', 'Reiko', 'Shang Tsung', 'Quan Chi',
      'Ermac', 'Takeda Takahashi', 'Homelander', 'Omni-Man', 'Peacemaker'
    ]
  },
  gbvsr: {
    id: 'gbvsr',
    name: 'Granblue Fantasy Versus: Rising',
    eventName: 'GBVSR Singles',
    chars: [
      'Gran', 'Djeeta', 'Katalina', 'Charlotta', 'Lancelot', 'Percival', 'Ferry', 'Lowain',
      'Ladiva', 'Metera', 'Zeta', 'Vaseraga', 'Beelzebub', 'Narmaya', 'Soriz', 'Zooey',
      'Belial', 'Cagliostro', 'Yuel', 'Anre', 'Eustace', 'Seox', 'Vira', 'Anila',
      'Siegfried', 'Nier', 'Grimnir', '2B', 'Lucilius', 'Vane', 'Beatrix', 'Versusia'
    ]
  },
  dbfz: {
    id: 'dbfz',
    name: 'Dragon Ball FighterZ',
    eventName: 'Dragon Ball FighterZ Singles',
    chars: [
      'Goku', 'Vegeta', 'Gohan', 'Piccolo', 'Frieza', 'Cell', 'Majin Buu', 'Trunks',
      'Android 18', 'Android 16', 'Krillin', 'Tien', 'Yamcha', 'Beerus', 'Hit', 'Goku Black',
      'Broly', 'Bardock', 'Vegito', 'Zamasu', 'Cooler', 'Gogeta', 'Janemba', 'Jiren'
    ]
  },
  uni2: {
    id: 'uni2',
    name: 'Under Night In-Birth II [Sys:Celes]',
    eventName: 'UNI2 Singles',
    chars: [
      'Hyde', 'Linne', 'Waldstein', 'Carmine', 'Orie', 'Gordeau', 'Merkava', 'Vatista',
      'Seth', 'Yuzuriha', 'Hilda', 'Chaos', 'Nanase', 'Byakuya', 'Phonon', 'Mika',
      'Wagner', 'Enkidu', 'Londrekia', 'Tsurugi', 'Kaguya', 'Kuon', 'Uzuki', 'Akatsuki'
    ]
  },
  umvc3: {
    id: 'umvc3',
    name: 'Ultimate Marvel vs. Capcom 3',
    eventName: 'UMvC3 Singles',
    chars: [
      'Vergil', 'Dante', 'Zero', 'Doctor Doom', 'Magneto', 'Morrigan', 'Phoenix', 'Wolverine',
      'Wesker', 'Nova', 'Spencer', 'Strider Hiryu', 'Amaterasu', 'Akuma', 'Sentinel', 'Storm',
      'Hawkeye', 'Taskmaster', 'Haggar', 'Chun-Li', 'Ryu', 'Iron Man', 'Captain America', 'Deadpool'
    ]
  },
  dnfduel: {
    id: 'dnfduel',
    name: 'DNF Duel',
    eventName: 'DNF Duel Singles',
    chars: [
      'Berserker', 'Striker', 'Grappler', 'Inquisitor', 'Dragon Knight', 'Ranger', 'Hitman', 'Kunoichi',
      'Crusader', 'Vanguard', 'Swift Master', 'Ghostblade', 'Enchantress', 'Troubleshooter', 'Launcher', 'Lost Warrior',
      'Spectre', 'Brawler', 'Battle Mage', 'Monk', 'Nen Master'
    ]
  },
  altfg: {
    id: 'altfg',
    name: 'Avatar Legends: The Fighting Game',
    eventName: 'Avatar Legends Singles',
    chars: [
      'Aang', 'Zuko', 'Katara', 'Toph', 'Sokka', 'Azula', 'Korra', 'Iroh',
      'Kyoshi', 'Ozai', 'Zaheer', 'Ty Lee', 'Lin', 'Bolin', 'Avatar State Aang', 'Nightmare Korra'
    ]
  }
};

export function resolveDemoGameId(gameId) {
  const g = String(gameId || '').trim().toLowerCase();
  return DEMO_GAME_CONFIGS[g] ? g : 'tekken8';
}

const DEMO_PHASES = [
  { id: 'demo-ph-pools', name: 'Pools / Top 64 (64 Entrants)', numSeeds: 64, phaseOrder: 1 },
  { id: 'demo-ph-top16', name: 'Top 16 Bracket', numSeeds: 16, phaseOrder: 2 },
  { id: 'demo-ph-top8', name: 'Top 8 Finals', numSeeds: 8, phaseOrder: 3 }
];

// Core 12 seeded showcase players (preserving iconic Top 8/12 seeds + upsets!)
const DEMO_CORE_PLAYERS = [
  { entrantId: 'd1', name: 'PLAYER ALPHA', sponsor: 'TEAM A', flag: 'JP', region: '', pronouns: 'He/Him', handle: '@player_alpha', initialSeed: 1, phaseSeed: 1, charIdx: 0 },
  { entrantId: 'd2', name: 'PLAYER BRAVO', sponsor: 'TEAM B', flag: 'KR', region: '', pronouns: 'He/Him', handle: '@player_bravo', initialSeed: 2, phaseSeed: 2, charIdx: 1 },
  { entrantId: 'd3', name: 'PLAYER CHARLIE', sponsor: 'FGC', flag: 'US', region: 'US-CA', pronouns: 'They/Them', handle: '@player_charlie', initialSeed: 3, phaseSeed: 3, charIdx: 2 },
  { entrantId: 'd4', name: 'PLAYER DELTA', sponsor: 'PRO', flag: 'ES', region: 'ES-MD', pronouns: 'She/Her', handle: '@player_delta', initialSeed: 4, phaseSeed: 4, charIdx: 3 },
  { entrantId: 'd6', name: 'PLAYER FOXTROT', sponsor: 'FGC', flag: 'PK', region: '', pronouns: 'He/Him', handle: '@player_foxtrot', initialSeed: 6, phaseSeed: 6, charIdx: 5 },
  { entrantId: 'd8', name: 'PLAYER HOTEL', sponsor: 'EAST', flag: 'FR', region: 'FR-BRE', pronouns: 'He/Him', handle: '@player_hotel', initialSeed: 9, phaseSeed: 8, charIdx: 7 },
  { entrantId: 'd5', name: 'PLAYER ECHO', sponsor: 'UK', flag: 'GB', region: 'GB-SCT', pronouns: 'He/Him', handle: '@player_echo', initialSeed: 12, phaseSeed: 5, charIdx: 4 },
  { entrantId: 'd7', name: 'PLAYER GULF', sponsor: 'WEST', flag: 'US', region: 'US-NV', pronouns: 'He/Him', handle: '@player_gulf', initialSeed: 15, phaseSeed: 7, charIdx: 6 },
  { entrantId: 'd9', name: 'PLAYER INDIA', sponsor: 'BCN', flag: 'ES', region: 'ES-CT', pronouns: 'He/Him', handle: '@player_india', initialSeed: 18, phaseSeed: null, charIdx: 8 },
  { entrantId: 'd10', name: 'PLAYER JULIET', sponsor: 'MX', flag: 'MX', region: '', pronouns: 'She/Her', handle: '@player_juliet', initialSeed: 22, phaseSeed: null, charIdx: 9 },
  { entrantId: 'd11', name: 'PLAYER KILO', sponsor: 'DE', flag: 'DE', region: 'DE-BY', pronouns: 'He/Him', handle: '@player_kilo', initialSeed: 27, phaseSeed: null, charIdx: 10 },
  { entrantId: 'd12', name: 'PLAYER LIMA', sponsor: 'BR', flag: 'BR', region: '', pronouns: 'They/Them', handle: '@player_lima', initialSeed: 34, phaseSeed: null, charIdx: 11 }
];

// 52 additional realistic FGC entrants so the Offline Demo Tournament ALWAYS has a full 64-entrant bracket (seeds #1-#64!)
const DEMO_EXTRA_PROFILES = [
  ['RAVEN_X', 'FR', 'FR', ''], ['KAZE_PRO', 'DE', 'DE', ''], ['NORD_STRIKE', 'SE', 'SE', ''], ['SAKURABLAST', 'JP', 'JP', ''],
  ['VALKYRIE_ES', 'MAD', 'ES', 'ES-MD'], ['NEO_SHORYU', 'TYO', 'JP', ''], ['CRIMSON_K', 'SEO', 'KR', ''], ['SOLARIS_JP', 'OSA', 'JP', ''],
  ['AETHER_MX', 'CDMX', 'MX', ''], ['FROSTBYTE', 'LDN', 'GB', 'GB-ENG'], ['KRAKEN_UK', 'MAN', 'GB', 'GB-ENG'], ['VELVET_FR', 'PAR', 'FR', ''],
  ['ZENITH_KR', 'BUS', 'KR', ''], ['HYPERION', 'NYC', 'US', 'US-NY'], ['SHADOW_CL', 'SCL', 'CL', ''], ['DRIFTKING', 'LA', 'US', 'US-CA'],
  ['MISTRAL', 'MRS', 'FR', ''], ['ION_STORM', 'TX', 'US', 'US-TX'], ['RONIN_ZERO', 'KYO', 'JP', ''], ['ECLIPSE_AR', 'BUE', 'AR', ''],
  ['VORTEX_NL', 'AMS', 'NL', ''], ['PHANTOM_IT', 'MIL', 'IT', ''], ['TEMPEST_AU', 'SYD', 'AU', ''], ['TITAN_CA', 'TOR', 'CA', ''],
  ['COBALT_PL', 'WAW', 'PL', ''], ['APEX_TW', 'TPE', 'TW', ''], ['NOVA_PH', 'MNL', 'PH', ''], ['STRIKER_ES', 'VAL', 'ES', 'ES-VC'],
  ['BLITZ_DE', 'BER', 'DE', ''], ['ORION_US', 'FL', 'US', 'US-FL'], ['KITSUNE_JP', 'FUK', 'JP', ''], ['SPECTRE_GB', 'GLA', 'GB', 'GB-SCT'],
  ['REAPER_BR', 'SP', 'BR', ''], ['LYNX_SE', 'STO', 'SE', ''], ['CYBER_KR', 'INC', 'KR', ''], ['OMEN_PK', 'LHE', 'PK', ''],
  ['PRISM_CA', 'VAN', 'CA', ''], ['ARC_LIGHT', 'SEA', 'US', 'US-WA'], ['IGNIS_ES', 'SEV', 'ES', 'ES-AN'], ['PULSE_FR', 'LYO', 'FR', ''],
  ['DELTA_NL', 'RTM', 'NL', ''], ['VECTOR_IT', 'ROM', 'IT', ''], ['SHOGUN_JP', 'NAG', 'JP', ''], ['MIRAGE_MX', 'MTY', 'MX', ''],
  ['QUASAR_AU', 'MEL', 'AU', ''], ['KNIGHT_UK', 'BIR', 'GB', 'GB-ENG'], ['FANG_BR', 'RIO', 'BR', ''], ['AURA_ES', 'BIL', 'ES', 'ES-PV'],
  ['VOLT_DE', 'HAM', 'DE', ''], ['ZEPHYR_US', 'CHI', 'US', 'US-IL'], ['ECHO_KR', 'DAE', 'KR', ''], ['STARFALL', 'SGP', 'SG', '']
];

const DEMO_PRONOUNS_CYCLE = ['He/Him', 'She/Her', 'He/Him', 'They/Them', 'He/Him', 'She/Her'];

let activeDemoGame = 'tekken8';
const demoSetsLiveByGame = new Map();

function buildDemoEntrants(gameId) {
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const cfg = DEMO_GAME_CONFIGS[g];
  const chars = cfg.chars;
  const takenSeeds = new Set(DEMO_CORE_PLAYERS.map(p => p.initialSeed));
  const bySeed = new Map();

  for (const core of DEMO_CORE_PLAYERS) {
    bySeed.set(core.initialSeed, {
      entrantId: core.entrantId,
      name: core.name,
      sponsor: core.sponsor,
      flag: core.flag,
      region: core.region,
      pronouns: core.pronouns,
      handle: core.handle,
      initialSeed: core.initialSeed,
      phaseSeed: core.phaseSeed,
      seed: core.initialSeed,
      character: chars[core.charIdx % chars.length]
    });
  }

  let extraIdx = 0;
  for (let seedNum = 1; seedNum <= 64; seedNum++) {
    if (takenSeeds.has(seedNum)) continue;
    const prof = DEMO_EXTRA_PROFILES[extraIdx % DEMO_EXTRA_PROFILES.length];
    const entrantNum = 13 + extraIdx;
    const name = prof[0];
    bySeed.set(seedNum, {
      entrantId: `d${entrantNum}`,
      name,
      sponsor: prof[1],
      flag: prof[2],
      region: prof[3],
      pronouns: DEMO_PRONOUNS_CYCLE[extraIdx % DEMO_PRONOUNS_CYCLE.length],
      handle: `@${name.toLowerCase()}`,
      initialSeed: seedNum,
      phaseSeed: null,
      seed: seedNum,
      character: chars[(12 + extraIdx) % chars.length]
    });
    extraIdx++;
  }

  return Array.from({ length: 64 }, (_, i) => bySeed.get(i + 1));
}

function getDemoEntrantMap(gameId) {
  const entrants = buildDemoEntrants(gameId);
  return { entrants, byId: Object.fromEntries(entrants.map(e => [e.entrantId, e])) };
}

function buildDemoSetsForGame(gameId) {
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const { byId } = getDemoEntrantMap(g);
  const mkP = (id, bracket, score = 0) => ({ ...byId[id], bracket, score });
  return [
    {
      id: `demo-set-${g}-1`, provider: 'demo', roundText: 'WINNERS FINALS', roundNum: 5, phaseId: 'demo-ph-top8', phaseName: 'Top 8 Finals', state: 'active', winnerId: null, streamName: 'Main Stream', upset: null,
      p1: mkP('d1', 'W', 0), p2: mkP('d2', 'W', 0)
    },
    {
      id: `demo-set-${g}-2`, provider: 'demo', roundText: 'LOSERS SEMIS', roundNum: -4, phaseId: 'demo-ph-top8', phaseName: 'Top 8 Finals', state: 'called', winnerId: null, streamName: 'Main Stream', upset: null,
      p1: mkP('d3', 'L', 0), p2: mkP('d5', 'L', 0)
    },
    {
      id: `demo-set-${g}-3`, provider: 'demo', roundText: 'LOSERS QUARTERFINAL', roundNum: -3, phaseId: 'demo-ph-top8', phaseName: 'Top 8 Finals', state: 'open', winnerId: null, streamName: 'Main Stream', upset: null,
      p1: mkP('d6', 'L', 0), p2: mkP('d7', 'L', 0)
    },
    {
      id: `demo-set-${g}-4`, provider: 'demo', roundText: 'GRAND FINALS', roundNum: 6, phaseId: 'demo-ph-top8', phaseName: 'Top 8 Finals', state: 'open', winnerId: null, streamName: 'Main Stream', upset: null,
      p1: mkP('d1', 'W', 0), p2: mkP('d8', 'L', 0)
    },
    {
      id: `demo-set-${g}-5`, provider: 'demo', roundText: 'LOSERS ROUND 1', roundNum: -2, phaseId: 'demo-ph-top8', phaseName: 'Top 8 Finals', state: 'complete', winnerId: 'd5', streamName: 'Main Stream',
      upset: computeUpsetInfo(4, 12, 'p2'),
      p1: mkP('d4', 'L', 2), p2: mkP('d5', 'L', 3)
    }
  ];
}

function getDemoSetsLive(gameId) {
  const g = resolveDemoGameId(gameId || activeDemoGame);
  if (!demoSetsLiveByGame.has(g)) {
    demoSetsLiveByGame.set(g, buildDemoSetsForGame(g));
  }
  return demoSetsLiveByGame.get(g);
}

const DEMO_EVENT_LOGO_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 84"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f97316"/><stop offset="50%" stop-color="#facc15"/><stop offset="100%" stop-color="#ef4444"/></linearGradient></defs><rect x="3" y="3" width="214" height="78" rx="14" fill="#0b0f1c" stroke="url(#g)" stroke-width="5"/><polygon points="22,42 36,20 50,42 36,64" fill="url(#g)"/><text x="64" y="40" fill="#ffffff" font-family="Arial Black,Impact,sans-serif" font-size="24" font-weight="900" letter-spacing="1">FGC OPEN</text><text x="65" y="62" fill="#facc15" font-family="Arial,sans-serif" font-size="13" font-weight="800" letter-spacing="3">CHAMPIONSHIP</text></svg>`)}`;

export function getDemoSeeding(phaseId = 'demo-ph-pools', gameId = null) {
  if (gameId && DEMO_GAME_CONFIGS[gameId]) activeDemoGame = gameId;
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const entrants = buildDemoEntrants(g);
  const chosen = DEMO_PHASES.find(p => p.id === phaseId) || DEMO_PHASES[0];
  let rows;
  if (chosen.id === 'demo-ph-top8') {
    rows = entrants.filter(s => s.phaseSeed != null).sort((a, b) => a.phaseSeed - b.phaseSeed);
  } else if (chosen.id === 'demo-ph-top16') {
    const top16Ids = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10', 'd11', 'd12', 'd13', 'd14', 'd15', 'd16'];
    const byId = Object.fromEntries(entrants.map(e => [e.entrantId, e]));
    rows = top16Ids.map((id, i) => ({ ...byId[id], phaseSeed: i + 1 }));
  } else {
    rows = entrants;
  }
  return {
    gameId: g,
    phases: DEMO_PHASES,
    selectedPhaseId: chosen.id,
    seedingAvailable: true,
    seeds: rows.map(r => ({ ...r, phaseId: chosen.id, phaseName: chosen.name }))
  };
}

export function getDemoTournament(gameId = null) {
  if (gameId && DEMO_GAME_CONFIGS[gameId]) activeDemoGame = gameId;
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const cfg = DEMO_GAME_CONFIGS[g];
  const seeding = getDemoSeeding('demo-ph-pools', g);
  const setsLive = getDemoSetsLive(g);
  const entrants = buildDemoEntrants(g);
  return {
    provider: 'demo',
    gameId: g,
    tournament: {
      id: `demo-open-${g}`,
      name: `DEMO TOURNAMENT — ${cfg.name.toUpperCase()}`,
      slug: `demo-${g}`,
      location: 'Offline Demo · 64 Entrants',
      logoUrl: DEMO_EVENT_LOGO_SVG
    },
    events: [{ id: `demo-ev-${g}`, name: cfg.eventName, slug: g, numEntrants: 64, game: cfg.name, gameId: g, phases: DEMO_PHASES }],
    selectedEventId: `demo-ev-${g}`,
    phases: seeding.phases,
    selectedPhaseId: seeding.selectedPhaseId,
    seedingAvailable: true,
    seeds: seeding.seeds,
    streamQueue: setsLive.filter(s => s.state !== 'complete'),
    sets: setsLive,
    participants: entrants.map(r => ({ ...r }))
  };
}

export function getDemoStandings(gameId = null) {
  if (gameId && DEMO_GAME_CONFIGS[gameId]) activeDemoGame = gameId;
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const cfg = DEMO_GAME_CONFIGS[g];
  const { byId } = getDemoEntrantMap(g);
  const order = [
    [1, 'd1'], [2, 'd2'], [3, 'd3'], [4, 'd4'],
    [5, 'd5'], [5, 'd6'], [7, 'd7'], [7, 'd8'],
    [9, 'd9'], [9, 'd10'], [9, 'd11'], [9, 'd12']
  ];
  const placements = order.map(([place, id]) => {
    const p = byId[id];
    return {
      place,
      name: p.name,
      sponsor: p.sponsor,
      flag: p.flag,
      region: p.region,
      seed: p.initialSeed,
      initialSeed: p.initialSeed,
      character: p.character,
      avatar: '',
      handle: p.handle
    };
  });
  return {
    provider: 'demo',
    gameId: g,
    tournamentName: 'FGC OPEN CHAMPIONSHIP',
    tournamentSlug: `demo-${g}`,
    eventName: `${cfg.eventName} · Top 8`,
    gameName: cfg.name,
    entrantsCount: 64,
    location: 'Offline Demo · 64 Entrants',
    logoUrl: DEMO_EVENT_LOGO_SVG,
    status: 'completed',
    isCompleted: true,
    placements
  };
}

export function reportDemoSet({ setId, winnerEntrantId, p1Score, p2Score }) {
  let target = null;
  for (const list of demoSetsLiveByGame.values()) {
    target = list.find(s => s.id === setId);
    if (target) break;
  }
  if (!target) target = getDemoSetsLive(activeDemoGame).find(s => s.id === setId);
  if (!target) throw new Error('Demo set not found');
  target.p1.score = Number(p1Score || 0);
  target.p2.score = Number(p2Score || 0);
  target.winnerId = String(winnerEntrantId);
  target.state = 'complete';
  const wSide = String(winnerEntrantId) === String(target.p1?.entrantId) ? 'p1' : 'p2';
  target.upset = computeUpsetInfo(target.p1?.seed, target.p2?.seed, wSide);
  return { ok: true, set: target };
}

/* =========================================================================
   EXACT BRACKET TREE, PHASE INTELLIGENCE, REAL POOLS & STANDINGS ENGINE
   (Start.gg GraphQL v4 + Challonge REST v1 + 64-Entrant Offline Demo)
   ========================================================================= */
function toBracketPlayer(p) {
  if (!p) return { entrantId: null, name: 'TBD', sponsor: '', flag: '', region: '', seed: '', character: '', avatar: '', handle: '', score: 0, isDq: false };
  const s = cleanSeedNum(p.initialSeed ?? p.seed ?? p.phaseSeed);
  return {
    entrantId: p.entrantId ? String(p.entrantId) : null,
    name: p.name || 'TBD',
    sponsor: p.sponsor || '',
    flag: p.flag || '',
    region: p.region || '',
    seed: s ? String(s) : '',
    character: p.character || '',
    avatar: p.avatar || '',
    handle: p.handle || '',
    score: Number(p.score ?? 0),
    isDq: Boolean(p.isDq)
  };
}

function toBracketSlot(slotId, fallbackLabel, s) {
  if (!s) {
    return {
      id: slotId,
      setId: null,
      identifier: '',
      roundNum: 0,
      roundText: fallbackLabel,
      state: 'open',
      winnerSide: null,
      p1: toBracketPlayer(null),
      p2: toBracketPlayer(null)
    };
  }
  const p1 = toBracketPlayer(s.p1);
  const p2 = toBracketPlayer(s.p2);
  let winnerSide = null;
  if (s.winnerId) {
    if (p1.entrantId && String(s.winnerId) === p1.entrantId) winnerSide = 'p1';
    else if (p2.entrantId && String(s.winnerId) === p2.entrantId) winnerSide = 'p2';
  } else if (s.state === 'complete' && p1.score !== p2.score) {
    winnerSide = p1.score > p2.score ? 'p1' : 'p2';
  }
  return {
    id: slotId,
    setId: s.id ? String(s.id) : null,
    identifier: s.identifier || '',
    roundNum: Number(s.roundNum || 0),
    roundText: (s.roundText || fallbackLabel).toUpperCase(),
    state: s.state || 'open',
    winnerSide,
    p1,
    p2
  };
}

/** Natural Start.gg / Challonge bracket identifier comparator: A < B < ... < Z < AA < AB, or numeric 1 < 2 < 10 */
function compareSetIdentifier(a, b) {
  if (a?.suggestedPlayOrder != null && b?.suggestedPlayOrder != null && a.suggestedPlayOrder !== b.suggestedPlayOrder) {
    return a.suggestedPlayOrder - b.suggestedPlayOrder;
  }
  const ia = String(a?.identifier || '').trim().toUpperCase();
  const ib = String(b?.identifier || '').trim().toUpperCase();
  if (ia && ib && ia !== ib) {
    const na = /^\d+$/.test(ia) ? Number(ia) : null;
    const nb = /^\d+$/.test(ib) ? Number(ib) : null;
    if (na !== null && nb !== null) return na - nb;
    if (/^[A-Z]+$/.test(ia) && /^[A-Z]+$/.test(ib)) {
      if (ia.length !== ib.length) return ia.length - ib.length;
      return ia.localeCompare(ib);
    }
    return ia.localeCompare(ib, undefined, { numeric: true });
  }
  const ida = Number(a?.id);
  const idb = Number(b?.id);
  if (Number.isFinite(ida) && Number.isFinite(idb) && ida !== idb) return ida - idb;
  return String(a?.id || '').localeCompare(String(b?.id || ''));
}

const SIDE_PHASE_RE = /\b(amateur|redemption|consolation|b[\s-]?bracket|b[\s-]?tier|side[\s-]?bracket|parallel|paralel[ao]?|repesca|repescagem|respesca|second[\s-]?chance|underdog|ladder|casual|secundar|deathmatch|crew|exhibition|tiebreak)\b/i;
const POOLS_PHASE_RE = /\b(pool|pools|group|groups|grupo|grupos|wave|fase\s*1|round\s*robin|swiss)\b/i;

export function normalizeBracketCut(val) {
  const n = Number(val || 8);
  if (n >= 64) return 64;
  if (n >= 32) return 32;
  if (n >= 16) return 16;
  return 8;
}

export function isSideOrParallelPhase(phase) {
  if (!phase) return false;
  const bt = String(phase.bracketType || '').toUpperCase();
  if (bt === 'EXHIBITION' || bt === 'MATCHMAKING') return true;
  return SIDE_PHASE_RE.test(String(phase.name || ''));
}

function getConsolationOnlyPhaseIds(phases = []) {
  const allTargets = new Map();
  for (const ph of phases) {
    for (const grp of (ph.phaseGroups || [])) {
      for (const prog of (grp.progressionsOut || [])) {
        const tid = prog?.targetPhase?.id ? String(prog.targetPhase.id) : null;
        if (!tid) continue;
        const op = Number(prog.originPlacement ?? prog.originOrder ?? 99);
        const curMin = allTargets.has(tid) ? allTargets.get(tid) : 999;
        allTargets.set(tid, Math.min(curMin, op));
      }
    }
  }
  const consolationOnly = new Set();
  const mainTargets = new Set();
  for (const [tid, minOp] of allTargets.entries()) {
    if (minOp <= 1) mainTargets.add(tid);
    else if (minOp > 2) consolationOnly.add(tid);
  }
  return { mainTargets, consolationOnly };
}

/**
 * Smart Main Finals Phase detector:
 *  - Honors explicit requestedPhaseId when the operator selects a specific phase.
 *  - Otherwise NEVER picks Parallel/Amateur/Redemption/Consolation brackets or multi-group Pools when a Main Finals phase exists.
 *  - Uses Start.gg `progressionsOut` (originPlacement === 1) to follow the TRUE Championship progression chain!
 */
export function selectMainFinalsPhase(phases = [], requestedPhaseId = null) {
  if (!Array.isArray(phases) || !phases.length) return null;
  const sorted = [...phases].sort((a, b) => Number(a.phaseOrder || 0) - Number(b.phaseOrder || 0));
  if (requestedPhaseId) {
    const exact = sorted.find(p => String(p.id) === String(requestedPhaseId));
    if (exact) return exact;
  }

  // Analyze progressionsOut across phases to distinguish TRUE Main Cut targets (originPlacement <= 1) vs Consolation/Amateur targets (originPlacement > 2)
  const { mainTargets, consolationOnly: consolationOnlyTargets } = getConsolationOnlyPhaseIds(sorted);

  const isElim = (p) => {
    const bt = String(p.bracketType || '').toUpperCase();
    return !bt || bt === 'DOUBLE_ELIMINATION' || bt === 'SINGLE_ELIMINATION' || bt === 'ELIMINATION_ROUNDS';
  };

  let candidates = sorted.filter(p => !isSideOrParallelPhase(p) && !consolationOnlyTargets.has(String(p.id)) && isElim(p));
  if (!candidates.length) candidates = sorted.filter(p => !isSideOrParallelPhase(p) && !consolationOnlyTargets.has(String(p.id)));
  if (!candidates.length) candidates = sorted;

  // Strongly prefer single-group finals brackets (groupCount === 1) over multi-group pools
  const singleGroup = candidates.filter(p => Number(p.groupCount ?? 1) <= 1);
  const pool = singleGroup.length ? singleGroup : candidates;

  // If Start.gg progressions explicitly point to a main progression target, prefer those!
  const progressed = pool.filter(p => mainTargets.has(String(p.id)));
  const finalPool = progressed.length ? progressed : pool;

  // Among valid main championship single-group phases, highest phaseOrder is the Finals (e.g. Top 8 > Top 24 > Pools)
  return [...finalPool].sort((a, b) => Number(b.phaseOrder || 0) - Number(a.phaseOrder || 0))[0] || sorted[sorted.length - 1];
}

export function selectPoolsPhase(phases = [], requestedPhaseId = null) {
  if (!Array.isArray(phases) || !phases.length) return null;
  const sorted = [...phases].sort((a, b) => Number(a.phaseOrder || 0) - Number(b.phaseOrder || 0));
  if (requestedPhaseId) {
    const exact = sorted.find(p => String(p.id) === String(requestedPhaseId));
    if (exact) return exact;
  }
  const { consolationOnly } = getConsolationOnlyPhaseIds(sorted);
  const nonSide = sorted.filter(p => !isSideOrParallelPhase(p) && !consolationOnly.has(String(p.id)));
  const pool = nonSide.length ? nonSide : sorted;
  return pool.find(p => Number(p.groupCount || 1) > 1)
    || pool.find(p => ['ROUND_ROBIN', 'SWISS'].includes(String(p.bracketType || '').toUpperCase()))
    || pool.find(p => POOLS_PHASE_RE.test(String(p.name || '')))
    || pool[0];
}

export function annotatePhaseRoles(phases = []) {
  const mainFinals = selectMainFinalsPhase(phases);
  const poolsPhase = selectPoolsPhase(phases);
  const { consolationOnly } = getConsolationOnlyPhaseIds(phases);
  return phases.map(p => {
    const pid = String(p.id);
    let role = 'bracket';
    if (isSideOrParallelPhase(p) || consolationOnly.has(pid)) role = 'side';
    else if (mainFinals && pid === String(mainFinals.id)) role = 'finals';
    else if (poolsPhase && pid === String(poolsPhase.id) && (Number(p.groupCount || 1) > 1 || ['ROUND_ROBIN', 'SWISS'].includes(String(p.bracketType || '').toUpperCase()))) role = 'pools';
    return {
      id: pid,
      name: p.name || 'Bracket',
      numSeeds: Number(p.numSeeds || 0),
      phaseOrder: Number(p.phaseOrder || 0),
      bracketType: String(p.bracketType || ''),
      groupCount: Number(p.groupCount || 1),
      state: String(p.state || ''),
      role
    };
  });
}

/**
 * Classifies live tournament lifecycle state (States A–E) so panels & overlays never confuse
 * upcoming/provisional tournaments with completed finals.
 */
export function computeTournamentLifecycle({
  eventState = '',
  phases = [],
  mainFinalsPhase = null,
  poolsPhase = null,
  finalsSets = [],
  poolsList = [],
  eventSets = [],
  standings = null,
  entrants = []
} = {}) {
  const rawEv = String(eventState || '').toUpperCase();
  const annotated = annotatePhaseRoles(phases);
  const excludedSidePhases = annotated.filter(p => p.role === 'side').map(p => ({ id: p.id, name: p.name }));
  const sidePhaseIds = new Set(excludedSidePhases.map(p => String(p.id)));

  // Filter out side/redemption sets when evaluating main tournament progress
  const isMainSet = (s) => {
    if (!s) return false;
    if (s.phaseId && sidePhaseIds.has(String(s.phaseId))) return false;
    if (SIDE_PHASE_RE.test(String(s.phaseName || '')) || SIDE_PHASE_RE.test(String(s.roundText || ''))) return false;
    return true;
  };
  const mainFinalsSets = (Array.isArray(finalsSets) ? finalsSets : []).filter(isMainSet);
  const mainEventSets = (Array.isArray(eventSets) ? eventSets : []).filter(isMainSet);
  const allPools = Array.isArray(poolsList) ? poolsList : [];

  const isDone = (s) => s.state === 'complete';
  const isLive = (s) => s.state === 'active' || s.state === 'called';
  const isRealName = (n) => Boolean(n && String(n).trim() && String(n).trim().toUpperCase() !== 'TBD');

  const finalsTotal = mainFinalsSets.length;
  const finalsCompleted = mainFinalsSets.filter(isDone).length;
  const finalsActive = mainFinalsSets.filter(isLive).length;
  let finalsResolvedPlayers = 0;
  let finalsTbdSlots = 0;
  for (const s of mainFinalsSets) {
    if (isRealName(s.p1?.name)) finalsResolvedPlayers++; else finalsTbdSlots++;
    if (isRealName(s.p2?.name)) finalsResolvedPlayers++; else finalsTbdSlots++;
  }

  const poolsTotal = allPools.length;
  const poolsCompleted = allPools.filter(p => String(p.status || '').toLowerCase() === 'complete').length;
  const poolsLiveCount = allPools.filter(p => String(p.status || '').toLowerCase() === 'live').length;
  const anyPoolActivity = poolsCompleted > 0 || poolsLiveCount > 0
    || allPools.some(p => (p.players || []).some(pl => Number(pl.wins || 0) > 0 || Number(pl.losses || 0) > 0));

  const mainSetsMap = new Map();
  for (const s of [...mainEventSets, ...mainFinalsSets]) {
    if (s?.id) mainSetsMap.set(String(s.id), s);
  }
  const mainSetsAll = [...mainSetsMap.values()];
  const mainSetsTotal = mainSetsAll.length;
  const mainSetsCompleted = mainSetsAll.filter(isDone).length;
  const mainSetsActive = mainSetsAll.filter(isLive).length;
  const mainSetsPending = Math.max(0, mainSetsTotal - mainSetsCompleted - mainSetsActive);

  // Detect if Grand Final (non-reset) is completed and no active reset remains
  const gfMain = mainFinalsSets.find(s => /grand final/i.test(String(s.roundText || '')) && !/reset/i.test(String(s.roundText || '')));
  const gfReset = mainFinalsSets.find(s => /grand final.*reset/i.test(String(s.roundText || '')));
  const gfResetNeededAndOpen = Boolean(gfReset && isRealName(gfReset.p1?.name) && isRealName(gfReset.p2?.name) && !isDone(gfReset));
  const finalsStructurallyComplete = Boolean(
    (gfMain && isDone(gfMain) && !gfResetNeededAndOpen)
    || (finalsTotal > 0 && finalsCompleted === finalsTotal)
    || String(mainFinalsPhase?.state || '').toUpperCase() === 'COMPLETED'
  );

  const distinctPoolsAndFinals = Boolean(poolsPhase && mainFinalsPhase && String(poolsPhase.id) !== String(mainFinalsPhase.id));
  const finalsHasProgress = finalsCompleted > 0 || finalsActive > 0 || (finalsResolvedPlayers > 0 && (!distinctPoolsAndFinals || poolsCompleted === poolsTotal));

  let state = 'upcoming';
  if (rawEv === 'COMPLETED' || Boolean(standings?.isCompleted) || (finalsStructurallyComplete && (poolsTotal === 0 || poolsCompleted === poolsTotal || !distinctPoolsAndFinals))) {
    state = 'completed';
  } else if (finalsHasProgress && (finalsCompleted > 0 || finalsActive > 0 || (distinctPoolsAndFinals && finalsResolvedPlayers > 0))) {
    state = 'finals_live';
  } else if (anyPoolActivity || mainSetsCompleted > 0 || mainSetsActive > 0 || rawEv === 'ACTIVE') {
    state = distinctPoolsAndFinals ? 'pools_live' : 'finals_live';
  } else {
    state = 'upcoming';
  }

  const labelMap = {
    upcoming: 'UPCOMING',
    pools_live: 'POOLS IN PROGRESS',
    finals_live: 'FINALS IN PROGRESS',
    completed: 'COMPLETED'
  };

  const standingsRows = Array.isArray(standings?.rows || standings?.placements) ? (standings.rows || standings.placements) : [];
  const standingsFinal = state === 'completed' || (standingsRows.length > 0 && standingsRows.slice(0, 4).every(r => r.isFinal === true) && mainSetsActive === 0);

  return {
    state,
    label: labelMap[state] || 'LIVE',
    standingsStatus: standingsFinal ? 'final' : 'provisional',
    isProvisional: !standingsFinal,
    totalEntrants: Math.max(Array.isArray(entrants) ? entrants.length : 0, Number(standings?.entrantsCount || 0)),
    mainSetsTotal,
    mainSetsCompleted,
    mainSetsActive,
    mainSetsPending,
    poolsTotal,
    poolsCompleted,
    finalsTotal,
    finalsCompleted,
    finalsActive,
    finalsResolvedPlayers,
    finalsTbdSlots,
    hasRedemptionOrSidePhases: excludedSidePhases.length > 0,
    excludedSidePhases
  };
}

/**
 * Mathematically exact Bracket Tree & Canonical Top 8 Builder (Start.gg + Challonge + Demo).
 * - Never mixes multiple phases or parallel/Redemption brackets.
 * - Walks `prereqId` backwards from Finals so EVERY match in EVERY round is in exact Start.gg/Challonge visual order.
 * - Generates exact same-zone SVG connector `edges` (`[fromId, toId]`).
 * - Supports Round Robin / Swiss pools cleanly (ordered Round 1, Round 2, ...).
 * - Slices cleanly to Top 8, Top 16, Top 32 (or 'all' for full Pool Trees).
 */
export function getPhaseAdvancesToName(phase, allPhases = [], consolationOnlySet = new Set()) {
  if (!phase) return '';
  const groups = Array.isArray(phase.phaseGroups) ? phase.phaseGroups : [];
  let fallback = '';
  let hasAnyProgOut = false;
  for (const g of groups) {
    for (const pr of (g.progressionsOut || [])) {
      hasAnyProgOut = true;
      const target = pr?.targetPhase;
      if (!target || !target.name) continue;
      const tid = String(target.id || '');
      if (isSideOrParallelPhase(target) || (tid && consolationOnlySet.has(tid))) continue;
      const orig = Number(pr.originPlacement ?? 1);
      if (orig <= 1) return String(target.name).trim();
      if (!fallback) fallback = String(target.name).trim();
    }
  }
  if (fallback) return fallback;

  // Start.gg's real GraphQL `Progression` exposes `originPhase`/`originPlacement` rather than `targetPhase`.
  // When a non-side phase has outgoing progressions (or precedes a tighter non-side elimination phase), resolve the next phase by phaseOrder!
  if (Array.isArray(allPhases) && allPhases.length > 1 && !isSideOrParallelPhase(phase) && !consolationOnlySet.has(String(phase.id))) {
    const curOrder = Number(phase.phaseOrder || 0);
    const curSeeds = Number(phase.numSeeds || 0);
    const later = [...allPhases]
      .filter(p =>
        String(p.id) !== String(phase.id)
        && !isSideOrParallelPhase(p)
        && !consolationOnlySet.has(String(p.id))
        && Number(p.phaseOrder || 0) > curOrder
        && (hasAnyProgOut || (curSeeds > 0 && Number(p.numSeeds || 0) > 0 && Number(p.numSeeds || 0) < curSeeds))
      )
      .sort((a, b) => Number(a.phaseOrder || 0) - Number(b.phaseOrder || 0));
    if (later[0]?.name) return String(later[0].name).trim();
  }
  return '';
}

export function buildBracketTreeFromSets(rawSets = [], opts = {}) {
  const { seeds = [], cut = 8, phaseId = null, phaseName = '', phaseGroupId = null, bracketType = '', allowSideSets = false, advancesToPhaseName = '' } = opts;
  let sets = enrichSetsWithSeeds(Array.isArray(rawSets) ? rawSets : [], seeds);

  // Defense against Redemption / Amateur / Consolation sets leaking into Main Bracket (even when round names collide!)
  if (!allowSideSets && !SIDE_PHASE_RE.test(String(phaseName || ''))) {
    const nonSideSets = sets.filter(s =>
      !SIDE_PHASE_RE.test(String(s.phaseName || ''))
      && !SIDE_PHASE_RE.test(String(s.roundText || ''))
    );
    if (nonSideSets.length > 0 || sets.every(s => SIDE_PHASE_RE.test(String(s.phaseName || '')) || SIDE_PHASE_RE.test(String(s.roundText || '')))) {
      sets = nonSideSets;
    }
  }

  // Guard: isolate single phase & single phaseGroup so mixed sets NEVER pollute Top 8 or a Pool Tree!
  if (phaseId) {
    const filtered = sets.filter(s => String(s.phaseId || '') === String(phaseId));
    if (filtered.length) sets = filtered;
  } else {
    const distinctPhases = [...new Set(sets.map(s => s.phaseId).filter(Boolean))];
    if (distinctPhases.length > 1) {
      const phaseList = distinctPhases.map(pid => {
        const sample = sets.find(s => s.phaseId === pid);
        const grpIds = new Set(sets.filter(s => s.phaseId === pid).map(s => s.phaseGroupId).filter(Boolean));
        return {
          id: pid,
          name: sample?.phaseName || '',
          phaseOrder: Number(sample?.phaseOrder ?? 0),
          bracketType: sample?.bracketType || '',
          groupCount: Math.max(1, grpIds.size)
        };
      });
      const best = selectMainFinalsPhase(phaseList);
      if (best) sets = sets.filter(s => String(s.phaseId) === String(best.id));
    }
  }
  if (phaseGroupId) {
    const grpOnly = sets.filter(s => String(s.phaseGroupId || '') === String(phaseGroupId));
    if (grpOnly.length) sets = grpOnly;
  } else {
    const distinctGroups = [...new Set(sets.map(s => s.phaseGroupId).filter(Boolean))];
    if (distinctGroups.length > 1) {
      // Pick the first group by natural displayIdentifier rather than merging multiple pools!
      const sortedGrps = distinctGroups.sort((a, b) => {
        const sa = sets.find(s => s.phaseGroupId === a);
        const sb = sets.find(s => s.phaseGroupId === b);
        return String(sa?.phaseGroupDisplay || a).localeCompare(String(sb?.phaseGroupDisplay || b), undefined, { numeric: true });
      });
      sets = sets.filter(s => String(s.phaseGroupId) === String(sortedGrps[0]));
    }
  }

  const effPhaseName = phaseName || sets[0]?.phaseName || 'BRACKET';
  const effPhaseId = phaseId || sets[0]?.phaseId || '';
  const effBracketType = String(bracketType || sets[0]?.bracketType || '').toUpperCase();
  const hasLosers = sets.some(s => Number(s.roundNum || 0) < 0);
  const isRoundRobin = effBracketType === 'ROUND_ROBIN' || effBracketType === 'SWISS';

  const emptyTop8Slots = {
    wsf1: toBracketSlot('wsf1', 'WINNERS SEMI-FINAL 1', null),
    wsf2: toBracketSlot('wsf2', 'WINNERS SEMI-FINAL 2', null),
    wf: toBracketSlot('wf', 'WINNERS FINAL', null),
    gf: toBracketSlot('gf', 'GRAND FINAL', null),
    gfr: toBracketSlot('gfr', 'GRAND FINAL RESET', null),
    lr1_1: toBracketSlot('lr1_1', 'LOSERS ROUND 1 · A', null),
    lr1_2: toBracketSlot('lr1_2', 'LOSERS ROUND 1 · B', null),
    lqf1: toBracketSlot('lqf1', 'LOSERS QUARTER-FINAL 1', null),
    lqf2: toBracketSlot('lqf2', 'LOSERS QUARTER-FINAL 2', null),
    lsf: toBracketSlot('lsf', 'LOSERS SEMI-FINAL', null),
    lf: toBracketSlot('lf', 'LOSERS FINAL', null)
  };

  // --- CASE 1: ROUND ROBIN / SWISS POOL ---
  if (isRoundRobin && !hasLosers) {
    const byRound = new Map();
    for (const s of sets) {
      const rn = Math.max(1, Math.abs(Number(s.roundNum || 1)));
      if (!byRound.has(rn)) byRound.set(rn, []);
      byRound.get(rn).push(s);
    }
    const rrRounds = [...byRound.keys()].sort((a, b) => a - b).map(rn => {
      const list = byRound.get(rn).sort(compareSetIdentifier);
      return {
        roundNum: rn,
        label: list[0]?.roundText || `ROUND ${rn}`,
        sets: list.map((s, idx) => toBracketSlot(`rr-${rn}-${idx + 1}`, `ROUND ${rn}`, s))
      };
    });
    return {
      slots: emptyTop8Slots,
      hasReset: false,
      bracketTree: {
        type: 'round-robin',
        bracketType: effBracketType || 'ROUND_ROBIN',
        phaseId: effPhaseId,
        phaseName: effPhaseName,
        cut: cut === 'all' ? 'all' : Number(cut || 8),
        winnersRounds: [],
        losersRounds: [],
        rrRounds,
        edges: [],
        hasReset: false,
        totalSets: sets.length
      }
    };
  }

  // --- CASE 2: DOUBLE ELIMINATION OR SINGLE ELIMINATION ---
  const setById = new Map(sets.map(s => [String(s.id), s]));
  const winnersAll = sets.filter(s => Number(s.roundNum || 0) > 0);
  const losersAll = sets.filter(s => Number(s.roundNum || 0) < 0);

  // Identify Grand Final (gf) and Grand Final Reset (gfr) cleanly across Start.gg & Challonge
  const normR = (s) => norm(s?.roundText || '');
  let gfSet = null;
  let gfrSet = null;

  const winRoundNumsAsc = [...new Set(winnersAll.map(s => Number(s.roundNum)))].sort((a, b) => a - b);
  const losRoundNumsAsc = [...new Set(losersAll.map(s => Number(s.roundNum)))].sort((a, b) => b - a); // -1, -2, -3... (earliest to latest!)
  const maxWinR = winRoundNumsAsc.length ? winRoundNumsAsc[winRoundNumsAsc.length - 1] : 0;
  const minLosR = losRoundNumsAsc.length ? losRoundNumsAsc[losRoundNumsAsc.length - 1] : 0; // most negative = Losers Final!

  const explicitReset = winnersAll.find(s => normR(s).includes('grand final') && normR(s).includes('reset'));
  const explicitGf = winnersAll.find(s => normR(s).includes('grand final') && !normR(s).includes('reset'));

  if (explicitGf || explicitReset) {
    gfSet = explicitGf || null;
    gfrSet = explicitReset || null;
    // Handle case where Start.gg labeled both "Grand Final" without "Reset"
    if (gfSet && !gfrSet) {
      const otherGf = winnersAll.find(s => s !== gfSet && normR(s).includes('grand final'));
      if (otherGf) {
        const pair = [gfSet, otherGf].sort(compareSetIdentifier);
        gfSet = pair[0];
        gfrSet = pair[1];
      }
    }
  } else if (maxWinR > 0) {
    const topSets = winnersAll.filter(s => Number(s.roundNum) === maxWinR).sort(compareSetIdentifier);
    if (topSets.length === 2) {
      // Check if topSets[1] is a Reset pointing to topSets[0]
      const second = topSets[1];
      const first = topSets[0];
      if (second.p1?.prereqId === first.id || second.p2?.prereqId === first.id || (hasLosers && (first.p1?.prereqId && setById.get(first.p1.prereqId)?.roundNum < 0 || first.p2?.prereqId && setById.get(first.p2.prereqId)?.roundNum < 0))) {
        gfSet = first;
        gfrSet = second;
      }
    } else if (topSets.length === 1) {
      const top = topSets[0];
      const p1Pre = top.p1?.prereqId ? setById.get(top.p1.prereqId) : null;
      const p2Pre = top.p2?.prereqId ? setById.get(top.p2.prereqId) : null;
      // Structural Reset signature: BOTH prereqIds point to the exact same GF set!
      if (p1Pre && p2Pre && p1Pre.id === p2Pre.id && Number(p1Pre.roundNum) > 0) {
        gfrSet = top;
        gfSet = p1Pre;
      } else if (hasLosers) {
        // Only treat top set as Grand Final if a Losers set feeds into it (distinguishes Finals from Pool WF where 2 advance without GF!)
        const fedByLosers = (p1Pre && Number(p1Pre.roundNum) < 0) || (p2Pre && Number(p2Pre.roundNum) < 0) || normR(top).includes('grand');
        if (fedByLosers) gfSet = top;
      } else {
        // Single Elimination: top unique match is the Final
        gfSet = top;
      }
    }
  }

  // Group Winners sets by round (excluding gfrSet which gets its own column right after GF!)
  const winnersByRound = new Map();
  for (const s of winnersAll) {
    if (gfrSet && s.id === gfrSet.id) continue;
    const rn = Number(s.roundNum);
    if (!winnersByRound.has(rn)) winnersByRound.set(rn, []);
    winnersByRound.get(rn).push(s);
  }
  const orderedWinRoundNums = [...winnersByRound.keys()].sort((a, b) => a - b);

  // Order Winners rounds top-down via prereqId backwards traversal (guarantees 100% Start.gg / Challonge match order!)
  const orderedWinnersMap = new Map();
  for (let i = orderedWinRoundNums.length - 1; i >= 0; i--) {
    const rn = orderedWinRoundNums[i];
    const pool = [...(winnersByRound.get(rn) || [])].sort(compareSetIdentifier);
    if (i === orderedWinRoundNums.length - 1) {
      orderedWinnersMap.set(rn, pool);
    } else {
      const nextRn = orderedWinRoundNums[i + 1];
      const parents = orderedWinnersMap.get(nextRn) || [];
      const placed = [];
      const seen = new Set();
      const poolById = new Map(pool.map(x => [x.id, x]));
      for (const par of parents) {
        for (const preId of [par.p1?.prereqId, par.p2?.prereqId]) {
          if (preId && poolById.has(preId) && !seen.has(preId)) {
            placed.push(poolById.get(preId));
            seen.add(preId);
          }
        }
      }
      for (const rem of pool) {
        if (!seen.has(rem.id)) {
          placed.push(rem);
          seen.add(rem.id);
        }
      }
      orderedWinnersMap.set(rn, placed);
    }
  }

  // Group & Order Losers rounds top-down via prereqId backwards traversal from Losers Final (minLosR -> -1)
  const losersByRound = new Map();
  for (const s of losersAll) {
    const rn = Number(s.roundNum);
    if (!losersByRound.has(rn)) losersByRound.set(rn, []);
    losersByRound.get(rn).push(s);
  }
  // Chronological progression in Losers: -1 (earliest) -> -2 -> -3 -> ... -> minLosR (Losers Final)
  const orderedLosRoundNums = [...losersByRound.keys()].sort((a, b) => b - a);
  const orderedLosersMap = new Map();
  for (let i = orderedLosRoundNums.length - 1; i >= 0; i--) {
    const rn = orderedLosRoundNums[i];
    const pool = [...(losersByRound.get(rn) || [])].sort(compareSetIdentifier);
    if (i === orderedLosRoundNums.length - 1) {
      orderedLosersMap.set(rn, pool);
    } else {
      const nextRn = orderedLosRoundNums[i + 1];
      const parents = orderedLosersMap.get(nextRn) || [];
      const placed = [];
      const seen = new Set();
      const poolById = new Map(pool.map(x => [x.id, x]));
      for (const par of parents) {
        for (const preId of [par.p1?.prereqId, par.p2?.prereqId]) {
          if (preId && poolById.has(preId) && !seen.has(preId)) {
            placed.push(poolById.get(preId));
            seen.add(preId);
          }
        }
      }
      for (const rem of pool) {
        if (!seen.has(rem.id)) {
          placed.push(rem);
          seen.add(rem.id);
        }
      }
      orderedLosersMap.set(rn, placed);
    }
  }

  // --- EXTRACT CANONICAL 11-SLOT TOP 8 FROM THE ORDERED GRAPH ---
  const findWinnersFeeder = (setObj) => {
    if (!setObj) return [];
    const out = [];
    for (const preId of [setObj.p1?.prereqId, setObj.p2?.prereqId]) {
      const pre = preId ? setById.get(preId) : null;
      if (pre && Number(pre.roundNum) > 0 && (!gfSet || pre.id !== gfSet.id)) out.push(pre);
    }
    return out;
  };
  const findLosersFeeders = (setObj) => {
    if (!setObj) return [];
    const out = [];
    for (const preId of [setObj.p1?.prereqId, setObj.p2?.prereqId]) {
      const pre = preId ? setById.get(preId) : null;
      if (pre && Number(pre.roundNum) < 0) out.push(pre);
    }
    return out;
  };

  let wfSet = null;
  let wsfSets = [];
  if (gfSet) {
    const gfWinFeeders = findWinnersFeeder(gfSet);
    if (hasLosers) {
      wfSet = gfWinFeeders[0] || (orderedWinRoundNums.length >= 2 ? (orderedWinnersMap.get(orderedWinRoundNums[orderedWinRoundNums.length - 2]) || [])[0] : null);
    } else {
      // Single Elimination: GF has 2 feeders = Semifinals!
      wsfSets = gfWinFeeders.length ? gfWinFeeders : (orderedWinRoundNums.length >= 2 ? (orderedWinnersMap.get(orderedWinRoundNums[orderedWinRoundNums.length - 2]) || []) : []);
    }
  } else if (orderedWinRoundNums.length) {
    // Pool or unfinished bracket without GF
    const lastWinList = orderedWinnersMap.get(orderedWinRoundNums[orderedWinRoundNums.length - 1]) || [];
    if (lastWinList.length === 1) wfSet = lastWinList[0];
    else wsfSets = lastWinList.slice(0, 2);
  }
  if (wfSet && !wsfSets.length) {
    const wfFeeders = findWinnersFeeder(wfSet);
    if (wfFeeders.length) {
      wsfSets = wfFeeders;
    } else {
      const wfIdx = orderedWinRoundNums.indexOf(Number(wfSet.roundNum));
      if (wfIdx > 0) wsfSets = orderedWinnersMap.get(orderedWinRoundNums[wfIdx - 1]) || [];
    }
  }

  let lfSet = null;
  let lsfSet = null;
  let lqfSets = [];
  let lr1Sets = [];
  if (orderedLosRoundNums.length) {
    const gfLosFeeders = gfSet ? findLosersFeeders(gfSet) : [];
    lfSet = gfLosFeeders[0] || (orderedLosersMap.get(orderedLosRoundNums[orderedLosRoundNums.length - 1]) || [])[0] || null;
    if (lfSet) {
      const lfFeeders = findLosersFeeders(lfSet);
      const lfIdx = orderedLosRoundNums.indexOf(Number(lfSet.roundNum));
      lsfSet = lfFeeders[0] || (lfIdx > 0 ? (orderedLosersMap.get(orderedLosRoundNums[lfIdx - 1]) || [])[0] : null);
    }
    if (lsfSet) {
      const lsfFeeders = findLosersFeeders(lsfSet);
      const lsfIdx = orderedLosRoundNums.indexOf(Number(lsfSet.roundNum));
      lqfSets = lsfFeeders.length ? lsfFeeders : (lsfIdx > 0 ? (orderedLosersMap.get(orderedLosRoundNums[lsfIdx - 1]) || []) : []);
    }
    if (lqfSets.length) {
      // Match each LR1 directly to its exact LQF parent so lr1_1 wires into lqf1 and lr1_2 wires into lqf2!
      const l1 = findLosersFeeders(lqfSets[0])[0] || null;
      const l2 = lqfSets[1] ? (findLosersFeeders(lqfSets[1])[0] || null) : null;
      if (l1 || l2) {
        lr1Sets = [l1, l2];
      } else {
        const lqfIdx = orderedLosRoundNums.indexOf(Number(lqfSets[0].roundNum));
        if (lqfIdx > 0) lr1Sets = orderedLosersMap.get(orderedLosRoundNums[lqfIdx - 1]) || [];
      }
    }
  }

  const canonicalSlots = {
    wsf1: toBracketSlot('wsf1', 'WINNERS SEMI-FINAL 1', wsfSets[0] || null),
    wsf2: toBracketSlot('wsf2', 'WINNERS SEMI-FINAL 2', wsfSets[1] || null),
    wf: toBracketSlot('wf', 'WINNERS FINAL', wfSet),
    gf: toBracketSlot('gf', 'GRAND FINAL', gfSet),
    gfr: toBracketSlot('gfr', 'GRAND FINAL RESET', gfrSet),
    lr1_1: toBracketSlot('lr1_1', 'LOSERS ROUND 1 · A', lr1Sets[0] || null),
    lr1_2: toBracketSlot('lr1_2', 'LOSERS ROUND 1 · B', lr1Sets[1] || null),
    lqf1: toBracketSlot('lqf1', 'LOSERS QUARTER-FINAL 1', lqfSets[0] || null),
    lqf2: toBracketSlot('lqf2', 'LOSERS QUARTER-FINAL 2', lqfSets[1] || null),
    lsf: toBracketSlot('lsf', 'LOSERS SEMI-FINAL', lsfSet),
    lf: toBracketSlot('lf', 'LOSERS FINAL', lfSet)
  };
  const hasReset = Boolean(gfrSet && ((gfrSet.p1?.name && gfrSet.p1.name !== 'TBD') || (gfrSet.p2?.name && gfrSet.p2.name !== 'TBD') || gfrSet.state === 'active' || gfrSet.state === 'complete'));

  // Map setId -> canonical Top 8 slotKey ONLY on true Finals brackets with a Grand Final!
  // Qualification cut phases (e.g. Top 16 -> Top 8 where gfSet is null) must NEVER inherit Top 8 slot keys like 'wsf1' or 'lf'.
  const canonicalKeyBySetId = new Map();
  if (gfSet) {
    for (const [k, sl] of Object.entries(canonicalSlots)) {
      if (sl.setId) canonicalKeyBySetId.set(sl.setId, k);
    }
  }

  // --- SLICE STRUCTURED TREE TO REQUESTED CUT (8, 16, 32, 64 / Full up to 64P, or 'all') ---
  const cutNum = cut === 'all' ? 9999 : Math.max(8, Number(cut || 8));
  let maxWinCols;
  let maxLosCols;
  if (cut === 'all') {
    maxWinCols = 99;
    maxLosCols = 99;
  } else if (cutNum >= 64) {
    // Full / Top N (safely capped at 64 entrants):
    // Any tournament up to 64 entrants (<= 7 Winners rounds, WR1 <= 32 matches) displays EVERY round from Round 1!
    // Larger 128P+ events cap cleanly at Top 64 (6 Winners rounds = 16 opening matches + 10 Losers rounds).
    const firstWinCount = orderedWinRoundNums.length ? (orderedWinnersMap.get(orderedWinRoundNums[0]) || []).length : 0;
    const fitsWithin64 = orderedWinRoundNums.length <= 7 && firstWinCount <= 32;
    maxWinCols = gfSet ? (hasLosers ? (fitsWithin64 ? 7 : 6) : 6) : (fitsWithin64 ? 7 : 6);
    maxLosCols = 10;
  } else {
    const cutDepth = cutNum <= 8 ? 3 : cutNum <= 16 ? 4 : 5;
    maxWinCols = gfSet ? (hasLosers ? cutDepth : cutDepth - 1) : cutDepth;
    maxLosCols = cutNum <= 8 ? 4 : cutNum <= 16 ? 6 : 8;
  }

  const slicedWinRoundNums = orderedWinRoundNums.slice(-maxWinCols);
  const slicedLosRoundNums = orderedLosRoundNums.slice(-maxLosCols);

  const serializeSet = (s) => {
    const slot = toBracketSlot(canonicalKeyBySetId.get(s.id) || `set-${s.id}`, s.roundText || 'MATCH', s);
    return {
      ...slot,
      nodeId: `set-${s.id}`,
      setId: s.id,
      slotKey: canonicalKeyBySetId.get(s.id) || '',
      prereqP1: s.p1?.prereqId ? `set-${s.p1.prereqId}` : null,
      prereqP2: s.p2?.prereqId ? `set-${s.p2.prereqId}` : null
    };
  };

  const winnersRounds = slicedWinRoundNums.map(rn => {
    const list = orderedWinnersMap.get(rn) || [];
    return {
      roundNum: rn,
      label: list[0]?.roundText || `WINNERS ROUND ${rn}`,
      sets: list.map(serializeSet)
    };
  });
  if (gfrSet && slicedWinRoundNums.length) {
    winnersRounds.push({
      roundNum: maxWinR + 0.5,
      label: 'GRAND FINAL RESET',
      isReset: true,
      sets: [serializeSet(gfrSet)]
    });
  }

  const losersRounds = slicedLosRoundNums.map(rn => {
    const list = orderedLosersMap.get(rn) || [];
    return {
      roundNum: rn,
      label: list[0]?.roundText || `LOSERS ROUND ${Math.abs(rn)}`,
      sets: list.map(serializeSet)
    };
  });

  // Build exact same-zone SVG connector edges from prereqIds (with safe adjacent-column fallback)
  const edges = [];
  const addZoneEdges = (rounds) => {
    const zoneNodeIds = new Set();
    for (const col of rounds) for (const m of col.sets) zoneNodeIds.add(m.nodeId);
    const seenEdges = new Set();
    for (let ci = 1; ci < rounds.length; ci++) {
      const prevCol = rounds[ci - 1];
      const curCol = rounds[ci];
      let linkedAny = false;
      for (const m of curCol.sets) {
        for (const pre of [m.prereqP1, m.prereqP2]) {
          if (pre && zoneNodeIds.has(pre)) {
            const key = `${pre}->${m.nodeId}`;
            if (!seenEdges.has(key)) {
              seenEdges.add(key);
              edges.push([pre, m.nodeId]);
              linkedAny = true;
            }
          }
        }
      }
      // Fallback if prereqIds weren't populated (e.g. simple manual tree)
      if (!linkedAny && prevCol.sets.length && curCol.sets.length) {
        if (prevCol.sets.length === curCol.sets.length) {
          for (let j = 0; j < curCol.sets.length; j++) {
            edges.push([prevCol.sets[j].nodeId, curCol.sets[j].nodeId]);
          }
        } else if (prevCol.sets.length === curCol.sets.length * 2) {
          for (let j = 0; j < curCol.sets.length; j++) {
            edges.push([prevCol.sets[j * 2].nodeId, curCol.sets[j].nodeId]);
            edges.push([prevCol.sets[j * 2 + 1].nodeId, curCol.sets[j].nodeId]);
          }
        } else if (curCol.isReset && prevCol.sets.length === 1 && curCol.sets.length === 1) {
          edges.push([prevCol.sets[0].nodeId, curCol.sets[0].nodeId]);
        }
      }
    }
  };
  addZoneEdges(winnersRounds);
  addZoneEdges(losersRounds);

  return {
    slots: canonicalSlots,
    hasReset,
    bracketTree: {
      type: hasLosers ? 'double-elim' : 'single-elim',
      bracketType: effBracketType || (hasLosers ? 'DOUBLE_ELIMINATION' : 'SINGLE_ELIMINATION'),
      phaseId: effPhaseId,
      phaseName: effPhaseName,
      cut: cut === 'all' ? 'all' : cutNum,
      winnersRounds,
      losersRounds,
      rrRounds: [],
      edges,
      hasReset,
      hasGrandFinal: Boolean(gfSet),
      advancesToPhaseName: String(advancesToPhaseName || '').trim(),
      totalSets: sets.length
    }
  };
}

export function buildTop8BracketFromSets(rawSets = [], seeds = []) {
  const built = buildBracketTreeFromSets(rawSets, { seeds, cut: 8 });
  return { slots: built.slots, hasReset: built.hasReset, bracketTree: built.bracketTree };
}

export function normalizeCompetitionFormat(rawType = '', hasLosers = false) {
  const bt = String(rawType || '').toUpperCase().trim();
  if (bt === 'ROUND_ROBIN' || bt === 'ROUND ROBIN') return { formatKind: 'round-robin', formatLabel: 'ROUND ROBIN' };
  if (bt === 'SWISS') return { formatKind: 'swiss', formatLabel: 'SWISS' };
  if (bt === 'DOUBLE_ELIMINATION' || bt === 'DOUBLE ELIMINATION') return { formatKind: 'double-elim', formatLabel: 'DOUBLE ELIMINATION' };
  if (bt === 'SINGLE_ELIMINATION' || bt === 'SINGLE ELIMINATION' || bt === 'ELIMINATION_ROUNDS') {
    return { formatKind: 'single-elim', formatLabel: 'SINGLE ELIMINATION' };
  }
  if (hasLosers) return { formatKind: 'double-elim', formatLabel: 'DOUBLE ELIMINATION' };
  return { formatKind: 'unknown', formatLabel: 'UNVERIFIED FORMAT' };
}

/* =========================================================================
   REAL POOL SUMMARIZER (Works for 4, 5, 6, 8, 12, 16+ players · RR / DE / SE)
   ========================================================================= */
function summarizePoolFromSeedsAndSets({
  poolId,
  poolName,
  displayIdentifier = '',
  phaseId = '',
  phaseName = '',
  subtitle = 'POOLS',
  bracketType = '',
  poolState = null,
  seeds = [],
  sets = [],
  standingsNodes = [],
  advanceWinners = 1,
  advanceLosers = 1
}) {
  const hasLosersSets = sets.some(s => Number(s.roundNum) < 0);
  const { formatKind, formatLabel } = normalizeCompetitionFormat(bracketType, hasLosersSets);
  const bt = String(bracketType || '').toUpperCase().trim() || (formatKind === 'double-elim' ? 'DOUBLE_ELIMINATION' : '');
  const isRR = formatKind === 'round-robin' || formatKind === 'swiss';
  const isSE = formatKind === 'single-elim';

  const playerMap = new Map();
  const ensurePlayer = (info, poolSeed = null) => {
    if (!info || (!info.entrantId && (!info.name || info.name === 'TBD'))) return null;
    const key = info.entrantId ? `id:${info.entrantId}` : `nm:${norm(info.name)}`;
    if (!playerMap.has(key)) {
      playerMap.set(key, {
        entrantId: info.entrantId || null,
        name: info.name || 'Player',
        sponsor: info.sponsor || '',
        flag: info.flag || '',
        region: info.region || '',
        seed: cleanSeedNum(info.initialSeed ?? info.seed ?? poolSeed) || '',
        poolSeed: cleanSeedNum(poolSeed ?? info.phaseSeed ?? info.initialSeed) || 9999,
        character: info.character || '',
        wins: 0,
        losses: 0,
        gamesWon: 0,
        gamesLost: 0,
        placement: null,
        inActiveSet: false,
        inLosersSet: false,
        status: 'alive'
      });
    } else {
      const cur = playerMap.get(key);
      if (!cur.sponsor && info.sponsor) cur.sponsor = info.sponsor;
      if (!cur.flag && info.flag) cur.flag = info.flag;
      if (!cur.region && info.region) cur.region = info.region;
      if (!cur.seed && (info.initialSeed || info.seed)) cur.seed = cleanSeedNum(info.initialSeed ?? info.seed) || '';
      if (poolSeed && poolSeed < cur.poolSeed) cur.poolSeed = poolSeed;
    }
    return playerMap.get(key);
  };

  // 1. Seed all entrants in the pool (ensures UPCOMING, LIVE, and COMPLETED pools always show ALL 4, 5, 6, 8+ players!)
  for (let i = 0; i < seeds.length; i++) {
    const s = seeds[i];
    ensurePlayer(s, s.phaseSeed ?? s.seedNum ?? (i + 1));
  }
  // 2. Apply official standings placements when Start.gg provides them
  for (const st of standingsNodes) {
    const info = st.entrant ? normalizeEntrantInfo(st.entrant, st.entrant?.initialSeedNum) : st;
    const row = ensurePlayer(info);
    if (row && st.placement != null) row.placement = Number(st.placement);
  }
  // 3. Tally REAL wins, losses & game differential from actual sets!
  let anyActive = false;
  let anyComplete = false;
  let allComplete = sets.length > 0;
  for (const s of sets) {
    const p1Row = ensurePlayer(s.p1);
    const p2Row = ensurePlayer(s.p2);
    if (s.state === 'active' || s.state === 'called') {
      anyActive = true;
      allComplete = false;
      if (p1Row) p1Row.inActiveSet = true;
      if (p2Row) p2Row.inActiveSet = true;
    } else if (s.state !== 'complete') {
      allComplete = false;
    }
    if (Number(s.roundNum || 0) < 0) {
      if (p1Row && s.state !== 'complete') p1Row.inLosersSet = true;
      if (p2Row && s.state !== 'complete') p2Row.inLosersSet = true;
    }
    if (s.state === 'complete') {
      anyComplete = true;
      const wSide = s.winnerId && p1Row?.entrantId && String(s.winnerId) === String(p1Row.entrantId)
        ? 'p1'
        : (s.winnerId && p2Row?.entrantId && String(s.winnerId) === String(p2Row.entrantId)
          ? 'p2'
          : (Number(s.p1?.score || 0) !== Number(s.p2?.score || 0) ? (Number(s.p1?.score || 0) > Number(s.p2?.score || 0) ? 'p1' : 'p2') : null));
      if (wSide === 'p1') {
        if (p1Row) p1Row.wins++;
        if (p2Row) p2Row.losses++;
      } else if (wSide === 'p2') {
        if (p2Row) p2Row.wins++;
        if (p1Row) p1Row.losses++;
      }
      if (!s.p1?.isDq && !s.p2?.isDq) {
        const g1 = Math.max(0, Number(s.p1?.score || 0));
        const g2 = Math.max(0, Number(s.p2?.score || 0));
        if (p1Row) { p1Row.gamesWon += g1; p1Row.gamesLost += g2; }
        if (p2Row) { p2Row.gamesWon += g2; p2Row.gamesLost += g1; }
      }
    }
  }

  const effStatus = poolState === 3 || (allComplete && sets.length > 0)
    ? 'complete'
    : (poolState === 2 || anyActive || anyComplete ? 'live' : 'upcoming');

  const rows = [...playerMap.values()];
  const elimThreshold = isSE ? 1 : 2;

  // For DE/SE pools (and main DE/SE bracket summaries), compute true elimination-round placements!
  const poolElim = (!isRR && sets.length > 0)
    ? computeEliminationBracketPlacements(
        sets.map((s, idx) => {
          const p1Id = s.p1?.entrantId ? String(s.p1.entrantId) : null;
          const p2Id = s.p2?.entrantId ? String(s.p2.entrantId) : null;
          let wid = s.winnerId ? String(s.winnerId) : null;
          if (!wid && s.state === 'complete' && Number(s.p1?.score || 0) !== Number(s.p2?.score || 0)) {
            wid = Number(s.p1?.score || 0) > Number(s.p2?.score || 0) ? p1Id : p2Id;
          }
          const lid = wid ? (p1Id === wid ? p2Id : (p2Id === wid ? p1Id : null)) : null;
          return {
            id: String(s.id || idx),
            round: Number(s.roundNum || 0),
            order: Number(s.suggestedPlayOrder ?? idx),
            roundText: s.roundText || '',
            p1PrereqId: s.p1?.prereqId ? String(s.p1.prereqId) : null,
            p2PrereqId: s.p2?.prereqId ? String(s.p2.prereqId) : null,
            state: s.state === 'complete' ? 'complete' : (s.state === 'open' || s.state === 'active' ? 'open' : 'pending'),
            p1Id, p2Id, winnerId: wid, loserId: lid,
            p1Games: Math.max(0, Number(s.p1?.score || 0)),
            p2Games: Math.max(0, Number(s.p2?.score || 0))
          };
        }),
        { isDoubleElim: !isSE, isSingleElim: isSE, isCompleted: effStatus === 'complete', detectQualifyingPool: true }
      )
    : null;

  // Assign logical player status & exact elimination placement
  for (const r of rows) {
    const eRec = (poolElim && r.entrantId) ? poolElim.byEntrant.get(String(r.entrantId)) : null;
    if (eRec) {
      r._elimRec = eRec;
      if (r.placement == null && eRec.placement != null) r.placement = eRec.placement;
    }
    if (isRR) {
      r.status = 'alive';
    } else if (eRec?.isChampion) {
      r.status = 'winners';
    } else if (eRec?.isEliminated || r.losses >= elimThreshold) {
      r.status = 'out';
    } else if (effStatus === 'upcoming' || (r.wins === 0 && r.losses === 0 && !r.inActiveSet)) {
      r.status = 'alive';
    } else if (r.losses === 0) {
      r.status = 'winners';
    } else {
      r.status = 'losers';
    }
  }

  const stPriority = { winners: 0, losers: 1, alive: 2, out: 3 };
  rows.sort((a, b) => {
    if (a.placement != null && b.placement != null && a.placement !== b.placement) return a.placement - b.placement;
    if (!isRR) {
      const pa = stPriority[a.status] ?? 9;
      const pb = stPriority[b.status] ?? 9;
      if (pa !== pb) return pa - pb;
      if (pa === 0 && pb === 0 && (a._elimRec?.maxWinRound || 0) !== (b._elimRec?.maxWinRound || 0)) {
        return (b._elimRec?.maxWinRound || 0) - (a._elimRec?.maxWinRound || 0);
      }
      if (pa === 1 && pb === 1 && (a._elimRec?.maxLosDepth || 0) !== (b._elimRec?.maxLosDepth || 0)) {
        return (b._elimRec?.maxLosDepth || 0) - (a._elimRec?.maxLosDepth || 0);
      }
      if (pa === 3 && pb === 3 && (a._elimRec?.elimLosDepth || 0) !== (b._elimRec?.elimLosDepth || 0)) {
        return (b._elimRec?.elimLosDepth || 0) - (a._elimRec?.elimLosDepth || 0);
      }
    }
    if (a.wins !== b.wins) return b.wins - a.wins;
    if (a.losses !== b.losses) return a.losses - b.losses;
    const diffA = a.gamesWon - a.gamesLost;
    const diffB = b.gamesWon - b.gamesLost;
    if (diffA !== diffB) return diffB - diffA;
    return (a.poolSeed ?? 9999) - (b.poolSeed ?? 9999);
  });

  // For Round Robin / Swiss, assign advancing status strictly by rank once matches have been played.
  // Never claim final qualification while matches remain incomplete (provisional-qual until pool completes or next phase verifies!).
  if (isRR) {
    rows.forEach((r, idx) => {
      const rank = idx + 1;
      if (effStatus === 'complete') {
        if (rank <= advanceWinners) r.status = 'qualified';
        else if (rank <= advanceWinners + advanceLosers) r.status = 'losers';
        else r.status = 'out';
      } else if (anyComplete) {
        if (rank <= advanceWinners + advanceLosers) r.status = 'provisional-qual';
        else r.status = 'alive';
      } else {
        r.status = 'alive';
      }
    });
  } else if (effStatus === 'complete') {
    // Ensure completed DE/SE pools reflect exact advancing slots (respecting GF Reset champions!)
    rows.forEach((r, idx) => {
      const rank = idx + 1;
      if (r._elimRec?.isChampion) { r.status = 'winners'; return; }
      if (r._elimRec?.isRunnerUp) { r.status = 'out'; return; }
      if (r.losses >= elimThreshold) r.status = 'out';
      else if (rank <= advanceWinners && r.losses === 0) r.status = 'winners';
      else if (rank <= advanceWinners + advanceLosers) r.status = r.losses === 0 ? 'winners' : 'losers';
      else r.status = 'out';
    });
  }

  const builtTree = buildBracketTreeFromSets(sets, {
    seeds,
    cut: 'all',
    phaseGroupId: poolId,
    phaseName: poolName,
    bracketType: bt
  });

  const cleanDisp = String(displayIdentifier || poolName.replace(/^POOL\s+/i, '') || '').trim();
  const effPhaseName = String(phaseName || subtitle || 'POOLS').trim();
  return {
    pool: {
      id: String(poolId),
      displayIdentifier: cleanDisp,
      name: poolName,
      phaseId: String(phaseId || ''),
      phaseName: effPhaseName,
      subtitle,
      bracketType: bt || 'UNKNOWN',
      formatKind,
      formatLabel,
      playerCount: rows.length,
      status: effStatus,
      standingsStatus: effStatus === 'complete' ? 'final' : 'provisional',
      advanceWinners,
      advanceLosers,
      players: rows.map((r, idx) => ({
        entrantId: r.entrantId,
        rank: r.placement != null ? Number(r.placement) : (idx + 1),
        isOfficialPlacement: r.placement != null,
        name: r.name,
        sponsor: r.sponsor,
        flag: r.flag,
        region: r.region,
        seed: r.seed,
        wins: r.wins,
        losses: r.losses,
        gamesWon: r.gamesWon,
        gamesLost: r.gamesLost,
        gameDiff: r.gamesWon - r.gamesLost,
        status: r.status,
        advancesBranch: '',
        advancesToPhaseName: '',
        character: r.character
      }))
    },
    poolTreeData: {
      ...builtTree.bracketTree,
      poolId: String(poolId),
      poolName,
      displayIdentifier: cleanDisp,
      phaseId: String(phaseId || ''),
      phaseName: effPhaseName,
      formatKind,
      formatLabel,
      subtitle
    }
  };
}

/* =========================================================================
   START.GG PHASE / BRACKET / REAL POOLS / REAL POOL TREE FETCHERS
   ========================================================================= */
export async function fetchStartGGEventPhases(eventId, token) {
  if (!eventId) throw new Error('Connect a start.gg event first.');
  const fullQ = `
    query EventPhasesDetailed($eventId: ID!) {
      event(id: $eventId) {
        id
        name
        state
        numEntrants
        videogame { name }
        tournament { name slug city countryCode images { url type } }
        phases {
          id
          name
          phaseOrder
          numSeeds
          bracketType
          groupCount
          state
          phaseGroups(query: { page: 1, perPage: 32 }) {
            pageInfo { total totalPages }
            nodes {
              id
              displayIdentifier
              bracketType
              state
              wave { id identifier }
              progressionsOut {
                id
                originOrder
                originPlacement
                originPhase { id name }
              }
            }
          }
        }
      }
    }`;
  const slimQ = `
    query EventPhasesSlim($eventId: ID!) {
      event(id: $eventId) {
        id
        name
        state
        numEntrants
        videogame { name }
        tournament { name slug city countryCode images { url type } }
        phases {
          id
          name
          phaseOrder
          numSeeds
          bracketType
          groupCount
          state
          phaseGroups(query: { page: 1, perPage: 32 }) {
            pageInfo { total totalPages }
            nodes {
              id
              displayIdentifier
              bracketType
              state
              wave { id identifier }
            }
          }
        }
      }
    }`;

  let data;
  try {
    data = await startggQuery(token, fullQ, { eventId });
  } catch (err) {
    if (/complexity|cannot query field/i.test(err.message)) {
      data = await startggQuery(token, slimQ, { eventId });
    } else {
      throw err;
    }
  }
  const ev = data?.event;
  if (!ev) throw new Error('Start.gg event not found.');
  const phases = (ev.phases || [])
    .map(ph => ({
      id: String(ph.id),
      name: ph.name || 'Bracket',
      phaseOrder: Number(ph.phaseOrder || 0),
      numSeeds: Number(ph.numSeeds || 0),
      bracketType: String(ph.bracketType || ''),
      groupCount: Number(ph.groupCount || (ph.phaseGroups?.nodes?.length || 1)),
      state: String(ph.state || ''),
      phaseGroups: (ph.phaseGroups?.nodes || []).map(g => ({
        id: String(g.id),
        displayIdentifier: String(g.displayIdentifier || ''),
        bracketType: String(g.bracketType || ph.bracketType || ''),
        state: g.state,
        wave: g.wave?.identifier || '',
        progressionsOut: Array.isArray(g.progressionsOut) ? g.progressionsOut : []
      })).sort((a, b) => String(a.displayIdentifier).localeCompare(String(b.displayIdentifier), undefined, { numeric: true }))
    }))
    .sort((a, b) => a.phaseOrder - b.phaseOrder);

  return {
    event: ev,
    phases,
    annotatedPhases: annotatePhaseRoles(phases)
  };
}

export async function fetchStartGGPhaseSets(phaseId, token, phaseGroupId = null, maxPages = 5) {
  const buildPhaseQuery = (includeUser) => `
    query PhaseSets($id: ID!, $page: Int!, $perPage: Int!) {
      phase(id: $id) {
        id
        name
        phaseOrder
        bracketType
        sets(page: $page, perPage: $perPage, sortType: STANDARD) {
          pageInfo { totalPages total }
          nodes {
            id
            identifier
            state
            round
            fullRoundText
            displayScore
            winnerId
            wPlacement
            lPlacement
            stream { streamName }
            phaseGroup { id displayIdentifier bracketType phase { id name phaseOrder bracketType } }
            slots {
              slotIndex
              prereqId
              prereqType
              prereqPlacement
              seed { id seedNum }
              standing { placement stats { score { value } } }
              entrant {
                id
                name
                initialSeedNum
                participants {
                  gamerTag
                  prefix
                  ${includeUser ? 'user { genderPronoun location { country state city } images(type: "profile") { url type } authorizations(types: [TWITTER]) { externalUsername } }' : ''}
                }
              }
            }
          }
        }
      }
    }`;

  const buildGroupQuery = (includeUser) => `
    query PhaseGroupSets($id: ID!, $page: Int!, $perPage: Int!) {
      phaseGroup(id: $id) {
        id
        displayIdentifier
        bracketType
        state
        phase { id name phaseOrder bracketType }
        sets(page: $page, perPage: $perPage, sortType: STANDARD) {
          pageInfo { totalPages total }
          nodes {
            id
            identifier
            state
            round
            fullRoundText
            displayScore
            winnerId
            wPlacement
            lPlacement
            stream { streamName }
            phaseGroup { id displayIdentifier bracketType phase { id name phaseOrder bracketType } }
            slots {
              slotIndex
              prereqId
              prereqType
              prereqPlacement
              seed { id seedNum }
              standing { placement stats { score { value } } }
              entrant {
                id
                name
                initialSeedNum
                participants {
                  gamerTag
                  prefix
                  ${includeUser ? 'user { genderPronoun location { country state city } images(type: "profile") { url type } authorizations(types: [TWITTER]) { externalUsername } }' : ''}
                }
              }
            }
          }
        }
      }
    }`;

  const targetId = phaseGroupId || phaseId;
  const queryFn = phaseGroupId ? buildGroupQuery : buildPhaseQuery;

  const fetchPage = async (page, perPage, includeUser) => {
    try {
      return await startggQuery(token, queryFn(includeUser), { id: targetId, page, perPage });
    } catch (err) {
      if (/complexity/i.test(err.message)) {
        if (perPage > 16) return fetchPage(page, 16, includeUser);
        if (includeUser) return fetchPage(page, 28, false);
        if (perPage > 10) return fetchPage(page, 10, false);
      }
      throw err;
    }
  };

  const allNodes = [];
  for (let page = 1; page <= maxPages; page++) {
    const data = await fetchPage(page, 28, true);
    const conn = phaseGroupId ? data?.phaseGroup?.sets : data?.phase?.sets;
    const nodes = conn?.nodes || [];
    allNodes.push(...nodes);
    if (!conn?.pageInfo?.totalPages || page >= conn.pageInfo.totalPages) break;
  }

  // IMPORTANT: Keep TBD sets too so upcoming bracket tree nodes and prereqId wires are 100% intact!
  return allNodes.map(s => normalizeStartGGSet(s));
}

export async function fetchStartGGPhaseBracket(eventId, token, requestedPhaseId = null, cut = 8) {
  const { event: ev, phases, annotatedPhases } = await fetchStartGGEventPhases(eventId, token);
  const cutNum = cut === 'all' ? 'all' : normalizeBracketCut(cut);
  const { consolationOnly } = getConsolationOnlyPhaseIds(phases);

  // If user requested Top 16 / Top 32 without picking a specific phase, pick the best non-side single-group phase that has >= cutNum seeds (or Main Finals if none bigger)!
  let chosenPhase = null;
  if (requestedPhaseId) {
    chosenPhase = selectMainFinalsPhase(phases, requestedPhaseId);
  } else if (cutNum !== 'all' && cutNum > 8) {
    const mainCandidates = phases.filter(p => !isSideOrParallelPhase(p) && !consolationOnly.has(String(p.id)) && Number(p.groupCount ?? 1) <= 1 && Number(p.numSeeds || 0) >= cutNum);
    if (mainCandidates.length) {
      // Pick the tightest phase covering the cut (e.g., Top 16 phase for Top 16 cut, Top 32 phase for Top 32 cut)
      chosenPhase = mainCandidates.sort((a, b) => Number(a.numSeeds || 999) - Number(b.numSeeds || 999))[0];
    }
  }
  if (!chosenPhase) chosenPhase = selectMainFinalsPhase(phases, null);
  if (!chosenPhase) throw new Error('No bracket phases found in this start.gg event.');

  // Query the single group directly when groupCount === 1 (faster & strictly isolated!)
  const singleGroupId = (chosenPhase.phaseGroups?.length === 1) ? chosenPhase.phaseGroups[0].id : null;
  const maxPages = cutNum === 'all' || cutNum >= 64 ? 6 : (cutNum >= 32 ? 5 : 3);
  const sets = await fetchStartGGPhaseSets(chosenPhase.id, token, singleGroupId, maxPages);

  // Also grab phase seeds for flag/seed enrichment (cached 20s)
  let seeds = [];
  try {
    const sd = await fetchStartGGEventSeeds(eventId, token, chosenPhase.id, annotatedPhases);
    seeds = sd.seeds || [];
  } catch { /* optional enrichment */ }

  const isExplicitSide = Boolean(requestedPhaseId && (isSideOrParallelPhase(chosenPhase) || consolationOnly.has(String(chosenPhase.id))));
  const built = buildBracketTreeFromSets(sets, {
    seeds,
    cut: cutNum,
    phaseId: chosenPhase.id,
    phaseName: chosenPhase.name,
    phaseGroupId: singleGroupId,
    bracketType: chosenPhase.bracketType,
    allowSideSets: isExplicitSide,
    advancesToPhaseName: getPhaseAdvancesToName(chosenPhase, phases, consolationOnly)
  });

  const { logoUrl } = extractTournamentImages(ev.tournament || {});
  return {
    provider: 'startgg',
    tournamentName: ev.tournament?.name || ev.name || 'BRACKET',
    tournamentSlug: ev.tournament?.slug || '',
    eventName: ev.name || '',
    gameName: ev.videogame?.name || '',
    entrantsCount: Number(ev.numEntrants || 0),
    logoUrl,
    phases: annotatedPhases,
    selectedPhaseId: chosenPhase.id,
    selectedPhaseName: chosenPhase.name,
    isSidePhase: isExplicitSide,
    bracketType: chosenPhase.bracketType || built.bracketTree.bracketType,
    hasReset: built.hasReset,
    slots: built.slots,
    bracketTree: built.bracketTree
  };
}

/** Fetch ALL seeds + sets + standings for one exact Start.gg PhaseGroup (handles 4, 5, 6, 8, 12, 16+ players!) */
async function fetchStartGGSinglePhaseGroupDetails(groupMeta, phaseName, token) {
  const seedQuery = (includeUser) => `
    query PhaseGroupSeeds($id: ID!, $page: Int!, $perPage: Int!) {
      phaseGroup(id: $id) {
        id
        displayIdentifier
        bracketType
        state
        seeds(query: { page: $page, perPage: $perPage }) {
          pageInfo { totalPages }
          nodes {
            seedNum
            entrant {
              id
              name
              initialSeedNum
              participants {
                gamerTag
                prefix
                ${includeUser ? 'user { genderPronoun location { country state city } images(type: "profile") { url type } }' : ''}
              }
            }
          }
        }
        standings(query: { page: 1, perPage: 32 }) {
          nodes {
            placement
            entrant { id name initialSeedNum participants { gamerTag prefix } }
          }
        }
      }
    }`;

  const fetchSeedsPage = async (page, pp, includeUser) => {
    try {
      return await startggQuery(token, seedQuery(includeUser), { id: groupMeta.id, page, perPage: pp });
    } catch (err) {
      if (/complexity/i.test(err.message)) {
        if (pp > 16) return fetchSeedsPage(page, 16, includeUser);
        if (includeUser) return fetchSeedsPage(page, 32, false);
      }
      throw err;
    }
  };

  const seeds = [];
  let standingsNodes = [];
  let pgState = groupMeta.state;
  let pgBracketType = groupMeta.bracketType;

  for (let page = 1; page <= 2; page++) {
    const d = await fetchSeedsPage(page, 32, true);
    const pg = d?.phaseGroup;
    if (!pg) break;
    if (pg.state != null) pgState = pg.state;
    if (pg.bracketType) pgBracketType = pg.bracketType;
    if (page === 1 && Array.isArray(pg.standings?.nodes)) standingsNodes = pg.standings.nodes;
    for (const node of (pg.seeds?.nodes || [])) {
      const info = normalizeEntrantInfo(node.entrant, node.seedNum);
      if (info && info.name && info.name !== 'TBD') {
        seeds.push({ ...info, seedNum: cleanSeedNum(node.seedNum) });
      }
    }
    if (!pg.seeds?.pageInfo?.totalPages || page >= pg.seeds.pageInfo.totalPages) break;
  }

  // Fetch ALL sets in this pool (typically 6–30 sets = 1 single page!)
  const rawSets = await fetchStartGGPhaseSets(null, token, groupMeta.id, 3);
  const sets = enrichSetsWithSeeds(rawSets, seeds);

  // Derive real advancement cuts from progressionsOut when Start.gg exposes them
  const progs = Array.isArray(groupMeta.progressionsOut) ? groupMeta.progressionsOut : [];
  const isRR = ['ROUND_ROBIN', 'SWISS'].includes(String(pgBracketType || '').toUpperCase());
  let advanceWinners = isRR ? Math.min(2, Math.max(1, Math.floor(seeds.length / 2))) : 1;
  let advanceLosers = isRR ? 0 : 1;
  if (progs.length > 0) {
    // Filter out consolation/amateur progressions if possible
    const mainProgs = progs.filter(pr => !SIDE_PHASE_RE.test(String(pr?.targetPhase?.name || '')));
    const effProgs = mainProgs.length ? mainProgs : progs;
    if (isRR) {
      advanceWinners = effProgs.length;
      advanceLosers = 0;
    } else {
      // In DE pools, originPlacement 1 = Winners qualifiers, higher = Losers qualifiers
      const wCount = effProgs.filter(pr => Number(pr.originPlacement ?? 1) === 1).length;
      const lCount = Math.max(0, effProgs.length - wCount);
      if (wCount > 0) {
        advanceWinners = wCount;
        advanceLosers = lCount;
      }
    }
  }

  const label = groupMeta.displayIdentifier ? `POOL ${groupMeta.displayIdentifier}` : 'POOL';
  const waveTag = groupMeta.wave ? `WAVE ${groupMeta.wave} · ` : '';
  const sub = `${waveTag}${phaseName || 'POOLS'}`.toUpperCase();

  return summarizePoolFromSeedsAndSets({
    poolId: groupMeta.id,
    poolName: label,
    displayIdentifier: groupMeta.displayIdentifier || '',
    phaseId: groupMeta.phaseId || '',
    phaseName: phaseName || 'POOLS',
    subtitle: sub,
    bracketType: pgBracketType,
    poolState: pgState,
    seeds,
    sets,
    standingsNodes,
    advanceWinners,
    advanceLosers
  });
}

export async function fetchStartGGPoolTree(phaseGroupId, token, meta = {}) {
  if (!phaseGroupId) throw new Error('Missing Start.gg phaseGroupId.');
  const built = await fetchStartGGSinglePhaseGroupDetails({
    id: String(phaseGroupId),
    displayIdentifier: meta.displayIdentifier || '',
    bracketType: meta.bracketType || '',
    state: meta.state ?? null,
    wave: meta.wave || '',
    progressionsOut: []
  }, meta.phaseName || 'POOLS', token);
  return {
    provider: 'startgg',
    pool: built.pool,
    poolTreePoolId: built.pool.id,
    poolTreeTitle: `${built.pool.name} — ${built.pool.subtitle}`,
    poolTreeData: built.poolTreeData
  };
}

export async function fetchStartGGPools(eventId, token, requestedPhaseId = null, selectedPoolId = null) {
  if (!eventId) throw new Error('Connect a start.gg event first.');
  const { event: ev, phases, annotatedPhases } = await fetchStartGGEventPhases(eventId, token);
  const poolPhase = selectPoolsPhase(phases, requestedPhaseId);
  if (!poolPhase) throw new Error('No phases found in this start.gg event.');

  let groups = poolPhase.phaseGroups || [];
  // If phase had no phaseGroups returned inline, fetch them directly
  if (!groups.length) {
    const pgQ = `
      query PhaseGroupsFallback($phaseId: ID!) {
        phase(id: $phaseId) {
          phaseGroups(query: { page: 1, perPage: 32 }) {
            nodes { id displayIdentifier bracketType state wave { identifier } }
          }
        }
      }`;
    const d = await startggQuery(token, pgQ, { phaseId: poolPhase.id });
    groups = (d?.phase?.phaseGroups?.nodes || []).map(g => ({
      id: String(g.id),
      displayIdentifier: String(g.displayIdentifier || ''),
      bracketType: String(g.bracketType || poolPhase.bracketType || ''),
      state: g.state,
      wave: g.wave?.identifier || '',
      progressionsOut: []
    }));
  }

  // Load up to 16 pools cleanly in small concurrency batches of 3 (protects Start.gg 80 req/min rate limit!)
  const maxPoolsToHydrate = Math.min(groups.length, 16);
  const pools = [];
  const treesById = new Map();

  for (let i = 0; i < maxPoolsToHydrate; i += 3) {
    const batch = groups.slice(i, i + 3);
    const results = await Promise.all(
      batch.map(g => fetchStartGGSinglePhaseGroupDetails(g, poolPhase.name, token).catch(() => ({
        pool: {
          id: g.id,
          name: `POOL ${g.displayIdentifier || (i + 1)}`,
          subtitle: poolPhase.name || 'POOLS',
          bracketType: g.bracketType || poolPhase.bracketType || '',
          playerCount: 0,
          status: g.state === 3 ? 'complete' : g.state === 2 ? 'live' : 'upcoming',
          advanceWinners: 1,
          advanceLosers: 1,
          players: []
        },
        poolTreeData: null
      })))
    );
    for (const r of results) {
      pools.push(r.pool);
      if (r.poolTreeData) treesById.set(r.pool.id, r.poolTreeData);
    }
  }

  // Include lightweight stubs for any pools beyond 16 (huge majors) so the user can still pick any pool in Pool Tree!
  for (let i = maxPoolsToHydrate; i < groups.length; i++) {
    const g = groups[i];
    pools.push({
      id: g.id,
      name: `POOL ${g.displayIdentifier || (i + 1)}`,
      subtitle: `${g.wave ? `WAVE ${g.wave} · ` : ''}${poolPhase.name || 'POOLS'}`.toUpperCase(),
      bracketType: g.bracketType || poolPhase.bracketType || '',
      playerCount: 0,
      status: g.state === 3 ? 'complete' : g.state === 2 ? 'live' : 'upcoming',
      advanceWinners: 1,
      advanceLosers: 1,
      players: [],
      lazy: true
    });
  }

  // Ensure selectedPoolId's tree is loaded even if it was past index 16!
  let activePool = (selectedPoolId && pools.find(p => p.id === String(selectedPoolId))) || pools[0] || null;
  let activeTree = activePool ? (treesById.get(activePool.id) || null) : null;
  if (activePool && !activeTree) {
    const gMeta = groups.find(g => g.id === activePool.id);
    if (gMeta) {
      const hydrated = await fetchStartGGSinglePhaseGroupDetails(gMeta, poolPhase.name, token);
      activeTree = hydrated.poolTreeData;
      const idx = pools.findIndex(p => p.id === activePool.id);
      if (idx >= 0) pools[idx] = hydrated.pool;
      activePool = hydrated.pool;
    }
  }

  // Also pull live Event Standings (up to 64 players) so Top 8/16/32/64 leaderboard stays 100% synced!
  let top16Rows = [];
  try {
    const st = await fetchStartGGStandings(eventId, token, 64);
    top16Rows = st.placements || [];
  } catch { /* non-fatal */ }

  return {
    provider: 'startgg',
    tournamentName: ev?.tournament?.name || '',
    eventName: ev?.name || '',
    phases: annotatedPhases,
    selectedPhaseId: poolPhase.id,
    selectedPhaseName: poolPhase.name,
    pools,
    poolTreePoolId: activePool?.id || '',
    poolTreeTitle: activePool ? `${activePool.name} — ${activePool.subtitle}` : 'POOL BRACKET',
    poolTreeData: activeTree,
    top16Rows
  };
}

/* =========================================================================
   CENTRALIZED START.GG SYNCHRONIZATION ORCHESTRATOR (Phase 1)
   Reuses existing GraphQL queries with deduplicated calls & partial-failure
   isolation. Produces one canonical snapshot for Scorebar, VS, Brackets & Results.
   ========================================================================= */
export async function syncStartGGTournament({
  url = '',
  token = '',
  eventId = null,
  phaseId = null,
  poolsPhaseId = null,
  selectedPoolId = null,
  previousData = null
} = {}) {
  const effectiveInput = String(url || previousData?.tournament?.slug || '').trim();
  const { tournamentSlug, eventSlug } = parseStartGGUrl(effectiveInput);
  if (!tournamentSlug) {
    throw new Error('Connect a valid start.gg tournament URL or slug first.');
  }
  if (!token || !String(token).trim()) {
    throw new Error('Missing start.gg API token. Enter your token in the Tournaments tab.');
  }

  // 1. Lightweight tournament + events metadata (1 GraphQL call)
  const metaQuery = `
    query SyncTournamentMeta($slug: String!) {
      tournament(slug: $slug) {
        id
        name
        slug
        city
        countryCode
        images { url type }
        events {
          id
          name
          slug
          numEntrants
          videogame { name }
          phases {
            id
            name
            numSeeds
            phaseOrder
            bracketType
            groupCount
            state
          }
        }
      }
    }`;

  const metaData = await startggQuery(token, metaQuery, { slug: tournamentSlug });
  const t = metaData?.tournament;
  if (!t) throw new Error(`Tournament "${tournamentSlug}" was not found on start.gg.`);
  const { logoUrl, bannerUrl } = extractTournamentImages(t);

  const events = (t.events || []).map(ev => ({
    id: String(ev.id),
    name: ev.name,
    slug: ev.slug,
    numEntrants: Number(ev.numEntrants || 0),
    game: ev.videogame?.name || '',
    phases: (ev.phases || [])
      .map(ph => ({
        id: String(ph.id),
        name: ph.name || 'Bracket',
        numSeeds: Number(ph.numSeeds || 0),
        phaseOrder: Number(ph.phaseOrder || 0),
        bracketType: String(ph.bracketType || ''),
        groupCount: Number(ph.groupCount || 1),
        state: String(ph.state || '')
      }))
      .sort((a, b) => a.phaseOrder - b.phaseOrder)
  }));

  // Resolve target event: explicit eventId -> URL eventSlug -> previous synced event -> FGC match -> first
  let selectedEvent = eventId ? events.find(e => String(e.id) === String(eventId)) : null;
  if (!selectedEvent && eventSlug) {
    selectedEvent = events.find(e => e.slug.toLowerCase() === eventSlug.toLowerCase());
  }
  if (!selectedEvent && previousData?.selectedEventId && String(previousData?.tournament?.id) === String(t.id)) {
    selectedEvent = events.find(e => String(e.id) === String(previousData.selectedEventId));
  }
  if (!selectedEvent) {
    selectedEvent = events.find(e => /tekken|street fighter|2xko|smash|fatal fury|mortal kombat|guilty gear|avatar/i.test(`${e.name} ${e.game}`));
  }
  if (!selectedEvent) selectedEvent = events[0] || null;
  if (!selectedEvent) {
    throw new Error(`Tournament "${t.name}" has no events available on start.gg.`);
  }

  const sameEventPrev = (previousData && String(previousData.selectedEventId) === String(selectedEvent.id))
    ? previousData
    : null;
  const warnings = [];
  const addWarning = (section, err) => {
    warnings.push({ section, message: String(err?.message || err || 'Unknown error') });
  };

  // 2. Fetch detailed phases + phaseGroups + progressionsOut ONCE
  let detailedPhases = selectedEvent.phases.map(p => ({ ...p, phaseGroups: [] }));
  let annotatedPhases = annotatePhaseRoles(detailedPhases);
  let detailedEventState = '';
  try {
    const phRes = await fetchStartGGEventPhases(selectedEvent.id, token);
    if (phRes?.event?.state) detailedEventState = String(phRes.event.state || '');
    if (Array.isArray(phRes.phases) && phRes.phases.length) {
      detailedPhases = phRes.phases;
      annotatedPhases = phRes.annotatedPhases;
    }
  } catch (err) {
    addWarning('phases', err);
  }

  const { consolationOnly } = getConsolationOnlyPhaseIds(detailedPhases);
  const mainFinalsPhase = selectMainFinalsPhase(detailedPhases, phaseId);
  const poolsPhase = selectPoolsPhase(detailedPhases, poolsPhaseId);
  const finalsSingleGroupId = (mainFinalsPhase?.phaseGroups?.length === 1) ? mainFinalsPhase.phaseGroups[0].id : null;

  // Detect distinct non-side single-group phases for Top 16 / Top 32 when split from Top 8 Finals
  const findPhaseForCut = (cutTarget) => {
    if (phaseId && mainFinalsPhase) return mainFinalsPhase;
    const singleGroupMain = detailedPhases.filter(p =>
      !isSideOrParallelPhase(p)
      && !consolationOnly.has(String(p.id))
      && Number(p.groupCount ?? 1) <= 1
    );
    const exactOrBigger = singleGroupMain.filter(p => Number(p.numSeeds || 0) >= cutTarget);
    if (exactOrBigger.length) {
      return [...exactOrBigger].sort((a, b) => Number(a.numSeeds || 999) - Number(b.numSeeds || 999))[0];
    }
    // If no single-group phase reaches cutTarget (e.g. Pools -> Top 16 -> Top 8 with no Top 32), pick the largest single-group phase!
    if (singleGroupMain.length) {
      return [...singleGroupMain].sort((a, b) => Number(b.numSeeds || 0) - Number(a.numSeeds || 0))[0];
    }
    return mainFinalsPhase;
  };
  const cut16Phase = findPhaseForCut(16);
  const cut32Phase = findPhaseForCut(32);
  const cut64Phase = findPhaseForCut(64);
  const extraCutPhases = [];
  const fetchedCutPhaseIds = new Set(mainFinalsPhase ? [String(mainFinalsPhase.id)] : []);
  for (const cand of [cut16Phase, cut32Phase, cut64Phase]) {
    if (cand && !fetchedCutPhaseIds.has(String(cand.id))) {
      fetchedCutPhaseIds.add(String(cand.id));
      extraCutPhases.push(cand);
    }
  }

  // 3. Deduplicated parallel fetches with partial-failure isolation (Promise.allSettled)
  const [sqRes, setsRes, seedsRes, finalsSetsRes, standingsRes, entrantsRes, ...extraCutSetsRes] = await Promise.allSettled([
    fetchStartGGStreamQueue(tournamentSlug, token, selectedEvent.id),
    fetchStartGGEventSets(selectedEvent.id, token),
    fetchStartGGEventSeeds(selectedEvent.id, token, null, annotatedPhases, true),
    mainFinalsPhase
      ? fetchStartGGPhaseSets(mainFinalsPhase.id, token, finalsSingleGroupId, 6)
      : Promise.resolve([]),
    fetchStartGGStandings(selectedEvent.id, token, 64),
    fetchStartGGEventEntrantsAll(selectedEvent.id, token),
    ...extraCutPhases.map(ph => {
      const sgId = (ph.phaseGroups?.length === 1) ? ph.phaseGroups[0].id : null;
      return fetchStartGGPhaseSets(ph.id, token, sgId, 6);
    })
  ]);

  let seeding = {
    phases: annotatedPhases,
    selectedPhaseId: annotatedPhases[0]?.id || null,
    seedingAvailable: false,
    seeds: []
  };
  if (seedsRes.status === 'fulfilled' && seedsRes.value) {
    seeding = { ...seedsRes.value, phases: annotatedPhases };
  } else {
    addWarning('seeding', seedsRes.reason);
    if (sameEventPrev?.seeds?.length) {
      seeding = {
        phases: annotatedPhases,
        selectedPhaseId: sameEventPrev.selectedPhaseId || annotatedPhases[0]?.id || null,
        seedingAvailable: Boolean(sameEventPrev.seedingAvailable),
        seeds: sameEventPrev.seeds
      };
    }
  }

  let streamQueue = [];
  if (sqRes.status === 'fulfilled' && Array.isArray(sqRes.value)) {
    streamQueue = enrichSetsWithSeeds(sqRes.value, seeding.seeds);
  } else {
    addWarning('streamQueue', sqRes.reason);
    if (Array.isArray(sameEventPrev?.streamQueue)) streamQueue = sameEventPrev.streamQueue;
  }

  let sets = [];
  if (setsRes.status === 'fulfilled' && Array.isArray(setsRes.value)) {
    sets = enrichSetsWithSeeds(setsRes.value, seeding.seeds);
  } else {
    addWarning('sets', setsRes.reason);
    if (Array.isArray(sameEventPrev?.sets)) sets = sameEventPrev.sets;
  }

  // Raw sets per phaseId for building Top 8 / Top 16 / Top 32 slices in memory with zero extra API calls
  const phaseSetsById = new Map();
  let finalsSetsRaw = [];
  if (finalsSetsRes.status === 'fulfilled' && Array.isArray(finalsSetsRes.value)) {
    finalsSetsRaw = enrichSetsWithSeeds(finalsSetsRes.value, seeding.seeds);
    if (mainFinalsPhase) phaseSetsById.set(String(mainFinalsPhase.id), finalsSetsRaw);
  } else if (mainFinalsPhase) {
    addWarning('bracket', finalsSetsRes.reason);
  }
  extraCutPhases.forEach((ph, idx) => {
    const res = extraCutSetsRes[idx];
    if (res && res.status === 'fulfilled' && Array.isArray(res.value)) {
      phaseSetsById.set(String(ph.id), enrichSetsWithSeeds(res.value, seeding.seeds));
    } else if (res && res.status === 'rejected') {
      addWarning(`bracket:${ph.name}`, res.reason);
    }
  });

  // Build canonical Top 8 slots + pre-sliced Top 8 / Top 16 / Top 32 trees (NEVER Top 64 as bracket cut!)
  const isExplicitSide = Boolean(phaseId && mainFinalsPhase && (isSideOrParallelPhase(mainFinalsPhase) || consolationOnly.has(String(mainFinalsPhase.id))));
  const buildCutSlice = (cutNum, targetPhase) => {
    const ph = targetPhase || mainFinalsPhase;
    const pid = ph ? String(ph.id) : '';
    const rawForPh = (pid && phaseSetsById.has(pid)) ? phaseSetsById.get(pid) : finalsSetsRaw;
    const sgId = (ph?.phaseGroups?.length === 1) ? ph.phaseGroups[0].id : null;
    const built = buildBracketTreeFromSets(rawForPh, {
      seeds: seeding.seeds,
      cut: cutNum,
      phaseId: ph?.id || null,
      phaseName: ph?.name || '',
      phaseGroupId: sgId,
      bracketType: ph?.bracketType || '',
      allowSideSets: isExplicitSide,
      advancesToPhaseName: getPhaseAdvancesToName(ph, detailedPhases, consolationOnly)
    });
    return {
      cut: cutNum,
      selectedPhaseId: ph?.id || '',
      selectedPhaseName: ph?.name || '',
      bracketType: ph?.bracketType || built.bracketTree.bracketType,
      hasReset: built.hasReset,
      slots: built.slots,
      bracketTree: built.bracketTree
    };
  };

  let bracket = sameEventPrev?.bracket || {
    selectedPhaseId: mainFinalsPhase?.id || '',
    selectedPhaseName: mainFinalsPhase?.name || '',
    bracketType: mainFinalsPhase?.bracketType || '',
    hasReset: false,
    slots: buildBracketTreeFromSets([], { cut: 8 }).slots,
    bracketTree: null,
    byCut: {}
  };
  if (finalsSetsRes.status === 'fulfilled') {
    const slice8 = buildCutSlice(8, mainFinalsPhase);
    const slice16 = buildCutSlice(16, cut16Phase || mainFinalsPhase);
    const slice32 = buildCutSlice(32, cut32Phase || mainFinalsPhase);
    const slice64 = buildCutSlice(64, cut64Phase || cut32Phase || mainFinalsPhase);
    bracket = {
      selectedPhaseId: slice8.selectedPhaseId,
      selectedPhaseName: slice8.selectedPhaseName,
      bracketType: slice8.bracketType,
      hasReset: slice8.hasReset,
      slots: slice8.slots,
      bracketTree: slice8.bracketTree,
      byCut: {
        8: slice8,
        16: slice16,
        32: slice32,
        64: slice64
      }
    };
  }

  let standings = sameEventPrev?.standings || {
    status: 'upcoming',
    isCompleted: false,
    standingsStatus: 'provisional',
    isProvisional: true,
    entrantsCount: selectedEvent.numEntrants || 0,
    rows: []
  };
  if (standingsRes.status === 'fulfilled' && standingsRes.value) {
    standings = {
      status: standingsRes.value.status || 'live',
      isCompleted: Boolean(standingsRes.value.isCompleted),
      standingsStatus: standingsRes.value.isCompleted ? 'final' : 'provisional',
      isProvisional: !standingsRes.value.isCompleted,
      entrantsCount: Number(standingsRes.value.entrantsCount || selectedEvent.numEntrants || 0),
      rows: Array.isArray(standingsRes.value.placements) ? standingsRes.value.placements : []
    };
  } else {
    addWarning('standings', standingsRes.reason);
  }

  let rawEntrants = Array.isArray(sameEventPrev?.entrants) ? sameEventPrev.entrants : [];
  let entrantsMeta = sameEventPrev?.entrantsMeta || { totalCount: selectedEvent.numEntrants || 0, pagesFetched: 0, totalPages: 0, truncated: false };
  if (entrantsRes.status === 'fulfilled' && entrantsRes.value) {
    rawEntrants = entrantsRes.value.entrants || [];
    entrantsMeta = {
      totalCount: entrantsRes.value.totalCount || rawEntrants.length,
      pagesFetched: entrantsRes.value.pagesFetched || 1,
      totalPages: entrantsRes.value.totalPages || 1,
      truncated: Boolean(entrantsRes.value.truncated)
    };
  } else if (entrantsRes.status === 'rejected') {
    addWarning('entrants', entrantsRes.reason);
  }

  // 4. Deduplicated Pools & Pool Tree hydration (reuses poolsPhase.phaseGroups from Step 2!)
  let poolsPayload = sameEventPrev?.pools || {
    selectedPhaseId: poolsPhase?.id || '',
    selectedPhaseName: poolsPhase?.name || '',
    list: [],
    poolTreePoolId: '',
    poolTreeTitle: '',
    poolTreeData: null,
    treesByPoolId: {}
  };

  if (poolsPhase) {
    try {
      const groups = Array.isArray(poolsPhase.phaseGroups) ? poolsPhase.phaseGroups : [];
      const singleGroupSameAsFinals = groups.length === 1 && mainFinalsPhase && String(poolsPhase.id) === String(mainFinalsPhase.id) && finalsSetsRaw.length > 0;

      const poolsList = [];
      const treesByPoolId = {};

      if (singleGroupSameAsFinals) {
        // Zero extra Start.gg API calls: reuse already-fetched single-phase seeds & sets!
        const g0 = groups[0];
        const built = summarizePoolFromSeedsAndSets({
          poolId: g0.id,
          poolName: g0.displayIdentifier ? `POOL ${g0.displayIdentifier}` : poolsPhase.name.toUpperCase(),
          subtitle: poolsPhase.name.toUpperCase(),
          bracketType: g0.bracketType || poolsPhase.bracketType || '',
          poolState: g0.state,
          seeds: seeding.seeds,
          sets: finalsSetsRaw,
          advanceWinners: 1,
          advanceLosers: 1
        });
        poolsList.push(built.pool);
        treesByPoolId[built.pool.id] = built.poolTreeData;
      } else if (groups.length > 0) {
        const maxHydrate = Math.min(groups.length, 16);
        for (let i = 0; i < maxHydrate; i += 3) {
          const batch = groups.slice(i, i + 3);
          const batchRes = await Promise.allSettled(
            batch.map(g => fetchStartGGSinglePhaseGroupDetails(g, poolsPhase.name, token))
          );
          batchRes.forEach((res, bi) => {
            const g = batch[bi];
            if (res.status === 'fulfilled' && res.value) {
              poolsList.push(res.value.pool);
              if (res.value.poolTreeData) treesByPoolId[res.value.pool.id] = res.value.poolTreeData;
            } else {
              addWarning(`pool:${g.displayIdentifier || g.id}`, res.reason);
              const prevPool = sameEventPrev?.pools?.list?.find(p => String(p.id) === String(g.id));
              if (prevPool) {
                poolsList.push(prevPool);
                if (sameEventPrev?.pools?.treesByPoolId?.[prevPool.id]) {
                  treesByPoolId[prevPool.id] = sameEventPrev.pools.treesByPoolId[prevPool.id];
                }
              } else {
                poolsList.push({
                  id: g.id,
                  name: `POOL ${g.displayIdentifier || (i + bi + 1)}`,
                  subtitle: poolsPhase.name || 'POOLS',
                  bracketType: g.bracketType || poolsPhase.bracketType || '',
                  playerCount: 0,
                  status: g.state === 3 ? 'complete' : g.state === 2 ? 'live' : 'upcoming',
                  advanceWinners: 1,
                  advanceLosers: 1,
                  players: []
                });
              }
            }
          });
        }
        // Lightweight stubs for pools beyond 16 so rate limits stay protected
        for (let i = maxHydrate; i < groups.length; i++) {
          const g = groups[i];
          poolsList.push({
            id: g.id,
            name: `POOL ${g.displayIdentifier || (i + 1)}`,
            subtitle: `${g.wave ? `WAVE ${g.wave} · ` : ''}${poolsPhase.name || 'POOLS'}`.toUpperCase(),
            bracketType: g.bracketType || poolsPhase.bracketType || '',
            playerCount: 0,
            status: g.state === 3 ? 'complete' : g.state === 2 ? 'live' : 'upcoming',
            advanceWinners: 1,
            advanceLosers: 1,
            players: [],
            lazy: true
          });
        }
      }

      const activePool = (selectedPoolId && poolsList.find(p => String(p.id) === String(selectedPoolId)))
        || (sameEventPrev?.pools?.poolTreePoolId && poolsList.find(p => String(p.id) === String(sameEventPrev.pools.poolTreePoolId)))
        || poolsList[0]
        || null;

      poolsPayload = {
        selectedPhaseId: poolsPhase.id,
        selectedPhaseName: poolsPhase.name,
        list: poolsList,
        poolTreePoolId: activePool?.id || '',
        poolTreeTitle: activePool ? `${activePool.name} — ${activePool.subtitle}` : 'POOL BRACKET',
        poolTreeData: activePool ? (treesByPoolId[activePool.id] || null) : null,
        treesByPoolId
      };
    } catch (err) {
      addWarning('pools', err);
    }
  }

  // 5. Merge finals sets into sets list (deduped by id) so Scorebar & VS Splash always have every Finals + Active match
  const mergedSetsMap = new Map();
  for (const s of [...sets, ...finalsSetsRaw]) {
    if (!s?.id) continue;
    if (!mergedSetsMap.has(String(s.id))) mergedSetsMap.set(String(s.id), s);
  }
  const unifiedSets = [...mergedSetsMap.values()].filter(s =>
    (s.p1?.name && s.p1.name !== 'TBD') || (s.p2?.name && s.p2.name !== 'TBD')
  );

  // 6. Consolidate complete deduplicated Entrants Roster + Lifecycle + Capabilities (States A–E)
  const consolidatedEntrants = consolidateTournamentEntrants({
    entrants: rawEntrants,
    seeds: seeding.seeds,
    pools: poolsPayload.list,
    standings: standings.rows,
    sets: [...sets, ...finalsSetsRaw]
  });

  const lifecycle = computeTournamentLifecycle({
    eventState: detailedEventState || (standings.isCompleted ? 'COMPLETED' : ''),
    phases: detailedPhases,
    mainFinalsPhase,
    poolsPhase,
    finalsSets: finalsSetsRaw,
    poolsList: poolsPayload.list,
    eventSets: sets,
    standings,
    entrants: consolidatedEntrants
  });

  // Synchronize standings provisional/final badge with authoritative lifecycle detection
  standings.standingsStatus = lifecycle.standingsStatus;
  standings.isProvisional = lifecycle.isProvisional;

  const totalEntrantsCount = Math.max(consolidatedEntrants.length, Number(standings.entrantsCount || selectedEvent.numEntrants || 0));
  const capabilities = computeTournamentCapabilities({
    entrantsCount: totalEntrantsCount,
    phases: annotatedPhases,
    bracket,
    pools: poolsPayload,
    standings,
    entrants: consolidatedEntrants,
    sets: unifiedSets,
    streamQueue
  });

  const syncSnapshot = {
    provider: 'startgg',
    syncedAt: Date.now(),
    tournament: {
      id: String(t.id),
      name: t.name,
      slug: t.slug,
      location: [t.city, t.countryCode].filter(Boolean).join(', '),
      logoUrl,
      bannerUrl
    },
    events,
    selectedEventId: selectedEvent.id,
    selectedEventName: selectedEvent.name,
    gameName: selectedEvent.game || '',
    entrantsCount: totalEntrantsCount,
    entrants: consolidatedEntrants,
    entrantsMeta: {
      ...entrantsMeta,
      consolidatedCount: consolidatedEntrants.length
    },
    lifecycle,
    capabilities,
    phases: annotatedPhases,
    selectedPhaseId: seeding.selectedPhaseId,
    seedingAvailable: seeding.seedingAvailable,
    seeds: seeding.seeds,
    streamQueue,
    sets: unifiedSets,
    bracket,
    pools: poolsPayload,
    standings,
    warnings
  };
  return reconcilePoolsAndBracketProvenance(syncSnapshot);
}

/**
 * Cross-links Pools (Round Robin / DE / SE) and Downstream Elimination Brackets strictly by stable `entrantId`:
 *  1. Normalizes exact competition format (`formatKind`, `formatLabel`) on pools & pool trees.
 *  2. Verifies each Pool player's REAL advancement branch ('winners' vs 'losers') by inspecting opening sets of the next phase.
 *  3. Stamps verifiable `origin` provenance (`poolId`, `poolName`, `poolShort`, `poolDisplay`, `poolRank`, `poolRecord`, `gameDiff`)
 *     onto every Bracket match player strictly by `entrantId` (NEVER by name or order; leaves `origin: null` when unverifiable!).
 *  4. Strips any leaked canonical Top 8 `slotKey` from qualification cut phases without a Grand Final.
 */
export function reconcilePoolsAndBracketProvenance(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return snapshot;
  const poolsObj = snapshot.pools || null;
  const poolsList = Array.isArray(poolsObj?.list) ? poolsObj.list : [];
  const bracket = snapshot.bracket || null;
  const phases = Array.isArray(snapshot.phases) ? snapshot.phases : [];
  const treesByPoolId = (poolsObj?.treesByPoolId && typeof poolsObj.treesByPoolId === 'object') ? poolsObj.treesByPoolId : {};

  // 1. Normalize formatKind/formatLabel on every pool and pool tree
  const poolsPhaseId = String(poolsObj?.selectedPhaseId || '');
  const poolsPhaseMeta = phases.find(p => String(p.id) === poolsPhaseId) || null;
  if (poolsObj) {
    const phaseFmt = normalizeCompetitionFormat(poolsPhaseMeta?.bracketType || poolsList[0]?.bracketType || '', false);
    poolsObj.formatKind = phaseFmt.formatKind;
    poolsObj.formatLabel = phaseFmt.formatLabel;
  }
  for (const pool of poolsList) {
    const tree = treesByPoolId[pool.id] || null;
    const hasLos = Boolean(tree?.losersRounds?.length);
    const fmt = normalizeCompetitionFormat(pool.bracketType || poolsPhaseMeta?.bracketType || '', hasLos);
    pool.formatKind = fmt.formatKind;
    pool.formatLabel = fmt.formatLabel;
    if (!pool.displayIdentifier) {
      pool.displayIdentifier = String(pool.name || '').replace(/^POOL\s+/i, '').trim();
    }
    if (!pool.phaseName) pool.phaseName = poolsObj?.selectedPhaseName || pool.subtitle || 'POOLS';
    if (!pool.standingsStatus) pool.standingsStatus = pool.status === 'complete' ? 'final' : 'provisional';
    if (tree) {
      tree.formatKind = fmt.formatKind;
      tree.formatLabel = fmt.formatLabel;
      tree.displayIdentifier = pool.displayIdentifier;
      tree.phaseName = pool.phaseName;
    }
  }

  // Self-upgrade cached snapshots missing byCut[64] (Full Bracket up to 64P) so users get dynamic Top [N] immediately!
  if (bracket?.byCut && !bracket.byCut[64] && !bracket.byCut['64']) {
    const ref32 = bracket.byCut[32] || bracket.byCut['32'] || bracket;
    const mergedById = new Map();
    const rawPoolSets = (Array.isArray(snapshot.finalSets) && snapshot.finalSets.length)
      ? snapshot.finalSets
      : (Array.isArray(snapshot.sets) && snapshot.sets.length ? snapshot.sets : []);
    for (const s of rawPoolSets) {
      if (s?.id) mergedById.set(String(s.id), s);
    }
    // Also merge sets already preserved in byCut[32]/byCut[16]/byCut[8] trees so cached Start.gg snapshots
    // (where snapshot.sets is capped to 40 MAGIC sets) keep WSF / WF / GF / LF alongside WR1!
    for (const sl of [bracket.byCut[32], bracket.byCut['32'], bracket.byCut[16], bracket.byCut['16'], bracket.byCut[8], bracket.byCut['8']]) {
      const tr = sl?.bracketTree;
      if (!tr) continue;
      for (const col of [...(tr.winnersRounds || []), ...(tr.losersRounds || [])]) {
        for (const m of (col.sets || [])) {
          const sid = String(m.setId || m.id || '').replace(/^set-/, '');
          if (!sid || mergedById.has(sid)) continue;
          const rNum = Number(col.roundNum || 0);
          mergedById.set(sid, {
            id: sid,
            identifier: m.identifier || '',
            roundNum: col.isReset ? Math.floor(rNum) : rNum,
            roundText: col.isReset ? 'GRAND FINAL RESET' : (m.roundText || col.label || 'MATCH'),
            phaseId: tr.phaseId || ref32?.selectedPhaseId || null,
            phaseName: tr.phaseName || ref32?.selectedPhaseName || '',
            bracketType: tr.bracketType || ref32?.bracketType || '',
            state: m.state || 'open',
            winnerId: m.winnerSide === 'p1' ? (m.p1?.entrantId || null) : (m.winnerSide === 'p2' ? (m.p2?.entrantId || null) : null),
            p1: { ...(m.p1 || {}), prereqId: m.prereqP1 ? String(m.prereqP1).replace(/^set-/, '') : null },
            p2: { ...(m.p2 || {}), prereqId: m.prereqP2 ? String(m.prereqP2).replace(/^set-/, '') : null }
          });
        }
      }
    }
    const mergedList = [...mergedById.values()];
    if (mergedList.length > 0) {
      const built64 = buildBracketTreeFromSets(mergedList, {
        seeds: Array.isArray(snapshot.seeds) ? snapshot.seeds : [],
        cut: 64,
        phaseId: ref32?.selectedPhaseId || null,
        phaseName: ref32?.selectedPhaseName || '',
        bracketType: ref32?.bracketType || ''
      });
      bracket.byCut[64] = {
        cut: 64,
        selectedPhaseId: ref32?.selectedPhaseId || '',
        selectedPhaseName: ref32?.selectedPhaseName || '',
        bracketType: ref32?.bracketType || built64.bracketTree?.bracketType || '',
        hasReset: built64.hasReset,
        slots: built64.slots,
        bracketTree: built64.bracketTree
      };
      snapshot.capabilities = computeTournamentCapabilities({
        entrantsCount: snapshot.entrantsCount,
        phases: snapshot.phases,
        bracket,
        pools: snapshot.pools,
        standings: snapshot.standings,
        entrants: snapshot.entrants,
        sets: snapshot.sets,
        streamQueue: snapshot.streamQueue
      });
    }
  }

  // 2. Find immediate downstream elimination slice(s) to verify REAL pool advancement by entrantId
  const allCutSlices = [
    bracket?.byCut?.[64] || bracket?.byCut?.['64'],
    bracket?.byCut?.[32] || bracket?.byCut?.['32'],
    bracket?.byCut?.[16] || bracket?.byCut?.['16'],
    bracket?.byCut?.[8] || bracket?.byCut?.['8'],
    bracket
  ].filter(Boolean);

  // Strip leaked canonical Top 8 slotKeys on qualification phases without Grand Final
  for (const sl of allCutSlices) {
    const tr = sl?.bracketTree;
    if (tr && tr.hasGrandFinal === false) {
      for (const col of [...(tr.winnersRounds || []), ...(tr.losersRounds || [])]) {
        for (const m of (col.sets || [])) {
          if (m.slotKey) m.slotKey = '';
          if (m.nodeId && m.id !== m.nodeId && !String(m.id || '').startsWith('set-')) {
            m.id = m.nodeId;
          }
        }
      }
    }
  }

  // Identify the first elimination phase strictly AFTER poolsPhaseId (lowest phaseOrder > poolsPhaseOrder)
  const poolsOrder = Number(poolsPhaseMeta?.phaseOrder ?? 0);
  const distinctDownstream = [];
  const seenPhaseIds = new Set();
  for (const sl of allCutSlices) {
    const pid = String(sl.selectedPhaseId || sl.bracketTree?.phaseId || '');
    if (!pid || pid === poolsPhaseId || seenPhaseIds.has(pid)) continue;
    seenPhaseIds.add(pid);
    const phMeta = phases.find(p => String(p.id) === pid);
    distinctDownstream.push({
      phaseId: pid,
      phaseName: sl.selectedPhaseName || sl.bracketTree?.phaseName || phMeta?.name || '',
      phaseOrder: Number(phMeta?.phaseOrder ?? 999),
      tree: sl.bracketTree || null
    });
  }
  distinctDownstream.sort((a, b) => a.phaseOrder - b.phaseOrder);
  const nextStage = distinctDownstream.find(d => d.phaseOrder > poolsOrder) || distinctDownstream[0] || null;

  const downstreamEntryByEntrantId = new Map();
  if (nextStage?.tree) {
    const winEntrantIds = new Set();
    for (const col of (nextStage.tree.winnersRounds || [])) {
      for (const m of (col.sets || [])) {
        for (const pl of [m.p1, m.p2]) {
          if (pl?.entrantId) {
            const eid = String(pl.entrantId);
            winEntrantIds.add(eid);
            if (!downstreamEntryByEntrantId.has(eid)) {
              downstreamEntryByEntrantId.set(eid, { branch: 'winners', phaseId: nextStage.phaseId, phaseName: nextStage.phaseName });
            }
          }
        }
      }
    }
    for (const col of (nextStage.tree.losersRounds || [])) {
      for (const m of (col.sets || [])) {
        for (const pl of [m.p1, m.p2]) {
          if (pl?.entrantId) {
            const eid = String(pl.entrantId);
            if (!winEntrantIds.has(eid) && !downstreamEntryByEntrantId.has(eid)) {
              downstreamEntryByEntrantId.set(eid, { branch: 'losers', phaseId: nextStage.phaseId, phaseName: nextStage.phaseName });
            }
          }
        }
      }
    }
  }

  // 3. Reconcile Pool players with verified advancement + build verified provenance map by entrantId
  const provenanceByEntrantId = new Map();
  const hasVerifiedDownstream = downstreamEntryByEntrantId.size > 0;
  for (const pool of poolsList) {
    const players = Array.isArray(pool.players) ? pool.players : [];
    const disp = String(pool.displayIdentifier || '').trim();
    const shortTag = disp ? (/^\d+$/.test(disp) ? `P${disp}` : disp.toUpperCase()) : String(pool.name || '').replace(/^POOL\s*/i, 'P').trim();
    const fullDisp = disp && pool.phaseName ? `${pool.phaseName} ${disp}` : (pool.name || shortTag);

    players.forEach((pl, idx) => {
      const rank = Number(pl.rank || (idx + 1));
      pl.rank = rank;
      const eid = pl.entrantId ? String(pl.entrantId) : '';
      if (eid && hasVerifiedDownstream) {
        const adv = downstreamEntryByEntrantId.get(eid);
        if (adv) {
          pl.advancesBranch = adv.branch;
          pl.advancesToPhaseName = adv.phaseName;
          pl.status = adv.branch; // Verified: 'winners' (1st -> WQF) or 'losers' (2nd -> LR1)!
        } else if (pool.status === 'complete') {
          pl.advancesBranch = '';
          pl.advancesToPhaseName = '';
          pl.status = 'out';
        }
      }
      if (eid && !provenanceByEntrantId.has(eid)) {
        provenanceByEntrantId.set(eid, {
          poolId: String(pool.id),
          poolName: pool.name || `POOL ${disp || '?'}`,
          poolDisplay: fullDisp,
          poolShort: shortTag,
          poolPhaseId: String(pool.phaseId || poolsPhaseId),
          poolPhaseName: pool.phaseName || poolsObj?.selectedPhaseName || '',
          poolFormat: pool.formatKind || 'unknown',
          poolRank: rank,
          poolRecord: `${Number(pl.wins ?? 0)}-${Number(pl.losses ?? 0)}`,
          gameDiff: Number(pl.gameDiff ?? 0),
          advancesBranch: pl.advancesBranch || '',
          verified: true
        });
      }
    });
  }

  // 4. Stamp verified `origin` provenance onto EVERY Bracket match slot strictly by `entrantId`
  const attachOrigin = (pl) => {
    if (!pl || typeof pl !== 'object') return;
    const eid = pl.entrantId ? String(pl.entrantId) : '';
    const prov = eid ? provenanceByEntrantId.get(eid) : null;
    pl.origin = prov ? { ...prov } : null;
  };
  const walkTree = (tree) => {
    if (!tree || typeof tree !== 'object') return;
    for (const col of [...(tree.winnersRounds || []), ...(tree.losersRounds || []), ...(tree.rrRounds || [])]) {
      for (const m of (col.sets || [])) {
        attachOrigin(m?.p1);
        attachOrigin(m?.p2);
      }
    }
  };
  const walkSlots = (slots) => {
    if (!slots || typeof slots !== 'object') return;
    for (const m of Object.values(slots)) {
      attachOrigin(m?.p1);
      attachOrigin(m?.p2);
    }
  };

  if (bracket) {
    walkTree(bracket.bracketTree);
    walkSlots(bracket.slots);
    for (const sl of Object.values(bracket.byCut || {})) {
      walkTree(sl?.bracketTree);
      walkSlots(sl?.slots);
    }
  }
  return snapshot;
}

/**
 * Computes exact structural capabilities of any synced tournament (Start.gg or Challonge)
 * so the UI adapts automatically to what truly exists: Top 8 / Top 16 / Top 32, Pools, Pool Tree, Standings, Entrants & Queue.
 */
export function computeTournamentCapabilities({
  entrantsCount = 0,
  phases = [],
  bracket = null,
  pools = null,
  poolsList: directPoolsList = null,
  standings = null,
  entrants = [],
  sets = [],
  streamQueue = []
} = {}) {
  const n = Math.max(Number(entrantsCount || 0), Array.isArray(entrants) ? entrants.length : 0);
  const byCut = bracket?.byCut || {};
  const treeFor = (c) => byCut[c]?.bracketTree || byCut[String(c)]?.bracketTree || bracket?.bracketTree || null;
  const nonSidePhases = (Array.isArray(phases) ? phases : []).filter(p => p.role !== 'side' && !isSideOrParallelPhase(p));
  const maxMainPhaseSeeds = nonSidePhases.reduce((mx, p) => Math.max(mx, Number(p.numSeeds || 0)), 0);

  const countWinCols = (tree) => (tree?.winnersRounds || []).filter(c => !c.isReset).length;
  const countLosCols = (tree) => (tree?.losersRounds || []).length;
  const maxTreeTotalSets = Math.max(
    Number(treeFor(8)?.totalSets || 0),
    Number(treeFor(16)?.totalSets || 0),
    Number(treeFor(32)?.totalSets || 0),
    Number(treeFor(64)?.totalSets || 0)
  );
  const t16Cols = countWinCols(treeFor(16));
  const t32Cols = countWinCols(treeFor(32));
  const t64Cols = countWinCols(treeFor(64));
  const t32LosCols = countLosCols(treeFor(32));
  const t64LosCols = countLosCols(treeFor(64));

  const hasMultiGroupPoolPhase = nonSidePhases.some(p => Number(p.groupCount || 1) > 1);
  const singleGroupMainPhases = nonSidePhases.filter(p => Number(p.groupCount ?? 1) <= 1);
  const maxSingleGroupSeeds = singleGroupMainPhases.reduce((mx, p) => Math.max(mx, Number(p.numSeeds || 0)), 0);
  const useSingleGroupBound = hasMultiGroupPoolPhase && singleGroupMainPhases.length > 0 && maxSingleGroupSeeds > 0;

  const fullEntrantPool = useSingleGroupBound ? maxSingleGroupSeeds : (n || maxSingleGroupSeeds || maxMainPhaseSeeds || 0);
  const fullBracketCap = fullEntrantPool > 0 ? Math.min(64, fullEntrantPool) : 64;

  const hasTop8 = maxTreeTotalSets > 0 || n >= 2 || nonSidePhases.length > 0;
  // In DE brackets (excluding GF Reset): 8P has 4 Winners cols (WQF/WSF/WF/GF), 16P has 5 cols, 32P has 6 cols, 64P has 7 cols!
  const hasTop16 = useSingleGroupBound
    ? (maxSingleGroupSeeds >= 12 || t16Cols >= 5)
    : (n > 8 || t16Cols >= 5 || maxSingleGroupSeeds >= 12);
  const hasTop32 = useSingleGroupBound
    ? (maxSingleGroupSeeds >= 24 || t32Cols >= 6)
    : (n > 16 || t32Cols >= 6 || maxSingleGroupSeeds >= 24);
  // Dynamic Top N / Full Bracket (capped at 64): available whenever the bracket has >16 entrants/extra Round 1 beyond Top 32!
  const hasTop64 = useSingleGroupBound
    ? (maxSingleGroupSeeds > 16 || t64Cols > t32Cols || t64LosCols > t32LosCols)
    : (n > 16 || t64Cols > t32Cols || t64LosCols > t32LosCols || maxSingleGroupSeeds > 16);

  const availableCuts = [];
  if (hasTop8) availableCuts.push(8);
  if (hasTop16) availableCuts.push(16);
  if (hasTop32) availableCuts.push(32);
  if (hasTop64) availableCuts.push(64);
  if (!availableCuts.length) availableCuts.push(8);

  const poolsList = Array.isArray(pools?.list)
    ? pools.list
    : (Array.isArray(directPoolsList) ? directPoolsList : (Array.isArray(pools) ? pools : []));
  const hasExplicitGroupPhase = nonSidePhases.some(p =>
    Number(p.groupCount || 1) > 1
    || ['ROUND_ROBIN', 'SWISS'].includes(String(p.bracketType || '').toUpperCase())
    || POOLS_PHASE_RE.test(String(p.name || ''))
  );
  const hasPools = poolsList.length > 1 || (poolsList.length === 1 && (hasExplicitGroupPhase || Boolean(pools?.hasGroups)));
  const hasPoolTree = Boolean(pools?.poolTreeData || Object.keys(pools?.treesByPoolId || {}).length > 0);
  const standingsRows = Array.isArray(standings?.rows) ? standings.rows : [];

  return {
    entrantsCount: n,
    maxMainPhaseSeeds,
    fullBracketCap,
    hasTop8,
    hasTop16,
    hasTop32,
    hasTop64,
    availableCuts,
    hasPools,
    poolsCount: poolsList.length,
    hasPoolTree,
    hasStandings: standingsRows.length > 0,
    hasEntrants: (Array.isArray(entrants) && entrants.length > 0) || n > 0,
    hasSets: Array.isArray(sets) && sets.length > 0,
    hasStreamQueue: Array.isArray(streamQueue) && streamQueue.length > 0
  };
}

/**
 * Pure builder converting a raw Challonge tournament JSON response (with participants & matches)
 * into the EXACT unified Layer 1 snapshot schema shared with Start.gg (Top 8/16/32, Pools, Pool Tree, Standings, Entrants, Sets & Capabilities).
 */
export function buildChallongeSyncedSnapshotFromRaw(slug, t, { selectedPoolId = null } = {}) {
  const { participantsById, groupPlayerToParticipant, participantsList } = buildChallongeParticipantMaps(t.participants);
  const rawMatches = (t.matches || []).map(w => w.match || w);

  const hasGroups = Boolean(t.group_stages_enabled) || rawMatches.some(m => m.group_id != null);
  const finalRaw = rawMatches.filter(m => m.group_id == null);
  const groupRaw = rawMatches.filter(m => m.group_id != null);
  const tTypeStr = String(t.tournament_type || '').toLowerCase();
  const isDe = tTypeStr.includes('double');
  const finalBracketType = tTypeStr.includes('round robin') ? 'ROUND_ROBIN' : (tTypeStr.includes('swiss') ? 'SWISS' : (isDe ? 'DOUBLE_ELIMINATION' : 'SINGLE_ELIMINATION'));

  const finalSets = normalizeChallongeMatchList(finalRaw, participantsById, groupPlayerToParticipant, {
    isDoubleElim: isDe,
    bracketType: finalBracketType,
    phaseId: 'final',
    phaseName: hasGroups ? 'Final Stage' : 'Main Bracket'
  });

  // Group Stage / Pools + per-pool trees
  const groupIds = [...new Set(groupRaw.map(m => String(m.group_id)))].sort((a, b) => Number(a) - Number(b));
  const groupSets = [];
  const poolsList = [];
  const treesByPoolId = {};
  const groupStageMeta = Array.isArray(t.group_stages_array) ? t.group_stages_array[0] : null;
  const advanceCount = Number(groupStageMeta?.participant_count_to_advance_per_group || 2);

  if (groupIds.length > 0) {
    groupIds.forEach((gid, idx) => {
      const gLetter = String.fromCharCode(65 + (idx % 26)) + (idx >= 26 ? String(Math.floor(idx / 26)) : '');
      const gMatchesRaw = groupRaw.filter(m => String(m.group_id) === gid);
      const hasNeg = gMatchesRaw.some(m => Number(m.round || 0) < 0);
      const gBracketType = hasNeg
        ? 'DOUBLE_ELIMINATION'
        : (String(groupStageMeta?.stage_type || '').toLowerCase().includes('single') ? 'SINGLE_ELIMINATION' : 'ROUND_ROBIN');
      const normSets = normalizeChallongeMatchList(gMatchesRaw, participantsById, groupPlayerToParticipant, {
        isDoubleElim: hasNeg,
        bracketType: gBracketType,
        phaseId: 'groups',
        phaseName: `Pool ${gLetter}`,
        groupLabel: gLetter
      });
      groupSets.push(...normSets);
      const poolId = `ch-grp-${gid}`;
      const builtPool = summarizePoolFromSeedsAndSets({
        poolId,
        poolName: `POOL ${gLetter}`,
        subtitle: `${gBracketType.replace(/_/g, ' ')} · GROUP ${gLetter}`,
        bracketType: gBracketType,
        seeds: [],
        sets: normSets,
        advanceWinners: gBracketType === 'DOUBLE_ELIMINATION' ? Math.max(1, Math.floor(advanceCount / 2)) : advanceCount,
        advanceLosers: gBracketType === 'DOUBLE_ELIMINATION' ? Math.max(0, advanceCount - Math.max(1, Math.floor(advanceCount / 2))) : 0
      });
      poolsList.push(builtPool.pool);
      treesByPoolId[poolId] = builtPool.poolTreeData;
    });
  } else {
    // Single-stage tournament: provide full bracket under Pool Tree for inspection while hasGroups=false!
    const poolId = 'ch-main';
    const builtPool = summarizePoolFromSeedsAndSets({
      poolId,
      poolName: 'MAIN BRACKET',
      subtitle: `${finalBracketType.replace(/_/g, ' ')} · ${participantsList.length} ENTRANTS`,
      bracketType: finalBracketType,
      seeds: participantsList,
      sets: finalSets,
      advanceWinners: 1,
      advanceLosers: isDe ? 1 : 0
    });
    poolsList.push(builtPool.pool);
    treesByPoolId[poolId] = builtPool.poolTreeData;
  }

  const activePool = (selectedPoolId && poolsList.find(p => String(p.id) === String(selectedPoolId))) || poolsList[0] || null;
  const poolsPayload = {
    selectedPhaseId: hasGroups ? 'groups' : 'final',
    selectedPhaseName: hasGroups ? `Group Stage (${groupIds.length} Pools)` : 'Main Bracket',
    hasGroups: groupIds.length > 0,
    list: poolsList,
    poolTreePoolId: activePool?.id || '',
    poolTreeTitle: activePool ? `${activePool.name} — ${activePool.subtitle}` : 'POOL BRACKET',
    poolTreeData: activePool ? (treesByPoolId[activePool.id] || null) : null,
    treesByPoolId
  };

  // Phases annotated cleanly
  const rawPhases = [];
  if (hasGroups) {
    rawPhases.push({ id: 'groups', name: `Group Stage (${groupIds.length} Pools)`, numSeeds: participantsList.length, phaseOrder: 1, bracketType: 'ROUND_ROBIN', groupCount: groupIds.length, state: '' });
  }
  rawPhases.push({ id: 'final', name: hasGroups ? 'Final Stage' : 'Main Bracket', numSeeds: participantsList.length, phaseOrder: hasGroups ? 2 : 1, bracketType: finalBracketType, groupCount: 1, state: String(t.state || '').toUpperCase() });
  const annotatedPhases = annotatePhaseRoles(rawPhases);

  // Build Top 8 / Top 16 / Top 32 slices from Final Stage (preserving all TBD slots!)
  const seedsSorted = [...participantsList].sort((a, b) => (a.seed ?? 99999) - (b.seed ?? 99999));
  const targetBracketSets = finalSets.length ? finalSets : groupSets;
  const buildCutSlice = (cutNum) => {
    const built = buildBracketTreeFromSets(targetBracketSets, {
      seeds: seedsSorted,
      cut: cutNum,
      phaseId: 'final',
      phaseName: hasGroups ? 'Final Stage' : 'Main Bracket',
      bracketType: finalBracketType
    });
    return {
      cut: cutNum,
      selectedPhaseId: 'final',
      selectedPhaseName: hasGroups ? 'Final Stage' : 'Main Bracket',
      bracketType: finalBracketType,
      hasReset: built.hasReset,
      slots: built.slots,
      bracketTree: built.bracketTree
    };
  };
  const slice8 = buildCutSlice(8);
  const slice16 = buildCutSlice(16);
  const slice32 = buildCutSlice(32);
  const slice64 = buildCutSlice(64);
  const bracket = {
    selectedPhaseId: 'final',
    selectedPhaseName: slice8.selectedPhaseName,
    bracketType: finalBracketType,
    hasReset: slice8.hasReset,
    slots: slice8.slots,
    bracketTree: slice8.bracketTree,
    byCut: { 8: slice8, 16: slice16, 32: slice32, 64: slice64 }
  };

  // Compute exact mathematical standings (up to 64) from already-fetched rawMatches (0 extra API calls!)
  const tState = String(t.state || '').toLowerCase();
  const {
    rows: standingsRows,
    status: standingsStatusStr,
    isCompleted
  } = computeChallongeStandings({
    t,
    participantsList,
    participantsById,
    groupPlayerToParticipant,
    rawMatches,
    limit: 64
  });

  const standings = {
    status: standingsStatusStr,
    isCompleted,
    standingsStatus: isCompleted ? 'final' : 'provisional',
    isProvisional: !isCompleted,
    entrantsCount: participantsList.length,
    rows: standingsRows
  };

  const allSetsWithPlayers = [...finalSets, ...groupSets].filter(s => s.p1?.entrantId || s.p2?.entrantId);
  const streamQueue = allSetsWithPlayers.filter(s => s.state === 'active' || s.state === 'open').slice(0, 12);

  const consolidatedEntrants = consolidateTournamentEntrants({
    entrants: participantsList,
    seeds: seedsSorted,
    pools: hasGroups ? poolsList : [],
    standings: standingsRows,
    sets: allSetsWithPlayers
  });

  const lifecycle = computeTournamentLifecycle({
    eventState: isCompleted ? 'COMPLETED' : (tState === 'underway' ? 'ACTIVE' : 'CREATED'),
    phases: rawPhases,
    mainFinalsPhase: rawPhases[rawPhases.length - 1],
    poolsPhase: hasGroups ? rawPhases[0] : null,
    finalsSets: finalSets,
    poolsList: hasGroups ? poolsList : [],
    eventSets: allSetsWithPlayers,
    standings,
    entrants: consolidatedEntrants
  });
  standings.standingsStatus = lifecycle.standingsStatus;
  standings.isProvisional = lifecycle.isProvisional;

  const capabilities = computeTournamentCapabilities({
    entrantsCount: participantsList.length,
    phases: annotatedPhases,
    bracket,
    pools: poolsPayload,
    standings,
    entrants: consolidatedEntrants,
    sets: allSetsWithPlayers,
    streamQueue
  });

  const logoUrl = String(t.organization_logo_url || t.logo_url || t.avatar_url || t.image_url || '').trim();
  return reconcilePoolsAndBracketProvenance({
    provider: 'challonge',
    syncedAt: Date.now(),
    tournament: {
      id: String(t.id),
      name: t.name || slug,
      slug,
      location: t.game_name || 'Challonge',
      logoUrl,
      bannerUrl: '',
      groupStagesEnabled: hasGroups,
      tournamentType: finalBracketType
    },
    events: [{ id: slug, name: t.game_name || t.name || slug, slug, numEntrants: participantsList.length, game: t.game_name || '', phases: annotatedPhases }],
    selectedEventId: slug,
    selectedEventName: t.game_name || t.name || slug,
    gameName: t.game_name || '',
    entrantsCount: participantsList.length,
    entrants: consolidatedEntrants,
    entrantsMeta: { totalCount: participantsList.length, pagesFetched: 1, totalPages: 1, truncated: false, consolidatedCount: consolidatedEntrants.length },
    lifecycle,
    capabilities,
    phases: annotatedPhases,
    selectedPhaseId: 'final',
    seedingAvailable: seedsSorted.some(p => Boolean(p.seed)),
    seeds: seedsSorted,
    streamQueue,
    sets: allSetsWithPlayers,
    finalSets,
    groupSets,
    participants: participantsList,
    bracket,
    pools: poolsPayload,
    standings,
    warnings: []
  });
}

export async function syncChallongeTournament({
  url = '',
  apiKey = '',
  selectedPoolId = null,
  previousData = null
} = {}) {
  const effectiveInput = String(url || previousData?.tournament?.slug || '').trim();
  const { slug, t } = await fetchChallongeTournamentRaw(effectiveInput, apiKey);
  return buildChallongeSyncedSnapshotFromRaw(slug, t, { selectedPoolId });
}

/* =========================================================================
   UPGRADED 64-ENTRANT OFFLINE DEMO GENERATORS
   - Full mathematically wired 64P / 32P / 16P / 8P Double Elimination Bracket
   - Dynamic Pools with 6P, 5P, 4P & 8P sizes (both Round Robin & Double Elim!)
   - True 8P DE Pool Tree (including LR2!) + RR Match Schedule
   - Full 64-player Standings Leaderboard (Top 8 / 16 / 32 / 64!)
   ========================================================================= */
function buildDemoFull64DoubleElimSets(gameId = null) {
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const entrants = buildDemoEntrants(g); // 64 seeded entrants (#1..#64)
  const bySeed = (s) => entrants[Math.max(0, Math.min(63, s - 1))];

  // Standard 64-player bracket seed pairing order: (1v64, 32v33, 16v49, 17v48, ...)
  function bracketOrder(n) {
    let arr = [1, 2];
    while (arr.length < n) {
      const sum = arr.length * 2 + 1;
      const next = [];
      for (const s of arr) next.push(s, sum - s);
      arr = next;
    }
    return arr;
  }

  const sets = [];
  let seq = 1;
  const nextId = (prefix) => `demo-${prefix}-${seq++}`;
  const mkSlot = (ent, score, prereqId = null) => ent
    ? { ...ent, score, prereqId, isDq: false }
    : { entrantId: null, name: 'TBD', sponsor: '', flag: '', region: '', seed: null, initialSeed: null, phaseSeed: null, score: 0, prereqId, isDq: false };

  const mkSet = ({ id, identifier, roundNum, roundText, p1, s1, pre1, p2, s2, pre2, state, winnerSide }) => {
    const winEnt = winnerSide === 'p1' ? p1 : (winnerSide === 'p2' ? p2 : null);
    const loseEnt = winnerSide === 'p1' ? p2 : (winnerSide === 'p2' ? p1 : null);
    const setObj = {
      id,
      identifier,
      provider: 'demo',
      roundNum,
      roundText: roundText.toUpperCase(),
      phaseId: 'demo-ph-main',
      phaseName: 'Main Championship Bracket',
      phaseGroupId: 'demo-grp-main',
      bracketType: 'DOUBLE_ELIMINATION',
      state,
      winnerId: winEnt?.entrantId || null,
      p1: mkSlot(p1, s1, pre1),
      p2: mkSlot(p2, s2, pre2),
      _winner: winEnt,
      _loser: loseEnt
    };
    sets.push(setObj);
    return setObj;
  };

  // --- WINNERS BRACKET (64 -> 32 -> 16 -> 8 -> 4 -> 2 -> 1) ---
  const seedPair64 = bracketOrder(64);
  const wRounds = [];
  // WR1 (32 matches, round 1)
  const wr1 = [];
  for (let i = 0; i < 32; i++) {
    const p1 = bySeed(seedPair64[i * 2]);
    const p2 = bySeed(seedPair64[i * 2 + 1]);
    wr1.push(mkSet({ id: nextId('w1'), identifier: `W1-${i + 1}`, roundNum: 1, roundText: 'WINNERS ROUND 1', p1, s1: 2, p2, s2: i % 3 === 0 ? 1 : 0, state: 'complete', winnerSide: 'p1' }));
  }
  wRounds.push(wr1);
  // WR2 (16 matches, round 2)
  const wr2 = [];
  for (let i = 0; i < 16; i++) {
    const a = wr1[i * 2], b = wr1[i * 2 + 1];
    wr2.push(mkSet({ id: nextId('w2'), identifier: `W2-${i + 1}`, roundNum: 2, roundText: 'WINNERS TOP 32', p1: a._winner, s1: 2, pre1: a.id, p2: b._winner, s2: i % 2, pre2: b.id, state: 'complete', winnerSide: 'p1' }));
  }
  wRounds.push(wr2);
  // WR3 / Top 16 WQF (8 matches, round 3)
  const wr3 = [];
  for (let i = 0; i < 8; i++) {
    const a = wr2[i * 2], b = wr2[i * 2 + 1];
    wr3.push(mkSet({ id: nextId('w3'), identifier: `W3-${i + 1}`, roundNum: 3, roundText: 'WINNERS TOP 16', p1: a._winner, s1: 2, pre1: a.id, p2: b._winner, s2: i % 2, pre2: b.id, state: 'complete', winnerSide: 'p1' }));
  }
  wRounds.push(wr3);
  // WR4 / WQF (4 matches, round 4 -> produces Top 8 Winners: seeds 1, 4, 2, 3!)
  const wr4 = [];
  for (let i = 0; i < 4; i++) {
    const a = wr3[i * 2], b = wr3[i * 2 + 1];
    wr4.push(mkSet({ id: nextId('w4'), identifier: `W4-${i + 1}`, roundNum: 4, roundText: 'WINNERS QUARTER-FINAL', p1: a._winner, s1: 3, pre1: a.id, p2: b._winner, s2: 1, pre2: b.id, state: 'complete', winnerSide: 'p1' }));
  }
  wRounds.push(wr4);
  // WSF (2 matches, round 5: #1 vs #4, #2 vs #3)
  const wsf1 = mkSet({ id: nextId('wsf'), identifier: 'WSF1', roundNum: 5, roundText: 'WINNERS SEMI-FINAL 1', p1: wr4[0]._winner, s1: 3, pre1: wr4[0].id, p2: wr4[1]._winner, s2: 1, pre2: wr4[1].id, state: 'complete', winnerSide: 'p1' });
  const wsf2 = mkSet({ id: nextId('wsf'), identifier: 'WSF2', roundNum: 5, roundText: 'WINNERS SEMI-FINAL 2', p1: wr4[2]._winner, s1: 3, pre1: wr4[2].id, p2: wr4[3]._winner, s2: 2, pre2: wr4[3].id, state: 'complete', winnerSide: 'p1' });
  const wr5 = [wsf1, wsf2];
  wRounds.push(wr5);
  // WF (1 match, round 6: ACTIVE LIVE!)
  const wf = mkSet({ id: nextId('wf'), identifier: 'WF', roundNum: 6, roundText: 'WINNERS FINAL', p1: wsf1._winner, s1: 2, pre1: wsf1.id, p2: wsf2._winner, s2: 1, pre2: wsf2.id, state: 'active', winnerSide: null });

  // --- LOSERS BRACKET (10 rounds: -1 through -10!) ---
  // LR1 (-1, 16 matches from WR1 losers)
  const lr1 = [];
  for (let i = 0; i < 16; i++) {
    const a = wr1[i * 2], b = wr1[i * 2 + 1];
    lr1.push(mkSet({ id: nextId('l1'), identifier: `L1-${i + 1}`, roundNum: -1, roundText: 'LOSERS ROUND 1', p1: a._loser, s1: 2, pre1: a.id, p2: b._loser, s2: 0, pre2: b.id, state: 'complete', winnerSide: 'p1' }));
  }
  // LR2 (-2, 16 matches: WR2 losers drop vs LR1 winners)
  const lr2 = [];
  for (let i = 0; i < 16; i++) {
    const drop = wr2[15 - i], prev = lr1[i];
    lr2.push(mkSet({ id: nextId('l2'), identifier: `L2-${i + 1}`, roundNum: -2, roundText: 'LOSERS ROUND 2', p1: drop._loser, s1: 2, pre1: drop.id, p2: prev._winner, s2: 1, pre2: prev.id, state: 'complete', winnerSide: 'p1' }));
  }
  // LR3 (-3, 8 matches: LR2 winners face off)
  const lr3 = [];
  for (let i = 0; i < 8; i++) {
    const a = lr2[i * 2], b = lr2[i * 2 + 1];
    lr3.push(mkSet({ id: nextId('l3'), identifier: `L3-${i + 1}`, roundNum: -3, roundText: 'LOSERS TOP 24', p1: a._winner, s1: 2, pre1: a.id, p2: b._winner, s2: 1, pre2: b.id, state: 'complete', winnerSide: 'p1' }));
  }
  // LR4 (-4, 8 matches: WR3 losers drop vs LR3 winners)
  const lr4 = [];
  for (let i = 0; i < 8; i++) {
    const drop = wr3[i], prev = lr3[i];
    lr4.push(mkSet({ id: nextId('l4'), identifier: `L4-${i + 1}`, roundNum: -4, roundText: 'LOSERS TOP 16', p1: drop._loser, s1: 2, pre1: drop.id, p2: prev._winner, s2: 1, pre2: prev.id, state: 'complete', winnerSide: 'p1' }));
  }
  // LR5 (-5, 4 matches: LR4 winners face off -> Top 12)
  const lr5 = [];
  for (let i = 0; i < 4; i++) {
    const a = lr4[i * 2], b = lr4[i * 2 + 1];
    lr5.push(mkSet({ id: nextId('l5'), identifier: `L5-${i + 1}`, roundNum: -5, roundText: 'LOSERS TOP 12', p1: a._winner, s1: 2, pre1: a.id, p2: b._winner, s2: 1, pre2: b.id, state: 'complete', winnerSide: 'p1' }));
  }
  // LR6 (-6, 4 matches: WR4 losers drop vs LR5 winners -> 4 Winners advance to Top 8 Losers!)
  const lr6 = [];
  for (let i = 0; i < 4; i++) {
    const drop = wr4[3 - i], prev = lr5[i];
    lr6.push(mkSet({ id: nextId('l6'), identifier: `L6-${i + 1}`, roundNum: -6, roundText: 'LOSERS TOP 12 QUALIFIER', p1: drop._loser, s1: 3, pre1: drop.id, p2: prev._winner, s2: 1, pre2: prev.id, state: 'complete', winnerSide: 'p1' }));
  }
  // LR7 / Top 8 Losers Round 1 (-7, 2 matches)
  const lr7_1 = mkSet({ id: nextId('l7'), identifier: 'LR1A', roundNum: -7, roundText: 'LOSERS ROUND 1 · A', p1: lr6[0]._winner, s1: 3, pre1: lr6[0].id, p2: lr6[1]._winner, s2: 1, pre2: lr6[1].id, state: 'complete', winnerSide: 'p1' });
  const lr7_2 = mkSet({ id: nextId('l7'), identifier: 'LR1B', roundNum: -7, roundText: 'LOSERS ROUND 1 · B', p1: lr6[2]._winner, s1: 3, pre1: lr6[2].id, p2: lr6[3]._winner, s2: 2, pre2: lr6[3].id, state: 'complete', winnerSide: 'p1' });
  // LQF (-8, 2 matches: WSF losers drop vs LR7 winners!)
  const lqf1 = mkSet({ id: nextId('l8'), identifier: 'LQF1', roundNum: -8, roundText: 'LOSERS QUARTER-FINAL 1', p1: wsf2._loser, s1: 2, pre1: wsf2.id, p2: lr7_1._winner, s2: 3, pre2: lr7_1.id, state: 'complete', winnerSide: 'p2' });
  const lqf2 = mkSet({ id: nextId('l8'), identifier: 'LQF2', roundNum: -8, roundText: 'LOSERS QUARTER-FINAL 2', p1: wsf1._loser, s1: 2, pre1: wsf1.id, p2: lr7_2._winner, s2: 2, pre2: lr7_2.id, state: 'active', winnerSide: null });
  // LSF (-9, 1 match)
  const lsf = mkSet({ id: nextId('l9'), identifier: 'LSF', roundNum: -9, roundText: 'LOSERS SEMI-FINAL', p1: lqf1._winner, s1: 0, pre1: lqf1.id, p2: null, s2: 0, pre2: lqf2.id, state: 'open', winnerSide: null });
  // LF (-10, 1 match)
  const lf = mkSet({ id: nextId('l10'), identifier: 'LF', roundNum: -10, roundText: 'LOSERS FINAL', p1: null, s1: 0, pre1: wf.id, p2: null, s2: 0, pre2: lsf.id, state: 'open', winnerSide: null });
  // GF (round 7) + GFR placeholder (open)
  const gf = mkSet({ id: nextId('gf'), identifier: 'GF', roundNum: 7, roundText: 'GRAND FINAL', p1: null, s1: 0, pre1: wf.id, p2: null, s2: 0, pre2: lf.id, state: 'open', winnerSide: null });
  mkSet({ id: nextId('gfr'), identifier: 'GFR', roundNum: 7, roundText: 'GRAND FINAL RESET', p1: null, s1: 0, pre1: gf.id, p2: null, s2: 0, pre2: gf.id, state: 'open', winnerSide: null });

  return sets;
}

export function getDemoBracket(gameId = null, cut = 8) {
  if (gameId && DEMO_GAME_CONFIGS[gameId]) activeDemoGame = gameId;
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const cfg = DEMO_GAME_CONFIGS[g];
  const sets = buildDemoFull64DoubleElimSets(g);
  const cutNum = cut === 'all' ? 'all' : normalizeBracketCut(cut);
  const built = buildBracketTreeFromSets(sets, {
    cut: cutNum,
    phaseId: 'demo-ph-top8',
    phaseName: cutNum === 'all' ? 'Full Bracket' : `Top ${cutNum} Bracket`,
    bracketType: 'DOUBLE_ELIMINATION'
  });
  return {
    provider: 'demo',
    gameId: g,
    gameName: cfg.name,
    tournamentName: 'FGC OPEN CHAMPIONSHIP',
    eventName: `${cfg.eventName} · Top ${cutNum === 'all' ? 32 : cutNum}`,
    entrantsCount: 64,
    logoUrl: DEMO_EVENT_LOGO_SVG,
    phases: annotatePhaseRoles(DEMO_PHASES.map(p => ({ ...p, bracketType: 'DOUBLE_ELIMINATION', groupCount: p.id === 'demo-ph-pools' ? 8 : 1 }))),
    selectedPhaseId: cutNum <= 8 ? 'demo-ph-top8' : cutNum <= 16 ? 'demo-ph-top16' : 'demo-ph-pools',
    selectedPhaseName: cutNum === 'all' ? 'Full Bracket' : `Top ${cutNum} Bracket`,
    lifecycle: {
      state: 'finals_live',
      label: 'FINALS IN PROGRESS',
      standingsStatus: 'provisional',
      isProvisional: true
    },
    hasReset: built.hasReset,
    slots: built.slots,
    bracketTree: built.bracketTree
  };
}

export function getDemoTop8Bracket(gameId = null) {
  return getDemoBracket(gameId, 8);
}

/** Build a mathematically valid 8-player Double Elimination pool set list (WITH LR2!) */
function buildDemo8PlayerPoolSets(gameId, poolCode, seedList) {
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const entrants = buildDemoEntrants(g);
  const p = (idx) => entrants[(seedList[idx] - 1) % entrants.length];
  let sid = 1;
  const id = (k) => `demo-${poolCode}-${k}-${sid++}`;
  const mk = (identifier, roundNum, roundText, p1, s1, pre1, p2, s2, pre2, state, winnerSide) => {
    const win = winnerSide === 'p1' ? p1 : (winnerSide === 'p2' ? p2 : null);
    const lose = winnerSide === 'p1' ? p2 : (winnerSide === 'p2' ? p1 : null);
    return {
      id: id(identifier),
      identifier,
      provider: 'demo',
      roundNum,
      roundText,
      phaseId: 'demo-ph-pools',
      phaseName: `POOL ${poolCode}`,
      phaseGroupId: `pool-${poolCode.toLowerCase()}`,
      bracketType: 'DOUBLE_ELIMINATION',
      state,
      winnerId: win?.entrantId || null,
      p1: p1 ? { ...p1, score: s1, prereqId: pre1 } : { entrantId: null, name: 'TBD', score: 0, prereqId: pre1 },
      p2: p2 ? { ...p2, score: s2, prereqId: pre2 } : { entrantId: null, name: 'TBD', score: 0, prereqId: pre2 },
      _w: win,
      _l: lose
    };
  };
  const q1 = mk('PQF1', 1, 'POOL QF 1', p(0), 2, null, p(7), 0, null, 'complete', 'p1');
  const q2 = mk('PQF2', 1, 'POOL QF 2', p(3), 2, null, p(4), 1, null, 'complete', 'p1');
  const q3 = mk('PQF3', 1, 'POOL QF 3', p(1), 2, null, p(6), 0, null, 'complete', 'p1');
  const q4 = mk('PQF4', 1, 'POOL QF 4', p(2), 1, null, p(5), 2, null, 'complete', 'p2');
  const sf1 = mk('PSF1', 2, 'POOL SF 1', q1._w, 2, q1.id, q2._w, 1, q2.id, 'complete', 'p1');
  const sf2 = mk('PSF2', 2, 'POOL SF 2', q3._w, 2, q3.id, q4._w, 1, q4.id, 'complete', 'p1');
  const wf = mk('PWF', 3, 'POOL WINNERS FINAL', sf1._w, 2, sf1.id, sf2._w, 1, sf2.id, 'complete', 'p1');
  // Losers (4 full rounds: LR1 -> LR2 [drops from SF1/SF2!] -> LSF -> LF [drop from WF!])
  const l1a = mk('PLR1A', -1, 'POOL LOSERS R1 A', q1._l, 0, q1.id, q2._l, 2, q2.id, 'complete', 'p2');
  const l1b = mk('PLR1B', -1, 'POOL LOSERS R1 B', q3._l, 1, q3.id, q4._l, 2, q4.id, 'complete', 'p2');
  const l2a = mk('PLR2A', -2, 'POOL LOSERS R2 A', sf2._l, 2, sf2.id, l1a._w, 1, l1a.id, 'complete', 'p1');
  const l2b = mk('PLR2B', -2, 'POOL LOSERS R2 B', sf1._l, 2, sf1.id, l1b._w, 0, l1b.id, 'complete', 'p1');
  const lsf = mk('PLSF', -3, 'POOL LOSERS SEMI', l2a._w, 1, l2a.id, l2b._w, 2, l2b.id, 'complete', 'p2');
  const lf = mk('PLF', -4, 'POOL LOSERS FINAL', wf._l, 1, wf.id, lsf._w, 2, lsf.id, 'active', null);
  return { seeds: seedList.map((s, i) => ({ ...p(i), phaseSeed: i + 1 })), sets: [q1, q2, q3, q4, sf1, sf2, wf, l1a, l1b, l2a, l2b, lsf, lf] };
}

/** Build a realistic Round Robin pool of N players (4, 5, or 6 players!) with complete ordered rounds */
function buildDemoRoundRobinPoolSets(gameId, poolCode, seedList, isComplete = false) {
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const entrants = buildDemoEntrants(g);
  const players = seedList.map((s, i) => ({ ...entrants[(s - 1) % entrants.length], phaseSeed: i + 1 }));
  // Circle-method Round Robin scheduler (handles even & odd N cleanly!)
  const list = [...players];
  if (list.length % 2 === 1) list.push(null); // BYE
  const n = list.length;
  const sets = [];
  let sid = 1;
  for (let r = 0; r < n - 1; r++) {
    for (let i = 0; i < n / 2; i++) {
      const a = list[i];
      const b = list[n - 1 - i];
      if (!a || !b) continue;
      const done = isComplete || r < n - 2;
      const isLive = !isComplete && r === n - 2 && i === 0;
      const aBetter = (a.initialSeed || 99) < (b.initialSeed || 99);
      const winSide = done ? (aBetter ? 'p1' : 'p2') : null;
      sets.push({
        id: `demo-${poolCode}-rr-${sid++}`,
        identifier: `R${r + 1}M${i + 1}`,
        provider: 'demo',
        roundNum: r + 1,
        roundText: `ROUND ${r + 1}`,
        phaseId: 'demo-ph-pools',
        phaseName: `POOL ${poolCode}`,
        phaseGroupId: `pool-${poolCode.toLowerCase()}`,
        bracketType: 'ROUND_ROBIN',
        state: done ? 'complete' : (isLive ? 'active' : 'open'),
        winnerId: winSide === 'p1' ? a.entrantId : (winSide === 'p2' ? b.entrantId : null),
        p1: { ...a, score: done ? (winSide === 'p1' ? 2 : (i % 2)) : (isLive ? 1 : 0) },
        p2: { ...b, score: done ? (winSide === 'p2' ? 2 : (i % 2)) : (isLive ? 1 : 0) }
      });
    }
    list.splice(1, 0, list.pop());
  }
  return { seeds: players, sets };
}

export function getDemoPools(gameId = null, selectedPoolId = null) {
  if (gameId && DEMO_GAME_CONFIGS[gameId]) activeDemoGame = gameId;
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const cfg = DEMO_GAME_CONFIGS[g];

  // Showcase dynamic pool sizes & formats: 8P Double Elim, 6P Round Robin, 5P Round Robin, 4P Round Robin!
  const specs = [
    { id: 'pool-a1', code: 'A1', sub: 'WAVE A · DOUBLE ELIM (8P)', type: 'DOUBLE_ELIMINATION', seeds: [1, 8, 9, 16, 17, 24, 25, 32], complete: false },
    { id: 'pool-a2', code: 'A2', sub: 'WAVE A · ROUND ROBIN (6P)', type: 'ROUND_ROBIN', seeds: [2, 7, 10, 15, 18, 23], complete: true },
    { id: 'pool-b1', code: 'B1', sub: 'WAVE B · ROUND ROBIN (5P)', type: 'ROUND_ROBIN', seeds: [3, 6, 11, 14, 19], complete: false },
    { id: 'pool-b2', code: 'B2', sub: 'WAVE B · ROUND ROBIN (4P)', type: 'ROUND_ROBIN', seeds: [4, 5, 12, 13], complete: true }
  ];

  const pools = [];
  const trees = new Map();
  for (const sp of specs) {
    const raw = sp.type === 'ROUND_ROBIN'
      ? buildDemoRoundRobinPoolSets(g, sp.code, sp.seeds, sp.complete)
      : buildDemo8PlayerPoolSets(g, sp.code, sp.seeds);
    const built = summarizePoolFromSeedsAndSets({
      poolId: sp.id,
      poolName: `POOL ${sp.code}`,
      subtitle: sp.sub,
      bracketType: sp.type,
      seeds: raw.seeds,
      sets: raw.sets,
      advanceWinners: sp.type === 'ROUND_ROBIN' ? 2 : 1,
      advanceLosers: sp.type === 'ROUND_ROBIN' ? 0 : 1
    });
    pools.push(built.pool);
    trees.set(sp.id, built.poolTreeData);
  }

  const activePool = (selectedPoolId && pools.find(p => p.id === String(selectedPoolId))) || pools[0];
  return {
    provider: 'demo',
    gameId: g,
    tournamentName: 'FGC OPEN CHAMPIONSHIP',
    eventName: `${cfg.eventName} · Pools Stage (64 Entrants)`,
    phases: annotatePhaseRoles(DEMO_PHASES.map(p => ({ ...p, bracketType: 'DOUBLE_ELIMINATION', groupCount: p.id === 'demo-ph-pools' ? 4 : 1 }))),
    selectedPhaseId: 'demo-ph-pools',
    selectedPhaseName: 'Pools Stage',
    pools,
    poolTreePoolId: activePool.id,
    poolTreeTitle: `${activePool.name} — ${activePool.subtitle}`,
    poolTreeData: trees.get(activePool.id)
  };
}

export function getDemoPoolTreeData(gameId = null, poolId = 'pool-a1') {
  const data = getDemoPools(gameId, poolId);
  return {
    provider: 'demo',
    poolTreePoolId: data.poolTreePoolId,
    poolTreeTitle: data.poolTreeTitle,
    poolTreeData: data.poolTreeData
  };
}

export function getDemoPoolTree(gameId = null) {
  if (gameId && DEMO_GAME_CONFIGS[gameId]) activeDemoGame = gameId;
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const { byId } = getDemoEntrantMap(g);
  const mkP = (id, score) => {
    const p = byId[id];
    return { name: p.name, sponsor: p.sponsor, flag: p.flag, region: p.region || '', seed: String(p.initialSeed || ''), character: p.character || '', avatar: '', handle: p.handle || '', score };
  };
  return {
    pqf1: { id: 'pqf1', roundText: 'POOL QF 1', state: 'complete', winnerSide: 'p1', p1: mkP('d1', 2), p2: mkP('d13', 0) },
    pqf2: { id: 'pqf2', roundText: 'POOL QF 2', state: 'complete', winnerSide: 'p1', p1: mkP('d5', 2), p2: mkP('d9', 1) },
    pqf3: { id: 'pqf3', roundText: 'POOL QF 3', state: 'complete', winnerSide: 'p1', p1: mkP('d4', 2), p2: mkP('d14', 0) },
    pqf4: { id: 'pqf4', roundText: 'POOL QF 4', state: 'complete', winnerSide: 'p2', p1: mkP('d8', 1), p2: mkP('d6', 2) },
    psf1: { id: 'psf1', roundText: 'POOL SF 1', state: 'complete', winnerSide: 'p1', p1: mkP('d1', 2), p2: mkP('d5', 1) },
    psf2: { id: 'psf2', roundText: 'POOL SF 2', state: 'complete', winnerSide: 'p1', p1: mkP('d4', 2), p2: mkP('d6', 1) },
    pwf: { id: 'pwf', roundText: 'POOL WINNERS FINAL', state: 'active', winnerSide: null, p1: mkP('d1', 1), p2: mkP('d4', 1) },
    plqf1: { id: 'plqf1', roundText: 'POOL LOSERS R1 A', state: 'complete', winnerSide: 'p1', p1: mkP('d9', 2), p2: mkP('d13', 0) },
    plqf2: { id: 'plqf2', roundText: 'POOL LOSERS R1 B', state: 'complete', winnerSide: 'p1', p1: mkP('d8', 2), p2: mkP('d14', 1) },
    plsf: { id: 'plsf', roundText: 'POOL LOSERS SEMI', state: 'complete', winnerSide: 'p1', p1: mkP('d5', 2), p2: mkP('d8', 1) },
    plf: { id: 'plf', roundText: 'POOL LOSERS FINAL', state: 'active', winnerSide: null, p1: mkP('d6', 1), p2: mkP('d5', 2) }
  };
}

export function getDemoStandingsRows(gameId = null, limit = 64) {
  if (gameId && DEMO_GAME_CONFIGS[gameId]) activeDemoGame = gameId;
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const entrants = buildDemoEntrants(g);
  const maxN = Math.max(8, Math.min(64, Number(limit || 64)));
  const placeForIdx = (idx) => {
    if (idx === 0) return 1;
    if (idx === 1) return 2;
    if (idx === 2) return 3;
    if (idx === 3) return 4;
    if (idx < 6) return 5;
    if (idx < 8) return 7;
    if (idx < 12) return 9;
    if (idx < 16) return 13;
    if (idx < 24) return 17;
    if (idx < 32) return 25;
    if (idx < 48) return 33;
    return 49;
  };
  const wlForIdx = (idx) => {
    if (idx === 0) return [6, 0, 'winners'];
    if (idx === 1) return [5, 1, 'winners'];
    if (idx === 2) return [5, 1, 'losers'];
    if (idx === 3) return [4, 1, 'losers'];
    if (idx < 6) return [4, 2, 'out'];
    if (idx < 8) return [3, 2, 'out'];
    if (idx < 12) return [3, 2, 'out'];
    if (idx < 16) return [2, 2, 'out'];
    if (idx < 24) return [2, 2, 'out'];
    if (idx < 32) return [1, 2, 'out'];
    if (idx < 48) return [1, 2, 'out'];
    return [0, 2, 'out'];
  };
  return entrants.slice(0, maxN).map((p, idx) => {
    const [wins, losses, status] = wlForIdx(idx);
    return {
      entrantId: p.entrantId,
      place: placeForIdx(idx),
      name: p.name,
      sponsor: p.sponsor,
      flag: p.flag,
      region: p.region || '',
      seed: p.initialSeed,
      wins,
      losses,
      record: `${wins}-${losses}`,
      status,
      character: p.character || ''
    };
  });
}

export function getDemoTop16(gameId = null) {
  return getDemoStandingsRows(gameId, 64);
}

/**
 * Generates an unlimited-size realistic Demo Tournament Roster (16, 32, 64, 128, 256, 512+ entrants)
 * with unique stable entrantIds, seeds, flags, pool assignments & live statuses.
 */
export function getDemoEntrantsRoster(gameId = null, count = 64) {
  if (gameId && DEMO_GAME_CONFIGS[gameId]) activeDemoGame = gameId;
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const cfg = DEMO_GAME_CONFIGS[g];
  const targetCount = Math.max(8, Math.min(1024, Number(count || 64)));
  const base64 = buildDemoEntrants(g);
  const poolSize = targetCount <= 16 ? 4 : targetCount <= 32 ? 8 : 16;
  const poolCount = Math.max(2, Math.ceil(targetCount / poolSize));
  const poolNameForIdx = (idx) => {
    const wave = String.fromCharCode(65 + Math.floor(idx / 4) % 26);
    const num = (idx % 4) + 1;
    return `POOL ${wave}${num}`;
  };

  const entrants = [];
  for (let i = 0; i < targetCount; i++) {
    const seedNum = i + 1;
    const poolIdx = i % poolCount;
    const pName = poolNameForIdx(poolIdx);
    const pId = `demo-pool-${poolIdx + 1}`;
    const st = seedNum <= 4 ? 'winners' : seedNum <= 8 ? 'losers' : seedNum <= Math.min(32, Math.ceil(targetCount / 2)) ? 'active' : 'eliminated';
    const wins = st === 'winners' ? 4 : st === 'losers' ? 3 : st === 'active' ? 1 : 0;
    const losses = st === 'winners' ? 0 : st === 'losers' ? 1 : st === 'active' ? 1 : 2;

    if (i < base64.length) {
      const b = base64[i];
      entrants.push({
        entrantId: b.entrantId,
        name: b.name,
        sponsor: b.sponsor || '',
        flag: b.flag || '',
        region: b.region || '',
        avatar: '',
        pronouns: b.pronouns || '',
        handle: b.handle || '',
        seed: seedNum,
        initialSeed: seedNum,
        phaseSeed: seedNum,
        poolId: pId,
        poolName: pName,
        phaseName: 'Pools Stage',
        placement: seedNum <= 8 ? seedNum : null,
        isPlacementFinal: false,
        wins,
        losses,
        record: `${wins}-${losses}`,
        status: st,
        character: b.character || ''
      });
    } else {
      const prof = DEMO_EXTRA_PROFILES[(i - base64.length) % DEMO_EXTRA_PROFILES.length];
      const suffix = Math.floor((i - base64.length) / DEMO_EXTRA_PROFILES.length) + 2;
      const cleanName = `${prof[0]}_${suffix}`;
      entrants.push({
        entrantId: `d${seedNum}`,
        name: cleanName,
        sponsor: prof[1],
        flag: prof[2],
        region: prof[3],
        avatar: '',
        pronouns: DEMO_PRONOUNS_CYCLE[i % DEMO_PRONOUNS_CYCLE.length],
        handle: `@${cleanName.toLowerCase()}`,
        seed: seedNum,
        initialSeed: seedNum,
        phaseSeed: seedNum,
        poolId: pId,
        poolName: pName,
        phaseName: 'Pools Stage',
        placement: null,
        isPlacementFinal: false,
        wins,
        losses,
        record: `${wins}-${losses}`,
        status: st,
        character: cfg.chars[i % cfg.chars.length]
      });
    }
  }

  return {
    provider: 'demo',
    gameId: g,
    gameName: cfg.name,
    tournamentName: 'FGC OPEN CHAMPIONSHIP',
    eventName: `${cfg.eventName} · ${targetCount} Entrants`,
    entrantsCount: entrants.length,
    lifecycle: {
      state: 'pools_live',
      label: 'POOLS IN PROGRESS',
      standingsStatus: 'provisional',
      isProvisional: true
    },
    entrants
  };
}

export function getDemoSyncedSnapshot(gameId = null, count = 64) {
  const g = resolveDemoGameId(gameId || activeDemoGame);
  const base = getDemoTournament(g);
  const bk8 = getDemoBracket(g, 8);
  const bk16 = getDemoBracket(g, 16);
  const bk32 = getDemoBracket(g, 32);
  const bk64 = getDemoBracket(g, 64);
  const poolsInfo = getDemoPools(g);
  const treesByPoolId = {};
  for (const p of (poolsInfo.pools || [])) {
    try {
      treesByPoolId[p.id] = getDemoPoolTreeData(g, p.id);
    } catch { }
  }
  const standingsInfo = getDemoStandings(g);
  const standingsRows = getDemoStandingsRows(g, 64);
  const rosterInfo = getDemoEntrantsRoster(g, count);
  const firstPool = (poolsInfo.pools || [])[0] || null;

  const snap = {
    ...base,
    syncedAt: Date.now(),
    selectedEventName: base.events?.[0]?.name || `${DEMO_GAME_CONFIGS[g]?.name || g} Singles`,
    entrantsCount: rosterInfo.entrantsCount || 64,
    entrants: rosterInfo.entrants || [],
    lifecycle: {
      state: 'finals_live',
      label: 'FINALS LIVE (DEMO)',
      standingsStatus: 'provisional',
      isProvisional: true,
      excludedSidePhases: []
    },
    bracket: {
      cut: 8,
      selectedPhaseId: bk8.selectedPhaseId || '',
      selectedPhaseName: bk8.selectedPhaseName || 'Top 8 Finals',
      slots: bk8.slots || {},
      bracketTree: bk8.bracketTree || null,
      byCut: {
        8: {
          cut: 8,
          selectedPhaseId: bk8.selectedPhaseId || '',
          selectedPhaseName: bk8.selectedPhaseName || 'Top 8 Finals',
          slots: bk8.slots || {},
          bracketTree: bk8.bracketTree || null
        },
        16: {
          cut: 16,
          selectedPhaseId: bk16.selectedPhaseId || '',
          selectedPhaseName: bk16.selectedPhaseName || 'Top 16',
          slots: bk16.slots || bk8.slots || {},
          bracketTree: bk16.bracketTree || null
        },
        32: {
          cut: 32,
          selectedPhaseId: bk32.selectedPhaseId || '',
          selectedPhaseName: bk32.selectedPhaseName || 'Top 32',
          slots: bk32.slots || bk8.slots || {},
          bracketTree: bk32.bracketTree || null
        },
        64: {
          cut: 64,
          selectedPhaseId: bk64.selectedPhaseId || '',
          selectedPhaseName: bk64.selectedPhaseName || 'Top 64',
          slots: bk64.slots || bk8.slots || {},
          bracketTree: bk64.bracketTree || null
        }
      }
    },
    pools: {
      selectedPhaseId: poolsInfo.selectedPhaseId || '',
      selectedPhaseName: poolsInfo.selectedPhaseName || 'Pools Stage',
      formatLabel: 'DOUBLE ELIMINATION',
      list: poolsInfo.pools || [],
      poolTreePoolId: poolsInfo.poolTreePoolId || firstPool?.id || '',
      poolTreeTitle: poolsInfo.poolTreeTitle || (firstPool ? `${firstPool.name} — POOLS` : ''),
      poolTreeData: (firstPool && treesByPoolId[firstPool.id]) || poolsInfo.poolTreeData || null,
      treesByPoolId
    },
    standings: {
      isCompleted: false,
      standingsStatus: 'provisional',
      placements: standingsInfo.placements || [],
      rows: standingsRows || []
    }
  };
  snap.capabilities = computeTournamentCapabilities({
    entrantsCount: snap.entrantsCount,
    phases: snap.phases,
    bracket: snap.bracket,
    pools: snap.pools,
    standings: snap.standings,
    entrants: snap.entrants,
    sets: snap.sets,
    streamQueue: snap.streamQueue
  });
  return snap;
}
