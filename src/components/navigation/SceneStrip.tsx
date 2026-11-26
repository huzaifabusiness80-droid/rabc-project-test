import { useEffect, useRef } from 'react';
import { INTERIOR_SCENES, SCENES, STREET_SCENES } from '../../config/scenes';
import type { SceneDefinition, SceneId } from '../../config/types';

interface Props {
  scene: SceneDefinition;
  open: boolean;
  onSelect: (id: SceneId) => void;
}

/**
 * Persistent room selector (interior) / street selector (street level).
 * Guarantees every scene is reachable even if a doorway hotspot is missed.
 */
export function SceneStrip({ scene, open, onSelect }: Props) {
  const ids = scene.kind === 'interior' ? INTERIOR_SCENES : STREET_SCENES;
  const listRef = useRef<HTMLUListElement>(null);

  // Keep the current room visible in the horizontally scrolling strip.
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>('[aria-current="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [scene.id, open]);

  return (
    <nav
      className={`strip ${open ? 'is-open' : ''}`}
      aria-label={scene.kind === 'interior' ? 'Rooms' : 'Street views'}
      aria-hidden={!open}
      data-testid="scene-strip"
    >
      <ul ref={listRef}>
        {ids.map((id, i) => {
          const s = SCENES[id];
          const current = id === scene.id;
          return (
            <li key={id}>
              <button
                type="button"
                className={`strip__item ${current ? 'is-current' : ''}`}
                aria-current={current}
                tabIndex={open ? 0 : -1}
                onClick={() => !current && onSelect(id)}
                data-testid={`room-${id}`}
              >
                <img src={s.thumbnail} alt="" loading="lazy" decoding="async" width={480} height={270} />
                <span className="strip__meta">
                  <span className="strip__idx">{String(i + 1).padStart(2, '0')}</span>
                  <span className="strip__name">{s.title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
