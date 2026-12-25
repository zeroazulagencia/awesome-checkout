/** Celular: país, formato mientras se escribe y validación por país (libphonenumber). */
import * as LPN from 'libphonenumber-js/max';
import { digitos } from '../util.js';
import { S } from '../estado.js';

export { LPN };
export const FRECUENTES = ['CO', 'VE', 'US', 'EC', 'MX', 'ES'];
export const nombrePais = c => new Intl.DisplayNames(['es'], { type: 'region' }).of(c);
export const bandera = c => String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt(0)));
export const indic = c => '+' + LPN.getCountryCallingCode(c);
export function formatoCel(d, pais) { return pais !== 'CO' ? new LPN.AsYouType(pais).input(d) : d.replace(/^(\d{3})(\d{1,3})(\d*)$/, (m, a, b, c) => [a, b, c].filter(Boolean).join(' ')); }
export function estadoCel() {
  const w = S.who, d = digitos(w.phone); if (!d) return { ok: false, t: '' };
  if (w.pais === 'CO') {
    if (d[0] !== '3') return { ok: false, mal: true, t: 'Los celulares de Colombia empiezan por 3.' };
    if (d.length < 10) return { ok: false, t: d.length === 9 ? 'Falta 1 dígito' : `Faltan ${10 - d.length} dígitos` };
  }
  const p = LPN.parsePhoneNumberFromString(d, w.pais);
  if (!p?.isValid()) return { ok: false, t: LPN.validatePhoneNumberLength(d, w.pais) === 'TOO_SHORT' ? 'Sigue escribiendo' : 'Ese número no existe en ' + nombrePais(w.pais) + '. Revísalo.' };
  if (p.getType() === 'FIXED_LINE') return { ok: false, mal: true, t: 'Parece un teléfono fijo. Necesitamos un celular.' };
  return { ok: true, t: '' };
}
