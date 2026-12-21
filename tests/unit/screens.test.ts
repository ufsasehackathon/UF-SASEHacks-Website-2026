import { describe, expect, it } from "vitest";
import { MACHINE_IDS, isMachineId, screenHref } from "@/lib/screens";

describe("screens", () => {
  it("maps each cabinet to its page, Meet the Team included", () => {
    expect(MACHINE_IDS.map(screenHref)).toEqual(["/about", "/tracks", "/schedule", "/sponsors", "/team", "/faq"]);
  });

  it("recognizes cabinet ids only", () => {
    expect(isMachineId("faq")).toBe(true);
    expect(isMachineId("FAQ")).toBe(false);
    expect(isMachineId("")).toBe(false);
    expect(isMachineId(null)).toBe(false);
  });
});
