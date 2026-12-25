<?php
/**
 * Plugin Name:       Awesome Checkout
 * Description:       Reemplaza la página de pago de WooCommerce por un checkout colombiano de una sola página. Al desactivarlo vuelve el checkout normal.
 * Version:           1.0.0
 * Requires at least: 6.6
 * Requires PHP:      7.4
 * Requires Plugins:  woocommerce
 * Text Domain:       awesome-checkout
 *
 * Carrito, impuestos, cupones, envíos y pedidos los sigue manejando WooCommerce por su Store API.
 * Este plugin solo cambia la pantalla.
 *
 * Filtros para tu functions.php:
 *   awesome_checkout_pagos     medios que se muestran
 *   awesome_checkout_dias      días hábiles por tarifa: [ 'flat_rate:1' => [ 2, 4 ] ]
 *   awesome_checkout_opciones  nombre, volver, origen, modo, documento...
 *   awesome_checkout_activo    false para usar el checkout normal
 */

defined( 'ABSPATH' ) || exit;

const AWCO_VERSION   = '1.0.0';
const AWCO_DOCUMENTO = 'awesome-checkout/documento';

// Compatible con el almacenamiento moderno de pedidos (HPOS) y con los bloques
add_action( 'before_woocommerce_init', function () {
	if ( class_exists( \Automattic\WooCommerce\Utilities\FeaturesUtil::class ) ) {
		\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
		\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'cart_checkout_blocks', __FILE__, true );
	}
} );

/** El documento queda guardado en el pedido y se ve en el administrador y en los correos. */
add_action( 'woocommerce_init', function () {
	if ( function_exists( 'woocommerce_register_additional_checkout_field' ) ) {
		woocommerce_register_additional_checkout_field( array(
			'id'       => AWCO_DOCUMENTO,
			'label'    => 'Documento de identidad',
			'location' => 'order',
			'type'     => 'text',
			'required' => false,
		) );
	}
} );

/**
 * Medios de pago que caben en este checkout: los que no piden datos en la página,
 * porque llevan a su propia pasarela o se pagan al recibir. Los que dibujan su formulario
 * (tarjeta incrustada) necesitan el checkout normal.
 */
function awco_pagos() {
	$pagos = array();
	foreach ( WC()->payment_gateways()->get_available_payment_gateways() as $id => $medio ) {
		if ( $medio->has_fields ) {
			continue;
		}
		$pagos[] = array(
			'id'         => $id,
			'nombre'     => wp_strip_all_tags( $medio->get_title() ),
			'porque'     => wp_strip_all_tags( $medio->get_description() ),
			'formulario' => 'cod' === $id ? 'entrega' : '',
		);
	}
	return array_values( apply_filters( 'awesome_checkout_pagos', $pagos ) );
}

/** ¿Esta visita debe ver Awesome Checkout? Si algo no encaja, WooCommerce sigue como siempre. */
function awco_activo() {
	static $activo = null;
	if ( null !== $activo ) {
		return $activo;
	}
	$activo = function_exists( 'is_checkout' ) && is_checkout()
		&& ! is_wc_endpoint_url() // "pedido recibido" y "pagar pedido" quedan igual
		&& WC()->cart && ! WC()->cart->is_empty()
		&& ( is_user_logged_in() || ! WC()->checkout()->is_registration_required() )
		&& in_array( 'CO', array_keys( WC()->countries->get_allowed_countries() ), true )
		&& awco_pagos();
	$activo = (bool) apply_filters( 'awesome_checkout_activo', $activo );
	return $activo;
}

/** Mínimo para envío gratis en Colombia, tomado de tus zonas de envío. 0 si no hay. */
function awco_gratis_desde() {
	$zona = WC_Shipping_Zones::get_zone_matching_package( array( 'destination' => array( 'country' => 'CO', 'state' => '', 'postcode' => '' ) ) );
	foreach ( $zona->get_shipping_methods( true ) as $metodo ) {
		if ( 'free_shipping' === $metodo->id && in_array( $metodo->requires, array( 'min_amount', 'either' ), true ) ) {
			return (float) $metodo->min_amount;
		}
	}
	return 0;
}

add_action( 'template_redirect', function () {
	if ( awco_activo() ) {
		nocache_headers(); // cada persona recibe su propio permiso (nonce)
	}
} );

add_filter( 'template_include', function ( $plantilla ) {
	return awco_activo() ? __DIR__ . '/plantilla.php' : $plantilla;
}, 99 );

add_action( 'wp_enqueue_scripts', function () {
	if ( ! awco_activo() ) {
		return;
	}
	$url = plugins_url( 'assets/', __FILE__ );
	wp_enqueue_style( 'awesome-checkout', $url . 'awesome-checkout.css', array(), AWCO_VERSION );
	wp_enqueue_script( 'awesome-checkout', $url . 'awesome-checkout.global.js', array(), AWCO_VERSION, true );

	$opciones = apply_filters( 'awesome_checkout_opciones', array(
		'nombre' => get_bloginfo( 'name' ),
		'volver' => wc_get_page_permalink( 'shop' ),
	) );
	$tienda = array(
		'raiz'         => rest_url( 'wc/store/v1/' ),
		'nonce'        => wp_create_nonce( 'wc_store_api' ),
		'pagos'        => awco_pagos(),
		'dias'         => (object) apply_filters( 'awesome_checkout_dias', array() ),
		'gratisDesde'  => awco_gratis_desde(),
		'conImpuestos' => WC()->cart->display_prices_including_tax(),
		'documento'    => function_exists( 'woocommerce_register_additional_checkout_field' ) ? AWCO_DOCUMENTO : '',
	);
	wp_add_inline_script( 'awesome-checkout', sprintf(
		'AwesomeCheckout.montarCheckout(document.getElementById("awesome-checkout"),Object.assign(%s,{tienda:AwesomeCheckout.tiendaWoo(%s)}));',
		wp_json_encode( $opciones, JSON_HEX_TAG | JSON_HEX_AMP ),
		wp_json_encode( $tienda, JSON_HEX_TAG | JSON_HEX_AMP )
	) );
}, 99 );

/** Pedido recibido: borra del navegador lo que se guardó mientras escribía. */
add_action( 'woocommerce_thankyou', function () {
	$opciones = apply_filters( 'awesome_checkout_opciones', array() );
	printf( '<script>try{localStorage.removeItem(%s)}catch(e){}</script>', wp_json_encode( $opciones['llave'] ?? 'awesome-checkout', JSON_HEX_TAG ) );
} );
