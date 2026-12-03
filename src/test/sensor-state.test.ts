import { describe, expect, it } from "vitest";

import { nextDemonstrationState, normalizeSensorState } from "@/lib/sensor-state";

describe("sensor health presentation", () => {
  it("distinguishes unsynchronised data from missing data", () => {
    expect(normalizeSensorState("unsynchronised")).toBe("unsynced");
    expect(normalizeSensorState("missing")).toBe("missing");
  });

  it("does not turn an unreported state into a healthy or missing reading", () => {
    expect(normalizeSensorState(undefined)).toBe("unknown");
    expect(normalizeSensorState("awaiting backend status")).toBe("unknown");
  });

  it("cycles a recovering demonstration node back to healthy", () => {
    expect(nextDemonstrationState("recovering")).toBe("healthy");
  });
});
