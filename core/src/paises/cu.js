/** Cuba */
export default {
  nombre: 'Cuba', capital: 'La Habana', zona: /Havana/, vecinos: ['US', 'ES', 'MX'], caja: [-85.1, 19.7, -74, 23.4], centro: [23.13, -82.38],
  regiones: {
    'La Habana|03': 'La Habana, Playa, Plaza de la Revolución, Centro Habana, La Habana Vieja, Marianao, Diez de Octubre, Cerro, Guanabacoa, Regla, Boyeros, Arroyo Naranjo, Cotorro, La Lisa, San Miguel del Padrón, Habana del Este',
    'Pinar del Río|01': 'Pinar del Río, Viñales, Consolación del Sur', 'Artemisa|15': 'Artemisa, Mariel, San Antonio de los Baños, Bauta', 'Mayabeque|16': 'San José de las Lajas, Güines, Bejucal', 'Matanzas|04': 'Matanzas, Varadero, Cárdenas, Colón, Jagüey Grande',
    'Villa Clara|05': 'Santa Clara, Placetas, Remedios, Caibarién, Sagua la Grande', 'Cienfuegos|06': 'Cienfuegos, Cumanayagua', 'Sancti Spíritus|07': 'Sancti Spíritus, Trinidad, Cabaiguán', 'Ciego de Ávila|08': 'Ciego de Ávila, Morón',
    'Camagüey|09': 'Camagüey, Florida, Nuevitas', 'Las Tunas|10': 'Las Tunas, Puerto Padre', 'Holguín|11': 'Holguín, Moa, Banes, Gibara', 'Granma|12': 'Bayamo, Manzanillo', 'Santiago de Cuba|13': 'Santiago de Cuba, Palma Soriano, Contramaestre',
    'Guantánamo|14': 'Guantánamo, Baracoa', 'Isla de la Juventud|99': 'Nueva Gerona'
  },
  sinonimos: { habana: 'La Habana', 'habana vieja': 'La Habana Vieja' }, remotos: ['Isla de la Juventud'], sinCodigos: true,
  numero: false, cp: { re: /\b\d{5}\b/, ej: '10400' }, ejemplo: 'calle 23 #1205 e/ 12 y 14 vedado la habana', extra: 'Entre calles, apto o reparto', cel: '5 1234567',
  moneda: { prefijo: '$', sufijo: ' CUP', decimales: 2, auto: true, idioma: 'es-CU' }, nota: '', demo: { f: .03, paso: 10 },
  documentos: { CI: { n: 'Carné de identidad', ej: '85010112345', min: 11, max: 11 } },
  pagos: [{ id: 'transfermovil', nombre: 'Transfermóvil', porque: 'Desde tu celular', formulario: 'celular' }, { id: 'enzona', nombre: 'EnZona', porque: 'Con tu cuenta' }, { id: 'entrega', nombre: 'Contra entrega', formulario: 'entrega' }],
  correos: ['nauta.cu'], festivos: ['1-1', '1-2', '5-1', '7-25', '7-26', '7-27', '10-10', '12-25', '12-31']
};
