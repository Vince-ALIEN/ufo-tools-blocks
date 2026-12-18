# Changelog

Tous les changements notables de ce projet seront documentés dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/),
et ce projet adhère au [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.4.0] - 2026-12-18

### Added
- **Editor Tailwind CSS** (`build/ufo-tools-blocks-editor.css`, source `tailwind/ufo-tools-blocks-editor.css`): compiled at every build and watch rebuild (`afterEmit` hook in `webpack.config.js`, `scripts/build-editor-css.js`) from the same sources as `build/tailwind.css` (scan of `build/` and safelist, imported, not copied). Loaded only in the block editor (`enqueue_block_assets` in admin), never on the site nor on other admin pages: the editor preview no longer depends on the CSS the theme injects into the editor. No preflight and no automatic source detection. `max-w-content` uses WordPress' content size (`--wp--style--global--content-size`). Themes that already provide these classes to the editor can turn it off: `add_filter( 'ufo_tools_blocks/load_editor_css', '__return_false' );`. New dev dependencies: `tailwindcss` and `@tailwindcss/postcss` 4.2.2.
- **Border radius presets with Tailwind names** (`includes/ufo-tools-blocks-radius-presets.php`): the plugin adds `border.radiusSizes` to the theme layer of theme.json (WordPress 6.9+): `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl`, `full`, valued `var(--radius-lg, 0.5rem)`… (the theme's Tailwind token if defined, else Tailwind's default). The native "Radius" control then steps through these presets, and on `ufo-grid` / `ufo-row` a preset becomes the matching class (`var:preset|border-radius|lg` → `rounded-lg`, per corner too). Other blocks use them like any WordPress preset. Not added when the theme declares its own `radiusSizes`; can be turned off: `add_filter( 'ufo_tools_blocks/radius_presets', '__return_false' );`.
- `ufo-grid`, `ufo-row`: the native "Border" panel now shows the resulting Tailwind classes and the values kept inline.

### Changed
- `ufo-grid`, `ufo-row`: **width, style and radius of the native "Border" panel are rendered as Tailwind classes** (`__experimentalSkipSerialization: ["width", "style", "radius"]`, `src/shared/border.js` and its PHP port `ufo_tools_blocks_border()`). A value exactly on Tailwind's default scale becomes a class: width 0/1/2/4/8 px → `border-0`, `border`, `border-2`, `border-4`, `border-8` (per side: `border-t-2`…); style → `border-dashed`…; radius 0/2/4/6/8/12/16/24/32 px or 9999px → `rounded-none` … `rounded-4xl`, `rounded-full` (per corner: `rounded-tl-lg`…). Any other value (3px, 1em, theme preset…) stays inline, so **existing content renders exactly as before**. Border color is unchanged (WordPress palette classes). Values that could add CSS declarations are dropped. Safelist extended accordingly.
- `ufo-grid`, `ufo-row`: the "Arrondi (Tailwind)" panel (`borderRadius` attribute) duplicated the native radius, which won when both were set. The native radius now replaces it as soon as it is set; the panel only shows for content that still uses it.

Grids and cells saved in 1.0.8 and before, whose HTML holds the borders inline, stay valid: their `deprecated` entries keep inline border serialization (`withInlineBorder()`).

## [1.3.0] - 2026-12-01

### Added
- `ufo-grid`: `breakpoint` setting ("Colonnes à partir de": `Toujours` (`none`), `sm`, `md`, `lg`, `xl`; default `md`). Below it, cells stack; from it, the grid shows its columns. `none` keeps the columns at every width, mobile included (unprefixed classes; "reverse on mobile" then has no effect). It sets the prefix of `grid-cols-N`, `auto-rows-fr` (equal rows), `grid` (reverse on mobile) and `h-screen` (screen height), and is passed to the `ufo-row` cells (context `ufo-blocks/breakpoint`) for their `col-span` / `col-start` / `col-end`. The editor's column guides follow it.
- `ufo-row`: "Marge haute" setting (`marginTop`, -16 to 16 by 2, in "Dimensions (Tailwind)"), replacing `mt-*` / `-mt-*` typed in "Additional CSS class". At every width: `mt-N`, or `-mt-N` (upward offset) for a negative value.
- `core/image`: the same "Marge haute" setting (`ufoMarginTop` attribute, "Dimensions (Tailwind)" panel). The class is added when the block is rendered (`render_block_core/image` filter): the image's saved HTML does not change, so it stays valid without the plugin and simply loses its margin.
- **`build/tailwind.css`** (source `tailwind/ufo-tools-blocks.css`): the plugin now ships its Tailwind sources (`@source` scanning `build/`, and the `@source inline(...)` safelist, with the `{sm,md,lg,xl}:` and unprefixed variants needed by `breakpoint`). It also safelists `mt-*` and `-mt-*` (0 to 16 by 2, unprefixed only), also used typed in "Additional CSS class" (e.g. `-mt-8` on a `ufo-grid` overlapping the previous section): they were in each theme's own safelist. **Prefixed variants (`lg:-mt-8`) are no longer safelisted**: replace them with the unprefixed class or the setting. Themes replace the lines copied from the README with one `@import "../../../plugins/ufo-tools-blocks/build/tailwind.css";` and only need to recompile their CSS after a plugin update. **Themes that keep the old lines miss the new variants**: grids set to another breakpoint than `md` stay on one column.

Content saved without the attribute keeps `md`: its front-end output is unchanged.

## [1.2.0] - 2026-11-26

### Added
- **`ufo-time-line` and `ufo-time-line-item`** (vertical timeline), taken over from the `ufo-blocks` plugin with the same block names and markup. Like the other blocks, they are rendered on the server (`render.php`): saved content only holds the block comments and the inner blocks; the step `date` and `title` move from the HTML (`<time>`, `<h3>`) to the block comment.
- Timelines saved by `ufo-blocks` are recognised by `deprecated.js` (frozen copy of its `save()`), displayed as saved and migrated on the next save in the editor. Checked on a local copy: the 3 timelines of the existing page render identically with `ufo-blocks` and with this plugin, and the old and migrated markup of `tests/fixtures/time-line.html` render identically.
- **`ufo-heading-group`** (tag paragraph above a section heading, with color, spacing, alignment and anchor supports), also taken over from `ufo-blocks` and rendered on the server. Groups saved by `ufo-blocks` are recognised by `deprecated.js`, displayed as saved and migrated on the next save, with their settings; old and migrated markup of `tests/fixtures/heading-group.html` render identically.
- Icons ChartBar, ChartNoAxesCombined, Flame, Lightbulb and Target, and the digits `Digit0` … `Digit9` (custom icons drawn as SVG `<text>`, defined in `src/shared/custom-icons.json`, same markup as in `ufo-blocks`), all used by `ufo-blocks` content and available to every block with an icon.
- `/check` accepts the old `ufo-blocks` timeline and heading group HTML (warning) like the other formerly static blocks.
- CI workflow `Contrôles` on every push to `main` and every pull request: tests and style, audit of shipped dependencies, PHPCS security sniffs, PHP 7.4 compatibility, gitleaks on the whole history, Plugin Check on the release zip contents.

### Changed
- `ufo-grid`: "Lignes de hauteur égale" (`equalRows`) is no longer on for a new grid. The editor writes `equalRows: false` on insertion (every layout except the mosaic, whose large cell spans two rows), on conversion from `core/columns` and on "Tout réinitialiser". The `block.json` default stays `true`, so grids already saved without the attribute keep their equal rows: saved content and front-end output are unchanged.

### Fixed
- Editor only: grid cells without their own background were white (`#fff`), and `ufo-heading-group`, `ufo-icon` and `ufo-buttons-group` turned white when selected. On a dark section with white text, the content became unreadable. Grid cells no longer get any editor background (dashed outline only), the selected state is a light tint of the text color, and the cell outline is derived from the text color (`color-mix(in srgb, currentcolor …, transparent)`), so both stay readable on light and dark backgrounds. Front-end output unchanged.
- `ufo-button`: the `not-prose` class is back on the link (it was in `ufo-blocks`). In a Tailwind Typography `.prose` content, the theme's link rule (`.prose :where(a)`, same specificity, later in the CSS) replaced the button text color (white for `is-style-primary` / `is-style-secondary`), weight and underline.
- `ufo-button`: the screen-reader text ("(nouvel onglet)", custom screen-reader text) was visible in themes that don't define WordPress' `screen-reader-text` class, which is the case for Tailwind themes. It now also has Tailwind's `sr-only` class.

## [1.1.1] - 2026-11-23

### Added
- `POST ufo-tools-blocks/v1/check` accepts an optional `post_type` (destination content type, must exist): blocks not used in that type are reported as errors. By default, posts use neither `ufo-grid` nor `ufo-row` (layout is for pages). Sites can change the rule with the `ufo_tools_blocks_check_disallowed_blocks` filter (`$blocks`, `$post_type`). Without `post_type`, the check is unchanged.
- The AI guide (`docs/blocs-pour-ia.md`) documents the page / post rule.

Saved markup and front-end output are unchanged.

## [1.1.0] - 2026-11-23

### Changed
- **Server-side rendering for every block.** `ufo-grid`, `ufo-row`, `ufo-buttons-group`, `ufo-faq`, `ufo-faq-item` and `ufo-tab` get a `render.php`: saved content now only holds the block comments (attributes) and the inner blocks, so it can no longer show "This block contains unexpected or invalid content", whoever writes it (editor, import, copy-paste, AI assistant), and a later class change no longer requires a `deprecated` entry.
- Content saved by 1.0.8 and earlier is untouched: its front-end output is identical (it is displayed as saved) and the editor recognises it through a frozen copy of the 1.0.8 `save()` in each `deprecated.js`, then saves it in the new format. Checked on a local copy: 6 posts / 92 `ufo-blocks` blocks valid in the editor, front-end HTML identical before and after the update, and identical between the old and the migrated markup.
- `ufo-faq-item`: the question is stored in the block comment (`question` attribute) instead of the HTML (`.faq-question`). The JSON-LD FAQPage is built by `ufo-faq/render.php` (the `render_block` filter is removed).
- Block descriptions rewritten in French, for their use.
- Items saved in a format older than 1.0.8 (button groups from ufo-blocks < 1.6.0, FAQ items ≤ 1.0.4) still look as before; once re-saved in the editor they take the current style, as they already did.

### Added
- `example` in every `block.json` (inserter preview, and a valid model in `/wp/v2/block-types`).
- `GET /wp-json/ufo-tools-blocks/v1/guide` (usage guide for AI assistants, `docs/blocs-pour-ia.md`, copied into `build/`) and `POST /wp-json/ufo-tools-blocks/v1/check` (checks block markup without saving it). Both require `edit_posts`; `check` is limited to 1 MB and 40 nesting levels, and details at most 200 errors and 200 warnings (`error_count`, `warning_count` and `truncated` give the totals).
- `scripts/check-rendering.php` (`wp eval-file`): front-end output of every content using `ufo-blocks/*`, to compare before / after an update.
- Tests: legacy content fixtures and their migrated version, JS/PHP class equivalence, `block.json` examples.

### Security
- Background image URL, size and position (block comment attributes) are sanitized before going into the inline style: no way out of `url(…)` and no extra CSS declaration.

## [1.0.8] - 2026-11-14

### Changed
- Editor: the experimental WordPress components (`ToolsPanel`, `ToolsPanelItem`, `ToggleGroupControl`, `AlignmentMatrixControl`, `BlockVariationPicker`) are loaded through `src/shared/wp-components.js`, which uses the stable name when the site's WordPress provides it and falls back to the `__experimental` name otherwise.
- Editor: the icon pickers (`ufo-button`, `ufo-icon`, `ufo-title`), the media picker and the background position matrix are named groups for screen readers (visual label plus `role="group"` / `aria-label`); their label previously pointed to no field.
- Editor placeholders use the ellipsis character (`…`) instead of three dots.
- Build tooling: `@wordpress/scripts` 32 → 37. Unit tests stay on Jest (`wp-scripts test-unit-jest`). No high or critical `npm audit` alert remains, none in shipped code.
- Source code follows the WordPress coding standards (JS and CSS), enforced by `npm run check:style` in `npm test` and therefore in the release workflow.

The front-end output is unchanged: CSS, `render.php`, `block.json` and `ufo-tabs/view.js` are identical to 1.0.7, and the saved markup of the static blocks is unchanged (snapshot tests).

## [1.0.7] - 2026-11-14

### Security
- `ufo-icon`: the icon size is clamped to 12–120 px on render, the range of the editor control.
- Release workflow split into two jobs: `build` runs `npm ci`, the tests and the build with a read-only token; `publish` alone gets `contents: write` and runs no code from the repository.

### Added
- `uninstall.php`: deletes the cached GitHub release data on uninstall. Site content is left untouched.
- `LICENSE.txt` (GPL v2 text); the plugin header's `License URI` points to it on gnu.org.

### Changed
- `package.json`: only `clsx` and `lucide-react`, bundled into `build/`, stay in `dependencies`; the `@wordpress/*` packages (loaded from WordPress core) and build tools move to `devDependencies`. The built files are unchanged.

### Removed
- `src/ufo-button/icon-svgs.php`: unused leftover, neither loaded nor shipped.

## [1.0.6] - 2026-11-14

### Security
- Updater: forcing a fresh GitHub check (`force-check`) now requires `current_user_can( 'update_plugins' )`. The previous `is_admin()` test is also true on `admin-ajax.php` for visitors who are not logged in.
- Updater: the release link returned by the GitHub API (`html_url`) is only used if it points to this repository; otherwise the repository's releases page is linked.
- The `render.php` files of `ufo-button`, `ufo-icon`, `ufo-tabs` and `ufo-title`, and the generated icon helper, exit when called directly (`ABSPATH` guard): a direct request no longer triggers a PHP error that could reveal server paths.

## [1.0.5] - 2026-11-14

### Security
- `ufo-faq`: the JSON-LD `FAQPage` is encoded with `JSON_HEX_TAG | JSON_HEX_AMP`. The schema name, description and subject come from the block comment, which kses does not filter: a contributor could close the `<script>` tag and inject a script (stored XSS). The three fields also go through `sanitize_text_field()`.

### Fixed
- `ufo-faq` JSON-LD: answers nested in other blocks (group, list, columns…) were dropped; all inner blocks are now read at any depth. HTML entities are decoded (`&amp;` → `&`) and paragraphs are separated by a space.
- `ufo-faq` JSON-LD: the partial schema written by `save()` (no `mainEntity`, invalid for search engines) is always removed, including when the FAQ has no complete question/answer or the schema is disabled.
- `ufo-title`: no fatal error if the icon helper is missing (`function_exists` check, as in `ufo-button`).
- Plugin header: "Gutemberg" typo. `composer.json`: support URLs point to the actual repository.

### Changed
- `ufo-faq-item` and `ufo-tabs`: borders use `border-slate-200` instead of `border-gray-200`. Existing FAQ items stay valid (`deprecated` entry) and switch to slate on their next save.

### Added
- `ufo-tabs` block (with `ufo-tab` children): underlined tabs. Tab titles are edited directly in the tab bar, the `+` button adds a tab. Front end: ARIA tabs pattern (`tablist` / `tab` / `tabpanel`), arrow keys, Home/End, and the tab containing the URL anchor opens on load. The first tab is open without JavaScript too.
- Tests: `save()` snapshots and `deprecated` migrations (Jest), Tailwind safelist coverage, FAQ schema filter (PHP). `npm test` runs them, and the release workflow runs it before building.

## [1.0.4] - 2026-11-13

### Fixed
- `ufo-button` without a URL: the front end no longer emits `href="#"` (a fake link, focusable, that jumped to the top of the page on Enter). As in core/button, the `<a>` is rendered without `href`, so it is neither focusable nor announced as a link; `target`, `rel` and the automatic "(nouvel onglet)" text are only emitted with a URL, and `cursor-pointer` only when there is a destination. A warning in the block inspector points out the missing link.
- `ufo-button` without an accessible name (empty label and empty screen-reader text, e.g. an icon only) is no longer rendered on the front end: a link without a name fails WCAG 2.4.4 / 4.1.2. A warning in the block inspector explains what to fill in.
- `ufo-button` editor: the block is edited in a `<div>` instead of a `<button>`. Firefox handles a `contenteditable` (RichText) inside a `<button>` badly (caret placement, Space key). Editor only, the front end is unchanged.

### Removed
- `ufo-button`: the **Tertiary** block style (`is-style-tertiary`) published in 1.0.3. Sites updated to 1.0.3 get 1.0.4 like the others; a button saved with that style keeps its `is-style-tertiary` class but the style is no longer offered in the editor.

## [1.0.3] - 2026-11-10

Published on GitHub, then reverted in `main`: its only change is removed in 1.0.4.

### Added
- `ufo-button`: third block style **Tertiary** (`is-style-tertiary`), next to Primary and Secondary. The plugin only registers the style; the theme gives it its look.

## [1.0.2] - 2026-11-10

### Changed
- `ufo-button` can now be inserted on its own, anywhere a block is allowed (`parent` removed from `block.json`). Until now it was only offered inside a `ufo-buttons-group`. The group still accepts it and remains the way to align several buttons on one line; a standalone button is an `inline-flex` link that takes the width of its content, or the full width with the "Pleine largeur" toggle. Server-rendered block (`save()` returns `null`): existing buttons and groups are unchanged.

## [1.0.1] - 2026-11-09

### Changed
- **`ufo-grid` / `ufo-row` editor rebuilt on the model of core Columns / Column** (Gutenberg 24.2). Editor only: `save()` is unchanged, existing content stays valid.
  - An empty grid shows a layout picker (100, 50/50, 33/66, 66/33, 33/33/33, 25/50/25, 4 × 25, and a "Mosaïque" layout with one large cell over two rows).
  - Raising the column count adds cells until the first row is full; lowering it deletes nothing. "Ajouter une cellule" button in the grid toolbar.
  - Settings grouped in ToolsPanels with reset and optional items (« ⋮ » menu): Grille, Dimensions (Tailwind), Image et vidéo de fond, Arrondi (Tailwind). Sliders with pixel values for gap and padding, image preview with Replace / Remove, position matrix, size toggle.
  - Vertical alignment set on the grid is applied to its cells; aligning one cell clears the grid alignment (same as core Columns).
  - Grid easy to reach from a cell: clickable "Grille X col · gap Y" badge and "Modifier la grille" button in the cell settings.
  - Cells: "+" appender when empty, drop before/after a cell, screen-reader position ("ufo Row (1 sur 4)"), width slider limited to the grid column count (block context `ufo-blocks/columnsCount`).
  - Transforms between core Columns and ufo Grid, both ways (column widths in % ↔ `col-span`).

### Fixed
- `ufo-title` block icon: Lucide `Heading` with the same treatment as the other blocks (#EB9188 on #F6F6F7) instead of the plain black Dashicon.
- `ufo-icon` block icon: the Lucide logo (not in lucide-react, drawn from the lucide-icons/lucide `logo.svg`, ISC) with the same treatment, instead of the black star.
- `ufo-grid` editor: the column guides never showed (wrong selector, `--ufo-cols` never set); they now follow the real column and gap widths.
- `ufo-grid` editor stylesheet changed the label style of every block's inspector and the icon color of every block card.
- Editor-only padding, borders and minimum height no longer distort the grid and cells: the editor shows the front-end layout.
- `ufo-grid` editor: the grid could hardly be seen or selected, its cells covering it entirely. In the editor only, the grid now has a light purple background, a purple outline (solid when selected), an always visible « Grille X col · gap Y » label and its own space (32 px top, 12 px bottom, left and right); clicking that space or the label selects the grid. Cells show as white cards with a grey outline. Column guides sit under the cells. The front end is unchanged.

## [1.0.0] - 2026-10-23

First release of **Ufo Tools Blocks**, successor of Ufo Blocks 1.8.0 (new repository, versioning restarts at 1.0.0). The entries below 1.0.0 are the history of Ufo Blocks.

### Changed
- **Plugin renamed `ufo-tools-blocks`** (folder, main file `ufo-tools-blocks.php`, text domain, GitHub repository `Vince-ALIEN/ufo-tools-blocks`, release asset `ufo-tools-blocks.zip`, PHP prefixes `ufo_tools_blocks_` / `Ufo_Tools_Blocks_Updater`, updater filter `ufo_tools_blocks_updater_enabled`). Block names (`ufo-blocks/*`), the `ufo-blocks` editor category and the CSS classes are unchanged, so existing content stays valid.
  - Migration: install and activate Ufo Tools Blocks, which deactivates Ufo Blocks; then delete Ufo Blocks. Sites on Ufo Blocks 1.8.0 are not offered this version as an update (different slug and asset). While Ufo Blocks is still active, Ufo Tools Blocks loads nothing and shows an admin notice.
  - Themes: update the Tailwind `@source` paths to `plugins/ufo-tools-blocks/src`.

### Removed
- Blocks `ufo-bento`, `ufo-time` and `ufo-logo-slider`, moved to their own plugins **ufo-tools-bento**, **ufo-tools-time** and **ufo-tools-logo-slider**. Block names (`ufo-blocks/ufo-bento`, `ufo-blocks/ufo-time`, `ufo-blocks/logo-slider`), attributes and markup are unchanged: activate the matching plugin before switching to Ufo Tools Blocks and existing content keeps working. These plugins register the « UFO Blocks » editor category when Ufo Tools Blocks is not active.

## [1.8.0] - 2026-10-16

### Added
- Block `ufo-logo-slider` (`ufo-blocks/logo-slider`): infinite CSS-only logo marquee with light, dark and card variants, adjustable speed, direction, logo height and spacing. Server-rendered (`save()` returns `null`). The block name keeps its historical `logo-slider` form (no `ufo-` prefix) so that pages already using it keep working.
  - Fixed compared to the version previously deployed outside this repository:
    - The front-end stylesheet was never built (`block.json` pointed to a missing `style-style.css`): the logos did not scroll. It is now imported from `index.js` and served as `style-index.css`.
    - Logos are rendered with `wp_get_attachment_image()` from their attachment ID: current URL whatever the domain, `srcset`/`sizes`, dimensions. The stored URL is only a fallback for deleted media.
    - Seamless loop: the copy now starts exactly at half the track width (missing gap after the last logo made the loop jump).
    - Animation, keyframes and classes prefixed `ufo-ls-` to avoid clashing with a theme `marquee` utility.
    - Accessibility: the animation also pauses when a link receives keyboard focus; with `prefers-reduced-motion` the logos are shown as a static, wrapped row without the duplicate set.
    - `cursor-pointer` only on linked logos.
    - Editor: styles targeted a non-existent class (`wp-block-ufo-blocks-ufo-logo-slider`); logos can be reordered; actions use WordPress `Button` components.
- Block `ufo-bento`: latest pages, posts or projects (`realisation` post type) in a bento grid, optionally filtered by category (`page_category`, `category`, `type_realisation`). Server-rendered; designed for 2 items (one row) or 5 (two rows), now also laid out correctly for 1, 3 and 4. Card background and bottom gradient color chosen in the block settings from the `theme.json` palette (new `backgroundColor` attribute, a palette slug, default `tertiary`); only colors with at least 4.5:1 contrast against the white text are offered, and an unknown or too light slug falls back to `tertiary`. Category badges and the focus outline use `primary`, the arrow `secondary`. Block name and attributes unchanged from the version previously deployed outside this repository.
  - Fixed compared to the version previously deployed outside this repository:
    - Security: `postType` limited to `page`, `post` and `realisation` (existing and publicly viewable), `postsToShow` clamped to 1–5, password-protected content excluded from the query.
    - Excerpts ended with a literal `&hellip;` (double escaping); block markup and shortcodes are stripped before trimming.
    - Posts without a featured image showed a broken image (`/src/img/base.webp` from the theme); no image by default now, a theme can provide one with the `ufo_bento_default_image_url` filter.
    - Editor: a global style set `height: 100%` on every image of the editor; the "Type de réalisation" category list never showed (`type-realisation` vs `realisation`); only existing content types are offered; `postsToShow` can be set; the preview is no longer interactive (links to the content could be followed from the editor).
    - Accessibility and contrast: the cards relied on classes from another theme (`bg-gradient-photo-card`, `text-cream`, `font-display`, `tracking-heading`) that were never generated, so the white text sat directly on the photo with no gradient, and on nothing at all without a featured image. Each card is now an `<article>` with a background and a bottom gradient in the chosen theme color. It has a single link (the title), stretched over the whole card, so the card is clickable without duplicate links. Categories are plain text instead of links hidden under the card link. A visible focus outline shows on the card. "Voir plus" is decorative and translatable, the arrow animation respects `prefers-reduced-motion`, and featured images are decorative (`alt=""`, the title is already the link text).
    - `md:grid-rows-2` only with more than 2 items (an empty row was added below a 2-item grid).
  - Removed compared to the version previously deployed outside this repository:
    - `register-block.php` (never loaded): event-date meta box and creation of default terms on `admin_init`. The `enableCustomDate` attribute is kept for compatibility but no longer displays anything (no content had an event date).
    - Empty `view.js` and SCSS boilerplate.

### Changed
- `ufo-faq-item`: the question uses `text-primary` instead of `text-violet` (a color most themes don't define), in the editor and on the front end.
- `ufo-time`: discreet default style — static `size-1` dot (no more `animate-ping`), `text-sm/6 text-slate-500` text. These default classes are dropped as soon as a text color or font size is chosen in the editor, so the `color` / `typography` supports still apply.

### Fixed
- **README / Tailwind v4 integration**: the `h-*` safelist now lists every height offered by `ufo-grid` and `ufo-row` (`120` and `150` were missing, `9/10` matched no option), so those heights no longer disappear from the production CSS. `row-end-*` aligned on the 1-7 values the row inspector actually offers.
- `ufo-grid`, `ufo-row`: "SM" border-radius label now reads 4px, the value of `rounded-sm` in Tailwind v4.
- `ufo-buttons-group`: groups saved before 1.6.0 showed "This block contains unexpected or invalid content" in the editor (1.6.0 changed the saved markup without a deprecation). The 1.5.x markup and the pre-1.5.0 markup are now declared as deprecated versions and migrated on the next save. Checked on a copy of a live site: 68 groups in 33 posts, all valid again.

### Notes
- `ufo-faq-item` and `ufo-time` get a `deprecated` entry for the ≤ 1.7.0 markup: existing FAQ items and dates stay valid and switch to the new markup the next time the post is saved.

## [1.7.0] - 2026-10-14

### Added
- `ufo-button`: "Texte pour lecteurs d'écran" field (`screenReaderText`, in the "Lien et accessibilité" panel) — read right after the visible label, hidden on screen. Clarifies vague labels ("En savoir plus" → "sur nos horaires") while keeping the visible text in the accessible name (WCAG 2.5.3), which an `aria-label` would replace.

### Fixed
- `ufo-button`: buttons opening in a new tab now announce "(nouvel onglet)" to screen readers. Rendered with WordPress' standard `screen-reader-text` class, so it doesn't depend on the theme's Tailwind setup.

### Notes
- Server-rendered block (`save()` returns `null`): the new attribute doesn't invalidate existing buttons.

## [1.6.1] - 2026-10-06

### Fixed
- **Release workflow**: build with Node 24 to match the lockfile (npm 10 on Node 22 rejected it: "Missing: date-fns@4.4.0 from lock file"). The `v1.6.0` tag was pushed with the old workflow and has no release; 1.6.1 is the first release carrying the GitHub updater.

## [1.6.0] - 2026-10-06

### Added
- **Automatic updates from GitHub**: the `Update URI: https://github.com/Vince-ALIEN/ufo-blocks` header keeps wordpress.org out of the loop (a same-named plugin published there can no longer overwrite this one), and `includes/class-ufo-blocks-updater.php` answers WordPress' `update_plugins_github.com` filter with the latest published release and its `ufo-blocks.zip` asset. Updates show up in **Dashboard → Updates** and can be auto-updated like any plugin; "View details" shows the release notes. The lookup is cached for 6 h (1 h after an error) and bypassed by "Check again". Disabled on a git working copy so a local clone is never overwritten (filter `ufo_blocks_updater_enabled`).
- **Release workflow** (`.github/workflows/release.yml`): on every `vX.Y.Z` tag, builds the blocks, creates `ufo-blocks.zip`, checks its content and publishes the GitHub release with the matching CHANGELOG notes.
- `ufo-button`: "Pleine largeur" toggle (`isFullWidth`); `ufo-buttons-group` stacks buttons on mobile; `ufo-grid` accepts `core/image`.

### Notes
- Sites on 1.5.1 or earlier have no updater: update them once by hand to 1.6.0.

## [1.5.1] - 2026-06-23

### Documentation
- README fully translated to English
- Added **Starter themes** section covering [_tw](https://underscoretw.com/) and [TailPress](https://tailpress.io/)
- Removed stale reference to deleted `lcp-hero.php` from file structure

## [1.5.0] - 2026-06-23

### Ajouté
- Bloc `ufo-button` : bouton personnalisable avec styles Tailwind et icônes Lucide (rendu serveur via `render.php`)
- Bloc `ufo-buttons-group` : conteneur pour regrouper plusieurs boutons avec alignement
- Bloc `ufo-faq` : accordéon FAQ avec données structurées Schema.org pour le SEO
- Bloc `ufo-faq-item` : élément FAQ question/réponse (InnerBlocks), enfant de `ufo-faq`
- Bloc `ufo-icon` : affichage d'une icône Lucide avec alignement et couleur du thème (rendu serveur)
- Bloc `ufo-time` : élément `<time>` stylisé avec point décoratif et séparateur
- Bloc `ufo-title` : titre avec icône et fond arrondi (rendu serveur)
- Attribut `equalRows` (boolean, défaut `true`) sur `ufo-grid` : force des lignes de hauteur égale via `md:auto-rows-fr`
- `src/ufo-grid/inspector.js` et `src/ufo-row/inspector.js` : panneaux de contrôles extraits de `edit.js`
- `includes/lcp-hero.php` : optimisation LCP pour le bloc hero (fetchpriority, preload)
- `includes/ufo-blocks-icons.php` : helpers SVG pour le rendu dynamique du bloc button
- `includes/ufo-faq-schema.php` : génération du JSON-LD Schema.org FAQ
- Fichier `.distignore` pour le packaging via `plugin-zip`

### Modifié
- `ufo-blocks.php` : enregistrement de tous les nouveaux blocs ; nettoyage du code de debug FAQ
- `ufo-row` : attribut `height` pour hauteur fixe (classes `h-{24,32,…}`) en plus de `minHeight`
- Correction du `Requires PHP` header (`7.0` → `7.4`) et du `@package` (`CreateBlock` → `UfoBlocks`)
- Renommage `composer.json` : `ufo-agency/tailwind-columns-block` → `ufo-agency/ufo-blocks`
- Mise à jour des préfixes PHPCS (`TailwindColumnsBlock` → `UfoBlocks`, `tailwind_columns` → `ufo_`)
- `webpack.config.js` : ajout des points d'entrée pour tous les nouveaux blocs

### Refactoré
- Extraction de la logique de classes CSS partagée entre `edit.js` et `save.js`
  - `src/ufo-grid/shared.js` : `getWrapperClasses()`, `getInnerClasses()`, `getWrapperStyle()`
  - `src/ufo-row/shared.js` : `getTailwindClasses()`, `getBlockStyle()`
  - Les 4 fichiers `edit.js`/`save.js` concernés utilisent désormais les helpers partagés

## [0.1.3] - 2026-02-23

### Corrigé
- Ajout d'un guard `file_exists()` avant l'inclusion de `build/ufo-faq-frontend.asset.php`
  pour éviter des warnings PHP fatals quand le bloc `ufo-faq` n'est pas encore compilé

## [0.1.0] - 2025

### Ajouté
- Bloc `ufo-grid` : conteneur de grille CSS responsive (1 à 6+ colonnes)
- Bloc `ufo-row` : cellule de grille avec contrôle col-span, col-start, col-end, row-span, row-start, row-end
- Contrôle du gap entre cellules (9 niveaux)
- Alignement vertical des cellules
- Option pour inverser l'ordre des cellules sur mobile
- Image de fond et vidéo de fond par bloc
- Hauteur minimale et hauteur fixe
- Border-radius personnalisable
- Mode boxed (conteneur centré)
- Padding horizontal et vertical indépendants
- Catégorie de blocs personnalisée `ufo-blocks`
- Internationalisation (i18n/l10n)
- API Block v3

### Sécurité
- Échappement de toutes les sorties
- Validation des attributs
- Sanitization des données
