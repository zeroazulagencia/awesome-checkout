# Astro

Probarlo:

```bash
npm install
```

```bash
npm run dev
```

En tu proyecto, copia la carpeta `src/components/awesome-checkout`:

```astro
---
import AwesomeCheckout from '../components/awesome-checkout/AwesomeCheckout.astro';
---
<AwesomeCheckout nombre="Mi tienda" volver="/" />
```

La tienda se conecta en `awesome-checkout/tienda.js`, porque Astro no puede pasar funciones del servidor al navegador:

```js
import { tiendaLocal } from './awesome-checkout.js';

export const tienda = tiendaLocal({ /* tus productos */ });
export const alComprar = null;
```

Las opciones se leen al montar. Productos, pagos y todas las opciones: [README principal](../README.md).
