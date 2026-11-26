import { useCallback, useEffect, useState } from 'react';
import { isSceneId, SCENES } from '../config/scenes';
import type { MapMode, SceneId, TourView } from '../config/types';

/**
 * Tour navigation state, mirrored in the URL hash so that the browser
 * back/forward buttons work and every scene is deep-linkable:
 *   #/map · #/perspective · #/scene/<sceneId>
 */

const DEFAULT_VIEW: TourView = { kind: 'map', mode: 'top' };

function parseHash(hash: string): TourView {
  const [, section, param] = hash.replace(/^#/, '').split('/');
  if (section === 'perspective') return { kind: 'map', mode: 'perspective' };
  if (section === 'scene' && param && isSceneId(param)) return { kind: 'scene', sceneId: param };
  return DEFAULT_VIEW;
}

function toHash(view: TourView): string {
  if (view.kind === 'scene') return `#/scene/${view.sceneId}`;
  return view.mode === 'perspective' ? '#/perspective' : '#/map';
}

export interface TourNavigation {
  view: TourView;
  /** The street view the visitor most recently came from (for "Back to street"). */
  lastStreet: SceneId | null;
  goToScene: (sceneId: SceneId) => void;
  goToMap: (mode?: MapMode) => void;
}

export function useTourNavigation(): TourNavigation {
  const [view, setView] = useState<TourView>(() => parseHash(window.location.hash));
  const [lastStreet, setLastStreet] = useState<SceneId | null>(() => {
    const initial = parseHash(window.location.hash);
    return initial.kind === 'scene' && SCENES[initial.sceneId].kind === 'street' ? initial.sceneId : null;
  });

  const navigate = useCallback((next: TourView) => {
    const hash = toHash(next);
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    setView(next);
    if (next.kind === 'scene' && SCENES[next.sceneId].kind === 'street') setLastStreet(next.sceneId);
  }, []);

  useEffect(() => {
    const onPop = () => {
      const next = parseHash(window.location.hash);
      setView(next);
      if (next.kind === 'scene' && SCENES[next.sceneId].kind === 'street') setLastStreet(next.sceneId);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const goToScene = useCallback((sceneId: SceneId) => navigate({ kind: 'scene', sceneId }), [navigate]);
  const goToMap = useCallback((mode: MapMode = 'top') => navigate({ kind: 'map', mode }), [navigate]);

  return { view, lastStreet, goToScene, goToMap };
}
