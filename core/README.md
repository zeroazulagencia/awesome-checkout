# Núcleo

El código del checkout, en JavaScript sin framework. Las demás carpetas llevan una copia compilada.

```bash
npm install
```

```bash
npm run construir
```

```bash
npm run probar
```

`probar` revisa direcciones, documentos y celulares de los 21 países. `construir` genera `dist/` y actualiza la copia de cada versión. **Cambia siempre `src/`**: las copias se sobrescriben.

| Archivo | Qué hace |
|---|---|
| `src/index.js` | `montarCheckout`, las opciones y el arranque |
| `src/estado.js` | Lo que escribe la persona (`S`) y lo que responde la tienda (`T`) |
| `src/flujo.js` | Qué campo aparece y cuándo |
| `src/direccion/` | Leer la dirección, corregir la ciudad, mapa |
| `src/persona/` | Nombre, celular, documento y correo |
| `src/pedido/` | Carrito, envío, fechas y pago |
| `src/paises/` | Un archivo por país: ciudades, documentos, moneda, pagos y festivos. `index.js` explica cómo agregar otro |
| `src/datos/` | Nombres y dominios de correo |
| `src/tiendas/` | Conectores. [contrato.md](src/tiendas/contrato.md) explica cómo hacer otro |
| `src/guardado.js` | Guardado automático |
| `src/relevo.js` | Botón de pagar que aparece cuando el otro no se ve |
| `estilos.css` | Colores y estilos |
| `tipos.d.ts` | Tipos para TypeScript |

Pesa unos 195 KB comprimido; la mayor parte son las reglas de celulares de todos los países.
