import type { Hotspot, SceneDefinition, SceneId, SphericalDeg } from './types';

/**
 * Panorama scene registry — single source of truth for every 360° scene,
 * its camera start position and all hotspots.
 *
 * Angles are in DEGREES. yaw 0 = centre of the source image, +right.
 * pitch 0 = horizon, +up. Calibrate visually with `?debug` in the URL: the
 * viewer then shows the yaw/pitch under the cursor and clicking copies it.
 *
 * Interior links follow the doorways visible in the renders. No floor plan
 * was supplied, so the room selector is the guaranteed fallback.
 */

const asset = (id: SceneId) => ({
  panorama: `/tour/pano/${id}.webp`,
  thumbnail: `/tour/thumb/${id}.webp`,
  placeholder: `/tour/thumb/${id}-placeholder.webp`,
});

const door = (id: string, target: SceneId, label: string, position: SphericalDeg): Hotspot => ({
  id,
  target,
  label,
  position,
  variant: 'doorway',
});

const enterResidence = (position: SphericalDeg): Hotspot => ({
  id: 'enter-residence',
  target: 'foyer',
  label: 'Enter Residence',
  position,
  variant: 'entrance',
});

export const SCENES: Record<SceneId, SceneDefinition> = {
  // ─── Street level ────────────────────────────────────────────────
  'street-1': {
    id: 'street-1',
    kind: 'street',
    title: 'Street View 01',
    subtitle: 'West Boulevard',
    ...asset('street-1'),
    initialView: { yaw: -62, pitch: 2 },
    hotspots: [enterResidence({ yaw: -83, pitch: -8 })],
  },
  'street-2': {
    id: 'street-2',
    kind: 'street',
    title: 'Street View 02',
    subtitle: 'South Avenue',
    ...asset('street-2'),
    initialView: { yaw: -66, pitch: 2 },
    hotspots: [enterResidence({ yaw: -83, pitch: -6 })],
  },
  'street-3': {
    id: 'street-3',
    kind: 'street',
    title: 'Street View 03',
    subtitle: 'North-West Junction',
    ...asset('street-3'),
    initialView: { yaw: 86, pitch: 2 },
    hotspots: [enterResidence({ yaw: 106, pitch: -3 })],
  },

  // ─── Residence — ground floor ────────────────────────────────────
  foyer: {
    id: 'foyer',
    kind: 'interior',
    title: 'Foyer',
    subtitle: 'Ground Floor · Entrance',
    ...asset('foyer'),
    initialView: { yaw: 25, pitch: 0 },
    hotspots: [
      door('to-drawing', 'drawing', 'Drawing Room', { yaw: 40, pitch: -4 }),
      door('to-living', 'living', 'Living Room', { yaw: 178, pitch: -3 }),
      door('to-bedroom-1', 'bedroom-1', 'Stairs · Bedroom 1', { yaw: 126, pitch: 2 }),
      door('to-bedroom-2', 'bedroom-2', 'Lift · Bedroom 2', { yaw: 103, pitch: 4 }),
    ],
  },
  living: {
    id: 'living',
    kind: 'interior',
    title: 'Living Room',
    subtitle: 'Ground Floor',
    ...asset('living'),
    initialView: { yaw: 0, pitch: -2 },
    hotspots: [
      door('to-foyer', 'foyer', 'Foyer', { yaw: -107, pitch: -3 }),
      door('to-dining', 'dining', 'Dining Room', { yaw: -170, pitch: -2 }),
    ],
  },
  dining: {
    id: 'dining',
    kind: 'interior',
    title: 'Dining Room',
    subtitle: 'Ground Floor',
    ...asset('dining'),
    initialView: { yaw: 0, pitch: -4 },
    hotspots: [
      door('to-kitchen', 'kitchen', 'Kitchen', { yaw: -55, pitch: -1 }),
      door('to-living', 'living', 'Living Room', { yaw: 128, pitch: -3 }),
    ],
  },
  kitchen: {
    id: 'kitchen',
    kind: 'interior',
    title: 'Kitchen',
    subtitle: 'Ground Floor',
    ...asset('kitchen'),
    initialView: { yaw: 0, pitch: -6 },
    hotspots: [
      door('to-dining', 'dining', 'Dining Room', { yaw: -95, pitch: -4 }),
      door('to-living', 'living', 'Living Room', { yaw: 105, pitch: -4 }),
    ],
  },
  drawing: {
    id: 'drawing',
    kind: 'interior',
    title: 'Drawing Room',
    subtitle: 'Ground Floor · Formal Majlis',
    ...asset('drawing'),
    initialView: { yaw: 0, pitch: -4 },
    hotspots: [door('to-foyer', 'foyer', 'Foyer', { yaw: 124, pitch: -2 })],
  },

  // ─── Residence — bedroom suites ──────────────────────────────────
  'bedroom-1': {
    id: 'bedroom-1',
    kind: 'interior',
    title: 'Bedroom 1',
    subtitle: 'First Floor · Master Suite',
    ...asset('bedroom-1'),
    initialView: { yaw: 0, pitch: -4 },
    hotspots: [
      door('to-bathroom-1', 'bathroom-1', 'En-suite Bathroom', { yaw: -45, pitch: -2 }),
      door('to-foyer', 'foyer', 'Foyer', { yaw: -140, pitch: -4 }),
    ],
  },
  'bathroom-1': {
    id: 'bathroom-1',
    kind: 'interior',
    title: 'Bathroom 1',
    subtitle: 'First Floor · Master En-suite',
    ...asset('bathroom-1'),
    initialView: { yaw: 40, pitch: -4 },
    hotspots: [door('to-bedroom-1', 'bedroom-1', 'Bedroom 1', { yaw: -10, pitch: -4 })],
  },
  'bedroom-2': {
    id: 'bedroom-2',
    kind: 'interior',
    title: 'Bedroom 2',
    subtitle: 'First Floor · Guest Suite',
    ...asset('bedroom-2'),
    initialView: { yaw: -40, pitch: -4 },
    hotspots: [
      door('to-bathroom-2', 'bathroom-2', 'En-suite Bathroom', { yaw: 25, pitch: -3 }),
      door('to-foyer', 'foyer', 'Foyer', { yaw: 172, pitch: -3 }),
    ],
  },
  'bathroom-2': {
    id: 'bathroom-2',
    kind: 'interior',
    title: 'Bathroom 2',
    subtitle: 'First Floor · Guest En-suite',
    ...asset('bathroom-2'),
    initialView: { yaw: 0, pitch: -4 },
    hotspots: [door('to-bedroom-2', 'bedroom-2', 'Bedroom 2', { yaw: -108, pitch: -5 })],
  },
};

export const STREET_SCENES: SceneId[] = ['street-1', 'street-2', 'street-3'];

/** Room-selector order. */
export const INTERIOR_SCENES: SceneId[] = [
  'foyer',
  'living',
  'dining',
  'kitchen',
  'drawing',
  'bedroom-1',
  'bathroom-1',
  'bedroom-2',
  'bathroom-2',
];

export const ENTRY_SCENE: SceneId = 'foyer';

export const isSceneId = (value: string): value is SceneId => value in SCENES;

/** Equirectangular adapter options. `shader` mode renders the sphere in a fragment shader. */
export const PANORAMA_RENDERING = {
  shader: false,
  resolution: 64,
  transitionMs: 1100,
  minFov: 30,
  maxFov: 95,
  defaultZoom: 5,
} as const;
