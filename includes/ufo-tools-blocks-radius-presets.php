<?php
/**
 * Préréglages de rayon aux noms Tailwind pour le panneau Bordure natif.
 *
 * Ajoute à theme.json (couche du thème) border.radiusSizes : xs, sm, md, lg,
 * xl, 2xl, 3xl, 4xl, full. Le contrôle « Rayon » passe alors d'un préréglage à
 * l'autre, et la valeur enregistrée (var:preset|border-radius|lg) devient la
 * classe rounded-lg sur ufo-grid et ufo-row (src/shared/border.js,
 * ufo_tools_blocks_border()). Les autres blocs utilisent les préréglages comme
 * tout préréglage WordPress (variable --wp--preset--border-radius--…).
 *
 * Valeurs : jeton Tailwind du thème (--radius-lg…) s'il est défini, sinon
 * valeur Tailwind par défaut. Rien n'est ajouté si le thème déclare déjà ses
 * propres radiusSizes. Désactivable :
 *     add_filter( 'ufo_tools_blocks/radius_presets', '__return_false' );
 *
 * WordPress 6.9 et plus (border.radiusSizes) ; ignoré par les versions
 * antérieures.
 *
 * @package ufo-tools-blocks
 */

defined( 'ABSPATH' ) || exit;

/**
 * Préréglages de rayon Tailwind, au format de theme.json.
 *
 * @return array[]
 */
function ufo_tools_blocks_radius_sizes() {
	$sizes = array(
		'xs'  => '0.125rem',
		'sm'  => '0.25rem',
		'md'  => '0.375rem',
		'lg'  => '0.5rem',
		'xl'  => '0.75rem',
		'2xl' => '1rem',
		'3xl' => '1.5rem',
		'4xl' => '2rem',
	);

	$presets = array();
	foreach ( $sizes as $slug => $size ) {
		$presets[] = array(
			/* translators: %s: nom Tailwind du rayon (lg, 2xl…). */
			'name' => sprintf( __( 'Arrondi %s', 'ufo-tools-blocks' ), $slug ),
			'slug' => $slug,
			'size' => 'var(--radius-' . $slug . ', ' . $size . ')',
		);
	}
	$presets[] = array(
		'name' => __( 'Arrondi full (rond)', 'ufo-tools-blocks' ),
		'slug' => 'full',
		'size' => '9999px',
	);

	return $presets;
}

/**
 * Ajoute les préréglages à la couche thème de theme.json, sauf si le thème a
 * les siens.
 *
 * @param WP_Theme_JSON_Data $theme_json Données theme.json du thème.
 * @return WP_Theme_JSON_Data
 */
function ufo_tools_blocks_add_radius_presets( $theme_json ) {
	if ( ! apply_filters( 'ufo_tools_blocks/radius_presets', true ) ) {
		return $theme_json;
	}
	$data = $theme_json->get_data();
	if ( ! empty( $data['settings']['border']['radiusSizes'] ) ) {
		return $theme_json;
	}

	return $theme_json->update_with(
		array(
			'version'  => 3,
			'settings' => array(
				'border' => array(
					'radiusSizes' => ufo_tools_blocks_radius_sizes(),
				),
			),
		)
	);
}
add_filter( 'wp_theme_json_data_theme', 'ufo_tools_blocks_add_radius_presets' );
