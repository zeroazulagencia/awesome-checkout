/** Modo "escribir": un solo campo que se ordena solo y pregunta la ciudad si falta. */
import { $, esc } from '../util.js';
import { S } from '../estado.js';
import { pais } from '../paises/index.js';
import { leerDireccion } from './leer.js';
import { buscarCiudad, ciudadesDeVia, codigosPostales } from './ciudades.js';
import { direccion, pintarPlaca } from './index.js';

export function modoEscribir(box) {
  const d = S.dir.escribir;
  box.innerHTML = `<input id="txt" enterkeyhint="next" aria-label="Tu dirección" class="field" placeholder="${esc(pais().ejemplo)}" autocomplete="street-address" value="${esc(d.texto)}">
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
      const b = e.target.closest('button'); if (!b) return; const x = b.dataset.i ? l[b.dataset.i] : await buscarCiudad(d.p?.dept); if (!x) return b.focus();
      // Si la sugerencia sale de una palabra mal escrita, la corrige en el texto
      if (x.w && d.texto.includes(x.w)) { d.texto = $('#txt').value = d.texto.replace(x.w, x.c); d.auto = ''; revisar(); if (direccion().city === x.c) return; }
      fijar(x); revisar();
    };
  };
  const verCiudad = (a, p) => {
    const c = $('#eCity'), mio = ++turno; clearTimeout(timer); c.innerHTML = ''; if (!d.p) return;
    if (a.city) { if (a.line && a.falta) sugerirCp(a, mio); return; }
    if (p.sug?.length) return opciones(p.sug);
    if (p.dept) return opciones(pais().deptos[p.dept].slice(0, 6).map(x => ({ c: x, d: p.dept })));
    if (!p.linea) return; // todavía está escribiendo
    opciones([]);
    timer = setTimeout(async () => { try { const l = await ciudadesDeVia(p); if (mio === turno && box.isConnected && l.length && !$('dialog')) opciones(l); } catch { /* sin conexión queda el buscador */ } }, 600);
  };
  /** Falta solo el código postal: ofrece los que el mapa conoce para esa calle. */
  const sugerirCp = (a, mio) => {
    timer = setTimeout(async () => {
      try {
        const l = await codigosPostales(a.line, a), c = $('#eCity'); if (mio !== turno || !box.isConnected || !l.length) return;
        c.innerHTML = l.map(x => `<button type="button" class="chip" data-cp="${esc(x)}">${esc(x)}</button>`).join('');
        c.onclick = e => { const b = e.target.closest('[data-cp]'); if (!b) return; d.texto = $('#txt').value = d.texto.trim().replace(/,$/, '') + ' ' + b.dataset.cp; revisar(); };
      } catch { /* sin conexión: lo escribe */ }
    }, 600);
  };
  $('#txt').oninput = e => { d.texto = e.target.value; revisar(); };
  revisar();
}
