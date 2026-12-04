---
'@anm/design-system': minor
---

The package now carries its own docs: `dist/docs/USING.md` (setup, rules, reporting gaps, updating and renaming, for people and agents), `llms.txt`, `llms-full.txt` and every component page, so a project reads the docs for the version it has installed. `npm run pack:local` builds and packs to `.pack/design-system.tgz` at a fixed path. Component pages show the Tailwind (`theme.css`) and plain (`styles.css`) style imports.
