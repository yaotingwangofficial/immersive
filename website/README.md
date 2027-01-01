# OmniMerse Website

The unified research-series website. The current version focuses on the site shell, navigation, visual system, homepage, and reusable project-page layout. Research-specific content is intentionally left for a later pass.

## Requirements

- Node.js 20.9+
- npm

## Local development

From this directory:

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

## Validation

```bash
npm run typecheck
npm run build
```

## GitHub Pages deployment

The production source is the repository-root `docs/` directory, deployed from `main`.

A GitHub Actions workflow automatically:

1. Installs the website dependencies.
2. Runs the TypeScript check.
3. Builds the Next.js app as a static export with the `/immersive` base path.
4. Copies the generated output to `docs/` and commits it to `main`.

No manual build or generated-file commit is required. Changes under `website/` trigger a new build automatically.

The one-time repository setting is:

- Source: `Deploy from a branch`
- Branch: `main`
- Folder: `/docs`

Expected site URL: https://yaotingwangofficial.github.io/immersive/

For a local static export, run `npm run build:pages`; the generated files are written to the repository-root `docs/` directory.

## Routes

- `/` — series homepage
- `/projects` — project directory
- `/projects/omnimerse` — OmniMerse project page
- `/projects/eye` — OmniMerse-Eye project page
- `/projects/any` — OmniMerse-Any project page

## Design notes

The site uses a shared navigation and footer, a restrained light editorial layout, dark immersive visual panels, and one reusable project-page component. The abstract artwork is CSS-based so that real project media can replace it later without changing the page architecture.
