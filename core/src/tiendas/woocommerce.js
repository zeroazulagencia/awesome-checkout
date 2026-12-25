/**
 * WooCommerce: habla con la Store API oficial (/wp-json/wc/store/v1).
 * Carrito, cupones, envíos, impuestos y total los calcula WooCommerce. El plugin le pasa la configuración.
 */
import { codigoRegion } from '../paises/index.js';
import { llegada } from '../pedido/fechas.js';

/** Los textos de WooCommerce llegan con HTML: se dejan en texto plano. */
const plano = h => new DOMParser().parseFromString(h || '', 'text/html').body.textContent.trim();

/**
 * @param {object} c raiz (dirección de la API), nonce, pagos [{id, nombre, porque}],
 *   dias { 'flat_rate:1': [2, 4] }, gratisDesde { CO: 250000 } y conImpuestos (precios con impuesto incluido)
 */
export function tiendaWoo(c) {
  let pais = 'CO', nonce = c.nonce, carro = null, conDestino = false; const memo = {};

  async function api(ruta, cuerpo, otra) {
    let r;
    try { r = await fetch(c.raiz + ruta, { method: cuerpo ? 'POST' : 'GET', credentials: 'same-origin', headers: { Nonce: nonce, ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) }, body: cuerpo && JSON.stringify(cuerpo) }); }
    catch { throw new Error('Sin conexión. Intenta de nuevo.'); }
    const nuevo = r.headers.get('Nonce'), cambio = nuevo && nuevo !== nonce; if (nuevo) nonce = nuevo;
    const j = await r.json().catch(() => null);
    if (!r.ok && /nonce/.test(j?.code) && cambio && !otra) return api(ruta, cuerpo, true); // la página llevaba horas abierta
    if (!r.ok || !j) throw Object.assign(new Error(plano(j?.message) || 'La tienda no respondió.'), { carro: j?.data?.cart });
    return j;
  }

  /** Convierte el carrito de WooCommerce al formato del checkout. */
  async function estado(j) {
    carro = j; const t = j.totals, u = 10 ** t.currency_minor_unit, n = x => Number(x || 0) / u, con = c.conImpuestos;
    const mas = (a, b) => n(a) + (con ? n(b) : 0);
    const subtotal = mas(t.total_items, t.total_items_tax), tarifas = j.shipping_rates[0]?.shipping_rates || [];
    const envios = !j.needs_shipping ? [{ id: 'digital', nombre: 'Entrega digital', costo: 0 }] : !conDestino ? null
      : tarifas.map(e => {
        const dias = c.dias?.[e.rate_id] || null;
        return { id: e.rate_id, nombre: plano(e.name), costo: mas(e.price, e.taxes), llega: plano(e.delivery_time || e.description) || (dias ? llegada(dias) : ''), dias };
      });
    let gratis = null;
    const desde = c.gratisDesde?.[pais];
    if (desde && j.needs_shipping && j.items.length) {
      const falta = desde - subtotal;
      gratis = { desde, sugerido: falta > 0 ? await sugerido(falta, u) : null };
    }
    return {
      lineas: j.items.map(i => ({ clave: i.key, id: String(i.id), nombre: plano(i.name), detalle: i.variation.map(v => plano(v.value)).join(' / '), cantidad: i.quantity, precio: Number(i.prices.price) / 10 ** i.prices.currency_minor_unit, foto: i.images[0]?.thumbnail || i.images[0]?.src, max: i.quantity_limits.maximum, ...(i.variation.length ? {} : { opciones: null }) })),
      totales: { subtotal, descuento: mas(t.total_discount, t.total_discount_tax), recargos: n(t.total_fees) ? [{ nombre: 'Recargos', valor: mas(t.total_fees, t.total_fees_tax) }] : [], impuestos: con ? 0 : n(t.total_tax), total: n(t.total_price) - (envios ? 0 : n(t.total_shipping) + n(t.total_shipping_tax)) }, // WooCommerce suma un envío antes de saber la ciudad
      envios, envio: tarifas.find(e => e.selected)?.rate_id || envios?.[0]?.id, pagos: c.pagos, cupon: j.coupons.map(x => x.code).join(', '), nota: con && n(t.total_tax) ? 'Impuestos incluidos' : '',
      moneda: { prefijo: plano(t.currency_prefix), sufijo: t.currency_suffix, decimales: t.currency_minor_unit, idioma: t.currency_thousand_separator === ',' ? 'en-US' : 'es-CO' }, gratis
    };
  }

  /** Un producto simple, en existencia, que complete el envío gratis. */
  async function sugerido(falta, u) {
    const k = Math.ceil(falta * u), tengo = carro.items.map(i => i.id);
    try { memo[k] ||= await api(`products?type=simple&stock_status=instock&orderby=price&order=asc&per_page=10&min_price=${k}`); } catch { return null; }
    const p = memo[k].find(x => x.is_purchasable && !tengo.includes(x.id)); if (!p) return null;
    return { id: String(p.id), nombre: plano(p.name), precio: Number(p.prices.price) / 10 ** p.prices.currency_minor_unit, foto: p.images[0]?.thumbnail, max: p.add_to_cart?.maximum, opciones: null };
  }

  const agregar = (id, cantidad) => api('cart/add-item', { id: Number(id), quantity: cantidad });

  return {
    cargar: async (_, donde) => { pais = donde.pais; return estado(await api('cart')); },
    pais: async codigo => { pais = codigo; conDestino = false; const dir = { country: pais, state: '', city: '', postcode: '' }; return estado(await api('cart/update-customer', { shipping_address: dir, billing_address: dir })); },

    /** Tallas y colores de un producto variable. Se piden solo al abrir "Cambiar". */
    async opciones(l) {
      const v = await api(`products/${l.id}`); if (!v.parent) return null;
      const p = await api(`products/${v.parent}`), nombres = Object.fromEntries(p.attributes.flatMap(a => (a.terms || []).map(t => [a.name + '|' + t.slug, t.name])));
      const lista = p.variations.filter(x => x.attributes.every(a => a.value)).map(x => ({ id: String(x.id), nombre: x.attributes.map(a => plano(nombres[a.name + '|' + a.value] || a.value)).join(' / ') }));
      return lista.some(x => x.id === l.id) ? { titulo: p.attributes.filter(a => a.has_variations).map(a => plano(a.name)).join(' y '), actual: l.id, lista } : null;
    },

    async editar(clave, { cantidad, opcion }) {
      if (cantidad < 1) return estado(await api('cart/remove-item', { key: clave }));
      const i = carro.items.find(x => x.key === clave);
      if (opcion && String(i.id) !== opcion) { await agregar(opcion, cantidad); return estado(await api('cart/remove-item', { key: clave })); } // primero agrega: si no hay existencias, no pierde lo que tenía
      return estado(await api('cart/update-item', { key: clave, quantity: cantidad }));
    },
    agregar: async (id, { cantidad = 1, opcion }) => estado(await agregar(opcion || id, cantidad)),
    async cupon(codigo) {
      if (codigo) return estado(await api('cart/apply-coupon', { code: codigo }));
      let j = carro; for (const x of carro.coupons) j = await api('cart/remove-coupon', { code: x.code }); return estado(j);
    },
    async destino(d) {
      conDestino = !!d; if (!d) return estado(carro);
      const dir = { country: pais, state: codigoRegion(pais, d.departamento, 'woo'), city: d.ciudad, postcode: d.codigoPostal || '' };
      return estado(await api('cart/update-customer', { shipping_address: dir, billing_address: dir }));
    },
    envio: async id => id === 'digital' ? estado(carro) : estado(await api('cart/select-shipping-rate', { package_id: carro.shipping_rates[0].package_id, rate_id: id })),

    async pagar(p) {
      const dir = { first_name: p.persona.nombre, last_name: p.persona.apellido, company: '', address_1: p.direccion.linea, address_2: p.direccion.extra, city: p.direccion.ciudad, state: codigoRegion(pais, p.direccion.departamento, 'woo'), postcode: p.direccion.codigoPostal || '', country: pais, phone: p.persona.celular };
      const doc = p.persona.documento;
      try {
        const r = await api('checkout', {
          billing_address: { ...dir, email: p.persona.correo }, shipping_address: dir, payment_method: p.pago.id, payment_data: [],
          expected_total: carro.totals.total_price, // si el total cambió mientras tanto, WooCommerce avisa en vez de cobrar otra cosa
          ...(doc && c.documento ? { additional_fields: { [c.documento]: `${doc.tipo} ${doc.numero}` } } : {})
        });
        if (r.payment_result?.payment_status && !['success', 'pending'].includes(r.payment_result.payment_status)) throw new Error('El pago no pasó. Intenta con otro medio.');
        return r.payment_result?.redirect_url ? { url: r.payment_result.redirect_url } : { numero: r.order_number || r.order_id };
      } catch (e) { if (e.carro) e.estado = await estado(e.carro); throw e; }
    }
  };
}
