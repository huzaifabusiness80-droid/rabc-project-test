import { BRAND } from '../../config/brand';

/**
 * The supplied KBRC logo, unaltered and at its native 1:1 proportion,
 * pinned to the top-right corner above every view (z-index in CSS).
 */
export function BrandLogo() {
  return (
    <a className="brand-logo" href="#/map" aria-label={`${BRAND.name} — back to master plan`}>
      <img src={BRAND.logo} alt={BRAND.name} width={608} height={608} decoding="async" />
    </a>
  );
}
