// Draws the flowing lines (flowing-lines.ts) on a canvas. Browser only, and
// loaded by SiteBackground once the page is up, so it never holds back the
// first paint.
import { frameLoop, isWeak, lineCount, lineStrength, lineY, type Device } from "./flowing-lines";

/** How far apart, in CSS pixels, the points of a line are worked out. */
const step = 16;

/** The longest one frame may move the lines on, in seconds: a stall or a hidden tab resumes where it stopped. */
const longestFrame = 0.05;

/** This device, as the browser reports it, with a screen `width` CSS pixels wide. */
function readDevice(width: number): Device {
  // deviceMemory is Chromium only; elsewhere assume a capable device.
  const memoryGb = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return { width, cores: navigator.hardwareConcurrency || 8, memoryGb };
}

/**
 * Draws flowing lines across `canvas` in its accent colour (its `--accent`)
 * until the returned function is called, calling `onFirstFrame` once the
 * first is drawn. Stops drawing while the tab is hidden, and redraws to fit
 * when the canvas changes size.
 */
export function startFlowingLines(canvas: HTMLCanvasElement, onFirstFrame: () => void): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const accent = getComputedStyle(canvas).getPropertyValue("--accent").trim();

  let size = { width: 0, height: 0 };
  let count = 0;
  let seconds = 0;
  let lastTime: number | null = null;
  let drawnOnce = false;

  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const thisDevice = readDevice(width);
    // Sharp enough for thin lines, without filling a full retina canvas every frame.
    const scale = Math.min(window.devicePixelRatio || 1, isWeak(thisDevice) ? 1 : 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    size = { width, height };
    count = lineCount(thisDevice);
  };

  const draw = (time: number) => {
    seconds += lastTime === null ? 0 : Math.min((time - lastTime) / 1000, longestFrame);
    lastTime = time;
    const { width } = size;
    context.clearRect(0, 0, size.width, size.height);
    context.strokeStyle = accent;
    context.lineWidth = 1;
    for (let line = 0; line < count; line++) {
      context.globalAlpha = lineStrength(line, count);
      context.beginPath();
      for (let x = 0; x <= width + step; x += step) {
        const y = lineY(line, count, x, seconds, size);
        if (x === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }
    if (!drawnOnce) {
      drawnOnce = true;
      onFirstFrame();
    }
  };

  const loop = frameLoop(
    { request: (callback) => requestAnimationFrame(callback), cancel: (id) => cancelAnimationFrame(id) },
    draw,
  );

  function onVisibilityChange() {
    if (document.hidden) {
      loop.stop();
      lastTime = null;
    } else {
      loop.start();
    }
  }

  const resizes = new ResizeObserver(fit);
  resizes.observe(canvas);
  fit();
  document.addEventListener("visibilitychange", onVisibilityChange);
  if (!document.hidden) loop.start();

  return () => {
    loop.stop();
    resizes.disconnect();
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}
