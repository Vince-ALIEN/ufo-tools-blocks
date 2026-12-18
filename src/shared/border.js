/**
 * Bordures natives de WordPress (panneau « Bordure » : épaisseur, style,
 * rayon) traduites en classes Tailwind.
 *
 * Les blocs déclarent dans block.json
 * `__experimentalSkipSerialization: [ "width", "style", "radius" ]` : WordPress
 * garde le panneau et l'enregistrement dans `style.border`, mais n'écrit plus
 * ces valeurs en style inline. getBorder() les traduit :
 *
 * - valeur exactement sur l'échelle Tailwind par défaut (2px → border-2,
 *   0.5rem → rounded-lg) ou préréglage de rayon aux noms Tailwind
 *   (var:preset|border-radius|lg → rounded-lg) : classe ;
 * - autre valeur (3px, 1em, préréglage du thème…) : gardée en style inline,
 *   pour que l'affichage des contenus existants ne change jamais.
 *
 * La couleur reste gérée par WordPress (classes has-*-border-color de la
 * palette, ou style inline pour une couleur libre).
 *
 * Portage PHP : ufo_tools_blocks_border() dans
 * includes/ufo-tools-blocks-classes.php (tests/js/classes-php.test.js compare
 * les deux).
 */

// Échelle Tailwind v4 par défaut, en pixels.
export const BORDER_WIDTHS = { 0: '-0', 1: '', 2: '-2', 4: '-4', 8: '-8' };
export const BORDER_STYLES = [
	'solid',
	'dashed',
	'dotted',
	'double',
	'hidden',
	'none',
];
export const RADII = {
	0: 'none',
	2: 'xs',
	4: 'sm',
	6: 'md',
	8: 'lg',
	12: 'xl',
	16: '2xl',
	24: '3xl',
	32: '4xl',
};
// rounded-full vaut calc(infinity * 1px) : WordPress l'écrit 9999px.
const FULL_RADIUS = 9999;

/**
 * Préréglages de rayon du panneau Bordure (theme.json border.radiusSizes,
 * ajoutés par includes/ufo-tools-blocks-radius-presets.php) : leur slug est le
 * nom Tailwind. `var:preset|border-radius|lg` donne rounded-lg.
 */
export const RADIUS_PRESETS = [
	'xs',
	'sm',
	'md',
	'lg',
	'xl',
	'2xl',
	'3xl',
	'4xl',
	'full',
];
const RADIUS_PRESET_PREFIX = 'var:preset|border-radius|';

/**
 * Nom Tailwind d'un rayon : préréglage aux noms Tailwind, ou longueur de
 * l'échelle par défaut. undefined sinon.
 *
 * @param {string|number} value Rayon enregistré.
 * @return {string|undefined} Nom (lg, full…).
 */
function radiusName( value ) {
	if (
		typeof value === 'string' &&
		value.startsWith( RADIUS_PRESET_PREFIX )
	) {
		const slug = value.slice( RADIUS_PRESET_PREFIX.length );
		return RADIUS_PRESETS.includes( slug ) ? slug : undefined;
	}
	const px = toPx( value );
	return px !== null && px >= FULL_RADIUS ? 'full' : RADII[ px ];
}

const SIDES = { top: 't', right: 'r', bottom: 'b', left: 'l' };
const CORNERS = {
	topLeft: [ 'tl', 'top-left' ],
	topRight: [ 'tr', 'top-right' ],
	bottomRight: [ 'br', 'bottom-right' ],
	bottomLeft: [ 'bl', 'bottom-left' ],
};

// Valeur acceptée en style inline : pas de « ; », « : », guillemets ni
// accolades, qui permettraient d'ajouter d'autres déclarations.
const SAFE_CSS_VALUE = /^[a-zA-Z0-9.%()\-, ]+$/;

const isSet = ( value ) =>
	value !== undefined && value !== null && value !== '';

const isObject = ( value ) =>
	value !== null && typeof value === 'object' && ! Array.isArray( value );

/**
 * Longueur en pixels (px, rem à 16px, ou nombre sans unité), sinon null.
 *
 * @param {string|number} value Valeur enregistrée par le panneau Bordure.
 * @return {number|null} Pixels.
 */
export function toPx( value ) {
	if ( typeof value === 'number' ) {
		return Number.isFinite( value ) && value >= 0 ? value : null;
	}
	if ( typeof value !== 'string' ) {
		return null;
	}
	const match = value.trim().match( /^(\d*\.?\d+)(px|rem)?$/ );
	if ( ! match ) {
		return null;
	}
	const amount = parseFloat( match[ 1 ] );
	return match[ 2 ] === 'rem' ? amount * 16 : amount;
}

/**
 * Valeur CSS d'une valeur enregistrée : `var:preset|border-radius|lg` devient
 * `var(--wp--preset--border-radius--lg)`, comme le fait WordPress.
 *
 * @param {string|number} value Valeur enregistrée.
 * @return {string|null} Valeur CSS, ou null si elle n'est pas sûre.
 */
export function cssValue( value ) {
	let css = String( value ).trim();
	if ( css.startsWith( 'var:' ) ) {
		css = `var(--wp--${ css.slice( 4 ).split( '|' ).join( '--' ) })`;
	}
	return SAFE_CSS_VALUE.test( css ) ? css : null;
}

/**
 * Le bloc a un rayon dans le panneau Bordure (il remplace alors l'ancien
 * attribut borderRadius, liste Tailwind).
 *
 * @param {Object} border style.border du bloc.
 * @return {boolean} Rayon renseigné.
 */
export function hasBorderRadius( border ) {
	const radius = isObject( border ) ? border.radius : undefined;
	if ( isObject( radius ) ) {
		return Object.keys( CORNERS ).some( ( corner ) =>
			isSet( radius[ corner ] )
		);
	}
	return isSet( radius );
}

/**
 * Classes Tailwind et styles inline restants d'un style.border.
 *
 * @param {Object} border style.border du bloc.
 * @return {{classes: string[], styles: Array<[string, string]>}} Classes, et
 *         déclarations CSS [ propriété, valeur ] hors échelle, dans l'ordre.
 */
export function getBorder( border ) {
	const classes = [];
	const styles = [];
	if ( ! isObject( border ) ) {
		return { classes, styles };
	}

	const inline = ( property, value ) => {
		const css = cssValue( value );
		if ( css !== null ) {
			styles.push( [ property, css ] );
		}
	};

	const width = ( value, side, property ) => {
		if ( ! isSet( value ) ) {
			return;
		}
		const suffix = BORDER_WIDTHS[ String( toPx( value ) ) ];
		if ( suffix === undefined ) {
			inline( property, value );
			return;
		}
		classes.push( `border${ side ? `-${ side }` : '' }${ suffix }` );
	};

	const style = ( value, property ) => {
		if ( ! isSet( value ) ) {
			return;
		}
		if ( BORDER_STYLES.includes( value ) ) {
			classes.push( `border-${ value }` );
		} else {
			inline( property, value );
		}
	};

	const sides = Object.keys( SIDES ).filter( ( side ) =>
		isObject( border[ side ] )
	);

	if ( ! sides.length ) {
		width( border.width, '', 'border-width' );
		style( border.style, 'border-style' );
	} else {
		sides.forEach( ( side ) =>
			width(
				border[ side ].width,
				SIDES[ side ],
				`border-${ side }-width`
			)
		);
		// Tailwind n'a qu'une classe de style pour les quatre côtés : elle ne
		// sert que si tous les côtés réglés ont le même style.
		const sideStyles = sides.map( ( side ) => border[ side ].style );
		const shared = sideStyles[ 0 ];
		if (
			isSet( shared ) &&
			BORDER_STYLES.includes( shared ) &&
			sideStyles.every( ( value ) => value === shared )
		) {
			classes.push( `border-${ shared }` );
		} else {
			sides.forEach( ( side ) => {
				if ( isSet( border[ side ].style ) ) {
					inline( `border-${ side }-style`, border[ side ].style );
				}
			} );
		}
	}

	const radius = ( value, corner, property ) => {
		if ( ! isSet( value ) ) {
			return;
		}
		const name = radiusName( value );
		if ( name === undefined ) {
			inline( property, value );
			return;
		}
		classes.push( `rounded${ corner ? `-${ corner }` : '' }-${ name }` );
	};

	if ( isObject( border.radius ) ) {
		Object.entries( CORNERS ).forEach( ( [ key, [ corner, css ] ] ) =>
			radius( border.radius[ key ], corner, `border-${ css }-radius` )
		);
	} else {
		radius( border.radius, '', 'border-radius' );
	}

	return { classes, styles };
}

/**
 * Déclarations [ propriété, valeur ] en objet style React.
 *
 * @param {Array<[string, string]>} styles Déclarations CSS.
 * @return {Object} Style React (propriétés en camelCase).
 */
export function toStyleObject( styles ) {
	return Object.fromEntries(
		styles.map( ( [ property, value ] ) => [
			property.replace( /-([a-z])/g, ( m, letter ) =>
				letter.toUpperCase()
			),
			value,
		] )
	);
}

/**
 * Supports du bloc tels qu'avant la 1.4.0, sans __experimentalSkipSerialization
 * des bordures : pour les entrées deprecated, dont le HTML enregistré contient
 * les bordures en style inline.
 *
 * @param {Object} supports supports du block.json.
 * @return {Object} Copie sans le saut de sérialisation des bordures.
 */
export function withInlineBorder( supports ) {
	const { __experimentalSkipSerialization: skipped, ...border } =
		supports.__experimentalBorder || {};
	return { ...supports, __experimentalBorder: border };
}
