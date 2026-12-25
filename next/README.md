# Next.js

Probarlo:

```bash
npm install
```

```bash
npm run dev
```

En tu proyecto, copia la carpeta `components/awesome-checkout` y crea un componente de cliente:

```tsx
'use client';

import { AwesomeCheckout } from '@/components/awesome-checkout/AwesomeCheckout';
import { tiendaLocal } from '@/components/awesome-checkout/awesome-checkout';

const tienda = tiendaLocal({
  /* tus productos */
  alPagar: async pedido => {
    const r = await fetch('/api/pagar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(pedido) });
    if (!r.ok) throw new Error('No se pudo pagar. Intenta de nuevo.');
    return r.json();
  }
});

export function Pago() {
  return <AwesomeCheckout nombre="Mi tienda" volver="/" tienda={tienda} />;
}
```

El cobro va en el servidor, por ejemplo en `app/api/pagar/route.ts`:

```ts
import type { Pedido } from '@/components/awesome-checkout/awesome-checkout';

export async function POST(request: Request) {
  const pedido: Pedido = await request.json();
  // 1. Busca los precios en TU base de datos y calcula el total. No uses pedido.totales.
  // 2. Guarda el pedido.
  // 3. Crea el pago en tu pasarela y devuelve su dirección.
  return Response.json({ url: 'https://...' });
}
```

Las opciones se leen al montar. Productos, pagos y todas las opciones: [README principal](../README.md).
