// The site's one animated background (SiteBackground): a bundle of thin lines
// in the accent colour drifting across the screen, fanning apart and drawing
// together as they flow. This file holds what can be worked out without a
// browser; flowing-lines-canvas.ts draws it.

/** The size of the screen the lines are drawn across, in CSS pixels. */
export type Size = { width: number; height: number };

/** Where line `line` of `count` sits across the bundle: -0.5 for the first, 0.5 for the last, 0 for a lone line. */
function placeInBundle(line: number, count: number): number {
  return count > 1 ? line / (count - 1) - 0.5 : 0;
}

/**
 * Where line `line` of `count` crosses the point `x` across the screen,
 * `seconds` into the animation: its height in CSS pixels from the top. The
 * lines share one slow wave, spread apart by a second, so the bundle swells
 * and narrows as it flows.
 */
export function lineY(line: number, count: number, x: number, seconds: number, { width, height }: Size): number {
  const across = x / width;
  const swell = 0.75 + 0.5 * Math.sin(across * 4.2 + seconds * 0.23);
  const wave =
    Math.sin(across * 5.1 + seconds * 0.31 + line * 0.07) * 0.09 +
    Math.sin(across * 2.3 - seconds * 0.17 + line * 0.03) * 0.07;
  return height * (0.55 + wave + placeInBundle(line, count) * 0.42 * swell);
}

/** How strongly line `line` of `count` is drawn, from 0 to 1: the middle of the bundle strongest. */
export function lineStrength(line: number, count: number): number {
  return 0.08 + 0.22 * (1 - Math.abs(placeInBundle(line, count)) * 2);
}

/** What the background knows about the device it draws on. */
export type Device = {
  /** The screen's width in CSS pixels. */
  width: number;
  /** How many processor cores the browser reports. */
  cores: number;
  /** The device's memory in gigabytes, as the browser reports it. */
  memoryGb: number;
};

/** How many flowing lines the background draws on `device`. */
export function lineCount(device: Device): number {
  let count = 24;
  if (device.width < 768) count /= 2;
  if (isWeak(device)) count /= 2;
  return count;
}

/** A device with few processor cores or little memory, which is spared some of the drawing. */
export function isWeak(device: Device): boolean {
  return device.cores <= 4 || device.memoryGb <= 4;
}

/** How frames are asked for: requestAnimationFrame and cancelAnimationFrame in the browser. */
export type FrameScheduler = {
  request(callback: (time: number) => void): number;
  cancel(id: number): void;
};

/** Calls `draw` with each frame's time from `start` until `stop`. */
export function frameLoop(scheduler: FrameScheduler, draw: (time: number) => void) {
  let pending: number | null = null;
  const tick = (time: number) => {
    pending = scheduler.request(tick);
    draw(time);
  };
  return {
    start() {
      if (pending === null) pending = scheduler.request(tick);
    },
    stop() {
      if (pending !== null) scheduler.cancel(pending);
      pending = null;
    },
  };
}
