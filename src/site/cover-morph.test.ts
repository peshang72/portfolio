import { describe, expect, it } from "vitest";
import { createCoverHandoffs, flipFrom } from "./cover-morph";

describe("cover handoffs", () => {
  const card = { left: 400, top: 900, width: 384, height: 240 };

  it("hands a departing cover's place to the same Project's cover when it arrives, once", () => {
    let now = 1_000;
    const handoffs = createCoverHandoffs(() => now);
    handoffs.depart("atlas", card);
    now += 300;
    expect(handoffs.arrive("harbour")).toBeNull();
    expect(handoffs.arrive("atlas")).toEqual(card);
    expect(handoffs.arrive("atlas")).toBeNull();
  });

  it("forgets a departure no navigation followed, so a later visit does not fly in from it", () => {
    let now = 1_000;
    const handoffs = createCoverHandoffs(() => now);
    handoffs.depart("atlas", card);
    now += 5_000;
    expect(handoffs.arrive("atlas")).toBeNull();
  });
});

describe("flipFrom", () => {
  it("moves and scales the destination, from its top-left corner, onto the source", () => {
    // A 384×240 card cover at (400, 900) growing into a 768×480 hero at (380, 200).
    const card = { left: 400, top: 900, width: 384, height: 240 };
    const hero = { left: 380, top: 200, width: 768, height: 480 };
    expect(flipFrom(card, hero)).toEqual({ x: 20, y: 700, scaleX: 0.5, scaleY: 0.5 });
  });

  it("leaves a destination already where the source was untouched", () => {
    const rect = { left: 10, top: 20, width: 300, height: 200 };
    expect(flipFrom(rect, rect)).toEqual({ x: 0, y: 0, scaleX: 1, scaleY: 1 });
  });
});
