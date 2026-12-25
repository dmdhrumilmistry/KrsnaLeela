// Who speaks with which voice, what words a line's recording says, and what
// the recording is called. Shared by the game (src/audio/voice.js) and by
// scripts/voices (which makes the recordings), so both agree on every name.
// Pure JavaScript: no imports, runs in Node and in the browser.

// The voice for each rig (src/story/figure.js RIGS). The voices themselves
// (blend, speed, pitch, treatment) are cast in scripts/voices/cast.py.
const RIG_VOICE = {
  krsna_baby: 'krsna_baby', krsna: 'krsna', krsna_prince: 'krsna_prince',
  balarama: 'balarama', balarama_prince: 'balarama_prince',
  yasoda: 'yasoda', rohini: 'rohini', nanda: 'nanda',
  sridama: 'sridama', subala: 'subala', stoka: 'stoka',
  gopi_a: 'lalita', gopi_b: 'visakha', gopi_c: 'gopi', gopi_elder: 'gopi_elder', gopa_elder: 'gopa_elder',
  player_gopa: 'player_gopa', player_gopi: 'player_gopi',
  akrura: 'akrura', arjuna: 'arjuna', brahma: 'brahma', brahmana: 'brahmana', demigod: 'demigod', devaki: 'devaki',
  draupadi: 'draupadi', garga: 'garga', indra: 'indra', jambavan: 'jambavan', jarasandha: 'jarasandha', kamsa: 'kamsa',
  king: 'king', mustika: 'wrestler', chanura: 'wrestler', narada: 'narada', putana: 'putana', pralamba: 'demon',
  rukmini: 'rukmini', sankhacuda: 'demon', satyabhama: 'satyabhama', sisupala: 'sisupala', soldier: 'soldier',
  sudama: 'sudama', uddhava: 'uddhava', vasudeva: 'vasudeva', durga: 'durga', naga_wife: 'naga_wife', siva: 'siva',
  vyomasura: 'demon',
  kaliya: 'kaliya', bakasura: 'demon', aghasura_head: 'demon', dhenuka: 'demon', arista: 'demon', kesi: 'demon',
  vatsasura: 'demon', trnavarta: 'demon', kuvalayapida: 'demon', garuda: 'demigod', airavata: 'demigod', hamsa: 'demigod',
  surabhi: 'surabhi',
};
// Speakers named by a string that is not a rig (or a figure renamed with opts.name).
const NAME_VOICE = {
  'Rādhā': 'radha', 'Rādhārāṇī': 'radha', 'Śrīmatī Rādhārāṇī': 'radha', 'Lalitā': 'lalita', 'Viśākhā': 'visakha',
  'Kṛṣṇa': 'krsna', 'Balarāma': 'balarama', 'Yaśodā': 'yasoda', 'Nanda': 'nanda', 'Nanda Mahārāja': 'nanda',
  'Kaṁsa': 'kamsa', 'King Kaṁsa': 'kamsa', 'Nārada': 'narada', 'Nārada Muni': 'narada', 'Brahmā': 'brahma', 'Lord Brahmā': 'brahma',
  'Indra': 'indra', 'Voice from the sky': 'sky', 'A voice from the sky': 'sky', 'The voice': 'sky', 'Yogamāyā': 'durga', 'Durgā': 'durga',
  'Śukadeva': 'sukadeva', 'Śukadeva Gosvāmī': 'sukadeva', 'Parīkṣit': 'pariksit', 'King Parīkṣit': 'pariksit',
  'Kubjā': 'kubja', 'Trivakrā': 'kubja', 'Sudāmā': 'sudama', 'Uddhava': 'uddhava', 'Akrūra': 'akrura',
  'Gopīs': 'gopi', 'The gopīs': 'gopi', 'Gopī': 'gopi', 'Gopas': 'sridama', 'The cowherd boys': 'sridama', 'Boys': 'sridama',
  'Villager': 'gopa_elder', 'Elder': 'gopa_elder', 'Elder gopa': 'gopa_elder', 'Elder gopī': 'gopi_elder', 'Old gopī': 'gopi_elder',
  'Kāliya': 'kaliya', 'Nāga-patnī': 'naga_wife', 'Nāga wives': 'naga_wife', 'Pūtanā': 'putana', 'Garga Muni': 'garga', 'Garga': 'garga',
  'Washerman': 'soldier', 'Guard': 'soldier', 'Guards': 'soldier', 'Brāhmaṇa': 'brahmana', 'Sage': 'brahmana',
};
// Elders call the child "child", friends call them "sakhā" or "sakhī".
const ELDERS = new Set(['narrator', 'yasoda', 'rohini', 'nanda', 'gopi_elder', 'gopa_elder', 'garga', 'narada', 'brahmana', 'akrura',
  'vasudeva', 'devaki', 'brahma', 'siva', 'sukadeva', 'uddhava', 'sudama', 'king', 'surabhi', 'sky', 'jambavan']);

/** The base voice of a speaker: its rig id (or a non-rig string) and the name it goes by. '' is the narrator. */
export function voiceOf(rig = '', name = '') {
  if (!rig && !name) return 'narrator';
  if (name && NAME_VOICE[name] && !RIG_VOICE[rig]) return NAME_VOICE[name];
  if (RIG_VOICE[rig]) return RIG_VOICE[rig];
  const base = Object.keys(RIG_VOICE).sort((a, b) => b.length - a.length).find((k) => rig.startsWith(k));
  if (base) return RIG_VOICE[base];
  if (NAME_VOICE[rig]) return NAME_VOICE[rig];
  if (NAME_VOICE[name]) return NAME_VOICE[name];
  return /asura|demon|rakshasa/i.test(rig + name) ? 'demon' : /gop[iī]|woman|lady|queen|mother|wife/i.test(rig + name) ? 'gopi' : 'gopa_elder';
}

/** A line's words with the markup gone and the dashes made plain. */
export function plain(text) {
  return String(text ?? '')
    .normalize('NFC')
    .replace(/\[\/?[a-z]+(=[^\]]*)?\]/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[\u2013\u2014]/g, ' - ')
    .replace(/[“”«»]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const VOCATIVE_BEFORE = /(^|[,;:.!?…\-"(]\s*)$/;
const VOCATIVE_AFTER = /^\s*([,;:.!?…\-")]|$)/;

/**
 * The words the recording says. `raw` is the line as the script wrote it
 * (with its {placeholders}); `voice` who says it; `gopi` whether the player
 * is a gopī; `pname` the player's name, if it has crept into the raw text.
 * The player's chosen name cannot be recorded, so it is said as a gentle
 * vocative ("sakhā", "sakhī", or "child" from an elder) or, in the third
 * person, as "the little gopa" / "the little gopī".
 */
export function spoken(raw, voice, gopi = false, pname = '') {
  let t = String(raw ?? '');
  if (pname && pname.length > 1 && !/^Sakh[āī]$/.test(pname)) t = t.split(pname).join('{name}');
  const G = (a, b) => (gopi ? b : a);
  t = t.replaceAll('{sakha}', G('sakhā', 'sakhī')).replaceAll('{friend}', 'friend').replaceAll('{boy}', G('boy', 'girl'))
    .replaceAll('{son}', G('son', 'daughter')).replaceAll('{he}', G('he', 'she')).replaceAll('{his}', G('his', 'her')).replaceAll('{him}', G('him', 'her'));
  const voc = ELDERS.has(voice) ? 'child' : G('sakhā', 'sakhī');
  const third = G('the little gopa', 'the little gopī');
  let out = '', i = 0;
  for (;;) {
    const j = t.indexOf('{name}', i);
    if (j < 0) { out += t.slice(i); break; }
    const before = out + t.slice(i, j), after = t.slice(j + 6);
    let w;
    if (/^'s\b/.test(after) || /^’s\b/.test(after)) w = third;
    else if (VOCATIVE_BEFORE.test(before) && VOCATIVE_AFTER.test(after)) w = voc;
    else w = third;
    // Capital at the head of a sentence.
    if (/(^|[.!?…]\s+|^["(]\s*)$/.test(before)) w = w[0].toUpperCase() + w.slice(1);
    out = before + w;
    i = j + 6;
  }
  return plain(out);
}

/** The name of a line's recording: a hash of the voice and the words. */
export function lineId(voice, words) {
  let a = 0x811c9dc5, b = 0x1b873593;
  const s = voice + '|' + words.toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, ' ').replace(/\s+/g, ' ').trim();
  for (const c of s) { const k = c.codePointAt(0); a = Math.imul(a ^ k, 0x01000193); b = Math.imul(b ^ k, 0x5bd1e995); b ^= b >>> 15; }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}

/** The voice a kind of line is said in: narration, a thought, or speech. */
export function voiceFor(kind, rig, name) {
  if (kind === 'narrate' || kind === 'caption' || kind === 'card') return 'narrator';
  const v = voiceOf(rig, name);
  return kind === 'think' ? v + '~think' : v;
}
