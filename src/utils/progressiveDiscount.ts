export function getProgressiveDiscount(totalItems: number) {
  if (totalItems >= 10) return 0.4; // 40%
  if (totalItems >= 6) return 0.3;  // 30%
  //if (totalItems >= 3) return 0.15; // opcional
  return 0;
}