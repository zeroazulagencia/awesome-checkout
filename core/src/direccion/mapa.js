/** Modo "mapa": busca, toca el mapa o usa la ubicación, y mueve el pin. */
import { $, calma, esc } from '../util.js';
import { S } from '../estado.js';
import { emparejar, pais } from '../paises/index.js';
import { leerDireccion } from './leer.js';
import { pintarPlaca } from './index.js';

export const campoExtra = v => `<label class="mt-4 block"><span class="lbl">${esc(pais().extra)} <span class="font-normal text-muted">(opcional)</span></span><input data-k="extra" class="field" value="${esc(v)}" autocomplete="address-line2"></label>`;

/* Buscador de direcciones. Hoy usa Photon (OpenStreetMap), gratis y sin clave.
   Para usar Google Places cambia solo buscarLugar y lugarEn: deben devolver lo mismo que lugarMapa. */
export async function buscarLugar(q) {
  const r = await fetch('https://photon.komoot.io/api/?limit=5&bbox=' + pais().caja + '&q=' + encodeURIComponent(q.replace(/#/g, ' ')));
  if (!r.ok) throw 0;
  return (await r.json()).features.filter(f => f.properties.countrycode === (pais().paisMapa || pais().codigo)).map(lugarMapa);
}
export async function lugarEn(lat, lng) {
  const r = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}`); if (!r.ok) throw 0;
  const f = (await r.json()).features[0]; return f && lugarMapa(f);
}
export function lugarMapa(f) {
  const p = f.properties, signo = { '#': ' # ', ',': ', ' }[pais().signo] || ' ', calle = p.street || (p.type === 'street' ? p.name : '');
  return { lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], name: p.name || calle, line: calle ? calle + (p.housenumber ? signo + p.housenumber.replace(/^#\s*/, '') : '') : '', num: !!p.housenumber,
    zona: [p.locality || p.district, p.city, p.state].filter((x, i, a) => x && a.indexOf(x) === i).join(', '), cp: pais().cp?.re.test(p.postcode || '') ? p.postcode : '', ...emparejar({ ...p, city: p.city || (p.type === 'city' ? p.name : '') || p.county }) };
}
export async function modoMapa(box) {
  const d = S.dir.mapa;
  box.innerHTML = `<label class="sr-only" for="q">Busca tu dirección</label>
    <div class="relative"><input id="q" type="search" class="field" placeholder="Busca tu dirección" autocomplete="off"><ul id="res" hidden class="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-lg border border-line bg-white shadow-xl"></ul></div>
    <button type="button" id="geo" class="link mt-2 py-1">Usar mi ubicación</button><p id="mapMsg" class="mt-1 font-semibold" role="status"></p>
    <div id="map" style="height:18rem" class="mt-3 h-72 rounded-xl border border-line bg-paper"></div>
    <div id="mapDet" ${d.lat == null ? 'hidden' : ''}><p class="mt-2 text-muted">Mueve el pin hasta tu puerta.</p>
      <label class="mt-4 block"><span class="lbl">Dirección</span><input id="line" class="field" value="${esc(d.line)}" autocomplete="off"></label>
      ${pais().cp?.pide ? `<label class="mt-4 block"><span class="lbl">Código postal</span><input id="cp" class="field" inputmode="numeric" maxlength="5" value="${esc(d.cp || '')}" placeholder="${pais().cp.ej}" autocomplete="postal-code"></label>` : ''}
      ${campoExtra(d.extra)}</div>`;
  const msg = t => { if ($('#mapMsg')) $('#mapMsg').textContent = t; };
  let map, pin, turno = 0;
  function ponerPin() {
    if (!map) return;
    if (!pin) {
      pin = L.marker([d.lat, d.lng], { draggable: true, autoPan: true, alt: 'Punto de entrega', icon: L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [34, 34], iconAnchor: [17, 41] }) }).addTo(map);
      pin.on('dragend', () => { const p = pin.getLatLng(); mover(p.lat, p.lng); });
    } else pin.setLatLng([d.lat, d.lng]);
  }
  function mostrar() { $('#mapDet').hidden = false; $('#line').value = d.line; if ($('#cp')) $('#cp').value = d.cp || ''; pintarPlaca(); }
  async function mover(lat, lng) {
    d.lat = lat; d.lng = lng; ponerPin(); const mio = ++turno;
    try { const l = await lugarEn(lat, lng); if (mio !== turno || !box.isConnected) return; if (l) { if (!d.typed) d.line = l.line; if (l.city) { d.city = l.city; d.dept = l.dept; d.cp = l.cp; } } msg(''); }
    catch { if (mio !== turno || !box.isConnected) return; msg('Escribe la dirección abajo.'); }
    mostrar();
  }
  let timer, lista = [], pedido = 0;
  $('#q').oninput = e => {
    clearTimeout(timer); const q = e.target.value.trim(), mio = ++pedido; if (q.length < 4) { $('#res').hidden = true; return; }
    timer = setTimeout(async () => {
      try {
        // Primero la dirección completa; si no aparece, la vía y la ciudad
        const p = leerDireccion(q); lista = await buscarLugar(q);
        if (!lista.length && (p.via || p.calle)) lista = await buscarLugar(`${p.n1 ? `${p.via} ${p.n1}` : p.calle} ${p.city}`);
        if (mio !== pedido || !box.isConnected) return;
        $('#res').innerHTML = lista.length ? lista.map((l, i) => `<li><button type="button" data-i="${i}" class="block w-full px-4 py-3 text-left hover:bg-via-soft focus:bg-via-soft"><b class="block">${esc(l.line || l.name)}</b><span class="text-sm text-muted">${esc(l.zona)}</span></button></li>`).join('') : '<li class="px-4 py-3">No aparece. Toca tu casa en el mapa.</li>';
        $('#res').hidden = false; msg('');
      } catch { if (mio === pedido) msg('Sin respuesta. Toca tu casa en el mapa.'); }
    }, 350);
  };
  $('#q').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#res button')?.click(); } if (e.key === 'ArrowDown') { e.preventDefault(); $('#res button')?.focus(); } if (e.key === 'Escape') $('#res').hidden = true; };
  $('#res').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const l = lista[b.dataset.i], p = leerDireccion($('#q').value); turno++;
    Object.assign(d, { lat: l.lat, lng: l.lng, city: l.city, dept: l.dept, cp: p.cp || l.cp });
    // El mapa rara vez conoce la placa exacta: si la persona ya la escribió, se respeta
    const exacta = !!(p.n3 || p.numero); d.typed = exacta; d.line = exacta ? p.linea : l.line; if (exacta && p.extra) d.extra = p.extra;
    $('[data-k=extra]', box).value = d.extra;
    $('#res').hidden = true; map?.setView([l.lat, l.lng], 17, { animate: !calma() }); ponerPin(); mostrar();
    msg('');
  };
  $('#geo').onclick = () => {
    if (!navigator.geolocation) return msg('Ubicación no disponible.');
    msg('Buscando tu ubicación…');
    navigator.geolocation.getCurrentPosition(p => { if (!box.isConnected) return; d.typed = false; map?.setView([p.coords.latitude, p.coords.longitude], 18); mover(p.coords.latitude, p.coords.longitude); }, () => msg('Ubicación no disponible. Busca tu dirección.'), { enableHighAccuracy: true, timeout: 10000 });
  };
  $('#line').oninput = e => { d.line = e.target.value; d.typed = !!d.line.trim(); pintarPlaca(); };
  if ($('#cp')) $('#cp').oninput = e => { d.cp = e.target.value.trim(); pintarPlaca(); };
  $('[data-k=extra]', box).oninput = e => { d.extra = e.target.value; pintarPlaca(); };
  if (d.lat == null && S.dir.escribir.texto) { $('#q').value = S.dir.escribir.texto; $('#q').oninput({ target: $('#q') }); } // sigue con lo que ya escribió
  // El mapa se descarga solo cuando alguien lo abre
  let L = null; try { L = (await import('leaflet')).default; } catch { /* sin mapa queda el buscador */ }
  if (!box.isConnected) return; // cambió de modo mientras cargaba
  if (L) {
    map = L.map($('#map'), { scrollWheelZoom: false }).setView(d.lat != null ? [d.lat, d.lng] : pais().centro, d.lat != null ? 17 : 11);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
    new ResizeObserver(() => { if ($('#map')) { map.invalidateSize(); if (d.lat != null) map.panTo([d.lat, d.lng], { animate: false }); } }).observe($('#map'));
    map.on('click', e => mover(e.latlng.lat, e.latlng.lng));
    if (d.lat != null) ponerPin();
  } else msg('El mapa no cargó.');
}
