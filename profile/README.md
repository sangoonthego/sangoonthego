# Sango profile dashboard

Original, dependency-free SVG renderer for the GitHub profile README.

- Edit `config.json` to customize the identity, technology tiles and projects.
- Run `node profile/render.mjs` from the repo root to write light and dark cards and the README.
- Run `GITHUB_TOKEN=... node profile/fetch.mjs` to refresh public data (Node 22+).
- The daily workflow receives the repository-scoped GitHub Actions token. It does not collect private repository details.
- Public repository count and stars are from GitHub's owned public repositories; initial snapshot language share is primary language by repository count (the first successful refresh switches to bytes). Refreshed language share is bytes from non-fork public repositories excluding this profile repository.
- Commits are authored by the configured user in their recently pushed public repositories. Contribution counts and streaks follow the accessible GitHub calendar and may differ from the profile's native totals.
- Unavailable data is displayed as an em dash or an explicit pending message until a successful API refresh. Existing values are retained on a partial API failure.
- The pixel monogram is original, not copied from another profile.
