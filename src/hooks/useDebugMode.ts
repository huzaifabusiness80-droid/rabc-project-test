/**
 * Calibration mode. Append `?debug` to the URL to show live coordinates on
 * the map and in panoramas; clicking copies them for config/*.ts.
 * Evaluated once — it is a development aid, not runtime state.
 */
const DEBUG = new URLSearchParams(window.location.search).has('debug');

export function useDebugMode(): boolean {
  return DEBUG;
}

export async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Clipboard may be unavailable (insecure context); the value is still logged.
  }
  console.info('[calibration]', text);
}
