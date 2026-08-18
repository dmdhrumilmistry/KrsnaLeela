/**
 * The nine playable pastimes of v1.
 *
 * Each entry is presentation + framing only; the mechanics live in
 * `src/levels/<Id>.ts`. Keeping the registry data-only lets the hub, the pause
 * menu and the codex all describe a level without importing its scene.
 */
export type LevelId =
  | 'putana'
  | 'trnavarta'
  | 'damodara'
  | 'vatsa-baka'
  | 'aghasura'
  | 'kaliya'
  | 'forest-fire'
  | 'flute-rasa'
  | 'govardhana';

export type TimeOfDay = 'dawn' | 'morning' | 'noon' | 'dusk' | 'night';

export interface LevelDef {
  id: LevelId;
  /** Chapter of the Krsna book this level dramatises. */
  chapter: number;
  title: string;
  /** The one-line hook shown on the level card. */
  tagline: string;
  place: string;
  time: TimeOfDay;
  /** What the player has to actually do, in the imperative. */
  objective: string;
  /** Control hints surfaced on the loading card, in order. */
  verbs: string[];
  /** Position of this level's lamp shrine in the Vrindavan hub, in world units. */
  shrine: readonly [number, number];
  /** Suggested play order; also the order lamps appear in the hub ring. */
  order: number;
}

export const LEVELS: readonly LevelDef[] = [
  {
    id: 'kaliya',
    chapter: 16,
    title: 'Subduing Kaliya',
    tagline: 'The river runs black, and nothing that drinks from it lives.',
    place: 'The Yamuna, Vrindavan',
    time: 'morning',
    objective: 'Draw Kaliya out of his pool, break his coils, and dance upon his hoods until he yields.',
    verbs: ['WASD swim', 'Space surface', 'Hold LMB to grip', 'F flute'],
    shrine: [-42, 18],
    order: 1,
  },
  {
    id: 'trnavarta',
    chapter: 7,
    title: 'The Salvation of Trnavarta',
    tagline: 'A whirlwind swallows the village, and you are inside it.',
    place: 'Gokula',
    time: 'dusk',
    objective: 'Steer clear of the debris while growing heavy enough to drag the whirlwind down.',
    verbs: ['WASD steer', 'Hold LMB to grow heavy'],
    shrine: [12, 40],
    order: 2,
  },
  {
    id: 'putana',
    chapter: 6,
    title: 'Putana Killed',
    tagline: 'A nurse comes smiling to the cradle at night.',
    place: "Nanda's courtyard, Gokula",
    time: 'night',
    objective: 'Hold your grip through her breathing until the poison she carries is spent.',
    verbs: ['Hold LMB on the beat', 'Release off-beat and you fall'],
    shrine: [26, 30],
    order: 3,
  },
  {
    id: 'vatsa-baka',
    chapter: 11,
    title: 'Vatsasura and Bakasura',
    tagline: 'One calf in the herd never answers the flute.',
    place: 'Yamuna pasture, Vrindavan',
    time: 'noon',
    objective: 'Find the false calf among the herd, then split the beak of the crane that comes for you.',
    verbs: ['F flute to reveal', 'E to seize', 'LMB / RMB to pry'],
    shrine: [-18, -34],
    order: 4,
  },
  {
    id: 'damodara',
    chapter: 9,
    title: 'Mother Yasoda Binds Krsna',
    tagline: 'The butter is guarded, and mother is watching.',
    place: "Nanda's household, Gokula",
    time: 'morning',
    objective: 'Empty the butter pots unseen, share the spoils, then outrun the rope — until you choose not to.',
    verbs: ['WASD sneak', 'E to take', 'Shift to run'],
    shrine: [34, 6],
    order: 5,
  },
  {
    id: 'aghasura',
    chapter: 12,
    title: 'The Killing of Aghasura',
    tagline: 'The cave the boys walked into has teeth.',
    place: 'Govardhana foothills',
    time: 'noon',
    objective: 'Get every cowherd boy out of the throat, then swell until the serpent bursts.',
    verbs: ['WASD run', 'Space leap', 'E to call the boys', 'Hold LMB to swell'],
    shrine: [-36, -12],
    order: 6,
  },
  {
    id: 'flute-rasa',
    chapter: 21,
    title: 'The Flute and the Rasa Dance',
    tagline: 'Everything that hears it stops what it was doing.',
    place: 'Kadamba grove, Vrindavan',
    time: 'dusk',
    objective: 'Hold the melody until the grove gathers, then keep the beat as the circle turns.',
    verbs: ['A S D F on the beat', 'Hold for long notes'],
    shrine: [4, -44],
    order: 7,
  },
  {
    id: 'forest-fire',
    chapter: 17,
    title: 'Extinguishing the Forest Fire',
    tagline: 'The Munja thicket is burning from every side at once.',
    place: 'Munja forest, Vrindavan',
    time: 'dusk',
    objective: 'Gather the boys and the cows inside the safe ring, then drink the fire down.',
    verbs: ['WASD run', 'E to gather', 'Hold LMB to inhale'],
    shrine: [44, -22],
    order: 8,
  },
  {
    id: 'govardhana',
    chapter: 24,
    title: 'Lifting Govardhana Hill',
    tagline: 'Indra has taken the insult personally.',
    place: 'Govardhana, Vrindavan',
    time: 'dawn',
    objective: 'Shelter the village, then hold the hill up for seven days of storm.',
    verbs: ['Hold LMB to bear the weight', 'Mouse to tilt', 'Shift to brace'],
    shrine: [0, -58],
    order: 9,
  },
] as const;

const BY_ID = new Map<LevelId, LevelDef>(LEVELS.map((l) => [l.id, l]));

export function getLevel(id: LevelId): LevelDef {
  const def = BY_ID.get(id);
  if (!def) throw new Error(`Unknown level: ${id}`);
  return def;
}

export function isLevelId(value: string): value is LevelId {
  return BY_ID.has(value as LevelId);
}

export const LEVEL_ORDER: readonly LevelId[] = [...LEVELS]
  .sort((a, b) => a.order - b.order)
  .map((l) => l.id);
