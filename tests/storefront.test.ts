import { describe, expect, test } from "vitest";
import { isIndianPincode, MAX_CART_QUANTITY, setGuestQuantity, toggleSaved } from "@/lib/domain/storefront";

describe("storefront helpers", () => {
  test("accepts only six-digit PIN codes with a nonzero first digit", () => {
    expect(isIndianPincode("201309")).toBe(true);
    for (const value of ["", "20130", "020139", "2013a9", "2013090", " 201309"]) expect(isIndianPincode(value)).toBe(false);
  });
  test("changes only the chosen guest quantity, caps it and removes it at zero", () => {
    const items = [{id:"litti", qty:1}, {id:"thali", qty:2}];
    expect(setGuestQuantity(items, "litti", 3)).toEqual([{id:"litti", qty:3},items[1]]);
    expect(setGuestQuantity(items, "litti", 100)[0].qty).toBe(MAX_CART_QUANTITY);
    expect(setGuestQuantity(items, "litti", 0)).toEqual([items[1]]);
    expect(setGuestQuantity(items, "litti", NaN)).toBe(items);
    expect(items[0].qty).toBe(1);
  });
  test("toggles a saved dish without duplicating or changing another dish", () => {
    const items = ["thali"];
    expect(toggleSaved(items, "litti")).toEqual(["thali", "litti"]);
    expect(toggleSaved(["thali", "litti"], "litti")).toEqual(items);
  });
});
