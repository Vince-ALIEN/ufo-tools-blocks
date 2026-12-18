import { __, sprintf } from '@wordpress/i18n';
import { InspectorControls } from '@wordpress/block-editor';
import { getBorder } from './border';

// La barre latérale ne charge pas le CSS d'édition des blocs (canvas) : styles
// inline. Le panneau Bordure est une grille : l'encart en prend toute la largeur.
const HINT_STYLE = {
	gridColumn: '1 / -1',
	margin: 0,
	fontSize: '12px',
	lineHeight: 1.5,
	color: '#757575',
};
const CODE_STYLE = { wordBreak: 'break-word', fontSize: '11px' };
const LINE_STYLE = { margin: '0 0 4px' };

/**
 * Encart du panneau Bordure natif : classes Tailwind produites par les
 * réglages, et valeurs hors échelle gardées en style inline (voir
 * src/shared/border.js).
 *
 * @param {Object} props        Propriétés du composant.
 * @param {Object} props.border style.border du bloc.
 * @return {Element|null} L'encart, ou rien sans bordure.
 */
export default function BorderHint( { border } ) {
	const { classes, styles } = getBorder( border );
	if ( ! classes.length && ! styles.length ) {
		return null;
	}

	return (
		<InspectorControls group="border">
			<div className="ufo-border-hint" style={ HINT_STYLE }>
				{ classes.length > 0 && (
					<p style={ LINE_STYLE }>
						{ __( 'Classes Tailwind :', 'ufo-tools-blocks' ) }{ ' ' }
						<code style={ CODE_STYLE }>
							{ classes.join( ' ' ) }
						</code>
					</p>
				) }
				{ styles.length > 0 && (
					<p style={ LINE_STYLE }>
						{ sprintf(
							/* translators: %s: déclarations CSS, par exemple « border-width: 3px ». */
							__(
								'Hors échelle Tailwind, appliqué en style inline : %s. Échelle : épaisseur 0, 1, 2, 4 ou 8 px ; rayon : choisir un préréglage (xs à 4xl, full) plutôt qu’une valeur personnalisée.',
								'ufo-tools-blocks'
							),
							styles
								.map(
									( [ property, value ] ) =>
										`${ property }: ${ value }`
								)
								.join( ', ' )
						) }
					</p>
				) }
			</div>
		</InspectorControls>
	);
}
