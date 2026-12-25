# React

Probarlo:

```bash
npm install
```

```bash
npm run dev
```

En tu proyecto, copia la carpeta `src/awesome-checkout`:

```jsx
import { AwesomeCheckout } from './awesome-checkout/AwesomeCheckout.jsx';
import { tiendaLocal } from './awesome-checkout/awesome-checkout.js';

const tienda = tiendaLocal({ /* tus productos */ });

export default function Pago() {
  return <AwesomeCheckout nombre="Mi tienda" volver="/" tienda={tienda} />;
}
```

Las opciones se leen al montar. Productos, pagos y todas las opciones: [README principal](../README.md).
