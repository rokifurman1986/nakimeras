// Poštnina po ceniku Pošte Slovenije (MojPaket Midi, z DDV, velja od 1. 6. 2026)
export const BREZPLACNA_NAD = 79;
const TIERS: [number, number][] = [[2, 7.24], [5, 8.82], [10, 10.66], [15, 12.47], [20, 14.16], [25, 16.32], [31.5, 18.61]];
export const tezaKosarice = (cart: { product: any; quantity: number }[]) =>
  Math.round((cart.reduce((s, i) => s + (Number(i.product.teza_kg) || 1) * i.quantity, 0) * 1.05 + 0.2) * 100) / 100;
export function postnina(teza: number, sub: number) {
  if (sub >= BREZPLACNA_NAD) return 0;
  let t = teza, c = 0;
  while (t > 31.5) { c += 18.61; t -= 31.5; }
  c += (TIERS.find(([m]) => t <= m) || TIERS[TIERS.length - 1])[1];
  return Math.round(c * 100) / 100;
}
export const CENIK_POSTNINE = TIERS;
