/** El esqueleto de la página. Lo que cambia se pinta después dentro de cada id. */
import { esc } from './util.js';

const FLECHA = '<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg>';

export const plantilla = op => `<div id="marco" class="${op.franja ? 'min-h-screen ' : ''}bg-white text-base text-ink antialiased">
  ${op.franja ? `<header class="bg-ink text-white">
    <div class="mx-auto flex h-11 max-w-6xl items-center justify-between gap-4 px-5">
      <p class="mr-auto truncate font-extrabold tracking-tight">${esc(op.nombre)}</p>
      <p id="guardadoTxt" class="sr-only text-xs text-white/70 sm:not-sr-only" role="status"></p>
      <button type="button" id="guardar" class="h-full text-xs font-semibold text-white/85 underline-offset-4 hover:underline">Guardar</button>
      <a href="${esc(op.volver)}" class="flex h-full shrink-0 items-center gap-1.5 text-sm font-semibold hover:underline underline-offset-4">${FLECHA}Volver a la tienda</a>
    </div>
  </header>` : ''}

  <div id="checkout" class="flex flex-col lg:grid lg:min-h-screen lg:grid-cols-[57fr_43fr]">
    <main class="order-2 px-5 pb-16 pt-6 lg:order-1 lg:flex lg:justify-end lg:px-12 lg:pt-10">
      <div class="mx-auto w-full max-w-xl lg:mx-0">
        <h1 class="sr-only">Finalizar compra</h1>
        <div id="flujo"><p class="text-muted" role="status">Cargando tu pedido…</p></div>
      </div>
    </main>

    <aside class="order-1 border-b border-line bg-paper px-5 py-5 lg:order-2 lg:border-b-0 lg:border-l lg:px-12" aria-label="Tu pedido">
      <div class="mx-auto w-full max-w-xl lg:sticky lg:top-0 lg:mx-0 lg:max-h-[calc(100vh-2.75rem)] lg:max-w-md lg:overflow-y-auto lg:px-1 lg:pt-10">
        <button type="button" id="toggle" aria-expanded="false" aria-controls="cartBody" class="flex w-full items-center justify-between rounded-lg border border-line bg-white px-4 py-3 font-semibold lg:hidden">
          <span id="toggleText">Pedido</span><span id="toggleTotal" class="text-lg font-extrabold"></span>
        </button>
        <div id="cartBody" class="hidden pt-5 lg:block lg:pt-0">
          <h2 class="mb-4 text-xl font-extrabold">Pedido</h2>
          <div id="cart"></div>
          <details class="mt-5">
            <summary class="link cursor-pointer">Código de descuento</summary>
            <form id="codeForm" class="mt-3 flex gap-2">
              <input id="code" class="field" aria-label="Código de descuento" autocomplete="off">
              <button class="rounded-lg border border-via px-4 font-bold text-via hover:bg-via-soft">Aplicar</button>
            </form>
            <p id="codeMsg" class="mt-2 text-sm font-semibold" role="status"></p>
          </details>
          <dl id="totals" class="mt-6 grid gap-2 border-t border-line pt-5"></dl>
        </div>
        <p id="cartMsg" class="err empty:hidden" role="alert"></p>
        <div id="relevo" hidden class="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:sticky lg:border-0 lg:bg-paper lg:px-0 lg:pb-6 lg:pt-5"><button type="button" id="pagar2" class="btn"></button></div>
      </div>
    </aside>
  </div>

  <main id="ok" hidden class="mx-auto max-w-xl px-5 py-16 outline-none" tabindex="-1"></main>

  <p class="px-5 pb-4 text-center text-sm text-muted">${op.demo ? 'Prototipo: no uses datos reales. ' : ''}<button type="button" id="borrar" hidden class="py-2 underline underline-offset-4 hover:text-ink">Borrar mis datos</button></p>
</div>`;
