/** Argentina */
import { cuit, miles, partes } from './documentos.js';
export default {
  nombre: 'Argentina', capital: 'Buenos Aires', zona: /Argentina|Buenos_Aires/, vecinos: ['UY', 'CL', 'PY'], caja: [-73.6, -55.2, -53.6, -21.7], centro: [-34.6, -58.42],
  // 'Región|código WooCommerce|código Shopify si es otro': la primera ciudad es la principal
  regiones: {
    'Ciudad Autónoma de Buenos Aires|C': 'Buenos Aires',
    'Buenos Aires|B': 'La Plata, Mar del Plata, Bahía Blanca, Quilmes, Lanús, Lomas de Zamora, Avellaneda, Morón, San Isidro, Vicente López, San Martín, Tigre, Pilar, Tandil, San Nicolás, Olivos, Ramos Mejía, Banfield, Adrogué, Berazategui, Florencio Varela, San Miguel, San Justo, Merlo, Moreno, Ituzaingó, Escobar, Campana, Zárate, Luján, Pergamino, Junín, Olavarría, Necochea, Azul, Ezeiza, Monte Grande, Castelar, Haedo, San Fernando, Caseros',
    'Catamarca|K': 'San Fernando del Valle de Catamarca', 'Chaco|H': 'Resistencia, Presidencia Roque Sáenz Peña', 'Chubut|U': 'Rawson, Comodoro Rivadavia, Trelew, Puerto Madryn, Esquel',
    'Córdoba|X': 'Córdoba, Río Cuarto, Villa María, Villa Carlos Paz, San Francisco, Alta Gracia, Jesús María', 'Corrientes|W': 'Corrientes, Goya, Paso de los Libres',
    'Entre Ríos|E': 'Paraná, Concordia, Gualeguaychú, Concepción del Uruguay', 'Formosa|P': 'Formosa, Clorinda', 'Jujuy|Y': 'San Salvador de Jujuy, Palpalá, San Pedro de Jujuy',
    'La Pampa|L': 'Santa Rosa, General Pico', 'La Rioja|F': 'La Rioja, Chilecito', 'Mendoza|M': 'Mendoza, San Rafael, Godoy Cruz, Guaymallén, Las Heras, Maipú, Luján de Cuyo',
    'Misiones|N': 'Posadas, Oberá, Eldorado, Puerto Iguazú', 'Neuquén|Q': 'Neuquén, San Martín de los Andes, Plottier, Cutral Có', 'Río Negro|R': 'Viedma, San Carlos de Bariloche, General Roca, Cipolletti',
    'Salta|A': 'Salta, San Ramón de la Nueva Orán, Tartagal', 'San Juan|J': 'San Juan, Rivadavia, Rawson', 'San Luis|D': 'San Luis, Villa Mercedes, Merlo', 'Santa Cruz|Z': 'Río Gallegos, Caleta Olivia, El Calafate',
    'Santa Fe|S': 'Santa Fe, Rosario, Rafaela, Venado Tuerto, Reconquista, Villa Gobernador Gálvez, Santo Tomé', 'Santiago del Estero|G': 'Santiago del Estero, La Banda, Termas de Río Hondo',
    'Tierra del Fuego|V': 'Ushuaia, Río Grande', 'Tucumán|T': 'San Miguel de Tucumán, Yerba Buena, Tafí Viejo, Concepción'
  },
  sinonimos: { caba: 'Buenos Aires', 'capital federal': 'Buenos Aires', bsas: 'Buenos Aires', bariloche: 'San Carlos de Bariloche', tucuman: 'San Miguel de Tucumán', mdp: 'Mar del Plata' },
  remotos: ['Tierra del Fuego', 'Santa Cruz'],
  cp: { re: /\b(?:[a-z]\d{4}[a-z]{3}|[a-z]?\d{4})\b/i, ej: '1414' },
  ejemplo: 'av corrientes 1234 piso 5 b caba', extra: 'Piso, depto o barrio', cel: '11 2345 6789',
  moneda: { prefijo: '$ ', decimales: 2, auto: true, idioma: 'es-AR' }, nota: 'IVA incluido', demo: { f: .35, paso: 100 },
  documentos: {
    DNI: { n: 'DNI', ej: '30.123.456', min: 7, max: 8, fmt: miles },
    CUIT: { n: 'CUIT o CUIL', es: /^\d{9,}$/, min: 11, max: 11, fmt: partes('-', 2, 8, 1), revisar: cuit }
  },
  pagos: [{ id: 'mercadopago', nombre: 'Mercado Pago', porque: 'Con tu cuenta o dinero disponible' }, { id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito, crédito o en cuotas', formulario: 'tarjeta' }, { id: 'transferencia', nombre: 'Transferencia', porque: 'Con CBU o alias' }, { id: 'efectivo', nombre: 'Rapipago o Pago Fácil', porque: 'Efectivo en un local cercano' }],
  correos: ['yahoo.com.ar', 'hotmail.com.ar', 'outlook.com.ar', 'live.com.ar', 'fibertel.com.ar'],
  festivos: ['1-1', '3-24', '4-2', '5-1', '5-25', '6-20', '7-9', '12-8', '12-25']
};
