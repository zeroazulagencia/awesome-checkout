import { esc, norm } from './util.js';
import { R } from './estado.js';

/* Hoja modal: sube desde abajo en móvil, centrada en escritorio. Usa <dialog> nativo, sin librerías. */
export function abrirHoja(titulo, html) {
  const h = document.createElement('dialog');
  h.className = 'hoja'; h.setAttribute('aria-label', titulo);
  h.innerHTML = `<div class="flex max-h-[inherit] flex-col"><div data-agarre class="flex items-center justify-between gap-4 px-5 pb-3 pt-5"><p class="text-xl font-extrabold">${titulo}</p>
    <button type="button" data-cerrar class="grid size-11 shrink-0 place-items-center rounded-full bg-paper hover:bg-line" aria-label="Cerrar"><svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <div class="flex min-h-0 flex-1 flex-col">${html}</div></div>`;
  R.append(h); // dentro del checkout, para que le lleguen sus estilos
  h.addEventListener('click', e => { if (e.target === h || e.target.closest('[data-cerrar]')) h.close(); });
  h.addEventListener('close', () => h.remove());
  // Arrastrar el encabezado hacia abajo la cierra
  const g = h.querySelector('[data-agarre]'); let y0 = null;
  g.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  g.addEventListener('touchmove', e => { h.style.transform = `translateY(${Math.max(0, e.touches[0].clientY - y0)}px)`; }, { passive: true });
  g.addEventListener('touchend', e => { if (e.changedTouches[0].clientY - y0 > 90) h.close(); else h.style.transform = ''; });
  h.showModal();
  return h;
}
/* Reemplazo de <select>. op: [{ v, t, s, i }] = valor, texto, detalle, ícono. mas(texto): busca afuera si en la lista hay menos de 3 */
export function elegir({ titulo, op, valor, buscar, mas }) {
  return new Promise(res => {
    let r = null;
    const h = abrirHoja(titulo, `${buscar ? `<div class="px-5 pb-3"><input type="search" class="field" placeholder="${buscar}" aria-label="${buscar}" autocomplete="off"></div>` : ''}<ul class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-5"></ul>`);
    const ul = h.querySelector('ul'), q = h.querySelector('input');
    let reloj, extra = [];
    const pintar = () => {
      const f = norm(q?.value).trim(), aca = op.filter(o => !f || norm(`${o.t} ${o.s || ''} ${o.v}`).includes(f)), l = [...aca, ...extra.filter(o => norm(o.t).includes(f) && !aca.some(x => x.v === o.v))];
      ul.innerHTML = l.map(o => `<li><button type="button" data-v="${esc(o.v)}" aria-pressed="${o.v === valor}" class="flex min-h-14 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-via-soft aria-pressed:bg-via aria-pressed:text-white">${o.i ? `<span class="text-2xl leading-none" aria-hidden="true">${o.i}</span>` : ''}<span class="flex-1 font-semibold">${esc(o.t)}</span>${o.s ? `<span class="shrink-0">${esc(o.s)}</span>` : ''}</button></li>`).join('') || '<li class="px-3 py-4">No hay resultados. Prueba con otra palabra.</li>';
    };
    const buscarMas = () => { // solo cuando la lista se queda corta
      clearTimeout(reloj); const t = q.value.trim(); if (!mas || t.length < 3 || ul.querySelectorAll('button').length > 2) return;
      reloj = setTimeout(async () => { try { const x = await mas(t); if (h.isConnected && q.value.trim() === t) { extra = x; pintar(); } } catch { /* queda la lista */ } }, 350);
    };
    pintar();
    if (q) { q.oninput = () => { pintar(); buscarMas(); }; q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ul.querySelector('button')?.click(); } }; }
    if (q && matchMedia('(pointer: fine)').matches) q.focus(); else (ul.querySelector('[aria-pressed=true]') || ul.querySelector('button')).focus();
    ul.onclick = e => { const b = e.target.closest('button'); if (b) { r = b.dataset.v; h.close(); } };
    h.addEventListener('close', () => res(r));
  });
}
