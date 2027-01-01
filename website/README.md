# OmniMerse Website

The OmniMerse project website presents the paper and six generated audiovisual examples.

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

## Published content

The homepage is also available at `/projects/omnimerse/` for existing links.
The static export includes the six MP4 clips from `OmniMerse/assets/`.

## Spatial playback

The interactive panorama uses four-channel AmbiX audio in `website/public/foa/`.
Each 48 kHz PCM16 file has the same stem as its MP4. The channel order is W, Y, Z, X
(ACN/SN3D). Each clip uses one gain for all channels to preserve the sound field.
The player rotates a cube of eight virtual speaker directions with the view and
renders the signals through the browser's HRTFs. Use headphones. Sound starts on
user interaction. The hero and all six examples share the same draggable camera
and spatial decoder. While the sound field loads or if decoding fails, the
player uses the fixed binaural track embedded in the MP4.
