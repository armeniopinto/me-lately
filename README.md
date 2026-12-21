# Me, Lately

*Understand what's changing. Stay you.*

A perimenopause and menopause journal. Record how things affected your day in a few seconds, see what's been happening, and bring a clear summary to your GP.

Live (alpha): [melately.armeniopinto.com](https://melately.armeniopinto.com)

This is an early test version. It has not been clinically reviewed and is not a medical device.

## What works (Slice 1)

- **Today**: record today in one tap per item, or open any past day. Future days are blocked.
- **Check-in**: None / A little / Some / A lot for each tracked item, with Clear. Edit or delete any day. Unsaved changes are protected.
- **Choose what you track**: up to five items. Starter set: sleep, hot flushes, concentration. Intimate items are listed under "More personal" and never ticked automatically.
- **Patterns**: one item over 7, 28 or 90 days. A plain sentence, a day-by-day grid with unrated days hatched, "How we worked this out", and a comparison with the previous period that only appears when there is enough data.
- **Appointment**: "What would you most like help with?", your own questions, optional prompts.
- **Summary**: choose exactly what to include each time (nothing is pre-selected), live preview, Remove buttons, and **Show on screen** for the consultation.
- **Settings**: what you track, erase everything, help links, and a test switch between two wordings of the daily question.

Not yet: notes, tags, events (bleeding, treatment changes), PDF, Learn, export.

## Where data lives

Only in the browser on the device (`localStorage`, key `me-lately:v1`). No account, no server, no analytics, no remote fonts. A Content Security Policy blocks all network connections from the app.

Limits for this spike: not encrypted, no backup. Clearing browser data erases it, and iPhone Safari can remove it after 7 days without a visit.

## Editing the words (for reviewers)

All wording people see in check-ins lives in [`content/catalogue.yaml`](content/catalogue.yaml): the daily question (two versions), the scale labels, the list of experiences and the suggested questions. Edit it on GitHub with the pencil icon and commit. The site rebuilds in about two minutes. Instructions are at the top of the file.

## Develop

```
npm install
npm run dev          # local dev server
npm run check        # type-check + unit tests (golden fixture from the guide)
npm run build        # production build into dist/
npx vite preview --host 127.0.0.1 --port 4173
node scripts/journey.mjs screenshots   # full journey in Edge/Chrome, fixed clock
npm run images       # regenerate icon and social card
```

Every push to `main` runs the type-check, unit tests, build and browser journey, then publishes `dist/` to the `gh-pages` branch. A failing test stops the deploy.

## Layout

| Path | What |
|---|---|
| `src/domain/` | Pure logic: dates, counts (D/N/A/H), comparison, sentences, report projection |
| `src/storage/` | Local storage adapter: atomic saves, revisions, stale-edit checks, erase |
| `src/content/` | Loads the catalogue |
| `src/main.ts` | Screens and routing |
| `content/catalogue.yaml` | Editable wording |
| `tests/` | Golden fixture, domain and storage tests |
| `scripts/journey.mjs` | End-to-end browser check |
| `docs/decisions.md` | Decision log |
