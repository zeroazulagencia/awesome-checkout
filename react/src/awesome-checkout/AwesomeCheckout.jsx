import { useEffect, useRef } from 'react';
import { montarCheckout } from './awesome-checkout.js';
import './awesome-checkout.css';

/**
 * El checkout como componente de React.
 * Las opciones se leen una sola vez, al montar. Para empezar de nuevo, cambia la `key`.
 */
export function AwesomeCheckout(opciones) {
  const caja = useRef(null);
  useEffect(() => {
    const checkout = montarCheckout(caja.current, opciones);
    return () => checkout.desmontar();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={caja} />;
}
