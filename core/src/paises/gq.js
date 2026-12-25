/** Guinea Ecuatorial */
export default {
  nombre: 'Guinea Ecuatorial', capital: 'Malabo', zona: /Malabo/, vecinos: ['ES', 'CM', 'GA'], caja: [5.5, -1.6, 11.4, 3.9], centro: [3.75, 8.78],
  regiones: { 'Bioko Norte|BN': 'Malabo, Rebola, Baney', 'Bioko Sur|BS': 'Luba, Riaba', 'Litoral|LI': 'Bata, Mbini, Kogo', 'Centro Sur|CS': 'Evinayong, Niefang, Akurenam', 'Kié-Ntem|KN': 'Ebebiyín, Mikomeseng', 'Wele-Nzas|WN': 'Mongomo, Añisoc, Aconibe', 'Djibloho|DJ': 'Ciudad de la Paz', 'Annobón|AN': 'San Antonio de Palé' },
  remotos: ['Annobón'], sinCodigos: true, numero: false, ejemplo: 'calle de la independencia frente al mercado malabo', extra: 'Casa, barrio o referencia', cel: '222 123 456',
  moneda: { prefijo: '', sufijo: ' FCFA', decimales: 0, idioma: 'es-GQ' }, nota: 'IVA incluido', demo: { f: .14, paso: 500 },
  documentos: { DIP: { n: 'DIP', min: 5, max: 14, letras: true } },
  pagos: [{ id: 'entrega', nombre: 'Contra entrega', formulario: 'entrega' }, { id: 'transferencia', nombre: 'Transferencia', porque: 'Desde tu banco' }, { id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito o crédito', formulario: 'tarjeta' }],
  festivos: ['1-1', '5-1', '6-5', '8-3', '8-15', '10-12', '12-8', '12-25']
};
