# Crab Bucket v0.33.84

Crab Bucket is a 50-floor auto-battler. [Play the hosted game](https://crabbucket.gg/) for accounts and online features. The Friends download is a self-contained guest game.

## Build and check

Use Node.js 24. macOS and Linux need the zip and unzip commands. Windows uses PowerShell and its archive commands. No dependency installation, database credentials or Cloudflare access are needed to build or test.

From the repository root run

```sh
node tools/check.cjs
```

This builds both targets, extracts and verifies the ZIP, checks the current release hashes, and runs the gameplay, profile and account suites. Account tests use temporary in-memory databases and simulated credentials. To build without testing, run `node tools/build.cjs`. Windows users can double-click `Preview.cmd` for an offline preview.

| Output | Use |
|---|---|
| `dist/Crab-Bucket-Friends-v0.33.84.zip` | Share this archive. Extract it before opening Crab Bucket.html. |
| `dist/friends/Crab Bucket.html` | Local guest preview. |
| `dist/site/` | Cloudflare Pages output including the account Worker and historical guide pages. |

The website and Friends HTML differ only by the hosted account flag. Google sign-in and online services require HTTPS and the Worker. Offline runs do not upload or migrate into a signed-in account.

## Source and maintenance

- Edit the template, styles and scripts in `src/`. Register each script once in `src/order.txt`.
- The release catalog is `data/catalog.json`. Keep existing IDs and the catalog revision stable because game storage depends on them. Runtime rules and some supplemental items live in `src/items.js`.
- Account source is in `cloud43/server.mjs` and `cloud43/pages-auth.mjs`. The two static reference pages in `cloud43/static/` retain their original content and historical labels.
- `VERSION` supplies the game and archive version. Keep the README and [changelog](CHANGELOG.md) in sync. The verified cleanup baseline is v0.33.73. For a future intentional release, increment VERSION, review the changes and retain its artifact and hashes.
- Generated files belong under `dist/`. The build refuses unexpected files in the two public output directories. Move unexpected files aside before retrying.
- [Release and recovery](docs/release.md) covers publishing and history. Design notes under `docs/archive/` are historical. [New Game+](docs/new-game-plus.md) is a proposal.

## Deployment

The proposed workflow checks pull requests and builds on pushes to main and playtest. Publishing requires a separate manual run on main with the exact reviewed commit SHA. Configure the production environment and protect its token before enabling publishing. See the [release checklist](docs/release.md).

## Release checks

The check command includes 800 simulated runs and writes dist/balance.json. GitHub Actions also displays changes by species. Hosted builds report limited error coordinates and rejection counts to the same site's Worker. Offline games send nothing. See [diagnostics and release tags](docs/release.md#release-tags-and-diagnostics).

## JavaScript source map

Use [src/order.txt](src/order.txt) to find related scripts. Files share one script scope. The builder joins files on the same row verbatim, then joins rows with a newline. Blank rows preserve line numbers in the published HTML. Register each new file once and end it with a newline.

| Area | Start here |
|---|---|
| Combat | `combat.js` for damage and healing, `battle-setup.js` for state, `battle-tick.js` for each simulation step |
| Combat presentation | `battle-sounds.js` and `battle-controls.js` |
| Map | `routes.js` for generation and enemy stats, `map-art.js` for drawing, `map-view.js` for interaction |
| Encounters | `map-bounties.js` and `mutation-offers.js` |
| Runs | `run-identity.js`, `journey.js` for checkpoints and progression, `run-summary.js` for results |
| Loot | `rewards.js` for rolls and healing, `reward-panel.js` for choices, `stat-preview.js` for comparisons |
| Graveyard and Beach | `memorial.js` for history and selection, `memorial-scene.js` for scenery and transitions |
| Main menu | `menu.js`, `corallection.js` and `reef-scene.js` |

For a source-only refactor, run `node tools/check.cjs` before and after. When a matching milestone manifest exists, the check compares every website file with the verified release. Keep existing manifests intact. For an intentional release change, use a new version.
