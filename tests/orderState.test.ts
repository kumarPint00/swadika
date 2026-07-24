import { describe, expect, it } from "vitest";
import { canTransitionOrder } from "@/lib/domain/orderState";

describe("order state machine", () => {
  it("allows the kitchen progression", () => {
    expect(canTransitionOrder("confirmed", "preparing")).toBe(true);
    expect(canTransitionOrder("ready", "dispatching")).toBe(true);
    expect(canTransitionOrder("dispatched", "delivered")).toBe(true);
  });

  it("blocks skipping delivery booking and reopening terminal orders", () => {
    expect(canTransitionOrder("ready", "dispatched")).toBe(false);
    expect(canTransitionOrder("delivered", "preparing")).toBe(false);
    expect(canTransitionOrder("cancelled", "confirmed")).toBe(false);
  });
});

