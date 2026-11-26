import type { SceneDefinition, SceneId } from '../../config/types';
import { SCENES } from '../../config/scenes';
import { IconButton } from '../common/IconButton';

interface Props {
  scene: SceneDefinition;
  lastStreet: SceneId | null;
  stripOpen: boolean;
  isFullscreen: boolean;
  fullscreenSupported: boolean;
  onMap: () => void;
  onScene: (id: SceneId) => void;
  onReset: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleStrip: () => void;
  onToggleFullscreen: () => void;
  onHelp: () => void;
}

/** Bottom control bar. Every button maps to a real action — no placeholders. */
export function ControlDock(props: Props) {
  const { scene, lastStreet } = props;
  const interior = scene.kind === 'interior';

  return (
    <div className="dock" role="toolbar" aria-label="Tour controls">
      <div className="dock__group">
        <IconButton icon="map" label="Back to map" showLabel onClick={props.onMap} data-testid="btn-map" />
        {interior && scene.id !== 'foyer' && (
          <IconButton icon="home" label="Foyer" showLabel onClick={() => props.onScene('foyer')} data-testid="btn-foyer" />
        )}
        {interior && lastStreet && (
          <IconButton
            icon="street"
            label="Street"
            showLabel
            title={`Back to ${SCENES[lastStreet].title}`}
            onClick={() => props.onScene(lastStreet)}
            data-testid="btn-street"
          />
        )}
        {!interior && (
          <IconButton
            icon="home"
            label="Enter residence"
            showLabel
            className="ctrl--primary"
            onClick={() => props.onScene('foyer')}
            data-testid="btn-enter"
          />
        )}
      </div>

      <span className="dock__sep" aria-hidden="true" />

      <div className="dock__group">
        <IconButton icon="minus" label="Zoom out" onClick={props.onZoomOut} className="hide-xs" />
        <IconButton icon="plus" label="Zoom in" onClick={props.onZoomIn} className="hide-xs" />
        <IconButton icon="reset" label="Reset view" onClick={props.onReset} data-testid="btn-reset" />
        <IconButton
          icon="rooms"
          label={interior ? 'Rooms' : 'Street views'}
          active={props.stripOpen}
          aria-pressed={props.stripOpen}
          onClick={props.onToggleStrip}
          data-testid="btn-rooms"
        />
        {props.fullscreenSupported && (
          <IconButton
            icon={props.isFullscreen ? 'collapse' : 'expand'}
            label={props.isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={props.onToggleFullscreen}
            data-testid="btn-fullscreen"
          />
        )}
        <IconButton icon="help" label="How to navigate" onClick={props.onHelp} />
      </div>
    </div>
  );
}
