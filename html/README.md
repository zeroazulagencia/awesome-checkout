# HTML

Abre `index.html`. No hay que instalar nada.

Para ponerlo en tu página, copia `awesome-checkout.global.js` y `awesome-checkout.css`:

```html
<link rel="stylesheet" href="awesome-checkout.css">
<div id="checkout"></div>
<script src="awesome-checkout.global.js"></script>
<script>
  const { montarCheckout, tiendaLocal } = AwesomeCheckout;
  montarCheckout(document.getElementById('checkout'), {
    nombre: 'Mi tienda',
    volver: '/',
    tienda: tiendaLocal({ /* tus productos */ })
  });
</script>
```

Productos, pagos y opciones: [README principal](../README.md).
