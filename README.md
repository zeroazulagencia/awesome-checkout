# Awesome Checkout

Checkout de una sola página para los 21 países de habla hispana. La persona escribe la dirección como le salga y el checkout la ordena; cada campo aparece cuando el anterior está listo.

## Elige tu versión

| Carpeta | Para | Cómo se conecta |
|---|---|---|
| [html](html/README.md) | Cualquier página | Un `<script>` y un `<link>` |
| [react](react/README.md) | React con Vite | `<AwesomeCheckout />` |
| [next](next/README.md) | Next.js (App Router) | `<AwesomeCheckout />` |
| [vue](vue/README.md) | Vue 3 | `<AwesomeCheckout />` |
| [astro](astro/README.md) | Astro | `<AwesomeCheckout />` |
| [woocommerce](woocommerce/README.md) | WordPress | Plugin |
| [hydrogen](hydrogen/README.md) | Shopify Hydrogen y Oxygen | Una carpeta y dos rutas |

## Países

Argentina, Bolivia, Chile, Colombia, Costa Rica, Cuba, Ecuador, El Salvador, España, Guatemala, Guinea Ecuatorial, Honduras, México, Nicaragua, Panamá, Paraguay, Perú, Puerto Rico, República Dominicana, Uruguay y Venezuela.

```js
montarCheckout(elemento, { pais: 'MX' })                 // uno solo: no se pregunta
montarCheckout(elemento, { paises: ['CO', 'MX', 'ES'] }) // varios: sale una bandera para cambiar
montarCheckout(elemento, { paises: 'todos' })
```

Con varios, empieza en el país de la persona según la zona horaria de su equipo. Si pones también `pais`, empieza siempre en ese.

Con el país cambian la forma de escribir la dirección, las ciudades, el documento, el celular, la moneda, los medios de pago de ejemplo y los festivos. El código postal solo se pide en España, México y Puerto Rico.

Cada carpeta funciona sola. Todas usan el mismo núcleo, que está en [core](core/README.md).

## Conectar tu tienda

Sin configurar nada muestra una tienda de demostración. Para usar la tuya, pasa un **conector** en la opción `tienda`.

### 1. Productos propios

```js
tiendaLocal({
  catalogo: {
    camisa: { nombre: 'Camisa', precio: 90000, foto: '/camisa.jpg', opcion: 'Talla', variantes: ['S', 'M'] }
  },
  carrito: [{ id: 'camisa', variante: 'M', cantidad: 1 }],
  cupones: { BIENVENIDA: 0.1 }, // 10 %
  gratisDesde: 200000,          // 0 para no ofrecer envío gratis
  recargoEntrega: 6000,
  tarifas: ({ ciudad }) => [{ id: 'std', nombre: 'Estándar', costo: ciudad === 'Medellín' ? 8000 : 14000, dias: [2, 4] }],
  alPagar: async pedido => {
    const r = await fetch('/api/pagar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(pedido) });
    if (!r.ok) throw new Error('No se pudo pagar. Intenta de nuevo.');
    return r.json(); // { url } lleva a la pasarela; { numero } muestra "Pedido confirmado"
  }
})
```

Sin `alPagar` el pago es una simulación.

**Si vendes a varios países**, los precios no se convierten solos: se cobran en la moneda del primero. Para tener otros en un país, usa `porPais`:

```js
tiendaLocal({
  catalogo: { camisa: { nombre: 'Camisa', precio: 90000 } },
  porPais: {
    MX: { catalogo: { camisa: { nombre: 'Camisa', precio: 400 } }, moneda: { prefijo: '$', decimales: 2, idioma: 'es-MX' } }
  }
})
```

> **Importante:** tu servidor debe volver a calcular precios, descuento, envío y total antes de cobrar. Lo que llega del navegador se puede alterar.

### 2. Tu servidor lleva el carrito

```js
tiendaRemota('/api/checkout')
```

El checkout envía cada acción a esa dirección y tu servidor responde el estado. El formato está en [contrato.md](core/src/tiendas/contrato.md).

### 3. WooCommerce y Shopify

Ya vienen conectados en sus carpetas.

## Pasarelas (Wompi, Mercado Pago, PayU, ePayco...)

No vienen incluidas. Tu servidor crea el pago en la pasarela y responde `{ url }` con la dirección donde se paga. Los datos de la tarjeta se escriben allá, nunca en este checkout.

## Opciones

| Opción | Por defecto | Para qué |
|---|---|---|
| `pais` | `'CO'` | País, con su código |
| `paises` | Solo `pais` | Lista de códigos o `'todos'` |
| `nombre` | `'Awesome Store'` | Título de la franja superior |
| `volver` | `'/'` | Enlace de "Volver a la tienda" |
| `franja` | `true` | `false` si tu sitio ya tiene encabezado |
| `documento` | Según el país | `true` o `false` para decidirlo tú. Por defecto no se pide en España, México ni Puerto Rico |
| `modo` | `'escribir'` | `'mapa'` para empezar en el mapa |
| `origen` | La capital | Ciudad de donde sale el camión |
| `bancos` | Los principales | Lista para PSE |
| `llave` | `'awesome-checkout'` | Nombre del guardado en el navegador |
| `tienda` | Demostración | El conector |
| `alComprar` | Nada | `(pedido, respuesta) => {}`, para analítica |

## Colores

En el CSS de tu sitio, después del CSS del checkout:

```css
.awco {
  --color-via: #5b21b6;      /* principal */
  --color-via-dark: #4c1d95; /* al pasar el mouse */
  --color-via-soft: #f3efff; /* fondo de lo elegido */
  --color-sol: #ffb81c;      /* acento */
  --font-sans: 'Tu letra', sans-serif;
}
```

## Antes de publicar

- **Mapa:** usa los servicios públicos de OpenStreetMap, que sirven para probar y para poco tráfico. Con más ventas, contrata un proveedor y cambia las direcciones en `core/src/direccion/mapa.js`.
- **Datos personales:** lo escrito se guarda 7 días en el navegador de la persona, sin datos de pago, y se borra al comprar. Menciónalo en tu política de datos.
- **Festivos:** la fecha de llegada solo descuenta los festivos de fecha fija. Agrega los demás en el archivo de tu país, en `core/src/paises/`.
- **Medios de pago:** los que salen en cada país son ejemplos. Pon en `pagos` los que tu pasarela acepte.
- **Documentos:** se revisa el dígito de verificación donde existe. En Ecuador, Guatemala, Paraguay, República Dominicana y el RIF de Venezuela solo avisa, porque hay documentos reales que no lo cumplen.

## Licencia

El código de Awesome Checkout tiene licencia [MIT](LICENSE): puedes usarlo, modificarlo y venderlo, también en proyectos comerciales, si conservas el aviso de copyright.

Los archivos compilados incluyen librerías de terceros, que conservan su propia licencia:

- **GSAP:** [licencia estándar de GSAP](https://gsap.com/standard-license). No es MIT: es gratis también para uso comercial, pero no permite usarla en herramientas para crear animaciones sin código que compitan con Webflow.
- **Leaflet:** BSD de 2 cláusulas.
- **libphonenumber-js y Tailwind CSS:** MIT.
