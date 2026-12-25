/** El Salvador */
import { dui, partes } from './documentos.js';
export default {
  nombre: 'El Salvador', capital: 'San Salvador', zona: /El_Salvador/, vecinos: ['GT', 'HN', 'US'], caja: [-90.2, 13.1, -87.6, 14.5], centro: [13.7, -89.21], woo: 'SV-', shopify: 'SV-',
  regiones: {
    'San Salvador|SS': 'San Salvador, Soyapango, Mejicanos, Apopa, Ilopango, San Marcos, Ciudad Delgado, Cuscatancingo, Ayutuxtepeque, San Martín, Tonacatepeque', 'La Libertad|LI': 'Santa Tecla, Antiguo Cuscatlán, Colón, La Libertad, San Juan Opico, Quezaltepeque, Zaragoza, Nuevo Cuscatlán', 'Santa Ana|SA': 'Santa Ana, Metapán, Chalchuapa, Coatepeque', 'San Miguel|SM': 'San Miguel, Moncagua', 'Ahuachapán|AH': 'Ahuachapán, Atiquizaya', 'Cabañas|CA': 'Sensuntepeque, Ilobasco', 'Chalatenango|CH': 'Chalatenango, Nueva Concepción', 'Cuscatlán|CU': 'Cojutepeque, Suchitoto',
    'La Paz|PA': 'Zacatecoluca, Olocuilta', 'La Unión|UN': 'La Unión, Santa Rosa de Lima', 'Morazán|MO': 'San Francisco Gotera', 'San Vicente|SV': 'San Vicente, Apastepeque', 'Sonsonate|SO': 'Sonsonate, Izalco, Acajutla', 'Usulután|US': 'Usulután, Jiquilisco, Santiago de María'
  },
  numero: false, cp: { re: /\b\d{4}\b/, ej: '1101' }, ejemplo: 'col escalon calle arturo ambrogi 137 san salvador', extra: 'Casa, colonia o residencial', cel: '7123 4567',
  moneda: { prefijo: '$', decimales: 2, idioma: 'es-SV' }, nota: 'IVA incluido', demo: { f: .00025, paso: .5 },
  documentos: { DUI: { n: 'DUI', ej: '01234567-8', min: 9, max: 9, fmt: partes('-', 8, 1), revisar: dui }, NIT: { n: 'NIT', es: /^\d{10,}$/, min: 14, max: 14, fmt: partes('-', 4, 6, 3, 1) } },
  pagos: [{ id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito, crédito o en cuotas', formulario: 'tarjeta' }, { id: 'transferencia', nombre: 'Transferencia', porque: 'Transfer365 desde tu banco' }, { id: 'entrega', nombre: 'Contra entrega', formulario: 'entrega' }],
  festivos: ['1-1', '5-1', '5-10', '6-17', '8-6', '9-15', '11-2', '12-25']
};
