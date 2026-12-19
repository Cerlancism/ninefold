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

[Questions](lib/questions.js) are grouped into strengths and friction. Full contains ten items for each side of each type. Quick contains two. Unanswered items do not contribute. Each table cell shows both the raw mean out of five and a transformed score.

1. Convert each rating `r` to the normal quantile `Φ⁻¹((r − 0.5) / 5)`. This gives the outer steps slightly more weight.
2. Average the transformed ratings in each group. The total uses all answered items for that type.
3. Apply `100 × Φ(slope × mean + offset)` with the [column parameters](lib/model.js). All types use the same three curves.

The scales have no population norms or independent validation. Compare types within a column and use the raw means to compare across columns. A leading type requires at least one rating from each side of all nine types. Tied leaders stay tied. The higher of the two adjacent types suggests a possible wing.

Use the report for reflection. [Research notes](RESEARCH.md) discuss the evidence and limitations.

## Project map

- [App Router](app) contains pages, controls and sharing dialogs.
- [Logic](lib) includes the question bank, scoring, URL codec, portraits and report generator.
- [Static assets](public) include the nine type cards and locally hosted Lora and DM Sans fonts with their licences.
- [Tests](tests) cover the item bank, both forms, old and new links, scores, rendering and social previews.
