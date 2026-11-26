import type { SceneDefinition } from '../../config/types';

interface Props {
  scene: SceneDefinition;
  onMap: () => void;
}

/** Top-left: where am I. Breadcrumb + current scene title. */
export function SceneHeader({ scene, onMap }: Props) {
  return (
    <header className="view-header view-header--scene">
      <nav className="crumbs" aria-label="Breadcrumb">
        <button type="button" onClick={onMap}>
          Master Plan
        </button>
        <span aria-hidden="true">/</span>
        <span>{scene.kind === 'street' ? 'Street Level' : 'Residence'}</span>
      </nav>
      <h1 className="view-title" data-testid="scene-title">
        {scene.title}
      </h1>
      <p className="view-sub">{scene.subtitle}</p>
    </header>
  );
}
