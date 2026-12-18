import { breakpointOf, at } from '../shared/breakpoint';
import { marginTopClass } from '../shared/margin-top';
import { getBorder, hasBorderRadius, toStyleObject } from '../shared/border';

export const ALIGNMENT_CLASSES = {
	top: 'flex flex-col justify-start',
	center: 'flex flex-col justify-center',
	bottom: 'flex flex-col justify-end',
};

const HEIGHT_CLASSES = {
	screen: 'h-screen',
	full: 'h-full',
};

/**
 * Classes Tailwind de la cellule.
 *
 * @param {Object} attributes Attributs du bloc.
 * @param {string} breakpoint Point de rupture de la grille parente (contexte
 *                            `ufo-blocks/breakpoint`), `md` par défaut.
 * @return {string} Classes séparées par une espace.
 */
export function getTailwindClasses( attributes, breakpoint ) {
	const {
		colSpan,
		colStart,
		colEnd,
		rowSpan,
		rowStart,
		rowEnd,
		minHeight,
		height,
		verticalAlignment,
		borderRadius,
		paddingX,
		paddingY,
		marginTop,
		backgroundImage,
		style,
	} = attributes;
	const bp = breakpointOf( breakpoint );

	return [
		'ufo-row',
		colSpan && at( bp, `col-span-${ colSpan }` ),
		colStart && at( bp, `col-start-${ colStart }` ),
		colEnd && at( bp, `col-end-${ colEnd }` ),
		rowSpan && `row-span-${ rowSpan }`,
		rowStart && `row-start-${ rowStart }`,
		rowEnd && `row-end-${ rowEnd }`,
		height && `h-${ height }`,
		HEIGHT_CLASSES[ minHeight ] ?? ( minHeight && `h-${ minHeight }` ),
		// L'ancien réglage borderRadius cède la place au rayon du panneau Bordure.
		borderRadius &&
			! hasBorderRadius( style?.border ) &&
			`rounded-${ borderRadius }`,
		paddingX && `px-${ paddingX }`,
		paddingY && `py-${ paddingY }`,
		marginTopClass( marginTop ),
		ALIGNMENT_CLASSES[ verticalAlignment ],
		backgroundImage?.url && 'bg-no-repeat',
		...getBorder( style?.border ).classes,
	]
		.filter( Boolean )
		.join( ' ' );
}

export function getBlockStyle( attributes ) {
	const { backgroundImage, backgroundSize, backgroundPosition, style } =
		attributes;
	const css = {
		// Bordures hors échelle Tailwind (voir src/shared/border.js).
		...toStyleObject( getBorder( style?.border ).styles ),
		...( backgroundImage?.url && {
			backgroundImage: `url(${ backgroundImage.url })`,
			backgroundSize: backgroundSize || 'cover',
			backgroundPosition: backgroundPosition || 'center center',
		} ),
	};

	return Object.keys( css ).length ? css : undefined;
}
