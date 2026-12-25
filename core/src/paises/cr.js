/** Costa Rica: casi nadie usa número de casa, así que se acepta la dirección por señas. */
import { partes } from './documentos.js';
export default {
  nombre: 'Costa Rica', capital: 'San José', zona: /Costa_Rica/, vecinos: ['NI', 'PA', 'US'], caja: [-86, 8, -82.5, 11.3], centro: [9.93, -84.08], woo: 'CR-', shopify: 'CR-',
  regiones: {
    'San José|SJ': 'San José, Escazú, Santa Ana, Desamparados, Curridabat, Montes de Oca, San Pedro, Goicoechea, Guadalupe, Tibás, Moravia, Coronado, Alajuelita, Aserrí, Pérez Zeledón, San Isidro de El General, Puriscal, Mora, Ciudad Colón, Pavas, Rohrmoser, Hatillo',
    'Alajuela|A': 'Alajuela, San Ramón, Grecia, Naranjo, Palmares, San Carlos, Ciudad Quesada, Atenas, Poás, Upala, La Fortuna, Orotina', 'Cartago|C': 'Cartago, La Unión, Tres Ríos, Paraíso, Turrialba, Oreamuno, El Guarco',
    'Heredia|H': 'Heredia, Santo Domingo, San Rafael, San Isidro, Belén, Barva, Santa Bárbara, Flores, San Pablo, Sarapiquí, San Joaquín', 'Guanacaste|G': 'Liberia, Nicoya, Santa Cruz, Tamarindo, Cañas, Bagaces, Tilarán, Carrillo, La Cruz',
    'Puntarenas|P': 'Puntarenas, Esparza, Jacó, Garabito, Quepos, Buenos Aires, Golfito, Corredores, Ciudad Neily, Monteverde, Osa', 'Limón|L': 'Limón, Pococí, Guápiles, Siquirres, Talamanca, Matina, Guácimo, Puerto Viejo de Talamanca'
  },
  numero: false, cp: { re: /\b[1-7]\d{4}\b/, ej: '10101' }, ejemplo: 'de la iglesia 200 metros norte casa azul escazu', extra: 'Casa, condominio o señas', cel: '8312 3456',
  moneda: { prefijo: '₡', decimales: 0, idioma: 'es-CR' }, nota: 'IVA incluido', demo: { f: .125, paso: 100 },
  documentos: { CF: { n: 'Cédula física', ej: '1-0234-0567', min: 9, max: 9, fmt: partes('-', 1, 4, 4) }, CJ: { n: 'Cédula jurídica', es: /^3\d{9}$/, min: 10, max: 10, fmt: partes('-', 1, 3, 6) }, DIMEX: { n: 'DIMEX', es: /^\d{11,}$/, min: 11, max: 12 } },
  pagos: [{ id: 'sinpe', nombre: 'SINPE Móvil', porque: 'Desde tu celular', formulario: 'celular' }, { id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito o crédito', formulario: 'tarjeta' }, { id: 'entrega', nombre: 'Contra entrega', formulario: 'entrega' }],
  festivos: ['1-1', '4-11', '5-1', '7-25', '8-2', '8-15', '9-15', '12-1', '12-25']
};
