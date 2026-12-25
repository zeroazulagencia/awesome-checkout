# Contrato de un conector

Un conector es un objeto con funciones. El checkout las llama y pinta lo que respondan. Para conectar otra tienda, escribe uno nuevo y pásalo en `tienda`.

Todas son `async`. Si algo falla, lanza `new Error('mensaje para la persona')`.

| Función | Cuándo se llama | Responde |
|---|---|---|
| `cargar(guardado, { pais, base })` | Al abrir. `pais` es el de la entrega; `base`, el de tu tienda | Estado |
| `pais(codigo)` *(opcional)* | Cambia el país de la entrega, por si cambian precios, moneda o medios | Estado |
| `editar(clave, { cantidad, opcion })` | Cambia un producto. `cantidad: 0` lo quita | Estado |
| `agregar(id, { cantidad, opcion, posicion })` | Agrega el sugerido o deshace un borrado | Estado |
| `cupon(codigo)` | Aplica un código. `''` lo quita | Estado |
| `destino({ pais, ciudad, departamento, codigoPostal, linea, extra })` | Cambia la ciudad. `null` si la borró | Estado |
| `envio(id)` | Elige un envío | Estado |
| `medio(id)` *(opcional)* | Elige un medio de pago, por si hay recargo | Estado |
| `opciones(producto)` *(opcional)* | Abre "Cambiar" y el producto no trae `opciones` | `{ titulo, actual, lista }` o `null` |
| `pagar(pedido)` | Toca pagar | Resultado |
| `guardar()` *(opcional)* | Cada 5 segundos | Lo que recibirá `cargar` la próxima vez |

## Estado

```js
{
  lineas: [{
    clave: 'a1',            // identifica la línea del carrito
    id: '123',              // identifica el producto o variante
    nombre: 'Camiseta', detalle: 'M', cantidad: 2,
    precio: 89000,          // de UNA unidad
    foto: 'https://...', max: 10,
    opciones: null          // null: no tiene. Sin este campo: se piden con opciones()
  }],
  totales: { subtotal: 178000, descuento: 0, recargos: [{ nombre: 'Contra entrega', valor: 6000 }], impuestos: 0, total: 190000 },
  envios: [{
    id: 'std', nombre: 'Estándar',
    costo: 12000,           // null: se sabe al pagar
    antes: 0,               // precio tachado
    llega: 'mié 30 dic', dias: [2, 4] // días hábiles; sin `dias` no sale el camión
  }],                       // null: todavía no hay ciudad. []: no hay envíos a esa ciudad
  envio: 'std',
  pagos: [{ id: 'nequi', nombre: 'Nequi', porque: 'Apruebas en tu celular', formulario: 'celular', boton: '' }],
  cupon: '', nota: 'IVA incluido',
  gratis: { desde: 250000, sugerido: producto }, // o null
  moneda: { prefijo: '$', sufijo: '', decimales: 0, idioma: 'es-CO' } // null: la del país
}
```

`formulario` puede ser:

- `'celular'`: pide el número (Nequi, Yape, Bizum, SINPE Móvil...).
- `'banco'`: pide elegir banco (PSE).
- `'entrega'`: se paga al recibir.
- vacío: se paga en la página de la pasarela.

`'nequi'` y `'pse'` siguen funcionando como `'celular'` y `'banco'`.

## Pedido

```js
{
  persona: { nombre: 'Juan Andrés', apellido: 'Vélez', correo, celular: '+573001234567', documento: { tipo: 'CC', numero: '1020345678' } },
  direccion: { linea: 'Carrera 42D # 50 Sur-40', extra: 'Casa 117', ciudad: 'Envigado', departamento: 'Antioquia', codigoPostal: '', pais: 'CO', lat, lng }, // lat y lng solo con el mapa
  envio: { id, nombre, costo }, pago: { id, banco, celular },
  lineas: [{ id, nombre, detalle, cantidad, precio }], cupon, totales
}
```

`departamento` es el estado, la provincia o la región. `codigoPostal` solo es obligatorio en España, México y Puerto Rico. Para convertir la región al código de cada plataforma: `codigoRegion('MX', 'Jalisco', 'shopify')` responde `'JAL'`.

## Resultado

- `{ url }`: lleva a la persona a esa dirección, por ejemplo la pasarela.
- `{ numero, aviso }`: muestra "Pedido confirmado".
