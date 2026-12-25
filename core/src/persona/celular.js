/** Celular: país, formato mientras se escribe y validación por país (libphonenumber). */
import * as LPN from 'libphonenumber-js/max';
import { digitos } from '../util.js';
import { S } from '../estado.js';
import { pais } from '../paises/index.js';

export { LPN };
/** Primero el país de la entrega y sus vecinos. */
export const frecuentes = () => [...new Set([S.pais, ...pais().vecinos, 'US', 'ES', 'MX', 'CO'])].slice(0, 6);
/** "Celular", o "Móvil" en España. */
export const CEL = () => pais().celular || 'Celular';
export const nombrePais = c => new Intl.DisplayNames(['es'], { type: 'region' }).of(c);
export const bandera = c => String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt(0)));
export const indic = c => '+' + LPN.getCountryCallingCode(c);
/** Donde se marca un 0 antes (Ecuador, Uruguay, Paraguay, Venezuela, Cuba) se puede escribir con él o sin él. */
export function formatoCel(d, pais) {
  if (pais !== 'CO') {
    const t = new LPN.AsYouType(pais).input(d), i = indic(pais); if (d[0] === '0' || /\D/.test(t)) return pais === 'PY' && d[0] !== '0' ? d.replace(/^(\d{3})(\d+)$/, '$1 $2') : t;
    return new LPN.AsYouType().input(i + d).slice(i.length).trim();
  }
  return d.replace(/^(\d{3})(\d{1,3})(\d*)$/, (m, a, b, c) => [a, b, c].filter(Boolean).join(' '));
}
export function estadoCel(numero = S.who.phone, c = S.who.pais) {
  const w = { pais: c }, d = digitos(numero); if (!d) return { ok: false, t: '' };
  if (w.pais === 'CO') {
    if (d[0] !== '3') return { ok: false, mal: true, t: 'Los celulares de Colombia empiezan por 3.' };
    if (d.length < 10) return { ok: false, t: d.length === 9 ? 'Falta 1 dígito' : `Faltan ${10 - d.length} dígitos` };
  }
  const p = LPN.parsePhoneNumberFromString(d, w.pais);
  if (!p?.isValid()) return { ok: false, t: LPN.validatePhoneNumberLength(d, w.pais) === 'TOO_SHORT' ? 'Sigue escribiendo' : 'Ese número no existe en ' + nombrePais(w.pais) + '. Revísalo.' };
  if (p.getType() === 'FIXED_LINE' && w.pais !== 'AR') return { ok: false, mal: true, t: 'Parece un teléfono fijo. Necesitamos un ' + CEL().toLowerCase() + '.' };
  return { ok: true, t: '' };
}
/** Número internacional. Argentina lleva un 9 antes del área cuando es celular: +54 9 11... */
export function internacional(t, c) {
  const n = LPN.parsePhoneNumberFromString(digitos(t), c)?.number || digitos(t);
  return c === 'AR' ? n.replace(/^\+54(?!9)/, '+549') : n;
}
