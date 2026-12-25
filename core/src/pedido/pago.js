/**
 * Medios de pago y confirmación.
 * Cada medio trae un `formulario`: 'celular' (Nequi, Yape, Bizum...), 'banco' (PSE), 'entrega', 'tarjeta' o ninguno
 * (se paga en la página de la pasarela). 'nequi' y 'pse' son los nombres viejos de los dos primeros y siguen sirviendo.
 * OJO: 'tarjeta' es solo para la demo. Los datos de tarjeta nunca salen de este archivo ni llegan al conector.
 */
import { $, $$, calma, digitos, dinero, esc } from '../util.js';
import { envioElegido, medioElegido, op, pedir, S, senal, T, tienda, unidades } from '../estado.js';
import { asomar, BLOQUES, cuerpo, irA, marcar, mostrarError } from '../flujo.js';
import { entrar } from '../animar.js';
import { elegir } from '../hoja.js';
import { direccion, resumenDir } from '../direccion/index.js';
import { pais } from '../paises/index.js';
import { datosPersona } from '../persona/index.js';
import { CEL, estadoCel, internacional } from '../persona/celular.js';
import { alTerminarCompra, reanudarGuardado } from '../guardado.js';
import { vigilarPago } from '../relevo.js';
import { cambiar } from './index.js';

let enviando = false;
const esCelular = m => ['celular', 'nequi'].includes(m.formulario), esBanco = m => ['banco', 'pse'].includes(m.formulario);
const elEfectivo = 'Pagas al recibir';

export function pintarPago() {
  const b = cuerpo('pago');
  if (S.pay && !medioElegido()) S.pay = '';
  if (T.pagos.length === 1 && !S.pay) { S.pay = T.pagos[0].id; avisarMedio(); }
  marcar();
  if (!S.pay) {
    b.innerHTML = T.pagos.length ? `<div class="grid gap-3">${T.pagos.map(m => `<button type="button" data-pick="${esc(m.id)}" class="block w-full rounded-xl border-2 border-line p-4 text-left hover:border-via hover:bg-via-soft"><b class="block">${esc(m.nombre)}</b><span class="text-muted">${esc(m.porque || (m.formulario === 'entrega' ? elEfectivo : ''))}</span></button>`).join('')}</div>` : '<p class="text-muted">No hay medios de pago disponibles.</p>';
    b.onclick = e => {
      const x = e.target.closest('[data-pick]'); if (!x) return; S.pay = x.dataset.pick;
      pintarPago(); avisarMedio(); entrar([...b.children]); $('#medio').focus({ preventScroll: true }); asomar($('#b-pago'));
    };
    return;
  }
  const m = medioElegido();
  b.innerHTML = `<div class="res"><h3 id="medio" tabindex="-1" class="outline-none">${esc(m.nombre)}</h3>${T.pagos.length > 1 ? '<button type="button" id="otro" class="link py-1">Cambiar</button>' : ''}</div>
    <form id="payForm" novalidate class="mt-5">${formulario(m)}<p id="payErr" class="err empty:hidden" role="alert"></p><button class="btn mt-5" id="pagar"></button></form>`;
  b.onclick = null;
  if ($('#otro')) $('#otro').onclick = () => { S.pay = ''; pintarPago(); avisarMedio(); vigilarPago(); $('[data-pick]').focus(); };
  const cu = $('#cuotas'); if (cu) cu.onclick = e => { const x = e.target.closest('[data-n]'); if (x) { S.cuotas = +x.dataset.n; $$('[data-n]', cu).forEach(y => { y.ariaPressed = String(y === x); }); botonPago(); } };
  const bk = $('#elegirBanco'), f = $('#payForm');
  if (bk) bk.onclick = async () => { const v = await elegir({ titulo: 'Tu banco', buscar: 'Busca tu banco', valor: f.elements.banco.value, op: (op.bancos || pais().bancos || []).map(x => ({ v: x, t: x })) }); if (v) { f.elements.banco.value = v; $('span', bk).textContent = v; $('#payErr').textContent = ''; } bk.focus(); };
  f.oninput = e => {
    const i = e.target; if (i.name === 'num') i.value = digitos(i.value).slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ');
    if (i.name === 'exp') i.value = digitos(i.value).slice(0, 4).replace(/^(\d\d)(?=\d)/, '$1/');
  };
  f.onsubmit = e => { e.preventDefault(); pagar(f.elements); };
  botonPago();
}

/** La tienda puede cobrar un recargo según el medio (por ejemplo, contra entrega). */
const avisarMedio = () => cambiar(t => t.medio?.(S.pay));

function formulario(m) {
  const i = (n, l, ph, x = '') => `<label class="block"><span class="lbl">${l}</span><input name="${n}" class="field" placeholder="${ph}" ${x}></label>`;
  if (m.formulario === 'tarjeta') return `<div class="grid gap-4">${i('num', 'Número de tarjeta', '0000 0000 0000 0000', 'inputmode="numeric" autocomplete="off"')}<div class="grid grid-cols-2 gap-3">${i('exp', 'Vence', 'MM/AA', 'inputmode="numeric" autocomplete="off"')}${i('cvv', 'CVV', '123', 'inputmode="numeric" maxlength="4" autocomplete="off"')}</div>${i('tit', 'Nombre en la tarjeta', '', 'autocomplete="off"')}
    <div><p class="lbl">${pais().cuotas || 'Cuotas'}</p><div id="cuotas" class="flex flex-wrap gap-2">${[1, 3, 6, 12, 24].map(n => `<button type="button" class="chip min-w-12 text-center" data-n="${n}" aria-pressed="${n === S.cuotas}">${n}</button>`).join('')}</div><p id="cuotaTxt" class="mt-2 text-muted empty:hidden" role="status"></p></div></div>`;
  if (esCelular(m)) return i('nq', `${CEL()} de ${esc(m.nombre)}`, pais().cel, `inputmode="tel" value="${S.who.pais === S.pais ? esc(S.who.phone) : ''}"`);
  if (esBanco(m)) return '<p class="lbl">Tu banco</p><input type="hidden" name="banco"><button type="button" id="elegirBanco" class="field flex items-center justify-between text-left"><span>Elige tu banco</span><svg class="size-4 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>';
  if (m.formulario === 'entrega') return '<p>Pagas <b id="efectivo"></b> en efectivo al recibir.</p>';
  return m.porque ? `<p>${esc(m.porque)}</p>` : '';
}

/** Texto y estado del botón. Se llama cada vez que cambia el total. */
export function botonPago() {
  const p = $('#pagar'), m = medioElegido(); if (!p || !m) return vigilarPago(); const t = T.totales.total;
  p.textContent = enviando ? 'Un momento…' : m.boton || (m.formulario === 'entrega' ? 'Confirmar pedido' : `Pagar ${dinero(t)}`);
  p.disabled = enviando || !T.lineas.length; p.classList.toggle('opacity-50', p.disabled); vigilarPago();
  if ($('#efectivo')) $('#efectivo').textContent = dinero(t);
  if ($('#cuotaTxt')) $('#cuotaTxt').textContent = S.cuotas === 1 ? '' : `${S.cuotas} ${(pais().cuotas || 'cuotas').toLowerCase()} de ${dinero(t / S.cuotas)} más intereses`;
}
export const soltarBoton = () => { enviando = false; };

function errorDelMedio(m, f) {
  const n = x => digitos(f[x].value);
  if (m.formulario === 'tarjeta') return n('num').length < 15 ? 'Al número de tarjeta le faltan dígitos.' : !/^(0[1-9]|1[0-2])\d\d$/.test(n('exp')) ? 'Revisa la fecha de vencimiento (MM/AA).' : n('cvv').length < 3 ? 'El CVV tiene 3 o 4 dígitos.' : !f.tit.value.trim() ? 'Escribe el nombre que aparece en la tarjeta.' : '';
  if (esCelular(m)) { const e = estadoCel(n('nq'), S.pais); return e.ok ? '' : e.t || `Escribe tu ${CEL().toLowerCase()}.`; }
  if (esBanco(m)) return f.banco.value ? '' : 'Elige tu banco.';
  return '';
}

/** El pedido tal como lo recibe el conector. */
function armarPedido(m, f) {
  const a = direccion(), d = S.dir.mapa, e = envioElegido();
  return {
    persona: datosPersona(),
    direccion: { linea: a.line, extra: a.extra, ciudad: a.city, departamento: a.dept, codigoPostal: a.cp, pais: S.pais, ...(S.mode === 'mapa' ? { lat: d.lat, lng: d.lng } : {}) },
    envio: e && { id: e.id, nombre: e.nombre, costo: e.costo },
    pago: { id: m.id, ...(esBanco(m) ? { banco: f.banco.value } : {}), ...(esCelular(m) ? { celular: S.pais === 'CO' ? digitos(f.nq.value) : internacional(f.nq.value, S.pais) } : {}) },
    lineas: T.lineas.map(l => ({ id: l.id, nombre: l.nombre, detalle: l.detalle, cantidad: l.cantidad, precio: l.precio })),
    cupon: T.cupon || '', totales: T.totales
  };
}

async function pagar(f) {
  if (enviando) return; const m = medioElegido(), er = T.lineas.length ? errorDelMedio(m, f) : 'Tu carrito está vacío.';
  const falla = t => { const x = $('#payErr'); x.textContent = t; x.scrollIntoView({ behavior: calma() ? 'auto' : 'smooth', block: 'center' }); };
  if (er) return falla(er);
  const pend = BLOQUES.find(x => x.err()); if (pend) { mostrarError(pend.id, pend.err()); return irA(pend.id); }
  $('#payErr').textContent = ''; enviando = true; botonPago();
  const mia = senal, pedido = armarPedido(m, f); let r;
  try { await pedir(async t => { r = await t.pagar(pedido); return r?.estado; }); if (!r) throw new Error('La tienda no respondió.'); }
  catch (e) { if (mia.aborted) return; enviando = false; if (e.estado) { await pedir(() => e.estado); await cambiar(() => null); } botonPago(); return falla(e.message || 'No se pudo pagar. Intenta de nuevo.'); }
  if (mia.aborted) return;
  op.alComprar?.(pedido, r);
  if (r.url) { alTerminarCompra(true); location.assign(r.url); return; } // sigue en la pasarela
  enviando = false; confirmar(pedido, r);
}

function confirmar(p, r) {
  const n = unidades(), e = envioElegido(), k = $('#ok');
  $('#checkout').hidden = true; k.hidden = false;
  k.innerHTML = `<h1 class="text-4xl font-extrabold tracking-tight">Pedido confirmado</h1><p class="mt-3 text-lg">${[r.numero ? 'N.º ' + esc(r.numero) : '', e?.llega ? 'Llega ' + esc(e.llega) : ''].filter(Boolean).join('. ')}</p><div class="res mt-6">${resumenDir()}</div>
    <dl class="mt-8 grid gap-2 border-t border-line pt-5"><div class="flex justify-between"><dt>${n} ${n === 1 ? 'artículo' : 'artículos'}, ${esc(medioElegido().nombre)}</dt><dd class="font-extrabold">${dinero(p.totales.total)}</dd></div></dl>
    ${r.aviso ? `<p class="mt-5 text-muted">${esc(r.aviso)}</p>` : ''}${op.demo ? '<button type="button" id="volver" class="link mt-4">Volver</button>' : ''}`;
  if (op.demo) $('#volver').onclick = () => { k.hidden = true; $('#checkout').hidden = false; botonPago(); reanudarGuardado(); };
  alTerminarCompra(); $('#marco').scrollIntoView(); k.focus({ preventScroll: true });
}
