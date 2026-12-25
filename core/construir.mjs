/**
 * Compila el núcleo y lo copia dentro de cada versión:
 *   npm install && npm run construir
 * Cambia siempre core/src y nunca los archivos copiados: se sobrescriben.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const aqui = dirname(fileURLToPath(import.meta.url)), raiz = join(aqui, '..'), dist = join(aqui, 'dist');
const AVISO = '/*! Awesome Checkout. Archivo generado desde core/src: no lo edites aquí. Incluye GSAP, Leaflet y libphonenumber-js. */';
mkdirSync(dist, { recursive: true });

// 1. JavaScript: un módulo para los frameworks y un script suelto para HTML y WordPress
const comun = { entryPoints: [join(aqui, 'src/index.js')], bundle: true, minify: true, charset: 'utf8', target: 'es2022', legalComments: 'inline', banner: { js: AVISO }, logLevel: 'warning' };
await build({ ...comun, format: 'esm', outfile: join(dist, 'awesome-checkout.js') });
await build({ ...comun, format: 'iife', globalName: 'AwesomeCheckout', outfile: join(dist, 'awesome-checkout.global.js') });

// 2. CSS: Tailwind solo con lo que se usa, encerrado en .awco, más los estilos del mapa
const css = join(dist, 'awesome-checkout.css');
execFileSync(process.execPath, [join(aqui, 'node_modules/@tailwindcss/cli/dist/index.mjs'), '-i', join(aqui, 'estilos.css'), '-o', css, '--minify'], { cwd: aqui, stdio: ['ignore', 'ignore', 'inherit'] });
const mapa = readFileSync(join(aqui, 'node_modules/leaflet/dist/leaflet.css'), 'utf8').replace(/[^{}]*\{[^{}]*url\([^{}]*\}/g, ''); // sin las imágenes que no usamos
writeFileSync(css, AVISO + '\n' + readFileSync(css, 'utf8').replaceAll(':root,:host', '.awco') + mapa); // las variables de color tampoco salen del checkout

// 3. Una copia en cada versión, para poder llevarse la carpeta completa a otro proyecto
const esm = ['awesome-checkout.js', 'awesome-checkout.css', 'awesome-checkout.d.ts'], suelto = ['awesome-checkout.global.js', 'awesome-checkout.css'];
copyFileSync(join(aqui, 'tipos.d.ts'), join(dist, 'awesome-checkout.d.ts'));
const DESTINOS = { 'html': suelto, 'woocommerce/awesome-checkout/assets': suelto, 'react/src/awesome-checkout': esm, 'next/components/awesome-checkout': esm, 'vue/src/awesome-checkout': esm, 'astro/src/components/awesome-checkout': esm, 'hydrogen/app/awesome-checkout': esm };
for (const [d, archivos] of Object.entries(DESTINOS)) {
  if (!existsSync(join(raiz, d.split('/')[0]))) continue;
  mkdirSync(join(raiz, d), { recursive: true });
  for (const a of archivos) copyFileSync(join(dist, a), join(raiz, d, a));
}
console.log('Listo: core/dist y todas las versiones quedaron al día.');
