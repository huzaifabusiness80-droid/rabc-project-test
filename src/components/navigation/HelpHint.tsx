import { useEffect } from 'react';
import type { SceneKind } from '../../config/types';
import { Icon } from '../common/Icon';

interface Props {
  open: boolean;
  kind: SceneKind;
  onClose: () => void;
}

const AUTO_HIDE_MS = 7000;

/** Navigation instructions. Shown on first entry, re-openable from the dock. */
export function HelpHint({ open, kind, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(onClose, AUTO_HIDE_MS);
    return () => window.clearTimeout(t);
  }, [open, onClose]);

  return (
    <div className={`help ${open ? 'is-open' : ''}`} role="dialog" aria-label="How to navigate" aria-hidden={!open}>
      <ul>
        <li>
          <strong>Look around</strong>
          <span>Drag with mouse or finger</span>
        </li>
        <li>
          <strong>Zoom</strong>
          <span>Scroll, pinch or use + / −</span>
        </li>
        <li>
          <strong>{kind === 'street' ? 'Enter' : 'Move'}</strong>
          <span>{kind === 'street' ? 'Click “Enter Residence” on the façade' : 'Click a doorway marker or pick a room'}</span>
        </li>
      </ul>
      <button type="button" className="help__close" onClick={onClose} aria-label="Close instructions" tabIndex={open ? 0 : -1}>
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
