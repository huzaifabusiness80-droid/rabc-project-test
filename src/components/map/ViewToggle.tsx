import type { MapMode } from '../../config/types';
import { Icon } from '../common/Icon';

const OPTIONS: Array<{ mode: MapMode; label: string; icon: 'layers' | 'cube' }> = [
  { mode: 'top', label: 'Top View', icon: 'layers' },
  { mode: 'perspective', label: 'Perspective', icon: 'cube' },
];

export function ViewToggle({ mode, onChange }: { mode: MapMode; onChange: (mode: MapMode) => void }) {
  return (
    <div className="view-toggle" role="tablist" aria-label="Map view">
      {OPTIONS.map((o) => (
        <button
          key={o.mode}
          type="button"
          role="tab"
          aria-selected={mode === o.mode}
          className={mode === o.mode ? 'is-active' : ''}
          onClick={() => onChange(o.mode)}
        >
          <Icon name={o.icon} size={16} />
          {o.label}
        </button>
      ))}
    </div>
  );
}
