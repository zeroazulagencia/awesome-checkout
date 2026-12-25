/** Documento de identidad: detecta el tipo, le pone puntos y revisa el dígito del NIT. */
import { S } from '../estado.js';

export const DOCS = { CC: 'Cédula de ciudadanía', CE: 'Cédula de extranjería', NIT: 'NIT (empresa)', TI: 'Tarjeta de identidad', PPT: 'Permiso por Protección Temporal', PA: 'Pasaporte' };
export function dvNit(n) { // dígito de verificación de la DIAN
  const s = [...n].reverse().reduce((a, x, i) => a + x * [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71][i], 0) % 11;
  return s > 1 ? 11 - s : s;
}
export function tipoDoc(v) {
  if (/[A-Z]/.test(v)) return 'PA';
  if (/^[89]\d{8,9}$/.test(v)) return 'NIT'; // las cédulas de 10 números empiezan por 1
  return 'CC';
}
export const miles = d => d.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export function formatoDoc(v, tipo) { return tipo === 'PA' ? v : tipo === 'NIT' ? miles(v.slice(0, 9)) + (v.length > 9 ? '-' + v[9] : '') : miles(v); }
export function estadoDoc() {
  const w = S.who, v = w.doc, n = v.length; if (!v) return { ok: false, t: '' };
  if (w.tipo === 'PA') return { ok: n >= 5, t: n < 5 ? 'Sigue escribiendo' : '' };
  if (/\D/.test(v)) return { ok: false, mal: true, t: 'Este documento solo lleva números.' };
  if (w.tipo === 'NIT') {
    if (n < 9) return { ok: false, t: `El NIT tiene 9 números. Llevas ${n}.` };
    const dv = dvNit(v.slice(0, 9));
    return n === 9 ? { ok: true, t: `Dígito de verificación: ${dv}` } : +v[9] === dv ? { ok: true, t: '' } : { ok: false, mal: true, t: `El dígito de verificación debería ser ${dv}. Revisa el número.` };
  }
  const [a, b] = { CC: [6, 10], CE: [6, 7], TI: [10, 11], PPT: [6, 8] }[w.tipo];
  if (n < a) return { ok: false, t: 'Sigue escribiendo' };
  if (n > b || (w.tipo === 'CC' && (n === 9 || (n === 10 && v[0] !== '1')))) return { ok: false, mal: true, t: w.tipo === 'CC' ? 'Una cédula tiene hasta 8 números, o 10 si empieza por 1.' : `Ese documento tiene máximo ${b} números.` };
  return { ok: true, t: '' };
}
