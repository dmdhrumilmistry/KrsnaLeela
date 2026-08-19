import { Color } from 'three';
import type { TimeOfDay } from '../data/levels';

/**
 * Comic palette.
 *
 * Muted, chalky, low-saturation fills with the contrast carried by ink lines
 * rather than by colour. That is the whole trick of this art style: if the fills
 * fight each other the line work stops reading, so everything here sits in a
 * narrow value band and the black outline does the separating.
 *
 * Each fill has a matching `-Shade` used as the second cel band. Shades are not
 * simply darker: they shift towards blue-violet, the way a real shadow picks up
 * skylight, which keeps two flat tones from looking like a brightness slider.
 */
export const PALETTE = {
  /* ---- ink and paper ---- */
  ink: 0x2b2b33,
  inkSoft: 0x4a4a57,
  paper: 0xf2efe6,

  /* ---- sky ---- */
  sky: 0x7fc8c8,
  skyDeep: 0x5fb0b4,
  cloud: 0xeef6f4,
  cloudShade: 0xc9e2df,

  /* ---- ground and stone ---- */
  grass: 0x8fb268,
  grassShade: 0x627f4a,
  grassDry: 0xc2bd77,
  grassDryShade: 0x94904f,
  earth: 0xb9a179,
  earthShade: 0x8d7757,
  stone: 0xd8d5cb,
  stoneShade: 0xa8a8a4,
  /** Mud-brick and dressed stone: hut walls, plinths, wells. */
  sandstone: 0xd9bb92,
  sandstoneShade: 0xac8e69,
  /** Bleached cloth, bone and pale bark. */
  parchment: 0xeee4d2,
  parchmentShade: 0xc3b7a2,
  road: 0x9aa8a8,
  roadShade: 0x74838a,

  /* ---- vegetation ---- */
  leaf: 0x6fa05c,
  leafShade: 0x4a7345,
  leafDark: 0x4e7a4a,
  leafDarkShade: 0x36583a,
  trunk: 0x8a7a63,
  trunkShade: 0x655843,

  /* ---- water ---- */
  water: 0x6fb2bd,
  waterShade: 0x4d8b9c,
  waterDeep: 0x3d7385,
  poison: 0x6a5a80,
  poisonShade: 0x483d5c,

  /* ---- characters ---- */
  krsnaSkin: 0x8fb4d8,
  krsnaSkinShade: 0x6a8cb4,
  skin: 0xe8c4a0,
  skinShade: 0xc49a78,
  hair: 0x2f2f3a,
  hairShade: 0x1e1e28,
  cow: 0xefe9dc,
  cowShade: 0xc7c0b2,

  /* ---- cloth accents ---- */
  saffron: 0xe8a04c,
  saffronShade: 0xbd7a33,
  marigold: 0xf0c65e,
  marigoldShade: 0xc79c40,
  peacock: 0x4a9e9e,
  peacockShade: 0x357476,
  lotus: 0xe490a4,
  lotusShade: 0xba6a80,
  crimson: 0xc4576b,
  crimsonShade: 0x94404f,
  indigo: 0x5a6aa0,
  indigoShade: 0x404d7a,
  gold: 0xf2d27a,
  goldShade: 0xc9a755,

  /* ---- fire and light ---- */
  fire: 0xf5893f,
  fireShade: 0xd4602a,
  ember: 0xf7cf6a,
  night: 0x2a3350,
  nightShade: 0x1b2138,
} as const;

/** Every fill paired with the shade the second cel band uses. */
export const SHADES: Readonly<Record<number, number>> = {
  [PALETTE.grass]: PALETTE.grassShade,
  [PALETTE.grassDry]: PALETTE.grassDryShade,
  [PALETTE.earth]: PALETTE.earthShade,
  [PALETTE.stone]: PALETTE.stoneShade,
  [PALETTE.sandstone]: PALETTE.sandstoneShade,
  [PALETTE.parchment]: PALETTE.parchmentShade,
  [PALETTE.road]: PALETTE.roadShade,
  [PALETTE.leaf]: PALETTE.leafShade,
  [PALETTE.leafDark]: PALETTE.leafDarkShade,
  [PALETTE.trunk]: PALETTE.trunkShade,
  [PALETTE.water]: PALETTE.waterShade,
  [PALETTE.poison]: PALETTE.poisonShade,
  [PALETTE.krsnaSkin]: PALETTE.krsnaSkinShade,
  [PALETTE.skin]: PALETTE.skinShade,
  [PALETTE.hair]: PALETTE.hairShade,
  [PALETTE.cow]: PALETTE.cowShade,
  [PALETTE.saffron]: PALETTE.saffronShade,
  [PALETTE.marigold]: PALETTE.marigoldShade,
  [PALETTE.peacock]: PALETTE.peacockShade,
  [PALETTE.lotus]: PALETTE.lotusShade,
  [PALETTE.crimson]: PALETTE.crimsonShade,
  [PALETTE.indigo]: PALETTE.indigoShade,
  [PALETTE.gold]: PALETTE.goldShade,
  [PALETTE.fire]: PALETTE.fireShade,
  [PALETTE.cloud]: PALETTE.cloudShade,
};

/**
 * A comic sky is painted, not simulated, so each hour is authored rather than
 * derived from a sun elevation. The sun still moves -- it drives which side of
 * everything is in shade -- but the sky itself is flat colour and cloud shapes.
 */
export interface SkyMood {
  /** Flat colour at the zenith and at the horizon. */
  zenith: number;
  horizon: number;
  cloud: number;
  cloudShade: number;
  /** How much of the sky is cloud, 0..1. */
  cloudCover: number;
  /** Degrees above the horizon, and around the compass. */
  sunElevation: number;
  sunAzimuth: number;
  sunColour: number;
  sunIntensity: number;
  /** Flat fill, standing in for skylight. */
  ambientColour: number;
  ambientIntensity: number;
  /** Ink lines lift towards this in the distance so far geometry reads softer. */
  fogColour: number;
  fogDensity: number;
  exposure: number;
}

export const MOODS: Readonly<Record<TimeOfDay, SkyMood>> = {
  dawn: {
    zenith: 0x74a8c8, horizon: 0xefbc8c, cloud: 0xfae0c8, cloudShade: 0xd4a68c,
    cloudCover: 0.58, sunElevation: 8, sunAzimuth: 100,
    sunColour: 0xffd9b0, sunIntensity: 2.1,
    ambientColour: 0x9fb0cc, ambientIntensity: 0.75,
    fogColour: 0xdcc4ad, fogDensity: 0.0055, exposure: 1.0,
  },
  morning: {
    zenith: 0x53b4bc, horizon: 0x93d4d0, cloud: 0xf4fbf8, cloudShade: 0xc4dedb,
    cloudCover: 0.55, sunElevation: 34, sunAzimuth: 130,
    sunColour: 0xfff4e2, sunIntensity: 2.3,
    ambientColour: 0xa8cdd4, ambientIntensity: 0.85,
    fogColour: 0xcfe6e4, fogDensity: 0.0032, exposure: 1.0,
  },
  noon: {
    zenith: 0x46b0c0, horizon: 0x9fd8d4, cloud: 0xf8fcfa, cloudShade: 0xcbe6e2,
    cloudCover: 0.46, sunElevation: 68, sunAzimuth: 178,
    sunColour: 0xffffff, sunIntensity: 2.5,
    ambientColour: 0xb2d8dd, ambientIntensity: 0.9,
    fogColour: 0xd8ecea, fogDensity: 0.0024, exposure: 1.0,
  },
  dusk: {
    zenith: 0x5a5f92, horizon: 0xe8956a, cloud: 0xf2c0a0, cloudShade: 0xb87f70,
    cloudCover: 0.62, sunElevation: 5, sunAzimuth: 285,
    sunColour: 0xffa868, sunIntensity: 1.9,
    ambientColour: 0x8a7f9e, ambientIntensity: 0.7,
    fogColour: 0xd39070, fogDensity: 0.0075, exposure: 1.0,
  },
  night: {
    zenith: 0x232c4a, horizon: 0x3c4a70, cloud: 0x4e5c80, cloudShade: 0x333e5e,
    cloudCover: 0.45, sunElevation: 52, sunAzimuth: 300,
    sunColour: 0xaebde8, sunIntensity: 0.85,
    ambientColour: 0x40507e, ambientIntensity: 0.6,
    fogColour: 0x27304e, fogDensity: 0.009, exposure: 1.0,
  },
};

/** Shade for a fill, falling back to a blue-shifted darkening. */
export function shadeOf(colour: number): number {
  const known = SHADES[colour];
  if (known !== undefined) return known;
  const c = new Color(colour);
  // Towards blue-violet rather than towards black: a shadow lit by sky is
  // cooler than its surface, and a straight multiply looks like dirt.
  c.multiplyScalar(0.66);
  c.b = Math.min(1, c.b * 1.16);
  c.r = Math.max(0, c.r * 0.94);
  return c.getHex();
}
