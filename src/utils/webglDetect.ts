import type * as THREE from 'three';

let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareGl(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return true;
  }
  if (cachedSoftwareGl !== null) {
    return cachedSoftwareGl;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Exactly one frame can be pending, including across rapid scroll and tab switches.
export function observeFrames(
  container: HTMLElement,
  draw: (dt: number) => void,
  software: boolean,
  reduced: boolean,
) {
  let visible = false;
  let frame: number | undefined;
  let timer: number | undefined;
  let last = performance.now();
  const interval = 1000 / (software ? 10 : 60);

  function cancel() {
    if (frame !== undefined) window.cancelAnimationFrame(frame);
    if (timer !== undefined) window.clearTimeout(timer);
    frame = timer = undefined;
  }

  function request() {
    timer = undefined;
    frame = window.requestAnimationFrame(tick);
  }

  function tick(now: number) {
    frame = undefined;
    if (!visible || document.hidden) return;
    const delta = now - last;
    if (!reduced && delta < interval - 1) {
      request();
      return;
    }
    last = now;
    draw(Math.min(Math.max(delta, 0) / 1000, 0.12));
    if (!reduced) {
      if (software) timer = window.setTimeout(request, interval);
      else request();
    }
  }

  function resume() {
    cancel();
    if (!visible || document.hidden) return;
    last = performance.now() - interval;
    request();
  }

  const observer = new IntersectionObserver(entries => {
    visible = Boolean(entries.at(-1)?.isIntersecting);
    resume();
  });
  observer.observe(container);
  document.addEventListener('visibilitychange', resume);
  if (reduced) window.addEventListener('resize', resume);
  return () => {
    visible = false;
    cancel();
    observer.disconnect();
    document.removeEventListener('visibilitychange', resume);
    window.removeEventListener('resize', resume);
  };
}
