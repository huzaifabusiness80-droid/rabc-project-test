import type { MarkerConfig } from '@photo-sphere-viewer/markers-plugin';
import type { Hotspot, SphericalDeg } from '../../config/types';

export const deg2rad = (deg: number) => (deg * Math.PI) / 180;
export const rad2deg = (rad: number) => (rad * 180) / Math.PI;

export const toViewerPosition = ({ yaw, pitch }: SphericalDeg) => ({ yaw: deg2rad(yaw), pitch: deg2rad(pitch) });

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

const DOOR_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M12 5l-6 6M12 5l6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const ENTER_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.2 12 4l8 7.2V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';

function markup(hotspot: Hotspot): string {
  const label = escapeHtml(hotspot.label);
  if (hotspot.variant === 'entrance') {
    return `
      <button type="button" class="hs hs--entrance" aria-label="${label}" data-hotspot="${hotspot.id}">
        <span class="hs__pulse"></span>
        <span class="hs__icon">${ENTER_ICON}</span>
        <span class="hs__label">${label}</span>
      </button>`;
  }
  return `
    <button type="button" class="hs hs--door" aria-label="Go to ${label}" data-hotspot="${hotspot.id}">
      <span class="hs__ring">${DOOR_ICON}</span>
      <span class="hs__label">${label}</span>
    </button>`;
}

export interface HotspotMarkerData {
  target: Hotspot['target'];
}

export function toMarkerConfig(hotspot: Hotspot): MarkerConfig {
  const data: HotspotMarkerData = { target: hotspot.target };
  return {
    id: hotspot.id,
    position: toViewerPosition(hotspot.position),
    html: markup(hotspot),
    anchor: 'center center',
    zIndex: hotspot.variant === 'entrance' ? 20 : 10,
    data,
  };
}
