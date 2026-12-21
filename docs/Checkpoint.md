# Crab Bucket development checkpoint

## v0.33.31 · Sand Bucket

Work on develop. Keep main stable until a release is approved. Save local changes and deliver a downloadable playtest for each version. Sync GitHub at agreed milestones or before switching computers. Check the remote head and avoid overwriting concurrent changes.

Start from src and src/order.txt. Build with node tools/build.cjs. Verify with node tools/build.cjs --verify and run node tests/milestone.cjs from the repository root. This focused test uses simulated game state and does not replace a browser playtest. The checkpoint build includes the seven additional items and two Deep Salvage set bonuses from data/extra-items.json after compiling the workbooks. The catalog revision identifies the underlying workbooks. Keep supplemental rows unique if moving them to Items.xlsx.

## Design decisions

- Fixed 16:9 gameplay, inset modals, uniform close buttons and keyboard navigation. Keep the look low-poly, with round eyes and no mouths.
- Snails share a tapered body with varied stalks. The Urchin Snail drops its living rider for a second fight before rewards.
- Four Barons rotate through the first four zones. Floor 50 repeats the first at higher stats. Baron Bones uses dark crimson and ivory with a crowned skull. Sir Puffs-a-Lot inflates at half health. Jam's four outer tentacles roll poison and her center tentacle stuns. Ham doubles damage and stuns on the third hit.
- Ham's silver nail is cosmetic. A possible equipment drop from Ham is a design idea only. No stats or drop chance have been approved.
- Future candidates include eel, stingray, giant clam and starfish. Check current implementation before adding species. Shrimp and Mantis Shrimp already exist.
