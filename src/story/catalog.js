// The ninety chapters of Śrīmad-Bhāgavatam Canto 10 as the story's spine:
// titles, places, modes and summaries (src/story/catalog_data.js, written by
// the story transpiler), and the chapter, vignette and ending scripts.

const DATA = import.meta.glob('./catalog_data.js', { eager: true });
const CHAPTER_FILES = import.meta.glob('./chapters/ch*.js');
const VIGNETTE_FILES = import.meta.glob('./vignettes/*.js');
const ENDING_FILE = import.meta.glob('./ending.js');

const data = Object.values(DATA)[0] ?? {};
const RAW = data.CHAPTERS ?? data.default?.CHAPTERS ?? data.default ?? {};

/** chapter number -> { title, place, mode, summary } */
export const CHAPTERS = {};
for (const [k, v] of Object.entries(RAW)) CHAPTERS[Number(k)] = v;

export function title(n) { return CHAPTERS[n]?.title ?? `Chapter ${n}`; }

const chapterPath = (n) => `./chapters/ch${String(n).padStart(2, '0')}.js`;
export function hasChapter(n) { return chapterPath(n) in CHAPTER_FILES; }

/** The module of chapter n ({ default: class, INFO }), or null. */
export async function chapterModule(n) {
  const f = CHAPTER_FILES[chapterPath(n)];
  return f ? f() : null;
}

/** Static info about a chapter, merged with the script's own INFO. */
export async function chapterInfo(n) {
  const info = { ...(CHAPTERS[n] ?? {}), n, url: `https://vedabase.io/en/library/sb/10/${n}/` };
  try {
    const m = await chapterModule(n);
    if (m?.INFO) Object.assign(info, m.INFO);
  } catch (e) { console.warn('chapter', n, e); }
  return info;
}

/** The source text of chapter n's script (to see whom it calls for, ahead of time). */
export async function chapterRaw(n) {
  const m = await chapterModule(n);
  return m?.default ? String(m.default) : null;
}

/** The rigs a script's source calls for. */
export function castOf(src) {
  return [...new Set([...String(src ?? '').matchAll(/actor\(\s*["'`]([a-z_0-9]+)["'`]/g)].map((m) => m[1]))];
}

export function chapterInfoSync(n) {
  return { ...(CHAPTERS[n] ?? {}), n, url: `https://vedabase.io/en/library/sb/10/${n}/` };
}

// ---------------------------------------------------------------- vignettes

const vName = (p) => p.replace(/^\.\/vignettes\//, '').replace(/\.js$/, '');
export const VIGNETTE_NAMES = Object.keys(VIGNETTE_FILES).map(vName).filter((n) => n !== 'index' && !n.startsWith('_'));
const metaCache = new Map();

export async function vignetteModule(name) {
  const f = VIGNETTE_FILES[`./vignettes/${name}.js`];
  return f ? f() : null;
}

let indexMetas = null;
async function metasOfIndex() {
  if (indexMetas) return indexMetas;
  indexMetas = {};
  const idx = VIGNETTE_FILES['./vignettes/index.js'];
  if (idx) { try { indexMetas = (await idx()).METAS ?? {}; } catch { /* none */ } }
  return indexMetas;
}

export async function vignetteMeta(name) {
  if (metaCache.has(name)) return metaCache.get(name);
  const im = await metasOfIndex();
  if (im[name]) { metaCache.set(name, im[name]); return im[name]; }
  let m = {};
  try { m = (await vignetteModule(name))?.META ?? {}; } catch (e) { console.warn('vignette', name, e); }
  metaCache.set(name, m);
  return m;
}

/** The vignette list, in the order the index gives if there is one. */
export async function vignetteIndex() {
  const idx = VIGNETTE_FILES['./vignettes/index.js'];
  if (idx) {
    try {
      const m = await idx();
      const list = m.LIST ?? m.default ?? m.VIGNETTES;
      if (Array.isArray(list)) return list;
    } catch (e) { console.warn('vignette index', e); }
  }
  return VIGNETTE_NAMES;
}

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Vignettes that fit this point in the story; unseen ones first. */
export async function eligibleVignettes(chapter, era, seen = []) {
  const fresh = [], again = [];
  for (const name of await vignetteIndex()) {
    const m = await vignetteMeta(name);
    if (!m || !Object.keys(m).length) continue;
    const eras = m.era ?? [];
    if (eras.length && !eras.includes(era)) continue;
    if (chapter < (m.from ?? 0) || chapter > (m.to ?? 999)) continue;
    if (seen.includes(name)) { if (m.repeat) again.push(name); } else fresh.push(name);
  }
  return [...shuffle(fresh), ...shuffle(again)];
}

export async function endingModule() {
  const f = ENDING_FILE['./ending.js'];
  return f ? f() : null;
}
