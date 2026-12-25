import { useEffect, useRef } from 'react';
import { montarCheckout, tiendaRemota, type Opciones } from './awesome-checkout';
import './awesome-checkout.css';

/** El checkout como componente. Habla con tu ruta /api/awesome-checkout, y esa ruta con Shopify. */
export function AwesomeCheckout(opciones: Opciones) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const checkout = montarCheckout(caja.current!, { tienda: tiendaRemota('/api/awesome-checkout'), ...opciones });
    return () => checkout.desmontar();
  }, []); // las opciones se leen una sola vez, al montar
  return <div ref={caja} />;
}
