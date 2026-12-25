/** Tipos de Awesome Checkout. El detalle de cada campo está en core/src/tiendas/contrato.md */

/** Los 21 países de habla hispana. */
export type Pais = 'AR' | 'BO' | 'CL' | 'CO' | 'CR' | 'CU' | 'DO' | 'EC' | 'ES' | 'GQ' | 'GT' | 'HN' | 'MX' | 'NI' | 'PA' | 'PE' | 'PR' | 'PY' | 'SV' | 'UY' | 'VE';
export interface Persona { nombre: string; apellido: string; correo: string; /** +573001234567 */ celular: string; documento?: { /** CC, NIT, RUT, DNI, RFC... según el país. PA es pasaporte */ tipo: string; numero: string } }
export interface Direccion { linea: string; extra: string; ciudad: string; /** estado, provincia o región */ departamento: string; /** '' si no se pidió */ codigoPostal: string; pais: Pais; lat?: number; lng?: number }
export interface Destino { pais: Pais; codigoPostal?: string; ciudad: string; departamento: string; linea?: string; extra?: string }
export interface Opcion { id: string; nombre: string; precio?: number; agotada?: boolean }
export interface Producto { id: string; nombre: string; precio: number; foto?: string; max?: number; opciones?: { titulo: string; actual: string; lista: Opcion[] } | null }
export interface Linea extends Producto { clave: string; detalle?: string; cantidad: number }
export interface Envio { id: string; nombre: string; /** null: se sabe al pagar */ costo: number | null; antes?: number; llega?: string; /** días hábiles [mínimo, máximo] */ dias?: [number, number] | null }
export interface MedioDePago { id: string; nombre: string; porque?: string; boton?: string; formulario?: '' | 'celular' | 'banco' | 'entrega' | 'tarjeta' | 'nequi' | 'pse' }
export interface Totales { subtotal: number; descuento: number; recargos?: { nombre: string; valor: number }[]; impuestos?: number; total: number }

/** Lo que responde la tienda después de cada acción. */
export interface Estado {
  lineas: Linea[]; totales: Totales; envios: Envio[] | null; envio?: string; pagos: MedioDePago[]; cupon?: string; nota?: string;
  moneda?: { prefijo?: string; sufijo?: string; decimales?: number; /** sin centavos cuando son cero */ auto?: boolean; idioma?: string } | null;
  gratis?: { desde: number; sugerido: Producto | null } | null;
}
export interface Pedido {
  persona: Persona; direccion: Direccion; envio: { id: string; nombre: string; costo: number | null } | null;
  pago: { id: string; banco?: string; celular?: string };
  lineas: { id: string; nombre: string; detalle?: string; cantidad: number; precio: number }[]; cupon: string; totales: Totales;
}
/** `url` lleva a la pasarela. Sin `url`, muestra "Pedido confirmado". */
export interface Resultado { url?: string; numero?: string | number; aviso?: string }

export interface Tienda {
  demo?: boolean;
  cargar(guardado?: unknown, donde?: { pais: Pais; base: Pais }): Promise<Estado>;
  pais?(codigo: Pais): Promise<Estado>;
  editar(clave: string, x: { cantidad: number; opcion?: string }): Promise<Estado>;
  agregar(id: string, x: { cantidad: number; opcion?: string; posicion?: number }): Promise<Estado>;
  cupon(codigo: string): Promise<Estado>;
  destino(d: Destino | null): Promise<Estado>;
  envio(id: string): Promise<Estado>;
  medio?(id: string): Promise<Estado>;
  opciones?(p: Producto): Promise<Producto['opciones']>;
  pagar(p: Pedido): Promise<Resultado>;
  guardar?(): unknown;
}
export interface Opciones {
  pais?: Pais | ''; paises?: Pais[] | 'todos' | null;
  nombre?: string; volver?: string; franja?: boolean; documento?: boolean | null; modo?: 'escribir' | 'mapa';
  origen?: string; llave?: string; bancos?: string[] | null; tienda?: Tienda | null; alComprar?: ((p: Pedido, r: Resultado) => void) | null;
}
export interface OpcionesLocal {
  catalogo?: Record<string, { nombre: string; precio: number; foto?: string; opcion?: string; variantes?: string[]; max?: number; dibujo?: string; color?: string }>;
  carrito?: { id: string; variante?: string; cantidad: number }[];
  cupones?: Record<string, number>; gratisDesde?: number; recargoEntrega?: number; pagos?: MedioDePago[]; nota?: string; moneda?: Estado['moneda'];
  /** Ajustes que cambian en un país: { MX: { catalogo, moneda, pagos } } */
  porPais?: Partial<Record<Pais, Omit<OpcionesLocal, 'porPais' | 'alPagar' | 'carrito'>>>;
  tarifas?(d: Destino, subtotal: number): Envio[];
  alPagar?: ((p: Pedido) => Promise<Resultado> | Resultado) | null;
}

export function montarCheckout(elemento: Element, opciones?: Opciones): { desmontar(): void };
export function tiendaLocal(opciones?: OpcionesLocal): Tienda;
export function tiendaRemota(url: string, opciones?: { cabeceras?: Record<string, string> }): Tienda;
export function tiendaWoo(config: Record<string, unknown>): Tienda;
/** Lee una dirección escrita de cualquier forma. Sin país, usa el del checkout abierto o Colombia. */
export function leerDireccion(texto: string, pais?: Pais): { /** completa, o '' si falta algo */ linea: string; avance: string; falta: string; extra: string; city: string; dept: string; cp?: string };
/** Código de la región para cada plataforma: codigoRegion('MX', 'Jalisco') = 'JAL' */
export function codigoRegion(pais: string, departamento: string, para?: 'shopify' | 'woo'): string;
/** Shopify trata a Puerto Rico como región de Estados Unidos. */
export function paisShopify(codigo: string): { pais: string; region?: string };
export const NOMBRES: Record<Pais, string>;
