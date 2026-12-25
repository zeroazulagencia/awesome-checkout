# WooCommerce

Plugin que cambia la página de pago por Awesome Checkout. Al desactivarlo vuelve la de siempre.

## Instalar

1. Comprime la carpeta `awesome-checkout`.
2. En WordPress: **Plugins → Añadir nuevo → Subir plugin**.
3. Actívalo. Tu página de pago ya cambió.

Los países salen de los que tienes en **WooCommerce → Ajustes → General**. Para dejar menos, usa `$o['paises'] = array( 'CO', 'MX' );` en el filtro de opciones.

Haz una compra de prueba en una copia de tu tienda antes de usarlo con clientes.

Carrito, impuestos, cupones, envíos, existencias y pedidos los sigue manejando WooCommerce. El documento queda guardado en el pedido.

## Qué medios de pago aparecen

Los que **no piden datos en la página**: contra entrega, transferencia y las pasarelas que llevan a su propio sitio. Los que incrustan un formulario de tarjeta no aparecen. Si ninguno sirve, se muestra el checkout normal.

## Ajustes

En el `functions.php` de tu tema:

```php
// Nombre, enlace de volver, ciudad de origen... (las opciones del README principal)
add_filter( 'awesome_checkout_opciones', function ( $o ) {
	$o['nombre'] = 'Mi tienda';
	$o['origen'] = 'Medellín';
	return $o;
} );

// Días hábiles de cada tarifa: activa el camión y la fecha de llegada
add_filter( 'awesome_checkout_dias', fn() => array( 'flat_rate:1' => array( 2, 4 ) ) );
```

`flat_rate:1` es el método y su número, que sale en la dirección al editarlo (`instance_id=1`).

También existen `awesome_checkout_pagos`, para cambiar los medios, y `awesome_checkout_activo`, para apagarlo en ciertos casos.

El código postal deja de ser obligatorio en los países donde no se pide (todos menos España, México y Puerto Rico). Eso también aplica al checkout normal mientras el plugin esté activo.

## Si algo no cuadra

- **Sigue el checkout normal:** revisa que el carrito tenga productos, que vendas y envíes a algún país de habla hispana, que haya un medio compatible y que no exijas cuenta para comprar.
- **Se queda cargando o da error de sesión:** excluye la página de pago del caché.
- **Todo se ve pequeño:** tu tema cambia el tamaño base de la letra (`html { font-size: 62.5% }`). Quítalo en la página de pago.
- **Mensajes en inglés:** los de existencias y cupones vienen de WooCommerce. Cambia el idioma del sitio.
