# Ninefold

Ninefold is an Enneagram questionnaire built with Next.js and React. Take a 36-question Quick test or a 180-question Full test, review individual answers and print a personal report. Both tests cover all nine types and use the same scoring model.

## Run locally

Use Node.js 22 or 24 and npm. The lockfile pins the dependency tree.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For production checks, run `npm test`, `npm run build` and `npm start`.

## Deploy

Import the Git repository into Vercel and select the Next.js preset with the repository root as the project directory. Production follows `main`. The application needs no database, external API or credentials. The standard Vercel system variables provide the base URL for social images. If using another host or a custom domain, set `SITE_URL` to the full HTTPS origin before building.

The home and research pages are static. The `/report` route renders on demand, including its Open Graph and X metadata. It requires a Next.js runtime. Legacy `/report.html` and `/research.html` addresses redirect to the current routes.

## Languages and social previews

Use the globe in the header to switch languages. English uses the original paths. Other languages use a prefix, such as `/zh-CN`, `/ja/report` or `/ar/research`. The link determines the language for readers and preview crawlers. Changing languages keeps the current question, ratings, name and preview settings. Arabic uses a right-to-left layout.

The 14 options are English, Simplified Chinese, Traditional Chinese, Japanese, Korean, Malay, Tamil, Spanish, French, German, Brazilian Portuguese, Indonesian, Hindi and Arabic. The translations are AI-assisted. Their measurement equivalence across languages has yet to be established.

- [Language definitions](lib/language.js) map codes to native names and Open Graph locales. The app loads translations locally and sends no answers to a translation service.
- [Catalogs](locales) contain interface text and research notes. Translated catalogs also contain 180 label and statement pairs in the original Full order, nine profiles and 25 report observations. Keep the original question IDs, placeholders and bracketed research links intact. Run `npm test` after edits.
- [Card text](locales/cards.json) and localized type names drive the [image generator](scripts/og.mjs). Both `npm run dev` and `npm run build` run it automatically. Use `npm run cards` to refresh artwork after editing a translation. The build needs the development dependencies, including the script-specific Noto fonts.
- The original English images stay at their existing addresses. Each other language gets a 1200 × 630 landing image, a 560 × 280 report banner, a 320 × 320 thumbnail and nine 560 × 280 type cards under `public/og/<language>/`. The generated files contain no answers or personal names.

## Using Ninefold

- Enter an optional display name. Rate each statement from 1 to 5 by clicking a choice or pressing its number. Skip questions and return through the answer list.
- Choose **Copy progress link** to resume later. The Quick test can be expanded into Full without repeating answered questions.
- Select a number on the diagram to read a portrait. Use **Review answers** to search for a statement, filter by type, edit a rating or clear it.
- **Share report** copies the same URL shown in the address bar. Its preview shows the leading type, wing when available and optional display name by default. Incomplete reports and tied results use the Ninefold banner. Messaging apps may cache previews.
- Use **Print / Save PDF** to print the report or **Print answers** to print the list. Disable browser headers and footers to keep the URL off the printout.

## Privacy

The URL contains the answers and optional name. Anyone with the link can read both. The application uses no response database, browser storage or analytics. Answering a question updates browser history locally. Requesting a report sends the query to the host. Hosting logs, bookmarks, messaging services and browser history may retain the URL. Report responses use private, no-store caching and a no-referrer policy. Use synthetic data in tests and issues.

The `r` parameter packs two ratings per character in test order, with zero for an unanswered item. A short checksum helps detect incomplete links. The optional `name` field holds up to 48 UTF-16 code units. `q` resumes a question and `review=1` shows the answer list. Completed reports need no preview parameter. Older `preview=name` links work as before, `preview=type` omits the name from the preview, and `preview=generic` shows only the banner. Keep item positions stable so existing links keep their meaning.

## How scoring works

[Full](lib/questions.js) has ten strength and ten friction items for each type. Quick draws two of each per type from the same 180 questions.

Every report uses the [Profile scale](lib/model.js). Each column shows a raw mean out of five and a 0–100 score. Total includes all answers for a type. Strengths and Friction each use their own items. Both calculations skip blanks and leave unanswered groups unscored.

For the 0–100 scores, `score(state)` converts each rating `r` to a standard normal quantile `q(r) = Φ⁻¹((r − 0.5) / 5)`. It sums integer marks scaled by `10¹²` to preserve ties regardless of item order, then divides by the number of answers and by `10¹²` to get the mean quantile `m`. Each column uses the same curve for every type and every report. Here `Φ` is the standard normal cumulative distribution function.

| Column | Profile score | All ratings at 3 |
| --- | --- | ---: |
| Total | `100 × Φ(4.33197633 × m − 0.52099268)` | ≈ 30 |
| Strengths | `100 × Φ(4.03497433 × m − 1.64449731)` | ≈ 5 |
| Friction | `100 / (1 + exp(−(5.4 × m + 0.98)))` | ≈ 73 |

Compare 0–100 scores **within a column**. The example shows how the curves give different scores even when every raw mean is 3. Use the raw means to compare across columns.

A leading type requires at least one rating from each side of all nine types. Tied leaders stay tied. For a sole leader, the higher of its two neighbours suggests a possible wing. The report flags a close lead if changing just one existing rating by one or two steps within 1–5 could produce a tie for first or a different leader. Prompts about the motives behind close results are unscored.

**Earlier links.** New tests use version 3 links. Versions 1 and 2 retain their original Quick questions and order. Full uses the same order in every version. Expanding Quick to Full carries answers to the matching items. Older links ignore any saved scale setting and use the Profile scale. The displayed scores may change, but the same answers keep their raw means, rankings, ties, wing and close-lead result.

The curves were calibrated against one example. The scores reflect agreement with these statements. They give neither a percentile nor a probability of belonging to a type. Ninefold has no population norms or independent validation. [Research notes](RESEARCH.md) discuss the evidence and limitations.

## Comparing versions

Run `node scripts/benchmark.mjs` to compare the earlier and current Quick question sets offline. The [nine synthetic profiles](scripts/synthetic-profiles.json) were generated by an AI model from shuffled statements without the key and reserved for this comparison. They were never used to select questions. Each row represents one fictional type in numerical order. The digits are ratings in Full order.

The script mixes each target with each of the other eight profiles 125 times. Every rating combines 65% target and 35% alternative, adds Gaussian noise with a standard deviation of 0.75, then rounds and clamps to 1–5. All four tests see the same underlying responses. The script counts a match only for a single correct leader and checks that Full preserves rankings, ties for first and wings.

| Intended type | Earlier Quick | Current Quick | Full, both versions |
| --- | ---: | ---: | ---: |
| 1 | 70.4% | 70.8% | 96.1% |
| 2 | 29.0% | 55.0% | 70.5% |
| 3 | 45.9% | 45.3% | 78.9% |
| 4 | 36.8% | 55.8% | 86.4% |
| 5 | 77.7% | 76.4% | 99.1% |
| 6 | 45.2% | 40.5% | 72.3% |
| 7 | 84.5% | 87.2% | 99.2% |
| 8 | 77.8% | 70.7% | 92.5% |
| 9 | 37.7% | 39.3% | 63.1% |
| **All** | **56.1%** | **60.1%** | **84.2%** |

Quick improved most on Types 2 and 4. Types 6 and 8 saw the biggest declines. All 9,000 draws reuse nine fictional profiles. These figures describe that simulation only. Evaluation with independent respondents is still needed.

## Project map

- [App Router](app) contains pages, controls and sharing dialogs.
- [Logic](lib) includes the question bank, scoring, URL codec, portraits and report generator.
- [Static assets](public) include the nine type cards and locally hosted Lora and DM Sans fonts with their licences.
- [Tests](tests) cover the item bank, both forms, old and new links, scores, rendering and social previews. Synthetic answer patterns check all nine leading types and their wings.
