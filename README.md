# KBRC GULF — Residence Virtual Tour (Prototype)

Interactive real-estate virtual tour built with **React 19 + TypeScript + Vite** and
**Photo Sphere Viewer 5** (Three.js) with the **Markers Plugin**.

## Run locally

```bash
npm install
npm run dev            # http://localhost:5173
```

Production build: `npm run build && npm run preview`

| Command | Purpose |
|---|---|
| `npm run optimize` | Regenerate WebP panoramas / thumbnails from `assets-src/` (originals untouched) |
| `npm run typecheck` | Strict TypeScript check |
| `npm run lint` | oxlint |
| `npm run test:e2e` | Playwright click-through acceptance test (run against `dev` or `preview`; `BASE_URL=...`) |

## User journey

TOP VIEW → hover/tap the green plot (highlight) → click Location **01 / 02 / 03**
→ Street View 01 / 02 / 03 → **ENTER RESIDENCE** → Foyer → explore all 9 rooms
(doorway hotspots + room selector) → Back to map at any time.

The KBRC logo is pinned top-right in every view.

## Requirements (REQUIREMENT.txt)

1. **Top view green zone highlights on hover** — SVG polygon over the plot, teal glow; tap on mobile.
2. **3 location markers → 3 street views** — pulsing pins with tooltips.
3. **Every street view has a marker into the house** — "ENTER RESIDENCE" in all three, opens the Foyer.
4. **KBRC logo top-right** throughout (map, street, interior).

## Structure

```
src/
  config/        map.ts (polygon + markers, % coords) · scenes.ts (scenes, hotspots yaw/pitch) · types.ts · brand.ts
  hooks/         usePanoramaViewer (single PSV instance, create/destroy, preloading)
                 useTourNavigation (URL-hash routing, back button) · useFullscreen · useDebugMode
  components/
    map/         MapExplorer · GreenZoneOverlay · LocationPin · MapLegend · ViewToggle
    panorama/    SceneExplorer · PanoramaStage · hotspotMarkup
    navigation/  ControlDock · SceneHeader · SceneStrip · HelpHint
    common/      BrandLogo · Icon · IconButton
scripts/         optimize-assets.mjs (Sharp) · e2e.mjs (Playwright)
assets-src/      original supplied images (never modified)
public/tour/     generated optimised assets
```

## Calibration (debug mode)

Open the app with `?debug` in the URL (e.g. `http://localhost:5173/?debug#/map`).
The map shows cursor coordinates in % and the panoramas show yaw/pitch; clicking copies
the value for `src/config/map.ts` / `src/config/scenes.ts`.

Coordinates that are approximate and may need visual fine-tuning:
- Green-zone polygon and the 3 map pins (`config/map.ts`)
- "Enter Residence" yaw/pitch in each street view (`config/scenes.ts`)
- Interior doorway hotspots — no floor plan was supplied, so links follow visible doors;
  the room selector guarantees every room is reachable.

## Panorama notes

The supplied panoramas are 16:9 but join seamlessly left↔right and contain zenith/nadir,
i.e. they are full 360°×180° renders exported at 16:9. `optimize-assets.mjs` restores the
2:1 equirectangular ratio (max 4096 px wide, WebP) so Photo Sphere Viewer renders them
without a seam gap. Only the active scene and its direct neighbours are preloaded; a blurred
placeholder and progress indicator show while loading.
