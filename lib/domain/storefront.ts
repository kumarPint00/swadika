export const isIndianPincode = (code: string) => /^[1-9]\d{5}$/.test(code);
export const MAX_CART_QUANTITY = 20;

export function setGuestQuantity<T extends {id: string; qty: number}>(items: T[], id: string, qty: number): T[] {
  if (!Number.isSafeInteger(qty)) return items;
  if (qty <= 0) return items.filter((item) => item.id !== id);
  return items.map((item) => item.id === id ? { ...item, qty: Math.min(qty, MAX_CART_QUANTITY) } : item);
}

export function toggleSaved(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id];
}
