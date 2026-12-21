# Decision log

Status key: **Owner** = Arménio's instruction · **Clinical** = the clinical co-founder's recorded review decision · **Engineering** = temporary assumption, open to change.

No item has a clinical review decision yet.

| ID | Date | Status | Decision |
|---|---|---|---|
| D-001 | 2026-12-21 | Open | Should hot flushes have a count as well as an impact rating? Default: impact only. Revisit before a real-user pilot. (From the guide.) |
| D-002 | 2026-12-21 | Owner | Spike is a web app on GitHub Pages at melately.armeniopinto.com, public repo `me-lately`. Not React Native for now. |
| D-003 | 2026-12-21 | Owner | Spike stores **real** data, in browser storage only. No demo / fictional workspace in the app. No passcode yet. No PWA or export yet. |
| D-004 | 2026-12-21 | Owner | Scope is Slice 1. Starter set of experiences (sleep, hot flushes, concentration). |
| D-005 | 2026-12-21 | Owner | Default daily question "How much did this affect your day?"; "How much did this get in your way?" available as a test switch in Settings. |
| D-006 | 2026-12-21 | Owner | Wording lives in `content/catalogue.yaml` so the clinical co-founder can edit it on GitHub. |
| D-007 | 2026-12-21 | Owner | No trade mark check for the spike. Site is hidden from search engines (noindex, robots.txt). Share card included, no dedication. |
| E-001 | 2026-12-21 | Engineering | Vite + strict TypeScript, no UI framework. Domain logic kept pure so it can move to a native app later. |
| E-002 | 2026-12-21 | Engineering | Default Patterns period is 7 days (Slice 1); 28 and 90 offered. Summary defaults to 28 days. |
| E-003 | 2026-12-21 | Engineering | Comparison shown only when both periods have at least max(5, half the days rounded up) ratings. Provisional, from the guide; no significance implied. |
| E-004 | 2026-12-21 | Engineering | Scale version stored per day, not per rating. Fine while there is one scale; revisit if the scale changes. |
| E-005 | 2026-12-21 | Engineering | Summary checkboxes start unticked every time, including your own concern and questions (guide rule: include only explicitly selected items). Worth testing whether this feels like too many taps. |
| E-006 | 2026-12-21 | Engineering | Look: warm paper, plum ink, mulberry actions, Fraunces (soft) headings bundled locally, system sans body at 17 px, hand-drawn comma mark in apricot. |

## For the first joint review session

1. Is "affect your day" or "get in your way" clearer? (Use the switch in Settings.)
2. Read the summary preview for 20 seconds: is the concern, impact and question clear? What is missing?
3. Should the summary pre-tick your own concern and questions, or keep everything unticked?
