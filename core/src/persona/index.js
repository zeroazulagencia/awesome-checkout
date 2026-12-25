/** Los cuatro campos de la persona: nombre, celular, documento y correo. */
import { $, digitos, esc, norm } from '../util.js';
import { S } from '../estado.js';
import SUG from '../datos/sugerencias.js';
import { pais } from '../paises/index.js';
import { elegir } from '../hoja.js';
import { cuerpo, pideDoc, revisarFlujo } from '../flujo.js';
import { palabras, partirNombre } from './nombre.js';
import { bandera, CEL, estadoCel, formatoCel, frecuentes, indic, internacional, LPN, nombrePais } from './celular.js';
import { docs, documentoLimpio, estadoDoc, formatoDoc, tipoDoc } from './documento.js';
import { correoOk, dominioParecido, dominios, limpiarCorreo } from './correo.js';

/* Reescribe el campo con formato sin mover el cursor de su sitio */
export function conFormato(inp, limpio, fmt) {
  const cuenta = inp.value.slice(0, inp.selectionStart).replace(/[^a-z0-9]/gi, '').length;
  inp.value = fmt(limpio); let i = 0, c = 0;
  while (i < inp.value.length && c < cuenta) if (/[a-z0-9]/i.test(inp.value[i++])) c++;
  if (document.activeElement === inp) inp.setSelectionRange(i, i);
}

export const erroresQuien = {
  name: () => { const n = partirNombre(); return !n.nombre ? 'Escribe tu nombre.' : n.apellido.length < 2 ? 'Falta el apellido.' : ''; },
  phone: () => { const w = S.who; return !w.pais ? `Elige el país de tu ${CEL().toLowerCase()}.` : estadoCel().ok ? '' : w.phone ? `Revisa el ${CEL().toLowerCase()}. ` + estadoCel().t : `Escribe tu ${CEL().toLowerCase()}.`; },
  doc: () => { const w = S.who; return estadoDoc().ok ? '' : w.doc ? 'Revisa el documento. ' + estadoDoc().t : 'Escribe tu número de documento.'; },
  email: () => correoOk(S.who.email) ? '' : S.who.email ? 'Revisa el correo, por ejemplo nombre@correo.com.' : 'Escribe tu correo.'
};
export const errorDe = k => erroresQuien[k]();

/** Pinta los cuatro campos. Se llama una sola vez: esperan ocultos hasta que les toca. */
export function pintarQuien() {
  const w = S.who, b = $('#flujo');
  const inp = (k, x) => `<input id="w-${k}" name="${k}" class="field" value="${esc(w[k])}" enterkeyhint="next" ${x}>`;
  cuerpo('name').innerHTML = inp('name', 'autocomplete="name" autocapitalize="words" spellcheck="false" placeholder="Juan Andrés Vélez" aria-describedby="partes"') + '<div id="sugName" class="sug"></div><div id="partes"></div>';
  cuerpo('phone').innerHTML = '<div id="cel"></div>';
  if (!docs()[w.tipo]) w.tipo = tipoDoc(w.doc);
  if (pideDoc()) cuerpo('doc').innerHTML = inp('doc', 'autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="28" aria-describedby="docInfo"') + '<div id="docInfo"></div>';
  cuerpo('email').innerHTML = inp('email', 'inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="nombre@correo.com" aria-describedby="mailInfo"') + '<div id="sugMail" class="sug"></div><p id="mailInfo" class="mt-2 empty:hidden"></p>';
  const estado = e => !e.t ? '' : `<p class="mt-2 text-sm ${e.mal ? 'text-alerta' : e.ok ? 'text-via' : 'text-muted'}">${e.ok && !e.mal ? '✓ ' : ''}${esc(e.t)}</p>`;
  const chips = (arr, k) => arr.map(x => `<button type="button" class="chip" data-${k}="${esc(x)}">${esc(x)}</button>`).join('');

  /* Nombre: predicción y separación */
  const verNombre = () => {
    const { p, k } = partirNombre(), i = $('#w-name'), ult = /\S+$/.exec(i.value)?.[0] || '', f = norm(ult);
    const listas = p.length <= 1 ? [SUG.nombres] : p.length === 2 ? [SUG.nombres, SUG.apellidos] : [SUG.apellidos, SUG.nombres];
    const hall = f.length < 2 ? [] : [...new Set(listas.flatMap(l => l.filter(x => norm(x).startsWith(f) && x.toLowerCase() !== ult.toLowerCase()).slice(0, 3)))].slice(0, 4);
    $('#sugName').innerHTML = chips(hall, 'nom');
    const caja = (t, arr, d) => `<div class="min-w-0 flex-1"><p class="text-sm text-muted">${t}</p>${arr.map((x, j) => `<button type="button" data-corte="${d + j}" class="mr-1.5 py-1 hover:underline" title="Pasar al otro lado">${esc(x)}</button>`).join('') || `<button type="button" data-corte="1" class="link py-1" aria-label="${esc(p[1] || '')} es mi apellido">${p.length > 1 ? `¿${esc(p[1])}?` : ''}</button>`}</div>`;
    $('#partes').innerHTML = !p.length ? '' : `<div class="res">${caja('Nombre', p.slice(0, k), 0)}${caja('Apellido', p.slice(k), k)}</div>`;
    revisarFlujo();
  };
  $('#sugName').onclick = e => { const x = e.target.closest('[data-nom]'); if (!x) return; const i = $('#w-name'); i.value = i.value.replace(/\S+$/, x.dataset.nom) + ' '; w.name = i.value; i.focus(); verNombre(); };
  $('#partes').onclick = e => {
    const x = e.target.closest('[data-corte]'); if (!x) return; const { p, k } = partirNombre(), j = +x.dataset.corte;
    const c = j < k ? j : j + 1; if (c < 1 || c >= p.length) return; // siempre queda al menos uno de cada lado
    w.corte = c; verNombre(); $(`[data-corte="${j}"]`)?.focus();
  };

  /* Celular: primero el país, luego el número */
  const pedirPais = async () => {
    const todos = LPN.getCountries().filter(c => !frecuentes().includes(c) && /^[A-Z]{2}$/.test(c)).sort((a, z) => nombrePais(a).localeCompare(nombrePais(z), 'es'));
    const c = await elegir({ titulo: `País del ${CEL().toLowerCase()}`, buscar: 'Busca un país o indicativo', valor: w.pais, op: [...frecuentes(), ...todos].map(c => ({ v: c, t: nombrePais(c), s: indic(c), i: bandera(c) })) });
    if (c) ponerPais(c); else $('[data-pais]', b)?.focus();
  };
  const ponerPais = c => { if (c !== w.pais) { w.pais = c; w.phone = formatoCel(digitos(w.phone), c); } verCel(); $('#w-phone').focus(); };
  const verCel = () => {
    $('#cel').innerHTML = !w.pais ? `<div class="sug" role="group" aria-label="País del ${CEL().toLowerCase()}">${frecuentes().slice(0, 3).map(c => `<button type="button" class="chip" data-p="${c}"><span aria-hidden="true">${bandera(c)}</span> ${nombrePais(c)}</button>`).join('')}<button type="button" class="chip" data-pais aria-label="Otro país" title="Otro país">+</button></div>`
      : `<label class="sr-only" for="w-phone">${CEL()}</label><div class="flex gap-2"><button type="button" data-pais class="flex shrink-0 items-center gap-2 rounded-lg border border-line bg-white px-3 hover:border-via" aria-label="País: ${nombrePais(w.pais)} ${indic(w.pais)}. Cambiar"><span class="text-xl leading-none" aria-hidden="true">${bandera(w.pais)}</span>${indic(w.pais)}<svg class="size-4 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
        <input id="w-phone" name="phone" type="text" inputmode="tel" enterkeyhint="next" class="field" value="${esc(w.phone)}" autocomplete="tel" placeholder="${w.pais === S.pais ? pais().cel : 'Tu número'}" aria-describedby="celInfo"></div><div id="celInfo">${estado(estadoCel())}</div>`;
    revisarFlujo();
  };
  $('#cel').onclick = e => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.p) ponerPais(x.dataset.p); else pedirPais(); };
  const escribirCel = (i, ev) => {
    let v = i.value, d = digitos(v);
    { // pegado o autocompletado con indicativo
      const p = LPN.parsePhoneNumberFromString(/^\s*\+/.test(v) ? v : '+' + d);
      if (p?.isValid() && p.country && (/^\s*\+/.test(v) || (p.country === w.pais && LPN.validatePhoneNumberLength(d, w.pais) === 'TOO_LONG'))) { w.pais = p.country; w.phone = formatoCel(p.nationalNumber, p.country); verCel(); const n = $('#w-phone'); n.focus(); n.setSelectionRange(99, 99); return; }
      if (/^\s*\+/.test(v)) { w.phone = v; return; } // está escribiendo el indicativo
    }
    // Al borrar un espacio o paréntesis se borra también el dígito anterior
    if (ev?.inputType === 'deleteContentBackward' && d === digitos(w.phone) && i.selectionStart === v.length) d = d.slice(0, -1);
    if (d.length > (w.pais === 'CO' ? 10 : 15) || (d.length > digitos(w.phone).length && digitos(w.phone) && LPN.validatePhoneNumberLength(d, w.pais) === 'TOO_LONG')) d = digitos(w.phone);
    conFormato(i, d, x => formatoCel(x, w.pais)); w.phone = i.value; $('#celInfo').innerHTML = estado(estadoCel()); revisarFlujo(250);
  };

  /* Documento: detecta el tipo */
  const verDoc = () => {
    if (!pideDoc()) return;
    const D = docs(); $('#w-doc').placeholder = D[w.tipo].ej || '';
    $('#docInfo').innerHTML = `<p class="res">${esc(D[w.tipo].n)}<button type="button" id="tipo" class="link py-1">Cambiar</button></p>${estado(estadoDoc())}`;
    revisarFlujo(800);
    $('#tipo').onclick = async () => {
      const t = await elegir({ titulo: 'Tipo de documento', valor: w.tipo, op: Object.entries(D).map(([v, x]) => ({ v, t: x.n, s: v === 'PA' || x.n.startsWith(v) ? '' : v })) });
      if (t) { w.tipo = t; w.tipoFijo = true; $('#w-doc').value = formatoDoc(w.doc, t); verDoc(); } $(t ? '#w-doc' : '#tipo').focus();
    };
  };

  /* Correo: completa el dominio y avisa errores de dedo */
  const verCorreo = () => {
    const v = w.email, i = v.indexOf('@'), loc = i < 0 ? v : v.slice(0, i), dom = i < 0 ? '' : v.slice(i + 1), par = dominioParecido(v);
    const l = !loc ? [] : i < 0 ? SUG.dominios.slice(0, 4) : dominios().includes(dom) ? [] : dominios().filter(x => x.startsWith(dom)).slice(0, 4);
    $('#sugMail').innerHTML = l.map(x => `<button type="button" class="chip" data-dom="${x}">@${x}</button>`).join('');
    $('#mailInfo').innerHTML = par && !l.length ? `<span class="font-semibold text-alerta">¿Es</span> <button type="button" class="link" data-dom="${par}">${esc(loc)}@${par}</button>?` : '';
    revisarFlujo();
  };
  const ponerDominio = e => { const x = e.target.closest('[data-dom]'); if (!x) return; w.email = w.email.split('@')[0] + '@' + x.dataset.dom; const i = $('#w-email'); i.value = w.email; i.focus(); verCorreo(); };
  $('#sugMail').onclick = ponerDominio; $('#mailInfo').onclick = ponerDominio;

  b.onmousedown = e => { if (e.target.closest('.sug button')) e.preventDefault(); }; // no esconde el teclado al tocar una sugerencia
  b.addEventListener('input', e => {
    const i = e.target;
    if (i.name === 'name') { const antes = palabras(w.name).length; w.name = i.value; if (palabras(w.name).length !== antes) w.corte = 0; verNombre(); }
    if (i.name === 'phone') escribirCel(i, e);
    if (i.name === 'doc') {
      const crudo = i.value.toUpperCase(), guiones = Object.values(docs()).some(x => x.guiones); let v = crudo.replace(guiones ? /[^A-Z0-9-]/g : /[^A-Z0-9Ñ&]/g, '');
      if (e.inputType === 'deleteContentBackward' && v === w.doc && i.selectionStart === i.value.length) v = v.slice(0, -1);
      if (!v) w.tipoFijo = false; if (!w.tipoFijo) w.tipo = tipoDoc(v);
      w.doc = v = v.slice(0, docs()[w.tipo].max); if (guiones) i.value = v; else conFormato(i, v, x => formatoDoc(x, w.tipo)); verDoc();
    }
    if (i.name === 'email') { const pos = i.selectionStart, l = i.value.length; w.email = i.value = limpiarCorreo(i.value); const q = pos - (l - w.email.length); i.setSelectionRange(q, q); verCorreo(); }
  });
  $('#w-name').onblur = () => { const n = partirNombre(); if (n.p.length) { w.name = $('#w-name').value = n.p.join(' '); } };
  if (pideDoc()) $('#w-doc').value = formatoDoc(w.doc, w.tipo);
  verNombre(); verCel(); verDoc(); verCorreo();
}

/** Lo que recibe la tienda, ya limpio: celular internacional (+57...) y documento sin puntos. */
export function datosPersona() {
  const w = S.who, n = partirNombre();
  return { nombre: n.nombre, apellido: n.apellido, correo: w.email, celular: internacional(w.phone, w.pais), ...(pideDoc() ? { documento: { tipo: w.tipo, numero: documentoLimpio() } } : {}) };
}
