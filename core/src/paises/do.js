/** República Dominicana */
import { luhn, partes } from './documentos.js';
export default {
  nombre: 'República Dominicana', capital: 'Santo Domingo', zona: /Santo_Domingo/, vecinos: ['US', 'PR', 'ES'], caja: [-72.1, 17.4, -68.2, 20], centro: [18.48, -69.93], woo: 'DO-',
  regiones: {
    'Distrito Nacional|01': 'Santo Domingo', 'Santo Domingo|32': 'Santo Domingo Este, Santo Domingo Norte, Santo Domingo Oeste, Boca Chica, Los Alcarrizos, Pedro Brand', 'Santiago|25': 'Santiago de los Caballeros, Tamboril, Villa González, Licey al Medio',
    'Azua|02': 'Azua', 'Baoruco|03': 'Neiba', 'Barahona|04': 'Barahona', 'Dajabón|05': 'Dajabón', 'Duarte|06': 'San Francisco de Macorís', 'Elías Piña|07': 'Comendador', 'El Seibo|08': 'El Seibo', 'Espaillat|09': 'Moca, Gaspar Hernández', 'Independencia|10': 'Jimaní',
    'La Altagracia|11': 'Higüey, Punta Cana, Bávaro, Verón', 'La Romana|12': 'La Romana', 'La Vega|13': 'La Vega, Jarabacoa, Constanza', 'María Trinidad Sánchez|14': 'Nagua', 'Monte Cristi|15': 'Monte Cristi', 'Pedernales|16': 'Pedernales', 'Peravia|17': 'Baní',
    'Puerto Plata|18': 'Puerto Plata, Sosúa, Cabarete', 'Hermanas Mirabal|19': 'Salcedo', 'Samaná|20': 'Samaná, Las Terrenas', 'San Cristóbal|21': 'San Cristóbal, Bajos de Haina, Villa Altagracia', 'San Juan|22': 'San Juan de la Maguana', 'San Pedro de Macorís|23': 'San Pedro de Macorís, Juan Dolio',
    'Sánchez Ramírez|24': 'Cotuí', 'Santiago Rodríguez|26': 'Sabaneta', 'Valverde|27': 'Mao', 'Monseñor Nouel|28': 'Bonao', 'Monte Plata|29': 'Monte Plata', 'Hato Mayor|30': 'Hato Mayor', 'San José de Ocoa|31': 'San José de Ocoa'
  },
  sinonimos: { santiago: 'Santiago de los Caballeros', 'distrito nacional': 'Santo Domingo' }, otrasRegiones: { bahoruco: 'Baoruco' }, remotos: ['Pedernales', 'Independencia', 'Elías Piña'],
  signo: '#', numero: false, cp: { re: /\b\d{5}\b/, ej: '10101' }, ejemplo: 'calle el conde #45 zona colonial santo domingo', extra: 'Apto, residencial o sector', cel: '809 234 5678',
  moneda: { prefijo: 'RD$', decimales: 2, auto: true, idioma: 'es-DO' }, nota: 'ITBIS incluido', demo: { f: .015, paso: 10 },
  documentos: { CED: { n: 'Cédula', ej: '001-1234567-8', min: 11, max: 11, fmt: partes('-', 3, 7, 1), revisar: luhn, suave: true }, RNC: { n: 'RNC (empresa)', ej: '1-30-12345-6', min: 9, max: 9, fmt: partes('-', 1, 2, 5, 1) } },
  pagos: [{ id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito o crédito', formulario: 'tarjeta' }, { id: 'transferencia', nombre: 'Transferencia', porque: 'Desde tu banco' }, { id: 'entrega', nombre: 'Contra entrega', formulario: 'entrega' }],
  festivos: ['1-1', '1-21', '2-27', '5-1', '8-16', '9-24', '12-25']
};
