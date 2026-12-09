import { describe, expect, it } from "vitest";
import { frameLoop, lineCount, lineStrength, type FrameScheduler } from "./flowing-lines";

/** A stand-in for requestAnimationFrame: frames run only when the test calls `frame`. */
function fakeScheduler() {
  const pending = new Map<number, (time: number) => void>();
  let nextId = 1;
  const scheduler: FrameScheduler = {
    request(callback) {
      pending.set(nextId, callback);
      return nextId++;
    },
    cancel(id) {
      pending.delete(id);
    },
  };
  return {
    scheduler,
    pendingCount: () => pending.size,
    /** Runs every frame waiting now, at `time`. */
    frame(time: number) {
      const waiting = [...pending.values()];
      pending.clear();
      for (const callback of waiting) callback(time);
    },
  };
}

describe("lineStrength", () => {
  it("draws the middle of the bundle strongest, fading evenly to its edges", () => {
    // 5 lines: the middle one at full strength, the outer two at the faintest.
    expect([0, 1, 2, 3, 4].map((line) => lineStrength(line, 5))).toEqual([0.08, 0.19, 0.3, 0.19, 0.08]);
  });

  it("draws a lone line at full strength", () => {
    expect(lineStrength(0, 1)).toBe(0.3);
  });
});

describe("frameLoop", () => {
  it("draws on every frame once started, and on none once stopped, leaving nothing scheduled", () => {
    const fake = fakeScheduler();
    const drawn: number[] = [];
    const loop = frameLoop(fake.scheduler, (time) => drawn.push(time));

    loop.start();
    fake.frame(16);
    fake.frame(32);
    loop.stop();
    fake.frame(48);

    expect(drawn).toEqual([16, 32]);
    expect(fake.pendingCount()).toBe(0);
  });

  it("draws once a frame however many times it is started, and stops with one stop", () => {
    const fake = fakeScheduler();
    const drawn: number[] = [];
    const loop = frameLoop(fake.scheduler, (time) => drawn.push(time));

    loop.start();
    loop.start();
    fake.frame(16);
    loop.stop();

    expect(drawn).toEqual([16]);
    expect(fake.pendingCount()).toBe(0);
  });

  it("can be started again after a stop, as when a hidden tab is shown again", () => {
    const fake = fakeScheduler();
    const drawn: number[] = [];
    const loop = frameLoop(fake.scheduler, (time) => drawn.push(time));

    loop.start();
    loop.stop();
    loop.start();
    fake.frame(16);

    expect(drawn).toEqual([16]);
  });
});

describe("lineCount", () => {
  it("draws 24 lines on a wide screen of a capable device", () => {
    expect(lineCount({ width: 1440, cores: 8, memoryGb: 8 })).toBe(24);
  });

  it("draws half as many, 12, on a phone-sized screen", () => {
    expect(lineCount({ width: 390, cores: 8, memoryGb: 8 })).toBe(12);
  });

  it("draws half as many on a weak device, by few processor cores or little memory", () => {
    expect(lineCount({ width: 1440, cores: 4, memoryGb: 8 })).toBe(12);
    expect(lineCount({ width: 1440, cores: 8, memoryGb: 2 })).toBe(12);
  });

  it("halves again for a weak device with a small screen, to 6", () => {
    expect(lineCount({ width: 390, cores: 2, memoryGb: 2 })).toBe(6);
  });
});
