<script setup>
import AwesomeCheckout from './awesome-checkout/AwesomeCheckout.vue';

// Sin `tienda` muestra la tienda de demostración. En el README está cómo conectar la tuya.
const opciones = { nombre: 'Awesome Store', volver: '/' };
</script>

<template>
  <AwesomeCheckout :opciones="opciones" />
</template>
