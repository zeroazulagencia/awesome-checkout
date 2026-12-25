/** Chile */
import { rut } from './documentos.js';
export default {
  nombre: 'Chile', capital: 'Santiago', zona: /Santiago|Punta_Arenas|Coyhaique|Easter/, vecinos: ['AR', 'PE', 'VE'], caja: [-76, -56, -66.4, -17.4], centro: [-33.44, -70.65], woo: 'CL-',
  regiones: {
    'Región Metropolitana|RM': 'Santiago, Providencia, Las Condes, Ñuñoa, Vitacura, Lo Barnechea, La Reina, Peñalolén, Maipú, Puente Alto, La Florida, San Miguel, Macul, Estación Central, Recoleta, Independencia, Quilicura, Huechuraba, Conchalí, Renca, Pudahuel, Cerro Navia, Lo Prado, Quinta Normal, Cerrillos, Pedro Aguirre Cerda, San Joaquín, La Cisterna, El Bosque, La Granja, La Pintana, San Ramón, Lo Espejo, San Bernardo, Colina, Lampa, Buin, Paine, Talagante, Peñaflor, Melipilla, Padre Hurtado, Pirque, San José de Maipo',
    'Arica y Parinacota|AP': 'Arica, Putre', 'Tarapacá|TA': 'Iquique, Alto Hospicio, Pozo Almonte', 'Antofagasta|AN': 'Antofagasta, Calama, Tocopilla, Mejillones, San Pedro de Atacama', 'Atacama|AT': 'Copiapó, Vallenar, Caldera, Chañaral',
    'Coquimbo|CO': 'La Serena, Coquimbo, Ovalle, Illapel, Vicuña', 'Valparaíso|VS': 'Valparaíso, Viña del Mar, Quilpué, Villa Alemana, Concón, San Antonio, Quillota, Los Andes, San Felipe, La Calera, Limache, Algarrobo, Casablanca',
    "O'Higgins|LI": 'Rancagua, San Fernando, Machalí, Rengo, Santa Cruz, Pichilemu', 'Maule|ML': 'Talca, Curicó, Linares, Constitución, Cauquenes, Molina', 'Ñuble|NB': 'Chillán, Chillán Viejo, San Carlos',
    'Biobío|BI': 'Concepción, Talcahuano, San Pedro de la Paz, Chiguayante, Hualpén, Coronel, Los Ángeles, Lota, Tomé, Penco', 'La Araucanía|AR': 'Temuco, Padre Las Casas, Villarrica, Pucón, Angol, Victoria, Lautaro',
    'Los Ríos|LR': 'Valdivia, La Unión, Río Bueno, Panguipulli', 'Los Lagos|LL': 'Puerto Montt, Osorno, Puerto Varas, Castro, Ancud, Frutillar, Quellón', 'Aysén|AI': 'Coyhaique, Puerto Aysén', 'Magallanes|MA': 'Punta Arenas, Puerto Natales'
  },
  sinonimos: { stgo: 'Santiago', vina: 'Viña del Mar', conce: 'Concepción' }, remotos: ['Aysén', 'Magallanes'],
  cp: { re: /\b\d{7}\b/, ej: '8320000' }, ejemplo: 'av providencia 1234 depto 502 providencia', extra: 'Depto, torre o villa', cel: '9 6123 4567',
  moneda: { prefijo: '$', decimales: 0, idioma: 'es-CL' }, nota: 'IVA incluido', demo: { f: .24, paso: 100 },
  documentos: { RUT: { n: 'RUT', ej: '12.345.678-5', min: 8, max: 9, letras: true, fmt: rut.fmt, revisar: rut.revisar } },
  pagos: [{ id: 'webpay', nombre: 'Webpay', porque: 'Débito, crédito o prepago' }, { id: 'khipu', nombre: 'Transferencia', porque: 'Directo desde tu banco' }, { id: 'mercadopago', nombre: 'Mercado Pago', porque: 'Con tu cuenta' }],
  correos: ['live.cl', 'hotmail.cl', 'yahoo.cl', 'vtr.net', 'uc.cl'], festivos: ['1-1', '5-1', '5-21', '7-16', '8-15', '9-18', '9-19', '11-1', '12-8', '12-25']
};
