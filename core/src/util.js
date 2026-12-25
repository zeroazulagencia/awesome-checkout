/** Utilidades pequeñas que usa todo el checkout. */
import { R, T } from './estado.js';
import { pais } from './paises/index.js';

/** Busca SIEMPRE dentro del checkout, nunca en el resto de la página. */
export const $ = (s, r = R) => r.querySelector(s);
export const $$ = (s, r = R) => [...r.querySelectorAll(s)];

/** Escapa texto antes de meterlo en HTML. Todo lo que venga de una persona o de la tienda pasa por aquí. */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Minúsculas y sin tildes, sin cambiar el largo del texto (así se pueden comparar posiciones). */
export function norm(s) { return [...String(s ?? '').normalize('NFC')].map(c => c.normalize('NFD')[0]).join('').toLowerCase(); } // con `function` porque paises/ la usa al cargar

export const digitos = s => String(s || '').replace(/\D/g, '');

/** Precio con el formato de la tienda o, si no dice, el del país: $219.000, S/ 82.00, 19,50 €. `auto`: sin centavos cuando son cero. */
export const dinero = n => formatear(n, T?.moneda || pais().moneda);
export function formatear(n, { prefijo = '$', sufijo = '', decimales = 0, auto = false, idioma = 'es-CO' }) {
  n = Number(n || 0); const d = auto && Number.isInteger(+n.toFixed(decimales)) ? 0 : decimales;
  return prefijo + n.toLocaleString(idioma, { minimumFractionDigits: d, maximumFractionDigits: d }) + sufijo;
}

/** true si la persona pidió menos movimiento en su sistema. */
export const calma = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Palabras que unen apellidos: "de la Hoz", "del Carmen". */
export const UNEN = /^(de|del|la|las|los|san|y|da|dos|von|van)$/i;
export const mayus = p => UNEN.test(p) ? p.toLowerCase() : p.split('-').map(x => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).join('-');

/** Cuántas letras separan dos palabras (cambiadas, sobrantes, faltantes o intercambiadas). */
export function distancia(a, b) {
  const f = [...Array(a.length + 1)].map((_, i) => [i, ...Array(b.length).fill(0)]); f[0] = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    f[i][j] = Math.min(f[i - 1][j] + 1, f[i][j - 1] + 1, f[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) f[i][j] = Math.min(f[i][j], f[i - 2][j - 2] + 1);
  }
  return f[a.length][b.length];
}
