/** Panamá: la cédula lleva guiones con sentido ("8-123-4567"), por eso no se quitan. */
export default {
  nombre: 'Panamá', capital: 'Ciudad de Panamá', zona: /America\/Panama/, vecinos: ['CO', 'VE', 'US'], caja: [-83.1, 7.1, -77.1, 9.7], centro: [8.98, -79.52], woo: 'PA-', shopify: 'PA-', nombreEsCiudad: true,
  regiones: {
    'Panamá|8': 'Ciudad de Panamá, San Miguelito, Tocumen, Chepo, Pacora, Las Cumbres', 'Panamá Oeste|10': 'La Chorrera, Arraiján, Chame, Coronado, San Carlos, Capira', 'Colón|3': 'Colón, Portobelo, Sabanitas', 'Chiriquí|4': 'David, Boquete, Bugaba, La Concepción, Puerto Armuelles', 'Coclé|2': 'Penonomé, Aguadulce, Antón, El Valle de Antón', 'Veraguas|9': 'Santiago, Soná', 'Herrera|6': 'Chitré, Ocú', 'Los Santos|7': 'Las Tablas, Los Santos, Pedasí', 'Bocas del Toro|1': 'Bocas del Toro, Changuinola, Almirante', 'Darién|5': 'La Palma, Metetí', 'Emberá|EM': 'Unión Chocó', 'Guna Yala|KY': 'Gaigirgordub', 'Ngäbe-Buglé|NB': 'Buäbti'
  },
  sinonimos: { panama: 'Ciudad de Panamá', 'panama city': 'Ciudad de Panamá' }, remotos: ['Bocas del Toro', 'Darién', 'Emberá', 'Guna Yala', 'Ngäbe-Buglé'],
  numero: false, cp: { re: /\b\d{4}\b/, ej: '0801' }, ejemplo: 'calle 50 edificio global piso 8 panama', extra: 'Edificio, piso o urbanización', cel: '6123 4567',
  moneda: { prefijo: '$', decimales: 2, idioma: 'es-PA' }, nota: 'ITBMS incluido', demo: { f: .00025, paso: .5 },
  documentos: { CIP: { n: 'Cédula', ej: '8-123-4567', min: 5, max: 15, letras: true, guiones: true, revisar: v => /^(\d{1,2}|PE|E|N|\d{1,2}-?(AV|PI|NT))-\d{1,4}-\d{1,6}$/.test(v) ? '' : 'Escríbela con guiones, como 8-123-4567.' }, RUC: { n: 'RUC', min: 5, max: 25, letras: true, guiones: true } },
  pagos: [{ id: 'yappy', nombre: 'Yappy', porque: 'Apruebas en tu celular', formulario: 'celular' }, { id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito o crédito', formulario: 'tarjeta' }, { id: 'transferencia', nombre: 'Transferencia', porque: 'ACH desde tu banco' }],
  festivos: ['1-1', '1-9', '5-1', '11-3', '11-5', '11-10', '11-28', '12-8', '12-20', '12-25']
};
