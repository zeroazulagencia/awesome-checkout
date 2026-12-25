/** Días hábiles para calcular cuándo llega el pedido. */
export const FESTIVOS = ['1-1', '5-1', '7-20', '8-7', '12-8', '12-25']; // solo los de fecha fija
export function habiles(n) {
  const out = [], d = new Date();
  while (out.length < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !FESTIVOS.includes(`${d.getMonth() + 1}-${d.getDate()}`)) out.push(new Date(d)); }
  return out;
}
export const dia = d => `${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][d.getDay()]} ${d.getDate()} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][d.getMonth()]}`;

/** De días hábiles [2, 4] a "mié 30 dic a lun 4 ene". El día 0 es el próximo hábil, cuando se despacha. */
export function llegada([a, b]) {
  const h = habiles(Math.max(a, b) + 1);
  return dia(h[a]) + (a === b ? '' : ' a ' + dia(h[b]));
}
