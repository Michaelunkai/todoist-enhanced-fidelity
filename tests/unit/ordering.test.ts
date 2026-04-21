import { buildReorderedIds } from "@/server/services/ordering";

describe("buildReorderedIds", () => {
  it("moves the target id into the requested position", () => {
    expect(buildReorderedIds(["a", "b", "c", "d"], "c", 1)).toEqual([
      "a",
      "c",
      "b",
      "d",
    ]);
  });

  it("clamps the target index when it is larger than the scope", () => {
    expect(buildReorderedIds(["a", "b", "c"], "a", 20)).toEqual(["b", "c", "a"]);
  });
});
