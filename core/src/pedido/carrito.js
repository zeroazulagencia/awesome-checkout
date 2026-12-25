/** Productos, envío gratis y totales. Todo se pinta desde T, lo que respondió la tienda. */
import { $, dinero, esc } from '../util.js';
import { pedir, S, T, tienda, unidades, envioElegido } from '../estado.js';
import { abrirHoja } from '../hoja.js';
import { direccion } from '../direccion/index.js';
import { avisoCarrito, cambiar, refrescar } from './index.js';

/** Foto del producto: una imagen (`foto`) o, en la demo, un dibujo (`dibujo`). */
const foto = (p, chica) => `<span class="grid ${chica ? 'size-14' : 'size-18'} shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-white" style="color:${esc(p.color || '')}">${p.foto ? `<img src="${esc(p.foto)}" alt="" class="size-full object-cover" loading="lazy">` : `<svg class="${chica ? 'size-9' : 'size-11'}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${p.dibujo || ''}</svg>`}</span>`;

function bloqueEnvioGratis() {
  const g = T.gratis; if (!g || !T.lineas.length) return '';
  const falta = Math.max(0, g.desde - T.totales.subtotal), s = falta ? g.sugerido : null;
  return `<div class="mt-2 rounded-xl border border-line bg-white p-4">
    <p class="font-semibold" role="status">${falta ? `Te faltan <b class="font-extrabold">${dinero(falta)}</b> para envío gratis` : 'Envío estándar gratis'}</p>
    <div class="mt-2.5 h-2.5 overflow-hidden rounded-full bg-line"><div class="h-full rounded-full bg-sol" style="width:${Math.min(100, T.totales.subtotal / g.desde * 100)}%"></div></div>
    ${s ? `<button type="button" data-add class="mt-2 flex w-full items-center gap-3 rounded-lg py-2.5 text-left hover:bg-via-soft">${foto(s, true)}<span class="min-w-0 flex-1"><b class="block leading-snug">${esc(s.nombre)}</b><span class="text-muted">${dinero(s.precio)}</span></span><span class="rounded-lg bg-via px-4 py-2.5 font-bold text-white">Agregar</span></button>` : ''}
  </div>`;
}

export function pintarCarrito() {
  const items = T.lineas.map((l, k) => `<li class="flex items-center gap-4 border-b border-line py-4 last:border-0">${foto(l)}
      <div class="min-w-0 flex-1"><p class="font-semibold leading-snug">${esc(l.nombre)}</p><p class="mt-0.5 text-muted">${l.detalle ? esc(l.detalle) + ' ' : ''}× ${l.cantidad}</p></div>
      <div class="text-right"><p class="font-bold">${dinero(l.precio * l.cantidad)}</p><button type="button" data-edit="${k}" class="link py-1.5" aria-label="Cambiar ${esc(l.nombre)}">Cambiar</button></div></li>`).join('');
  const undo = S.quitado ? `<p class="flex items-center justify-between gap-3 rounded-lg bg-ink px-4 py-3 text-white" role="status"><span>Quitaste ${esc(S.quitado.nombre)}.</span><button type="button" data-undo class="font-bold text-sol underline underline-offset-4">Deshacer</button></p>` : '';
  $('#cart').innerHTML = undo + (T.lineas.length ? `<ul>${items}</ul>` : '<p class="py-6">Tu carrito está vacío.</p>') + bloqueEnvioGratis();
}

export function pintarTotales() {
  const t = T.totales, e = envioElegido(), fila = (a, b, c = '') => `<div class="flex justify-between gap-4 ${c}"><dt>${a}</dt><dd class="text-right">${b}</dd></div>`;
  $('#totals').innerHTML = fila('Subtotal', dinero(t.subtotal))
    + (t.descuento ? fila(`Descuento${T.cupon ? ` ${esc(T.cupon)} <button type="button" data-sincupon class="link text-sm">Quitar</button>` : ''}`, '−' + dinero(t.descuento), 'text-via font-semibold') : '')
    + fila(e ? `Envío a ${esc(direccion().city)}` : 'Envío', !e || e.costo === null ? '<span class="text-muted">Por calcular</span>' : e.costo ? dinero(e.costo) : `${e.antes ? `<s class="mr-2 text-muted">${dinero(e.antes)}</s>` : ''}<b>Gratis</b>`)
    + (t.recargos || []).map(r => fila(esc(r.nombre), dinero(r.valor))).join('')
    + (t.impuestos ? fila('Impuestos', dinero(t.impuestos)) : '')
    + fila(e && e.costo !== null ? 'Total' : 'Total sin envío', dinero(t.total), 'items-baseline pt-3 text-2xl font-extrabold')
    + (T.nota ? `<p class="text-sm text-muted">${esc(T.nota)}</p>` : '');
  $('#toggleText').textContent = `Pedido (${unidades()})`;
  $('#toggleTotal').textContent = dinero(t.total);
}

/** Hoja para cambiar un producto del pedido (linea) o agregar el sugerido (linea = null). */
async function editarProducto(p, linea, k) {
  const h = abrirHoja(linea ? 'Cambiar producto' : 'Agregar al pedido', '<div data-c class="overflow-y-auto px-5 pb-6"><p class="py-6 text-muted">Cargando…</p></div>'), c = $('[data-c]', h);
  let op = null; try { op = p.opciones ?? await tienda.opciones?.(p) ?? null; } catch { /* sin tallas ni colores: solo cantidad */ }
  if (!h.isConnected) return;
  let sel = op ? (linea ? op.actual : '') : p.id, qty = linea ? p.cantidad : 1, ocupado = false;
  const max = p.max || 99, redondo = 'grid size-14 place-items-center rounded-full bg-paper text-3xl font-bold text-via hover:bg-line disabled:opacity-35';
  const pintar = foco => {
    const v = op?.lista.find(x => x.id === sel), precio = v?.precio ?? p.precio, corta = op && op.lista.every(x => x.nombre.length < 7);
    c.innerHTML = `<div class="flex items-center gap-4">${foto(p)}<div><p class="text-lg font-bold leading-snug">${esc(p.nombre)}</p><p class="text-muted">${dinero(precio)}</p></div></div>
      ${op ? `<p class="lbl mt-6">${esc(op.titulo)}</p><div class="grid gap-2" style="grid-template-columns:repeat(${corta ? Math.min(4, op.lista.length) : 2},minmax(0,1fr))">${op.lista.map(x => `<button type="button" data-v="${esc(x.id)}" aria-pressed="${x.id === sel}" ${x.agotada ? 'disabled' : ''} class="min-h-14 rounded-xl border-2 border-line px-2 font-bold hover:border-via disabled:text-muted disabled:line-through disabled:opacity-60 aria-pressed:border-via aria-pressed:bg-via aria-pressed:text-white">${esc(x.nombre)}</button>`).join('')}</div>` : ''}
      <p class="lbl mt-6">Cantidad</p><div class="flex items-center justify-between"><button type="button" data-n="-1" class="${redondo}" aria-label="Uno menos" ${qty < 2 ? 'disabled' : ''}>−</button><span class="text-4xl font-extrabold" role="status">${qty}</span><button type="button" data-n="1" class="${redondo}" aria-label="Uno más" ${qty >= max ? 'disabled' : ''}>+</button></div>
      <button type="button" data-ok class="btn mt-7">${sel ? `${linea ? 'Guardar' : 'Agregar'}: ${dinero(precio * qty)}` : 'Elige ' + esc(op.titulo.toLowerCase())}</button>${linea ? '<button type="button" data-fuera class="mt-2 w-full py-3 font-semibold text-alerta underline underline-offset-4">Quitar del pedido</button>' : ''}<p data-e class="err empty:hidden" role="alert"></p>`;
    if (foco) $(foco, c)?.focus();
  };
  // La hoja se queda abierta si la tienda dice que no (por ejemplo, sin existencias)
  const enviar = async (fn, foco) => {
    if (ocupado) return; ocupado = true; $('[data-ok]', c).disabled = true;
    try { await pedir(fn); h.close(); refrescar(); $(foco)?.focus({ preventScroll: true }); }
    catch (e) { ocupado = false; pintar(); $('[data-e]', c).textContent = e.message || 'No se pudo. Intenta de nuevo.'; return false; }
    return true;
  };
  c.onclick = async e => {
    const b = e.target.closest('button'); if (!b || ocupado) return; const d = b.dataset;
    if (d.v) { sel = d.v; pintar(`[data-v="${CSS.escape(d.v)}"]`); }
    if (d.n) { qty += +d.n; pintar(qty < 2 ? '[data-n="1"]' : qty >= max ? '[data-n="-1"]' : `[data-n="${d.n}"]`); }
    if ('ok' in d) {
      if (!sel) return $('[data-v]', c).focus(); S.quitado = null;
      enviar(t => linea ? t.editar(p.clave, { cantidad: qty, opcion: sel }) : t.agregar(p.id, { cantidad: qty, opcion: sel }), linea ? `[data-edit="${k}"]` : '[data-edit]');
    }
    if ('fuera' in d) { const antes = S.quitado; S.quitado = { id: p.id, nombre: p.nombre, cantidad: p.cantidad, opcion: op?.actual || p.id, posicion: k }; if (await enviar(t => t.editar(p.clave, { cantidad: 0 }), '[data-undo]') === false) S.quitado = antes; }
  };
  pintar('button');
}

export function eventosCarrito() {
  $('#cart').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.edit) return editarProducto(T.lineas[d.edit], true, +d.edit);
    if ('add' in d) return editarProducto(T.gratis.sugerido, false);
    if ('undo' in d) { const q = S.quitado; S.quitado = null; await cambiar(t => t.agregar(q.id, q)); $('[data-edit]')?.focus({ preventScroll: true }); }
  };
  $('#totals').onclick = e => { if (e.target.closest('[data-sincupon]')) { $('#codeMsg').textContent = ''; cambiar(t => t.cupon('')); } };
  $('#toggle').onclick = () => { const oculto = $('#cartBody').classList.toggle('hidden'); $('#toggle').ariaExpanded = String(!oculto); };
  $('#codeForm').onsubmit = async e => {
    e.preventDefault(); const c = $('#code').value.trim(), m = $('#codeMsg'); if (!c) return; m.textContent = '';
    try { await pedir(t => t.cupon(c)); m.textContent = 'Descuento aplicado'; avisoCarrito(''); } catch (x) { m.textContent = x.message || 'Ese código no existe.'; }
    refrescar();
  };
}
