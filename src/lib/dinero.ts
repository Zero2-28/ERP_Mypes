// Todo el dinero se maneja en céntimos (enteros).

const numero = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// 118000 -> "S/ 1,180.00"
export function soles(centimos: number): string {
  return `S/ ${numero.format(centimos / 100)}`;
}

// Los precios incluyen IGV de 18 %: base = total / 1.18.
export function desglosarIGV(total: number): { base: number; igv: number; total: number } {
  const base = Math.round(total / 1.18);
  return { base, igv: total - base, total };
}
