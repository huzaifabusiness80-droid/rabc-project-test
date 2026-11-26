/** Shared, strictly-typed configuration models for the virtual tour. */

export type SceneId =
  | 'street-1'
  | 'street-2'
  | 'street-3'
  | 'foyer'
  | 'living'
  | 'dining'
  | 'kitchen'
  | 'drawing'
  | 'bedroom-1'
  | 'bathroom-1'
  | 'bedroom-2'
  | 'bathroom-2';

export type SceneKind = 'street' | 'interior';

/** Spherical position in DEGREES (converted to radians at the viewer boundary). */
export interface SphericalDeg {
  /** Horizontal angle. 0 = centre of the source image, positive = to the right. */
  yaw: number;
  /** Vertical angle. 0 = horizon, positive = up. */
  pitch: number;
}

export type HotspotVariant =
  /** Prominent labelled call-to-action (street → foyer). */
  | 'entrance'
  /** Doorway / room-to-room link inside the residence. */
  | 'doorway';

export interface Hotspot {
  /** Unique within the scene. */
  id: string;
  target: SceneId;
  position: SphericalDeg;
  label: string;
  variant: HotspotVariant;
}

export interface SceneDefinition {
  id: SceneId;
  kind: SceneKind;
  /** Short label for menus, e.g. "Living Room". */
  title: string;
  /** Eyebrow / context label, e.g. "Ground Floor". */
  subtitle: string;
  /** Optimised equirectangular panorama (2:1). */
  panorama: string;
  /** 16:9 preview used in menus. */
  thumbnail: string;
  /** Tiny equirectangular image shown blurred while the panorama loads. */
  placeholder: string;
  /** Camera direction when the scene opens. */
  initialView: SphericalDeg;
  hotspots: Hotspot[];
}

/** Point on a flat image in normalised PERCENT coordinates (0–100). */
export interface PercentPoint {
  x: number;
  y: number;
}

export interface LocationMarker {
  id: string;
  /** Display number, e.g. "01". */
  number: string;
  label: string;
  description: string;
  target: SceneId;
  position: PercentPoint;
}

export type MapMode = 'top' | 'perspective';

/** Top-level navigation state. */
export type TourView = { kind: 'map'; mode: MapMode } | { kind: 'scene'; sceneId: SceneId };
