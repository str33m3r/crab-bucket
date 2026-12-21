# 0.33.31

Sand Bucket milestone covering v0.33.2 through v0.33.31. Includes the updated title, menu and inventory layouts, combat effects and audio, gear placement, new equipment, snail family, Sea Urchin and four Barons. See docs/Checkpoint.md.

# 0.33.1

Clamazon inventory viewer, overall block chance, dark Hermit shell opening and sand settling for dropped gear.

# 0.33.0

Run names, Graveyard friend files, Shore Thing biome, combat cues, projected equipment drops, refreshed map markers, keyboard skips and landscape guidance.

# 0.32.5

Adjusted Clamazon shell, wallet and delivery spacing. Updated Boo, Frenzy, Living Fossil, Bruiser and Knockout art.

# 0.32.4

Unified rarity draws, sealed shop shells, white and red Silence, new mutation symbols, shared helmet mesh and inverted anchor.

# 0.32.3

Species symbols and shared mutation rolls, post-zone-one enemy curve, fitted inventory art, open helmet, round clam pearl and smaller Clamazon shell.

# 0.32.2

Clamazon side layout and quick buy, new node and parcel, whole upgrade stats, visible Chill buildup, pre-fight supplies, fitted gear and combat effects.

## 0.32.1

Responsive shop with 3D Jeff, shell and purchase-only delivery.

## 0.32.0

Clamazon, paired grip comparisons and signed attack rate labels.

## 0.31.8

Aligned Sack equipment, clarified block amount and added Bell Ringer to Boxing Glove.

## 0.31.7

Shared combat healing colors with healing symbols, selected both A designs and refined Dodge and Royal Jelly.

## 0.31.6

Reuse the map heart for HP, revise Dodge, three mutations and three items.

## 0.31.5

Added 3D stat rewards, revised items and three mutation icons. Ice Cube retains its ice ID.

## 0.31.4

Revised seven mutation symbols. No changes to combat or species.

## 0.31.3

Shared glove and giant claw geometry, revised Feeding Frenzy and rounded item silhouettes.

## 0.31.2

Rounded mutation symbols and shared the crab claw mesh with Big Pincers.

## 0.31.1

Reworked the mutation icons as low-poly symbols without cartoon faces.

## 0.31.0

Nine new mutations cover poison, bleed, crits, healing, blocking, cash and attack speed. Offers shuffle by seed and floor. Test with node tests/mutations.cjs.

## 0.30.0

Added six equipment effects, shared chain guards and independent item cooldowns. Moved heavy gear into Items.xlsx.

## 0.29.0

Paired grips, Gigantism and Colossal weapons.

## 0.28.3 through 0.28.5

Hotkeys, replay skip, hybrid timing, starting mutations and scrollable mutation details.

## 0.28.2

Filter Octopus drops, isolate defeat poses, support quick supply actions, smooth stuns and preserve fractional attack timing.

## 0.28.1

Show innate passives separately in Mutations and anchor eyestalks beneath hats.

## 0.28.0 — Species Identity preview
Development preview. Normal runs read Species.xlsx for combat stats and independent player and enemy odds. The rim roll survives refresh and early forfeits. The viewer displays species info without changing the next run. Octopus has eight independently timed grips. Turtle advances base stats across five stages. Test combat with node tests/species.cjs.

Still planned: Turtle-exclusive mutation choices and visual paths, two-handed and Colossal loadouts, Gigantism, achievements, full passive VFX, and tuning. Royal Inheritance currently has one eligible Legendary equipment item. Practice uses the legacy sandbox. Use a new save for this preview.

## 0.27.1 - Stable checkpoint
Aligned victory earnings and skip currency, increased skip text contrast. Existing gear placement retained.
## 0.27.0
Grounded Species previews with zoom, scaled sack shadows, continuous steel rim, broader sword, currency icons and hover-only mouse inspection. Cached battle result and landed drops, optimized model projection. Gear fitting concepts are separate from gameplay.
## 0.26.0

- Plain title beach, clean steel rim, Species viewer with shared scale, larger King Crab, white Crab name, turtle hats, curling flippers, varied blooms and shoulder accessories.
- Teal sack, one route crossover per zone, adaptive HUD names, green recovery and shorter clam prompt. Run node tools/check26.cjs to verify names and routes.

## 0.25.0

- Side accessories, strapped tray, shell markings and plants, inset octopus arms. Ten mutation models.
- Flat controls, route merges, chest costs, title beach and frame pacing. Use tools/review25.cjs to check connectivity and generate art sheets.

## 0.24.0

- Catalog meshes, shared turtle limb sockets and textured moss, octopus colours and suckers, parallel tray mount.
- Species name palette, contact shadows, meter alignment, hit outlines, map and sack refinements. See tools/boards.cjs for visual comparisons.

## 0.23.0

- Forearm tray and centred cuff, straight tails, shell bands, turtle growth and openings, ancient canopy, octopus rings.
- Shell Sand, fixed desktop centering, revised map, sack rival summary, speed selector and hit palettes.
- Slow-motion replay stays still until impact. Run node tools/layout-check.cjs for balance widths and colour preview.

## 0.22.0

- Continuous pincer meshes, independent eye heights, updated species, camera zoom and gaze.
- Steel bucket, shared faceted zone floor, map and sack layout, revised battle meters and reward slot order.
- Polygon lettering, longer Crab Cam hold and delayed results. Run node tests/view-controls.cjs for Chrome interaction checks.

## 0.21.0

- Shared resting and equipped pinchers, padded gloves, new turtle, octopus, hermit and mantis meshes. Locked model viewer framing.
- Weighted roster for player and encounter appearances. Species use existing combat profiles. Models can override the next player roll.
- Escape pauses a run. Confirm forfeit to clear it, or save outside combat.

## v0.20.0
- Keep combat item targets stable between ticks. Direct model rotation with pointer or arrow keys. Rounded Coconut Crab abdomen. Follow the selected creature from the rim through impact and recovery.

## v0.19.0
- Live title models, closing grips, surface spiral, tapered mantis segments, revised turtles and curled tentacles.

## v0.18.0
- Sixteen cosmetic roster models including five Turtle stages and four Octopus palettes.
- Shared left and right grip sockets, six additional Octopus attachment points, preview equipment and 360-degree rotation.
- Model selection persists with the run and does not change combat stats.

## v0.17.2
- Per-run cosmetic eye heights (including mixed heights), shell widths, and either-side Fiddler major claws.
- Consistent appearance in the intro, map, Sack, battle/replay, and for newly escaped Beach crabs.
- Reddish-orange standard Crab with the approved Button mesh and low idle pose.
- No gameplay, catalog, or save-key changes.

## v0.17.1
- Rebuilt only the standard Crab as Button: coral facets, large uneven round eyes, and low, forward inward-facing pincers at rest.
- Standard Crab claw gear attaches to the existing animated arms through grip points; Button appears in the Sack, map, drop-in, arena, and saved escapees.
- Based on v0.16.0. Other fighters, game data, and save schema are unchanged.

## v0.16.0
Uppercase UI, drawstring sack, automatic supply refills, owned reward indicators, simplified routes and oversized combat lettering.

## v0.15.0
Walking beach guest, uppercase menu, map inspection cards, 3D backpack, type-first tooltips and spaced resolve meters. Crab Cam replays up to 2.5 seconds for losses, ties, close wins (15 HP or less), Baron floors and flagged player fights.

## v0.14.0
Branching sand map with equipped player, mystery rooms, silver-trimmed chests, enemy stats and a larger Backpack button. Restored beach title artwork. Hover gear for per-slot stat previews.

## v0.13.0
Animated title crab with pointer tracking. Independent landing pose and longer descent. Gear and supplies fill compatible empty slots before backpack storage. Matching HP and attack bars with cooldowns.

## v0.12.0
Map HP meter and currency, peaceful treasure branches, and a persistent beach of escaped crabs in their winning gear.

## v0.11.0
Beach menu and skippable bucket drop. Shared gear meshes, 3D map pieces, equipped player marker, exaggerated reactions and layered backpack.

## v0.10.0
Bank discoveries at the end of each run. Add zone mutations, route scouting, visible DPS, active set highlights and revised fight controls.

## v0.9.0
Desert routes, Battle Room unlocks, combined HP previews and one-point Crit and Dodge rewards.

# Crab Bucket changes

## v0.8.2
- Labeled before and after stat cards, fixed backpack footprint across tabs and a sandy vertical map with a grid toggle. Both maps use the same route graph and rewards.

## v0.8.1
- Separate stat gains per zone, before-and-after reward comparisons, and filtering for ineffective bonuses.

## v0.8.0
- Fresh start edition, branching crab map, permanent mutation choices and art, reward backpack and per-slot stat comparison, variable zone cash and six stat icons.

## v0.7.0\n- Added a separate standard-fight run, post-battle rewards, zone rolls, checkpoints, inventory replacement and a scrolling Mutations tab. Matched the Silence icon outline.\n\n## v0.6.0
- Added Slow, Weakness, Armor Break, Blind, Regen and Thorns with six test consumables, searchable by effect. Added opt-in mutation controls and spreadsheet-driven passive triggers for the arena.

## v0.5.0
- Compile four Excel masters into a checked offline catalog. Preview.cmd opens a rebuild without modifying releases. Fighter stats and opponent loadouts now come from Enemies.xlsx. Mutation and zone previews appear in Catalog.

## v0.4.4
- Snail, Defense Down shield and Thorny Vine selected. Thickened Stun outline and removed Haste trails. Artwork only.

## v0.4.3
- Shared status art in src/status-icons.js. Updated Stun, Silence and Haste. Slow, Weakness, Armor Break, Blind, Regen and Thorns have preview art only.

## v0.4.2
- Shared battle icons for Freeze, Poison, Burn, Bleed, Stun, Silence, Haste and Barrier. Old Sardine and Hot Sauce use their own item art.

## v0.4.1
- Epic Coffee heals 20 HP, clears Freeze and gives 25% attack speed for six seconds. Repeated drinks add time. Legacy ink poison rows upgrade automatically. Poison and Burn use distinct icons.

## v0.4.0
- Stitched backpack with straps, buckles, carry handle and zipper. Names use title case. Optional Mutations rows appear in Catalog as passive previews only.

## v0.3.9
- Import Excel equipment, consumables, sets, modifiers and passives from the backpack Catalog. Add test copies and restore starter data.
- Apply equipped bonuses only. Add status and block effects and a 180-second simulation limit for stalemates.

## v0.3.8
- Allow healing at any HP in combat and in the backpack, capped at the crab’s maximum. Using a fish at full HP consumes it for zero HP.

## v0.3.7
- Limit offensive consumables to live combat. Show the actual recoverable HP before using fish.

## v0.3.6
- Right-click gear to equip or store it. Right-click supplies to use or pack them. Pre-fight effects expire on reset or rematch.

## v0.3.5
- Show claws and accessories above head, shell and legs in the backpack.

## v0.3.4
- Hover to inspect items and select one to compare compatible destinations. Preview uses a copy of the loadout.

## v0.3.3
- Center boxing gloves on both wrists and adjust the dropped glove pivot.

## v0.3.2
- Adopted Crab Bucket throughout the current game and used Arena for the backpack exit.
- Split the single file into source modules and added repeatable builds, checks, design references and a rollback snapshot.
- Retained existing combat rules and save key.

## v0.3.1
- Added the climbing crab, pointer tracking and drag-to-equip.

## v0.3.0
- Added the backpack, wearable gear, live stats and supply assignment.

## v0.2 series
- Added the 3D battle arena, stacked HUD, gear drops and three randomized knockout sequences.

## v0.1
- Introduced the combat sandbox.










