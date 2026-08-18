import { Color } from 'three';
import type { TimeOfDay } from '../data/levels';

/**
 * One palette for the whole game, pulled towards Indian miniature painting:
 * saturated earths, marigold and saffron against peacock green and river blue,
 * with gold reserved for anything divine.
 */
export const PALETTE = {
  ink: 0x23150c,
  parchment: 0xf4e4c8,
  saffron: 0xe8952f,
  marigold: 0xf2c14e,
  peacock: 0x147a7a,
  peacockDark: 0x0c4a4a,
  yamuna: 0x123b5c,
  yamunaShallow: 0x2f7d8c,
  poison: 0x2a1b3d,
  lotus: 0xe0708f,
  night: 0x0d0a14,
  sandstone: 0xc99a63,
  earth: 0x6b4a2f,
  leaf: 0x3f6b34,
  leafDark: 0x24421f,
  grass: 0x6d8a3a,
  gold: 0xffd27a,
  krsnaSkin: 0x3c5a8c,
  cow: 0xe8dcc4,
  fire: 0xff7a26,
  ember: 0xffd166,
  smoke: 0x2b2620,
} as const;

export interface SkyMood {
  /** Zenith colour. */
  top: Color;
  /** Horizon colour. */
  bottom: Color;
  sun: Color;
  /** Direction the sunlight travels from, normalised on construction. */
  sunAzimuth: number;
  sunElevation: number;
  sunIntensity: number;
  ambient: Color;
  ambientIntensity: number;
  fog: Color;
  fogDensity: number;
}

function mood(o: {
  top: number;
  bottom: number;
  sun: number;
  sunAzimuth: number;
  sunElevation: number;
  sunIntensity: number;
  ambient: number;
  ambientIntensity: number;
  fog: number;
  fogDensity: number;
}): SkyMood {
  return {
    top: new Color(o.top),
    bottom: new Color(o.bottom),
    sun: new Color(o.sun),
    sunAzimuth: o.sunAzimuth,
    sunElevation: o.sunElevation,
    sunIntensity: o.sunIntensity,
    ambient: new Color(o.ambient),
    ambientIntensity: o.ambientIntensity,
    fog: new Color(o.fog),
    fogDensity: o.fogDensity,
  };
}

/** Lighting and sky per time of day, so a level only has to name an hour. */
export const MOODS: Readonly<Record<TimeOfDay, SkyMood>> = {
  dawn: mood({
    top: 0x2e4a7a, bottom: 0xf0a868, sun: 0xffd0a0,
    sunAzimuth: 1.9, sunElevation: 0.14, sunIntensity: 2.1,
    ambient: 0x5a6b8c, ambientIntensity: 0.6,
    fog: 0xd9a878, fogDensity: 0.012,
  }),
  morning: mood({
    top: 0x3f7fc4, bottom: 0xbfe0ee, sun: 0xfff2d8,
    sunAzimuth: 1.1, sunElevation: 0.62, sunIntensity: 3.0,
    ambient: 0x8fb6d6, ambientIntensity: 0.75,
    fog: 0xbfe0ee, fogDensity: 0.006,
  }),
  noon: mood({
    top: 0x2f6fb8, bottom: 0xcfe8f2, sun: 0xffffff,
    sunAzimuth: 0.4, sunElevation: 1.25, sunIntensity: 3.4,
    ambient: 0x9fc4dd, ambientIntensity: 0.8,
    fog: 0xcfe8f2, fogDensity: 0.004,
  }),
  dusk: mood({
    top: 0x2a2350, bottom: 0xe8763f, sun: 0xffb066,
    sunAzimuth: 4.3, sunElevation: 0.1, sunIntensity: 2.4,
    ambient: 0x6b5478, ambientIntensity: 0.55,
    fog: 0xc9713f, fogDensity: 0.014,
  }),
  night: mood({
    top: 0x070512, bottom: 0x1b1832, sun: 0xaebcf0,
    sunAzimuth: 2.6, sunElevation: 0.85, sunIntensity: 0.5,
    ambient: 0x2c3358, ambientIntensity: 0.35,
    fog: 0x100d1e, fogDensity: 0.02,
  }),
};
