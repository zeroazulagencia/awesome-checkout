<script setup>
/**
 * El checkout como componente de Vue.
 * Las opciones se leen una sola vez, al montar. Para empezar de nuevo, cambia la `key`.
 */
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue';
import { montarCheckout } from './awesome-checkout.js';
import './awesome-checkout.css';

const { opciones = {} } = defineProps({ opciones: Object });
const caja = useTemplateRef('caja');
let checkout;

onMounted(() => { checkout = montarCheckout(caja.value, opciones); });
onBeforeUnmount(() => checkout?.desmontar());
</script>

<template>
  <div ref="caja" />
</template>
