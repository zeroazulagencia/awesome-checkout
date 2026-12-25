/** Puerto Rico: para Shopify y para los mapas es parte de Estados Unidos. */
export default {
  nombre: 'Puerto Rico', capital: 'San Juan', zona: /Puerto_Rico/, vecinos: ['US', 'DO', 'CO'], caja: [-68, 17.8, -65.2, 18.6], centro: [18.44, -66.06], paisMapa: 'US',
  regiones: { 'Puerto Rico|PR': 'San Juan, Bayamón, Carolina, Ponce, Caguas, Guaynabo, Mayagüez, Trujillo Alto, Arecibo, Fajardo, Toa Baja, Toa Alta, Dorado, Vega Baja, Vega Alta, Humacao, Río Grande, Canóvanas, Cayey, Aguadilla, Isabela, Cabo Rojo, San Germán, Yauco, Juana Díaz, Manatí, Rincón, Aguada, Moca, Hatillo, Camuy, Luquillo, Loíza, Gurabo, Juncos, Las Piedras, San Lorenzo, Cidra, Aibonito, Barranquitas, Coamo, Salinas, Guayama, Cataño, Utuado, Lares, San Sebastián, Hormigueros, Lajas, Guánica, Peñuelas, Vieques, Culebra, Naguabo, Yabucoa, Naranjito, Corozal, Morovis, Ciales, Barceloneta, Florida, Quebradillas, Adjuntas, Jayuya, Villalba, Orocovis, Comerío, Aguas Buenas, Santa Isabel, Arroyo, Patillas, Maunabo, Ceiba, Añasco, Las Marías, Maricao, Sabana Grande, Guayanilla, Río Piedras' },
  sinonimos: { santurce: 'San Juan', 'old san juan': 'San Juan', 'viejo san juan': 'San Juan' }, otrasRegiones: { pr: 'Puerto Rico' }, sinCodigos: true, numeroAntes: true,
  cp: { re: /\b00[679]\d{2}\b/, pide: true, ej: '00901' }, ejemplo: '63 calle fortaleza san juan 00901', extra: 'Apt o urbanización', cel: '787 234 5678',
  moneda: { prefijo: '$', decimales: 2, idioma: 'es-PR' }, nota: '', demo: { f: .00025, paso: .5 },
  pideDocumento: false, documentos: { LIC: { n: 'Licencia de conducir', min: 5, max: 12, letras: true } },
  pagos: [{ id: 'athmovil', nombre: 'ATH Móvil', porque: 'Apruebas en tu celular', formulario: 'celular' }, { id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito o crédito', formulario: 'tarjeta' }, { id: 'paypal', nombre: 'PayPal', porque: 'Con tu cuenta' }],
  festivos: ['1-1', '1-6', '6-19', '7-4', '7-25', '11-11', '11-19', '12-25']
};
