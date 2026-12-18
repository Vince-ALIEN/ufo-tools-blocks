import { __, sprintf } from '@wordpress/i18n';
import {
	InspectorControls,
	BlockControls,
	BlockVerticalAlignmentToolbar,
} from '@wordpress/block-editor';
import { RangeControl, ToggleControl } from '@wordpress/components';
import {
	ToggleGroupControl,
	ToggleGroupControlOption,
} from '../shared/wp-components';
import { BREAKPOINTS, breakpointOf } from '../shared/breakpoint';
import {
	UfoToolsPanel,
	PanelItem,
	SpacingRangeControl,
	HeightSelectControl,
	BorderRadiusControl,
	LEGACY_RADIUS_HELP,
	BackgroundPanel,
	MediaControl,
	MIN_HEIGHT_OPTIONS,
	getAttributeDefaults,
} from '../shared/controls';
import BorderHint from '../shared/border-hint';
import metadata from './block.json';

// « Réinitialiser » désactive les lignes de hauteur égale, comme à l'insertion
// (variations.js) ; block.json garde true pour les grilles déjà enregistrées.
const DEFAULTS = { ...getAttributeDefaults( metadata ), equalRows: false };

const GRID_KEYS = [
	'columnsCount',
	'breakpoint',
	'rowsCount',
	'gap',
	'equalRows',
	'reverseMobile',
];
const DIMENSION_KEYS = [ 'minHeight', 'isBoxed', 'paddingX', 'paddingY' ];

// Largeurs des points de rupture par défaut de Tailwind.
const BREAKPOINT_WIDTHS = {
	sm: '640 px',
	md: '768 px',
	lg: '1024 px',
	xl: '1280 px',
};

const GRID_MIN_HEIGHT_OPTIONS = [
	...MIN_HEIGHT_OPTIONS,
	{ label: __( '100 %', 'ufo-tools-blocks' ), value: 'h-full' },
	{ label: __( 'Écran (100vh)', 'ufo-tools-blocks' ), value: 'screen' },
];

export default function Inspector( {
	attributes,
	setAttributes,
	setColumnsCount,
	setVerticalAlignment,
} ) {
	const {
		columnsCount,
		breakpoint,
		rowsCount,
		gap,
		verticalAlignment,
		reverseMobile,
		equalRows,
		minHeight,
		borderRadius,
		isBoxed,
		backgroundVideo,
		paddingX,
		paddingY,
	} = attributes;

	const itemProps = { attributes, defaults: DEFAULTS, setAttributes };

	return (
		<>
			<BlockControls>
				<BlockVerticalAlignmentToolbar
					onChange={ setVerticalAlignment }
					value={ verticalAlignment }
				/>
			</BlockControls>

			<InspectorControls>
				<UfoToolsPanel
					label={ __( 'Grille', 'ufo-tools-blocks' ) }
					defaults={ DEFAULTS }
					keys={ GRID_KEYS }
					setAttributes={ setAttributes }
				>
					<PanelItem
						{ ...itemProps }
						label={ __( 'Colonnes', 'ufo-tools-blocks' ) }
						keys={ [ 'columnsCount' ] }
						isShownByDefault
					>
						<RangeControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __( 'Colonnes', 'ufo-tools-blocks' ) }
							value={ columnsCount }
							onChange={ ( value ) =>
								setColumnsCount(
									value ?? DEFAULTS.columnsCount
								)
							}
							min={ 1 }
							max={ 6 }
						/>
					</PanelItem>

					<PanelItem
						{ ...itemProps }
						label={ __(
							'Colonnes à partir de',
							'ufo-tools-blocks'
						) }
						keys={ [ 'breakpoint' ] }
						isShownByDefault
					>
						<ToggleGroupControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __(
								'Colonnes à partir de',
								'ufo-tools-blocks'
							) }
							value={ breakpointOf( breakpoint ) }
							onChange={ ( value ) =>
								setAttributes( { breakpoint: value } )
							}
							help={
								breakpointOf( breakpoint ) === 'none'
									? __(
											"Les colonnes s'affichent à toutes les largeurs, mobile compris.",
											'ufo-tools-blocks'
										)
									: sprintf(
											/* translators: %s: largeur d'écran, par exemple « 768 px ». */
											__(
												"Les colonnes s'affichent à partir de %s de large. En dessous, les cellules s'empilent.",
												'ufo-tools-blocks'
											),
											BREAKPOINT_WIDTHS[
												breakpointOf( breakpoint )
											]
										)
							}
							isBlock
						>
							{ BREAKPOINTS.map( ( value ) => (
								<ToggleGroupControlOption
									key={ value }
									value={ value }
									label={
										value === 'none'
											? __(
													'Toujours',
													'ufo-tools-blocks'
												)
											: value
									}
								/>
							) ) }
						</ToggleGroupControl>
					</PanelItem>

					<PanelItem
						{ ...itemProps }
						label={ __( 'Espacement', 'ufo-tools-blocks' ) }
						keys={ [ 'gap' ] }
						isShownByDefault
					>
						<SpacingRangeControl
							label={ __(
								'Espacement entre les cellules',
								'ufo-tools-blocks'
							) }
							value={ gap }
							max={ 8 }
							step={ 1 }
							onChange={ ( value ) =>
								setAttributes( { gap: value } )
							}
						/>
					</PanelItem>

					<PanelItem
						{ ...itemProps }
						label={ __( 'Lignes', 'ufo-tools-blocks' ) }
						keys={ [ 'rowsCount' ] }
					>
						<RangeControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __( 'Lignes', 'ufo-tools-blocks' ) }
							value={ rowsCount }
							onChange={ ( value ) =>
								setAttributes( { rowsCount: value ?? 0 } )
							}
							min={ 0 }
							max={ 6 }
							help={
								rowsCount
									? __(
											'Nombre de lignes fixe.',
											'ufo-tools-blocks'
										)
									: __(
											'0 : autant de lignes que nécessaire.',
											'ufo-tools-blocks'
										)
							}
						/>
					</PanelItem>

					<PanelItem
						{ ...itemProps }
						label={ __(
							'Lignes de hauteur égale',
							'ufo-tools-blocks'
						) }
						keys={ [ 'equalRows' ] }
						isShownByDefault
					>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Lignes de hauteur égale',
								'ufo-tools-blocks'
							) }
							checked={ equalRows }
							onChange={ () =>
								setAttributes( { equalRows: ! equalRows } )
							}
						/>
					</PanelItem>

					<PanelItem
						{ ...itemProps }
						label={ __(
							'Inverser sur mobile',
							'ufo-tools-blocks'
						) }
						keys={ [ 'reverseMobile' ] }
						isShownByDefault
					>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								"Inverser l'ordre sur mobile",
								'ufo-tools-blocks'
							) }
							checked={ reverseMobile }
							onChange={ () =>
								setAttributes( {
									reverseMobile: ! reverseMobile,
								} )
							}
						/>
					</PanelItem>
				</UfoToolsPanel>

				<UfoToolsPanel
					label={ __( 'Dimensions (Tailwind)', 'ufo-tools-blocks' ) }
					defaults={ DEFAULTS }
					keys={ DIMENSION_KEYS }
					setAttributes={ setAttributes }
				>
					<PanelItem
						{ ...itemProps }
						label={ __( 'Hauteur', 'ufo-tools-blocks' ) }
						keys={ [ 'minHeight' ] }
						isShownByDefault
					>
						<HeightSelectControl
							label={ __( 'Hauteur', 'ufo-tools-blocks' ) }
							value={ minHeight }
							options={ GRID_MIN_HEIGHT_OPTIONS }
							onChange={ ( value ) =>
								setAttributes( { minHeight: value } )
							}
						/>
					</PanelItem>

					<PanelItem
						{ ...itemProps }
						label={ __( 'Conteneur centré', 'ufo-tools-blocks' ) }
						keys={ [ 'isBoxed' ] }
						isShownByDefault
					>
						<ToggleControl
							__nextHasNoMarginBottom
							label={ __(
								'Conteneur centré (max-w-content)',
								'ufo-tools-blocks'
							) }
							checked={ isBoxed }
							onChange={ () =>
								setAttributes( { isBoxed: ! isBoxed } )
							}
						/>
					</PanelItem>

					<PanelItem
						{ ...itemProps }
						label={ __( 'Marges internes', 'ufo-tools-blocks' ) }
						keys={ [ 'paddingX', 'paddingY' ] }
						isShownByDefault
					>
						<SpacingRangeControl
							label={ __(
								'Marge interne horizontale',
								'ufo-tools-blocks'
							) }
							value={ paddingX }
							onChange={ ( value ) =>
								setAttributes( { paddingX: value } )
							}
						/>
						<SpacingRangeControl
							label={ __(
								'Marge interne verticale',
								'ufo-tools-blocks'
							) }
							value={ paddingY }
							onChange={ ( value ) =>
								setAttributes( { paddingY: value } )
							}
						/>
					</PanelItem>
				</UfoToolsPanel>
			</InspectorControls>

			<InspectorControls group="styles">
				<BackgroundPanel
					attributes={ attributes }
					setAttributes={ setAttributes }
					defaults={ DEFAULTS }
					extraKeys={ [ 'backgroundVideo' ] }
				>
					<PanelItem
						{ ...itemProps }
						label={ __( 'Vidéo', 'ufo-tools-blocks' ) }
						keys={ [ 'backgroundVideo' ] }
					>
						<MediaControl
							label={ __( 'Vidéo', 'ufo-tools-blocks' ) }
							media={ backgroundVideo }
							allowedTypes={ [ 'video' ] }
							onSelect={ ( media ) =>
								setAttributes( {
									backgroundVideo: {
										url: media.url,
										id: media.id,
									},
								} )
							}
							onRemove={ () =>
								setAttributes( {
									backgroundVideo: DEFAULTS.backgroundVideo,
								} )
							}
						/>
					</PanelItem>
				</BackgroundPanel>

				{ /* Ancien réglage, remplacé par Bordure › Rayon : visible seulement
				   s'il est encore utilisé. */ }
				{ borderRadius && (
					<UfoToolsPanel
						label={ __( 'Arrondi (Tailwind)', 'ufo-tools-blocks' ) }
						defaults={ DEFAULTS }
						keys={ [ 'borderRadius' ] }
						setAttributes={ setAttributes }
					>
						<PanelItem
							{ ...itemProps }
							label={ __(
								'Arrondi des coins',
								'ufo-tools-blocks'
							) }
							keys={ [ 'borderRadius' ] }
							isShownByDefault
						>
							<BorderRadiusControl
								value={ borderRadius }
								onChange={ ( value ) =>
									setAttributes( { borderRadius: value } )
								}
								help={ LEGACY_RADIUS_HELP }
							/>
						</PanelItem>
					</UfoToolsPanel>
				) }
			</InspectorControls>

			<BorderHint border={ attributes.style?.border } />
		</>
	);
}
