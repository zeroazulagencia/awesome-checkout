/** El pedido (columna derecha): conecta los toques de la persona con la tienda y repinta lo que cambió. */
import { $ } from '../util.js';
import { pedir, senal, S } from '../estado.js';
import { revisarFlujo, visible } from '../flujo.js';
import { pintarCarrito, pintarTotales } from './carrito.js';
import { pintarEnvio } from './envio.js';
import { botonPago } from './pago.js';

/** Repinta todo lo que depende del dinero o de la ciudad. */
export function refrescar() {
  pintarCarrito(); pintarTotales();
  if (visible('envio')) pintarEnvio();
  if (visible('pago')) botonPago();
  revisarFlujo();
}

export const avisoCarrito = t => { $('#cartMsg').textContent = t; };

/** Hace un cambio en la tienda y repinta. Devuelve true si salió bien; si no, muestra por qué. */
export async function cambiar(fn) {
  const mia = senal; avisoCarrito('');
  try { await pedir(fn); if (!mia.aborted) refrescar(); return !mia.aborted; }
  catch (e) { if (!mia.aborted) { refrescar(); avisoCarrito(e.message || 'No se pudo. Intenta de nuevo.'); } return false; }
}

/** Cuando cambia la ciudad, la tienda recalcula envíos y total. */
let ultima = '';
export const olvidarDestino = () => { ultima = ''; S.quitado = null; };
export function avisarDestino(a) {
  const k = [a.city, a.dept, a.cp].join('|'); if (k === ultima || (!a.city && (!ultima || ultima === '||'))) return; ultima = k;
  cambiar(t => t.destino(a.city ? { pais: S.pais, ciudad: a.city, departamento: a.dept, codigoPostal: a.cp, linea: a.line, extra: a.extra } : null));
}
