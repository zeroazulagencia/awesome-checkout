/** Botón de pagar de relevo: aparece (abajo en el celular, a la derecha en escritorio) solo cuando el del formulario no se ve. */
import { $ } from './util.js';
import { S } from './estado.js';
import { bajar, subir } from './animar.js';

let vigia, vigilado = null;

function relevo(ver) {
  const c = $('#relevo'); ver = ver && !!S.pay; if (!c || ver === (c.dataset.on === '1')) return;
  c.dataset.on = ver ? '1' : ''; (ver ? subir : bajar)(c);
}
export function vigilarPago() {
  const p = $('#pagar'), r = $('#pagar2');
  if (p) { r.textContent = p.textContent; r.disabled = p.disabled; r.classList.toggle('opacity-50', p.disabled); }
  if (p === vigilado) return; vigia?.disconnect(); vigilado = p; if (!p) return relevo(false);
  vigia = new IntersectionObserver(([e]) => relevo(!e.isIntersecting), { threshold: .6 }); vigia.observe(p);
}
export function pararRelevo() { vigia?.disconnect(); vigia = null; vigilado = null; }
