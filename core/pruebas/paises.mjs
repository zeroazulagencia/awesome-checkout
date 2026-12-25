/** Prueba los 21 países sin navegador: npm run probar */
import { build } from 'esbuild';
import { rmSync } from 'node:fs';
const salida = new URL('./.temporal.mjs', import.meta.url).pathname;
await build({ stdin: { contents: `export { leerDireccion } from './src/direccion/leer.js'; export { PAISES, emparejar, codigoRegion, lugar, deptDe } from './src/paises/index.js'; export { estadoCel, internacional } from './src/persona/celular.js'; export { formatear } from './src/util.js';`, resolveDir: new URL('..', import.meta.url).pathname }, bundle: true, format: 'esm', platform: 'node', outfile: salida, logLevel: 'warning' });
const { leerDireccion, PAISES, emparejar, codigoRegion, estadoCel, internacional, formatear } = await import(salida); rmSync(salida);
let bien = 0; const mal = [];
const igual = (que, sale, debe) => { if (sale === debe) bien++; else mal.push(`${que}\n    sale: ${sale}\n    debe: ${debe}`); };

// país, lo que se escribe -> línea | extra | ciudad | región | código postal
const DIRECCIONES = `
CO: cra 42 d 50 sur 40 casa 117 envigad -> Carrera 42D # 50 Sur-40 | Casa 117 | Envigado | Antioquia |
CO: cra 43a 5a 113 apto 802 medellín -> Carrera 43A # 5A-113 | Apto 802 | Medellín | Antioquia |
AR: av corrientes 1234 piso 5 b caba -> Avenida Corrientes 1234 | Piso 5 B | Buenos Aires | Ciudad Autónoma de Buenos Aires |
AR: 9 de julio 123, rosario, santa fe -> 9 de Julio 123 | | Rosario | Santa Fe |
AR: Calle 60 #491, La Plata, Buenos Aires 1900 -> Calle 60 491 | | La Plata | Buenos Aires | 1900
AR: san martin 450 cordoba -> San Martin 450 | | Córdoba | Córdoba |
BO: av 6 de agosto 2450 edif jazmin la paz -> Avenida 6 de Agosto 2450 | Edif Jazmin | La Paz | La Paz |
CL: av providencia 1234 depto 502 providencia -> Avenida Providencia 1234 | Depto 502 | Providencia | Región Metropolitana |
CL: los leones 45, providencia, santiago -> Los Leones 45 | | Providencia | Región Metropolitana |
CL: O'Higgins 320 concepcion -> O'Higgins 320 | | Concepción | Biobío |
CR: de la iglesia 200 metros norte casa azul escazu -> De la iglesia 200 metros norte casa azul | | Escazú | San José |
CU: calle 23 #1205 e/ 12 y 14 vedado la habana -> Calle 23 1205 | E/ 12 y 14 Vedado | La Habana | La Habana |
DO: calle el conde #45 zona colonial santo domingo -> Calle El Conde #45 | Zona Colonial | Santo Domingo | Distrito Nacional |
EC: av amazonas n34-120 y atahualpa quito -> Avenida Amazonas N34-120 | Y Atahualpa | Quito | Pichincha |
ES: calle gran via 28 3b 28013 madrid -> Calle Gran Via, 28 | 3B | Madrid | Madrid | 28013
ES: Gran Vía, 28, 3º B, 28013 Madrid -> Gran Vía, 28 | 3º B | Madrid | Madrid | 28013
ES: c/ mayor 5, 46001 valencia -> Calle Mayor, 5 | | Valencia | Valencia | 46001
GQ: calle de la independencia frente al mercado malabo -> Calle de la Independencia | Frente al Mercado | Malabo | Bioko Norte |
GT: 10a avenida 5-20 zona 10 guatemala -> 10a Avenida 5-20 | Zona 10 | Ciudad de Guatemala | Guatemala |
GT: 6 calle 3-45 zona 1 xela -> 6 Calle 3-45 | Zona 1 | Quetzaltenango | Quetzaltenango |
HN: col palmira calle 2 casa 14 tegucigalpa -> Calle 2 Casa 14 | Col Palmira | Tegucigalpa | Francisco Morazán |
MX: insurgentes sur 1602 int 4 col del valle 03940 cdmx -> Insurgentes Sur 1602 | Int 4, Col del Valle | Ciudad de México | Ciudad de México | 03940
MX: Av. Juárez 100, Centro, 44100 Guadalajara, Jalisco -> Avenida Juárez 100 | Centro | Guadalajara | Jalisco | 44100
MX: calle 60 491 centro 97000 merida yucatan -> Calle 60 491 | Centro | Mérida | Yucatán | 97000
MX: reforma 222 juarez 06600 -> Reforma 222 | Juarez | Ciudad de México | Ciudad de México | 06600
NI: de la rotonda bello horizonte 2 cuadras al sur managua -> De la rotonda bello horizonte 2 cuadras al sur | | Managua | Managua |
PA: calle 50 edificio global piso 8 panama -> Calle 50 | Edificio Global Piso 8 | Ciudad de Panamá | Panamá |
PE: av larco 345 dpto 502 miraflores -> Avenida Larco 345 | Dpto 502 | Miraflores | Lima |
PE: Av. Larco 345, Miraflores, Lima -> Avenida Larco 345 | | Miraflores | Lima |
PE: mz a lt 5 urb los jardines trujillo -> Mz A Lt 5 | Urb los Jardines | Trujillo | La Libertad |
PR: 63 calle fortaleza san juan 00901 -> 63 Calle Fortaleza | | San Juan | Puerto Rico | 00901
PR: Calle Loíza 1750 apt 3 San Juan PR 00911 -> Calle Loíza 1750 | Apt 3 | San Juan | Puerto Rico | 00911
PY: av mariscal lopez 3333 casi legion civil asuncion -> Avenida Mariscal Lopez 3333 | Casi Legion Civil | Asunción | Asunción |
SV: col escalon calle arturo ambrogi 137 san salvador -> Calle Arturo Ambrogi 137 | Col Escalon | San Salvador | San Salvador |
UY: av 18 de julio 1234 apto 502 montevideo -> Avenida 18 de Julio 1234 | Apto 502 | Montevideo | Montevideo |
UY: gorlero 900 punta del este -> Gorlero 900 | | Punta del Este | Maldonado |
VE: av francisco de miranda edif parque cristal piso 3 chacao -> Avenida Francisco de Miranda | Edif Parque Cristal Piso 3 | Chacao | Miranda |
CL: calle larga santiago -> | | Santiago | Región Metropolitana |
MX: av juarez 5 col centro 44100 guadalajara -> Avenida Juarez 5 | Col Centro | Guadalajara | Jalisco | 44100
ES: avenida de la constitucion 12, 2 izq, getafe 28901 -> Avenida de la Constitucion, 12 | 2 Izq | Getafe | Madrid | 28901
ES: plaza mayor s/n 37002 salamanca -> Plaza Mayor, S/N | | Salamanca | Salamanca | 37002
AR: rivadavia 5000 cp 1424 capital federal -> Rivadavia 5000 | | Buenos Aires | Ciudad Autónoma de Buenos Aires | 1424
PE: jr de la union 300 lima -> Jirón de la Union 300 | | Lima | Lima |
EC: 9 de octubre 1200 y boyaca guayaquil -> 9 de Octubre 1200 | Y Boyaca | Guayaquil | Guayas |
VE: av las delicias torre 4 piso 2 maracay edo aragua -> Avenida las Delicias | Torre 4, Piso 2 | Maracay | Aragua |
CL: av vitacura 2939 las condes region metropolitana chile -> Avenida Vitacura 2939 | | Las Condes | Región Metropolitana |
AR: calle sin numero s/n salta -> Calle Sin Numero S/N | | Salta | Salta |
`.trim().split('\n');
for (const l of DIRECCIONES) {
  const [, c, t, debe] = /^(\w\w): (.*) -> ?(.*)$/.exec(l), r = leerDireccion(t, c);
  igual(`${c} "${t}"`, [r.linea, r.extra, r.city, r.dept, r.cp || ''].map(x => String(x || '').trim()).join(' | '), debe.split('|').map(x => x.trim()).join(' | '));
}

// Cada ejemplo que se muestra en la pantalla tiene que entenderse completo
for (const [c, p] of Object.entries(PAISES)) {
  const r = leerDireccion(p.ejemplo, c); igual(`${c} ejemplo`, !!(r.linea && r.city && r.dept && (!p.cp?.pide || r.cp)), true);
  igual(`${c} capital`, p.ciudades.some(x => x.c === p.capital), true);
  const e = estadoCel(p.cel, c); igual(`${c} celular ${p.cel} ${e.t}`, e.ok, true);
  igual(`${c} códigos repetidos`, new Set(Object.values(p.codigos).map(x => x.woo)).size, p.sinCodigos ? 1 : Object.keys(p.deptos).length);
  for (const [s, x] of Object.entries(p.sinonimos)) igual(`${c} sinónimo ${s}`, p.ciudades.some(y => y.c === x), true);
  for (const [s, x] of Object.entries(p.otrasRegiones)) igual(`${c} otra región ${s}`, !!p.deptos[x], true);
  for (const x of p.remotos) igual(`${c} remoto ${x}`, !!p.deptos[x], true);
  for (const [t, d] of Object.entries(p.documentos)) if (d.ej && !/ o /.test(d.ej) && !(c === 'MX')) { const v = d.ej.toUpperCase().replace(d.guiones ? /[^A-Z0-9-]/g : /[^A-Z0-9]/g, ''); igual(`${c} largo ${t}`, v.length >= d.min && v.length <= d.max, true); igual(`${c} formato ${t}`, d.fmt?.(v) ?? v, d.ej); }
}

// Documentos: [país, tipo, válido, inválido]
for (const [c, t, si, no] of [['CO', 'NIT', '8909039388', '8909039381'], ['CL', 'RUT', '123456785', '123456784'], ['CL', 'RUT', '111111111', '11111111K'], ['AR', 'CUIT', '20123456786', '20123456785'], ['ES', 'DNI', '12345678Z', '12345678A'], ['ES', 'NIE', 'X1234567L', 'X1234567A'], ['UY', 'CI', '12345672', '12345671'], ['PE', 'RUC', '20100070970', '20100070971'], ['SV', 'DUI', '000162975', '000162971'], ['EC', 'CI', '1710034065', '1710034066'], ['PY', 'RUC', '800005198', '800005191'], ['VE', 'RIF', 'J001241345', 'J001241341'], ['DO', 'CED', '00113918205', '00113918201'], ['PA', 'CIP', '8-123-4567', '81234567'], ['MX', 'RFC', 'GODE561231GR8', 'GO561231GR8X1'], ['NI', 'CED', '0010101800001A', '00101018000011']]) {
  const d = PAISES[c].documentos[t]; igual(`${c} ${t} ${si}`, d.revisar(si), ''); igual(`${c} ${t} ${no} se rechaza`, !!d.revisar(no), true);
}

// Lo que responde el mapa -> nuestra ciudad y región
for (const [c, m, debe] of [
  ['AR', { city: 'Buenos Aires', state: 'Ciudad Autónoma de Buenos Aires' }, 'Buenos Aires|Ciudad Autónoma de Buenos Aires'], ['ES', { city: 'Madrid', state: 'Comunidad de Madrid', postcode: '28013' }, 'Madrid|Madrid'], ['ES', { city: 'Las Rozas', county: 'Madrid', state: 'Comunidad de Madrid' }, 'Las Rozas|Madrid'],
  ['ES', { city: 'Sevilla', county: 'Sevilla', state: 'Andalucía' }, 'Sevilla|Sevilla'], ['GT', { city: 'Guatemala', state: 'Departamento de Guatemala' }, 'Ciudad de Guatemala|Guatemala'], ['PR', { city: 'Ponce', state: 'Puerto Rico' }, 'Ponce|Puerto Rico'], ['VE', { city: 'Caracas', state: 'Distrito Capital' }, 'Caracas|Distrito Capital'],
  ['CO', { city: 'Bogotá', state: 'Bogotá, Distrito Capital' }, 'Bogotá|Bogotá D.C.'], ['MX', { city: 'Tequila', state: 'Jalisco' }, 'Tequila|Jalisco'], ['CL', { city: 'Santiago', state: 'Región Metropolitana de Santiago' }, 'Santiago|Región Metropolitana'], ['PE', { city: 'Huacho', state: 'Lima' }, 'Huacho|Lima Provincias'], ['ES', { city: 'Olot', county: 'Girona', state: 'Cataluña' }, 'Olot|Girona'], ['CO', { city: 'Nadaville', state: 'Otro' }, '|']]) { const r = emparejar(m, PAISES[c]); igual(`${c} mapa ${m.city}`, `${r.city}|${r.dept}`, debe); }

for (const [c, d, p, debe] of [['MX', 'Jalisco', 'shopify', 'JAL'], ['MX', 'Jalisco', 'woo', 'JA'], ['CO', 'Antioquia', 'shopify', 'ANT'], ['CO', 'Antioquia', 'woo', 'CO-ANT'], ['CL', 'Biobío', 'shopify', 'BI'], ['CL', 'Biobío', 'woo', 'CL-BI'], ['PE', 'Lima', 'shopify', 'PE-LMA'], ['PE', 'Lima', 'woo', 'LMA'], ['DO', 'Santiago', 'shopify', ''], ['DO', 'Santiago', 'woo', 'DO-25'], ['MX', 'Quintana Roo', 'shopify', 'Q ROO']]) igual(`código ${c} ${d} ${p}`, codigoRegion(c, d, p), debe);
igual('AR celular', internacional('11 2345 6789', 'AR'), '+5491123456789'); igual('CO celular', internacional('300 123 4567', 'CO'), '+573001234567'); igual('MX celular', internacional('55 1234 5678', 'MX'), '+525512345678');
const plata = (c, n) => formatear(n, PAISES[c].moneda).replace(/\s/g, ' ');
igual('CO dinero', plata('CO', 219000), '$219.000'); igual('ES dinero', plata('ES', 19.5), '19,50 €'); igual('PE dinero', plata('PE', 82), 'S/ 82.00'); igual('MX dinero', plata('MX', 1400), '$1,400');

console.log(mal.length ? `Fallan ${mal.length}:\n  ` + mal.join('\n  ') : '', `\nBien: ${bien}`); process.exit(mal.length ? 1 : 0);
