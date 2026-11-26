import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { EquirectangularAdapter, Viewer, events, utils } from '@photo-sphere-viewer/core';
import { MarkersPlugin, events as markerEvents } from '@photo-sphere-viewer/markers-plugin';
import { PANORAMA_RENDERING, SCENES } from '../config/scenes';
import type { SceneDefinition, SceneId, SphericalDeg } from '../config/types';
import {
  rad2deg,
  toMarkerConfig,
  toViewerPosition,
  type HotspotMarkerData,
} from '../components/panorama/hotspotMarkup';

interface Options {
  container: RefObject<HTMLDivElement | null>;
  scene: SceneDefinition;
  onNavigate: (target: SceneId) => void;
  debug: boolean;
}

export interface PanoramaControls {
  /** True while the active scene's panorama is downloading / transitioning. */
  loading: boolean;
  /** 0–100 download progress of the first panorama. */
  progress: number;
  /** True once the first panorama has rendered. */
  ready: boolean;
  /** Last clicked position (debug mode). */
  debugPosition: SphericalDeg | null;
  resetView: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

const isMarkerData = (value: unknown): value is HotspotMarkerData =>
  typeof value === 'object' && value !== null && 'target' in value;

/**
 * Owns ONE Photo Sphere Viewer instance for the lifetime of the component.
 * Scene changes reuse the instance via `setPanorama` (smooth fade, no WebGL
 * context churn). The instance and its GPU resources are destroyed on unmount.
 */
export function usePanoramaViewer({ container, scene, onNavigate, debug }: Options): PanoramaControls {
  const viewerRef = useRef<Viewer | null>(null);
  const markersRef = useRef<MarkersPlugin | null>(null);
  const sceneRef = useRef(scene);
  const navigateRef = useRef(onNavigate);
  const loadedSceneRef = useRef<SceneId | null>(null);

  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [debugPosition, setDebugPosition] = useState<SphericalDeg | null>(null);

  useEffect(() => {
    navigateRef.current = onNavigate;
  }, [onNavigate]);

  // Warm the cache with scenes reachable from the current one (only those).
  const preloadNeighbours = useCallback((current: SceneDefinition) => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const targets = new Set(current.hotspots.map((h) => h.target));
    targets.forEach((id) => {
      viewer.textureLoader.preloadPanorama(SCENES[id].panorama).catch(() => undefined);
    });
  }, []);

  const createViewer = useCallback(
    (el: HTMLDivElement): Viewer => {
      const initial = sceneRef.current;
      const initialPos = toViewerPosition(initial.initialView);

      const viewer = new Viewer({
        container: el,
        adapter: [
          EquirectangularAdapter,
          { shader: PANORAMA_RENDERING.shader, resolution: PANORAMA_RENDERING.resolution },
        ],
        panorama: initial.panorama,
        defaultYaw: initialPos.yaw,
        defaultPitch: initialPos.pitch,
        defaultZoomLvl: PANORAMA_RENDERING.defaultZoom,
        minFov: PANORAMA_RENDERING.minFov,
        maxFov: PANORAMA_RENDERING.maxFov,
        navbar: false,
        loadingTxt: '',
        loadingImg: undefined,
        canvasBackground: '#0d1514',
        mousewheelCtrlKey: false,
        touchmoveTwoFingers: false,
        keyboard: 'always',
        defaultTransition: { speed: PANORAMA_RENDERING.transitionMs, rotation: false, effect: 'fade' },
        plugins: [[MarkersPlugin, { markers: initial.hotspots.map(toMarkerConfig) }]],
      });
      const markers = viewer.getPlugin<MarkersPlugin>(MarkersPlugin);
      viewerRef.current = viewer;
      markersRef.current = markers;
      loadedSceneRef.current = initial.id;

      viewer.addEventListener(events.LoadProgressEvent.type, ({ progress: p }) => setProgress(p));
      viewer.addEventListener(
        events.ReadyEvent.type,
        () => {
          setReady(true);
          setLoading(false);
          preloadNeighbours(initial);
        },
        { once: true },
      );

      markers.addEventListener(markerEvents.SelectMarkerEvent.type, ({ marker }) => {
        if (isMarkerData(marker.data)) navigateRef.current(marker.data.target);
      });

      if (debug) {
        viewer.addEventListener(events.ClickEvent.type, ({ data }) => {
          const pos = {
            yaw: +rad2deg(utils.parseAngle(data.yaw, true)).toFixed(1),
            pitch: +rad2deg(data.pitch).toFixed(1),
          };
          setDebugPosition(pos);
          void navigator.clipboard?.writeText(`{ yaw: ${pos.yaw}, pitch: ${pos.pitch} }`).catch(() => undefined);
        });
      }

      return viewer;
    },
    [debug, preloadNeighbours],
  );

  // ── Create / destroy ──────────────────────────────────────────────
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    let viewer: Viewer | null = null;

    // Construction is deferred one frame: React StrictMode's throwaway
    // mount/unmount then never starts a download. Without this, the aborted
    // request stays in PSV's shared loader cache and the real viewer stalls.
    const frame = requestAnimationFrame(() => {
      viewer = createViewer(el);
    });

    return () => {
      cancelAnimationFrame(frame);
      viewer?.destroy();
      viewerRef.current = null;
      markersRef.current = null;
      loadedSceneRef.current = null;
    };
  }, [container, createViewer]);

  // ── Scene changes ─────────────────────────────────────────────────

  // ── Scene changes ─────────────────────────────────────────────────
  useEffect(() => {
    sceneRef.current = scene;
    const viewer = viewerRef.current;
    const markers = markersRef.current;
    if (!viewer || !markers || loadedSceneRef.current === scene.id) return;

    let cancelled = false;
    loadedSceneRef.current = scene.id;
    setLoading(true);
    markers.clearMarkers();

    viewer
      .setPanorama(scene.panorama, {
        position: toViewerPosition(scene.initialView),
        zoom: PANORAMA_RENDERING.defaultZoom,
        showLoader: false,
        transition: { speed: PANORAMA_RENDERING.transitionMs, rotation: false, effect: 'fade' },
      })
      .then((completed) => {
        if (cancelled || !completed) return;
        markers.setMarkers(scene.hotspots.map(toMarkerConfig));
        setLoading(false);
        preloadNeighbours(scene);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && utils.isAbortError(err)) return; // superseded by a newer scene
        if (!cancelled) setLoading(false);
        console.error(err);
      });

    return () => {
      cancelled = true;
    };
  }, [scene, preloadNeighbours]);

  const resetView = useCallback(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    void viewer.animate({
      ...toViewerPosition(sceneRef.current.initialView),
      zoom: PANORAMA_RENDERING.defaultZoom,
      speed: '3rpm',
    });
  }, []);

  const zoomIn = useCallback(() => viewerRef.current?.zoomIn(10), []);
  const zoomOut = useCallback(() => viewerRef.current?.zoomOut(10), []);

  return { loading, progress, ready, debugPosition, resetView, zoomIn, zoomOut };
}
