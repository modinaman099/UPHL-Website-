# UP Handloom asset replacement guide

The site content is centralised in `src/data/company.ts`. Presentation components never contain project copy or image URLs.

## Images currently used

All current portfolio images are remote Unsplash placeholders and every project surface identifies them as **DEMO**. Replace the URLs in `projects` with approved UP Handloom assets before publishing.

| Content key | Current section | Recommended crop | Recommended minimum |
| --- | --- | --- | --- |
| `project.image` | Portfolio feature, project rail, case study | 16:9 | 2400 × 1350 px |
| `project.beforeImage` | Before/after left layer | Match after image exactly | 2400 × 1350 px |
| `project.afterImage` | Before/after base layer | Match before image exactly | 2400 × 1350 px |
| 3D hero geometry | Hero | No file required | Existing procedural R3F scene |

Prefer optimised WebP or AVIF assets, stored under `public/images/` and referenced as `/images/your-file.webp`. Keep paired before/after images shot from exactly the same viewpoint, with the same dimensions. The comparison uses clipping, so it does not require a pre-made split image.

## Add a project

1. Add the approved image files to `public/images/projects/`.
2. Add one object to the `projects` export in `src/data/company.ts`.
3. Use one of the `ProjectCategory` values so the category filter remains type-safe.
4. Set `isDemo: false` only after names, locations, statistics, and images have been approved for public use. Update the `Project` type at that point if the demo badge should be conditional.
5. Fill the `caseStudy` fields with verified information; do not publish invented metrics or claims.

## Replace the logo

The current text lockup is in `src/components/Navigation.tsx`. Replace that block with an accessible `<img src="/images/logo.svg" alt="UP Handloom" />` once an approved SVG logo is available. Aim for a horizontal vector mark with at least 400 px equivalent width; retain the text alternative.

## Company information

Update `company`, `industries`, `capabilities`, `aiCapabilities`, and `inspectionStages` in `src/data/company.ts`. The technology and inspection UI is explicitly labelled DEMO to avoid suggesting a deployed system or actual project record.
