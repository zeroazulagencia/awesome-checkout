/**
 * Estado del checkout. Hay dos mundos separados:
 *   S = lo que escribe la persona (dirección, nombre, medio de pago...)
 *   T = lo que dice la tienda (productos, precios, envíos, total). Solo lo cambia el conector.
 * Hay un checkout por página, por eso es un estado único y no una clase.
 */
export let R = null;      // elemento raíz
export let op = {};       // opciones de montarCheckout
export let tienda = null; // conector (ver tiendas/contrato.md)
export let S = null;
export let T = null;
export let senal = null;  // se cancela al desmontar y con ella todos los eventos globales

let control, cola;

export function iniciarEstado(raiz, opciones) {
  control = new AbortController(); senal = control.signal; cola = Promise.resolve();
  R = raiz; op = opciones; tienda = opciones.tienda; T = null;
  S = {
    pais: op.paisInicial, // código del país de la entrega
    mode: op.modo === 'mapa' ? 'mapa' : 'escribir',
    dir: {
      mapa: { line: '', city: '', dept: '', extra: '', cp: '', typed: false, lat: null, lng: null },
      escribir: { texto: '', city: '', dept: '', manual: false, auto: '', p: null }
    },
    who: { name: '', corte: 0, pais: '', phone: '', doc: '', tipo: '', tipoFijo: false, email: '' },
    pay: '', cuotas: 1,
    quitado: null // último producto quitado, para poder deshacer
  };
}
export const terminarEstado = () => control?.abort();

/**
 * Pide algo a la tienda y guarda su respuesta en T. Las peticiones van en fila:
 * dos toques rápidos nunca se pisan. Si falla, lanza el error para mostrarlo donde toca.
 */
export function pedir(fn) {
  const mia = senal, r = cola.then(async () => { const t = await fn(tienda); if (t && !mia.aborted) T = t; return t; });
  cola = r.catch(() => {});
  return r;
}

export const unidades = () => T.lineas.reduce((n, l) => n + l.cantidad, 0);
export const envioElegido = () => T.envios?.find(e => e.id === T.envio) || T.envios?.[0] || null;
export const medioElegido = () => T.pagos.find(p => p.id === S.pay) || null;
