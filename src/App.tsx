import { useRef } from 'react';
import { BrandLogo } from './components/common/BrandLogo';
import { IconButton } from './components/common/IconButton';
import { MapExplorer } from './components/map/MapExplorer';
import { SceneExplorer } from './components/panorama/SceneExplorer';
import { useDebugMode } from './hooks/useDebugMode';
import { useFullscreen } from './hooks/useFullscreen';
import { useTourNavigation } from './hooks/useTourNavigation';

export default function App() {
  const shellRef = useRef<HTMLDivElement>(null);
  const debug = useDebugMode();
  const { view, lastStreet, goToScene, goToMap } = useTourNavigation();
  const fullscreen = useFullscreen(shellRef);

  return (
    <div className="app" ref={shellRef} data-view={view.kind}>
      {view.kind === 'map' ? (
        <>
          <MapExplorer mode={view.mode} debug={debug} onModeChange={goToMap} onOpenScene={goToScene} />
          {fullscreen.supported && (
            <div className="map-tools">
              <IconButton
                icon={fullscreen.isFullscreen ? 'collapse' : 'expand'}
                label={fullscreen.isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                onClick={fullscreen.toggle}
                data-testid="btn-fullscreen"
              />
            </div>
          )}
        </>
      ) : (
        <SceneExplorer
          sceneId={view.sceneId}
          lastStreet={lastStreet}
          debug={debug}
          isFullscreen={fullscreen.isFullscreen}
          fullscreenSupported={fullscreen.supported}
          onNavigate={goToScene}
          onMap={() => goToMap('top')}
          onToggleFullscreen={fullscreen.toggle}
        />
      )}

      {/* Logo is rendered last and pinned top-right for every view. */}
      <BrandLogo />
    </div>
  );
}
