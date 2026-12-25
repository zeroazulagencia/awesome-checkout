/** Correo: limpia espacios y mayúsculas, y detecta dominios mal escritos (gmial.com). */
import { distancia } from '../util.js';
import SUG from '../datos/sugerencias.js';
import { pais } from '../paises/index.js';

/** Los de siempre y los del país. */
export const dominios = () => [...SUG.dominios, ...(pais().correos || [])];

export function limpiarCorreo(v) {
  v = v.toLowerCase().replace(/\s/g, ''); const i = v.indexOf('@');
  return i < 0 ? v : v.slice(0, i + 1) + v.slice(i + 1).replace(/@/g, '').replace(/,/g, '.').replace(/\.{2,}/g, '.');
}
export const correoOk = v => /^[^\s@.][^\s@]*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(v);
export function dominioParecido(v) {
  const d = v.split('@')[1]; if (!d || d.length < 6 || dominios().includes(d)) return '';
  return SUG.dominios.slice(0, 5).map(x => [distancia(d, x), x]).filter(x => x[0] <= 2).sort((a, b) => a[0] - b[0])[0]?.[1] || '';
}
