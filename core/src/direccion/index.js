/** Dirección: une los dos modos (escribir y mapa) en un solo resultado y pinta su resumen. */
import { $, esc } from '../util.js';
import { S } from '../estado.js';
import { entrar } from '../animar.js';
import { lugar } from '../datos/colombia.js';
import { cuerpo, mostrarError, revisarFlujo } from '../flujo.js';
import { avisarDestino } from '../pedido/index.js';
import { leerDireccion } from './leer.js';
import { buscarCiudad } from './ciudades.js';
import { modoEscribir } from './escribir.js';
import { modoMapa } from './mapa.js';

/** Resultado común a los dos modos. `falta` dice qué le falta, o '' si está completa. */
export function direccion() {
  const d = S.dir[S.mode];
  let line = '', extra = d.extra || '', city = d.city, dept = d.dept, falta = '';
  if (S.mode === 'mapa') {
    line = d.line.trim();
    if (d.lat == null) falta = 'Busca tu dirección.';
    else if (!line) falta = 'Falta la dirección.';
    else if (!city) falta = 'Falta la ciudad.';
  } else {
    const p = d.p || {};
    city = d.manual ? d.city : p.city || d.city; dept = d.manual ? d.dept : p.city ? p.dept : d.dept;
    extra = p.extra || '';
    if (p.rural) line = p.texto; else if (p.n3) line = `${p.via} ${p.n1} # ${p.n2}-${p.n3}`;
    if (!line) falta = p.via ? 'Falta el número.' : 'Falta la calle o carrera.';
    else if (!city) falta = 'Falta la ciudad.';
  }
  return { line, extra, city, dept, falta };
}

export function resumenDir() { // lo que se entendió y, si algo falta, qué es
  const a = direccion(), p = S.dir[S.mode].p, va = a.line || (p?.via ? `${p.via} ${p.n1}${p.n2 ? ' # ' + p.n2 : ''}` : '');
  return [va, a.extra, lugar(a)].filter(Boolean).map(esc).join(', ');
}
export function pintarPlaca() {
  const d = S.dir[S.mode], a = direccion(), r = resumenDir(), mapa = S.mode === 'mapa';
  $('#placa').hidden = mapa ? d.lat == null : !d.p;
  const cambia = mapa || (a.city && (d.manual || d.p?.corregida)); // si la escribió bien no hay nada que cambiar
  $('#placa').innerHTML = `<p class="min-w-0 break-words">${r}${a.falta ? `${r ? '. ' : ''}<b class="font-semibold text-alerta">${a.falta}</b>` : ''}</p>${cambia ? '<button type="button" class="link shrink-0 py-1">Cambiar ciudad</button>' : ''}`;
  avisarDestino(a);
  revisarFlujo();
}

export function pintarDireccion() {
  const b = cuerpo('dir');
  b.innerHTML = '<div id="modo"></div><div id="placa" class="res" aria-live="polite"></div>'; mostrarError('dir', '');
  $('#placa').onclick = async e => {
    if (!e.target.closest('button')) return; const d = S.dir[S.mode], x = await buscarCiudad();
    if (x) { Object.assign(d, { city: x.c, dept: x.d }); if (S.mode === 'escribir') { d.manual = true; d.auto = d.p?.city || ''; } pintarPlaca(); }
    $('#placa button')?.focus();
  };
  (S.mode === 'mapa' ? modoMapa : modoEscribir)($('#modo'));
  pintarPlaca();
}

export const marcarModo = () => { $('#verMapa').ariaPressed = String(S.mode === 'mapa'); };

/** Cambia entre escribir y mapa. La dirección completa pasa de uno al otro, con su ciudad. */
export function alternarModo() {
  const a = direccion(), t = [a.line, a.extra, lugar(a)].filter(Boolean).join(', '), m = S.dir.mapa;
  if (!a.falta && leerDireccion(t).n3) Object.assign(S.dir.escribir, { texto: t, manual: false, auto: '' });
  if (S.mode === 'escribir' && !a.falta && (m.line !== a.line || m.city !== a.city)) Object.assign(m, { lat: null, lng: null, line: '', extra: '', city: '', dept: '' }); // el pin anterior era de otra dirección
  S.mode = S.mode === 'mapa' ? 'escribir' : 'mapa';
  marcarModo(); pintarDireccion(); entrar([$('#modo')]); $(S.mode === 'mapa' ? '#q' : '#txt').focus({ preventScroll: true });
}
