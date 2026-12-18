# Faire comprendre UFO Tools Blocks à une IA

> **Archive.** Document de travail conservé pour l'historique : le plan est réalisé
> (rendu serveur, exemples, guide et routes `ufo-tools-blocks/v1` en 1.1.0,
> vérification par `post_type` en 1.1.1). Le mode d'emploi à jour pour les IA est
> [`docs/blocs-pour-ia.md`](../blocs-pour-ia.md).

Document de travail : comment rendre les blocs `ufo-tools-blocks` utilisables de façon
fiable par un assistant IA (ChatToWp / Mistral Vibe, Claude Code…) qui lit et écrit le
contenu des sites par l'API REST de WordPress.

- **Version étudiée** : 1.0.8 (dépôt `Vince-ALIEN/ufo-tools-blocks`, 14/11/2026). Cette
  copie locale (`~/DDev/wordpress`) est en 1.0.4 : faire un `git pull` avant d'appliquer
  quoi que ce soit.
- **Rédigé le** : 20/11/2026.
- **Statut** : proposition, rien n'est encore implémenté.

---

## 1. Pourquoi ce document

L'assistant modifie déjà des pages construites avec ces blocs : grilles de prix, sections
en `ufo-grid` / `ufo-row`, FAQ, titres à icône… Il travaille sur le `post_content`, donc sur
le **balisage sérialisé** des blocs (commentaires `<!-- wp:… -->` + HTML). Les incidents
rencontrés jusqu'ici viennent tous du même endroit :

- un bloc statique réécrit avec un HTML légèrement différent de ce que produit son `save()`
  s'affiche dans l'éditeur comme **« contenu inattendu ou non valide »** ;
- le balisage attendu **change selon la version** du plugin installée sur le site (format
  de `ufo-buttons-group` en 1.5.0, bordures `slate` de `ufo-faq-item` en 1.0.5…) ;
- l'IA ne peut **pas vérifier** son balisage côté serveur : la validation n'existe que dans
  l'éditeur (JavaScript) ;
- aucune source ne lui dit **à quoi sert** chaque bloc, ni comment les combiner.

La question posée : faut-il un serveur MCP « UFO Blocks » ? Réponse courte : **non, pas
d'abord**. WordPress expose déjà l'essentiel ; il manque des exemples, un mode de rendu
moins fragile et quelques outils génériques côté ChatToWp.

---

## 2. Ce qu'une IA peut déjà savoir, sans rien développer

L'API REST de WordPress (utilisateur authentifié avec `edit_posts`) donne, **pour chaque
site et pour la version réellement installée** :

| Point d'entrée | Ce qu'il donne |
|---|---|
| `GET /wp/v2/block-types?namespace=ufo-blocks&context=edit` | nom, titre, description, **tous les attributs** (type, défaut, `enum`), `parent`, `supports`, `is_dynamic`, `example` |
| `GET /wp/v2/block-patterns/patterns` | les compositions prêtes (ex. `ufo-agency-boilerplate/pricing-tiers`), avec leur balisage **valide** |
| `GET /wp/v2/blocks` | les compositions synchronisées (blocs réutilisables) |
| `POST /wp/v2/block-renderer/<bloc>` | le HTML rendu d'un bloc **dynamique** pour des attributs donnés (aperçu) |
| `GET /wp/v2/posts/<id>?context=edit` | `content.raw` : le balisage exact d'un contenu existant, donc des modèles réels |

Constat sur saintdominique.fr (20/11/2026) : 12 blocs `ufo-blocks/*` déclarés, attributs
complets (25 pour `ufo-grid`), parents corrects, 49 patterns. **Aucun bloc ne fournit
d'`example`.**

C'est la bonne source pour répondre à « quels blocs sont disponibles sur ce site ? » :
elle suit automatiquement la version installée, ce qu'aucune documentation figée ne fait.

---

## 3. État des lieux des blocs (1.0.8)

| Bloc | Rendu | `save()` | `deprecated` | Risque pour une IA |
|---|---|---|---|---|
| `ufo-button` | `render.php` | `null` | non | **faible** : commentaire + attributs |
| `ufo-icon` | `render.php` | `null` | non | **faible** |
| `ufo-title` | `render.php` | `null` | non | **faible** |
| `ufo-tabs` | `render.php` | HTML (enfants) | non | moyen |
| `ufo-tab` | statique | HTML | non | **élevé** |
| `ufo-grid` | statique | HTML (classes calculées par `shared.js`, vidéo de fond) | non | **élevé** |
| `ufo-row` | statique | HTML (classes calculées par `shared.js`) | non | **élevé** |
| `ufo-buttons-group` | statique | HTML | oui | **élevé** (format changé selon les versions) |
| `ufo-faq` | statique + filtre PHP du JSON-LD | HTML | non | **élevé** |
| `ufo-faq-item` | statique | HTML | oui | **élevé** |

Les blocs dynamiques ne posent quasiment aucun problème : leur contenu enregistré se
résume à `<!-- wp:ufo-blocks/ufo-title {"content":"…","level":2,"icon":"…"} /-->`, et le
HTML est produit par PHP au moment de l'affichage. Les blocs statiques exigent au contraire
que l'IA reproduise **au caractère près** le HTML de `save()`, y compris les classes
Tailwind calculées par `shared.js` (`col-span-*`, `gap-*`, `p-*`, arrondis, image de fond…).

Les tests de snapshot de `save()` et des migrations `deprecated` (ajoutés en 1.0.5)
garantissent que ce balisage ne change pas par accident : c'est une bonne base pour la
suite.

---

## 4. Propositions, par ordre de priorité

### 4.1 Ajouter un `example` à chaque `block.json` (rapide)

Champ standard de WordPress, publié tel quel par `/wp/v2/block-types` et utilisé par
l'éditeur pour l'aperçu dans l'inserteur. Pour un bloc avec enfants, `innerBlocks` décrit
une structure type :

```json
"example": {
  "attributes": { "columnsCount": 3, "gap": "6" },
  "innerBlocks": [
    { "name": "ufo-blocks/ufo-row", "innerBlocks": [ { "name": "ufo-blocks/ufo-title", "attributes": { "content": "Création de site", "level": 3, "icon": "Code" } } ] },
    { "name": "ufo-blocks/ufo-row", "innerBlocks": [ { "name": "core/paragraph", "attributes": { "content": "…" } } ] }
  ]
}
```

En profiter pour **réécrire les `description` en français, orientées usage** (« Grille de
1 à 12 colonnes : sections de services, cartes, mosaïques. Les cellules sont des ufo Row »)
plutôt que techniques. C'est la première chose que l'IA lit.

- Effort : faible, sans risque (aucun changement de rendu ni de balisage).
- Gain : l'IA dispose d'un modèle officiel par bloc, pour la version du site.

### 4.2 Passer les blocs statiques en rendu serveur (le vrai remède)

Faire pour `ufo-grid`, `ufo-row`, `ufo-buttons-group`, `ufo-faq`, `ufo-faq-item` et
`ufo-tab` ce qui a déjà été fait pour `ufo-button` en 1.0.2 :

- `save()` ne renvoie plus que `<InnerBlocks.Content />` (ou `null` sans enfants) ;
- un `render.php` calcule les classes et le HTML d'enveloppe à partir des attributs ;
- les anciennes sorties de `save()` vont dans `deprecated.js`, pour que les contenus
  existants restent valides et migrent à la prochaine sauvegarde.

Le contenu enregistré devient alors uniquement des commentaires avec attributs et les
blocs enfants :

```html
<!-- wp:ufo-blocks/ufo-grid {"columnsCount":3,"gap":"6"} -->
<!-- wp:ufo-blocks/ufo-row -->
<!-- wp:ufo-blocks/ufo-title {"content":"Création de site","level":3,"icon":"Code"} /-->
<!-- /wp:ufo-blocks/ufo-row -->
<!-- /wp:ufo-blocks/ufo-grid -->
```

Bénéfices :

- **plus de « bloc non valide »** possible, que le contenu vienne de l'IA, d'un import ou
  d'un copier-coller ;
- un changement de classes Tailwind ne touche plus le contenu en base : il suffit de
  modifier `render.php` (fini les migrations `deprecated` pour un simple changement de
  style) ;
- le JSON-LD de la FAQ est déjà filtré en PHP (`includes/ufo-faq-schema.php`) : le générer
  entièrement côté serveur simplifie ce filtre ;
- le balisage enregistré est plus court et plus lisible, pour l'IA comme pour un humain.

Points d'attention :

- **Logique en double** : les classes sont calculées en JS (`shared.js`, pour l'éditeur) et
  en PHP (`render.php`, pour le site). Garder un tableau de correspondances commun (fichier
  JSON partagé lu par les deux) et un test qui compare les deux sorties sur les mêmes
  attributs.
- **Safelist Tailwind** : les classes produites par PHP doivent rester couvertes par la
  safelist / `@source` du thème (test de couverture existant à étendre aux `render.php`).
- **Migration** : les snapshots actuels de `save()` deviennent les entrées `deprecated` ;
  vérifier sur une copie de base de chaque site que les contenus existants s'ouvrent sans
  avertissement et que le HTML du front est identique avant / après.
- **Ordre conseillé** : `ufo-buttons-group` (le plus simple, déjà source d'incidents), puis
  `ufo-faq` / `ufo-faq-item`, puis `ufo-row`, `ufo-grid` et `ufo-tab`.

### 4.3 Un guide d'usage pour l'IA, versionné avec le plugin

Ce que l'API ne dit pas : **quand** utiliser quel bloc et comment les combiner. Ajouter un
fichier `docs/blocs-pour-ia.md`, livré avec le plugin et tenu à jour à chaque release :

- rôle de chaque bloc et combinaisons usuelles (section de services = `ufo-grid` 3 colonnes
  + `ufo-row` + `ufo-title` + paragraphes ; boutons alignés = `ufo-buttons-group` +
  `ufo-button`…) ;
- conventions : valeurs Tailwind acceptées par `gap`, `paddingX`, `borderRadius`, noms
  d'icônes Lucide, variantes de style (`is-style-…`) ;
- règles : préférer un pattern existant à un assemblage manuel, ne jamais inventer
  d'attribut, enregistrer en brouillon ou en révision, faire ouvrir la page dans l'éditeur
  après une modification de bloc statique (tant que 4.2 n'est pas fait) ;
- tableau des changements de balisage par version (repris du CHANGELOG).

Côté ChatToWp, ce guide devient la **skill `ufo-blocks`** (copie du fichier), avec des
variantes par site pour les blocs propres à un projet (`ssd-blocks`, blocs spécifiques
d'ufo-agency.com).

### 4.4 Des outils génériques dans le serveur WordPress de ChatToWp

Plutôt qu'un serveur MCP dédié à ce plugin, ajouter au serveur `wordpress-matomo` intégré
à ChatToWp des outils valables pour toutes les bibliothèques de blocs (ufo-blocks,
ssd-blocks, cœur, WooCommerce) :

| Outil | Rôle |
|---|---|
| `blocks_available` | liste compacte de `/wp/v2/block-types` (filtre par espace de noms) : attributs, défauts, `enum`, parents, dynamique ou non, `example` |
| `patterns_list` / `pattern_get` | lister et récupérer les patterns, pour partir d'un balisage valide |
| `block_render` | aperçu HTML d'un bloc dynamique via `/wp/v2/block-renderer` |
| `content_blocks_check` | avant enregistrement : blocs inconnus du site, parent manquant, attribut absent du schéma ou hors `enum`, blocs statiques signalés « à vérifier dans l'éditeur » |

### 4.5 Plus tard, si besoin : un point d'API de validation dans le plugin

Une fois les blocs passés en rendu serveur (4.2), un `POST ufo-tools-blocks/v1/check`
pourrait valider un contenu de façon fiable côté serveur : `parse_blocks()`, vérification
des noms, des parents et des attributs avec le schéma de `block.json`
(`rest_validate_value_from_schema`), puis rendu d'essai. Inutile avant 4.2 : sans
JavaScript, le serveur ne peut pas reproduire la validation des blocs statiques.

C'est seulement à ce stade qu'un « serveur MCP UFO Blocks » pourrait avoir un intérêt, et
encore : ces outils trouvent naturellement leur place dans le serveur WordPress existant.

---

## 5. Plan proposé

| Phase | Contenu | Où | Critère de réussite |
|---|---|---|---|
| 1 | `example` + descriptions françaises dans les 10 `block.json` | ufo-tools-blocks (1.0.9) | `/wp/v2/block-types` renvoie un exemple pour chaque bloc ; aperçu visible dans l'inserteur |
| 2 | Outils `blocks_available`, `patterns_*`, `block_render`, `content_blocks_check` + skill `ufo-blocks` | ChatToWp | l'assistant liste les blocs d'un site, part d'un pattern et signale un attribut inconnu avant d'enregistrer |
| 3 | `ufo-buttons-group` en rendu serveur, avec `deprecated` | ufo-tools-blocks (1.1.0) | snapshots migrés ; contenus existants ouverts sans avertissement sur une copie de chaque site ; HTML front identique |
| 4 | `ufo-faq`, `ufo-faq-item`, puis `ufo-row`, `ufo-grid`, `ufo-tab` | ufo-tools-blocks (1.1.x → 1.2.0) | idem, bloc par bloc ; plus aucun bloc statique avec HTML calculé |
| 5 | `docs/blocs-pour-ia.md` finalisé ; éventuel point d'API de validation | ufo-tools-blocks + ChatToWp | la skill ChatToWp est générée à partir de ce fichier |

---

## 6. Ce qu'il faut garder en tête

- **Versions hétérogènes** sur les sites : `ufo-tools-blocks` de 1.0.0 à 1.0.8, et l'ancien
  `ufo-blocks` (0.1.x à 1.7) sur d'autres projets, avec les mêmes noms de blocs
  `ufo-blocks/*`. Toute aide à l'IA doit partir de ce que **le site** déclare
  (`/wp/v2/block-types`), pas d'une liste figée.
- Les noms de blocs (`ufo-blocks/…`) et la catégorie restent inchangés : c'est ce qui
  garde valides les contenus existants d'un plugin à l'autre.
- L'updater GitHub se désactive avec le filtre `ufo_tools_blocks_updater_enabled` (et
  automatiquement dans une copie git) : à utiliser sur un site dont la copie a des blocs
  locaux non publiés.
- Tant que la phase 4 n'est pas terminée, toute modification par l'IA d'un bloc statique
  doit être **vérifiée dans l'éditeur** avant publication.
