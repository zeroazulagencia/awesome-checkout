/**
 * Traduce entre el checkout y la Storefront API de Shopify. Corre solo en el servidor.
 * Shopify calcula precios, descuentos, envíos y total. Lo que devuelve sigue core/src/tiendas/contrato.md
 */
import { codigoRegion, paisShopify, type Estado, type Pedido, type Producto, type Resultado } from './awesome-checkout';

/** Cambia esto según tu tienda. */
export const AJUSTES = {
  paises: ['CO'], // a dónde vendes: ['CO', 'MX', 'ES']. Los mismos que en pagar.tsx
  gratisDesde: 0, // envío gratis desde este subtotal (pon el mismo valor que en Shopify); 0 para no mostrarlo
  textoPago: 'Terminas el pago en la página segura de Shopify.',
};

/** Ejecuta una consulta y devuelve `data`. La pasa la ruta, para que este archivo no dependa de Hydrogen. */
export type Consultar = (consulta: string, variables?: Record<string, unknown>) => Promise<any>;

const CARRITO = `fragment Carrito on Cart {
  id checkoutUrl
  cost { subtotalAmount { amount currencyCode } totalAmount { amount } }
  discountCodes { code applicable }
  discountAllocations { discountedAmount { amount } }
  lines(first: 100) { nodes {
    id quantity
    cost { subtotalAmount { amount } amountPerQuantity { amount } }
    discountAllocations { discountedAmount { amount } }
    merchandise { ... on ProductVariant {
      id title quantityAvailable image { url(transform: { maxWidth: 200, maxHeight: 200 }) }
      product { id title options { name } variants(first: 100) { nodes { id title availableForSale price { amount } } } }
    } }
  } }
  deliveryGroups(first: 5) { nodes {
    id selectedDeliveryOption { handle }
    deliveryOptions { handle title description estimatedCost { amount } }
  } }
}`;

const LEER = `query Leer($id: ID!) { cart(id: $id) { ...Carrito } } ${CARRITO}`;
/** Todas las mutaciones del carrito tienen la misma forma. */
const cambio = (nombre: string, tipos: string, args: string) =>
  `mutation Cambio($id: ID!, ${tipos}) { r: ${nombre}(cartId: $id, ${args}) { cart { ...Carrito } userErrors { message } } } ${CARRITO}`;

const M = {
  editar: cambio('cartLinesUpdate', '$l: [CartLineUpdateInput!]!', 'lines: $l'),
  quitar: cambio('cartLinesRemove', '$l: [ID!]!', 'lineIds: $l'),
  agregar: cambio('cartLinesAdd', '$l: [CartLineInput!]!', 'lines: $l'),
  cupon: cambio('cartDiscountCodesUpdate', '$c: [String!]!', 'discountCodes: $c'),
  destino: cambio('cartDeliveryAddressesReplace', '$a: [CartSelectableAddressInput!]!', 'addresses: $a'),
  envio: cambio('cartSelectedDeliveryOptionsUpdate', '$o: [CartSelectedDeliveryOptionInput!]!', 'selectedDeliveryOptions: $o'),
  persona: cambio('cartBuyerIdentityUpdate', '$b: CartBuyerIdentityInput!', 'buyerIdentity: $b'),
  atributos: cambio('cartAttributesUpdate', '$t: [AttributeInput!]!', 'attributes: $t'),
};

const n = (m?: { amount: string } | null) => Number(m?.amount || 0);
const suma = (l: any[] = []) => l.reduce((t, x) => t + n(x.discountedAmount), 0);

/** ¿Es la tienda de prueba mock.shop? Ahí no existen direcciones ni envíos. */
const esPrueba = (mensaje: string) => mensaje.includes('mock.shop carts are demo-only');

async function mutar(consultar: Consultar, consulta: string, variables: Record<string, unknown>, id: string) {
  const { r } = await consultar(consulta, { id, ...variables });
  const error = r.userErrors[0]?.message as string | undefined;
  if (error && esPrueba(error)) return null;
  if (error) throw new Error(error);
  return r.cart;
}

/** País del pedido, si es uno de los tuyos. */
const pais = (codigo?: string) => (codigo && AJUSTES.paises.includes(codigo) ? codigo : AJUSTES.paises[0]);

/** Símbolo, su lugar y centavos, como se escriben en ese país. */
function moneda(codigo: string, donde: string) {
  const idioma = `es-${donde}`, f = new Intl.NumberFormat(idioma, { style: 'currency', currency: codigo, currencyDisplay: 'narrowSymbol' });
  const partes = f.formatToParts(1), i = partes.findIndex(x => x.type === 'integer'), simbolo = partes.findIndex(x => x.type === 'currency');
  const texto = partes.filter(x => x.type === 'currency' || x.type === 'literal').map(x => x.value).join(''), cop = codigo === 'COP';
  return { prefijo: simbolo < i ? (cop ? texto.trim() : texto) : '', sufijo: simbolo < i ? '' : texto, decimales: cop ? 0 : f.resolvedOptions().maximumFractionDigits, auto: !['EUR', 'USD', 'PEN'].includes(codigo), idioma };
}

/** Carrito de Shopify → estado del checkout. */
function estado(c: any, conDestino: boolean, donde: string): Estado {
  const lineas = c.lines.nodes.map((l: any) => {
    const v = l.merchandise, p = v.product, variantes = p.variants.nodes;
    return {
      clave: l.id, id: v.id, nombre: p.title, detalle: variantes.length > 1 ? v.title : '', cantidad: l.quantity,
      precio: n(l.cost.amountPerQuantity), foto: v.image?.url, max: v.quantityAvailable > 0 ? v.quantityAvailable : undefined,
      opciones: variantes.length > 1 ? {
        titulo: p.options.map((o: any) => o.name).join(' y '), actual: v.id,
        lista: variantes.map((x: any) => ({ id: x.id, nombre: x.title, precio: n(x.price), agotada: !x.availableForSale })),
      } : null,
    };
  });
  const subtotal = lineas.reduce((t: number, l: any) => t + l.precio * l.cantidad, 0);
  const descuento = suma(c.discountAllocations) + c.lines.nodes.reduce((t: number, l: any) => t + suma(l.discountAllocations), 0);
  const grupos = c.deliveryGroups.nodes;
  const opciones = grupos.length === 1 ? grupos[0].deliveryOptions : [];
  // Sin opciones (o con varios paquetes) Shopify pregunta el envío en su página
  const envios = !conDestino ? null : opciones.length
    ? opciones.map((o: any) => ({ id: o.handle, nombre: o.title || 'Envío', costo: n(o.estimatedCost), llega: o.description || '' }))
    : [{ id: 'despues', nombre: 'Lo eliges al pagar', costo: null }];
  return {
    lineas, envios, envio: grupos[0]?.selectedDeliveryOption?.handle || envios?.[0].id,
    totales: { subtotal, descuento, total: n(c.cost.totalAmount) },
    pagos: [{ id: 'shopify', nombre: 'Pago seguro', porque: AJUSTES.textoPago, boton: 'Continuar al pago' }],
    cupon: c.discountCodes.filter((d: any) => d.applicable).map((d: any) => d.code).join(', '),
    moneda: moneda(c.cost.subtotalAmount.currencyCode, donde),
    gratis: AJUSTES.gratisDesde ? { desde: AJUSTES.gratisDesde, sugerido: null as Producto | null } : null,
  };
}

const VACIO: Estado = { lineas: [], envios: null, totales: { subtotal: 0, descuento: 0, total: 0 }, pagos: [], gratis: null };

function direccion(d: Partial<Pedido['direccion']>, donde: string, p?: Pedido['persona']) {
  const s = paisShopify(donde); // Puerto Rico va como región de Estados Unidos
  return [{
    selected: true,
    address: { deliveryAddress: {
      address1: d.linea || undefined, address2: d.extra || undefined, city: d.ciudad, zip: d.codigoPostal || undefined,
      provinceCode: s.region || codigoRegion(donde, d.departamento || '') || undefined, countryCode: s.pais,
      ...(p ? { firstName: p.nombre, lastName: p.apellido, phone: p.celular } : {}),
    } },
  }];
}

/** Atiende una acción del checkout. `id` es el carrito de la cookie. */
export async function atender(x: any, id: string | null, consultar: Consultar): Promise<Estado | Resultado> {
  let c = id ? (await consultar(LEER, { id })).cart : null;
  if (!c) return x.accion === 'cargar' ? VACIO : Promise.reject(new Error('Tu carrito venció. Vuelve a la tienda.'));
  const hacer = async (consulta: string, variables: Record<string, unknown>) => { c = (await mutar(consultar, consulta, variables, c.id)) || c; };
  const donde = pais(x.pedido?.direccion.pais || x.pais), countryCode = paisShopify(donde).pais;
  const antes: string[] = c.discountCodes.map((d: any) => d.code);

  switch (x.accion) {
    case 'editar':
      if (Number(x.cantidad) < 1) await hacer(M.quitar, { l: [x.clave] });
      else await hacer(M.editar, { l: [{ id: x.clave, quantity: Number(x.cantidad), ...(x.opcion ? { merchandiseId: x.opcion } : {}) }] });
      break;
    case 'agregar': await hacer(M.agregar, { l: [{ merchandiseId: x.opcion || x.id, quantity: Number(x.cantidad) || 1 }] }); break;
    case 'cupon': {
      const codigo = String(x.codigo || '').trim();
      await hacer(M.cupon, { c: codigo ? [codigo] : [] });
      if (codigo && !c.discountCodes.some((d: any) => d.applicable)) { await hacer(M.cupon, { c: antes }); throw new Error('Ese código no existe o no aplica.'); }
      break;
    }
    case 'destino':
      if (x.destino) { await hacer(M.persona, { b: { countryCode } }); await hacer(M.destino, { a: direccion(x.destino, donde) }); }
      break;
    case 'pais': await hacer(M.persona, { b: { countryCode } }); break; // con Shopify Markets, cambia precios y moneda
    case 'envio': {
      const g = c.deliveryGroups.nodes[0];
      if (g && x.id !== 'despues') await hacer(M.envio, { o: [{ deliveryGroupId: g.id, deliveryOptionHandle: x.id }] });
      break;
    }
    case 'pagar': {
      const p = x.pedido as Pedido, doc = p.persona.documento;
      await hacer(M.persona, { b: { email: p.persona.correo, phone: p.persona.celular, countryCode } });
      await hacer(M.destino, { a: direccion(p.direccion, donde, p.persona) });
      const g = c.deliveryGroups.nodes[0]; // cambiar la dirección puede borrar el envío elegido
      if (g && g.deliveryOptions.some((o: any) => o.handle === p.envio?.id)) await hacer(M.envio, { o: [{ deliveryGroupId: g.id, deliveryOptionHandle: p.envio!.id }] });
      if (doc) await hacer(M.atributos, { t: [{ key: 'Documento', value: `${doc.tipo} ${doc.numero}` }] });
      return { url: c.checkoutUrl };
    }
  }
  return estado(c, x.accion === 'destino' ? !!x.destino : !!x.conDestino, donde);
}
