import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import {
  GREEN_ZONE_INFO,
  GREEN_ZONE_POLYGON,
  LOCATION_MARKERS,
  PERSPECTIVE_VIEW,
  TOP_VIEW,
} from '../../config/map';
import type { LocationMarker, MapMode, SceneId } from '../../config/types';
import { copyToClipboard } from '../../hooks/useDebugMode';
import { GreenZoneOverlay } from './GreenZoneOverlay';
import { LocationPin } from './LocationPin';
import { MapLegend } from './MapLegend';
import { ViewToggle } from './ViewToggle';

interface Props {
  mode: MapMode;
  debug: boolean;
  onModeChange: (mode: MapMode) => void;
  onOpenScene: (sceneId: SceneId) => void;
}

const zoneBounds = (() => {
  const xs = GREEN_ZONE_POLYGON.map((p) => p.x);
  const ys = GREEN_ZONE_POLYGON.map((p) => p.y);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
})();

export function MapExplorer({ mode, debug, onModeChange, onOpenScene }: Props) {
  const [zoneHover, setZoneHover] = useState(false);
  const [zonePinned, setZonePinned] = useState(false);
  const [hoveredPin, setHoveredPin] = useState<string | null>(null);
  const [imageLoaded, setImageLoaded] = useState<Record<MapMode, boolean>>({ top: false, perspective: false });
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const zoneActive = zoneHover || zonePinned;
  const image = mode === 'top' ? TOP_VIEW : PERSPECTIVE_VIEW;

  // On narrow screens the plan is wider than the viewport: centre it on the plot.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || stage.scrollWidth <= stage.clientWidth) return;
    const centre = ((zoneBounds.minX + zoneBounds.maxX) / 2 / 100) * stage.scrollWidth;
    stage.scrollLeft = centre - stage.clientWidth / 2;
    const centreY = ((zoneBounds.minY + zoneBounds.maxY) / 2 / 100) * stage.scrollHeight;
    stage.scrollTop = centreY - stage.clientHeight / 2;
  }, [mode, imageLoaded]);

  // Tapping anywhere outside the plot releases a pinned (touch) highlight.
  useEffect(() => {
    if (!zonePinned) return;
    const release = () => setZonePinned(false);
    window.addEventListener('click', release);
    return () => window.removeEventListener('click', release);
  }, [zonePinned]);

  const cardStyle = useMemo(() => {
    const placeLeft = zoneBounds.maxX > 62;
    return placeLeft
      ? { right: `${100 - zoneBounds.minX + 1.2}%`, top: `${zoneBounds.minY}%` }
      : { left: `${zoneBounds.maxX + 1.2}%`, top: `${zoneBounds.minY + 6}%` };
  }, []);

  const select = (marker: LocationMarker) => onOpenScene(marker.target);

  const trackCursor = (e: PointerEvent<HTMLDivElement>) => {
    if (!debug) return;
    const r = e.currentTarget.getBoundingClientRect();
    setCursor({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <section className="map" aria-label="Master plan">
      <header className="view-header">
        <p className="eyebrow">KBRC GULF · Master Plan</p>
        <h1 className="view-title">{mode === 'top' ? 'Site Plan — Top View' : 'Architectural Perspective'}</h1>
        <p className="view-sub">
          {mode === 'top'
            ? 'Hover the highlighted plot, then choose a location to enter the 360° street view.'
            : 'Aerial perspective of the development from the south-west.'}
        </p>
      </header>

      <ViewToggle mode={mode} onChange={onModeChange} />

      <div className={`map-stage ${mode === 'top' ? 'map-stage--plan' : ''}`} ref={stageRef}>
        <div
          className={`map-frame ${imageLoaded[mode] ? 'is-loaded' : ''}`}
          style={{ aspectRatio: `${image.width} / ${image.height}` }}
          onPointerMove={trackCursor}
          onClick={() => debug && cursor && copyToClipboard(`{ x: ${cursor.x.toFixed(2)}, y: ${cursor.y.toFixed(2)} }`)}
        >
          <img
            key={mode}
            className="map-image"
            src={image.src}
            width={image.width}
            height={image.height}
            alt={mode === 'top' ? 'Top view of the district with the development plot' : 'Perspective view of the development'}
            draggable={false}
            onLoad={() => setImageLoaded((s) => ({ ...s, [mode]: true }))}
          />
          {!imageLoaded[mode] && <div className="map-loading"><span className="spinner" /> Loading plan…</div>}

          {mode === 'top' && (
            <>
              <GreenZoneOverlay
                active={zoneActive}
                onHoverChange={setZoneHover}
                onTap={() => setZonePinned((v) => !v)}
              />
              <div className={`zone-card ${zoneActive ? 'is-visible' : ''}`} style={cardStyle} aria-live="polite">
                <span className="zone-card__eyebrow">{GREEN_ZONE_INFO.plot}</span>
                <strong className="zone-card__title">{GREEN_ZONE_INFO.name}</strong>
                <span className="zone-card__desc">{GREEN_ZONE_INFO.description}</span>
              </div>
              {LOCATION_MARKERS.map((m) => (
                <LocationPin
                  key={m.id}
                  marker={m}
                  emphasised={hoveredPin === m.id}
                  onSelect={select}
                  onHoverChange={setHoveredPin}
                />
              ))}
            </>
          )}

          {debug && cursor && (
            <div className="debug-readout debug-readout--map">
              x {cursor.x.toFixed(2)}% · y {cursor.y.toFixed(2)}% · px {Math.round((cursor.x / 100) * image.width)},
              {Math.round((cursor.y / 100) * image.height)}
            </div>
          )}
        </div>
      </div>

      <MapLegend
        mode={mode}
        hoveredPin={hoveredPin}
        onHoverPin={setHoveredPin}
        onSelect={select}
        onZoneHover={setZoneHover}
        onShowPlan={() => onModeChange('top')}
      />
    </section>
  );
}
