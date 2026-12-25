# Vue

Probarlo:

```bash
npm install
```

```bash
npm run dev
```

En tu proyecto, copia la carpeta `src/awesome-checkout`:

```vue
<script setup>
import AwesomeCheckout from './awesome-checkout/AwesomeCheckout.vue';
import { tiendaLocal } from './awesome-checkout/awesome-checkout.js';

const opciones = { nombre: 'Mi tienda', volver: '/', tienda: tiendaLocal({ /* tus productos */ }) };
</script>

<template>
  <AwesomeCheckout :opciones="opciones" />
</template>
```

En Nuxt, envuélvelo en `<ClientOnly>` (esto no está probado).

Las opciones se leen al montar. Productos, pagos y todas las opciones: [README principal](../README.md).
