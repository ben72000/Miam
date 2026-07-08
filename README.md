# MIAM — Moteur de décision culinaire

> Ce produit n'est pas une application de recettes.
> C'est un moteur qui répond à : « Que devrais-je cuisiner aujourd'hui, dans mon contexte réel ? »

## Principes non négociables (issus de la spec)

1. **Valeur sans saisie** — l'app fonctionne à 100 % dès la première ouverture, zéro formulaire.
2. **Tout critère est silencieux par défaut** — un filtre ne devient visible que si l'utilisateur l'active.
3. **Toute donnée améliore la précision, jamais l'accès.**
4. **Le moteur est plus puissant que l'interface ne le montre** — la complexité vit dans `src/engine/`, jamais dans l'UI.
5. **Arbitrage transparent** — chaque verdict expose ses raisons ET son compromis accepté.

## Les 4 niveaux de progression

| Niveau | Données | Implémentation |
|---|---|---|
| 0 | Aucune | `engine/context.js` — inférence heure/jour/saison/météo + pondérations par défaut (`engine/weights.js`) |
| 1 | Préférences | `engine/signals.js` — apprentissage silencieux par rejets/validations + humeur 1-tap |
| 2 | Contexte & contraintes | Pondérations modulées par contraintes explicites (temps, budget) — moteur prêt, UI à venir |
| 3 | Stock & planification | `data/ingredients.js` (normalisation) + `import/` (pipeline PDF) — socle posé |

## Architecture

```
src/
├── engine/        LE MOTEUR — JS pur, zéro dépendance UI, testable seul
│   ├── index.js       API publique : getVerdict(), applyRejection(), applyValidation()
│   ├── context.js     Niveau 0 : inférence du contexte réel
│   ├── weights.js     ⭐ Pondérations par défaut EXPLICITES (la réponse au « comment arbitrer »)
│   ├── scoring.js     Scoring multicritère
│   ├── arbitrage.js   Génération des explications (pourquoi + compromis)
│   └── signals.js     Apprentissage silencieux
├── data/
│   ├── schema.js      Schéma recette (données extraites + enrichies, cf. spec)
│   ├── recipes.js     Base de recettes
│   └── ingredients.js Normalisation ingrédients (socle stock / import / substitutions)
├── import/            Pipeline PDF→recette structurée (squelette branché, prêt à recevoir l'OCR)
├── storage/           Persistance des signaux (localStorage + fallback mémoire)
├── components/        UI validée (maquette figée)
└── hooks/useEngine.js Pont unique UI ↔ moteur
```

## Règle d'or pour les évolutions

Avant d'ajouter un critère : il vit d'abord **silencieux** dans `weights.js` + `scoring.js`.
Il n'obtient un contrôle UI que s'il justifie sa valeur **sans ajouter d'action obligatoire**.

## Lancer

```bash
npm install
npm run dev       # interface
npm test          # tests du moteur pur (node, sans navigateur)
```
