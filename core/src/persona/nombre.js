/** Separa nombre y apellido, y une "De la Hoz" en un solo bloque. */
import { mayus, norm, UNEN } from '../util.js';
import { S } from '../estado.js';
import SUG from '../datos/sugerencias.js';

const NOM = new Set(SUG.nombres.map(norm)), APE = new Set(SUG.apellidos.map(norm));

export function palabras(t) { // une "De la Hoz" o "del Carmen" en un solo bloque
  const out = []; let pre = '';
  for (const p of t.trim().split(/\s+/).filter(Boolean)) { if (UNEN.test(p)) pre += mayus(p) + ' '; else { out.push(pre + mayus(p)); pre = ''; } }
  if (pre && out.length) out[out.length - 1] += ' ' + pre.trim();
  return out;
}
export function partirNombre() {
  const w = S.who, p = palabras(w.name), n = p.length, base = x => norm(x.split(' ').pop());
  const sinApellido = n === 2 && NOM.has(base(p[1])) && !APE.has(base(p[1])); // "Juan Andrés"
  let k = n < 3 ? (sinApellido ? 2 : 1) : n > 3 ? n - 2 : NOM.has(base(p[1])) && (!APE.has(base(p[1])) || !APE.has(base(p[2]))) ? 2 : 1;
  if (w.corte && w.corte < n) k = w.corte;
  return { p, k, nombre: p.slice(0, k).join(' '), apellido: p.slice(k).join(' ') };
}
