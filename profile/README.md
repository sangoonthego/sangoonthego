# Sango profile dashboard

A self-contained charcoal pixel-terminal GitHub profile. The dark palette uses graphite, warm ivory and restrained amber; light mode uses warm ash with an equivalent contrast hierarchy. The original V2 renderer uses SVG, embedded typography, accurate brand icons, public data and motion that respects reduced-motion preferences.

- `node profile/render.mjs` regenerates 26 displayed SVGs (both themes) plus legacy combined project previews and README.
- `node profile/test.mjs` verifies render output, icons, embedded font, reduced motion, calendar/streak logic and escaping.
- `GITHUB_TOKEN=... node profile/fetch.mjs` refreshes public data. The scheduled workflow runs once daily with a repository-scoped token; no private repo names or commits are collected.
- Current visible contribution calendar was seeded from the public GitHub profile's last 365 days. The snapshot uses public GitHub search for authored commits and opened PRs/issues; the regular GraphQL refresh uses available GitHub contribution totals, which may differ. Stars and repo totals cover owned public repos. Languages use bytes across non-fork public repositories (excluding this profile repo).
- Portrait is a fixed 40×40 sample of the owner's publicly visible GitHub avatar. See `assets/README.md` for artwork, font and icon provenance.
- Edit `config.json` to customize content. Project cards link to verified public repositories when configured. No third-party runtime hosting or scripts in the SVGs.
