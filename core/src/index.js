/**
 * Awesome Checkout: checkout de una sola página para los 21 países de habla hispana.
 *
 *   import { montarCheckout } from './awesome-checkout.js';
 *   const checkout = montarCheckout(document.querySelector('#checkout'), { nombre: 'Mi tienda' });
 *   checkout.desmontar();
 *
 * Mapa del código:
 *   estado.js     lo que escribe la persona (S) y lo que responde la tienda (T)
 *   flujo.js      qué campo aparece y cuándo
 *   paises/       lo que cambia en cada país
 *   direccion/    leer, corregir ciudad, escribir y mapa
 *   persona/      nombre, celular, documento y correo
 *   pedido/       carrito, envío y pago
 *   tiendas/      conectores: local, WooCommerce y remota (Shopify o tu servidor)
 */
import { $ } from './util.js';
import { PAISES, paisProbable } from './paises/index.js';
import { bandera } from './persona/celular.js';
import { elegir } from './hoja.js';
import { iniciarEstado, op, pedir, R, S, senal, terminarEstado } from './estado.js';
import { plantilla } from './plantilla.js';
import { abrirSiguiente, pararFlujo, pintarFlujo } from './flujo.js';
import { alternarModo, marcarModo, pintarDireccion } from './direccion/index.js';
import { pintarQuien } from './persona/index.js';
import { olvidarDestino, refrescar } from './pedido/index.js';
import { eventosCarrito } from './pedido/carrito.js';
import { botonPago, soltarBoton } from './pedido/pago.js';
import { guardadoDeTienda, iniciarGuardado, pararGuardado, recuperar, recuperarPais } from './guardado.js';
import { pararRelevo } from './relevo.js';
import { detener } from './animar.js';
import { tiendaLocal } from './tiendas/local.js';

export { tiendaLocal } from './tiendas/local.js';
export { tiendaRemota } from './tiendas/remota.js';
export { tiendaWoo } from './tiendas/woocommerce.js';
export { leerDireccion } from './direccion/leer.js';
export { codigoRegion, paisShopify } from './paises/index.js';
/** Países disponibles: { CO: 'Colombia', ... } */
export const NOMBRES = Object.fromEntries(Object.entries(PAISES).map(([k, p]) => [k, p.nombre]));

/** Todo se puede cambiar desde montarCheckout(elemento, { ... }). */
const DE_FABRICA = {
  pais: '',                     // código del país: 'CO', 'MX', 'ES'... Con uno solo no se pregunta nada
  paises: null,                 // varios: ['CO', 'MX'] o 'todos'. Empieza en `pais` o, si no lo dices, en el de la persona
  nombre: 'Awesome Store',      // título de la franja superior
  volver: '/',                  // a dónde lleva "Volver a la tienda"
  franja: true,                 // false si tu sitio ya tiene encabezado
  documento: null,              // null: donde se acostumbra pedirlo. true o false para decidirlo tú
  modo: 'escribir',             // o 'mapa'
  origen: '',                   // ciudad desde donde sale el camión; vacío, la capital
  llave: 'awesome-checkout',    // nombre del guardado en el navegador
  bancos: null,                 // lista para PSE; null, los principales
  tienda: null,                 // conector; sin él, muestra la tienda de demostración
  alComprar: null               // (pedido, respuesta) => {}  útil para analítica
};

let montado = null; // hay un checkout por página

export function montarCheckout(elemento, opciones = {}) {
  montado?.desmontar();
  const o = { ...DE_FABRICA, ...opciones }; o.tienda ||= tiendaLocal(); o.demo = !!o.tienda.demo;
  o.lista = (o.paises === 'todos' ? Object.keys(PAISES) : o.paises || [o.pais || 'CO']).filter(c => PAISES[c]); if (!o.lista.length) o.lista = ['CO'];
  if (o.pais && PAISES[o.pais] && !o.lista.includes(o.pais)) o.lista.unshift(o.pais);
  o.base = PAISES[o.pais] ? o.pais : o.lista[0]; o.paisInicial = PAISES[o.pais] ? o.pais : paisProbable(o.lista) || o.base;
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
  recuperarPais();
  try { await pedir(t => t.cargar(guardadoDeTienda(), { pais: S.pais, base: op.base })); }
  catch (e) {
    if (mia.aborted) return;
    $('#flujo').innerHTML = '<p class="font-semibold" role="alert"></p><button type="button" class="link mt-3">Reintentar</button>';
    $('#flujo p').textContent = e.message || 'No pudimos cargar tu pedido.';
    $('#flujo button').onclick = () => arrancar(mia); return;
  }
  if (mia.aborted) return;
  soltarBoton(); eventosCarrito(); $('#pagar2').onclick = () => $('#payForm')?.requestSubmit();
  montarCampos(true); iniciarGuardado();
  // Si vuelve atrás desde la pasarela, el botón de pagar revive
  addEventListener('pageshow', e => { if (e.persisted) { soltarBoton(); iniciarGuardado(); botonPago(); } }, { signal: mia });
}

/** Pinta los campos del país actual. `conGuardado` repone lo que la persona ya había escrito. */
function montarCampos(conGuardado) {
  olvidarDestino(); pintarFlujo();
  const habia = conGuardado ? recuperar() : 0;
  $('#verMapa').onclick = alternarModo; if ($('#verPais')) $('#verPais').onclick = pedirPais;
  marcarModo(); pintarQuien(); refrescar(); pintarDireccion();
  for (let i = 0; i < Math.max(1, habia); i++) abrirSiguiente(true);
  refrescar();
}

/** Cambia el país de la entrega. El nombre, el celular y el correo se conservan; dirección, documento y pago empiezan de cero. */
async function pedirPais() {
  const nombres = [...op.lista].sort((a, b) => PAISES[a].nombre.localeCompare(PAISES[b].nombre, 'es'));
  const c = await elegir({ titulo: '¿A qué país?', buscar: nombres.length > 8 ? 'Busca tu país' : '', valor: S.pais, op: nombres.map(k => ({ v: k, t: PAISES[k].nombre, i: bandera(k) })) });
  if (!c || c === S.pais) return $('#verPais')?.focus();
  const mia = senal; S.pais = c; S.pay = ''; S.cuotas = 1;
  Object.assign(S.dir.mapa, { line: '', city: '', dept: '', extra: '', cp: '', typed: false, lat: null, lng: null });
  Object.assign(S.dir.escribir, { texto: '', city: '', dept: '', manual: false, auto: '', p: null });
  Object.assign(S.who, { doc: '', tipo: '', tipoFijo: false }); if (!S.who.phone) S.who.pais = '';
  try { await pedir(t => t.pais?.(c)); } catch { /* la tienda lo recibe otra vez con la ciudad */ }
  if (mia.aborted) return;
  pararFlujo(); const viejo = $('#flujo'), nuevo = viejo.cloneNode(false); viejo.replaceWith(nuevo); // sin los eventos del país anterior
  montarCampos(false); $('#txt, #q')?.focus({ preventScroll: true });
}
