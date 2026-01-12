/**
 * Converts a normalized price (0-1) to a color on the green-red gradient
 * 0 = cheapest (green), 1 = most expensive (red)
 */
export function priceToColor(normalizedPrice: number): string {
  // Clamp value between 0 and 1
  const t = Math.max(0, Math.min(1, normalizedPrice));
  
  // Green: #22c55e (34, 197, 94)
  // Yellow: #eab308 (234, 179, 8) - midpoint
  // Red: #ef4444 (239, 68, 68)
  
  let r: number, g: number, b: number;
  
  if (t < 0.5) {
    // Green to Yellow (0 to 0.5)
    const localT = t * 2;
    r = Math.round(34 + (234 - 34) * localT);
    g = Math.round(197 + (179 - 197) * localT);
    b = Math.round(94 + (8 - 94) * localT);
  } else {
    // Yellow to Red (0.5 to 1)
    const localT = (t - 0.5) * 2;
    r = Math.round(234 + (239 - 234) * localT);
    g = Math.round(179 + (68 - 179) * localT);
    b = Math.round(8 + (68 - 8) * localT);
  }
  
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Calculates min and max prices from supermarket data
 */
export function getPriceRange(prices: number[]): { min: number; max: number } {
  if (prices.length === 0) {
    return { min: 0, max: 0 };
  }
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
}

/**
 * Normalizes a price to a 0-1 range based on min/max
 */
export function normalizePrice(price: number, min: number, max: number): number {
  if (max === min) return 0.5;
  return (price - min) / (max - min);
}
