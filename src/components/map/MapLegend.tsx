import { GREEN_ZONE_INFO, LOCATION_MARKERS } from '../../config/map';
import type { LocationMarker, MapMode } from '../../config/types';
import { Icon } from '../common/Icon';

interface Props {
  mode: MapMode;
  hoveredPin: string | null;
  onHoverPin: (id: string | null) => void;
  onSelect: (marker: LocationMarker) => void;
  onZoneHover: (hovering: boolean) => void;
  onShowPlan: () => void;
}

/** Legend + list of the three street locations (an accessible twin of the pins). */
export function MapLegend({ mode, hoveredPin, onHoverPin, onSelect, onZoneHover, onShowPlan }: Props) {
  return (
    <aside className="legend" aria-label="Legend and locations">
      <button
        type="button"
        className="legend__zone"
        onPointerEnter={() => mode === 'top' && onZoneHover(true)}
        onPointerLeave={() => onZoneHover(false)}
        onClick={mode === 'perspective' ? onShowPlan : undefined}
        tabIndex={mode === 'perspective' ? 0 : -1}
      >
        <span className="legend__swatch" aria-hidden="true" />
        <span>
          <strong>{GREEN_ZONE_INFO.name}</strong>
          <small>{mode === 'top' ? 'Development plot' : 'Show on top view'}</small>
        </span>
      </button>

      <p className="legend__heading">Street views</p>
      <ul className="legend__list">
        {LOCATION_MARKERS.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              className={`legend__loc ${hoveredPin === m.id ? 'is-hovered' : ''}`}
              onPointerEnter={() => onHoverPin(m.id)}
              onPointerLeave={() => onHoverPin(null)}
              onClick={() => onSelect(m)}
            >
              <span className="legend__num">{m.number}</span>
              <span className="legend__label">{m.label}</span>
              <Icon name="arrowRight" size={15} />
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
