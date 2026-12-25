/**
 * Departamentos, municipios y nombres de Colombia.
 * La lista de municipios es parcial: agrega los que te falten en COLOMBIA.
 */
import { norm } from '../util.js';

export const COLOMBIA = {
  'Amazonas': ['Leticia', 'Puerto Nariño'],
  'Antioquia': ['Medellín', 'Bello', 'Itagüí', 'Envigado', 'Sabaneta', 'La Estrella', 'Copacabana', 'Girardota', 'Rionegro', 'Marinilla', 'La Ceja', 'El Retiro', 'Guatapé', 'Apartadó', 'Turbo', 'Caucasia', 'Barbosa', 'Santa Fe de Antioquia'],
  'Arauca': ['Arauca', 'Saravena', 'Tame'],
  'Atlántico': ['Barranquilla', 'Soledad', 'Malambo', 'Puerto Colombia', 'Sabanalarga', 'Galapa'],
  'Bogotá D.C.': ['Bogotá'],
  'Bolívar': ['Cartagena', 'Turbaco', 'Magangué', 'Arjona', 'El Carmen de Bolívar', 'Mompox'],
  'Boyacá': ['Tunja', 'Duitama', 'Sogamoso', 'Chiquinquirá', 'Paipa', 'Villa de Leyva', 'Puerto Boyacá'],
  'Caldas': ['Manizales', 'Villamaría', 'Chinchiná', 'La Dorada', 'Riosucio'],
  'Caquetá': ['Florencia', 'San Vicente del Caguán'],
  'Casanare': ['Yopal', 'Aguazul', 'Villanueva', 'Tauramena'],
  'Cauca': ['Popayán', 'Santander de Quilichao', 'Puerto Tejada', 'Piendamó'],
  'Cesar': ['Valledupar', 'Aguachica', 'Codazzi', 'Bosconia'],
  'Chocó': ['Quibdó', 'Istmina', 'Bahía Solano', 'Nuquí'],
  'Córdoba': ['Montería', 'Lorica', 'Cereté', 'Sahagún', 'Planeta Rica', 'Montelíbano'],
  'Cundinamarca': ['Soacha', 'Chía', 'Cajicá', 'Zipaquirá', 'Cota', 'Funza', 'Mosquera', 'Madrid', 'Facatativá', 'Fusagasugá', 'Girardot', 'La Calera', 'Sopó', 'Tocancipá', 'Tabio', 'Tenjo', 'La Mesa', 'Villeta', 'Ubaté'],
  'Guainía': ['Inírida'],
  'Guaviare': ['San José del Guaviare'],
  'Huila': ['Neiva', 'Pitalito', 'Garzón', 'La Plata'],
  'La Guajira': ['Riohacha', 'Maicao', 'Uribia', 'San Juan del Cesar'],
  'Magdalena': ['Santa Marta', 'Ciénaga', 'Fundación', 'El Banco'],
  'Meta': ['Villavicencio', 'Acacías', 'Granada', 'Puerto López', 'Restrepo'],
  'Nariño': ['Pasto', 'Ipiales', 'Tumaco', 'Túquerres'],
  'Norte de Santander': ['Cúcuta', 'Ocaña', 'Villa del Rosario', 'Los Patios', 'Pamplona'],
  'Putumayo': ['Mocoa', 'Puerto Asís', 'Orito'],
  'Quindío': ['Armenia', 'Calarcá', 'Montenegro', 'Quimbaya', 'Circasia', 'Salento', 'La Tebaida'],
  'Risaralda': ['Pereira', 'Dosquebradas', 'Santa Rosa de Cabal', 'La Virginia'],
  'San Andrés y Providencia': ['San Andrés', 'Providencia'],
  'Santander': ['Bucaramanga', 'Floridablanca', 'Girón', 'Piedecuesta', 'Barrancabermeja', 'San Gil', 'Socorro', 'Barbosa', 'Barichara'],
  'Sucre': ['Sincelejo', 'Corozal', 'Tolú', 'Coveñas', 'San Marcos'],
  'Tolima': ['Ibagué', 'Espinal', 'Melgar', 'Honda', 'Líbano', 'Mariquita'],
  'Valle del Cauca': ['Cali', 'Palmira', 'Yumbo', 'Jamundí', 'Buga', 'Tuluá', 'Cartago', 'Buenaventura', 'Candelaria', 'Dagua'],
  'Vaupés': ['Mitú'],
  'Vichada': ['Puerto Carreño']
};
export const POPULARES = ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena', 'Bucaramanga', 'Pereira', 'Santa Marta'];
export const PRINCIPALES = [...POPULARES, 'Manizales', 'Armenia', 'Ibagué', 'Cúcuta', 'Villavicencio', 'Neiva', 'Pasto', 'Montería', 'Envigado', 'Itagüí', 'Bello', 'Sabaneta', 'Soacha', 'Chía', 'Cajicá', 'Zipaquirá', 'Cota', 'Mosquera', 'Funza', 'Tunja', 'Popayán', 'Valledupar', 'Sincelejo', 'Floridablanca', 'Dosquebradas', 'Soledad', 'Palmira', 'Rionegro'];
export const REMOTOS = ['Amazonas', 'Chocó', 'Guainía', 'Guaviare', 'Putumayo', 'San Andrés y Providencia', 'Vaupés', 'Vichada'];

/** Código oficial (ISO 3166-2:CO) de cada departamento. Lo piden Shopify ("ANT") y WooCommerce ("CO-ANT"). */
export const CODIGOS = { 'Amazonas': 'AMA', 'Antioquia': 'ANT', 'Arauca': 'ARA', 'Atlántico': 'ATL', 'Bogotá D.C.': 'DC', 'Bolívar': 'BOL', 'Boyacá': 'BOY', 'Caldas': 'CAL', 'Caquetá': 'CAQ', 'Casanare': 'CAS', 'Cauca': 'CAU', 'Cesar': 'CES', 'Chocó': 'CHO', 'Córdoba': 'COR', 'Cundinamarca': 'CUN', 'Guainía': 'GUA', 'Guaviare': 'GUV', 'Huila': 'HUI', 'La Guajira': 'LAG', 'Magdalena': 'MAG', 'Meta': 'MET', 'Nariño': 'NAR', 'Norte de Santander': 'NSA', 'Putumayo': 'PUT', 'Quindío': 'QUI', 'Risaralda': 'RIS', 'San Andrés y Providencia': 'SAP', 'Santander': 'SAN', 'Sucre': 'SUC', 'Tolima': 'TOL', 'Valle del Cauca': 'VAC', 'Vaupés': 'VAU', 'Vichada': 'VID' };

export const deptDe = c => Object.keys(COLOMBIA).find(d => COLOMBIA[d].includes(c)) || '';
export const lugar = a => !a.city ? '' : a.dept === 'Bogotá D.C.' ? 'Bogotá D.C.' : [a.city, a.dept].filter(Boolean).join(', ');

export function emparejar(city, state) { // nombre del mapa -> nombre de nuestra lista
  const c = norm(city), s = norm(state);
  const dept = Object.keys(COLOMBIA).find(d => norm(d) === s) || (s.startsWith('bogota') ? 'Bogotá D.C.' : Object.keys(COLOMBIA).find(d => s && norm(d).startsWith(s)) || '');
  const pool = dept ? COLOMBIA[dept] : Object.values(COLOMBIA).flat();
  const hit = pool.find(x => norm(x) === c) || (dept === 'Bogotá D.C.' ? 'Bogotá' : '');
  return { city: hit || city || '', dept: dept || (hit && deptDe(hit)) || state || '' };
}

export const todasCiudades = () => Object.entries(COLOMBIA).flatMap(([d, cs]) => cs.map(c => ({ c, d })));
