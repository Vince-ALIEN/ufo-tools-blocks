const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );
const TerserPlugin = require( 'terser-webpack-plugin' );
const CopyPlugin = require( 'copy-webpack-plugin' );
const { buildEditorCss } = require( './scripts/build-editor-css' );

const defaultEntryPoints = defaultConfig.entry();

module.exports = {
	...defaultConfig,
	entry: {
		...defaultEntryPoints,
		// Réglages ajoutés aux blocs core (chargé dans l'éditeur par
		// includes/ufo-tools-blocks-extensions.php).
		'extensions/image-margin-top': './src/extensions/image-margin-top.js',
	},
	plugins: [
		...defaultConfig.plugins,
		// CSS Tailwind de l'éditeur (tailwind/ufo-tools-blocks-editor.css) :
		// après l'écriture de build/, dont il lit les classes.
		{
			apply( compiler ) {
				compiler.hooks.afterEmit.tapPromise( 'UfoEditorTailwind', () =>
					buildEditorCss( {
						minify: compiler.options.mode === 'production',
					} )
				);
			},
		},
		// Guide pour les assistants IA, servi par GET ufo-tools-blocks/v1/guide :
		// build/ est dans le zip de release, docs/ non.
		new CopyPlugin( {
			patterns: [
				{ from: 'docs/blocs-pour-ia.md', to: 'blocs-pour-ia.md' },
				// Sources Tailwind importées par le thème : ses chemins
				// (../build/…) valent depuis tailwind/ comme depuis build/.
				{ from: 'tailwind/ufo-tools-blocks.css', to: 'tailwind.css' },
			],
		} ),
	],
	optimization: {
		...defaultConfig.optimization,
		minimizer: [
			new TerserPlugin( {
				terserOptions: {
					compress: {
						drop_console: true,
						drop_debugger: true,
						pure_funcs: [
							'console.info',
							'console.debug',
							'console.warn',
						],
					},
					mangle: {
						reserved: [ 'wp', 'jQuery', '$', 'React', 'ReactDOM' ],
					},
					format: {
						comments: false,
					},
				},
				extractComments: false,
				parallel: true,
			} ),
		],
	},
};
