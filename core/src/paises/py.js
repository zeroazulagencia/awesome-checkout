/** Paraguay */
import { miles, rucPy } from './documentos.js';
export default {
  nombre: 'Paraguay', capital: 'Asunción', zona: /Asuncion/, vecinos: ['AR', 'BR', 'UY'], caja: [-62.7, -27.7, -54.2, -19.2], centro: [-25.29, -57.6], woo: 'PY-',
  regiones: {
    'Asunción|ASU': 'Asunción', 'Central|11': 'Luque, San Lorenzo, Fernando de la Mora, Lambaré, Capiatá, Ñemby, Mariano Roque Alonso, Limpio, Villa Elisa, Itauguá, Areguá, San Antonio, Itá, Ypacaraí', 'Alto Paraná|10': 'Ciudad del Este, Hernandarias, Presidente Franco, Minga Guazú, Santa Rita', 'Itapúa|7': 'Encarnación, Hohenau, Obligado, Bella Vista', 'Concepción|1': 'Concepción, Horqueta', 'San Pedro|2': 'San Pedro de Ycuamandiyú, San Estanislao', 'Cordillera|3': 'Caacupé, San Bernardino, Tobatí', 'Guairá|4': 'Villarrica', 'Caaguazú|5': 'Coronel Oviedo, Caaguazú',
    'Caazapá|6': 'Caazapá', 'Misiones|8': 'San Juan Bautista, San Ignacio, Ayolas', 'Paraguarí|9': 'Paraguarí, Carapeguá', 'Ñeembucú|12': 'Pilar', 'Amambay|13': 'Pedro Juan Caballero', 'Canindeyú|14': 'Salto del Guairá, Curuguaty', 'Presidente Hayes|15': 'Villa Hayes, Benjamín Aceval', 'Alto Paraguay|16': 'Fuerte Olimpo', 'Boquerón|17': 'Filadelfia, Loma Plata, Mariscal Estigarribia'
  },
  sinonimos: { cde: 'Ciudad del Este', asu: 'Asunción' }, remotos: ['Alto Paraguay', 'Boquerón', 'Presidente Hayes'], numero: false, cp: { re: /\b\d{4}\b/, ej: '1209' }, ejemplo: 'av mariscal lopez 3333 casi legion civil asuncion', extra: 'Esquina, piso o barrio', cel: '0981 123456',
  moneda: { prefijo: '₲ ', decimales: 0, idioma: 'es-PY' }, nota: 'IVA incluido', demo: { f: 1.85, paso: 1000 },
  documentos: { CI: { n: 'Cédula', ej: '4.567.890', min: 5, max: 8, fmt: miles }, RUC: { n: 'RUC', es: /^80\d{7}$/, ej: '80012345-6', min: 6, max: 9, fmt: v => v.length > 5 ? v.slice(0, -1) + '-' + v.slice(-1) : v, revisar: rucPy, suave: true } },
  pagos: [{ id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito, crédito o en cuotas', formulario: 'tarjeta' }, { id: 'transferencia', nombre: 'Transferencia', porque: 'Desde tu banco' }, { id: 'tigomoney', nombre: 'Tigo Money', porque: 'Apruebas en tu celular', formulario: 'celular' }, { id: 'entrega', nombre: 'Contra entrega', formulario: 'entrega' }],
  festivos: ['1-1', '3-1', '5-1', '5-14', '5-15', '6-12', '8-15', '9-29', '12-8', '12-25']
};
