/**
 * Tienda remota: cada acción es un POST a una sola dirección de tu servidor.
 * La usan Hydrogen y cualquier servidor propio. Precios y total los calcula siempre el servidor.
 *
 *   Pide:     { accion: 'editar', pais: 'CO', conDestino: true, clave: '...', cantidad: 2, opcion: '...' }
 *   Responde: el estado completo (ver contrato.md), o { error: 'mensaje' } con código 4xx
 */
export function tiendaRemota(url, { cabeceras = {} } = {}) {
  let pais = 'CO', conDestino = false; // el servidor no recuerda nada: cada petición le dice si ya hay ciudad
  const pide = async (accion, datos = {}) => {
    let r;
    try { r = await fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', ...cabeceras }, body: JSON.stringify({ accion, pais, conDestino, ...datos }) }); }
    catch { throw new Error('Sin conexión. Intenta de nuevo.'); }
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || j.error) throw Object.assign(new Error(j?.error || 'La tienda no respondió.'), { estado: j?.estado });
    return j;
  };
  return {
    cargar: (_, donde) => { pais = donde.pais; return pide('cargar'); },
    pais: codigo => { pais = codigo; conDestino = false; return pide('pais'); },
    editar: (clave, x) => pide('editar', { clave, ...x }),
    agregar: (id, x) => pide('agregar', { id, cantidad: x.cantidad, opcion: x.opcion }),
    cupon: codigo => pide('cupon', { codigo }),
    destino: destino => { conDestino = !!destino; return pide('destino', { destino }); },
    envio: id => pide('envio', { id }),
    medio: id => pide('medio', { id }),
    pagar: pedido => pide('pagar', { pedido })
  };
}
