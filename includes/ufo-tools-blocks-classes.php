<?php
/**
 * Classes Tailwind des blocs rendus côté serveur.
 *
 * Portage PHP des fonctions de src/ufo-grid/shared.js, src/ufo-row/shared.js
 * et de l'alignement de ufo-buttons-group : l'éditeur (JS) et le site (PHP)
 * doivent produire exactement les mêmes classes. tests/js/classes-php.test.js
 * compare les deux sorties sur toutes les valeurs de l'inspecteur : modifier
 * les deux côtés ensemble.
 *
 * Fonctions pures, sans WordPress (testables avec php seul).
 *
 * @package ufo-tools-blocks
 */

defined( 'ABSPATH' ) || exit;

/**
 * Valeur « vraie » au sens de JavaScript : '0' est vrai (contrairement à PHP),
 * '', 0, null et false sont faux.
 *
 * @param mixed $value Valeur d'attribut.
 * @return bool
 */
function ufo_tools_blocks_truthy( $value ) {
	return ! ( null === $value || false === $value || '' === $value || 0 === $value || 0.0 === $value );
}

/**
 * Valeur d'attribut convertie en texte comme dans un template literal JS.
 *
 * @param mixed $value Valeur d'attribut (chaîne ou nombre).
 * @return string
 */
function ufo_tools_blocks_class_value( $value ) {
	if ( is_bool( $value ) ) {
		return $value ? 'true' : 'false';
	}
	return is_scalar( $value ) ? (string) $value : '';
}

/**
 * Liste de classes : valeurs fausses retirées, séparées par une espace.
 *
 * @param array $classes Classes (ou false).
 * @return string
 */
function ufo_tools_blocks_class_list( array $classes ) {
	return implode( ' ', array_filter( $classes, 'ufo_tools_blocks_truthy' ) );
}

/**
 * L'attribut existe (équivalent de `!== undefined`).
 *
 * @param array  $attributes Attributs du bloc.
 * @param string $key        Nom de l'attribut.
 * @return bool
 */
function ufo_tools_blocks_has( array $attributes, $key ) {
	return array_key_exists( $key, $attributes ) && null !== $attributes[ $key ];
}

/**
 * URL d'une image ou vidéo de fond (attribut objet { url, id }).
 *
 * @param mixed $media Attribut backgroundImage / backgroundVideo.
 * @return string
 */
function ufo_tools_blocks_media_url( $media ) {
	return is_array( $media ) && isset( $media['url'] ) && is_string( $media['url'] ) ? $media['url'] : '';
}

/**
 * Point de rupture de la grille (breakpointOf de src/shared/breakpoint.js) :
 * none, sm, md, lg ou xl, md pour toute autre valeur.
 *
 * @param mixed $value Attribut breakpoint de ufo-grid, ou contexte de ufo-row.
 * @return string
 */
function ufo_tools_blocks_breakpoint( $value ) {
	return in_array( $value, array( 'none', 'sm', 'md', 'lg', 'xl' ), true ) ? $value : 'md';
}

/**
 * Classe active à partir du point de rupture (at() de src/shared/breakpoint.js).
 *
 * @param string $breakpoint Résultat de ufo_tools_blocks_breakpoint().
 * @param string $class_name Classe sans préfixe.
 * @return string lg:grid-cols-2, ou grid-cols-2 pour none.
 */
function ufo_tools_blocks_at( $breakpoint, $class_name ) {
	return 'none' === $breakpoint ? $class_name : $breakpoint . ':' . $class_name;
}

/**
 * La valeur est renseignée (ni null, ni chaîne vide ; 0 compte).
 *
 * @param mixed $value Valeur.
 * @return bool
 */
function ufo_tools_blocks_is_set( $value ) {
	return null !== $value && '' !== $value;
}

/**
 * Longueur en pixels (toPx de src/shared/border.js) : px, rem à 16px ou
 * nombre sans unité, sinon null.
 *
 * @param mixed $value Valeur enregistrée par le panneau Bordure.
 * @return float|null
 */
function ufo_tools_blocks_to_px( $value ) {
	if ( is_int( $value ) || is_float( $value ) ) {
		return is_finite( (float) $value ) && $value >= 0 ? (float) $value : null;
	}
	if ( ! is_string( $value ) || ! preg_match( '/^(\d*\.?\d+)(px|rem)?$/', trim( $value ), $match ) ) {
		return null;
	}
	$amount = (float) $match[1];
	return isset( $match[2] ) && 'rem' === $match[2] ? $amount * 16 : $amount;
}

/**
 * Clé de tableau d'un nombre de pixels, comme String( px ) en JS (2.0 → « 2 »,
 * 0.5 → « 0.5 »).
 *
 * @param float|null $px Pixels.
 * @return string
 */
function ufo_tools_blocks_px_key( $px ) {
	if ( null === $px ) {
		return 'null';
	}
	return floor( $px ) === $px ? (string) (int) $px : (string) $px;
}

/**
 * Valeur CSS sûre (cssValue de src/shared/border.js) : préréglage
 * « var:preset|a|b » converti en var(--wp--preset--a--b), null si la valeur
 * contient autre chose que des caractères de longueur ou de var().
 *
 * @param mixed $value Valeur enregistrée.
 * @return string|null
 */
function ufo_tools_blocks_css_value( $value ) {
	$css = trim( ufo_tools_blocks_class_value( $value ) );
	if ( 0 === strpos( $css, 'var:' ) ) {
		$css = 'var(--wp--' . implode( '--', explode( '|', substr( $css, 4 ) ) ) . ')';
	}
	return preg_match( '/^[a-zA-Z0-9.%()\-, ]+$/', $css ) ? $css : null;
}

/**
 * Le bloc a un rayon dans le panneau Bordure (hasBorderRadius).
 *
 * @param array $attributes Attributs du bloc.
 * @return bool
 */
function ufo_tools_blocks_has_border_radius( array $attributes ) {
	$radius = $attributes['style']['border']['radius'] ?? null;
	if ( is_array( $radius ) ) {
		foreach ( array( 'topLeft', 'topRight', 'bottomRight', 'bottomLeft' ) as $corner ) {
			if ( ufo_tools_blocks_is_set( $radius[ $corner ] ?? null ) ) {
				return true;
			}
		}
		return false;
	}
	return ufo_tools_blocks_is_set( $radius );
}

/**
 * Préréglages de rayon aux noms Tailwind (RADIUS_PRESETS de
 * src/shared/border.js), slugs de theme.json border.radiusSizes.
 *
 * @return string[]
 */
function ufo_tools_blocks_radius_presets() {
	return array( 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', 'full' );
}

/**
 * Nom Tailwind d'un rayon (radiusName de src/shared/border.js) : préréglage
 * « var:preset|border-radius|lg », ou longueur de l'échelle par défaut.
 *
 * @param mixed $value Rayon enregistré.
 * @param array $radii Pixels => nom Tailwind.
 * @return string|null
 */
function ufo_tools_blocks_radius_name( $value, array $radii ) {
	$prefix = 'var:preset|border-radius|';
	if ( is_string( $value ) && 0 === strpos( $value, $prefix ) ) {
		$slug = substr( $value, strlen( $prefix ) );
		return in_array( $slug, ufo_tools_blocks_radius_presets(), true ) ? $slug : null;
	}
	$px = ufo_tools_blocks_to_px( $value );
	if ( null !== $px && $px >= 9999 ) {
		return 'full';
	}
	return $radii[ ufo_tools_blocks_px_key( $px ) ] ?? null;
}

/**
 * Bordures du panneau natif en classes Tailwind (getBorder de
 * src/shared/border.js) : valeurs de l'échelle Tailwind en classes, les autres
 * en style inline.
 *
 * @param array $attributes Attributs du bloc (lit style.border).
 * @return array { classes: string[], styles: array<array{0: string, 1: string}> }
 */
function ufo_tools_blocks_border( array $attributes ) {
	$out    = array(
		'classes' => array(),
		'styles'  => array(),
	);
	$border = $attributes['style']['border'] ?? null;
	if ( ! is_array( $border ) ) {
		return $out;
	}

	$widths     = array(
		'0' => '-0',
		'1' => '',
		'2' => '-2',
		'4' => '-4',
		'8' => '-8',
	);
	$styles     = array( 'solid', 'dashed', 'dotted', 'double', 'hidden', 'none' );
	$radii      = array(
		'0'  => 'none',
		'2'  => 'xs',
		'4'  => 'sm',
		'6'  => 'md',
		'8'  => 'lg',
		'12' => 'xl',
		'16' => '2xl',
		'24' => '3xl',
		'32' => '4xl',
	);
	$side_names = array(
		'top'    => 't',
		'right'  => 'r',
		'bottom' => 'b',
		'left'   => 'l',
	);
	$corners    = array(
		'topLeft'     => array( 'tl', 'top-left' ),
		'topRight'    => array( 'tr', 'top-right' ),
		'bottomRight' => array( 'br', 'bottom-right' ),
		'bottomLeft'  => array( 'bl', 'bottom-left' ),
	);

	$inline = static function ( $property, $value ) use ( &$out ) {
		$css = ufo_tools_blocks_css_value( $value );
		if ( null !== $css ) {
			$out['styles'][] = array( $property, $css );
		}
	};

	$width = static function ( $value, $side, $property ) use ( &$out, $widths, $inline ) {
		if ( ! ufo_tools_blocks_is_set( $value ) ) {
			return;
		}
		$key = ufo_tools_blocks_px_key( ufo_tools_blocks_to_px( $value ) );
		if ( ! array_key_exists( $key, $widths ) ) {
			$inline( $property, $value );
			return;
		}
		$out['classes'][] = 'border' . ( '' !== $side ? '-' . $side : '' ) . $widths[ $key ];
	};

	$sides = array();
	foreach ( array_keys( $side_names ) as $side ) {
		if ( isset( $border[ $side ] ) && is_array( $border[ $side ] ) ) {
			$sides[] = $side;
		}
	}

	if ( ! $sides ) {
		$width( $border['width'] ?? null, '', 'border-width' );
		$style = $border['style'] ?? null;
		if ( ufo_tools_blocks_is_set( $style ) ) {
			if ( in_array( $style, $styles, true ) ) {
				$out['classes'][] = 'border-' . $style;
			} else {
				$inline( 'border-style', $style );
			}
		}
	} else {
		foreach ( $sides as $side ) {
			$width( $border[ $side ]['width'] ?? null, $side_names[ $side ], 'border-' . $side . '-width' );
		}
		$side_styles = array();
		foreach ( $sides as $side ) {
			$side_styles[] = $border[ $side ]['style'] ?? null;
		}
		$shared = $side_styles[0];
		$same   = true;
		foreach ( $side_styles as $side_style ) {
			$same = $same && $side_style === $shared;
		}
		if ( $same && ufo_tools_blocks_is_set( $shared ) && in_array( $shared, $styles, true ) ) {
			$out['classes'][] = 'border-' . $shared;
		} else {
			foreach ( $sides as $side ) {
				$value = $border[ $side ]['style'] ?? null;
				if ( ufo_tools_blocks_is_set( $value ) ) {
					$inline( 'border-' . $side . '-style', $value );
				}
			}
		}
	}

	$radius = static function ( $value, $corner, $property ) use ( &$out, $radii, $inline ) {
		if ( ! ufo_tools_blocks_is_set( $value ) ) {
			return;
		}
		$name = ufo_tools_blocks_radius_name( $value, $radii );
		if ( null === $name ) {
			$inline( $property, $value );
			return;
		}
		$out['classes'][] = 'rounded' . ( '' !== $corner ? '-' . $corner : '' ) . '-' . $name;
	};

	$value = $border['radius'] ?? null;
	if ( is_array( $value ) ) {
		foreach ( $corners as $key => $corner ) {
			$radius( $value[ $key ] ?? null, $corner[0], 'border-' . $corner[1] . '-radius' );
		}
	} else {
		$radius( $value, '', 'border-radius' );
	}

	return $out;
}

/**
 * Styles inline restants des bordures (valeurs hors échelle Tailwind), au
 * format de l'attribut style : « propriété:valeur;… ».
 *
 * @param array $attributes Attributs du bloc.
 * @return string
 */
function ufo_tools_blocks_border_style( array $attributes ) {
	$declarations = array();
	foreach ( ufo_tools_blocks_border( $attributes )['styles'] as $style ) {
		$declarations[] = $style[0] . ':' . $style[1];
	}
	return implode( ';', $declarations );
}

/**
 * ufo-grid : classes de l'enveloppe (getWrapperClasses).
 *
 * @param array $attributes Attributs du bloc.
 * @return string
 */
function ufo_tools_blocks_grid_wrapper_classes( array $attributes ) {
	$min_height = $attributes['minHeight'] ?? null;
	$radius     = $attributes['borderRadius'] ?? null;
	$bp         = ufo_tools_blocks_breakpoint( $attributes['breakpoint'] ?? null );

	if ( 'screen' === $min_height ) {
		$height = 'none' === $bp ? 'h-screen' : $bp . ':h-screen h-full';
	} else {
		$height = 'h-full' === $min_height ? 'h-full' : false;
	}

	return ufo_tools_blocks_class_list(
		array(
			'relative',
			'ufo-grid-wrapper',
			$height,
			ufo_tools_blocks_truthy( $radius ) && ! ufo_tools_blocks_has_border_radius( $attributes ) ? 'rounded-' . ufo_tools_blocks_class_value( $radius ) : false,
			'' !== ufo_tools_blocks_media_url( $attributes['backgroundImage'] ?? null ) ? 'bg-no-repeat' : false,
			ufo_tools_blocks_has( $attributes, 'paddingX' ) ? 'px-' . ufo_tools_blocks_class_value( $attributes['paddingX'] ) : false,
			ufo_tools_blocks_has( $attributes, 'paddingY' ) ? 'py-' . ufo_tools_blocks_class_value( $attributes['paddingY'] ) : false,
			...ufo_tools_blocks_border( $attributes )['classes'],
		)
	);
}

/**
 * ufo-grid : classes de la grille intérieure (getInnerClasses).
 *
 * @param array $attributes Attributs du bloc.
 * @return string
 */
function ufo_tools_blocks_grid_inner_classes( array $attributes ) {
	$alignments = array(
		'top'    => 'items-start',
		'center' => 'items-center',
		'bottom' => 'items-end',
	);
	$heights    = array(
		'h-full' => 'h-full',
	);

	$reverse    = ufo_tools_blocks_truthy( $attributes['reverseMobile'] ?? null );
	$rows       = $attributes['rowsCount'] ?? null;
	$alignment  = $attributes['verticalAlignment'] ?? null;
	$min_height = $attributes['minHeight'] ?? null;
	$bp         = ufo_tools_blocks_breakpoint( $attributes['breakpoint'] ?? null );
	$always     = 'none' === $bp;
	$reverse    = $reverse && ! $always;
	$equal_rows = ufo_tools_blocks_truthy( $attributes['equalRows'] ?? null );
	$columns    = ufo_tools_blocks_has( $attributes, 'columnsCount' );

	if ( 'screen' === $min_height ) {
		$height = 'h-full';
	} elseif ( is_string( $min_height ) && isset( $heights[ $min_height ] ) ) {
		$height = $heights[ $min_height ];
	} else {
		$height = ufo_tools_blocks_truthy( $min_height ) ? 'h-' . ufo_tools_blocks_class_value( $min_height ) : false;
	}

	return ufo_tools_blocks_class_list(
		array(
			$reverse ? ufo_tools_blocks_at( $bp, 'grid' ) : 'grid',
			$always && $columns ? false : 'grid-cols-1',
			$equal_rows ? ufo_tools_blocks_at( $bp, 'auto-rows-fr' ) : false,
			$always && $equal_rows ? false : 'auto-rows-auto',
			ufo_tools_blocks_has( $attributes, 'gap' ) ? 'gap-' . ufo_tools_blocks_class_value( $attributes['gap'] ) : false,
			$columns ? ufo_tools_blocks_at( $bp, 'grid-cols-' . ufo_tools_blocks_class_value( $attributes['columnsCount'] ) ) : false,
			ufo_tools_blocks_truthy( $rows ) ? 'grid-rows-' . ufo_tools_blocks_class_value( $rows ) : false,
			is_string( $alignment ) && isset( $alignments[ $alignment ] ) ? $alignments[ $alignment ] : false,
			$reverse ? 'flex flex-col-reverse' : false,
			$height,
			ufo_tools_blocks_truthy( $attributes['isBoxed'] ?? null ) ? 'max-w-content mx-auto w-full' : false,
		)
	);
}

/**
 * Marge haute de ufo-row et core/image (marginTopClass de
 * src/ufo-row/shared.js), à toutes les largeurs : mt-N, ou -mt-N (décalage
 * vers le haut) pour une valeur négative.
 *
 * @param mixed $value Attribut marge haute ("-16" … "16", pairs).
 * @return string Classe, ou chaîne vide sans marge.
 */
function ufo_tools_blocks_margin_top_class( $value ) {
	$amount = is_scalar( $value ) ? (int) $value : 0;
	if ( 0 === $amount ) {
		return '';
	}
	return $amount > 0 ? 'mt-' . $amount : '-mt-' . ( -$amount );
}

/**
 * ufo-row : classes de la cellule (getTailwindClasses).
 *
 * @param array $attributes Attributs du bloc.
 * @param mixed $breakpoint Point de rupture de la grille parente (contexte
 *                          ufo-blocks/breakpoint), md par défaut.
 * @return string
 */
function ufo_tools_blocks_row_classes( array $attributes, $breakpoint = null ) {
	$bp         = ufo_tools_blocks_breakpoint( $breakpoint );
	$alignments = array(
		'top'    => 'flex flex-col justify-start',
		'center' => 'flex flex-col justify-center',
		'bottom' => 'flex flex-col justify-end',
	);
	$heights    = array(
		'screen' => 'h-screen',
		'full'   => 'h-full',
	);
	$prefixed   = array(
		'colSpan'      => ufo_tools_blocks_at( $bp, 'col-span-' ),
		'colStart'     => ufo_tools_blocks_at( $bp, 'col-start-' ),
		'colEnd'       => ufo_tools_blocks_at( $bp, 'col-end-' ),
		'rowSpan'      => 'row-span-',
		'rowStart'     => 'row-start-',
		'rowEnd'       => 'row-end-',
		'height'       => 'h-',
		'minHeight'    => null,
		'borderRadius' => 'rounded-',
		'paddingX'     => 'px-',
		'paddingY'     => 'py-',
	);

	// L'ancien attribut borderRadius (liste Tailwind) cède la place au rayon
	// du panneau Bordure dès que celui-ci est renseigné.
	if ( ufo_tools_blocks_has_border_radius( $attributes ) ) {
		unset( $prefixed['borderRadius'] );
	}

	$classes = array( 'ufo-row' );
	foreach ( $prefixed as $key => $prefix ) {
		$value = $attributes[ $key ] ?? null;
		if ( 'minHeight' === $key ) {
			if ( is_string( $value ) && isset( $heights[ $value ] ) ) {
				$classes[] = $heights[ $value ];
			} elseif ( ufo_tools_blocks_truthy( $value ) ) {
				$classes[] = 'h-' . ufo_tools_blocks_class_value( $value );
			}
			continue;
		}
		if ( ufo_tools_blocks_truthy( $value ) ) {
			$classes[] = $prefix . ufo_tools_blocks_class_value( $value );
		}
	}

	$margin_top = ufo_tools_blocks_margin_top_class( $attributes['marginTop'] ?? null );
	if ( '' !== $margin_top ) {
		$classes[] = $margin_top;
	}

	$alignment = $attributes['verticalAlignment'] ?? null;
	if ( is_string( $alignment ) && isset( $alignments[ $alignment ] ) ) {
		$classes[] = $alignments[ $alignment ];
	}
	if ( '' !== ufo_tools_blocks_media_url( $attributes['backgroundImage'] ?? null ) ) {
		$classes[] = 'bg-no-repeat';
	}

	return ufo_tools_blocks_class_list( array_merge( $classes, ufo_tools_blocks_border( $attributes )['classes'] ) );
}

/**
 * ufo-buttons-group : classes du conteneur flex.
 *
 * Colonne en mobile (alignement via items-*), ligne à partir de lg (via
 * justify-*).
 *
 * @param array $attributes Attributs du bloc.
 * @return string
 */
function ufo_tools_blocks_buttons_group_classes( array $attributes ) {
	$alignments = array(
		'left'   => 'items-start lg:justify-start',
		'center' => 'items-center lg:justify-center',
	);
	$alignment  = $attributes['buttonAlignment'] ?? null;

	return 'flex flex-col lg:flex-row lg:flex-nowrap lg:items-stretch p-4 gap-2 '
		. ( is_string( $alignment ) && isset( $alignments[ $alignment ] ) ? $alignments[ $alignment ] : 'items-end lg:justify-end' );
}
