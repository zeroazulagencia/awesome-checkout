/** Venezuela: los precios se muestran en dólares, como en la mayoría de sus tiendas. */
import { miles, rif } from './documentos.js';
const conLetra = v => /^[VE]/.test(v) ? v[0] + '-' + miles(v.slice(1)) : miles(v);
export default {
  nombre: 'Venezuela', capital: 'Caracas', zona: /Caracas/, vecinos: ['CO', 'US', 'ES'], caja: [-73.4, .6, -59.8, 12.3], centro: [10.49, -66.88], woo: 'VE-', shopify: 'VE-',
  regiones: {
    'Distrito Capital|A': 'Caracas', 'Miranda|M': 'Los Teques, Chacao, Baruta, El Hatillo, Petare, Guarenas, Guatire, Charallave, San Antonio de los Altos, Cúa, Ocumare del Tuy, Higuerote', 'Zulia|V': 'Maracaibo, Cabimas, Ciudad Ojeda, San Francisco, Machiques, Santa Bárbara del Zulia', 'Carabobo|G': 'Valencia, Puerto Cabello, Naguanagua, San Diego, Guacara, Los Guayos, Mariara', 'Lara|K': 'Barquisimeto, Cabudare, Carora, Quíbor, El Tocuyo', 'Aragua|D': 'Maracay, Turmero, La Victoria, Cagua, El Limón, Palo Negro, Villa de Cura', 'Amazonas|Z': 'Puerto Ayacucho',
    'Anzoátegui|B': 'Barcelona, Puerto La Cruz, Lechería, El Tigre, Anaco', 'Apure|C': 'San Fernando de Apure, Guasdualito', 'Barinas|E': 'Barinas, Socopó', 'Bolívar|F': 'Ciudad Bolívar, Ciudad Guayana, Puerto Ordaz, San Félix, Upata', 'Cojedes|H': 'San Carlos, Tinaquillo', 'Delta Amacuro|Y': 'Tucupita', 'Falcón|I': 'Coro, Punto Fijo, Tucacas', 'Guárico|J': 'San Juan de los Morros, Calabozo, Valle de la Pascua', 'La Guaira|X': 'La Guaira, Maiquetía, Catia La Mar', 'Mérida|L': 'Mérida, El Vigía, Tovar, Ejido',
    'Monagas|N': 'Maturín, Punta de Mata', 'Nueva Esparta|O': 'La Asunción, Porlamar, Pampatar, Juan Griego', 'Portuguesa|P': 'Guanare, Acarigua, Araure', 'Sucre|R': 'Cumaná, Carúpano', 'Táchira|S': 'San Cristóbal, Táriba, San Antonio del Táchira, Rubio, La Fría', 'Trujillo|T': 'Trujillo, Valera, Boconó', 'Yaracuy|U': 'San Felipe, Yaritagua, Chivacoa', 'Dependencias Federales|W': 'Los Roques'
  },
  sinonimos: { ccs: 'Caracas', mcbo: 'Maracaibo', bqto: 'Barquisimeto', pzo: 'Puerto Ordaz' }, otrasRegiones: { vargas: 'La Guaira', capital: 'Distrito Capital' }, remotos: ['Amazonas', 'Delta Amacuro', 'Dependencias Federales', 'Nueva Esparta'],
  numero: false, cp: { re: /\b\d{4}\b/, ej: '1060' }, ejemplo: 'av francisco de miranda edif parque cristal piso 3 chacao', extra: 'Piso, apto o urbanización', cel: '0412-1234567',
  moneda: { prefijo: '$', decimales: 2, idioma: 'es-VE' }, nota: 'IVA incluido', demo: { f: .00025, paso: .5 },
  documentos: { V: { n: 'Cédula venezolana', ej: '12.345.678', min: 6, max: 10, letras: true, fmt: conLetra, limpiar: v => v.replace(/^V/, '') }, E: { n: 'Cédula de extranjero', es: /^E/, min: 6, max: 10, letras: true, fmt: conLetra, limpiar: v => v.replace(/^E/, '') }, RIF: { n: 'RIF', es: /^[JGP]/, min: 10, max: 10, letras: true, fmt: v => [v[0], v.slice(1, 9), v.slice(9)].filter(Boolean).join('-'), revisar: rif, suave: true } },
  pagos: [{ id: 'pagomovil', nombre: 'Pago Móvil', porque: 'Desde tu banco', formulario: 'celular' }, { id: 'zelle', nombre: 'Zelle', porque: 'En dólares, desde tu banco en EE. UU.' }, { id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito o crédito', formulario: 'tarjeta' }, { id: 'entrega', nombre: 'Contra entrega', formulario: 'entrega' }],
  correos: ['cantv.net', 'hotmail.com.ve'], festivos: ['1-1', '4-19', '5-1', '6-24', '7-5', '7-24', '10-12', '12-24', '12-25', '12-31']
};
