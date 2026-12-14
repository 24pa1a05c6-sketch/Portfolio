import { useEffect, useState } from 'react';

/**
 * Detects whether WebGL2 or WebGL1 context creation succeeds on the current browser.
 * Used to render a graceful 2D atmospheric fallback on unsupported environments.
 */
export function useWebGLSupport(): boolean {
  const [supported, setSupported] = useState<boolean>(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      setSupported(Boolean(gl));
    } catch {
      setSupported(false);
    }
  }, []);

  return supported;
}
