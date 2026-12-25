/** Ecuador */
import { cedulaEc, partes } from './documentos.js';
export default {
  nombre: 'Ecuador', capital: 'Quito', zona: /Guayaquil|Galapagos/, vecinos: ['CO', 'PE', 'VE'], caja: [-92.1, -5.1, -75.1, 1.8], centro: [-.18, -78.48], woo: 'EC-',
  regiones: {
    'Pichincha|P': 'Quito, Sangolquí, Cumbayá, Tumbaco, Cayambe, Machachi', 'Guayas|G': 'Guayaquil, Durán, Samborondón, Daule, Milagro, Playas, La Aurora, Naranjal', 'Azuay|A': 'Cuenca, Gualaceo', 'Bolívar|B': 'Guaranda', 'Cañar|F': 'Azogues, La Troncal, Cañar', 'Carchi|C': 'Tulcán',
    'Chimborazo|H': 'Riobamba, Guano', 'Cotopaxi|X': 'Latacunga, Salcedo, Pujilí, La Maná', 'El Oro|O': 'Machala, Pasaje, Santa Rosa, Huaquillas, Piñas', 'Esmeraldas|E': 'Esmeraldas, Atacames, Quinindé', 'Galápagos|W': 'Puerto Baquerizo Moreno, Puerto Ayora, Puerto Villamil',
    'Imbabura|I': 'Ibarra, Otavalo, Cotacachi, Atuntaqui', 'Loja|L': 'Loja, Catamayo', 'Los Ríos|R': 'Babahoyo, Quevedo, Vinces, Buena Fe, Ventanas', 'Manabí|M': 'Portoviejo, Manta, Chone, Montecristi, Jipijapa, El Carmen, Bahía de Caráquez', 'Morona Santiago|S': 'Macas, Sucúa',
    'Napo|N': 'Tena, Archidona', 'Orellana|D': 'El Coca', 'Pastaza|Y': 'Puyo', 'Santa Elena|SE': 'Santa Elena, La Libertad, Salinas, Montañita', 'Santo Domingo de los Tsáchilas|SD': 'Santo Domingo', 'Sucumbíos|U': 'Nueva Loja, Lago Agrio, Shushufindi', 'Tungurahua|T': 'Ambato, Baños, Pelileo', 'Zamora Chinchipe|Z': 'Zamora, Yantzaza'
  },
  sinonimos: { gye: 'Guayaquil', uio: 'Quito' }, remotos: ['Galápagos', 'Morona Santiago', 'Orellana', 'Pastaza', 'Sucumbíos', 'Zamora Chinchipe'],
  numero: false, cp: { re: /\b\d{6}\b/, ej: '170150' }, ejemplo: 'av amazonas n34-120 y atahualpa quito', extra: 'Calle secundaria, depto o ciudadela', cel: '099 123 4567',
  moneda: { prefijo: '$', decimales: 2, idioma: 'es-EC' }, nota: 'IVA incluido', demo: { f: .00025, paso: .5 },
  documentos: { CI: { n: 'Cédula', ej: '1712345678', min: 10, max: 10, revisar: cedulaEc, suave: true }, RUC: { n: 'RUC', es: /^\d{11,}$/, min: 13, max: 13, fmt: partes(' ', 10, 3) } },
  pagos: [{ id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito, crédito o diferido', formulario: 'tarjeta' }, { id: 'deuna', nombre: 'Deuna', porque: 'Desde tu celular', formulario: 'celular' }, { id: 'transferencia', nombre: 'Transferencia', porque: 'Desde tu banco' }, { id: 'entrega', nombre: 'Contra entrega', formulario: 'entrega' }],
  festivos: ['1-1', '5-1', '5-24', '8-10', '10-9', '11-2', '11-3', '12-25']
};
