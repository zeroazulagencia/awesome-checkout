/** Bolivia */
import { miles } from './documentos.js';
export default {
  nombre: 'Bolivia', capital: 'La Paz', zona: /La_Paz/, vecinos: ['PE', 'AR', 'CL'], caja: [-69.7, -22.95, -57.4, -9.6], centro: [-16.5, -68.13], woo: 'BO-',
  regiones: {
    'La Paz|L': 'La Paz, El Alto, Viacha, Achacachi, Coroico, Copacabana', 'Santa Cruz|S': 'Santa Cruz de la Sierra, Montero, Warnes, La Guardia, El Torno, Cotoca, Camiri, San Ignacio de Velasco',
    'Cochabamba|C': 'Cochabamba, Quillacollo, Sacaba, Colcapirhua, Tiquipaya, Punata, Villa Tunari', 'Chuquisaca|H': 'Sucre, Monteagudo', 'Oruro|O': 'Oruro, Huanuni, Challapata',
    'Potosí|P': 'Potosí, Uyuni, Villazón, Tupiza, Llallagua', 'Tarija|T': 'Tarija, Yacuiba, Bermejo, Villa Montes', 'Beni|B': 'Trinidad, Riberalta, Guayaramerín, Rurrenabaque', 'Pando|N': 'Cobija'
  },
  sinonimos: { 'santa cruz': 'Santa Cruz de la Sierra', scz: 'Santa Cruz de la Sierra', cbba: 'Cochabamba' }, remotos: ['Beni', 'Pando'],
  numero: false, ejemplo: 'av 6 de agosto 2450 edif jazmin la paz', cel: '71234567',
  moneda: { prefijo: 'Bs ', decimales: 2, auto: true, idioma: 'es-BO' }, nota: 'IVA incluido', demo: { f: .0017, paso: 5 },
  documentos: { CI: { n: 'Cédula de identidad', ej: '4.567.890', min: 5, max: 10, letras: true, fmt: v => /\D/.test(v) ? v : miles(v) }, NIT: { n: 'NIT (empresa)', ej: '1020304050', min: 7, max: 12 } },
  pagos: [{ id: 'qr', nombre: 'QR Simple', porque: 'Desde la app de tu banco' }, { id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito o crédito', formulario: 'tarjeta' }, { id: 'tigomoney', nombre: 'Tigo Money', porque: 'Apruebas en tu celular', formulario: 'celular' }, { id: 'entrega', nombre: 'Contra entrega', formulario: 'entrega' }],
  festivos: ['1-1', '1-22', '5-1', '6-21', '8-6', '11-2', '12-25']
};
