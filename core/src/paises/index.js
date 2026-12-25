/**
 * Los 21 países. Cada archivo de esta carpeta es uno, y todo lo que cambia de un país a otro vive ahí:
 * regiones y ciudades, documentos, moneda, medios de pago, festivos y forma de escribir la dirección.
 * Para agregar otro: copia un archivo, impórtalo aquí y súmalo a la lista.
 *
 * Campos que no se explican solos:
 *   regiones     'Nombre|código WooCommerce|código Shopify': 'Ciudad, Ciudad...'. La primera ciudad es la principal
 *   sinonimos    cómo más le dicen a una ciudad (en minúsculas y sin tildes)
 *   numero       false: se acepta la dirección sin número
 *   signo        qué va entre la calle y el número: '#', ',' o nada
 *   cp           código postal. pide: true lo vuelve obligatorio
 *                cp.region dice a qué región pertenece; cp.ciudad, en qué regiones basta el código para saber la ciudad
 *   caja, centro límites del país y punto de partida del mapa
 *   demo         solo para la tienda de demostración: convierte los precios desde pesos colombianos
 */
import { norm } from '../util.js';
import { S } from '../estado.js';
import AR from './ar.js'; import BO from './bo.js'; import CL from './cl.js'; import CO from './co.js'; import CR from './cr.js'; import CU from './cu.js'; import DO from './do.js';
import EC from './ec.js'; import ES from './es.js'; import GQ from './gq.js'; import GT from './gt.js'; import HN from './hn.js'; import MX from './mx.js'; import NI from './ni.js';
import PA from './pa.js'; import PE from './pe.js'; import PR from './pr.js'; import PY from './py.js'; import SV from './sv.js'; import UY from './uy.js'; import VE from './ve.js';

export const PAISES = { AR, BO, CL, CO, CR, CU, DO, EC, ES, GQ, GT, HN, MX, NI, PA, PE, PR, PY, SV, UY, VE };
/** Países donde Shopify pide la región con código. En los demás basta la ciudad. */
const REGION_SHOPIFY = ['AR', 'CL', 'CO', 'CR', 'ES', 'GT', 'MX', 'PA', 'PE', 'SV', 'UY', 'VE'];

// Convierte las listas en texto a listas de verdad, una sola vez
for (const [codigo, p] of Object.entries(PAISES)) {
  p.codigo = codigo; p.deptos = {}; p.codigos = {};
  for (const [k, ciudades] of Object.entries(p.regiones)) {
    const [nombre, woo, shop = woo] = k.split('|'); p.deptos[nombre] = ciudades.split(', ');
    p.codigos[nombre] = { woo: p.sinCodigos ? '' : (p.woo || '') + woo, shopify: REGION_SHOPIFY.includes(codigo) ? (p.shopify || '') + shop : '' };
  }
  p.ciudades = Object.entries(p.deptos).flatMap(([d, cs]) => cs.map(c => ({ c, d, n: norm(c) })));
  p.principales = p.principales ? p.principales.split(', ') : Object.values(p.deptos).map(cs => cs[0]);
  p.sinonimos ||= {}; p.otrasRegiones ||= {}; p.remotos ||= [];
}

/** El país de la entrega (o el que se pida por su código). */
export const pais = codigo => PAISES[codigo || S?.pais] || CO;

/** Región con el código que espera cada plataforma. codigoRegion('MX', 'Jalisco', 'shopify') = 'JAL' */
export const codigoRegion = (codigo, depto, para = 'shopify') => PAISES[codigo]?.codigos[depto]?.[para] || '';
/** Así llaman Shopify y los mapas a un país: Puerto Rico es una región de Estados Unidos. */
export const paisShopify = codigo => codigo === 'PR' ? { pais: 'US', region: 'PR' } : { pais: codigo };

export const deptDe = (c, p = pais()) => Object.keys(p.deptos).find(d => p.deptos[d].includes(c)) || '';
/** "Envigado, Antioquia". Si la ciudad y la región se llaman igual, una sola vez. */
export const lugar = a => !a.city ? '' : a.dept === 'Bogotá D.C.' ? a.dept : [[a.cp, a.city].filter(Boolean).join(' '), norm(a.dept) !== norm(a.city) && a.dept !== 'Ciudad Autónoma de Buenos Aires' ? a.dept : ''].filter(Boolean).join(', ');

/** Nombre de región que llega del mapa ("Provincia de Santa Fe") -> nombre de nuestra lista, o ''. */
function region(nombre, p) {
  const s = norm(nombre).replace(/^(departamento|provincia|estado|region|comunidad|municipio) (autonoma )?(de la |del |de |autonoma )?/, '').trim(); if (!s) return '';
  const l = Object.keys(p.deptos), igual = l.find(d => norm(d) === norm(nombre) || norm(d) === s);
  if (igual) return igual;
  const otra = p.otrasRegiones[norm(nombre)] || p.otrasRegiones[s]; if (otra) return otra;
  return l.filter(d => ` ${norm(nombre)} `.replace(/[^a-z' ]/g, ' ').includes(` ${norm(d)} `) || norm(d).startsWith(s + ' ')).sort((a, b) => b.length - a.length)[0] || '';
}

/** Ciudad y región del mapa -> las nuestras. Sin región reconocida no hay ciudad: las tiendas la exigen. */
export function emparejar({ city, county, state, postcode }, p = pais()) {
  const c = norm(city || county), unica = Object.keys(p.deptos).length === 1 ? Object.keys(p.deptos)[0] : '';
  let dept = unica || (postcode && p.cp?.region?.(postcode)) || region(county, p) || region(state, p);
  const existe = x => x.n === c || p.sinonimos[c] === x.c;
  const hit = p.ciudades.find(x => x.d === dept && existe(x)) || (!dept || p.capital === city ? p.ciudades.find(existe) : p.ciudades.find(x => existe(x) && x.d.startsWith(dept + ' '))); // Huacho llega como "Lima" y es de "Lima Provincias"
  if (hit) return { city: hit.c, dept: hit.d };
  if (dept && p.deptos[dept].length === 1 && p.codigo === 'CO') return { city: p.deptos[dept][0], dept }; // Bogotá D.C.
  return dept && city ? { city, dept } : { city: '', dept: '' };
}

/** Adivina el país por la zona horaria del equipo. '' si no es ninguno de la lista. */
export function paisProbable(lista) {
  try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; return lista.find(c => PAISES[c].zona.test(z)) || ''; } catch { return ''; }
}

/** Lugares del mapa que no están en nuestra lista: así sirve cualquier pueblo. */
export async function buscarPueblo(q, p = pais()) {
  const r = await fetch(`https://photon.komoot.io/api/?limit=12&bbox=${p.caja}&${['city', 'town', 'village', 'municipality'].map(x => 'osm_tag=place:' + x).join('&')}&q=${encodeURIComponent(q)}`); if (!r.ok) throw 0;
  return (await r.json()).features.map(f => f.properties).filter(x => x.countrycode === (p.paisMapa || p.codigo) && x.name).map(x => emparejar({ ...x, city: x.name }, p)).filter((x, i, l) => x.city && l.findIndex(y => y.city === x.city && y.dept === x.dept) === i);
}
