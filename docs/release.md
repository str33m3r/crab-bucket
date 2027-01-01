# Release and recovery

## Review baseline

| Reference | Commit | Purpose |
|---|---|---|
| main and tag v0.27.1 | 6ec8f00bb1b318630ed371232077e4e61e3e267e | Original stable checkpoint |
| develop | edcd7369352b649a783bb0624dcda39ddbfffee7 | Separate v0.33.31 work, tooling, achievements workbook, tests and offline releases |
| playtest and publish-playtest | 19c64f065c4146905db7a6415137f09da7ff3f8d | Verified v0.33.73 production source |

Main is an ancestor of both lines. The two playtest branches are identical. Develop has 24 commits outside playtest, and playtest has 47 outside develop. Preserve the older branch and compare features individually. Merging its entire tree would reintroduce old builds and overwrite current assumptions.

## Proposed workflow after approval

1. Review this cleanup against the verified playtest commit. Integrate the reviewed tree into main through a pull request. Verify the resulting tree on main. Keep all previous branches intact during the transition.
2. Use short-lived feature branches from main and pull requests with the verify job required. Keep the production token in the production environment, restrict deployments to main, and configure a required reviewer where available.
3. Run `node tools/check.cjs` on Node 24. It builds offline and hosted outputs, verifies the package, runs the root gameplay and profile tests, and runs two account suites with simulated identities. The command never calls a deployment service.
4. For future releases, bump VERSION and update the release notes together. Open the extracted Friends file in a clean browser profile, start a guest run and check the map, combat and rewards. Review the hosted artifact separately. Never test against real player records.
5. To publish only after approval, manually dispatch the workflow on main with the full reviewed SHA. A blank input performs checks only. The job downloads the same artifact that passed tests, and publishes only dist/site. The existing Pages project needs its current production branch, DB binding, GOOGLE_CLIENT_ID and CLOUDFLARE_API_TOKEN. No migrations run here.
6. Compare the public homepage hash with the reviewed index. Retain the verified source commit, site, Friends ZIP and hashes in a durable release archive. Workflow artifacts expire after 30 days.

Until the transition is reviewed, the existing workflow on publish-playtest can still deploy on branch pushes and playtest tags. Do not use either as a staging area. Review branch-specific workflow files before changing any refs.

## Historical material

The original v0.33.73 tree contains the old Excel import pipeline, reference workbooks, v0.27.1 HTML builds, generated catalog, Windows-only checks and visual review tools. They are outside the active build. Use a separate directory to inspect them, for example

```sh
git archive --format=zip -o original-0.33.73.zip 19c64f065c4146905db7a6415137f09da7ff3f8d
git archive --format=zip -o develop-0.33.31.zip edcd7369352b649a783bb0624dcda39ddbfffee7
```

The old field guide identifies its own historical v0.33.44 snapshot. Its bytes and the attack bar examples are preserved to keep the website identical. Use Corallection for current in-game values. Design references are not build inputs.

## Rollback

Keep the last known-good deployment and immutable release archive. After separate approval, use the previous verified Pages deployment or republish its exact archived site. Do not reset account data, change bindings, migrate saves or rewrite Git history to roll back a frontend.

## Release tags and diagnostics

The original branch names above describe the audit. Main is now the sole permanent branch. Verify the game and get explicit owner approval before removing anything, including merged branches.

The first verified merge from 17d09f9 tags that already shipped baseline v0.33.73. Future manual releases check for an unused version and create vVERSION after deployment. If tagging fails after publishing, check the deployment SHA and retry just the tag job. Never move an existing tag.

After deployment, filter Cloudflare Worker logs for crab-client-error. Confirm log collection and retention in Cloudflare before relying on historical results. The format is version, kind, line and column separated by colons. Inspect the exact tagged site HTML at that location. Promise rejections report zero coordinates. Treat reports as untrusted signals. This captures uncaught errors in the hosted page, with a maximum of three distinct reports per page load. It cannot detect tab termination or failures before the listener starts. No application database writes. Normal network metadata may be processed by Cloudflare.

## Balance checks

The fixed upgrade policy plays 50 seeded runs per species. Compare dist/balance.json and the Actions summary with tests/balance-0.33.78.json. The approved Baron equipment baseline includes bonus pickups. The previous tests/balance-0.33.76.json remains available for comparison. The prior tests/balance-baseline.json records v0.33.73. These are regression probes, not human player win rates. A change of at least two mean floors or four escapes in either direction for any species fails the check. Investigate before updating a baseline. Keep previous results and obtain approval for changes to balance or existing baselines.
