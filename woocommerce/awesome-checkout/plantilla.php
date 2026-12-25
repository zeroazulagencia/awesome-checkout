<?php
/** Página de pago a pantalla completa, sin el encabezado ni el pie del tema. */
defined( 'ABSPATH' ) || exit;
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<style>body.awesome-checkout-pagina { margin: 0; padding: 0; background: #fff; }</style>
	<?php wp_head(); ?>
</head>
<body <?php body_class( 'awesome-checkout-pagina' ); ?>>
	<div id="awesome-checkout"></div>
	<noscript><p style="padding:20px">Activa JavaScript para pagar.</p></noscript>
	<?php wp_footer(); ?>
</body>
</html>
