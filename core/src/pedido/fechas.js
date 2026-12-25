/** Días hábiles para calcular cuándo llega el pedido. Los festivos (de fecha fija) están en cada país. */
import { pais } from '../paises/index.js';

export function habiles(n) {
  const out = [], d = new Date();
  while (out.length < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !pais().festivos.includes(`${d.getMonth() + 1}-${d.getDate()}`)) out.push(new Date(d)); }
  return out;
}
export const dia = d => `${['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'][d.getDay()]} ${d.getDate()} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][d.getMonth()]}`;

/** De días hábiles [2, 4] a "mié 30 dic a lun 4 ene". El día 0 es el próximo hábil, cuando se despacha. */
export function llegada([a, b]) {
  const h = habiles(Math.max(a, b) + 1);
  return dia(h[a]) + (a === b ? '' : ' a ' + dia(h[b]));
}
