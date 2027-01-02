
## Crab Bucket UI conventions
- Use Corallection’s All Slots filter in src/style.css (.slotFilter) as the reference for dropdowns. Anchor the control within its header and size it for the longest option. Changing selection must never resize or reposition the control or surrounding layout.
- Keep labels left-aligned on one line. Reserve space for the white downward chevron, vertically centered and inset from the right edge by about 36% of the control height. Reuse the Corallection chevron and navy fill.
- Check every option at each supported layout size. Keep the leaderboard podium free of a floating crown.
- Use fixed-size, centered, uppercase buttons for view switches like GLOBAL and FRIENDS. Follow Graveyard tabs with ivory borders, navy inactive buttons and yellow selected buttons with dark text. Avoid underline-only tabs.
- For scrollable game lists, follow the Graveyard names and Sack mutations lists. Hide the scrollbar, contain vertical scrolling, support wheel, touch and keyboard input, and keep surrounding controls and headers stationary.
- Before adding a UI element, look up the closest existing game component and reuse its markup, SVG, styles and interaction states. Prefer shared components over copies. Apply this to new screens and edits. Preserve the distinct roles of close controls, ordinary actions, selected tabs and dropdowns.
- For modal X buttons use Crab Card (#profileClose and closeArt in src/profile.js) and Friends (.crewClose in src/style.css). Use a square navy #102c50 button with rounded corners, yellow #ffda23 stroke, centered white rounded X at 55%, and no shadow. Scale the 42px side, 3px stroke and 9px corner radius together. Keep consistent header insets, accessible Close labels and visible keyboard focus.
- For standard actions reuse matching buttons from the same type of modal. Use centered uppercase text, no decorative arrow characters, no shadows, equal heights and consistent border weights, radii and spacing for adjacent actions. Keep BACK text-only. Preserve player-entered capitalization.
- Match existing modal navy, ivory outlines, yellow accents, title lettering and game icons. Keep panels centered within the game frame and controls anchored while content changes. Check longest labels, selected states, scrolling and close behavior on desktop and mobile.
- Display game-authored text in uppercase, including hints, status messages, tooltips, canvas labels, dropdowns and Crab Card shadow DOM. Keep player usernames, typed messages and private conversation content in their original case. Apply casing at display time without changing saved data or game IDs.
- Keep mobile gameplay landscape-only. Preserve the active run and pause combat behind the portrait rotation prompt. A Settings fullscreen toggle is a future idea, separate from the orientation requirement.
- Beach is the only starter avatar background (bg 1). Keep background unlocks for later and hide the picker while only Beach is available. Card skins are separate.
- Future unlockable Crab Card backgrounds to explore include Moonlight (stars and moon reflections), Volcanic (embers and lava), Winter (snow), Coral Reef (bubbles and fish), Pirate Cove (ships and lanterns), and Abyss (bioluminescent creatures). Keep Beach as the animated starter.
- Reuse the Tidal Screen Friends dot for menu notifications. Use the shared solid green (#55f400) circle at .78cqw without an outline or shadow. Keep labels centered when a dot appears.
- Place equipped and selected achievement checks in the upper-right corner using the existing green ownedTick artwork. Keep clear of the label without shifting content.

## Development workflow
Start from synchronized main on a short-lived feature branch. Open a pull request and require passing builds, gameplay, account and balance checks before merging. Keep main as the only permanent branch. Batch small changes locally. Use targeted tests and share relevant previews during development. Save version bumps, full release checks, pull requests and deployment for when the owner says “push live” or a meaningful feature is complete. Keep routine logs local and updates concise. Publish those tested releases to crabbucket.gg unless the owner asks to hold them. Verify the live version and guest gameplay after publishing. Hold drafts and any changes the owner asks to keep local. Before removing any files, features, assets, branches or release history, verify the game works, check recovery copies and ask the owner for explicit permission for that removal. Never automatically delete merged branches. Verify again after approved cleanup.

## 360° model previews
Use previewReturn from src/rotation.js on every interactive model. Rotate freely while held, then return to that model's starting yaw via the shortest arc over 300 ms on release, cancellation, blur or arrow key release. Cancel the return on renewed input and respect reduced motion. Keep pinch zoom independent. Anchor walking and standing crabs to the sand using their visible footprint.

Use “Consumable” and “Consumables” for the item category in all player-facing copy.

## Mystery encounter titles
Give each Mystery encounter a distinct title gradient in crabFont. Keep the shared dark outline and 3D lettering. Use moonstone blue for The Black Pearl, lavender for Sea Witch, jackpot gold for Crab Casino molten orange for Blacksmith and teal for Shipwreck.
