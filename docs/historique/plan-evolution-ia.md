# Plan de mise en œuvre — UFO Tools Blocks lisible par une IA

> **Archive.** Document de travail conservé pour l'historique : le plan est réalisé
> (rendu serveur, exemples, guide et routes `ufo-tools-blocks/v1` en 1.1.0,
> vérification par `post_type` en 1.1.1). Le mode d'emploi à jour pour les IA est
> [`docs/blocs-pour-ia.md`](../blocs-pour-ia.md).

Plan d'exécution des propositions de `evolution-ia.md` (20/11/2026).

- **Rédigé le** : 23/11/2026, sur la copie locale mise à jour en **1.0.8** (= dernière
  release GitHub, `v1.0.8` du 14/11/2026).
- **État vérifié** : `npm ci` + `npm run build` OK, `check:style` OK, Jest 25/25
  (9 snapshots), test PHP du schema FAQ OK.
- Aucun `block.json` n'a d'`example` ; 6 blocs statiques (`ufo-grid`, `ufo-row`,
  `ufo-buttons-group`, `ufo-faq`, `ufo-faq-item`, `ufo-tab`).

---

## Points relevés dans le code, absents de `evolution-ia.md`

Ils changent la façon de faire la phase « rendu serveur » :

1. **Ne pas utiliser `$content` dans les `render.php` des blocs parents.** Tant qu'un
   contenu existant n'a pas été réenregistré, son `post_content` contient encore l'ancienne
   enveloppe HTML : `$content` la renverrait et l'enveloppe serait doublée. Il faut
   reconstruire à partir de `$block->inner_blocks` (`$inner->render()`), comme le fait déjà
   `ufo-tabs/render.php`.
2. **`ufo-faq-item.question` est un attribut `source: html`** (`.faq-question`). PHP ne lit
   pas les attributs sourcés : en rendu serveur, `$attributes['question']` sera vide pour
   tous les contenus existants. Il faut (a) en faire un attribut de commentaire, (b) un
   `deprecated` avec l'ancienne définition, (c) dans `render.php`, un repli qui lit
   `.faq-question` dans `$block->parsed_block['innerContent']` (`WP_HTML_Tag_Processor`) —
   `includes/ufo-faq-schema.php` sait déjà extraire ce texte.
3. **`supports.anchor`** (grid, row, buttons-group, faq) : pour un bloc statique, l'`id`
   est lu dans le HTML enregistré. En rendu serveur, il faut le garder en attribut de
   commentaire et l'émettre dans `get_block_wrapper_attributes( array( 'id' => … ) )`, avec
   le même repli de lecture dans l'ancien HTML.
4. **Supports couleur / bordure / espacement** (grid, row) : reproduits côté serveur par
   `get_block_wrapper_attributes()`, mais l'ordre des classes et les styles en ligne peuvent
   différer de `useBlockProps.save()`. La comparaison du HTML front doit être normalisée
   (ordre des classes, des déclarations `style`), pas textuelle.
5. **`.distignore` exclut `*.md`** : `docs/blocs-pour-ia.md` ne serait pas dans le zip de
   release. Ajouter une exception (`!docs/blocs-pour-ia.md`, si l'outil de packaging du
   workflow la gère) ou l'exposer autrement (voir phase 5).

---

## Phase 1 — `example` et descriptions (release 1.0.9)

Aucun changement de rendu ni de balisage enregistré.

1. Ajouter `example` aux 10 `src/*/block.json` :
   - blocs simples : `ufo-button`, `ufo-icon`, `ufo-title` (attributs réalistes, icône Lucide
     existante dans `src/icons.js` / liste générée) ;
   - blocs parents avec `innerBlocks` : `ufo-grid` (3 `ufo-row`), `ufo-buttons-group`
     (2 `ufo-button`), `ufo-faq` (2 `ufo-faq-item` + `core/paragraph`), `ufo-tabs`
     (2 `ufo-tab`) ;
   - blocs enfants (`ufo-row`, `ufo-faq-item`, `ufo-tab`) : exemple minimal, leur aperçu
     d'inserteur est rarement vu mais l'IA lit l'exemple.
2. Réécrire les `description` en français, orientées usage (rôle + blocs enfants attendus).
3. Test Jest `tests/js/block-examples.test.js` : chaque `block.json` a un `example` ; chaque
   attribut d'exemple existe dans le schéma, respecte le type et l'`enum` ; chaque
   `innerBlocks.name` est un bloc connu et respecte `parent`.
4. Vérifier dans l'éditeur l'aperçu de l'inserteur (survol) pour les 10 blocs, puis
   `GET /wp/v2/block-types?namespace=ufo-blocks&context=edit` sur le site local.
5. CHANGELOG (anglais, comme l'existant), version dans `ufo-tools-blocks.php` /
   `package.json`, release.

**Critère** : `/wp/v2/block-types` renvoie un `example` pour chaque bloc ; snapshots de
`save()` inchangés.

## Phase 2 — Outils ChatToWp (hors de ce dépôt)

À mener en parallèle de la phase 3, dans ChatToWp (serveur `wordpress-matomo`) :

- `blocks_available` (filtre par espace de noms, sortie compacte), `patterns_list` /
  `pattern_get`, `block_render` (`/wp/v2/block-renderer`) ;
- `content_blocks_check` : `parse_blocks` côté outil, blocs inconnus, `parent` / `ancestor`,
  attributs hors schéma ou hors `enum`, liste des blocs statiques « à vérifier dans
  l'éditeur » (la liste se raccourcit à chaque release des phases 3–4 : la déduire de
  `is_dynamic`, pas d'une liste figée) ;
- skill `ufo-blocks` initialisée avec le brouillon du guide (phase 5).

## Phase 3 — Socle du rendu serveur + `ufo-buttons-group` (release 1.1.0)

Socle commun, réutilisé ensuite :

1. **Correspondances de classes partagées** : `src/shared/classes.json` (tables
   d'alignement, hauteurs, préfixes) importé par les `shared.js` et lu en PHP
   (`wp_json_file_decode`) par un helper `includes/ufo-tools-blocks-classes.php`. Copié dans
   `build/` par webpack (ou lu depuis `build/<bloc>/` via `block.json`).
2. **Helper de repli « ancien HTML »** : lecture de l'`id` (anchor) et d'un sélecteur
   (`.faq-question`) dans `innerContent[0]` du bloc parsé.
3. **Test d'équivalence front** : pour chaque jeu d'attributs des snapshots actuels, comparer
   la sortie de l'ancien `save()` (snapshot) au HTML de `render.php` (exécuté par un petit
   banc PHP sans WordPress, sur le modèle de `tests/php/test-faq-schema.php`, avec des
   bouchons pour `get_block_wrapper_attributes`), après normalisation des classes / styles.
4. **Script de vérification sur une copie de site** `scripts/check-rendering.php`
   (`wp eval-file`) : rend tous les contenus qui contiennent `wp:ufo-blocks/`, enregistre le
   HTML par post ; à lancer avant et après la mise à jour, puis `diff`. Pour l'éditeur :
   ouvrir les mêmes contenus et vérifier `wp.data.select( 'core/block-editor' )` /
   `wp.blocks.validateBlock` sans avertissement (contrôle manuel ou via le navigateur).

Puis `ufo-buttons-group` :

- `save()` → `<InnerBlocks.Content />` ; `render.php` (classes d'alignement, enveloppe
  `div` > `div.flex…`, enfants via `inner_blocks`) ; `"render": "file:./render.php"` ;
- `deprecated.js` : l'actuel `save()` en tête, les deux entrées existantes conservées
  derrière ;
- les snapshots actuels deviennent les tests de `deprecated` (migration sans perte) ;
- étendre `tailwind-safelist.test.js` aux classes émises par PHP (même source JSON).

**Critère** : tests verts ; sur une copie de saintdominique.fr et d'ufo-agency.com, `diff`
vide (après normalisation) et aucun « contenu inattendu » dans l'éditeur.

## Phase 4 — Autres blocs statiques (1.1.x → 1.2.0), une release par lot

Même méthode, dans l'ordre :

1. **`ufo-faq` + `ufo-faq-item`** (1.1.1)
   - `question` devient un attribut de commentaire (point 2 ci-dessus) ; `deprecated` de
     `ufo-faq-item` : nouvelle entrée en tête (ancien attribut sourcé + `migrate`), les
     entrées `slate` existantes conservées ;
   - icônes Plus / Minus : SVG via `ufo_get_icon_svg()` (vérifier qu'elles sont dans la liste
     générée par `scripts/generate-icon-svgs.js`), rendu identique à `lucide-react` à
     `size=18` ;
   - JSON-LD `FAQPage` complet généré dans `ufo-faq/render.php` à partir des enfants ;
     `includes/ufo-faq-schema.php` réduit au repli pour les contenus non migrés (ou
     supprimé si `render.php` ignore entièrement l'ancien HTML — à trancher, le test PHP
     existant est à adapter) ;
   - vérifier qu'un seul `<script type="application/ld+json">` est émis par FAQ.
2. **`ufo-row`** (1.1.2) : port de `getTailwindClasses` / `getBlockStyle` en PHP,
   `esc_url` sur l'image de fond, `ufo-row` reste enfant de `ufo-grid`.
3. **`ufo-grid`** (1.1.3) : port de `getWrapperClasses` / `getInnerClasses` /
   `getWrapperStyle`, vidéo de fond (`esc_url`, attributs `autoplay loop muted
   playsinline`), `transforms.js` et `variations.js` inchangés.
4. **`ufo-tab`** (1.2.0) : rendu déjà orchestré par `ufo-tabs/render.php` ; il suffit de
   rendre l'enveloppe du panneau dans un `render.php` de `ufo-tab` et de passer `save()` à
   `<InnerBlocks.Content />`.

**Critère** : plus aucun bloc `ufo-blocks/*` avec `is_dynamic: false` dans
`/wp/v2/block-types` ; mêmes vérifications qu'en phase 3 à chaque lot.

## Phase 5 — Guide IA et validation serveur

1. `docs/blocs-pour-ia.md` : rôle de chaque bloc, combinaisons, valeurs acceptées (tirées de
   `classes.json` et des `enum`), noms d'icônes, styles `is-style-…`, règles (partir d'un
   pattern, brouillon / révision), tableau des changements de balisage par version (depuis
   le CHANGELOG). Brouillon dès la phase 1, finalisé ici ; mis à jour à chaque release
   (ajouter une case à la checklist de release dans `CONTRIBUTING.md`).
2. Le livrer dans le zip (exception `.distignore`) — ou, mieux pour l'IA, l'exposer en lecture
   par l'API : `GET ufo-tools-blocks/v1/guide` (capacité `edit_posts`), ce qui donne aussi la
   version du guide qui correspond au plugin installé.
3. Optionnel : `POST ufo-tools-blocks/v1/check` (`edit_posts`, contrôle de taille du corps) :
   `parse_blocks()`, noms, `parent`, attributs validés par `rest_validate_value_from_schema`
   contre le schéma de `block.json`, rendu d'essai. N'a de sens qu'après la phase 4.
4. Revue de sécurité (skill `revue-securite-plugin-wordpress`) avant la release qui ajoute
   des routes REST.

---

## Récapitulatif

| Phase | Livrable | Release | Dépend de |
|---|---|---|---|
| 1 | `example` + descriptions, test des exemples | 1.0.9 | — |
| 2 | Outils ChatToWp + skill `ufo-blocks` | ChatToWp | 1 |
| 3 | Socle (classes partagées, tests d'équivalence, script de vérification) + `ufo-buttons-group` dynamique | 1.1.0 | — |
| 4 | `ufo-faq`/`ufo-faq-item`, `ufo-row`, `ufo-grid`, `ufo-tab` dynamiques | 1.1.1 → 1.2.0 | 3 |
| 5 | Guide IA livré / exposé par REST, validation serveur optionnelle | 1.2.x | 4 |

Rappels : noms de blocs et catégorie `ufo-blocks` inchangés ; style WordPress
(`npm run check:style`) ; tant que la phase 4 n'est pas finie, toute modification d'un bloc
statique par l'IA est vérifiée dans l'éditeur avant publication.
