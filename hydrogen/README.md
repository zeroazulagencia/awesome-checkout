# Shopify Hydrogen y Oxygen

> **Shopify no deja reemplazar su página de pago.** Aquí la persona llena dirección, datos y envío en Awesome Checkout, toca "Continuar al pago" y termina en Shopify con todo ya escrito.

Hecho para la plantilla de React Router de Hydrogen 2026.10.

## Instalar

1. Copia en tu proyecto:
   - `app/awesome-checkout/`
   - `app/routes/pagar.tsx`
   - `app/routes/api.awesome-checkout.ts`
2. Agrega las rutas en `app/routes.ts`, antes de `route("*", ...)`:

```ts
route("pagar", "routes/pagar.tsx"),
route("api/awesome-checkout", "routes/api.awesome-checkout.ts"),
```

3. Cambia el enlace del carrito de `cart.checkoutUrl` a `/pagar`.

La página sale dentro del encabezado y el pie de tu sitio. Si prefieres los tuyos, pon `franja={false}` en `pagar.tsx`.

## Ajustes

En `app/awesome-checkout/shopify.ts`:

- `paises`: a dónde vendes, por ejemplo `['CO', 'MX']`. Pon los mismos en `pagar.tsx`.
- `gratisDesde`: el mismo mínimo de envío gratis que tienes en Shopify.
- `textoPago`: la frase antes del botón.

Esos países deben estar activos en los mercados de tu tienda. El documento queda en el pedido como el atributo "Documento".

## Publicar en Oxygen

Igual que siempre:

```bash
npx shopify hydrogen deploy
```

## Con mock.shop

La tienda de prueba de Shopify no acepta direcciones ni tiene envíos: ahí sale "Lo eliges al pagar". Para ver envíos reales usa una tienda de desarrollo.
