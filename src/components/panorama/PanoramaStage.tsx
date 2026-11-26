import '@photo-sphere-viewer/core/index.css';
import '@photo-sphere-viewer/markers-plugin/index.css';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import type { SceneDefinition, SceneId } from '../../config/types';
import { usePanoramaViewer } from '../../hooks/usePanoramaViewer';

export interface PanoramaHandle {
  resetView: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

interface Props {
  scene: SceneDefinition;
  debug: boolean;
  onNavigate: (target: SceneId) => void;
}

/** 360° viewport: hosts the viewer and its loading / calibration overlays. */
export const PanoramaStage = forwardRef<PanoramaHandle, Props>(function PanoramaStage(
  { scene, debug, onNavigate },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { loading, ready, progress, debugPosition, resetView, zoomIn, zoomOut } = usePanoramaViewer({
    container: containerRef,
    scene,
    onNavigate,
    debug,
  });

  useImperativeHandle(ref, () => ({ resetView, zoomIn, zoomOut }), [resetView, zoomIn, zoomOut]);

  return (
    <div className="pano-stage">
      <div ref={containerRef} className="pano-viewer" data-testid="pano-viewer" data-scene={scene.id} data-loading={loading} />

      {!ready && (
        <div className="pano-splash" aria-live="polite">
          <img className="pano-splash__bg" src={scene.placeholder} alt="" aria-hidden="true" />
          <div className="pano-splash__box">
            <span className="spinner spinner--lg" />
            <span className="pano-splash__title">Loading {scene.title}</span>
            <span className="pano-splash__bar">
              <span style={{ transform: `scaleX(${Math.max(0.04, progress / 100)})` }} />
            </span>
          </div>
        </div>
      )}

      {ready && loading && (
        <div className="pano-loading-chip" role="status">
          <span className="spinner" /> Loading {scene.title}…
        </div>
      )}

      {debug && (
        <div className="debug-readout debug-readout--pano">
          CALIBRATION · click the panorama to read yaw/pitch (copied)
          {debugPosition && (
            <strong>
              {' '}
              yaw {debugPosition.yaw}° · pitch {debugPosition.pitch}°
            </strong>
          )}
        </div>
      )}
    </div>
  );
});
