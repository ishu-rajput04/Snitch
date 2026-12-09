const BAG_STORAGE_KEY = "snitch_bag";
const WISHLIST_STORAGE_KEY = "snitch_wishlist";

export function readBag() {
  try {
    const raw = localStorage.getItem(BAG_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeBag(items) {
  try {
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function addItemToBag(currentBag, product, size = "M", quantity = 1) {
  const safeQty = Math.max(1, Number(quantity) || 1);
  const idx = currentBag.findIndex(
    (entry) => entry.product?._id === product._id && entry.size === size
  );

  if (idx >= 0) {
    return currentBag.map((entry, i) =>
      i === idx ? { ...entry, quantity: entry.quantity + safeQty } : entry
    );
  }

  return [...currentBag, { product, size, quantity: safeQty }];
}

export function readWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeWishlist(ids) {
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or private mode errors
  }
}
