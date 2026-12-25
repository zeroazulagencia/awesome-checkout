/** Ruta /api/awesome-checkout: recibe cada acción del checkout y la ejecuta en Shopify. */
import { getCartId } from '@shopify/hydrogen';

import { atender, type Consultar } from '~/awesome-checkout/shopify';
import { storefrontClientContext } from '~/lib/storefront';

import type { Route } from './+types/api.awesome-checkout';

export async function action({ request, context }: Route.ActionArgs) {
  // Solo acepta JSON de tu propio sitio
  const origen = request.headers.get('Origin');
  if ((origen && new URL(origen).host !== new URL(request.url).host) || !request.headers.get('Content-Type')?.includes('application/json')) {
    return Response.json({ error: 'Petición no permitida.' }, { status: 403 });
  }
  const cliente = context.get(storefrontClientContext);
  const consultar: Consultar = async (consulta, variables) => {
    const { data, errors } = await cliente.graphql(consulta as any, { variables } as any) as any;
    if (errors?.length || !data) { console.error(errors); throw new Error('Shopify no respondió. Intenta de nuevo.'); }
    return data;
  };
  try {
    return Response.json(await atender(await request.json(), getCartId(request), consultar), { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : 'No se pudo. Intenta de nuevo.' }, { status: 400 });
  }
}
