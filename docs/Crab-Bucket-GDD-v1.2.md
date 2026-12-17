# Crab Bucket
## Game Design Document • v1.2

**Working draft · December 12, 2026 · Browser roguelike · Solo first**

*Everyone wants out. Nobody wants you out.*

A crab reaches the rim, gets dragged down by somebody else’s dead crab, then spends the next month doing exactly the same thing to strangers. That’s the joke and the reason to check back tomorrow.

The player chooses a route, builds a crab and times consumables during automatic fights. A victory earns a place on the Beach. A death leaves a playable opponent in the shared bucket. An item picked off that opponent can carry its original finder’s name through hundreds of future runs.

**Reading guide.** Rules describe the intended game. “Test” marks a first balancing pass or a recommended implementation choice. “Open” marks decisions still needed. “Later” keeps expansion ideas outside the first build. All numerical balance values are subject to playtesting.

| Section | Design question |
|---|---|
| 01 • Start and save | What happens from Play to the first choice? |
| 02 • The climb | How do routes, biomes and encounters differ? |
| 03 • Crabs | What changes with species and size? |
| 04 • Equipment and growth | How does a build come together? |
| 05 • Combat | What happens on each hit, including a tie? |
| 06 • Presentation | What makes the game look and sound like Crab Bucket? |
| 07 • Rewards and Clamazon | What is worth keeping or selling? |
| 08 • The global bucket | Which crab comes back, where and why? |
| 09 • Item history | Whose spoon is it, and who gets credit? |
| 10 • Progress and statistics | What do players and designers learn? |
| 11 • Development | What should the first playable version prove? |
| 12 • Later | Which ideas are worth preserving for updates? |

## 01 • Start and save

### The bucket is the menu

A single low-poly bucket sits in the middle of a beach. The controls sit directly on its front. Keep this vertical order.

1. **PLAY** rolls a new crab.
2. **CONTINUE** restores the active run.
3. **CRABINET** opens the discovery collection.
4. **BEACH** shows escaped crabs and their careers.
5. **GRAVEYARD** shows fallen crabs and their ongoing records.
6. **LEADERBOARDS** shows global standings.
7. **ACHIEVEMENTS** shows earned and undiscovered milestones.
8. **SETTINGS** controls sound, graphics and combat playback.

Friends lives in a corner, outside the stack. Show who’s online. Double-click a friend to open chat. Later, offer Add to Party and Join for available lobbies.

### Opening shot

On Play, the camera rises above the rim, tilts down and dives into the bucket. The randomly selected creature lands in the sand. A King Crab shakes the whole scene. A Shrimp almost disappears. A Baby Turtle needs a moment to right itself. Reveal species, trait, starting stats and a generated name. Account players can rename the crab. Show the first zone and let the player pick a path.

### Run outcomes

| Event | What persists |
|---|---|
| Finish a round | Automatically save the result, location, health, gear, cash, mutations and remaining choices. |
| Quit and return | Continue restores the same run. Quitting between rounds costs nothing. |
| Abandon or reroll | Record one failed run. No corpse, Graveyard entry, enemy submission or inheritance. No fee or cooldown. |
| Die in combat | End the run. Save the defeated build and publish it to the eligible opponent pool. The player loses access to its belongings. |
| Escape | Record a win and move the crab to the Beach as Escaped. It may risk another run in NG+. |
| Guest play | Use a generated name. No persistent personal collection or owner credit. A win goes straight to NG+. A fallen guest can populate the bucket anonymously. |

**Test.** Support one active run per account. If Play would replace a save, offer Continue or explicit abandonment. Save pending rewards before showing them and commit a selection once. Preserve shop stock, purchases, rerolls and backpack changes. A refresh must never create a second reward or reroll an opponent.

**Open.** Decide whether a midfight disconnect resumes at the last action or replays elapsed combat from the original random seed and recorded inputs. Preserve spent consumables either way. Guest continuity ends with the session.

## 02 • The climb

The standard bucket has 50 floors. Every ten floors form a zone ending at a Bucket Baron. Level equals current floor. There is no XP or automatic floor-based stat gain. A Level 20 crab died or currently stands on Floor 20.

Reveal the entire current zone, its biome, paths and boss. Hide later zones. Hover or tap a visible player encounter to inspect the opponent’s stats, DPS, gear, mutations and notable effects. Mystery nodes conceal their contents.

| Floors | Zone | Example biome pool | Example route signal |
|---|---|---|---|
| 1–10 | The Bottom | Sandy Floor, Mud Flats, Shallow Puddle | Snails and small shrimp introduce timing and groups. |
| 11–20 | The Heap | Trash Mountain, Shell Graveyard, Seafood Dumpster | Shell Graveyard favors armored enemies and defensive loot. |
| 21–30 | The Rust | Corroded Walls, Algae Colony, Abandoned Crab City | Poison groups make cleansing valuable. |
| 31–40 | The Scramble | Fishing Net, Barnacle Fortress, Slippery Plastic | Fast packs reward splash and crowd control. |
| 41–50 | The Rim | Sun-Baked Edge, Seagull Territory, The Last Foothold | Inspect the final build and plan the last gear swaps. |

**Test.** Choose one biome per zone. Weight its mobs, loot and Darwin’s Clam choices. Avoid automatic environmental mutations. Offer three to five starting paths that split and rejoin. Ensure at least one reachable shop and recovery node per zone. Routes can force a choice between them.

### First map weights • Test

| Ordinary nodes | Weight | Ordinary nodes | Weight |
|---|---:|---|---:|
| Standard fight | 30% | Group fight | 12% |
| Mystery | 16% | Treasure Clam | 10% |
| Bottom Feed | 8% | Shellraiser | 7% |
| Clamazon | 6% | Rest | 6% |
| Darwin’s Clam | 3% | Molting | 2% |

Apply these weights before route guarantees. Every tenth floor replaces the ordinary roll with a Baron. A mystery can reveal any encounter, including an unexpected fallen crab.

### What can happen at a node

- **Treasure.** A Common Clam holds ordinary loot. Golden favors quality and cash. Giant offers multiple rewards. Pearl guarantees an accessory. A Suspicious Clam may fight back. Defeat a mimic for an unusually good item.
- **Trap.** Some clams are rigged. A failed disarm can inflict Clamydia. Test a temporary poison with a visible duration and cure. Keep the disarm interaction open.
- **Darwin’s Clam.** A spinning DNA helix rises out of the shell. Pick one of three permanent mutations.
- **Rest.** Test a nap restoring 35% maximum HP, grooming to cleanse a condition, or a snack for supplies. A healthy crab still has a choice.
- **Mystery example.** Pay a vending machine 10 Sand Dollars for a consumable, shake it for a risky bonus, fight it or walk away.

## 03 • Crabs

The ordinary Crab has 100 HP, 10 Attack, 10 Defense, a 3-second interval per claw, 5% Dodge and 5% Critical Chance. Its body and both claws start Medium. Roll species from the full available pool. Rare finds should change the plan without making the ordinary Crab a wasted roll.

### Species roster

These are design identities. Exact probabilities and trait values need testing. The first prototype can use a subset.

| Species | Play pattern and trait proposal |
|---|---|
| Crab | Balanced baseline. Just a Crab. |
| Hermit Crab | Tank. Homeowner improves Defense from shell gear. |
| Blue Crab | Seeing Red accelerates attacks as health falls. |
| Fiddler Crab | One Large claw supports an early heavy hitter beside a smaller utility claw. |
| Snow Crab | Rare. Frostbite can freeze on a successful hit. |
| Land Crab | Touch Grass restores a little health on entering a floor. |
| Ghost Crab | Fast dodger. A successful dodge can trigger a counterattack. |
| Coconut Crab | Durable bruiser with partial Defense penetration. |
| King Crab | Huge silhouette, Large starting body and claws, high stats and slow attacks. |
| Shrimp | Fragile and fast. A periodic bonus strike rewards effects on hit. |
| Mantis Shrimp | Fast, hard critical strikes with a chance to stun. |
| Baby Turtle | Starts vulnerable. Evolves every ten floors toward an exceptional tank. A rare Ninja mutation could give it a different build. |
| Lobster | Gameplay identity and trait TBD. |
| Blue Lobster | Rare. Gameplay identity and trait TBD. |
| Horseshoe Crab | Extremely rare. Test Living Fossil as one revival per run at 50% HP before final death. |
| Octopus | Small body, eight Small arms, eight independent weapon slots and no leg slot. Weak early, extraordinary scaling potential. |

### Independent sizes

Body size changes armor access and stats. Claw size only changes appearance and what fits. Mutations may carry explicit tradeoffs of their own. A larger claw alone gives no damage or speed bonus.

| Size | Body modifiers to test | Armor allowed | Claw capability |
|---|---|---|---|
| Small | −20% HP, −10% Defense, +10 Dodge points | Light | One-Claw only |
| Medium | Baseline | Light and Medium | One-Claw, or share a Two-Claw item with another eligible claw |
| Large | +30% HP, +20% Defense, −3 Dodge points | Through Heavy | Hold a Two-Claw item alone |
| Colossal | +75% HP, +50% Defense, −5 Dodge points | All | Also accepts Colossal gear |

Apply body modifiers once. Most armor is Light or Medium. Heavy and Colossal pieces are exceptional finds, generally Legendary or Mythic. Keep left and right growth visibly independent. Test the mixed Small/Medium case by requiring both claws to qualify for a shared grip.

## 04 • Equipment and growth

Equip Left Claw, Right Claw, Head, Shell, Legs and two Accessories. The Octopus swaps two claws for eight arms and loses Legs. A crab owns its 12-slot backpack, three combat consumable slots and a dedicated Sand Dollar balance. Cash takes no item slot. No transfers between crabs.

Between encounters, swap gear, heal, apply pre-fight buffs and choose three combat supplies. During combat, lock gear and the backpack. Only the three selected supplies are available for manual intervention. A saved fallen build fights without a human using supplies.

### Fixed items

### Equipment rules • v1.2

The master workbook defines designs. A generated item points to its design ID and carries the actual bonus rolls, origin and ownership history. Two copies may roll different bonuses. A save must preserve the values on an existing copy when designers change the workbook.

- Rarity is fixed. Use Common, Rare, Epic, Legendary and Mythic. A named item's fixed stats never reroll. The designer chooses which extra stats can roll on each specific item, including niche combinations such as a hat with Block. Negative stats should be deliberate tradeoffs.
- Rewards increase a crab's base stats for the run. Add weapon Attack to base Attack. Weapons set their own attack interval. Two-claw weapons generally hit harder and take longer. A shared weapon has one attack timer. An eligible Large claw wielding one alone leaves the other claw free.
- Shields react to incoming attacks. A shield replaces that claw's normal attack. Allow two shields even with zero attacks. After Dodge, roll each equipped shield independently, combine successful Block Amounts and apply Defense to the remainder. A full block can proc On Block but cannot proc On Damage Taken. Reflection, retaliation and stun are possible item-specific effects. Decide a fair stalemate rule before ranked play.
- Identical accessories stack. Each passive has its own roll and cooldown, including separate copies. Allow natural chains, such as Crit → Poison → Heal → Barrier. Test one activation per passive copy per chain, a hard chain limit and no recursive reflection.
- Rare set pieces work alone. An item can belong to at most one set. Count distinct design IDs for each threshold. Two copies grant both ordinary bonuses but only one set credit. Let players combine sets. The tooltip should show the active bonuses and missing pieces.

### Supplies and inventory

Each copy takes one space. Three fish occupy three spaces and may fill all three combat slots. Allow back-to-back activations without a global cooldown. Player supplies last until used or death. AI opponents cannot use them. Only heals and friendly buffs are eligible before combat. Offensive supplies require live combat. Freeze and Stun still allow consumables. Silence prevents use.

Healing can be spent at any HP, including full. Cap HP at the current maximum. At 80/100, a 25-point heal restores 20 and wastes 5. A future OverShell mutation could convert that excess to a barrier. Give consumables the same five fixed tiers, with straightforward effects.

Deeper zones improve selection odds. Do not multiply an existing item’s stats by zone.

| Rarity | Typical equipment design | Example |
|---|---|---|
| Common • White | One primary stat | Plastic Fork adds Attack |
| Rare • Blue | Primary and secondary stat | Boxing Glove adds Attack and Attack Speed |
| Epic • Purple | Multiple stats and a triggered effect | Reinforced Boxing Glove can stun |
| Legendary • Orange | Exceptional stats and a distinctive effect | Electric Eel chains hits between enemies |
| Mythic • Red | Extreme stats and a build-defining passive | The Hand of Cod makes critical hits strike every enemy |

Armor usually grants Defense. Add other fixed stats or roll pools per item.

### Mutations and companions

Mutations use the five rarity tiers, have no slot cap and survive into NG+ and fallen builds. Molting offers physical changes. Suspicious food can force a random change or debuff. Regular evolution at ten-floor milestones belongs to Baby Turtle.

| Example | Gameplay | Visual |
|---|---|---|
| Big Meaty Claws | Grow a claw. An explicit tradeoff could add damage at a speed cost. | One ridiculous oversized pincer |
| Spiky Boy | Return damage on hit | White or light gray spikes |
| Third Arm | Add a weapon slot | Awkward extra limb |
| Single Parent | A baby crab inherits a fraction of the parent’s stats | Tiny crab alongside the player |
| Cleaner Shrimp | Occasionally cleanse a debuff | Shrimp circles the shell |

**Test.** Companions attack or support automatically, take area damage and return next fight if defeated. Check that multiple pets remain readable alongside eight attacking arms.

## 05 • Combat

Both sides begin at the same instant. No initiative roll. The first claw swings at 0 seconds, the other at 1.5 seconds for a basic crab. Each repeats every 3 seconds. Faster claws can overtake slower ones. Octopus starts four arms in each wave. Test starting the second wave halfway through each participating arm’s own interval.

Attacks and triggered effects run automatically. There is no Instincts editor. Players shape fights through builds, scouting and timed consumables. Health persists between fights. Common healing drops, rest, purchases and passive recovery keep a climb alive.

### Calculation sheet

Percentages in these equations use fractions unless labeled points. Keep internal precision and round display values only. A weapon affects its own timer unless an effect explicitly says global.

| Quantity | Rule |
|---|---|
| Attack | (Species Attack + applicable flat bonuses) × (1 + summed Attack bonuses) |
| Interval | Base seconds ÷ (1 + summed speed bonuses). Require a positive denominator. |
| Raw damage | Attack × a random factor from 0.90 to 1.10 × the rolled critical multiplier |
| Damage after Defense | Raw damage × 100 ÷ (100 + effective Defense) |
| Effective HP | HP × (1 + Defense ÷ 100), before Dodge or healing |
| Dodge | At 0–50 raw points, use that percentage. Above 50, use (100 − 2,500 ÷ raw points)%. Floor negative totals at zero. |
| Expected DPS | Sum Attack × [1 + Crit Chance × (Crit Multiplier − 1)] ÷ Interval across active attack timers. |

DPS estimates direct attacks before enemy defenses, conditional effects, pets and consumables. The base crab produces 2 × 10 × 1.05 ÷ 3 = **7 DPS**. Against 10 Defense and 5% Dodge, expected sustained damage is about **6.05 per second**. A shared weapon counts once. At +25% speed a 3-second claw takes 2.4 seconds. At 250 raw Dodge points the target dodges 90% of hits.

### Critical ladder

Each full 100% of Critical Chance guarantees one tier. Roll the remainder for one extra tier. Each tier adds the normal critical bonus. With default 200% Critical Damage, 125% chance gives 2× on 75% of hits and 3× on 25%. Labels progress through Critical, Super, Mega, Ultra and WTF. Damage can continue climbing.

### Simultaneous resolution • Test

Collect all actions due at one timestamp before removing anyone. Resolve hits, dodges, damage, immediate reactions and eligible revivals together. If both sides are dead after that batch, both die. No tie advantage, loot or escape. Award **Two Crabs, One Grave**. In a swarm, killing one enemy while others survive is a loss. Test mirrored fighters, reflected damage and a lethal poison tick alongside a revival.

### Effects and groups

### Status effects and control

Reapplication extends the remaining duration on one icon. At one second of Poison, another three seconds produces four seconds, without a second damage stream. Display whole seconds rounded up. Poison uses flat damage modified by the build. Burn deals percentage damage each second. Test 3% of maximum HP. Bleed stacks last until combat ends. Test five stacks for a burst of 15% maximum HP on that hit. Consume those stacks and retain the remainder. Clear ordinary effects after fights. Rare conditions may explicitly persist.

Freeze pauses attacks and their timers. Reactive effects continue. Stun also suppresses passive and reactive triggers. The two share Resolve, shown below the claw timers. Test breaking free after four seconds of lost control, three seconds of immunity, and decay of half a point per unaffected second. Do not count simultaneous control twice. Silence leaves attacks running but stops consumables and passive triggers. Limit continuous Silence to five seconds, then require a two-second immunity gap after any Silence.

Test single foes, pairs, packs of three to six and a tank with support. Start with the nearest living target. Cleave hits neighbors, splash shares damage, chains jump, explosions reward kills and contagion spreads status. Tune total pack pressure with its combined opening volley in mind.

## 06 • Presentation

### Visual reference guide • v1.1

Render all in-game labels and numbers in uppercase. Keep the original spelling of account names in storage. Use heavy cream arcade lettering on midnight navy panels, cream outlines and yellow selections. Keep green for HP and healing. Use a five-petal Sand Dollar shell wherever cash appears. Keep the back arrow in the upper left.

| Screen | Interaction and visual rules |
|---|---|
| Main menu | Mount the eight buttons on the bucket. FRIENDS sits top right. Escaped crabs wander, interact and leave tracks. Hover for names and click for profiles. An empty beach is a new account. |
| Spawn | Show A CRAB HAS LANDED, a live species model, six stats and the innate trait. The die changes the name only. START CLIMB reveals routes. |
| Map | Use the actual equipped, mutated crab. Later, show all party members together. Free-standing models replace round tiles. Commit to a path for several floors before another fork. No sideways travel. |
| Map key | Sword for combat, coral clam for treasure, heart for rest, Sand Dollar for Clamazon, question mark for mystery. Small skull for Shellraiser, large skull for Baron. Add a crab badge to player-created bosses. |
| Combat | Place HP, L and R in one label column outside three stacked tracks. Add a thinner Resolve track beneath them. Center values on the green HP track. Yellow attack timers share its width. Compact effects sit just below with a visible gap, no tiles, mirrored from the outside edges inward. Seconds appear bottom right. |
| Backpack | Rotating preview, seven ordinary equipment slots, mutation badges, four-by-three storage, three combat supplies and cash. Keep inherited item records in the Crabinet. |
| Clamazon | Jeff types inside a giant coral clam with mint lining. Show a single title. A little winged clam follows a curved trail. The opened delivery clam stays intact while the purchase bobs and slowly turns inside it. |
| Victory | Compare three cards. Always label the doubled payout as TOTAL. After player combat, show the full equipped set and current selection before committing to one inheritance. |
| Darwin's Clam | A small angular pink and cyan DNA helix floats above the lining of a lime clam. Three choices display rarity, effect and EVOLVE. Test hovering to preview physical changes. |
| Crab Cam | Use black X pupils on the body and normal square pupils on the soul. Keep the victor dancing in the background. Pair the death recap with a cause-specific line such as GONE TOO SPOON. |

Damage digits look like chunky faceted 3D objects. Use a sword for ATTACK, a boot for SPEED and a matching-size dizzy spiral for STUN. Tooltips distinguish an attack speed bonus from the interval in seconds. For a shared weapon test a single full-width timer. For Octopus test two rows of four small timers.

### Browsing past runs

**BEACH.** Select a wandering survivor to show its name, ESCAPED, species, escapes and highest floor. INSPECT opens its inventory, equips, supplies, mutations and stats. Show DEATH IS PERMANENT above ENTER NG+ and offer a confirmation before committing. Keep item performance and history off this profile.

**GRAVEYARD.** Show a searchable roster on the left, selected ghost and headstone in the middle, statistics on the right. Search names, gear and mutations. Sort by recency, kills, win rate, floor, Baron appearances or global rank. Filter by species, zone, difficulty, Baron status and favorites. Use crowns for Barons and a small marker for new victories. A collapsible roster leaves room for the scenery.

List HIGHEST FLOOR, CRABS CUCKED, CRABS COMBATTED, WIN RATE, GLOBAL RANK, CHOSEN CRAB and CUCKED BY. VIEW BUILD opens the death snapshot. Keep individual item histories out of the Graveyard. Test opening the leaderboard at the selected rank.

**CRABINET.** Use a wooden cabinet with brass hardware. Each cubby shows only a full low-poly item or a silhouette with a question mark. Reserve the crab model for the large equipped preview. Separate aggregate PERSONAL STATS from ITEM HISTORY for each origin. Test sliding drawers when paging.

### Four screens for review

| Screen | Proposed decision | What to verify |
|---|---|---|
| REST STOP | Nap for 35% of maximum HP, remove one debuff or receive a random consumable. | Show actual recoverable HP. Explain disabled choices when healthy or clean. |
| MYSTERY | A vending machine offers a drink for 10, a risky shake, combat or a free exit. | Show the current balance and risk before committing. Keep the drink random. |
| LEADERBOARDS | Open on GLOBAL with FRIENDS as a filter. Feature the top three and pin the selected crab's rank. | Never confuse the highlighted crab with the player's account. Use the same kill count as Graveyard. |
| ACHIEVEMENTS | Display a trophy shelf with locked and earned medals. Selecting a medal shows the requirement and status. | A mutual death earns TWO CRABS, ONE GRAVE exactly once even after reloading. |

### Style A

Use the approved minimalist low-poly look. Think cheap late-1990s console models. Flat colors, faceted shells, bent stick legs, wedge pincers and oval shadows. Two white cube eyes sit on stalks of varying heights. Center each pupil. No mouth, no eyebrows. Let oversized gear, physical mutations and awkward timing carry the joke.

Frame both opponents across a small arena. Feet stay planted through attacks. Keep health, attack timing, status icons and the three supplies visible. Test pause and 1×, 2× and 3× solo playback. The player should still recognize an incoming hit behind the numbers.

| Beat | Picture and sound |
|---|---|
| Hit | Extend, bop, retract. Both eye stalks wobble independently. Oversized gear tips the attacker forward. |
| Critical hit | Brief shake, cheap burst of particles, bass-heavy bonk. Escalate with critical tier. |
| Dodge | The body slides sideways while the legs stay where they were. |
| Stun | Dizzy rolling eyes and orbiting stars. |
| Freeze / Poison | Blue tint and chunky ice around legs or a full cube. Green tint, fumes and bubbling for poison. |
| Death | Flip upside down, spill equipment, twitch legs. Ring a funeral bell as a transparent crab soul rises. |
| Victory | Expressionless side steps and alternating raised claws to a short original dance loop. |

### Damage numbers

Stack bold, outlined arcade digits upward. Pop on impact, then drift and fade. Use warm orange for normal damage, yellow through red, purple and rainbow for rising crits, green plus signs for heals and distinct MISS or IMMUNE feedback. Test compact numbers, reduced motion and muted shake for busy fights.

### Crab Cam

Test slow motion when both sides fall below 15% HP. Zoom in, lower the music and add a heartbeat. Keep supplies usable during the close call. Once a lethal result is settled, briefly hold the impact and cut to the victim. The replay never changes the result.

A critical hit launches the victim, ice shatters, a spoon flattens and an absurd overkill leaves a pile of gear. For mutual death, pull back to two upside-down crabs, two ascending souls and two slightly out-of-sync bells. Nobody dances.

> NOBODY WINS  
> The bucket remains undefeated.

Offer Always, Close Battles Only, Bosses Only and Off. Let players skip.

## 07 • Rewards and Clamazon

Pay Sand Dollars on every completed floor. For each ordinary victory offer exactly one equipment roll, one consumable roll and one visible random base-stat increase. Take one plus ordinary cash or skip for twice the base payout in total. One group fight pays once. Test a gain equal to the zone number, in points for HP, Attack and Defense or percentage points for Attack Speed, Dodge and Critical Chance. Keep gains for the current run.

A player-crab victory offers one equipped item or the double-money skip. Never expose backpack contents. A full bag requires discarding an existing item before claiming a new one. Discarding pays nothing. Only shops pay for sales. Separate buy and sell values make carrying an expensive off-build item a strategic choice. Mythics can appear on Floor 1. The following odds are starting points.

### Loot odds • Test

| Zone | Common | Rare | Epic | Legendary | Mythic |
|---|---:|---:|---:|---:|---:|
| The Bottom | 65% | 22% | 9% | 3% | 1% |
| The Heap | 56% | 27% | 11% | 5% | 1% |
| The Rust | 46% | 31% | 15% | 6.5% | 1.5% |
| The Scramble | 35% | 34% | 20% | 9% | 2% |
| The Rim | 25% | 35% | 25% | 12% | 3% |

Use these for generated gear rolls. Improve generated elite and boss drops. A real opponent’s equipped loot stays authentic. Track how often inherited gear bypasses natural scarcity.

### Jeff, CEO of Clamazon

Jeff stands behind a folding table. Buy something and he types with his claws. A delivery clam falls from the sky, bounces twice and opens to reveal the purchase. Stock three weapons, three armor pieces, one accessory and three consumables. Allow buying, selling and whole-shop rerolls.

### Sand Dollar targets • Test

| Payout or cost | Bottom | Heap | Rust | Scramble | Rim |
|---|---:|---:|---:|---:|---:|
| Standard fight | 5 | 8 | 12 | 18 | 25 |
| Bottom Feed | 7 | 11 | 16 | 24 | 35 |
| Shellraiser | 12 | 18 | 28 | 42 | 60 |
| Bucket Baron | 25 | 40 | 60 | 90 | 125 |
| Treasure Clam | 10 | 15 | 25 | 35 | 50 |
| Other floor | 3 | 5 | 8 | 12 | 18 |
| First reroll or small heal | 5 | 8 | 12 | 18 | 25 |
| Common gear | 10 | 15 | 22 | 32 | 45 |
| Rare gear | 25 | 38 | 55 | 80 | 110 |
| Epic gear | 50 | 75 | 110 | 160 | 220 |
| Legendary gear | 100 | 150 | 220 | 320 | 440 |
| Mythic gear | 250 | 375 | 550 | 800 | 1,100 |

Start at zero. Multiply the first reroll price by the reroll number within that visit. Reset at the next shop. Test resale at 30% of the fixed item price, rounded down. A Zone 1 Rare sells for 7. Taking it to sell later earns more than skipping a standard 5-dollar fight reward, but costs a backpack slot and a trip to Jeff.

## 08 • The global bucket

### Matchmaking

Save the species, appearance, name, floor, difficulty, equipment, permanent stats, mutations and companions at death. Rebuild the opponent from that snapshot. Test starting at full build HP with no transient buffs or manual supplies.

Match the same difficulty and zone, within one floor of death. A Floor 20 crab can appear at 19 or 20. A Floor 21 crab can appear at 21 or 22. A Floor 24 crab can appear at 23–25. Never cross the zone seam. Generated enemies fill gaps while player populations grow. Prioritize eligible player crabs as supply improves. Keep dedicated biome encounters for variety.

| Tier | Role |
|---|---|
| Bottom Feed | Ordinary eligible fallen build, including surprise fights |
| Shellraiser | Elite player build with a stronger record |
| Bucket Baron | Zone boss drawn from top eligible performers |

**Test.** For a Floor 30 boss, consider deaths on 29 and 30 in the same bucket tier. Rotate among up to 50 qualified contenders per zone and difficulty. Give new candidates trial fights. Rank for eligibility using recent results with enough appearances to judge them. Retire weak performers from the boss pool. Public kill ranking stays separate. Seed suitable bosses until enough qualified builds exist.

Only Barons earn titles. Keep the title after demotion. Use the dominant build as a scouting hint, such as The Concussion Specialist for Stun or The Refrigerator for Freeze. Count Chosen Crab on an actual boss appearance, once per encounter.

### The Beach and The Graveyard

Escaped crabs wander the Beach. Open a career card to inspect a survivor or send it into the next difficulty. Make the risk explicit. Death is permanent even after several victories. A player needs a surviving eligible crab for each attempt. Carry gear, supplies, backpack, cash, permanent stats, growth, mutations and pets. Each NG+ bucket draws from its own fallen survivors.

A dead crab’s Graveyard card continues to collect results. Show the build, its killer, strongest effects, current rank and Baron history. Friends’ crabs may receive extra matchmaking weight later, always within eligibility rules.

**Open.** Decide the NG+ floor count, maximum tier, entry health and how to normalize floor comparisons if the layout changes. Keep 100-floor and special-rule buckets separate until tested.

## 09 • Item history

**Credit follows the original find.** A mob drop or treasure clam starts a new history when taken. A player-crab kill offers one inherited copy. The selecting player adds to the existing history and never replaces the original finder. The defeated opponent keeps its saved loadout for future battles.

| Event | str33m3r’s Spoon | Dave’s Spoon |
|---|---|---|
| str33m3r finds a Giant Spoon in a clam. Dave independently finds one on a mob. | 0 loots | 0 loots |
| Alex defeats str33m3r’s fallen crab and chooses the spoon. | 1 loot | 0 loots |
| Jo defeats Alex’s fallen crab and takes that same line of spoons. | 2 loots | 0 loots |
| Alex later claims another copy from the original fallen crab. | 3 loots, 2 unique players | 0 loots |

History is cosmetic. Never increase power based on kills or previous owners. Preserve the exact stats and rolled modifiers on inheritance. Keep the item name fixed. Show the original finder, ownership chain, kill records and best floor in the item information panel. Separate natural finds start separate records.

### Keep ordinary history small

- **Item type** identifies the fixed equipment definition used for aggregate balance statistics.
- **Origin** identifies a particular original find. Keep Original Crab, Original Owner when registered, Times Looted and Unique Looters. Show the item name and finder together.
- **Claim** records a completed selection once. A descendant carries the same origin. Count each registered looter once per origin for achievements. Test excluding self-loots and anonymous guests from Unique Looters while keeping completed claims in Times Looted.
- **Test.** Treat a new Clamazon purchase as a fresh origin. Distinguish Jeff’s delivery clam from an inherited reward. Preserve anonymous guest origins without exposing an account name.

Use 10 and 50 distinct looters of one origin as the first account milestones. Give credit even if the original crab died months ago. Reserve the full chain of every owner for Singular items.

## 10 • Progress and statistics

### Crabinet

Start empty. Reveal entries through play and preserve discoveries for account players. Track species, gear, consumables, mutations, enemies and biomes. Test silhouettes for undiscovered entries. A discovered page shows the model, effects, flavor text and personal results. Discovery never gates access to ordinary gameplay content.

### Crab card labels

| Label | Counting rule |
|---|---|
| Crabs Cucked | Opposing crabs defeated. Count a mutual kill for each eligible crab. |
| Crabs Combatted | Individual crab opponents faced. Separate this from encounter count for groups. |
| Win Rate | Test won encounters divided by completed encounters, with mutual deaths counted as losses. |
| Highest Floor | Furthest floor reached, displayed with difficulty. |
| DPS | Expected direct damage per second from Section 05. |
| Cucked By | Show the killer’s player name when available. Use a crab or mob name for anonymous and generated kills. |
| Chosen Crab | Number of times selected and faced as a Baron. |
| Rank | Global position by Crabs Cucked. |

Keep active-run results separate from post-death defenses so a player can tell how well their build performed without them. Test using post-death kills for the global fallen leaderboard. Use Title Case for player-facing statistics.

### Item performance

Count a run once per item type when equipped for a battle, even with two copies. An NG+ attempt starts another run. Show Runs Used, Successful Runs, Failed Runs and Escape Rate. Active runs stay out of the denominator. Abandonment counts as failure and is also tagged separately. Example: two wins, one death and one abandonment produce a 50% escape rate.

For balance reviews, compare offers, selections, actual use, early sales and survival after acquisition. Segment by floor, species, difficulty, acquisition source and balance version. Compare similar opportunities before buffing an unpopular item. A late item’s high escape rate may simply mean its owners already survived 48 floors.

### Achievements

**Two Crabs, One Grave** is the first confirmed achievement. Trigger on a mutual knockout. Keep the name **Crab Mentality** reserved. Candidate achievements include defeating your own fallen crab, losing to a friend, escaping as a Shrimp and equipping all eight arms. Test account-only achievement tracking without stat rewards.

## 11 • Development and playtest plan

The v0.3.9 browser sandbox reads an Excel catalog. It supports fixed stats, seed-based test rolls, sets, a subset of triggered effects and three combat supply slots. Imported items reuse existing models. Test copies are free. This is not the run economy. The shop, persistent gear histories, reward selection, shared grips, dedicated shield loadouts and a playable floor loop remain future milestones.

| Milestone | What the player can do | Evidence to collect |
|---|---|---|
| Combat sandbox | Watch two equipped crabs fight, intervene and see Crab Cam. | Are alternating hits readable? Are effects funny after repeated fights? |
| First bucket | Play ten floors of The Bottom with branches, Jeff, clams, rewards and a local fallen pool. | Can a player explain a loss and choose a different route next run? |
| Full solo climb | Clear five zones, visit both collections and risk a survivor. | Track health, spending, run length and abandoned rolls. |
| Global bucket | Use accounts and guest mode, fight saved builds, inherit items and compare ranks. | Verify repeat claims, guest attribution, boss selection and population gaps. |

### Proposed first playable build

Keep account services out of the first ten-floor test. Use a local profile and a small generated opponent pool. Store the rules version, starting random seed, encounter outcomes and player inputs so a saved fight can be reproduced. Keep combat calculations independent of visual playback. An online version would validate shared results on the server.

1. **Fight first.** Start with Crab, Fiddler and Ghost Crab. Verify staggered attacks, a shared grip, Dodge, Stun, Poison, healing and a mutual death. Show the same final HP and winner at every playback speed.
2. **Make choices matter.** Build one Sandy Floor route with a split, a second fork and a reunion. Test six weapons, three armor pieces, two accessories, three supplies and three mutations. Include a swarm and one splash effect.
3. **Close the loop.** Reach a generated Floor 10 Baron. Save a defeated build, meet it in an eligible later fight and inherit one item. Demonstrate abandonment and reload without duplicating a reward.
4. **Review the run.** Ask whether players understood their loss, could identify the next attack and saw a reason to choose another path. Expand only after testing those questions.

Open questions include disconnect behavior, mixed claw displays and crowded status rows.

### First acceptance checks

1. Play moves the camera through the rim. Naming and route selection follow the species reveal. Friends remains outside the menu stack.
2. Quit after picking a reward. Continue restores the same route, item, balance and HP without paying twice.
3. Abandon a bad roll. Record exactly one failed run. No grave, opponent or dropped gear appears.
4. Equip one fast glove and watch it overtake the other claw. A Two-Claw weapon shared between claws produces only one timer.
5. Force a mutual knockout. Both souls rise, neither crab dances and the achievement fires once.
6. Defeat a fallen crab with a full bag. Let the winner inspect every equipped item and make room for one. Confirm only one successful claim.
7. Reproduce the spoon example. Check both original finders, unique counts and aggregate item usage.
8. Finish Floor 10. Verify only eligible Barons appeared. For the full climb, repeat the boundary checks through Floor 50.

### Questions to answer through play

Test standard battles around 10–20 seconds and bosses around 30–60. Measure how often a player can heal without sacrificing every build reward. Track early exits separately from genuine deaths. Watch for unwinnable regeneration loops and overwhelming pet swarms. Decide whether any fallen-only adjustment is justified after testing counters. No blanket 10% reduction is assumed.

## 12 • Later updates

### Singular • concept only

One authentic instance of a named item exists globally. Its first natural drop is exceptionally rare. Once claimed, remove it from ordinary drops. Selling it returns it to the wild pool. Keep a complete ownership history, including discoveries, escapes, transfers and losses.

A dead holder can guard the item until defeated. For an escaped holder, wait seven days of inactivity before removing the equipment and making a guardian version eligible as a Baron. The escaped crab survives. Prevent simultaneous claims from creating two originals. A slightly weaker replica for a second claimant is a possible consolation prize.

Open questions include what resets inactivity, which bucket hosts the guardian, whether it eventually becomes the final NG+ boss, and whether its encounter needs a modest reduction in power. Keep the first item, achievements and announcement details open for a community update.

### Other possibilities

- Friends, private lobbies and up to four-player co-op with scaled groups, route voting and lobby joins.
- Seasonal resets, special-rule buckets, longer climbs and a possible story mode. Keep incompatible builds in separate populations.
- A competitive race and fallen-crab competitions remain shelved. No paid entry, cash rewards or wagering in the core game.

**Next design review.** Walk through a ten-floor run from the first drop to the first Baron. Look for a real choice between healing, buying gear and keeping an accessory that might counter the boss.

