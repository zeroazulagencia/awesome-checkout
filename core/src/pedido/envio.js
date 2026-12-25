/** Envío: el camión que avanza hasta el día de entrega y las opciones con precio y fecha. */
import { $, dinero, esc } from '../util.js';
import { envioElegido, op, T } from '../estado.js';
import { pais } from '../paises/index.js';
import { cuerpo } from '../flujo.js';
import { direccion } from '../direccion/index.js';
import { cambiar } from './index.js';

let camionEn = 6; // desde dónde arranca la animación: donde quedó la última vez

export function pintarEnvio() {
  const o = T.envios, sel = envioElegido(), b = cuerpo('envio');
  if (!sel) { b.innerHTML = `<p class="text-muted">${o ? 'No hay envíos a esa ciudad.' : 'Calculando…'}</p>`; return; }
  const foco = document.activeElement?.name === 'ship';
  b.innerHTML = (sel.dias ? camino(o, sel) : '') + `<form class="${sel.dias ? 'mt-4' : ''}"><fieldset class="grid gap-3"><legend class="sr-only">Opciones de envío</legend>${o.map(x => `<label class="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-line p-4 has-checked:border-via has-checked:bg-via-soft">
      <input type="radio" name="ship" value="${esc(x.id)}" class="mt-1 size-5 accent-via" ${x.id === sel.id ? 'checked' : ''}><span class="min-w-0 flex-1"><b class="block">${esc(x.nombre)}</b><span class="text-muted">${esc(x.llega || '')}</span></span>
      <span class="text-right text-lg font-extrabold">${x.costo === null ? '' : x.costo ? dinero(x.costo) : `${x.antes ? `<s class="block text-sm font-normal text-muted">${dinero(x.antes)}</s>` : ''}Gratis`}</span></label>`).join('')}</fieldset></form>`;
  const c = $('.camion', b); if (c) { camionEn = +c.dataset.a; c.getBoundingClientRect(); requestAnimationFrame(() => { c.style.left = camionEn + '%'; }); }
  if (foco) $('[name=ship]:checked', b).focus();
  $('fieldset', b).onchange = e => cambiar(t => t.envio(e.target.value));
}

/** Solo aparece si la tienda dice en cuántos días hábiles llega: dias = [mínimo, máximo]. */
function camino(o, sel) {
  const [min, max] = sel.dias, fin = Math.max(...o.map(x => x.dias?.[1] || 0)), pos = i => 6 + (i + 1) / (fin + 1) * 88;
  const puntos = Array.from({ length: fin + 1 }, (_, i) => `<span class="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ${i >= min && i <= max ? 'bg-sol' : 'bg-white/45'}" style="left:${pos(i)}%"></span>`).join('');
  return `<div aria-hidden="true">
      <div class="relative mt-14 h-7 rounded-md bg-ink">${puntos}
        <div class="camion absolute bottom-3 -translate-x-1/2" data-a="${pos(min)}" style="left:${camionEn}%"><svg class="h-11 w-16" viewBox="0 0 64 44"><rect x="2" y="6" width="38" height="27" rx="3" fill="var(--color-via)"/><path d="M42 14h10l9 10v9H42z" fill="var(--color-sol)"/><path d="M46 18h5l5 6H46z" fill="#fff"/><circle cx="14" cy="35" r="6.5" fill="var(--color-ink)" stroke="#fff" stroke-width="2.5"/><circle cx="49" cy="35" r="6.5" fill="var(--color-ink)" stroke="#fff" stroke-width="2.5"/></svg></div></div>
      <div class="mt-2 flex justify-between text-sm font-semibold"><span>${esc(op.origen || pais().capital)}</span><span>${esc(direccion().city)}</span></div>
    </div>`;
}
