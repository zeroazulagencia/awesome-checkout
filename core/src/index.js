/**
 * Awesome Checkout: checkout colombiano de una sola página.
 *
 *   import { montarCheckout } from './awesome-checkout.js';
 *   const checkout = montarCheckout(document.querySelector('#checkout'), { nombre: 'Mi tienda' });
 *   checkout.desmontar();
 *
 * Mapa del código:
 *   estado.js     lo que escribe la persona (S) y lo que responde la tienda (T)
 *   flujo.js      qué campo aparece y cuándo
 *   direccion/    leer, corregir ciudad, escribir y mapa
 *   persona/      nombre, celular, documento y correo
 *   pedido/       carrito, envío y pago
 *   tiendas/      conectores: local, WooCommerce y remota (Shopify o tu servidor)
 */
import { $ } from './util.js';
import { iniciarEstado, op, pedir, R, senal, terminarEstado } from './estado.js';
import { plantilla } from './plantilla.js';
import { abrirSiguiente, pararFlujo, pintarFlujo } from './flujo.js';
import { alternarModo, marcarModo, pintarDireccion } from './direccion/index.js';
import { pintarQuien } from './persona/index.js';
import { olvidarDestino, refrescar } from './pedido/index.js';
import { eventosCarrito } from './pedido/carrito.js';
import { botonPago, soltarBoton } from './pedido/pago.js';
import { guardadoDeTienda, iniciarGuardado, pararGuardado, recuperar } from './guardado.js';
import { pararRelevo } from './relevo.js';
import { detener } from './animar.js';
import { tiendaLocal } from './tiendas/local.js';

export { tiendaLocal } from './tiendas/local.js';
export { tiendaRemota } from './tiendas/remota.js';
export { tiendaWoo } from './tiendas/woocommerce.js';
export { leerDireccion } from './direccion/leer.js';
export { CODIGOS } from './datos/colombia.js';

/** Todo se puede cambiar desde montarCheckout(elemento, { ... }). */
const DE_FABRICA = {
  nombre: 'Awesome Store',      // título de la franja superior
  volver: '/',                  // a dónde lleva "Volver a la tienda"
  franja: true,                 // false si tu sitio ya tiene encabezado
  documento: true,              // false para no pedir documento de identidad
  modo: 'escribir',             // o 'mapa'
  origen: 'Bogotá',             // ciudad desde donde sale el camión
  llave: 'awesome-checkout',    // nombre del guardado en el navegador
  bancos: ['Bancolombia', 'Banco Agrario', 'Banco AV Villas', 'Banco Caja Social', 'Banco de Bogotá', 'Banco de Occidente', 'Banco Popular', 'BBVA', 'Davivienda', 'Scotiabank Colpatria', 'Otro banco'],
  tienda: null,                 // conector; sin él, muestra la tienda de demostración
  alComprar: null               // (pedido, respuesta) => {}  útil para analítica
};

let montado = null; // hay un checkout por página

export function montarCheckout(elemento, opciones = {}) {
  montado?.desmontar();
  const o = { ...DE_FABRICA, ...opciones }; o.tienda ||= tiendaLocal(); o.demo = !!o.tienda.demo;
  iniciarEstado(elemento, o);
  R.classList.add('awco'); R.innerHTML = plantilla(o);
  const mia = senal;
  const yo = montado = {
    desmontar() {
      if (montado !== yo) return; montado = null;
      pararFlujo(); pararGuardado(); pararRelevo(); detener(elemento); terminarEstado();
      elemento.innerHTML = ''; elemento.classList.remove('awco');
    }
  };
  arrancar(mia);
  return yo;
}

async function arrancar(mia) {
  try { await pedir(t => t.cargar(guardadoDeTienda())); }
  catch (e) {
    if (mia.aborted) return;
    $('#flujo').innerHTML = '<p class="font-semibold" role="alert"></p><button type="button" class="link mt-3">Reintentar</button>';
    $('#flujo p').textContent = e.message || 'No pudimos cargar tu pedido.';
    $('#flujo button').onclick = () => arrancar(mia); return;
  }
  if (mia.aborted) return;
  soltarBoton(); olvidarDestino(); pintarFlujo(); eventosCarrito();
  const habia = recuperar();
  $('#verMapa').onclick = alternarModo; $('#pagar2').onclick = () => $('#payForm')?.requestSubmit();
  marcarModo(); pintarQuien(); refrescar(); pintarDireccion();
  for (let i = 0; i < Math.max(1, habia); i++) abrirSiguiente(true);
  refrescar(); iniciarGuardado();
  // Si vuelve atrás desde la pasarela, el botón de pagar revive
  addEventListener('pageshow', e => { if (e.persisted) { soltarBoton(); iniciarGuardado(); botonPago(); } }, { signal: mia });
}
