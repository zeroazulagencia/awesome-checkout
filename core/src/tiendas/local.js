/**
 * Tienda local: los productos y las tarifas se pasan como opciones y todo se calcula en el navegador.
 * Sin opciones es la tienda de demostración. Con `alPagar` queda lista para tu propio servidor.
 *
 * SEGURIDAD: el total que llega a `alPagar` lo calculó el navegador y se puede alterar.
 * Tu servidor debe volver a calcular precios, descuentos y envío antes de cobrar.
 */
import { llegada } from '../pedido/fechas.js';
import { PRINCIPALES, REMOTOS } from '../datos/colombia.js';

const DEMO = {
  // precio en pesos. `foto` es la dirección de una imagen; `dibujo` y `color` son solo para la demo
  catalogo: {
    camiseta: { nombre: 'Camiseta básica de algodón', precio: 89000, opcion: 'Talla', variantes: ['S', 'M', 'L', 'XL'], color: '#4b5a55', dibujo: '<path d="M8 3 2 6.5 4 11l2.5-1v11h11V10l2.5 1 2-4.500L16 3a4 4 0 0 1-8 0Z"/>' },
    gorra: { nombre: 'Gorra clásica', precio: 65000, opcion: 'Color', variantes: ['Azul', 'Negro', 'Beige'], color: '#1d5f8a', dibujo: '<path d="M3 15a8 8 0 0 1 16 0v1H3v-1Z"/><path d="M11 16h8c2 0 3.5 1 3.5 2H14c-1.5 0-3-1-3-2Z"/>' },
    medias: { nombre: 'Medias tobilleras', precio: 32000, opcion: 'Talla', variantes: ['36-39', '40-43'], color: '#b5532a', dibujo: '<path d="M9 2h7v10l-6.5 8.5a3.5 3.5 0 0 1-5.5-4L9 11V2Z"/>' },
    termo: { nombre: 'Termo de acero 500 ml', precio: 54000, opcion: 'Color', variantes: ['Verde', 'Negro'], color: '#2f6f73', dibujo: '<path d="M9 2h6v3H9zM8 6h8a1 1 0 0 1 1 1v13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V7a1 1 0 0 1 1-1Z"/>' },
    morral: { nombre: 'Morral urbano', precio: 129000, opcion: 'Color', variantes: ['Azul', 'Negro', 'Gris'], color: '#3d4f7a', dibujo: '<path fill-rule="evenodd" d="M9 5a3 3 0 0 1 6 0 5 5 0 0 1 4 5v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V10a5 5 0 0 1 4-5Zm1.5 0h3a1.5 1.5 0 0 0-3 0ZM8 13v5h8v-5Z"/>' }
  },
  carrito: [{ id: 'camiseta', variante: 'M', cantidad: 1 }, { id: 'gorra', variante: 'Azul', cantidad: 2 }],
  cupones: { AWESOME10: .1 }, // código: parte que descuenta
  gratisDesde: 250000,        // envío estándar gratis desde este subtotal; 0 para no ofrecerlo
  recargoEntrega: 6000        // lo que se suma en contra entrega
};

/** Costo y días hábiles [mínimo, máximo] según la ciudad. Pasa tu propia función en `tarifas`. */
function tarifasDemo({ ciudad, departamento }) {
  if (ciudad === 'Bogotá') return [{ id: 'std', nombre: 'Estándar', costo: 8000, dias: [1, 2] }, { id: 'exp', nombre: 'Exprés', costo: 15000, dias: [1, 1] }];
  if (REMOTOS.includes(departamento)) return [{ id: 'std', nombre: 'Estándar', costo: 28000, dias: [5, 8] }];
  if (PRINCIPALES.includes(ciudad)) return [{ id: 'std', nombre: 'Estándar', costo: 12000, dias: [2, 4] }, { id: 'exp', nombre: 'Exprés', costo: 24000, dias: [1, 2] }];
  return [{ id: 'std', nombre: 'Estándar', costo: 16000, dias: [3, 5] }, { id: 'exp', nombre: 'Exprés', costo: 30000, dias: [2, 3] }];
}

export function tiendaLocal(opciones = {}) {
  const c = { ...DEMO, tarifas: tarifasDemo, nota: 'IVA incluido', moneda: null, alPagar: null, ...opciones };
  const pesos = n => '$' + n.toLocaleString('es-CO');
  const real = !!c.alPagar;
  const pagos = c.pagos || [
    { id: 'nequi', nombre: 'Nequi', porque: 'Apruebas en tu celular', formulario: 'nequi' },
    { id: 'pse', nombre: 'PSE', porque: 'Directo desde tu banco', formulario: 'pse' },
    { id: 'tarjeta', nombre: 'Tarjeta', porque: 'Débito, crédito o en cuotas', formulario: real ? '' : 'tarjeta' }, // de verdad, la tarjeta se escribe en la pasarela
    { id: 'entrega', nombre: 'Contra entrega', porque: `Pagas al recibir${c.recargoEntrega ? `, ${pesos(c.recargoEntrega)} más` : ''}`, formulario: 'entrega' }
  ];
  let carrito = c.carrito.map(x => ({ ...x })), cupon = '', destino = null, envio = 'std', medio = '';

  const unico = p => !p.variantes?.length;
  const ficha = id => {
    const p = c.catalogo[id];
    return { id, nombre: p.nombre, precio: p.precio, foto: p.foto, dibujo: p.dibujo, color: p.color, max: p.max, opciones: unico(p) ? null : { titulo: p.opcion || 'Opción', actual: '', lista: p.variantes.map(v => ({ id: v, nombre: v })) } };
  };
  // El producto más barato que completa el envío gratis; si ninguno alcanza, el que más acerca
  const sugerido = falta => {
    const l = Object.entries(c.catalogo).filter(([id]) => !carrito.some(i => i.id === id)).sort((a, b) => a[1].precio - b[1].precio);
    const s = l.find(([, p]) => p.precio >= falta) || l.at(-1); return s ? ficha(s[0]) : null;
  };

  function estado() {
    const lineas = carrito.map((i, k) => { const f = ficha(i.id); if (f.opciones) f.opciones.actual = i.variante; return { ...f, clave: String(k), detalle: i.variante || '', cantidad: i.cantidad }; });
    const subtotal = lineas.reduce((n, l) => n + l.precio * l.cantidad, 0), descuento = Math.round(subtotal * (c.cupones[cupon] || 0));
    let envios = null;
    if (destino) {
      const gratis = c.gratisDesde && subtotal >= c.gratisDesde;
      envios = c.tarifas(destino, subtotal).map((e, i) => {
        const g = gratis && i === 0; // solo la primera tarifa se vuelve gratis
        return { ...e, costo: g ? 0 : e.costo, antes: g ? e.costo : 0, llega: e.llega ?? (e.dias ? llegada(e.dias) : '') };
      });
      if (!envios.some(e => e.id === envio)) envio = envios[0]?.id;
    }
    const recargos = medio && c.recargoEntrega && pagos.find(p => p.id === medio)?.formulario === 'entrega' ? [{ nombre: 'Contra entrega', valor: c.recargoEntrega }] : [];
    const total = subtotal - descuento + (envios?.find(e => e.id === envio)?.costo || 0) + recargos.reduce((n, r) => n + r.valor, 0);
    return { lineas, totales: { subtotal, descuento, recargos, impuestos: 0, total }, envios, envio, pagos, cupon, nota: c.nota, moneda: c.moneda, gratis: c.gratisDesde ? { desde: c.gratisDesde, sugerido: subtotal < c.gratisDesde ? sugerido(c.gratisDesde - subtotal) : null } : null };
  }

  return {
    demo: !real,
    async cargar(guardado) {
      if (guardado) {
        carrito = guardado.carrito.filter(i => { const p = c.catalogo[i.id]; return p && i.cantidad > 0 && (unico(p) || p.variantes.includes(i.variante)); });
        cupon = c.cupones[guardado.cupon] ? guardado.cupon : ''; envio = guardado.envio; medio = '';
      }
      return estado();
    },
    async editar(clave, { cantidad, opcion }) {
      if (cantidad < 1) carrito.splice(+clave, 1);
      else { const i = carrito[+clave]; i.cantidad = cantidad; if (!unico(c.catalogo[i.id])) i.variante = opcion; }
      return estado();
    },
    async agregar(id, { cantidad = 1, opcion, posicion = carrito.length }) { carrito.splice(posicion, 0, { id, cantidad, variante: unico(c.catalogo[id]) ? '' : opcion }); return estado(); },
    async cupon(codigo) {
      codigo = codigo.toUpperCase(); if (codigo && !c.cupones[codigo]) throw new Error('Ese código no existe.');
      cupon = codigo; return estado();
    },
    async destino(d) { destino = d; return estado(); },
    async envio(id) { envio = id; return estado(); },
    async medio(id) { medio = id; return estado(); },
    async pagar(pedido) { return real ? c.alPagar(pedido) : { aviso: 'Simulación: no se cobró nada.' }; },
    guardar: () => ({ carrito, cupon, envio })
  };
}
