/**
 * El flujo: cada campo que queda bien hace aparecer el siguiente. No hay pasos ni botón "continuar".
 * Para agregar un campo: súmalo a crearBloques, píntalo en cuerpo('id') y listo.
 */
import { $, calma } from './util.js';
import { entrar, rebote } from './animar.js';
import { envioElegido, op, S, T } from './estado.js';
import { bandera, CEL } from './persona/celular.js';
import { pais } from './paises/index.js';
import { direccion } from './direccion/index.js';
import { errorDe } from './persona/index.js';
import { pintarEnvio } from './pedido/envio.js';
import { pintarPago } from './pedido/pago.js';

/** id, título, campo al que apunta el título y err(): qué falta, o '' si ya está bien. */
export let BLOQUES = [];
/** El documento se pide donde se acostumbra, salvo que la tienda decida otra cosa. */
export const pideDoc = () => op.documento ?? pais().pideDocumento !== false;
const crearBloques = () => [
  { id: 'dir', t: 'Dirección', err: () => direccion().falta },
  { id: 'name', t: 'Nombre', campo: 'w-name', err: () => errorDe('name') },
  { id: 'phone', t: CEL(), err: () => errorDe('phone') },
  pideDoc() && { id: 'doc', t: 'Documento', campo: 'w-doc', err: () => errorDe('doc') },
  { id: 'email', t: 'Correo', campo: 'w-email', err: () => errorDe('email') },
  { id: 'envio', t: 'Envío', err: () => envioElegido() ? '' : T.envios ? 'No hay envíos a esa ciudad.' : 'Falta calcular el envío.' },
  { id: 'pago', t: 'Pago', err: () => S.pay ? '' : 'Elige un medio de pago.' }
].filter(Boolean);

/** Solo aparece si la tienda entrega en más de un país. */
const botonPais = () => op.lista.length < 2 ? '' : `<button type="button" id="verPais" class="grid size-11 place-items-center rounded-lg border border-line bg-white text-2xl leading-none hover:border-via" aria-label="País: ${pais().nombre}. Cambiar" title="${pais().nombre}"><span aria-hidden="true">${bandera(pais().codigo)}</span></button>`;
const BOTON_MAPA = '<button type="button" id="verMapa" class="grid size-11 place-items-center rounded-lg border border-line bg-white text-via hover:border-via aria-pressed:border-via aria-pressed:bg-via aria-pressed:text-white" aria-label="Usar el mapa" title="Usar el mapa"><svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></button>';

export function pintarFlujo() {
  BLOQUES = crearBloques(); abiertos = 0; clearTimeout(reloj);
  $('#flujo').innerHTML = BLOQUES.map(b => `<section id="b-${b.id}" data-b="${b.id}" hidden class="pb-10"><div class="mb-4 flex items-center gap-3"><h2 tabindex="-1" class="text-xl font-extrabold leading-tight sm:text-2xl">${b.campo ? `<label for="${b.campo}">${b.t}</label>` : b.t}</h2><span data-ok hidden class="grid size-7 shrink-0 place-items-center rounded-full bg-via text-white">${VISTO}</span>${b.id === 'dir' ? `<div class="ml-auto flex gap-2">${botonPais()}${BOTON_MAPA}</div>` : ''}</div><div data-body></div><p data-err class="err empty:hidden" role="alert"></p></section>`).join('') + '<p id="aviso" class="sr-only" aria-live="polite"></p>';
  eventosFlujo();
}
export const pararFlujo = () => clearTimeout(reloj);

export const VISTO = '<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg><span class="sr-only">Listo</span>';
export const cuerpo = id => $(`#b-${id} [data-body]`);
export const mostrarError = (id, t) => { $(`#b-${id} [data-err]`).textContent = t; };


/** Cuántos campos se ven ya. */
export let abiertos = 0;
let reloj;
export const visible = id => BLOQUES.findIndex(b => b.id === id) < abiertos;
export function marcar() {
  BLOQUES.slice(0, abiertos).forEach(b => {
    const c = $(`#b-${b.id} [data-ok]`), ok = !b.err(); if (ok === !c.hidden) return;
    c.hidden = !ok; if (ok) { mostrarError(b.id, ''); rebote(c, 0); }
  });
}
export function asomar(sec) { // baja lo justo para ver lo nuevo sin perder de vista el campo donde se escribe
  const alto = window.visualViewport?.height || innerHeight, act = document.activeElement?.closest?.('[data-b]') ? document.activeElement.getBoundingClientRect().top - 60 : Infinity;
  const y = Math.min(sec.getBoundingClientRect().bottom - alto + 16, act, sec.getBoundingClientRect().top - 24);
  if (y > 0) scrollBy({ top: y, behavior: calma() ? 'auto' : 'smooth' });
}
export function abrirSiguiente(quieto) {
  clearTimeout(reloj); if (abiertos >= BLOQUES.length) return null;
  const b = BLOQUES[abiertos++], sec = $(`#b-${b.id}`); sec.hidden = false;
  if (b.id === 'envio') pintarEnvio(); if (b.id === 'pago') pintarPago();
  if (abiertos > 1 && !quieto) { entrar([...sec.children].slice(0, 2)); $('#aviso').textContent = 'Siguiente: ' + b.t; asomar(sec); }
  return b;
}
export function revisarFlujo(espera = 650) { // la espera evita que aparezca a mitad de palabra
  if (!abiertos) return; marcar(); clearTimeout(reloj);
  if (abiertos < BLOQUES.length && BLOQUES.slice(0, abiertos).every(b => !b.err())) reloj = setTimeout(() => { if (BLOQUES.slice(0, abiertos).every(b => !b.err())) { abrirSiguiente(); revisarFlujo(500); } }, espera);
}
export function irA(id) {
  const s = $(`#b-${id}`); s.scrollIntoView({ behavior: calma() ? 'auto' : 'smooth', block: 'start' });
  ($('[data-body] input:not([type=hidden]):not([type=radio]), [data-body] textarea', s) || $('[data-body] button', s) || $('h2', s)).focus({ preventScroll: true });
}
function eventosFlujo() {
  $('#flujo').addEventListener('keydown', e => { // Enter pasa al siguiente campo
    if (e.key !== 'Enter' || e.defaultPrevented || !e.target.matches('input, textarea') || e.target.closest('#payForm')) return;
    e.preventDefault(); const id = e.target.closest('[data-b]').dataset.b, k = BLOQUES.findIndex(b => b.id === id), er = BLOQUES[k].err();
    if (er) { mostrarError(id, er); return asomar($('#b-' + id)); }
    if (k + 1 === abiertos) { if (!BLOQUES.slice(0, abiertos).every(b => !b.err())) return irA(BLOQUES.find(b => b.err()).id); abrirSiguiente(); revisarFlujo(500); }
    if (BLOQUES[k + 1]) irA(BLOQUES[k + 1].id);
  });
  $('#flujo').addEventListener('input', e => { const s = e.target.closest('[data-b]'); if (s) mostrarError(s.dataset.b, ''); });
  $('#flujo').addEventListener('focusout', e => { // al salir con algo a medias, lo dice ahí mismo
    const s = e.target.closest('[data-b]'); if (!s || !e.target.value || s.contains(e.relatedTarget) || !['name', 'email'].includes(s.dataset.b)) return;
    setTimeout(() => { if (!s.contains(document.activeElement) && !$('dialog')) mostrarError(s.dataset.b, BLOQUES.find(b => b.id === s.dataset.b).err()); }, 150);
  });
}
