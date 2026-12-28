# FileSure Company Search

A responsive, client-side company directory search built with React and Vite. Its only company-record source is the supplied sample CSV; the app does not fetch or imply access to official MCA records.

## Requirements

- Node.js 22.22 or newer (or Node.js 24.15 or newer)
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
- CINs are normalized independently of names: exact CIN, then CIN substring, then exact names, partial names, and Fuse.js fuzzy name matches. Queries containing digits do not fall through to fuzzy company names, avoiding unrelated CIN results. Partial CIN matching starts at four normalized characters to reduce accidental matches.
- Fuse.js weights the current name more heavily than the old name and uses a conservative threshold. Search only returns matches rather than fabricating fallback suggestions.
- State and status are applied before search results are ranked; both filters can be combined. Results are paginated in groups of ten.
- Repeated company names are preserved because the supplied records are distinct; company numbers are used as stable keys and duplicate results are removed by company number.
- All records are loaded in the browser from the static CSV. This is appropriate for the included 600-row sample, but a much larger or frequently updated directory would benefit from server-side search and pagination.

## Dataset

`companies.csv` is treated as the source of truth. Blank former names remain blank and are not displayed. The interface labels these records as sample data and does not present them as official MCA data. Invalid/missing columns and CSV parsing errors produce a visible load error with a retry action.

## Tests

Vitest and React Testing Library cover exact, fuzzy, former-name, exact/partial CIN, filter combinations, empty/no-match queries, repeated names, malformed CSV, loading errors, UI reset, and result presentation.

```powershell
npm test
```

## Static deployment

### Vercel

1. Push the project to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import that repository.
3. Keep the detected Vite settings, or set **Build Command** to `npm run build` and **Output Directory** to `dist`.
4. Deploy. `public/companies.csv` is included automatically in the built output.

### Netlify

1. Push the project to a GitHub repository and import it in Netlify.
2. Set **Build command** to `npm run build` and **Publish directory** to `dist`.
3. Deploy. No server, environment variables, or database are required.

No deployment has been performed by this project setup.
