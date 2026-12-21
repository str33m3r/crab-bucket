# Crab Bucket v0.33.31

Open [the offline playtest](dist/Crab-Bucket-v0.33.31.html) after downloading it. See [the checkpoint notes](docs/Checkpoint.md) for the current workflow, design decisions and pending ideas.

## Earlier development notes (v0.33.1)

Clamazon appears on one path on floor 6 of each zone. Hover to compare, select to pin, then confirm. Selling removes the selected item immediately upon confirmation. The first refresh costs 5 and each additional refresh costs 2 more that visit. Weapon rate labels compare against a bare claw. Comparison rows measure the change against the equipped build.

Nine new mutations cover poison, bleed, crits, healing, blocking, cash and attack speed. Offers shuffle by seed and floor. Test with node tests/mutations.cjs.

Development preview. Normal runs read Species.xlsx for combat stats and independent player and enemy odds. The rim roll survives refresh and early forfeits. The viewer displays species info without changing the next run. Octopus has eight independently timed grips. Turtle advances base stats across five stages. Test combat with node tests/species.cjs.

Still planned: Turtle-exclusive mutation choices and visual paths, achievements, full passive VFX, and tuning. Royal Inheritance currently has one eligible Legendary equipment item. Practice uses the legacy sandbox. Use a new save for this preview.


## Working on another desktop

Clone this repository in GitHub Desktop. Open the downloaded HTML in dist to play offline. Saved runs live in the browser profile and do not travel with the repository.

Keep main playable. Switch to develop for edits, pull before starting, then commit and push before changing desktops. Merge tested changes into main and tag releases. The stable starting point is v0.27.1.

## Project layout

- src contains gameplay, rendering and UI. order.txt sets the script order.
- data holds the four master workbooks. The build generates generated/catalog.json and the playable files in dist.
- docs contains the [game design](docs/Crab-Bucket-GDD-v1.2.md) and species notes. Design plans can include features still in development.
- references contains art and the embedded beach background.

Use Node.js and PowerShell (pwsh outside Windows). Run **node tools/build.cjs --preview** for development. For a new release, increment VERSION, run **node tools/build.cjs**, then verify as described below.

## Playing

Open dist/Crab-Bucket-v0.33.31.html in a desktop browser. Select Species on the title screen to rotate each model, reroll cosmetics, cycle sample gear and preview Turtle stages. Select Play to start with the rim species.

Run node tools/build.cjs --verify and node tests/models.cjs from this folder. The optional tools/roster-preview.cjs uses Playwright, Chrome and sharp.

Open dist/Crab-Bucket-v0.33.31.html in Chrome or Edge. Choose Play, Continue or Crabinet to access Battle Room. Settings controls sound. Friends, Graveyard, Leaderboards and Achievements are placeholders. Use the same file and browser profile for saved progress.

## Spawn looks

A run’s existing seed chooses each eyestalk height and a subtle width variation. A Fiddler’s oversized claw can appear on either side. In species runs the larger claw gets the heavy attack and longer cooldown. The Beach records the player’s cosmetic seed with each new escapee.

## Playing a run

The Fresh build opens directly into a run. Browser storage is required for checkpoints and unlocks. Discoveries unlock only after defeat, completion, ending or replacing a run. Eligible discoveries include gear taken into combat, supplies used, and acquired mutations. Battle Room offers rematches and independent builds against any rival. Older releases did not track usage.

Hover or focus a map node to view encounter stats. Question marks conceal a seeded fight, recovery fight, clam, find or chest until selected. Choose gold nodes to travel through each 10-floor zone. The six existing fighters stand in for mobs. Fresh opponents start with reduced HP and attack and scale with floor. A heart marks fights that restore up to 25 HP on victory. Skulls use the existing fighters. Dedicated bosses, shops and inheritance remain future work.

Inspect inventory at the reward screen. Green arrows mark improvements and red arrows mark reductions per compatible slot. A shorter attack interval is better. Average block is the sum of chance times block amount. Compare passives separately. Select gear, a supply or a base stat and normal cash, or skip for twice the displayed cash. Each zone pays a random amount in its own range (4–6, 6–10, 10–14, 14–22, 20–30). A full bag requires confirming a free discard. Choices and cash persist in the run.

The seed places peaceful rooms on split paths. A clam offers a mutation, a beach find offers one item and a chest offers a choice. Locked chests cost 4, 7, 10, 15 or 20 sand dollars by zone. Walking away still uses the floor. A cleared normal run saves its seven equipped slots locally for the title beach. Up to eight escapees appear together, with larger groups rotating. Every tenth floor grants a free choice, including a final Battle Room unlock after floor 50. Owned mutations are always active. Toggle unlocked mutations in Battle Room. Inspect effects with hover, focus or tap.

## Stat rewards

Edit data/World.xlsx, Zones columns H–M, to tune each stat independently. Attack adds to both claws. HP raises both current and maximum HP. Timings include equipped gear and permanent bonuses. DPS includes both attack intervals and average double damage from Crit. Temporary fight effects, target defenses and triggered damage are excluded. Crit and Dodge grant 1 to 5 percentage points by zone.

## Editing game content

Keep one working folder. Edit the four files in data/ and keep their filenames. Save as .xlsx, then double-click Preview.cmd on Windows with Node.js installed. It rebuilds the catalog and opens dist/Crab-Bucket-Preview.html. Run it again after each edit. You can also run node tools/build.cjs --preview. The reader uses Windows PowerShell or pwsh on other platforms. No npm install is required.

- Items.xlsx drives equipment, consumables, item passives, sets and modifiers. PassiveExamples is a scratchpad. Keep the ten starting IDs and their types. The optional Load Excel button tests an Items workbook locally. Starter data restores the built-in catalog.
- Mutations.xlsx holds descriptions and linked effects. Inspect permanent mutations under Equipped. Selections persist for rematches within this session. The current workbook includes OverShell, Steady Shell and Big Pincers. New effect handlers still require code.
- Enemies.xlsx drives names, base stats and rival equipment for the six existing fighters. Gear columns apply to opponents. Player starting inventory and species-specific mechanics stay in code.
- World.xlsx stores draft zones, rarity percentages, encounters and shop offers. Search for zone in Catalog to review the odds. Zone odds and stat gains apply to run rewards. Encounters and shop offers are planning data.

Row 2 is the schema. Keep columns in order. Use plain values from row 3 down. IDs stay stable across renames. A validation failure stops the build. Fix the named row and retry. A new content revision ignores earlier temporary Catalog imports. Published HTML stays unchanged.

## Testing status effects

Search Catalog for Slow, Weakness, Armor Break, Blind, Regen or Thorns by item name or effect. Add a copy and right-click it. Use Regen and Thorns in the backpack or during a fight. Equip debuffs for battle. Each timed effect queues additional doses under one icon. Each dose uses its own strength. Blind checks before Dodge. Armor Break reduces Defense by a percentage. Weakness reduces direct attack damage. Thorns returns flat damage only when a direct attack takes HP. Reflected damage cannot reflect again.

## Building a release

Change VERSION and CHANGELOG.md for a new release, then run these commands.

    node tools/build.cjs
    node tools/build.cjs --verify
    node tests/content.cjs
    node tests/run.cjs
    node tests/effects.cjs\n    node tests/rewards.cjs

The build regenerates generated/catalog.json and embeds the same data in a standalone HTML file. Never edit generated files by hand. The verification command compares the published game with a fresh compile. Combat regression tests compare the original balance, so review intentional balance changes before updating expectations.

tools/schema.json defines column names and accepted choices. tools/read-books.ps1 reads Excel values locally. tools/content.cjs checks relationships and calls the in-game item validator. See src/order.txt for script order. The simulation uses mock browser controls. Check rendering, touch, sound, save and reload in a browser too.

## History and recovery

This snapshot has no remote repository. On a Windows machine with Git and PowerShell scripts enabled, tools/start-history.ps1 initializes a new local repository with the archived baseline and v0.16.0 as tagged commits. Use it only on this initial snapshot. Keep later work on branches and tag tested releases. No upload is required.

To roll back without Git, open the archived HTML. Keep a copy of the whole source ZIP for each release. Loadouts use browser storage with key crab-bucket-loadouts-03. Different local HTML paths can have different storage. Renaming a file does not guarantee transfer of saves.

## Current scope

Player loadouts are editable. Rivals have preset equipment. The Catalog previews passive mutations by ID, name and description. Mutations are sandbox toggles. Runs track HP, Sand Dollars and base stat gains. Gear scatters on defeat. Permanent inheritance, the shop and full floor progression are pending.










Equipment effects live in data/Items.xlsx on Passives. Each copy rolls once per chain, with at most 32 eligible rolls per chain. Test with node tests/chains.cjs and node tests/grips.cjs.

## Every release
Run node tools/package.cjs with jszip available after verifying the build. Always provide both the standalone HTML and the shareable Playtest ZIP containing Crab Bucket.html and How to Play.txt.
