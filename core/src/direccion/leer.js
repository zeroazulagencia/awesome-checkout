/**
 * Lee una dirección escrita de cualquier forma y la ordena según el país:
 *   "av corrientes 1234 piso 5 caba"   -> Avenida Corrientes 1234, Piso 5, Buenos Aires
 *   "10a avenida 5-20 zona 10 guate"   -> 10a Avenida 5-20, Zona 10, Ciudad de Guatemala
 * No toca la pantalla: se puede usar y probar sola. Responde:
 *   linea (completa, o '' si falta algo), avance (lo entendido hasta ahora), falta, calle, numero,
 *   extra (piso, barrio), city, dept, cp y sug (ciudades parecidas, si la escrita no es clara).
 */
import { mayus, norm } from '../util.js';
import { deptDe, pais } from '../paises/index.js';
import { NO_CIUDAD, parecidas } from './ciudades.js';
import { leerColombia } from './leer-colombia.js';

export const leerDireccion = (texto, codigo) => { const p = pais(codigo); return p.lector === 'colombia' ? leerColombia(texto) : leerGeneral(texto, p); };

/** Palabras que empiezan una calle, con sus abreviaturas. */
const TIPOS = Object.entries({
  Avenida: 'av avd avda avenida ave avn', Calle: 'c c/ cl cll calle', Bulevar: 'blvd blv bulevar boulevard bvd', Jirón: 'jr jiron', Pasaje: 'pje psje psj pasaje', Prolongación: 'prol prolongacion', Calzada: 'calz calzada', Cerrada: 'cda cerrada', Carretera: 'carr carretera ctra',
  Diagonal: 'diag diagonal', Transversal: 'transv transversal tv', Callejón: 'cjon callejon', Privada: 'priv privada', Circuito: 'circ circuito', Paseo: 'paseo pso pº', Plaza: 'plaza pza plza', Ronda: 'ronda rda', Camino: 'camino cno cam', Travesía: 'travesia', Autopista: 'autopista autop', Carrera: 'carrera cra',
  Urbanización: 'urb urbanizacion', Ciudadela: 'cdla ciudadela', Colonia: 'col colonia', Residencial: 'res residencial', Barrio: 'barrio', Reparto: 'reparto rpto', Rambla: 'rambla', Malecón: 'malecon', Alameda: 'alameda', Ruta: 'ruta', Sector: 'sector'
}).flatMap(([t, l]) => l.split(' ').map(x => [x, t]));
const TIPO = new Map(TIPOS);
/** Lugares, no vías: "Colonia Palmira, calle 2, casa 14". */
const ZONAS = ['Urbanización', 'Ciudadela', 'Colonia', 'Residencial', 'Barrio', 'Reparto', 'Sector'];
const NUM = /^\d{1,5}[a-z]?(?:[-/]\d{1,4}[a-z]?)?$/, ORDINAL = /^\d{1,3}(?:a|ª|o|º|ra|da|ta|va|er|do|to|mo|na)?$/, ECUADOR = /^[nseo]\d{1,3}[a-z]?(?:-\d{1,4})?$/;
const MARCA = /^(?:n|n[o°º]|num|numero|nro|#)$/, SUELTO = /^(?:s\/?n)$/;
const ID = /^(?:km|mz|mza|manzana|lt|lote|casa|solar|villa|bloque|blq|nave|parcela)$/; // hacen de número cuando no hay otro
const CORTA = /^(?:x|e\/|entre|esq|esquina|casi|frente|piso|apto|apt|apartamento|depto|dpto|dep|int|interior|torre|local|oficina|of|edif|edificio|zona|puerta|planta|escalera)$/;
const SENAS = /^(?:metros|mts?|m|varas|cuadras?|km)$/; // "200 metros norte": es una seña, no un número de casa
const RURAL = /\b(?:finca|vereda|caserio|aldea|comunidad|km|kilometro|parcela|rancho|ejido)\b/;
const limpia = s => norm(s).replace(/^#/, '').replace(/[.,]+$/, '');

/** Primera en mayúscula, con números romanos y siglas bien puestas. */
export function titulo(s) {
  const t = s.split(' ').filter(Boolean).map(w => /^(?:ii|iii|iv|vi|vii|viii|ix|xi|xii|xiii|xx|xxiii|s\/n)$/i.test(w) || /^[nsew]\d/i.test(w) || /^[a-z]\d*$/i.test(w) && !/^[yeo]$/i.test(w) ? w.toUpperCase() : /^\d/.test(w) ? (/^\d+(?:a|o|ra|da|ta|va|er|do|to|mo|na|bis)$/i.test(w) ? w.toLowerCase() : w.toUpperCase()) : /^al$/i.test(w) ? 'al' : /^[odl]'./i.test(w) ? w[0].toUpperCase() + "'" + w[2].toUpperCase() + w.slice(3).toLowerCase() : mayus(w)).join(' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Busca calle y número en un pedazo de texto (entre comas). */
function partirCalle(seg, p, hayOtroCp) {
  const T = [...seg.matchAll(/\S+/g)].map(m => ({ s: m[0], n: limpia(m[0]), i: m.index, f: m.index + m[0].length, hash: m[0].startsWith('#') })); if (!T.length) return null;
  const esCp = t => p.cp?.pide && !t.hash && p.cp.re.test(t.s) && !hayOtroCp;
  let j = 0, tipo = TIPO.get(T[0].n) || '', ini = 0; const nombre = [];
  if (tipo) { j = 1; nombre.push(tipo); }
  else if (T[1] && ORDINAL.test(T[0].n) && ['Avenida', 'Calle', 'Carrera', 'Diagonal'].includes(TIPO.get(T[1].n))) { tipo = TIPO.get(T[1].n); nombre.push(T[0].s, tipo); j = 2; }
  const k = j, fin = (num, f) => ({ calle: titulo(nombre.join(' ')), numero: num, ini, fin: f, tipo });
  for (; j < T.length; j++) {
    const t = T[j], hayNombre = nombre.length > (tipo && k === 1 ? 1 : 0);
    if (!hayNombre && (MARCA.test(t.n) || t.s === '#')) continue;
    if (hayNombre) {
      if (SUELTO.test(t.n)) return fin('S/N', t.f);
      if ((MARCA.test(t.n) || t.s === '#') && T[j + 1] && /^\d/.test(T[j + 1].n)) return fin(T[j + 1].s.replace(/^#|,$/g, '').toUpperCase(), T[j + 1].f);
      if (ID.test(t.n) && T[j + 1]) { // "Mz A Lt 5", "km 12", "casa 14"
        const o = []; let x = j; while (T[x + 1] && ID.test(T[x].n)) { o.push(titulo(T[x].s) + ' ' + T[x + 1].s.toUpperCase()); x += 2; } return fin(o.join(' '), T[x - 1].f);
      }
      if ((NUM.test(t.n) || (p.codigo === 'EC' && ECUADOR.test(t.n))) && !esCp(t)) {
        if (T[j + 1] && SENAS.test(T[j + 1].n)) return { senas: true, tipo, calle: '', numero: '' };
        return fin(t.s.replace(/^#|[.,]$/g, '').toUpperCase(), t.f);
      }
      if (CORTA.test(t.n)) return { ...fin('', t.i), corta: true };
    }
    if (esCp(t)) return { ...fin('', t.i), corta: true };
    nombre.push(t.s.replace(/\.$/, ''));
  }
  return fin('', seg.length);
}

function leerGeneral(raw, p) {
  let t = raw.normalize('NFC').replace(/[\n;]/g, ',').replace(/\s+/g, ' ').replace(/\b(?:c\.?\s?p\.?|c[oó]digo postal)\s*:?\s*(?=[a-z]?\d{4})/gi, ' ').replace(/#\s+(?=\d)/g, '#').replace(/\b(av|avda|avd|jr|psje|pje|blvd|urb|col|cdla|calz|carr|prol|mz|lt|km|res)\.(?=\S)/gi, '$1 ').replace(/\bc\/\s*(?=\S)/gi, 'Calle ').replace(/\b(mz|mza|lt|km)(?=\d)/gi, '$1 ');
  if (!p.nombreEsCiudad) { const n = norm(t), m = new RegExp(`(?<!\\b(?:de|del) )\\b${norm(p.nombre)}\\W*$`).exec(n); if (m?.index) t = t.slice(0, m.index); }
  t = t.replace(/^([^,\d]*[a-záéíóúñ][^,\d]*),\s*(?=(?:#|n[ºo°]?\.?\s?)?\d{1,4}[a-z]?(?:[\s,]|$))/i, '$1 '); // "Gran Vía, 28"
  // "col palmira calle 2" -> "col palmira, calle 2": el barrio va aparte de la calle
  t = t.split(',').map(s => { const T = s.trim().split(' '); if (!ZONAS.includes(TIPO.get(limpia(T[0])))) return s; const i = T.findIndex((w, k) => k > 1 && TIPO.has(limpia(w)) && !ZONAS.includes(TIPO.get(limpia(w))) && T[k + 1]); return i < 0 ? s : T.slice(0, i).join(' ') + ', ' + T.slice(i).join(' '); }).join(',');
  const r = { calle: '', numero: '', extra: '', city: '', dept: '', cp: '', linea: '', avance: '' };
  const cortar = (i, len) => { t = t.slice(0, i) + ' , ' + t.slice(i + len); };
  const cps = () => p.cp ? [...t.matchAll(new RegExp(p.cp.re.source, 'gi'))] : [];
  const sacarCp = () => { const m = cps().pop(); if (m) { r.cp = m[0].toUpperCase(); cortar(m.index, m[0].length); } };

  // 1. La calle y su número. En Puerto Rico el número suele ir antes: "63 Calle Fortaleza"
  const antes = p.numeroAntes && /^\s*(\d{1,5}[a-z]?)\s+(?=[a-z])/i.exec(t);
  if (antes && !p.cp.re.test(antes[1])) { r.numero = antes[1].toUpperCase(); t = t.slice(antes[0].length); }
  let zona = null, senas = false;
  if (!r.numero) {
    let base = 0; const otro = cps().length > 1;
    for (const seg of t.split(',')) {
      const c = partirCalle(seg, p, otro);
      if (c?.senas) { senas = true; break; }
      if (c?.numero) { if (ZONAS.includes(c.tipo) && t.slice(base + seg.length).split(',').some(s => { const x = partirCalle(s, p, otro); return x?.tipo && x.numero && !ZONAS.includes(x.tipo); })) { base += seg.length + 1; continue; } Object.assign(r, { calle: c.calle, numero: c.numero }); zona = [base + c.ini, c.fin - c.ini]; break; }
      base += seg.length + 1;
    }
    if (zona) cortar(...zona);
  }

  // 2. Código postal, ciudad y región
  sacarCp();
  const n0 = norm(t), hits = [];
  const hallar = (nombre, x) => { const m = [...n0.matchAll(new RegExp('(?<![a-z])' + norm(nombre).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+') + '(?![a-z])', 'g'))].pop(); if (m) hits.push({ ...x, i: m.index, len: m[0].length }); };
  p.ciudades.forEach(x => hallar(x.c, { c: x.c, d: x.d })); Object.entries(p.sinonimos).forEach(([s, c]) => hallar(s, { c, d: deptDe(c, p) }));
  Object.keys(p.deptos).forEach(d => hallar(d, { d })); Object.entries(p.otrasRegiones).forEach(([s, d]) => hallar(s, { d }));
  // "San José" dentro de "San José de Ocoa" no cuenta; y sin número, lo primero que se escribe es la calle
  const cabe = (a, b) => b.len > a.len && a.i >= b.i && a.i + a.len <= b.i + b.len, util = hits.filter(a => !hits.some(b => cabe(a, b)));
  const esCalle = h => !r.numero && (h.i === 0 && /[a-z0-9]/.test(n0.slice(h.len)) || new RegExp(`(?:^|[\\s,])(?:${TIPOS.map(x => x[0].replace('/', '\\/')).join('|')})\\.? (?:de |la |el )*$`).test(n0.slice(0, h.i)));
  const deptos = util.filter(h => !h.c && !esCalle(h)), porCp = r.cp && p.cp.region?.(r.cp), dicho = d => (d === porCp) * 2 + deptos.some(x => x.d === d);
  const cand = util.filter(h => h.c && !esCalle(h) && (!porCp || h.d === porCp || p.principales.includes(h.c))).sort((a, b) => dicho(b.d) - dicho(a.d) || (a.d === b.d ? (p.deptos[a.d][0] === a.c) - (p.deptos[b.d][0] === b.c) : 0) || b.i - a.i || p.principales.includes(b.c) - p.principales.includes(a.c));
  const x = cand[0]; r.dept = x?.d || porCp || deptos.sort((a, b) => b.i - a.i)[0]?.d || '';
  if (x) r.city = x.c; else if (p.cp?.ciudad?.includes(porCp)) r.city = p.deptos[porCp][0];
  // Quita la ciudad, su región y la capital ("Providencia, Santiago") de lo que sobra
  const fuera = [x, ...util.filter(h => h.d === r.dept && h !== x && !esCalle(h) && !(h.i < x?.i && /\bdel? $/.test(n0.slice(0, h.i))) && (!h.c || h.c === x?.c || h.c === p.deptos[h.d][0]))].filter(Boolean).filter((h, i, l) => l.findIndex(y => y.i === h.i) === i).sort((a, b) => b.i - a.i);
  fuera.forEach(h => { const antes = h.c ? 0 : (/(?<![a-z])(?:edo|estado|prov|provincia|departamento|region)\.?(?: de)? *$/.exec(n0.slice(0, h.i))?.[0].length || 0); cortar(h.i - antes, h.len + antes); }); // "edo aragua", "provincia de Salta"
  const juntar = s => s.split(',').map(y => y.replace(/^[\s.#–-]+|[\s.#–-]+$/g, '').replace(/\s+/g, ' ')).filter(Boolean);

  // 3. Sin número: donde no es obligatorio (o es rural) vale la dirección como la escribió
  let resto = juntar(t);
  if (antes && r.numero) { const c = resto.length ? partirCalle(resto[0], { ...p, cp: null }) : null; if (c) { r.calle = c.calle; resto[0] = resto[0].slice(c.fin).trim(); } }
  else if (!r.numero) {
    const c = !senas && resto.length ? partirCalle(resto[0], p) : null;
    if (c?.calle) { r.calle = c.calle; if (c.corta) resto = [resto[0].slice(c.fin).trim(), ...resto.slice(1)]; else resto.shift(); }
    else if (resto.length) { const s = resto.shift(); r.calle = s.charAt(0).toUpperCase() + s.slice(1); }
    r.libre = senas || p.numero === false || RURAL.test(norm(raw));
  }
  if (!r.city) { // mal escrita: se corrige si es clara, si no se pregunta
    const s = parecidas(t, r.dept, p);
    if (s[0]?.seguro) { const w = norm(s[0].w); r.city = s[0].c; r.dept = s[0].d; r.corregida = s[0].w; const quita = y => { const i = norm(y).lastIndexOf(w); return i < 0 ? y : (y.slice(0, i) + y.slice(i + w.length)).replace(/\s+/g, ' ').trim(); }; if (resto.some(y => norm(y).includes(w))) resto = resto.map(quita); else r.calle = quita(r.calle); }
    else {
      r.sug = s;
      // Con código postal ya se sabe la región: la última palabra suelta puede ser un pueblo que no está en la lista
      const pueblo = porCp && r.numero && resto.at(-1); if (pueblo && !/\d/.test(pueblo) && !NO_CIUDAD.test(limpia(pueblo.split(' ')[0])) && !CORTA.test(limpia(pueblo.split(' ')[0])) && !TIPO.has(limpia(pueblo.split(' ')[0]))) r.sug = [{ c: titulo(pueblo), d: porCp }, ...s.filter(y => norm(y.c) !== norm(pueblo))].slice(0, 3);
    }
  }
  r.extra = resto.filter(Boolean).map(titulo).join(', ').replace(/\b(Piso|Depto|Dpto|Apto|Apt|Torre|Casa|Int|Interior|Local|Zona|Oficina) ([^\s,]*\d[^\s,]*) (?=[A-ZÁÉÍÓÚÑ][a-záéíóúñ])/g, '$1 $2, ');

  // 4. Resultado
  const unir = p.signo === ',' ? ', ' : p.signo === '#' && /^\d/.test(r.numero) ? ' #' : ' ';
  r.avance = antes && r.numero && r.calle ? `${r.numero} ${r.calle}` : r.calle + (r.numero ? unir + r.numero : '');
  if (!r.calle) r.falta = 'Falta la calle.';
  else if (r.numero) { r.linea = r.avance; r.falta = ''; }
  else if (r.libre) { const ok = r.calle.length > 6 && /\s/.test(r.calle); r.linea = ok ? r.calle : ''; r.falta = ok ? '' : 'Falta más detalle.'; }
  else r.falta = 'Falta el número. Si no tiene, escribe s/n.';
  return r;
}
