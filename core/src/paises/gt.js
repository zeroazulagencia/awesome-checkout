/** Guatemala: "10a avenida 5-20 zona 10" */
import { dpi, partes } from './documentos.js';
export default {
  nombre: 'Guatemala', capital: 'Ciudad de Guatemala', zona: /Guatemala/, vecinos: ['SV', 'MX', 'HN'], caja: [-92.3, 13.7, -88.2, 17.9], centro: [14.62, -90.52], woo: 'GT-', nombreEsCiudad: true,
  regiones: {
    'Guatemala|GU|GUA': 'Ciudad de Guatemala, Mixco, Villa Nueva, San Miguel Petapa, Villa Canales, San Juan Sacatepéquez, Santa Catarina Pinula, Fraijanes, Amatitlán, Chinautla, San José Pinula, San Pedro Ayampuc', 'Alta Verapaz|AV|AVE': 'Cobán, San Pedro Carchá', 'Baja Verapaz|BV|BVE': 'Salamá', 'Chimaltenango|CM|CMT': 'Chimaltenango, Tecpán', 'Chiquimula|CQ|CQM': 'Chiquimula, Esquipulas', 'El Progreso|PR|EPR': 'Guastatoya', 'Escuintla|ES|ESC': 'Escuintla, Santa Lucía Cotzumalguapa, Puerto San José, Palín', 'Huehuetenango|HU|HUE': 'Huehuetenango',
    'Izabal|IZ|IZA': 'Puerto Barrios, Morales, Río Dulce', 'Jalapa|JA|JAL': 'Jalapa', 'Jutiapa|JU|JUT': 'Jutiapa, Asunción Mita', 'Petén|PE|PET': 'Flores, Santa Elena, San Benito, Poptún', 'Quetzaltenango|QZ|QUE': 'Quetzaltenango, Coatepeque', 'Quiché|QC|QUI': 'Santa Cruz del Quiché, Chichicastenango, Nebaj', 'Retalhuleu|RE|RET': 'Retalhuleu', 'Sacatepéquez|SA|SAC': 'Antigua Guatemala, Jocotenango, Ciudad Vieja, San Lucas Sacatepéquez, Sumpango',
    'San Marcos|SM|SMA': 'San Marcos, San Pedro Sacatepéquez, Malacatán', 'Santa Rosa|SR|SRO': 'Cuilapa, Barberena, Chiquimulilla', 'Sololá|SO|SOL': 'Sololá, Panajachel', 'Suchitepéquez|SU|SUC': 'Mazatenango', 'Totonicapán|TO|TOT': 'Totonicapán', 'Zacapa|ZA|ZAC': 'Zacapa, Teculután'
  },
  sinonimos: { guatemala: 'Ciudad de Guatemala', 'guatemala city': 'Ciudad de Guatemala', guate: 'Ciudad de Guatemala', antigua: 'Antigua Guatemala', xela: 'Quetzaltenango' }, remotos: ['Petén'],
  numero: false, cp: { re: /\b0[1-9]\d{3}\b/, ej: '01010' }, ejemplo: '10a avenida 5-20 zona 10 guatemala', extra: 'Zona, apto o colonia', cel: '5123 4567',
  moneda: { prefijo: 'Q', decimales: 2, auto: true, idioma: 'es-GT' }, nota: 'IVA incluido', demo: { f: .0019, paso: 5 },
  documentos: { NIT: { n: 'NIT', ej: '1234567-9 o CF', min: 2, max: 9, letras: true, fmt: v => /^\d+[\dK]$/.test(v) ? v.slice(0, -1) + '-' + v.slice(-1) : v }, DPI: { n: 'DPI', es: /^\d{10,}$/, min: 13, max: 13, fmt: partes(' ', 4, 5, 4), revisar: dpi, suave: true } },
  pagos: [{ id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito, crédito o en cuotas', formulario: 'tarjeta' }, { id: 'transferencia', nombre: 'Transferencia', porque: 'Desde tu banco' }, { id: 'entrega', nombre: 'Contra entrega', formulario: 'entrega' }],
  festivos: ['1-1', '5-1', '9-15', '10-20', '11-1', '12-25']
};
