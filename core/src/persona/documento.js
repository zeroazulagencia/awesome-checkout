/** Documento de identidad: detecta el tipo, le da formato y revisa el dígito de verificación. Los tipos están en cada país. */
import { S } from '../estado.js';
import { pais } from '../paises/index.js';

const PASAPORTE = { n: 'Pasaporte', min: 5, max: 12, letras: true };
export const docs = () => ({ ...pais().documentos, PA: PASAPORTE });

/** El primero cuya forma coincide; si ninguno, el más común del país. Con letras que no encajan, pasaporte. */
export function tipoDoc(v) {
  const l = Object.entries(pais().documentos), t = l.find(([, d]) => d.es?.test(v)); if (t) return t[0];
  return /[A-Z]/.test(v) && !l[0][1].letras ? 'PA' : l[0][0];
}
export const formatoDoc = (v, tipo) => docs()[tipo]?.fmt?.(v) ?? v;
export function estadoDoc() {
  const v = S.who.doc, d = docs()[S.who.tipo]; if (!v || !d) return { ok: false, t: '' };
  if (!d.letras && /\D/.test(v)) return { ok: false, mal: true, t: 'Este documento solo lleva números.' };
  if (v.length < d.min) return { ok: false, t: 'Sigue escribiendo' };
  if (v.length > d.max) return { ok: false, mal: true, t: `Tiene máximo ${d.max} caracteres.` };
  const mal = d.revisar?.(v); if (mal) return { ok: !!d.suave, mal: true, t: mal }; // suave: avisa, pero no frena la compra (hay documentos reales que no cumplen)
  return { ok: true, t: d.info?.(v) || '' };
}
export const documentoLimpio = () => { const d = docs()[S.who.tipo]; return d.limpiar?.(S.who.doc) ?? S.who.doc; };
