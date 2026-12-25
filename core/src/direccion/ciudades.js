/** Ciudades mal escritas o ausentes: corrige, sugiere y busca pistas en el mapa. */
import { distancia, norm } from '../util.js';
import { buscarPueblo, deptDe, emparejar, pais } from '../paises/index.js';
import { elegir } from '../hoja.js';

export const USAN_SUR = ['Bogotá', 'Medellín', 'Envigado', 'Itagüí', 'Sabaneta', 'La Estrella', 'Soacha'];
export const NO_CIUDAD = /^(centro|casa|apto|apartamento|torre|bloque|piso|barrio|local|oficina|depto|dpto|departamento|colonia|zona|urbanizacion|residencial|sector|lote|manzana|cuadras|metros|entre|esquina|frente|interior|conjunto|edificio|unidad|sur|norte|este|oeste|valle|villa|santa|san|puerto|colombia)$/;

// Busca en el texto sobrante (sin la vía) algo que se parezca a una ciudad.
// seguro = se puede aplicar solo; si no, se ofrece como opción.
export function parecidas(t, dept, P = pais()) {
  const APODOS = P.sinonimos, PRINCIPALES = P.principales;
  const s = norm(t), p = [...s.matchAll(/[a-z]+/g)].map(m => ({ w: m[0], i: m.index, f: m.index + m[0].length })), out = [];
  const lista = P.ciudades;
  p.forEach((a, k) => [1, 2, 3].forEach(n => {
    const z = p[k + n - 1]; if (!z || (n > 1 && /[^a-z ]/.test(s.slice(a.i, z.f)))) return;
    const w = s.slice(a.i, z.f).replace(/\s+/g, ' '); if (w.length < 3 || NO_CIUDAD.test(w)) return;
    const ult = !/[a-z0-9]/.test(s.slice(z.f).replace(norm(P.nombre), '')), pos = { i: a.i, len: z.f - a.i, w: t.slice(a.i, z.f), ult };
    if (APODOS[w] && ult) return out.push({ c: APODOS[w], d: deptDe(APODOS[w], P), dist: 0, seguro: true, ...pos });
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

// ¿En qué ciudades existe esa calle? Devuelve hasta 4, la que tiene ese número primero
export const memoVias = {};
export async function ciudadesDeVia(p) {
  const P = pais(), co = P.codigo === 'CO', plano = s => norm(s).replace(/[^a-z0-9]/g, '').replace(/^(avenida|calle|jiron|paseo|bulevar|boulevard)/, m => co ? m : '');
  const via = co ? `${p.via} ${p.n1}`.replace(/ (Sur|Norte|Este|Oeste)$/, '') : p.calle, num = co ? `${p.n2}-${p.n3}` : p.numero, k = P.codigo + via + num;
  if (!via) return []; if (memoVias[k]) return memoVias[k];
  const pide = q => fetch(`https://photon.komoot.io/api/?limit=30&bbox=${P.caja}&q=` + encodeURIComponent(q)).then(r => { if (!r.ok) throw 0; return r.json(); });
  const rs = (await Promise.all([pide(`${via} ${num.replace('-', ' ')}`), pide(via)])).flatMap(r => r.features);
  const pts = {}, busco = plano(via);
  for (const f of rs) {
    const q = f.properties, esta = plano(q.street || q.name).replace(co ? /(sur|norte|este|oeste)$/ : /$^/, ''); if (q.countrycode !== (P.paisMapa || P.codigo) || (co ? esta !== busco : !esta.includes(busco))) continue;
    const e = emparejar({ ...q, city: q.city || q.county }); if (!deptDe(e.city)) continue;
    const n = e.city + '|' + e.dept; pts[n] = Math.max(pts[n] || 0, plano(q.housenumber) === plano(num) ? 2 : 1);
  }
  let l = Object.entries(pts).sort((a, b) => b[1] - a[1]).map(([n]) => { const [c, d] = n.split('|'); return { c, d }; });
  if (co && /Sur\b/.test(p.n1 + ' ' + p.n2)) { const s = l.filter(x => USAN_SUR.includes(x.c)); if (s.length) l = s; }
  return memoVias[k] = l.slice(0, 4);
}

/** Códigos postales que el mapa conoce para esa calle en esa ciudad. Se ofrecen, nunca se ponen solos. */
export async function codigosPostales(linea, a) {
  const P = pais(), r = await fetch(`https://photon.komoot.io/api/?limit=15&bbox=${P.caja}&q=` + encodeURIComponent(`${linea.replace(/[#,]/g, ' ')} ${a.city}`)); if (!r.ok) throw 0;
  const l = (await r.json()).features.map(f => f.properties).filter(q => q.countrycode === (P.paisMapa || P.codigo) && emparejar({ ...q, city: q.city || q.county }).city === a.city && P.cp.re.test(q.postcode || '') && (!P.cp.region || P.cp.region(q.postcode) === a.dept));
  return [...new Set(l.map(q => q.postcode))].slice(0, 3);
}

/** Todas las ciudades de la lista y, si ninguna sirve, las que conozca el mapa. Primero las de `dept`, si ya se sabe por el código postal. */
export async function buscarCiudad(dept) {
  const P = pais(), opcion = x => ({ v: x.c + '|' + x.d, t: x.c, s: norm(x.c) === norm(x.d) || x.d === 'Bogotá D.C.' ? '' : x.d });
  const v = await elegir({ titulo: '¿En qué ciudad?', buscar: 'Busca tu ciudad', op: [...P.ciudades].sort((a, b) => (b.d === dept) - (a.d === dept) || a.c.localeCompare(b.c, 'es')).map(opcion), mas: async q => (await buscarPueblo(q)).sort((a, b) => (b.dept === dept) - (a.dept === dept)).map(x => opcion({ c: x.city, d: x.dept })) });
  return v && { c: v.split('|')[0], d: v.split('|')[1] };
}
