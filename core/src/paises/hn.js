/** Honduras */
import { partes } from './documentos.js';
export default {
  nombre: 'Honduras', capital: 'Tegucigalpa', zona: /Tegucigalpa/, vecinos: ['SV', 'GT', 'US'], caja: [-89.4, 12.9, -83.1, 17.5], centro: [14.09, -87.2], woo: 'HN-',
  regiones: {
    'Francisco Morazán|FM': 'Tegucigalpa, Comayagüela, Valle de Ángeles, Talanga', 'Cortés|CR': 'San Pedro Sula, Choloma, Puerto Cortés, Villanueva, La Lima, Omoa', 'Atlántida|AT': 'La Ceiba, Tela', 'Choluteca|CH': 'Choluteca', 'Colón|CL': 'Trujillo, Tocoa', 'Comayagua|CM': 'Comayagua, Siguatepeque', 'Copán|CP': 'Santa Rosa de Copán, Copán Ruinas', 'El Paraíso|EP': 'Yuscarán, Danlí',
    'Gracias a Dios|GD': 'Puerto Lempira', 'Intibucá|IN': 'La Esperanza', 'Islas de la Bahía|IB': 'Roatán, Utila', 'La Paz|LP': 'La Paz, Marcala', 'Lempira|LE': 'Gracias', 'Ocotepeque|OC': 'Ocotepeque', 'Olancho|OL': 'Juticalpa, Catacamas', 'Santa Bárbara|SB': 'Santa Bárbara', 'Valle|VA': 'Nacaome, San Lorenzo', 'Yoro|YO': 'Yoro, El Progreso, Olanchito'
  },
  sinonimos: { tegus: 'Tegucigalpa', tgu: 'Tegucigalpa', sps: 'San Pedro Sula' }, remotos: ['Gracias a Dios', 'Islas de la Bahía'],
  numero: false, cp: { re: /\b\d{5}\b/, ej: '11101' }, ejemplo: 'col palmira calle 2 casa 14 tegucigalpa', extra: 'Bloque, casa o referencia', cel: '9123 4567',
  moneda: { prefijo: 'L ', decimales: 2, auto: true, idioma: 'es-HN' }, nota: 'ISV incluido', demo: { f: .0063, paso: 10 },
  documentos: { DNI: { n: 'DNI', ej: '0801-1990-12345', min: 13, max: 13, fmt: partes('-', 4, 4, 5) }, RTN: { n: 'RTN', es: /^\d{14}$/, min: 14, max: 14 } },
  pagos: [{ id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito o crédito', formulario: 'tarjeta' }, { id: 'tigomoney', nombre: 'Tigo Money', porque: 'Apruebas en tu celular', formulario: 'celular' }, { id: 'transferencia', nombre: 'Transferencia', porque: 'Desde tu banco' }, { id: 'entrega', nombre: 'Contra entrega', formulario: 'entrega' }],
  festivos: ['1-1', '4-14', '5-1', '9-15', '12-25']
};
