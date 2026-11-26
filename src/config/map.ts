import type { LocationMarker, PercentPoint } from './types';

/**
 * Master-plan (TOP VIEW) configuration.
 *
 * All coordinates are PERCENTAGES of the source image (2576 × 1449), so they
 * stay aligned at every screen size. To recalibrate, open the app with
 * `?debug` in the URL: the map then shows the cursor position in percent and
 * pixels, and clicking copies the coordinate to the clipboard.
 */

export const TOP_VIEW = {
  src: '/tour/top-view.webp',
  width: 2576,
  height: 1449,
} as const;

export const PERSPECTIVE_VIEW = {
  src: '/tour/perspective.webp',
  width: 2576,
  height: 1449,
} as const;

/** Helper so the polygon can be authored in source-image pixels for precision. */
const px = (x: number, y: number): PercentPoint => ({
  x: +((x / TOP_VIEW.width) * 100).toFixed(3),
  y: +((y / TOP_VIEW.height) * 100).toFixed(3),
});

/**
 * The development plot — the L-shaped lawn on the south-west block.
 *
 * Identified by matching 2-PERSPECTIVE.jpeg (viewed from the SW corner):
 * the lawn runs between the avenue-side building row and the tower cluster,
 * and opens up north of the surface car park. Buildings inside the block
 * (incl. the C-shaped block beside the car park) are deliberately excluded.
 */
export const GREEN_ZONE_POLYGON: PercentPoint[] = [
  px(1102, 755),
  px(1132, 755),
  px(1132, 1095),
  px(1152, 1095),
  px(1152, 1066),
  px(1265, 1066),
  px(1265, 1166),
  px(1101, 1166),
  px(1101, 1094),
  px(1061, 1094),
  px(1061, 1166),
  px(1045, 1166),
  px(1045, 1086),
  px(1086, 1084),
  px(1091, 1000),
  px(1096, 880),
  px(1100, 800),
];

export const GREEN_ZONE_INFO = {
  name: 'KBRC Residence',
  plot: 'Plot SW-04 · Landscaped Garden Lot',
  description: 'Private garden residence set between the boulevard and the park-side towers.',
} as const;

/** Exactly three street-level entry points, placed on the streets bounding the plot. */
export const LOCATION_MARKERS: LocationMarker[] = [
  {
    id: 'loc-1',
    number: '01',
    label: 'West Boulevard',
    description: 'Street view beside the garden frontage',
    target: 'street-1',
    position: px(1016, 1040),
  },
  {
    id: 'loc-2',
    number: '02',
    label: 'South Avenue',
    description: 'Street view by the car-park approach',
    target: 'street-2',
    position: px(1150, 1418),
  },
  {
    id: 'loc-3',
    number: '03',
    label: 'North-West Junction',
    description: 'Street view at the main intersection',
    target: 'street-3',
    position: px(1016, 646),
  },
];
