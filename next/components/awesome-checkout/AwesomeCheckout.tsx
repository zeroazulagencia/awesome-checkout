'use client'; // el checkout vive en el navegador; Next puede importarlo sin problema desde el servidor

import { useEffect, useRef } from 'react';
import { montarCheckout, type Opciones } from './awesome-checkout';
import './awesome-checkout.css';

/**
 * El checkout como componente de cliente.
 * Las opciones se leen una sola vez, al montar. Las que son funciones (`tienda`, `alComprar`)
 * se pasan desde otro componente con 'use client': mira app/checkout/Pago.tsx.
 */
export function AwesomeCheckout(opciones: Opciones) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const checkout = montarCheckout(caja.current!, opciones);
    return () => checkout.desmontar();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={caja} />;
}
