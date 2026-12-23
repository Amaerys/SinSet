# SinSet (the built site): read this first

**Never edit anything here by hand.** This branch (`main` of Amaerys/sinset) holds the finished build of SinSet, the owner's training log, and Cloudflare serves it at https://sinset.citrusgrove.dev/. The files in `assets/` are machine-made, and the next release replaces them.

## Where the source is
The branch `app-source` of this same repo. Its `CLAUDE.md` is the full repair guide: code map, data, traps, what to do when something breaks.
```
git clone --branch app-source https://github.com/Amaerys/sinset sinset-src
```

## How a release gets here
In the source: raise the version, commit, run `scripts/gate.sh`, then
`GATE_BUILD=<the build it passed> bash scripts/publish.sh <path to this clone> "SinSet x.y.z: what changed"`.
The script refuses a build the gate did not pass, or a clone that is behind GitHub. It replaces everything here except its KEEP list, commits, and pushes `main`. Every push to `main` goes live through Cloudflare Workers Builds (Worker `sinset`).

## Files that belong to this repo, not to the build
- `wrangler.jsonc`: Cloudflare's settings. Without it nothing deploys.
- `.assetsignore`: repo files Cloudflare must not serve. A new hand-made file needs a line here and a place in KEEP in `scripts/publish.sh`.
- `README.md`, `CLAUDE.md`, `.nojekyll`, `v5/` (sends very old bookmarks on).

## Check, and go back
- Check: the newest commit on GitHub has a green "Workers Builds" check, and `/sw.js` on the site starts with the new `VERSION`. A phone keeps its version until "Update" is tapped.
- Go back: Cloudflare > Worker `sinset` > Deployments > Rollback, or `git revert` the release commit and push. Then fix the source, or the next release brings the fault back.

## If something looks wrong
- **The site does not change after a push:** the "Workers Builds" check on the commit, then `wrangler.jsonc` and `.assetsignore`.
- **One phone shows the old version:** the update bar in the app, or Settings > Sync, backup & data > "Repair app". The data stays.
- **Anything inside the app:** the guide in `app-source`.
- The owner's data is never in this repo. It is on the owner's devices and in the owner's Google Drive.
