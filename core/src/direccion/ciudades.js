/** Ciudades mal escritas o ausentes: corrige, sugiere y busca pistas en el mapa. */
import { distancia, norm } from '../util.js';
import { deptDe, emparejar, PRINCIPALES, todasCiudades } from '../datos/colombia.js';
import { elegir } from '../hoja.js';

export const APODOS = { mde: 'Medellín', med: 'Medellín', medallo: 'Medellín', bog: 'Bogotá', bta: 'Bogotá', bga: 'Bucaramanga', bquilla: 'Barranquilla', quilla: 'Barranquilla', ctg: 'Cartagena', smr: 'Santa Marta', vcio: 'Villavicencio', villao: 'Villavicencio' };
export const USAN_SUR = ['Bogotá', 'Medellín', 'Envigado', 'Itagüí', 'Sabaneta', 'La Estrella', 'Soacha'];
export const NO_CIUDAD = /^(casa|apto|apartamento|torre|bloque|piso|barrio|local|oficina|interior|conjunto|edificio|unidad|sur|norte|este|oeste|valle|villa|santa|san|puerto|colombia)$/;

// Busca en el texto sobrante (sin la vía) algo que se parezca a una ciudad.
// seguro = se puede aplicar solo; si no, se ofrece como opción.
export function parecidas(t, dept) {
  const s = norm(t), p = [...s.matchAll(/[a-z]+/g)].map(m => ({ w: m[0], i: m.index, f: m.index + m[0].length })), out = [];
  const lista = todasCiudades().map(x => ({ ...x, n: norm(x.c) }));
  p.forEach((a, k) => [1, 2, 3].forEach(n => {
    const z = p[k + n - 1]; if (!z || (n > 1 && /[^a-z ]/.test(s.slice(a.i, z.f)))) return;
    const w = s.slice(a.i, z.f).replace(/\s+/g, ' '); if (w.length < 3 || NO_CIUDAD.test(w)) return;
    const ult = !/[a-z0-9]/.test(s.slice(z.f).replace(/colombia/, '')), pos = { i: a.i, len: z.f - a.i, w: t.slice(a.i, z.f), ult };
    if (APODOS[w] && ult) return out.push({ c: APODOS[w], d: deptDe(APODOS[w]), dist: 0, seguro: true, ...pos });
    const barrio = /\b(barrio|urbanizacion|conjunto|edificio) $/.test(s.slice(0, a.i)); // "barrio bello" no es la ciudad
    if (w.length < 4 && !ult) return;
    for (const x of lista) {
      const dist = distancia(w, x.n), faltan = x.n.startsWith(w) ? x.n.length - w.length : 99;
      const cerca = dist <= (w.length > 5 ? 2 : 1) && (w.length > 3 || PRINCIPALES.includes(x.c)), corta = ult && faltan < 99 && w.length > 3;
      if (!cerca && !corta) continue;
      const seguro = ult && !barrio && w.length > 4 && (w.length > 5 || (dist <= 1 && PRINCIPALES.includes(x.c))) && (dist <= 1 || faltan <= 2 || (dist === 2 && w.length > 7));
      out.push({ c: x.c, d: x.d, dist: Math.min(dist, 1 + faltan / 6), seguro, ...pos });
    }
  }));
  out.sort((a, b) => ((b.d === dept) - (a.d === dept)) || (b.ult - a.ult) || a.dist - b.dist || (PRINCIPALES.includes(b.c) - PRINCIPALES.includes(a.c)));
  const u = out.filter((x, i) => out.findIndex(y => y.c === x.c && y.d === x.d) === i).slice(0, 3);
  if (u[1] && u[1].dist <= u[0].dist && u[1].ult === u[0].ult && (u[1].d === dept) === (u[0].d === dept)) u[0].seguro = false; // empate: mejor preguntar
  return u;
}

// ¿En qué ciudades existe esa vía? Devuelve hasta 4, la placa exacta primero
export const memoVias = {};
export async function ciudadesDeVia(p) {
  const via = `${p.via} ${p.n1}`.replace(/ (Sur|Norte|Este|Oeste)$/, ''), num = `${p.n2}-${p.n3}`, k = via + num; if (memoVias[k]) return memoVias[k];
  const pide = q => fetch('https://photon.komoot.io/api/?limit=30&bbox=-82,-4.3,-66.8,13.5&q=' + encodeURIComponent(q)).then(r => { if (!r.ok) throw 0; return r.json(); });
  const rs = (await Promise.all([pide(`${via} ${p.n2} ${p.n3}`), pide(via)])).flatMap(r => r.features);
  const pts = {}, plano = s => norm(s).replace(/\s/g, '');
  for (const f of rs) {
    const q = f.properties; if (q.countrycode !== 'CO' || plano(q.street || q.name).replace(/(sur|norte|este|oeste)$/, '') !== plano(via)) continue;
    const e = emparejar(q.city || q.county, q.state); if (!deptDe(e.city)) continue;
    const n = e.city + '|' + e.dept; pts[n] = Math.max(pts[n] || 0, plano(q.housenumber) === plano(num) ? 2 : 1);
  }
  let l = Object.entries(pts).sort((a, b) => b[1] - a[1]).map(([n]) => { const [c, d] = n.split('|'); return { c, d }; });
  if (/Sur\b/.test(p.n1 + ' ' + p.n2)) { const s = l.filter(x => USAN_SUR.includes(x.c)); if (s.length) l = s; }
  return memoVias[k] = l.slice(0, 4);
}
export async function buscarCiudad() {
  const v = await elegir({ titulo: '¿En qué ciudad?', buscar: 'Busca tu ciudad', op: todasCiudades().sort((a, b) => a.c.localeCompare(b.c, 'es')).map(x => ({ v: x.c + '|' + x.d, t: x.c, s: x.d === 'Bogotá D.C.' ? '' : x.d })) });
  return v && { c: v.split('|')[0], d: v.split('|')[1] };
}
