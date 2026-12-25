'use client';

import { AwesomeCheckout } from '@/components/awesome-checkout/AwesomeCheckout';

// Sin `tienda` muestra la tienda de demostración. En el README está cómo conectar la tuya.
export function Pago() {
  return <AwesomeCheckout nombre="Awesome Store" volver="/" />;
}
