# Species Identity • v0.28.0 design

Design targets. See CHANGELOG.md for implemented features in the development preview. The playable v0.27.1 build still uses its original tables. Species.xlsx and Achievements.xlsx are new. Only the two new design tabs in Mutations.xlsx are pending. Existing gameplay tabs stay active. Balance values are initial tuning targets.

## Spawn and save rules

Use the Spawn tab in Species.xlsx. Each column is an independent distribution in percentage points. Roll one of 200 equal tickets per random spawn. No second Lobster roll or pity system. Each Mythic has two tickets in each pool, including Blue Lobster. All 16 species can appear from Floor 1, including a King Crab carrying Legendary gear. Enemy rates apply to randomized opponents, excluding saved Fallen builds and scripted encounters.

Persist the next species before showing it on the rim. Reloading or forfeiting before resolving the first encounter preserves it. Completing the first encounter or dying qualifies the next run for one fresh roll. A later death must not award a second reroll. Keep Species viewer overrides in practice. Preserve appearance, gear and passive state on Continue. Forfeits never create Fallen enemies.

## Combat

Stats use percentage points and seconds. Crit is 2x by default. Dodge can reach 100% for players. Start with a 75% enemy cap including Fallen. Stun stops timers, dodge, block and passive procs. Freeze pauses attacks but permits reactions. Only Silence stops item use. Resolve protects against repeated Stun and Freeze. Silence has its own 2s immunity. Reapplications extend duration. Guard against recursive procs.

Frenzy and Undercurrent share stacks across attacking limbs, reset after combat and have no player stack limit. Test enemy limits of +50% Frenzy speed and 25 Undercurrent stacks. Shrimp loses floor(stacks / 2) on direct HP loss or hemorrhage, including crits. Do not double-charge one hit for being a crit. Dodge, full block, full Barrier absorption, poison and burn ticks preserve stacks.

At five Bleed stacks consume five and preserve surplus. Hemorrhage deals 10% target max HP, ignores defense, cannot crit and respects Barrier. Reset between fights. Healing caps at max HP unless modified. HP rewards increase both current and max HP.

## Loadouts

Normal, Oversized and Colossal claws render at 100%, 160% and 250%. One ordinary two-handed weapon takes two Normal limbs with one timer or one Oversized limb. One Colossal claw holds a Colossal weapon. Fiddler's randomly chosen major side must match its equipment slot. Legendary Gigantism advances all limbs once per run without changing attack or speed. Only Fiddler reaches Colossal. Add weight, windup, sand and counterlean to that animation.

Shields replace attacks and can trigger reactive effects. Allow dual shields. Octopus starts with eight independently attacking limbs and full equipment bonuses. Only weapons and shields fit. No head, shell, legs or accessories. Keep consumables, lifesteal and mutations. Show two rows of four slots and two columns of four timers. Combine adjacent slots for two-handed gear. Eight Oversized tentacles allow eight two-handed weapons. Plan a stalemate rule before enabling all-shield combat.

## Turtle

Evolve after zones 1–4. Keep gear and permanent bonuses. Preserve missing HP when max HP grows. Offer one unique mutation from each of three distinct random archetypes, choose one in addition to the ordinary zone reward. Accumulate visuals. Four matching choices unlock a cosmetic title, appearance and achievement. Fortress adds stone plates, Snapping a hooked beak, Ecosystem a miniature forest and Predator razor flippers. Ancient remains largest. Random enemies match zone stage. Fallen Turtles keep their stage, picks and appearance in their death zone.

## Presentation and open decisions

King gets a trumpet, gold glow, proud claw raise and embarrassing fall. Blue Lobster shimmers but plays exactly like Lobster. Ghost fades except for its eyes. Hermit withdraws on block. Snow sheds frost. Land Crab burrows when hurt. Coconut winds up and stomps. Horseshoe flips and revives with golden cracks. Shrimp tail-flips, Mantis shadowboxes, Lobster snaps and Octopus dodges in ink. See Species-Animations.md for earlier notes.

Achievement entries are design targets. Eight Shields is a working name to avoid a duplicate. Reserve Prawn Star and Shrimply Superior for later. Unassigned species achievements, exact proc caps, revive protections, shop tuning and the Frenzy test value remain open.
