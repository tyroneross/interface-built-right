# Versions and releases

`package.json` holds the version. release-please copies it to
`.release-please-manifest.json`, `.claude-plugin/marketplace.json` and
`universal/tools.yaml`. Do not edit those by hand.

| Where | What it serves |
|---|---|
| npm: `@tyroneross/interface-built-right` | The published release |
| GitHub Packages: same name | The published release |
| Claude Code and Codex plugins | The commit they were installed from, including its `dist/` |

## How a release happens

1. Work lands on `main`. CI must pass, including the check that `dist/` matches `src/`.
2. release-please updates its release pull request with the next version and changelog.
3. The owner runs `gh workflow run release-weekly-merge.yml`. It merges that pull
   request only if CI on `main` passed, then publishes to both registries.

Every release raises the patch number (`always-bump-patch`), even when it adds
features. Read the release notes for behavior changes.

Commit subjects must start with `feat:`, `fix:` or another Conventional Commit
type to appear in the changelog.

Setup for each registry is in [docs/PUBLISHING.md](docs/PUBLISHING.md). Notes for
each version are on the [releases page](https://github.com/tyroneross/interface-built-right/releases).
