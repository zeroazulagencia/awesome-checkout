/** Uruguay */
import { ciUy } from './documentos.js';
export default {
  nombre: 'Uruguay', capital: 'Montevideo', zona: /Montevideo/, vecinos: ['AR', 'BR', 'VE'], caja: [-58.5, -35, -53, -30], centro: [-34.9, -56.16], woo: 'UY-', shopify: 'UY-',
  regiones: {
    'Montevideo|MO': 'Montevideo', 'Canelones|CA': 'Canelones, Ciudad de la Costa, Las Piedras, Pando, La Paz, Santa Lucía, Atlántida, Progreso, Barros Blancos', 'Maldonado|MA': 'Maldonado, Punta del Este, San Carlos, Piriápolis, La Barra', 'Artigas|AR': 'Artigas, Bella Unión', 'Cerro Largo|CL': 'Melo, Río Branco', 'Colonia|CO': 'Colonia del Sacramento, Carmelo, Nueva Helvecia, Juan Lacaze, Rosario', 'Durazno|DU': 'Durazno, Sarandí del Yí', 'Flores|FS': 'Trinidad', 'Florida|FD': 'Florida, Sarandí Grande', 'Lavalleja|LA': 'Minas',
    'Paysandú|PA': 'Paysandú', 'Río Negro|RN': 'Fray Bentos, Young', 'Rivera|RV': 'Rivera, Tranqueras', 'Rocha|RO': 'Rocha, Chuy, La Paloma, Castillos', 'Salto|SA': 'Salto', 'San José|SJ': 'San José de Mayo, Ciudad del Plata, Libertad', 'Soriano|SO': 'Mercedes, Dolores', 'Tacuarembó|TA': 'Tacuarembó, Paso de los Toros', 'Treinta y Tres|TT': 'Treinta y Tres'
  },
  sinonimos: { mvd: 'Montevideo', colonia: 'Colonia del Sacramento' }, cp: { re: /\b\d{5}\b/, ej: '11300' }, ejemplo: 'av 18 de julio 1234 apto 502 montevideo', extra: 'Apto, esquina o barrio', cel: '099 123 456',
  moneda: { prefijo: '$ ', decimales: 2, auto: true, idioma: 'es-UY' }, nota: 'IVA incluido', demo: { f: .0098, paso: 10 },
  documentos: { CI: { n: 'Cédula de identidad', ej: '1.234.567-2', min: 7, max: 8, fmt: ciUy.fmt, revisar: ciUy.revisar }, RUT: { n: 'RUT (empresa)', es: /^\d{9,}$/, min: 12, max: 12 } },
  pagos: [{ id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito, crédito o en cuotas', formulario: 'tarjeta' }, { id: 'mercadopago', nombre: 'Mercado Pago', porque: 'Con tu cuenta' }, { id: 'redes', nombre: 'Abitab o Redpagos', porque: 'Efectivo en un local cercano' }],
  correos: ['adinet.com.uy', 'hotmail.com.uy', 'vera.com.uy'], festivos: ['1-1', '5-1', '7-18', '8-25', '12-25']
};
