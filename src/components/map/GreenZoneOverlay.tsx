import { useMemo } from 'react';
import { GREEN_ZONE_INFO, GREEN_ZONE_POLYGON } from '../../config/map';

interface Props {
  active: boolean;
  onHoverChange: (hovering: boolean) => void;
  onTap: () => void;
}

/**
 * Transparent SVG polygon traced over the development plot. The SVG uses a
 * 0–100 viewBox stretched over the image box, so the percentage points map
 * 1:1 to the image at any size. Only the polygon receives pointer events.
 */
export function GreenZoneOverlay({ active, onHoverChange, onTap }: Props) {
  const points = useMemo(() => GREEN_ZONE_POLYGON.map((p) => `${p.x},${p.y}`).join(' '), []);

  return (
    <svg className="zone-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden={false}>
      <defs>
        <filter id="zone-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.35" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <polygon
        className={`zone-shape ${active ? 'is-active' : ''}`}
        points={points}
        role="button"
        tabIndex={0}
        aria-label={`${GREEN_ZONE_INFO.name} — development plot`}
        aria-pressed={active}
        onPointerEnter={(e) => e.pointerType === 'mouse' && onHoverChange(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && onHoverChange(false)}
        onClick={(e) => {
          e.stopPropagation();
          onTap();
        }}
        onFocus={() => onHoverChange(true)}
        onBlur={() => onHoverChange(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onTap();
          }
        }}
      />
      <polygon className={`zone-glow ${active ? 'is-active' : ''}`} points={points} filter="url(#zone-glow)" />
    </svg>
  );
}
