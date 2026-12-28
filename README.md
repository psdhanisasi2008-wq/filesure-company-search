# FileSure Company Search

A responsive client-side search application for a directory of 600 fictional Indian companies. The supplied CSV is the single source of company records. This is sample data and is not represented as official MCA data.

## Features

- Search current and former company names and company identification numbers (CINs).
- Case- and whitespace-insensitive matching, multi-term search, typo-tolerant name matching, and practical match highlighting.
- Separate exact and partial CIN matching, relevance ranking, state/status filters, sorting, and pagination.
- Company cards with the dataset's company name, CIN, state, status, incorporation date, paid-up capital, and former name when present.
- Initial, no-results, loading, error, and retry states.

## Technology stack

- React 18 and JavaScript, bundled with Vite 6.
- Fuse.js for fuzzy name search and PapaParse for CSV parsing.
- Lucide React icons and responsive plain CSS.
- Vitest, jsdom, and React Testing Library for tests.

## Requirements

- Node.js 22.22.2+, 24.15+, or 26+ (required by the current jsdom test environment)
- npm

## Run locally

From the project root in PowerShell:

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). To run the checks and create a production build:

```powershell
npm test
npm run build
```

The original `companies.csv` remains at the project root, and the byte-for-byte identical copy at `public/companies.csv` is served by Vite and copied into `dist/companies.csv` during production builds.

## Structure

- `src/data/companies.js` loads `/companies.csv` and parses/validates its required columns with PapaParse.
- `src/search/companies.js` contains reusable text normalization, CIN matching, Fuse.js name search, filtering, deduplication, and sorting.
- `src/components/CompanyCard.jsx` renders a company record and safely highlights literal query terms.
- `src/App.jsx` handles loading/error/retry, search controls, filters, sorting, result count, empty states, and pagination.
- `src/styles.css` provides the responsive layout, focus states, and reduced-motion support.
- `src/**/*.test.*` contains search, parser/loader, and page interaction tests.

## Search behavior and trade-offs

- Search is case- and whitespace-insensitive. It searches current and former names, and supports multi-term partial name matches.
- CINs are normalized and matched independently of fuzzy name search. Ranking is exact CIN, exact name, partial CIN, partial name, then fuzzy name matches. Queries containing digits do not fall through to fuzzy name matches. Partial CIN matching starts at four normalized characters to reduce accidental matches.
- Fuse.js weights the current name more heavily than the old name and uses a conservative threshold. Search only returns matches rather than fabricating fallback suggestions.
- State and status are applied before search results are ranked; both filters can be combined. Results are paginated in groups of ten.
- Repeated company names are preserved because the supplied records are distinct; company numbers are used as stable keys and duplicate results are removed by company number.
- All records are loaded in the browser from the static CSV. This is appropriate for the included 600-row sample, but a much larger or frequently updated directory would benefit from server-side search and pagination.

## Dataset

`companies.csv` is treated as the source of truth. It contains 600 records with these columns: `company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, and `paid_up_capital_inr`. Blank former names remain blank and are not displayed. Values are loaded client-side from the CSV; the app has no backend and does not present the records as official MCA data. Invalid/missing columns and CSV parsing errors produce a visible load error with a retry action. The static, browser-loaded approach is suited to this small sample; a larger or frequently updated directory would need server-side search and pagination.

## Tests

Vitest and React Testing Library cover exact, fuzzy, former-name, exact/partial CIN, filter combinations, empty/no-match queries, repeated names, malformed CSV, loading errors, UI reset, and result presentation.

```powershell
npm test
npm run build
```

## Static deployment

The application is deployed on Vercel. **Live application:** [https://filesure-company-search-rust.vercel.app/](https://filesure-company-search-rust.vercel.app/)

### Vercel

1. Push the project to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import that repository.
3. Keep the detected Vite settings, or set **Build Command** to `npm run build` and **Output Directory** to `dist`.
4. Deploy. `public/companies.csv` is included automatically in the built output.

### Netlify

1. Push the project to a GitHub repository and import it in Netlify.
2. Set **Build command** to `npm run build` and **Publish directory** to `dist`.
3. Deploy. No server, environment variables, or database are required.

## AI conversation exports

Only original, unaltered AI conversation exports belong in [`ai-chats/`](./ai-chats/). Follow its [export instructions](./ai-chats/README.md) and use the [conversation index template](./ai-chats/INDEX.md). Do not fabricate or reconstruct transcripts, and record public share links only after testing them.
