/**
 * Formatos y dígitos de verificación de los documentos de cada país.
 * Cada revisión recibe el documento limpio (sin puntos ni guiones) y responde '' si está bien, o qué está mal.
 */
export const miles = d => d.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
/** partes('-', 3, 7, 1) escribe 001-1234567-8 */
export const partes = (sep, ...n) => v => { const o = []; let i = 0; for (const x of n) { if (i < v.length) o.push(v.slice(i, i + x)); i += x; } return o.join(sep) + v.slice(i); };

const suma = (v, pesos) => pesos.reduce((t, p, i) => t + p * v[i], 0);
const NO = 'Revisa el número: no coincide.';

/** NIT de Colombia: responde el dígito que debería tener. */
export function dvNit(n) {
  const s = [...n].reverse().reduce((a, x, i) => a + x * [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71][i], 0) % 11;
  return s > 1 ? 11 - s : s;
}
export const cuit = v => { const d = 11 - suma(v, [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11; return (d === 11 ? 0 : d === 10 ? 9 : d) === +v[10] ? '' : NO; };
export const rucPe = v => /^(10|15|16|17|20)/.test(v) && (11 - suma(v, [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11) % 10 === +v[10] ? '' : NO;
export const rut = {
  fmt: v => v.length < 2 ? v : miles(v.slice(0, -1)) + '-' + v.slice(-1),
  revisar: v => {
    if (!/^\d+[\dK]$/.test(v)) return 'Son números y al final un número o K.';
    const s = [...v.slice(0, -1)].reverse().reduce((t, x, i) => t + x * (2 + i % 6), 0), d = 11 - s % 11;
    return (d === 11 ? '0' : d === 10 ? 'K' : String(d)) === v.at(-1) ? '' : NO;
  }
};
export const cedulaEc = v => { const s = [...v.slice(0, 9)].reduce((t, x, i) => { const n = x * (i % 2 ? 1 : 2); return t + (n > 9 ? n - 9 : n); }, 0); return (10 - s % 10) % 10 === +v[9] ? '' : NO; };
export const luhn = v => { const s = [...v].reverse().reduce((t, x, i) => { const n = x * (i % 2 ? 2 : 1); return t + (n > 9 ? n - 9 : n); }, 0); return s % 10 ? NO : ''; };
export const dui = v => (10 - suma(v, [9, 8, 7, 6, 5, 4, 3, 2]) % 10) % 10 === +v[8] ? '' : NO;
export const dpi = v => suma(v, [2, 3, 4, 5, 6, 7, 8, 9]) % 11 === +v[8] ? '' : NO;
export const ciUy = {
  fmt: v => v.length < 7 ? miles(v) : miles(v.slice(0, -1)) + '-' + v.slice(-1),
  revisar: v => { const x = v.padStart(8, '0'); return (10 - suma(x, [2, 9, 8, 7, 6, 3, 4]) % 10) % 10 === +x[7] ? '' : NO; }
};
export const rucPy = v => { const s = [...v.slice(0, -1)].reverse().reduce((t, x, i) => t + x * (2 + i % 10), 0) % 11; return (s > 1 ? 11 - s : 0) === +v.at(-1) ? '' : NO; };
export const rif = v => { const l = { V: 1, E: 2, J: 3, P: 4, G: 5 }[v[0]], d = 11 - (l * 4 + suma(v.slice(1), [3, 2, 7, 6, 5, 4, 3, 2])) % 11; return (d > 9 ? 0 : d) === +v[9] ? '' : NO; };
const letra = n => 'TRWAGMYFPDXBNJZSQVHLCKE'[n % 23];
export const dniEs = v => !/^\d{8}[A-Z]$/.test(v) ? 'Son 8 números y una letra.' : letra(+v.slice(0, 8)) === v[8] ? '' : 'La letra no coincide. Revisa el número.';
export const nieEs = v => !/^[XYZ]\d{7}[A-Z]$/.test(v) ? 'Empieza por X, Y o Z, con 7 números y una letra.' : letra(+('XYZ'.indexOf(v[0]) + v.slice(1, 8))) === v[8] ? '' : 'La letra no coincide. Revisa el número.';
export const rfc = v => /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/.test(v) ? '' : 'Son 3 o 4 letras, la fecha y 3 caracteres más.';
export const curp = v => /^[A-Z]{4}\d{6}[HMX][A-Z]{5}[A-Z0-9]\d$/.test(v) ? '' : 'Revisa la CURP: tiene 18 caracteres.';
