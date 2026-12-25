/**
 * Guardado automático en este navegador (localStorage), por si se cierra o se daña la página.
 * Nunca incluye los datos de la tarjeta ni el banco: viven solo en el formulario.
 */
import { $ } from './util.js';
import { op, S, senal, T, tienda } from './estado.js';
import { abiertos, BLOQUES } from './flujo.js';
import { partirNombre } from './persona/nombre.js';
import { abrirHoja } from './hoja.js';

const CADA = 5, DIAS = 7; // segundos entre guardados; días antes de olvidar
let ultimo = '', pausado = true, reloj, vuelve;

const instantanea = () => JSON.stringify({ pais: S.pais, mode: S.mode, dir: S.dir, who: { ...S.who, corte: S.who.corte || partirNombre().k }, pay: S.pay, cuotas: S.cuotas, abiertos, tienda: tienda.guardar?.() });
const hora = f => new Date(f).toLocaleTimeString('es-' + S.pais, { hour: 'numeric', minute: '2-digit' });
const estado = t => { const e = $('#guardadoTxt'); if (e && e.textContent !== t) e.textContent = t; };
const avisar = t => { const b = $('#guardar'); if (!b) return; b.textContent = t; clearTimeout(vuelve); vuelve = setTimeout(() => { b.textContent = 'Guardar'; }, 2000); };
const olvidar = () => { try { localStorage.removeItem(op.llave); } catch { /* nada que borrar */ } };
const leer = () => { try { const g = JSON.parse(localStorage.getItem(op.llave)); if (g?.v === 2 && Date.now() - g.t < DIAS * 864e5) return g; olvidar(); } catch { olvidar(); } return null; };

function guardar(aMano, t = Date.now()) {
  if (pausado || !T) return; const f = instantanea(); if (f === ultimo && !aMano) return;
  try {
    localStorage.setItem(op.llave, JSON.stringify({ v: 2, t, d: JSON.parse(f) })); ultimo = f;
    estado('Guardado ' + hora(Date.now())); $('#borrar').hidden = false; if (aMano) avisar('Guardado ✓');
  } catch { estado('No se pudo guardar'); if (aMano) avisar('No se pudo'); }
}

/** Lo que guardó el conector (el carrito de la tienda local), para pasárselo antes de cargar. */
export const guardadoDeTienda = () => leer()?.d.tienda;
/** El país en el que iba, si la tienda sigue entregando ahí. Se necesita antes de cargar. */
export const recuperarPais = () => { const g = leer(), c = g && (g.d.pais || 'CO'); if (op.lista.includes(c)) S.pais = c; };

/** Repone lo escrito. Devuelve cuántos campos estaban abiertos, o 0 si no hay nada. */
export function recuperar() {
  const g = leer(); if (!g || (g.d.pais || 'CO') !== S.pais) return 0; const d = g.d;
  try {
    if (S.dir[d.mode]) S.mode = d.mode;
    for (const k in S.dir) Object.assign(S.dir[k], d.dir[k]);
    Object.assign(S.who, d.who); S.cuotas = d.cuotas || 1; S.pay = T.pagos.some(p => p.id === d.pay) ? d.pay : '';
    estado('Guardado ' + hora(g.t)); $('#borrar').hidden = false;
    return Math.min(d.abiertos || 1, BLOQUES.length);
  } catch { olvidar(); return 0; }
}

export function iniciarGuardado() {
  pausado = false; ultimo = instantanea(); // no guarda hasta que la persona cambie algo
  if ($('#guardar')) $('#guardar').onclick = () => guardar(true);
  $('#borrar').onclick = () => {
    const h = abrirHoja('¿Borrar todo?', '<div class="px-5 pb-6"><p>No se puede deshacer.</p><button type="button" data-si class="btn mt-5">Borrar</button><button type="button" data-cerrar class="mt-2 w-full py-3 font-semibold text-via underline underline-offset-4">Cancelar</button></div>');
    $('[data-si]', h).onclick = () => { pausado = true; olvidar(); location.reload(); };
  };
  clearInterval(reloj); reloj = setInterval(guardar, CADA * 1000, false);
  addEventListener('pagehide', () => guardar(), { signal: senal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) guardar(); }, { signal: senal }); // al cambiar de app en el celular
}
export function pararGuardado() { guardar(); pausado = true; clearInterval(reloj); clearTimeout(vuelve); }

/** Compra lista: no deja datos en el navegador. Si falta pagar en la pasarela, los deja una hora por si vuelve. */
export function alTerminarCompra(faltaPagar) {
  if (faltaPagar) guardar(true, Date.now() - DIAS * 864e5 + 36e5); else olvidar();
  pausado = true;
}
export function reanudarGuardado() { pausado = false; ultimo = instantanea(); estado(''); $('#borrar').hidden = true; }
