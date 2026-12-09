import { describe, expect, it } from "vitest";
import { createReturnPoints } from "./return-point";

describe("return points", () => {
  it("offers the list a Case Study was opened from to that Case Study only", () => {
    const points = createReturnPoints();
    points.leave({ slug: "atlas", listHref: "/projects?technology=Postgres", scrollY: 1240 });
    expect(points.listFor("atlas")).toBe("/projects?technology=Postgres");
    expect(points.listFor("harbour")).toBeNull();
  });

  it("gives the list its scroll position back once, when the Visitor returns through the back link", () => {
    const points = createReturnPoints();
    points.leave({ slug: "atlas", listHref: "/projects", scrollY: 1240 });
    expect(points.scrollFor("/projects")).toBeNull();

    points.goBack("atlas");
    expect(points.scrollFor("/")).toBeNull();
    expect(points.scrollFor("/projects")).toBe(1240);
    expect(points.scrollFor("/projects")).toBeNull();
    expect(points.listFor("atlas")).toBeNull();
  });

  it("carries the way back along when the Visitor moves on to the next Case Study", () => {
    const points = createReturnPoints();
    points.leave({ slug: "atlas", listHref: "/projects", scrollY: 1240 });
    points.moveOn("atlas", "harbour");
    expect(points.listFor("atlas")).toBeNull();
    expect(points.listFor("harbour")).toBe("/projects");

    points.goBack("harbour");
    expect(points.scrollFor("/projects")).toBe(1240);
  });

  it("carries nothing on from a Case Study that was not opened from a list", () => {
    const points = createReturnPoints();
    points.leave({ slug: "atlas", listHref: "/projects", scrollY: 1240 });
    points.moveOn("harbour", "comet");
    expect(points.listFor("comet")).toBeNull();
    expect(points.listFor("atlas")).toBe("/projects");
  });
});
