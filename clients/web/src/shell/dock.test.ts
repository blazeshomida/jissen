import { describe, expect, it } from "vite-plus/test";

import { layoutHome } from "./dock";

describe("layoutHome", () => {
  it("keeps docked apps out of the grid", () => {
    expect(layoutHome(["a", "b", "c"], ["b"], 4)).toEqual({ dock: ["b"], grid: ["a", "c"] });
  });

  it("moves apps past the limit to the start of the grid", () => {
    expect(layoutHome(["a"], ["b", "c", "d"], 2)).toEqual({ dock: ["b", "c"], grid: ["d", "a"] });
  });
});
