import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AwesomeCheckout } from './awesome-checkout/AwesomeCheckout.jsx';

// Sin `tienda` muestra la tienda de demostración. En el README está cómo conectar la tuya.
createRoot(document.getElementById('app')).render(
  <StrictMode>
    <AwesomeCheckout nombre="Awesome Store" volver="/" />
  </StrictMode>
);
