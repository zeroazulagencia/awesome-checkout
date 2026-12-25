/** Página /pagar: el checkout a pantalla completa. */
import { AwesomeCheckout } from '~/awesome-checkout/AwesomeCheckout';

export const meta = () => [{ title: 'Pago' }];

export default function Pagar() {
  return <main id="main-content" tabIndex={-1}><AwesomeCheckout nombre="Awesome Store" volver="/" paises={['CO']} /></main>;
}
