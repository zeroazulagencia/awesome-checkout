/** Nicaragua: se acepta la dirección por señas ("de la rotonda 2 cuadras al sur"). */
import { partes } from './documentos.js';
export default {
  nombre: 'Nicaragua', capital: 'Managua', zona: /Managua/, vecinos: ['CR', 'HN', 'US'], caja: [-87.7, 10.7, -82.6, 15.1], centro: [12.13, -86.25], woo: 'NI-',
  regiones: {
    'Managua|MN': 'Managua, Ciudad Sandino, Tipitapa, Ticuantepe, El Crucero', 'León|LE': 'León, Nagarote, La Paz Centro', 'Granada|GR': 'Granada, Nandaime, Diriomo', 'Masaya|MS': 'Masaya, Nindirí, Catarina, Masatepe', 'Boaco|BO': 'Boaco', 'Carazo|CA': 'Jinotepe, Diriamba, San Marcos', 'Chinandega|CI': 'Chinandega, El Viejo, Corinto, Chichigalpa', 'Chontales|CO': 'Juigalpa', 'Estelí|ES': 'Estelí', 'Jinotega|JI': 'Jinotega', 'Madriz|MD': 'Somoto', 'Matagalpa|MT': 'Matagalpa, Sébaco',
    'Nueva Segovia|NS': 'Ocotal, Jalapa', 'Rivas|RI': 'Rivas, San Juan del Sur, Tola', 'Río San Juan|SJ': 'San Carlos', 'Costa Caribe Norte|AN': 'Puerto Cabezas, Bilwi, Siuna', 'Costa Caribe Sur|AS': 'Bluefields, El Rama, Nueva Guinea, Corn Island'
  },
  remotos: ['Costa Caribe Norte', 'Costa Caribe Sur', 'Río San Juan'], numero: false, cp: { re: /\b\d{5}\b/, ej: '14002' }, ejemplo: 'de la rotonda bello horizonte 2 cuadras al sur managua', extra: 'Casa, barrio o señas', cel: '8123 4567',
  moneda: { prefijo: 'C$', decimales: 2, auto: true, idioma: 'es-NI' }, nota: 'IVA incluido', demo: { f: .0092, paso: 10 },
  documentos: { CED: { n: 'Cédula', ej: '001-010180-0001A', min: 14, max: 14, letras: true, fmt: partes('-', 3, 6, 5), revisar: v => /^\d{13}[A-Z]$/.test(v) ? '' : 'Son 13 números y una letra.' }, RUC: { n: 'RUC', es: /^J/, min: 14, max: 14, letras: true } },
  pagos: [{ id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito o crédito', formulario: 'tarjeta' }, { id: 'transferencia', nombre: 'Transferencia', porque: 'Desde tu banco' }, { id: 'entrega', nombre: 'Contra entrega', formulario: 'entrega' }],
  festivos: ['1-1', '5-1', '7-19', '9-14', '9-15', '12-8', '12-25']
};
