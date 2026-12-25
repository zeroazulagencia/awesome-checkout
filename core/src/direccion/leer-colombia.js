/**
 * Lee una dirección colombiana escrita de cualquier forma y la ordena:
 *   "cra 42 d 50 sur 40 casa 117 envigad" -> Carrera 42D # 50 Sur-40, Casa 117, Envigado, Antioquia
 * No toca la pantalla: se puede usar y probar sola.
 */
import { mayus, norm } from '../util.js';
import CO from '../paises/co.js';
import { parecidas } from './ciudades.js';

export const VIA_RE = /\b(avenida\s+(?:calle|carrera)|av\.?\s*(?:calle|cll?|carrera|cra|kr)|avenida|av|autopista|calle|cll|cl|carrera|cra|crr|kra|kr|cr|diagonal|diag|dg|transversal|transv|trans|tv|tr|circular|circ|cq)\.?\s*(\d{1,3}(?:\s?[a-h](?![a-z]))?(?:\s?bis)?(?:\s(?:sur|norte|este|oeste)\b)?)/;
export const RURAL_RE = /\b(vereda|finca|km|kilometro|manzana|mz|corregimiento|parcela)\b/;
export function nombreVia(v) {
  v = v.replace(/\./g, ' ').replace(/\s+/g, ' ').trim();
  if (/^av\w* (calle|cl)/.test(v)) return 'Avenida Calle';
  if (/^av\w* (carrera|cra|kr)/.test(v)) return 'Avenida Carrera';
  if (v.startsWith('av')) return 'Avenida';
  if (v.startsWith('aut')) return 'Autopista';
  if (v.startsWith('ca') && v !== 'calle' || /^(cra|crr|kra|kr|cr)$/.test(v)) return 'Carrera';
  if (v.startsWith('ci') || v === 'cq') return 'Circular';
  if (v.startsWith('d')) return 'Diagonal';
  if (v.startsWith('t')) return 'Transversal';
  return 'Calle';
}
export const pulirNum = s => (s || '').trim().replace(/(\d)\s+([a-h])\b/i, '$1$2').replace(/\d[a-h]\b/i, m => m.toUpperCase()).replace(/\b(bis|sur|norte|este|oeste)\b/gi, m => m[0].toUpperCase() + m.slice(1).toLowerCase());

export function leerColombia(raw) {
  const COLOMBIA = CO.deptos, PRINCIPALES = CO.principales;
  let t = raw.normalize('NFC').replace(/\s+/g, ' ').replace(/\b(?:n[°º]|nro\.?|no\.?|num\.?|n[uú]mero)\s*(?=\d)/gi, '# ');
  const r = { via: '', n1: '', n2: '', n3: '', extra: '', city: '', dept: '', rural: false };
  const cortar = (i, len) => { t = t.slice(0, i) + ' , ' + t.slice(i + len); };
  // 1. La vía y sus números
  const v = VIA_RE.exec(norm(t));
  if (v) {
    r.via = nombreVia(v[1]); r.n1 = pulirNum(v[2]);
    const resto = norm(t).slice(v.index + v[0].length);
    const n = /^\s*(?:#|con|,)?\s*#?\s*(\d{1,3}(?:\s?[a-h](?![a-z]))?(?:\s?bis)?(?:\s(?:sur|norte|este|oeste)\b)?)(?:\s*[-–]\s*|\s+)?(\d{1,3}(?!\d))?(?:\s(?:sur|norte|este|oeste)\b)?/.exec(resto);
    if (n) { r.n2 = pulirNum(n[1]); r.n3 = n[2] || ''; }
    cortar(v.index, v[0].length + (n ? n[0].length : 0));
  }
  // 2. Departamento y ciudad (si el nombre se repite, manda el departamento escrito)
  const buscar = name => { const m = [...norm(t).matchAll(new RegExp('\\b' + norm(name).replace(/\./g, '\\.?').replace(/ /g, '\\s+') + '(?![a-z])', 'g'))].pop(); return m && { i: m.index, len: m[0].length }; };
  const bog = /\bbogota(?:\s*,?\s*d\.?\s?c\.?(?![a-z]))?/.exec(norm(t));
  if (bog) { r.city = 'Bogotá'; r.dept = 'Bogotá D.C.'; cortar(bog.index, bog[0].length); }
  else {
    const depts = Object.keys(COLOMBIA).filter(d => buscar(d)).sort((a, b) => b.length - a.length);
    const todas = Object.entries(COLOMBIA).flatMap(([d, cs]) => cs.map(c => ({ c, d, hit: buscar(c) }))).filter(x => x.hit)
      .sort((a, b) => (depts.includes(b.d) - depts.includes(a.d)) || (PRINCIPALES.includes(b.c) - PRINCIPALES.includes(a.c)) || b.c.length - a.c.length || b.hit.i - a.hit.i);
    if (todas[0]) { r.city = todas[0].c; r.dept = todas[0].d; cortar(todas[0].hit.i, todas[0].hit.len); }
    const d = r.dept || depts[0]; const dh = d && buscar(d);
    if (dh) { r.dept = d; cortar(dh.i, dh.len); }
    if (!r.city) { // mal escrita: se corrige si es clara, si no se pregunta
      const s = parecidas(t, r.dept, CO);
      if (s[0]?.seguro) { r.city = s[0].c; r.dept = s[0].d; r.corregida = s[0].w; cortar(s[0].i, s[0].len); } else r.sug = s;
    }
  }
  // 3. Lo que sobra es apto, torre, barrio...
  let extra = t.replace(/\bcolombia\b/gi, ' ').split(',').map(x => x.replace(/^[\s.#–-]+|[\s.#–-]+$/g, '').replace(/\s+/g, ' ')).filter(Boolean).join(', ');
  if (!r.via && RURAL_RE.test(norm(extra))) { r.rural = true; r.texto = extra; extra = ''; }
  // "casa 117 valle jardin" -> "Casa 117, Valle Jardin"
  r.extra = extra.split(' ').map(mayus).join(' ').replace(/\b(Casa|Apto|Apartamento|Torre|Bloque|Interior|Int|Oficina|Local|Piso) (\S*\d\S*) (?=\S)/g, '$1 $2, ');
  r.linea = r.rural ? r.texto : r.n3 ? `${r.via} ${r.n1} # ${r.n2}-${r.n3}` : '';
  r.avance = r.via ? `${r.via} ${r.n1}${r.n2 ? ' # ' + r.n2 : ''}` : '';
  r.falta = r.linea ? '' : r.via ? 'Falta el número.' : 'Falta la calle o carrera.';
  return r;
}
