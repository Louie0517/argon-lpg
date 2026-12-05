export const MAX_CART_QUANTITY = 99;
const cartKey = "argon-lpg-cart";
const cartChanged = "argon-lpg-cart-changed";
const priceFormatter = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
});

export function formatProductPrice(centavos: number) {
  return priceFormatter.format(centavos / 100);
}

export function readCart() {
  try {
    return localStorage.getItem(cartKey) ?? "{}";
  } catch {
    return "{}";
  }
}

export function parseCart(snapshot: string): Record<string, number> {
  try {
    const data: unknown = JSON.parse(snapshot);
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};

    return Object.fromEntries(Object.entries(data).filter(([id, quantity]) =>
      /^[1-9]\d*$/.test(id) && Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_CART_QUANTITY,
    ));
  } catch {
    return {};
  }
}

export function subscribeToCart(callback: () => void) {
  window.addEventListener(cartChanged, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(cartChanged, callback);
    window.removeEventListener("storage", callback);
  };
}

export function changeCartQuantity(id: number, change: number | null) {
  const cart = parseCart(readCart());
  const quantity = change === null ? 0 : Math.min(MAX_CART_QUANTITY, (cart[id] ?? 0) + change);
  if (quantity > 0) cart[id] = quantity;
  else delete cart[id];

  return saveCart(cart);
}

export function removeCartItems(ids: string[]) {
  const cart = parseCart(readCart());
  for (const id of ids) delete cart[id];
  return saveCart(cart);
}

function saveCart(cart: Record<string, number>) {
  try {
    localStorage.setItem(cartKey, JSON.stringify(cart));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(cartChanged));
  return true;
}
