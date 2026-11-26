import type { LocationMarker } from '../../config/types';
import { Icon } from '../common/Icon';

interface Props {
  marker: LocationMarker;
  emphasised: boolean;
  onSelect: (marker: LocationMarker) => void;
  onHoverChange: (id: string | null) => void;
}

export function LocationPin({ marker, emphasised, onSelect, onHoverChange }: Props) {
  // Tooltip opens toward the side with more room.
  const side = marker.position.x > 70 ? 'left' : 'right';
  return (
    <button
      type="button"
      className={`pin ${emphasised ? 'is-emphasised' : ''}`}
      style={{ left: `${marker.position.x}%`, top: `${marker.position.y}%` }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(marker);
      }}
      onPointerEnter={() => onHoverChange(marker.id)}
      onPointerLeave={() => onHoverChange(null)}
      onFocus={() => onHoverChange(marker.id)}
      onBlur={() => onHoverChange(null)}
      aria-label={`Location ${marker.number}: ${marker.label}. Open street view.`}
      data-testid={`location-${marker.number}`}
    >
      <span className="pin__pulse" aria-hidden="true" />
      <span className="pin__base" aria-hidden="true" />
      <span className="pin__head" aria-hidden="true">
        <span className="pin__num">{marker.number}</span>
      </span>
      <span className={`pin__tip pin__tip--${side}`} role="tooltip">
        <span className="pin__tip-eyebrow">Location {marker.number}</span>
        <span className="pin__tip-title">{marker.label}</span>
        <span className="pin__tip-desc">{marker.description}</span>
        <span className="pin__tip-cta">
          Open 360° street view <Icon name="arrowRight" size={14} />
        </span>
      </span>
    </button>
  );
}
