/**
 * Compile tailwind/ufo-tools-blocks-editor.css en
 * build/ufo-tools-blocks-editor.css (CSS Tailwind de l'éditeur de blocs).
 *
 * Appelé par webpack.config.js après chaque compilation (build et start :
 * build/ est vidé par wp-scripts au lancement, et les classes sont lues dans
 * build/**.js, qui doit déjà être écrit). Utilisable seul :
 *
 *     node scripts/build-editor-css.js
 */
const fs = require( 'fs' );
const path = require( 'path' );
const postcss = require( 'postcss' );
const tailwind = require( '@tailwindcss/postcss' );

const ROOT = path.resolve( __dirname, '..' );
const INPUT = path.join( ROOT, 'tailwind', 'ufo-tools-blocks-editor.css' );
const OUTPUT = path.join( ROOT, 'build', 'ufo-tools-blocks-editor.css' );

/**
 * @param {Object}  options        Options.
 * @param {boolean} options.minify Minifier (build de production).
 * @return {Promise<number>} Taille du CSS écrit, en octets.
 */
async function buildEditorCss( { minify = true } = {} ) {
	const result = await postcss( [
		tailwind( {
			base: path.join( ROOT, 'tailwind' ),
			optimize: minify ? { minify: true } : false,
		} ),
	] ).process( fs.readFileSync( INPUT, 'utf8' ), { from: INPUT } );

	fs.mkdirSync( path.dirname( OUTPUT ), { recursive: true } );
	fs.writeFileSync( OUTPUT, result.css );
	return result.css.length;
}

module.exports = { buildEditorCss, OUTPUT };

if ( require.main === module ) {
	buildEditorCss()
		.then( ( size ) =>
			// eslint-disable-next-line no-console
			console.log(
				`${ path.relative( ROOT, OUTPUT ) } : ${ size } octets`
			)
		)
		.catch( ( error ) => {
			// eslint-disable-next-line no-console
			console.error( error );
			process.exit( 1 );
		} );
}
