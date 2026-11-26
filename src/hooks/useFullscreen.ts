import { useCallback, useEffect, useState, type RefObject } from 'react';

interface WebkitDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void>;
}
interface WebkitElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void>;
}

/** Fullscreen for the whole app shell, so logo + controls stay visible. */
export function useFullscreen(target: RefObject<HTMLElement | null>) {
  const doc = document as WebkitDocument;
  const supported = Boolean(
    document.fullscreenEnabled || (document.documentElement as WebkitElement).webkitRequestFullscreen,
  );
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setIsFullscreen(Boolean(doc.fullscreenElement ?? doc.webkitFullscreenElement));
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, [doc]);

  const toggle = useCallback(async () => {
    const el = target.current as WebkitElement | null;
    if (!el) return;
    try {
      if (doc.fullscreenElement ?? doc.webkitFullscreenElement) {
        await (doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.());
      } else {
        await (el.requestFullscreen?.() ?? el.webkitRequestFullscreen?.());
      }
    } catch {
      // Fullscreen can be refused (iframe policy, no user gesture); the UI simply stays windowed.
    }
  }, [doc, target]);

  return { isFullscreen, supported, toggle };
}
