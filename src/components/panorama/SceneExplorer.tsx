import { useCallback, useRef, useState } from 'react';
import { SCENES } from '../../config/scenes';
import type { SceneId } from '../../config/types';
import { ControlDock } from '../navigation/ControlDock';
import { HelpHint } from '../navigation/HelpHint';
import { SceneHeader } from '../navigation/SceneHeader';
import { SceneStrip } from '../navigation/SceneStrip';
import { PanoramaStage, type PanoramaHandle } from './PanoramaStage';

interface Props {
  sceneId: SceneId;
  lastStreet: SceneId | null;
  debug: boolean;
  isFullscreen: boolean;
  fullscreenSupported: boolean;
  onNavigate: (id: SceneId) => void;
  onMap: () => void;
  onToggleFullscreen: () => void;
}

/** Street-level and interior experience: viewer + header + selector + controls. */
export function SceneExplorer(props: Props) {
  const scene = SCENES[props.sceneId];
  const stageRef = useRef<PanoramaHandle>(null);
  const [stripOpen, setStripOpen] = useState(() => window.matchMedia('(min-width: 720px)').matches);
  const [helpOpen, setHelpOpen] = useState(true);
  const closeHelp = useCallback(() => setHelpOpen(false), []);

  return (
    <section className="scene" aria-label={scene.title}>
      <PanoramaStage ref={stageRef} scene={scene} debug={props.debug} onNavigate={props.onNavigate} />
      <SceneHeader scene={scene} onMap={props.onMap} />
      <HelpHint open={helpOpen} kind={scene.kind} onClose={closeHelp} />
      <div className="scene-bottom">
        <SceneStrip scene={scene} open={stripOpen} onSelect={props.onNavigate} />
        <ControlDock
          scene={scene}
          lastStreet={props.lastStreet}
          stripOpen={stripOpen}
          isFullscreen={props.isFullscreen}
          fullscreenSupported={props.fullscreenSupported}
          onMap={props.onMap}
          onScene={props.onNavigate}
          onReset={() => stageRef.current?.resetView()}
          onZoomIn={() => stageRef.current?.zoomIn()}
          onZoomOut={() => stageRef.current?.zoomOut()}
          onToggleStrip={() => setStripOpen((v) => !v)}
          onToggleFullscreen={props.onToggleFullscreen}
          onHelp={() => setHelpOpen((v) => !v)}
        />
      </div>
    </section>
  );
}
