/** Modo "escribir": un solo campo que se ordena solo y pregunta la ciudad si falta. */
import { $, esc } from '../util.js';
import { S } from '../estado.js';
import { COLOMBIA } from '../datos/colombia.js';
import { leerDireccion } from './leer.js';
import { buscarCiudad, ciudadesDeVia } from './ciudades.js';
import { direccion, pintarPlaca } from './index.js';

export function modoEscribir(box) {
  const d = S.dir.escribir;
  box.innerHTML = `<input id="txt" enterkeyhint="next" aria-label="Tu dirección" class="field" placeholder="cra 43a 5a 113 apto 802 medellín" autocomplete="street-address" value="${esc(d.texto)}">
    <div id="eCity" class="sug" role="group" aria-label="Ciudades sugeridas"></div>`;
  let turno = 0, timer;
  const fijar = x => { d.city = x.c; d.dept = x.d; d.manual = true; d.auto = d.p?.city || ''; };
  const revisar = () => {
    d.p = d.texto.trim() ? leerDireccion(d.texto) : null; const p = d.p || {};
    if (!d.p) Object.assign(d, { manual: false, auto: '', city: '', dept: '' }); // borró todo: empieza de cero
    if (p.city && p.city !== d.auto) d.manual = false; // escribió otra ciudad: manda el texto
    const a = direccion();
    verCiudad(a, p); pintarPlaca();
  };
  const opciones = l => {
    $('#eCity').innerHTML = l.map((x, i) => `<button type="button" class="chip" data-i="${i}">${esc(x.c)}</button>`).join('') + `<button type="button" class="chip" aria-label="Otra ciudad" title="Otra ciudad">${l.length ? '+' : '+ Ciudad'}</button>`;
    $('#eCity').onclick = async e => {
      const b = e.target.closest('button'); if (!b) return; const x = b.dataset.i ? l[b.dataset.i] : await buscarCiudad(); if (!x) return b.focus();
      // Si la sugerencia sale de una palabra mal escrita, la corrige en el texto
      if (x.w && d.texto.includes(x.w)) { d.texto = $('#txt').value = d.texto.replace(x.w, x.c); d.auto = ''; revisar(); if (direccion().city === x.c) return; }
      fijar(x); revisar();
    };
  };
  const verCiudad = (a, p) => {
    const c = $('#eCity'), mio = ++turno; clearTimeout(timer); c.innerHTML = ''; if (!d.p) return;
    if (a.city) return;
    if (p.sug?.length) return opciones(p.sug);
    if (p.dept) return opciones(COLOMBIA[p.dept].slice(0, 6).map(x => ({ c: x, d: p.dept })));
    if (!p.n3) return; // todavía está escribiendo
    opciones([]);
    timer = setTimeout(async () => { try { const l = await ciudadesDeVia(p); if (mio === turno && box.isConnected && l.length && !$('dialog')) opciones(l); } catch { /* sin conexión queda el buscador */ } }, 600);
  };
  $('#txt').oninput = e => { d.texto = e.target.value; revisar(); };
  revisar();
}
