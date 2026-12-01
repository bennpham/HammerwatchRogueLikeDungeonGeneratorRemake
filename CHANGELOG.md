# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-01

### Added

- **A showcase campaign for the Steam Workshop (`npm run showcase`).** A command-line release tool, not part of the app's UI. It generates every stock campaign preset (23 of them) on its own random seed, plays them all with the Dungeon Rebalanced player preset, and merges them into one campaign behind a hub level. The hub is a large open desert floor with the party in the middle and one blue portal per preset, in rows by preset group. An NPC stands beside each portal; hit it and a speech bubble names where the portal leads ("Classic: Castle (default)"). Each preset keeps its own chain of levels and its own victory orb, so the run ends wherever a party finishes. `--seed N` reproduces a build byte for byte (the seeds used go to `showcase/seeds.txt`), `--only` builds a few presets for a quick look, and `--install` packs the result into Hammerwatch's `levels/` folder. The speech bubble is copied from the game's own Temple of the Sun hub but has not been played from a generated level yet; `--no-bubble` falls back to text that appears when the party walks up to the NPC.
- **Open-folder buttons and an optional campaign summary.** The install panel has two buttons that open Hammerwatch's `editor` and `levels` folders in the file manager. An opt-in checkbox writes `dungeon<seed>_description.txt`, a plain-text summary of each level (theme, size, rooms, monsters, items, special rooms, gates and notes), beside the `.hwm` on install, beside an exported folder, or at the root of a zip. It is never written inside the campaign folder, so LevelPacker never packs it, and it changes no seed's output. Whether the game ignores a `.txt` in `levels/` has not been checked yet.
- **Claude Generated Open World presets.** A new preset group, after Claude Generated, of six campaigns that put islands in the play order: **The Lost Entrance** (an oasis island of four disguised buttons among eight plates, then three floors and an Anubis fight, about 45 minutes), **Breakout** (two floors with no town, an ambush-heavy dry-grass island on a 600-second storm, then the escape floor, about 35), **Manhunt** (three islands of fixed fugitive bosses with no buttons and no trails, a town, and the lich in a temple arena, about 50), **Archipelago** (one island of each biome, objectives climbing to two bosses on a mesa-ringed frozen island, no floors, about 60), **Surface and Depths** (islands and floors in turn, then the only town and a two-boss finale, about 75) and **Storm Front** (three islands on 300, 240 and 180 second storms, then a two-minute survival arena, about 30). Orders that put an island before the end are stored explicitly, since worlds sort last by default.
- **World audit fixes (A1 to A8).** Site capacity now scales by the measured packing (0.85 of the square estimate: 13, 62 and 264 sites at 128, 256 and 512), and counts the camp disc; the last world's orb is hidden once on load; encounters read a flood retaken after the landmarks, and the post-scatter proof covers packs, tripwires, plates and caches; validation warns about a large ambush type or plate swarm and counts them in the actor estimate (the doodad estimate now includes landmarks, the camp and plates); a plate's payload no longer lands on the portal or the arrival. A property test sweeps size, coast, margin, safe radius, hub, plateaus, landmarks and biome together.
- **The World tab.** Worlds are edited like arenas: an on/off switch, a sub-tab per island (Add world appends one, Remove takes one away, at most 20), and sections for the island (biome with its note, size, coast, water margin, camp or bare start, landmarks, prop density), terrain (Flat, Hills and Highlands shortcuts, labelled Mesas without stairs on desert and frozen), objectives (buttons, bosses through the same random-or-lineup editor as arenas, safe radius, checkpoints, trails), monsters (a theme per act or temple, the full pool picker), packs and ambushes (Off, Light, Normal, Heavy, plus weighted ambush types), loot and mystery plates (from the campaign's mystery pool, with the disguise), timer and music. A World presets row sets Explorer, Treasure hunt, Monster island or Speedrun, each behind a confirm. Messages anchor on the field that is wrong.
- **Worlds in the floor order and the preview.** A world is a `W1` chip in the Floor order tab, swappable with any other kind and allowed last (only a lobby may not end the campaign). The floor, lock, arena, lobby and dungeon forms now count worlds when they repair a stored order, so adding a world or changing the floor count no longer drops it. The preview draws an island's land, water, shore, trails and solids with marks for buttons, bosses, ambushes, packs, loot and mystery plates, and shows what the build had to say (such as "3 of 5 plateaus fit") under the map.
- **The AI preset assistant knows worlds.** Its prompt teaches `world=1`, `worlds=N`, every `world<i>` key with its format and `W<n>` in `levelOrder`, that a world may end the campaign and is not an arena, and that one missing from `levelOrder` goes last. A failed safe-radius or capacity check now comes back with the fix spelled out. To make room the Frozen Descent worked example was replaced by a short world example (the prompt went from 31,981 to about 24,100 characters).
- **A caution on the level-50 player preset.** In the preset dialog's Player tab, Endgame (level 50) now says it outlasts every timer and flattens every campaign preset.
- **World terrain: mesas on desert and frozen.** The plateau fields (`world<i>Plateaus`, `PlateauMin`, `PlateauMax`) raise blocks of rock inside a desert or frozen island instead, because theme h has no ledge art and frozen's stock stairs are the castle's grey stone (frozen raises mesas by decision, not plateaus). A mesa has no top and no stairway: it is rock mass marked in the coast's own mask before the wall matcher runs, so the same cliff pieces ring it, the same closure proof shuts it (the fence model on desert, the solid model on frozen, whose rock is roofed like the canyon), and nothing can stand on or in one. Each mesa keeps a full gap of open ground (4 tiles, 6 under the castle's wall art) from the coast, the start and other mesas, and is dropped if the matcher has no piece for a rock tile it exposes. On desert the rock is drawn as sand, not the sea. `world<i>PlateauStairs` is unread on these biomes (validation warns); a mesa that never fits is left out and the level's preview says "2 of 4 mesas fit". Flat worlds, every existing world and campaigns without a world are byte-identical.
- **World terrain: raised plateaus with stairways on every side (oasis and dry grass).** `world<i>Plateaus` (0, flat, when absent), `world<i>PlateauMin` (10), `world<i>PlateauMax` (16) and `world<i>PlateauStairs` (1 to 4, default 1) raise terraces of the castle's own ledge art inside the clearing, each ringed by `e_ledge_*` kerbs (two kerb arts, one picked per plateau) with plugs at the corners and climbed by stairways copied from the stock cave: a south flight in a gap of the face, a recessed north flight with cheeks, and side flights up a vertical run, spread over the sides, south first. The ledges are thin colliders, so each plateau is proved closed on a quarter-tile flood: the low ground reaches a top only along a stairway, and every site, button and boss stays reachable (a stairway carries no trail, prop or spawn, and nothing stands under a south face's two art rows). The top has its own ground (`e_fine` on oasis, `e_default_dark` on dry grass). Packs and ambush rings keep to their centre's level. The limits scale with the island: a plateau is 8 to a third of the smaller island side, the count at most one per 1,024 tiles of the smallest island, with a warning when more are asked for than fit. A plateau that never fits is left out and the level's preview says so ("3 of 5 plateaus fit"). Desert and frozen will read the same fields as mesas. Flat worlds, every existing world and campaigns without a world are byte-identical.
- **Every world prop is checked against the game.** With a Hammerwatch install present, the test suite reads each prop's unit file and checks every scatter clump, ground cover, landmark and camp piece: the file exists, a clump's blocked tiles cover everything its collider touches (a circle's reach is `ceil((r - 8) / 16)` tiles, polygons are sampled, never judged by their bounding box), and cover has none. It also generates a whole world of each biome with a camp, landmarks, scatter, plates and bosses and checks every doodad, item and actor path it names exists. No tables needed correcting this time (the tables were authored from the same readings), but the pyramid is now known to need a tile corner, not a tile centre, to be 12 tiles wide.
- **World biome lighting and landmarks.** Each biome now has its own light. The desert keeps the Temple of the Sun's warm hub light; oasis, dry grass and frozen are near full-bright with a slight tint (warm green-yellow, warm neutral, cool), kept bright so the island reads with shadows on or off. These tints are guesses until someone plays them. `world<i>Landmarks=1` (default off, written only when on) adds set pieces to the island: the desert's pyramid (a solid 12 by 12 tile block with its shadow), sun altar between torches and pillar stubs, bone field and ring of rocks; the oasis's jade shrine and crystal grove; the dry grass's battlefield, blood altar and a signpost where corridors cross; frozen's frost spire, frozen altar and crystal field. Each reserves its own ground, nothing else grows on it, and the island is re-proved finishable with its colliders down (a landmark that would wall something in is not placed). Bigger islands carry more copies, except the pyramid, which is always single. Lit props (crystals, torches) stay under 60 a world. Islands under 96 tiles a side get a warning that landmarks may be left out. Worlds without the switch are unchanged.
- **World biome: frozen.** `world<i>Biome=frozen` is a clearing ringed by theme f's teal rock canyon, on slate ground (`f_default`) with fine ice, frozen and frost-grass patches and a pale `f_path` trail kept clear of the patches. Frost spikes, crystals and the theme's pillar are the obstacles; frost tufts, pebbles and small crystals are ground cover. Lit crystals are capped at 60 a world. Krilith's frost field and the frost tower stay out. Suggested monsters: wisps, eyes, skeletons and the first-tier lich. Other worlds and campaigns are unchanged.
- **World biome: dry grass.** `world<i>Biome=drygrass` is the oasis's rock canyon and earth with darker patches and brown grass, and the castle grounds' dead in place of flowers and crystals: corpses, skulls, bones, fallen swords, shields and bows, grave mounds, pebbles and a few brown tufts, with rock columns and stone blocks as the obstacles. The desert's ochre rock is left out. It is the barest of the biomes, and its suggested monsters are the castle's skeletons, archers and bats. Other worlds and campaigns are unchanged.
- **World biome: oasis, ringed by a rock canyon.** `world<i>Biome=oasis` grows brown earth with moss, fine grit and green tufts in patches, a `g_path` trail, rock columns, stone blocks, a few lit crystals, tufts, flowers and pebbles. Its edge is not water: the island is a clearing inside rock at least three tiles thick, drawn with the castle's theme e walls and roofed out to the map edge with the theme's own colour squares, merged into the largest that fit (a 512-tile oasis carries about 6,500 scenery pieces, under the 7,000 warning). The island is re-shaped so the wall art's two buried rows still leave ground to stand on, and re-proved closed with the rock as solid. Lit props are capped at 60 per world. Desert worlds are unchanged, and so are campaigns without a world. Dry grass and frozen follow.
- **World mode (first pass): a free-roam desert island.** A new campaign slot, `W1`, `W2` and so on: one open island of sand, ringed by theme h cliffs over open water, built from terrain instead of rooms. The party arrives at the centre beside a portal that is open from the start (red into a boss fight, blue otherwise), or, when the world is the last slot, the victory orb stands three tiles north of the centre. Each island is proven closed before it is used: the coast is checked with the same fence model as a locked floor and re-rolled if anyone could walk off it. `parameters.txt` gains `world=0|1`, `worlds=<n>` and per world `world<i>Biome`, `Width`, `Height` (`min,max`), `Coast` and `WaterMargin`; sizes run 64 to 512 tiles (default 128, a warning above 240, the largest stock level). A campaign without a world is unchanged. There is no World tab yet, so worlds are set through `parameters.txt` for now.
- **World objectives: buttons, bosses and a portal that waits.** A world now asks for something. `world<i>Buttons` (default 3, up to 64) floor buttons and `world<i>Bosses` bosses (default 1, up to 100, a warning above 12; a boss count of 0 with no buttons is free roam as before) lie round the island, spread out and at least `world<i>SafeRadius` (default 16) from the arrival, each on ground the party can walk to. Every button press and every boss kill counts down one shared total ("2 objectives remain"); at zero the closed portal opens with "The portal has opened!", or, in the last slot, the hidden orb appears. Bosses come from `world<i>BossPool` (the moving bosses, random) or an exact `world<i>BossLineup` with `world<i>BossSelection=lineup`. Buttons plus bosses must fit the island, and the safe radius must leave land beyond it: validation names the largest radius allowed. `world<i>Trails=1` paints the corridors that keep every site reachable as a path. A world with no objectives is exactly what it was, and campaigns without a world are unchanged.
- **World encounters: roaming packs and ambush tripwires.** An island now has company. `world<i>Monsters` (default `mummy_desert,mummy_ranged,lich_desert`) is the pool. `world<i>Packs` (default 20, up to 400) groups of `world<i>PackSize` monsters (default 6, up to 30; a pack rolls half to all of it) wait round the island, on open ground at least the safe radius from the arrival. `world<i>Ambushes` (default 6, up to 120) tripwires lie across the corridors to the objectives: the first player to cross one springs a ring of `world<i>AmbushSize` monsters (default 6, up to 30) five tiles out, once, with the stock trap-sprung sound. Each floor button does the same at `world<i>ButtonAmbush` percent (default 50). `world<i>AmbushType<n>=weight|monster:count,...` (up to 10) swaps the random ring for weighted recipes that spawn exactly the monsters listed. Nothing placed or spawned is a spawner: validation refuses a pool key pinned to a spawner tier, and warns when about 600 monsters, or a group over 20, may lag the island. A world with packs, ambushes and button ambushes all at 0 is exactly what it was, and campaigns without a world are unchanged.
- **World scenery: rocks, blocks and bones.** `world<i>Scatter` (0 to 100, default 50) sets how thickly props grow. Rocks, stone blocks and loose bricks come in clumps and block the way as they look, so a rock really is a rock; pebbles, pillar stubs, rubble, bones and skulls are ground cover you walk over. Props never stand on a cliff, a corridor, a trail, the arrival, the portal, a pack or a site, and the island is proven finishable again with them down (clumps are taken back if one ever walled an objective in). Scatter 0 leaves the island bare, exactly as before; the density never moves a site, a pack or a monster. Validation warns when the scenery would pass the 7,000 pieces the biggest stock level carries.
- **World loot, mystery plates and disguised buttons.** `world<i>Loot` (default 8, up to 120) coin caches, 3 to 6 treasures each, lie on ground the arrival can walk to. `world<i>Mystery=<count>:<pool>` (up to 120 plates; the pool is the 0-based indices of the campaign's mystery buttons, repeated to weight, the same grammar as `mysteryFloor<n>`) hides plates round the island: step on one and it fires its button for good, with loot, monsters, a line of text, or trap spewers. An island has no walls, so spewers stand on open ground in a line across the plate, and nothing grows on a payload tile or in a line of fire. `world<i>Disguise=1` draws the real floor buttons as mystery plates and has each fire a pool entry too, without moving anything on the island. Validation holds a pool button the world uses to the floors' rule: its traps must switch off (`trapSeconds` above 0). Floors' mystery output is unchanged.
- **World timer and music.** `world<i>Timer=<enabled>|<seconds>|<damage>|<freqMs>|<countdown>` is the floors' timer on an island: after the countdown the whole island hurts the party every `freqMs` (a negative damage heals), with the same bounds and warnings as a floor's. `world<i>Music=<track>` plays one of the music tracks on load; `default` and an absent line leave the level silent as before. Neither draws a random value or moves anything on the island.
- **World camp start.** `world<i>Hub=camp` (default `bare`, written only when it is a camp) pitches a vendor's stall round the portal: a cart and a basket on their carpets, a signpost and two lit torches, all from the Temple's own props. The layout is fixed, so it draws nothing; the cart and basket block the way as they look, the carpets and torches do not, and the portal, the arrival and the orb tile stay clear. A camp keeps a wider disc of open ground (7 tiles, not 5) round the centre, so a few more islands are re-rolled. A bare world is byte-identical to before. An unknown hub is an error.
- **World checkpoints.** `world<i>Checkpoints=1` (default off, written only when on) saves the game at the arrival every time an objective is done: each button's trigger and each boss's death fires one shared `Checkpoint` placed at the arrival, so a party that dies later wakes there with the objectives so far still done. A world without it is byte-identical, and a world with no objectives only warns.
- **World monster themes (data).** `MONSTER_THEMES` lists one-click monster pools for a world, ready for the World tab: Castle acts 1 to 4 (the stock floors' pools without towers), the Temple of the Sun (mummies, sand liches, desert guards) and Mixed, with `matchingTheme(pool)` to tell which one a pool is. Every key is a known pool key and none is a spawner tier. Nothing in generation reads them.
- **World presets (data).** `WORLD_PRESETS`: four whole-island starting points for the World tab, each a patch over the world being edited. **Explorer** (three buttons, no boss, 12 packs of 4, 2 ambushes, 16 coin caches, 8 plates of shallow loot and small squads), **Treasure hunt** (six buttons disguised among 20 plates of mid-tier loot, squads and a few timed trap rooms, no boss), **Monster island** (every castle and temple monster, 60 packs of 10, 16 ambushes of 10, rings on every button, two bosses and no buttons) and **Speedrun** (96 by 96, three buttons and a boss, a five-minute timer at 2 damage a second). They sell no lives, and every trap a plate can fire switches itself off.
- **The Desert Campaign opens on its island.** The order is now `L1, W1, 1, 2, 3, L2, AB1, …`: after the first bazaar the party crosses a 128-tile desert island, presses three buttons (no boss, light packs of the Temple's mummies, sand liches and guards, three ambushes, the village's music) and takes the blue portal down into the caves. The island draws only from the world stream, so no floor, town or arena moves; the preset's `levels.xml` and file list gain one level.
- **Campaign Mode presets: the Castle Campaign.** A new preset group, "Campaign Mode", after Classic. The Castle Campaign plays Castle Hammerwatch in four acts of three floors (themes a to d), with the queen, the knight, the lich and the dragon at the end of each act. Every town is the castle bridge and sells one more skill tier than the last (tier 1 at the start, tier 5 before the dragon), with 5000 to 25000 gold and no free upgrades. Act 1 uses light arena waves and 15 s boss invulnerability; later acts use the full castle waves, up to the stock 30 s. The third floor of each act is locked, and mystery plates sit on every floor. About 3 to 4 hours.
- **Campaign Mode: the Desert Campaign.** The Temple of the Sun in three acts of three floors: the caves (themes h, e), the ice caves (f) and the pyramid (g, i), ending with the worm, Krilith and Anubis. Every town is the sun bazaar and sells two skill tiers at the start, one more each time, reaching tier 5 before Anubis (5000 to 20000 gold, no free upgrades). Frost towers appear at most once per lair. About 2½ to 3 hours. It opens on an island (see the next entry).
- **Generation runs in a worker thread, with a Cancel button.** The window no longer freezes while a big campaign generates, and the Generate button turns into "Generating… Cancel" so a long run can be stopped. A cancelled run shows a neutral "Cancelled." toast and keeps the previous result.
- **House lobby, now the default room.** A lobby room, "House" (`house` in parameters.txt), at the top of the Lobby tab's preset dropdown. It is the Anniversary Edition house lobby rebuilt for Hammerwatch: bedrooms, a library, a dining hall with all five vendors, and a lawn.
  - **It is now the default.** New lobbies start as the House, and so do both lobbies of the stock campaign and of the Claude Generated presets. Each pre-boss lobby keeps its 20 000 gold. Survival in Colosseum uses it too; Pre-Alpha has no lobbies.
  - The party arrives in the hall west of the bedrooms and leaves through the teleport in the north-west room. The teleport is red when the lobby leads into a boss fight and blue otherwise.
  - Starting gold lies in the diamond zone along the top of the library, and nowhere else. More diamonds than the zone holds stack on the same spots. Free upgrades lie on the row in front of the vendors, one spot per kind.
  - The AE furniture (altars, fireplace, stoves, shelves, beds, wardrobes, tables, chairs, fences, target dummies) now draws over the castle wall behind it instead of disappearing. Furniture with a wall in front of it, such as the bottom bedrooms' wardrobes, stays behind that wall, so only its top shows. The candles draw over the roof, so the ones along the dining hall's east edge show. The rugs stay under everyone's feet.
  - The portal sits one tile lower, and several shelves, beds, tables, stoves and candles were nudged into place in the editor.
  - The vendors now have speech bubbles and tier badges, like the other rooms.
  - The lawn uses your own grass and dead trees. A campaign that uses the House ships the furniture, grass and tree art it needs (62 small files) and nothing else from the source folder.
  - `scripts/import-house.mjs` regenerates it from the editor level `editor/lobby/lobby.xml`. The castle-bridge importer's room-closure check now lives in `scripts/lib/hwLevel.mjs`, shared by both, and its output is unchanged.
- **The Classic presets shop in their own campaign's hub.** Castle uses the Castle Hammerwatch bridge for both of its lobbies, Desert the Temple of the Sun bazaar, and Bonus the Shaftlocke Peak sky shop. Gold, shop columns and music are unchanged.

- **Temple of the Sun bazaar lobby.** A third room in the Lobby tab's preset dropdown, "Temple of the Sun bazaar" (`sun-bazaar` in parameters.txt). It is the Temple of the Sun campaign's own desert village with all five vendors stocked.
  - The party arrives in the village square. The way out is a portal on the lit desert pad at the top of the temple stairs, north-west of the square, where the original game's boss teleporter stands. The portal is red when the lobby leads into a boss fight and blue otherwise, like the floors' portals. The temple entrance itself leads nowhere.
  - The quests, NPCs, dialog, extra exits and pickups are gone. Starting gold and free upgrades appear next to the arrival.
  - It ships no extra files: everything it uses is stock.
  - The Desert preset shops in it.
  - Like the other lobbies, it has no music of its own. Pick `desert_village` in the lobby's music setting for the bazaar's own track.
  - `scripts/import-sun-bazaar.mjs` regenerates it from the game's `campaign2.hwm`.
- **Castle Hammerwatch bridge lobby.** A fourth room in the Lobby tab's preset dropdown, "Castle Hammerwatch bridge" (`castle-bridge` in parameters.txt). It is the bridge from the very start of Castle Hammerwatch, the one that collapses under the party, repaired and closed off as a shop, much like the ruined castle hub in Hammerwatch 2.
  - The bridge is whole again, and the five vendors stand along it. The party arrives on the walkway at its east end. The way out is a portal at the far west end, under the archway the bridge always led to, lit by a blue light so it is easy to spot. The portal is red when the lobby leads into a boss fight and blue otherwise.
  - The walkway's side doorways and its far end are blocked with stone, so there is no way out except the portal. The collapse, the party's dialogue and the puzzle are gone. Starting gold and free upgrades appear on the walkway.
  - The rest of the original level is roofed over, so no walls or rooms from outside the bridge hall show at its edges. The roof meets the north wall in one straight line.
  - Glass walkway panels, like the ones on Shaftlocke Peak, cover the bridge's east end. That stretch looks like a hole, but it is walkable.
  - It plays Act 1 music, the track of the level it comes from.
  - It ships no extra files: everything it uses is stock.
  - The Castle preset shops on it.
  - `scripts/import-castle-bridge.mjs` regenerates it from the game's own `level_1.xml`. The bazaar's importer now shares its level-reading code through `scripts/lib/hwLevel.mjs`, and its output is unchanged.
- **Shaftlocke Peak sky shop lobby.** A lobby room, "Shaftlocke Peak sky shop" (`sky-shop` in parameters.txt). It is the survival campaign's merchants guild: floating islands joined by glass walkways, with clouds drifting below.
  - All five vendors are stocked, filtered by the Lobby tab's columns like the other rooms, with tier badges.
  - The party arrives in a red-floored room in the middle, which replaces the small central island. A walkway leaves each of its four doorways for the islands, and the islands have moved to meet them. They leave through the teleport on the east island. The teleport is red when the lobby leads into a boss fight and blue otherwise.
  - Starting gold lies in a ring round the arrival and free upgrades in a block just north of it, all inside the red room. More diamonds than the ring holds stack on the same spots.
  - The survival campaign's title card and music are gone; pick a track in the lobby's music setting.
  - The cloud layer only ships with the survival campaign, so a campaign using this room carries its own copy (two small files).
  - The Bonus preset shops in it.
  - `scripts/import-sky-shop.mjs` regenerates it from the game's `survival.hwm`.
- `tests/fingerprint.test.ts` hashes every stock preset and the default parameters on two seeds against a committed fixture, so a change that moves a stock campaign fails loudly. Re-baseline on purpose with `UPDATE_FINGERPRINTS=1`.
- `tests/packerPresets.test.ts` packs every stock preset with the real `LevelPacker.exe` and checks for a non-empty `.hwm`. Opt-in (`HW_PACKER_TEST=1`, install from `HAMMERWATCH_PATH`); it removes everything it writes.

### Changed

- **The hunt floors in Beat the Clock and Shell Game get ten minutes.** Their last floor, where a roaming boss has to be found and killed, ran on 180 seconds and then dealt 20 or 30 damage a second, which ended a party within four seconds. The clock is now 600 seconds and the hazard is unchanged. The warning for a long per-second floor countdown now starts above 600 seconds; a survival arena's countdown still warns above 200.
- **Pandemonium's and Arena Marathon's random finales draw from the mobile bosses.** The six-boss and three-boss finales used to draw from all seven bosses, so the dragon and the queen, which are fixed in place, could both land in the same fight. They now draw from Anubis, the knight, Krilith, the lich and the worm, like Pandemonium's floors already did.
- **The Long Haul has a town after floor 9.** The run of six floors without a shop is split by a new lobby (the House, 15 000 gold, no free upgrades); the last lobby before the finale keeps its 25 000 gold and free upgrades. The mid-campaign arena fights the lich alone, since the knight is already floor 3's boss, and floor 8's damage countdown is now shown.
- **Six Claude presets use three monster types on every floor.** Boss Rush, Pandemonium, Double or Nothing, Shell Game, The Long Haul and Frozen Descent had one or two types per floor, so a floor felt like the same fight in every room. Each floor now mixes three that fit its act; Frozen Descent stays on frost monsters. Beat the Clock, Trap Gauntlet and Bonus Gauntlet are unchanged.
- **The Castle and Bonus Gauntlet descriptions name the escape floor.** Their floor counts (7 and 5) leave it out, and the descriptions now say so.

- **Themes e, f and g sit under the Temple of the Sun in the theme dropdown.** Their art belongs to the desert, so they now share the Temple of the Sun group with h and i instead of Castle. A label change only: no seed or preset moved.

### Removed

- **The BETA Dungeon prep and BETA Boss prep lobbies.** The House replaces both. A parameters.txt that names either (`BETA-dungeon-prep`, `BETA-boss-prep`) still loads: the line is reported as unrecognized and that lobby becomes a House. Survival in Colosseum's eight lobbies are Houses now, with their gold, shops, upgrades and music unchanged. A lobby built in code now starts with 10 000 gold whatever its room; the stock campaign's pre-boss lobby still sets its own 20 000.

### Fixed

- **A campaign with no floors round-trips through parameters.txt.** An empty `themes=` now reads as no themes instead of one empty theme id, and a file with no `monsters<n>` lines trims the base's floor pools to the level count, so a zero-floor campaign no longer inherits the castle's eight.
- **A disabled boss arena no longer leaves an `AB1` slot in an exported order.** The loader and the exporter counted its fights even when the boss was off, so the order re-imported with a slot that did not exist.
- **The app starts again after a fresh `npm install`.** npm skipped Electron's install script, so the Electron binary was never downloaded. `electron@43.8.3` is now allowed to run it.
- **The Linux AppImage has a proper icon and window association.** It now ships a 512×512 icon, a size Linux desktops look for, in place of the 1254×1254 original, and sets `desktopName` so the taskbar links the running window to its launcher entry. Windows and Mac icons are unchanged. Build the AppImage on Linux: on Windows it fails unless Developer Mode is on, because it needs symlinks.
- **Slow tests no longer fail on a busy machine.** Four tests that build big worlds or many floors take 13 to 16 seconds and timed out when the suite ran next to other work. They now get 120 seconds, and four 8 to 10 second tests get 60. No test checks anything less.

### Security

- **`npm audit` reports no vulnerabilities.** Every fix is in a development-only dependency (the build and test tools); nothing shipped in the app changed. electron-builder stays on 26: `npm audit fix --force` would have moved it back to 25.
  - `cross-spawn` 7.1.2 fixes a critical command-injection bug on Windows (GHSA-ghv9-86vm-4v8m).
  - `minimatch` 11.0.10 and `@electron/asar` 4.3.4 (which brings `glob` 14) fix three denial-of-service and filesystem-traversal advisories in the installer build chain (GHSA-g3hv-75wg-m249, GHSA-3g3m-2fjr-6pw4, GHSA-qxr8-q827-836c).
  - `vitest` 4.1.12 fixes two code-injection advisories in its mocking module (GHSA-qxg6-89mg-rqv8, GHSA-xp26-3454-mjgp).
  - One old copy of `glob` inside the Windows installer tooling cannot run on minimatch 11, so it alone stays on minimatch 3.1.5, which has no advisory.

## [0.9.5]

### Added

- **playersettings.txt (issue #77).** **Import playersettings.txt** and **Export playersettings.txt** sit under the parameters.txt buttons and cover only the Player tab: class stats, upgrade costs, shop removals and difficulty multipliers. Importing replaces the Player tab and leaves the Dungeon, Lobby, Arena and Floor order tabs alone, so you can load a campaign first and then layer a player build on top. A setting the file doesn't mention goes back to stock. The toast has an **Undo**. Importing a whole parameters.txt this way takes only its player settings.
- **Campaign and Player preset tabs.** The preset guide has two tabs. **Campaign presets** lists the existing presets, which replace everything. **Player presets** lists player builds that, like playersettings.txt, replace only the Player tab.
- **Anniversary Edition player preset.** The first player preset makes the original game's classes play like Hammerwatch Anniversary Edition:
  - **Movement:** everyone moves at 1.1 instead of 0.9, and the shop's speed upgrades give 1.2 / 1.3 / 1.4. AE gives ranged classes 1.0 and melee classes 1.2; the original has one speed for everyone, so this splits the difference.
  - **Damage:** stronger knight sword (13, up to 46) and wizard fireball (16, up to 40), plus AE's thief knife tiers.
  - **Combo and shop:** a longer combo window, AE's shop prices (cheaper first tiers, a 1000g damage potion), knight armor 10/12 at the top tiers, and cheaper warlock lightning.
  - **Not included:** moving while casting, which only AE's engine supports. AE's extra-life shop is left out too: this generator's campaigns never sell lives.
  - The full comparison is in `reference/hammerwatch-ae-comparison.md`.
- **Hammerwatch 2 player presets.** Four presets give the original game's classes Hammerwatch 2 bodies at a chosen HW2 level:

  | Preset | Knight HP / mana | Wizard HP / mana |
  |---|---|---|
  | **Starting characters** (level 1) | 91 / 60 | 60 / 100 |
  | **Tier 1** (level 10) | 167 / 100 | 100 / 191 |
  | **Halfway** (level 25) | 295 / 168 | 168 / 340 |
  | **Endgame** (level 50) | 507 / 280 | 280 / 591 |

  - **Toughness:** halfway starts about as tough as the original's fully upgraded characters, and endgame is 2–3× past them.
  - **Mana regen** grows with level.
  - **Shop upgrades** move up with the new starting stats, so every upgrade still improves the character.
  - **HW2 skill values** carry over where they mean the same thing: a weaker knight stun and a longer charge, thief dodge capped at 20% with a 3/5/7 knife fan, ranger crit 10/20/30% and longer roots, a stronger starting wizard bolt with 12 nova shards and at most 5 meteors, and a longer warlock storm with lightning that hits fewer targets.
  - **Priest and sorcerer** aren't in HW2, so they're scaled off HW2's wizard to keep up with the other classes. The sorcerer stays the wizard's twin (same body, plus HW2's 12-shard frost nova). The priest stays the frailest class, with the fastest mana regen at every upgrade tier and the biggest mana pool when fully upgraded. Level 50: priest 240 HP / 552 mana, sorcerer 280 / 591.
  - **Not included:** HW2's attributes, stamina, cooldowns, gear and most of its skills, which the original game can't express.
  - Extra lives stay out of the shop.
  - The research is in `reference/hammerwatch-2-comparison.md`.
- **Dungeon Rebalanced player preset** (Generic section). The original game, tuned for this generator's long, gold-limited, no-lives runs. It buffs the classes that players and the numbers agree are weak or unfun, and nerfs nothing:
  - **Priest:** 40 HP with health upgrades up to 100, smite 9, a mana shield as strong as its first upgrade from the start, better beam healing, a 1,200g draining field and half-price armor.
  - **Warlock:** cheaper lightning and half-price armor. Storm is unchanged, so the maxed warlock is no stronger.
  - **Thief:** 50 HP and 6-damage knives at the start.
  - **Sorcerer:** 40 HP and a cheaper comet.
  - **Paladin, ranger and wizard** are left alone.
  - **Everyone** gets AE's faster movement and longer combo window, and extra lives stay out of the shop.
  - The research (old forum, Steam, developer patch notes, and a stat comparison) is in `reference/hammerwatch-class-balance.md`.
- **Grouped player presets.** The Player presets tab now has collapsible sections like the campaign tab: **Generic**, **Anniversary Edition** and **Hammerwatch 2**. Generic starts open so Dungeon Rebalanced shows at once; the others start collapsed.
- **Reset all.** A red **Reset all** button under the per-tab Reset puts every tab back to the defaults. An "are you sure?" dialog asks first (Cancel has the focus), and the toast afterwards has an **Undo**. Your Hammerwatch folder and other app settings are kept.
- **Header help.** An (i) button at the left of the header explains every header control: how parameters.txt and playersettings.txt differ and the order to import them in, Campaign vs Player presets, what Reset resets, the AI assistant, and the startup parameters.txt override.
- **Apply a broken AI proposal anyway.** When the AI assistant's proposal has errors, a grey **Apply anyway — fix in the form** button now sits under the disabled Apply. The errors show in the form's "Fix before generating" list, and Generate stays disabled until you fix them. The toast says how many problems are left and has an **Undo**. Before, a mostly-right proposal was lost whenever the automatic repair failed.
- **AI assistant: player presets.** Ask for a player preset by name ("use Dungeon Rebalanced") and the assistant can now load it into the Player tab.

### Changed

- **Level files are named by play order.** The files under `levels/` used to be `level0.xml`, `boss0.xml` and `lobby0.xml`, numbered from 0 and not matching the Floor order chips. They're now numbered by their place in the Floor order and say what they are: `01_lobby1.xml`, `02_floor1_boss.xml` (a floor hosting a boss), `03_floor2.xml`, …, `10_arena_boss1.xml` (`arena_survivalN` for a survival round). The folder sorts in the order the campaign plays, which makes a quick editor fix easier. Only the file names change: level ids and every level's contents are byte-identical, so no seed moves.
- **Removed "Allow save game in lobbies".** Lobbies no longer carry a save checkpoint. A `lobbySaves=` line in an older parameters.txt is accepted and ignored.

- **Resets never reopen the life shop.** **Reset player tweaks** now resets the Player tab to the campaign default instead of clearing it, and the Quick setup's **Reset** keeps the extra-life removal. Both used to put buyable extra lives back in the shop, which this generator's campaigns never sell.
- **The per-tab Reset asks first.** It is now orange and opens the same "are you sure?" dialog as Reset all, naming the tab it will reset, since even one tab can hold a lot of work. Its toast now has an **Undo** too.
- **Load preset button (issue #77).** The header's preset dropdown is gone; one misclick there could replace your parameters before you had exported them. **Load preset…** opens the preset guide instead, so you read a preset's description before loading it. The chat button stays on its left, and the (i) left of the chat button now opens the header help (below) instead of the preset guide.
- **Collapsible preset groups.** In the preset guide, Pre-Alpha, Classic, Colosseum and Claude Generated each fold into a header showing how many presets it holds. Classic starts open; the others start collapsed.
- **The AI assistant understands acts and arenas.** It now knows which monsters belong to Acts 1–4 and the desert, which boss ends each act, and that the Queen and Dragon can't move and only fight in arenas. It knows that "3 floors, then fight the Queen" means an arena after floor 3, how to order lobbies and arenas, and that the campaign can't end in a lobby. It also knows how traps, timers, respawn checkpoints, boss invulnerability, waves and their drops are written. When a proposal has common mistakes (a boss that can't move on a floor, a lobby last, a monster that doesn't exist), the automatic repair request explains the fix.
- **AI replies stream in.** The chat shows "Model is thinking… N s" and then "Receiving answer… N characters", so a slow reply no longer looks frozen. A reply may take up to 3 minutes to start and 10 minutes in total, and a timeout now says how big the request was. Gemini is asked to think less, which makes it answer much faster.

## [0.9.0]

### Added

- **Grouped preset dropdown.** The preset picker is split under four greyed headers: **Classic** (Castle, Desert, Bonus Gauntlet), **Claude Generated** (ten new campaigns), **Colosseum** and **Pre-Alpha**.
- **Preset guide.** An (i) button left of the preset dropdown opens a list of every preset and its description, each with a **Load** button. Claude Generated presets are listed alphabetically.
- **Ten Claude Generated presets** built on the newer features. Most lock their floors behind several buttons, so running straight to the exit doesn't work.
  - **Lunch Break**: 3 small floors and one arena, a ~20-minute run. One friendly, loot-heavy mystery plate per floor.
  - **Beat the Clock**: every floor is timed, and the clock shrinks floor by floor. Up to 2 lock buttons per floor; the 60-second last floor has 1.
  - **Boss Rush**: every floor is sealed by a boss, with a dragon + queen finale. Each boss floor also has 1 lock button, which drops supplies (potions or rations) for the fight.
  - **Arena Marathon**: survival rounds and boss fights back to back.
  - **Trap Gauntlet**: fewer monsters, escalating wall traps, and 1 → 3 lock buttons rising with them. Two mystery plates per floor, mostly trap rooms firing that floor's projectiles; from floor 2 on, some lock buttons are trapped too, or pay out for braving them. Lethal ammunition (boulders, large fireballs, spikes) fires only in straight lanes you can time (one boulder lane per wall every 2.5 s; fewer, slower spikes and large fireballs), so no always-on trap can surround a button or block the last corridor; trap rooms rolled by plates switch off after 30 seconds. A test holds every preset to this rule.
  - **Frozen Descent**: an ice-cave run ending on Krilith, with 2 lock buttons from floor 3 on. Frost plates hide chests frozen into the caves, Krilith's own dead, and rooms of frost or confusion.
  - **Pandemonium**: several bosses on every floor and six in the finale.
  - **The Long Haul**: a 13-floor, multi-act epic with two arenas and an escape floor. 1 lock button in the first act, 2 after that, 3 on the escape floor. Plates on every floor but the escape floor, with stakes rising act by act: coins and vermin in the castle, frost around Krilith, tombs and scarabs in the desert, and lich councils, kamikazes and dragonfire in the bonus act.
  - **Double or Nothing**: the red lock buttons are in plain sight and always safe. Every other plate is a wager. Win tier-II upgrades, a jackpot, diamonds or even an extra life, or trigger a lich council, a kamikaze pack or a room of death orbs. Plates get more numerous and the odds get worse floor by floor. Monsters are quiet and the starting purse is thin, so winnings are what you spend in the boss-prep shop. About 40 minutes.
  - **Shell Game**: the lock buttons look exactly like the decoy plates around them, and some of the real ones fire a payload of their own. A real button gives itself away only when pressed, by announcing how many remain. Every floor is timed, with less time per button each floor and a harder hit when the clock runs out. About 30 minutes.
- **Survival in Colosseum preset** (a nod to the Steam workshop map). No dungeon floors: 16 one-minute survival arenas and 4 boss fights (queen, knight, lich, dragon), with a lobby before each block. Every survival arena after the first drops 4 large health and 4 large mana at the start; each boss room starts with 8 large health, 8 large mana and 4 rejuvenation potions. Survival arena pickups and buffs are laid out as cards, like the wave rows.
- **Pre-Alpha preset**: the original Java tool's `parameters.txt`. It has 8 floors of themes a–d, the Java monster caps, and no lobbies, bosses or extras. Java's `army1`/`army2`/`lich2` pools are split into today's skeleton, archer and lich types.
- **Locked floors (issue #69).** The campaign-wide "Lock final room" checkbox is replaced by a per-floor **Locked rooms** section on the Dungeon tab. Each floor takes a button count (0–20; 0 is unlocked). A locked floor puts its way out behind a destructible wall that opens once every hidden floor button is pressed; each press announces how many remain.
  - A locked floor that would normally lead on by stairs gets the blue teleport instead, since stairs can't be sealed.
  - On a floor that also has a boss, the wall opens only once the boss (or every boss) is dead **and** every button has been pressed. A boss floor with 0 buttons is opened by the boss alone.
  - The Classic presets lock the same floors the old checkbox did, so their seeds are unchanged. Pre-Alpha stays unlocked.
  - `parameters.txt` writes `lockFloors=` (0-based floor list, `floor:buttons` for a count other than one, e.g. `lockFloors=2:3,7`) instead of `lockFinalRoom=`. An old `lockFinalRoom=1` still imports, as the floors it used to lock.
- **Mystery buttons (issue #67).** A new **Mystery Buttons** sub-tab on the Dungeon tab hides floor plates that reward or punish whoever steps on them.
  - **Button pool:** as many buttons as you like for the whole campaign. Each can spawn loot (chests, bronze/silver/gold coins and all four diamonds, each labelled with its gold value, plus upgrades and potions), spawn monsters, switch on wall traps in its room (optionally only for N seconds), and announce a message. A button with none of these is a dud. **Add starter set** adds 56 ready-made buttons to edit from: a dud; rewards from a few coins up to three chests, plus potions and one upgrade per button, tier I or II (no red chest or red diamond); 20 monster squads (a tick nest, 80 bats, 70 slimes, a necromancer pack, a lich council, a mummy tomb, fire pillars and more); and 13 trap rooms (fireballs, arrows, axes, magic balls, spikes, boulders, and dragon, Anubis, Krilith and maggot-boss shots) that fire from all four walls for 30 seconds. It leaves every floor's picks alone, so you choose which floors can roll the dangerous ones.
  - **Buttons per floor:** how many plates a floor hides (0–200), and which pool buttons they can be, each with a weight. Each plate is picked independently, so a button can appear more than once.
  - A plate stays pressed after one use. All plates look the same.
  - Off by default. Buttons are placed after the floor is built, from their own random stream, so arming a floor never changes any floor's layout and existing seeds are unchanged.
  - `parameters.txt` gains `mysteryButtons=`, `mysteryButton<i>Name/Text/Loot/Monsters/Traps/TrapSeconds=` and `mysteryFloor<N>=<count>:<buttons>`. None of them are written for a campaign that doesn't use buttons.

### Changed

- **The Classic presets hide mystery buttons.** Castle, Desert and Bonus Gauntlet now hide two plates on every floor and one on the escape floor. Their dungeons are unchanged for every seed; the plates are added on top.
  - Risk and reward grow together. Early floors give coins, snacks and small squads (ticks, bats, maggots). Deeper floors give chests, diamonds and tier-II upgrades, against lich councils, mummy tombs and death orbs. Kamikazes and dragon or Anubis fire only turn up near the end.
  - Each preset keeps to its theme. Castle follows its acts. Desert is a temple treasury, with scarabs guarding gold, temple guards and sun priests. Bonus springs ambushes of its own skeletons and archers.
  - The app still opens on the plate-free defaults, so an imported `parameters.txt` gets no plates it didn't ask for.

### Fixed

- **A boss tier with its buff removed now stays buff-less on import.** `parameters.txt` writes no line for a tier without buffs, and the import used to put the stock bloodlust back on the boss-death tier.
- **`parameters.txt` export no longer loses switched-off settings.** Importing overlays the file onto the Castle defaults, and the export used to skip any setting that was off. So if you turned off something Castle has on, it came back on re-import: the escape-floor timer or traps, per-floor, lobby or arena music, or the no-extra-lives tweak. The level order could also come back as Castle's. Exports now write an explicit line (`timer7=0|…`, an empty `trapN=`, `musicN=default`, the tweak at its stock value, `levelOrder=`) wherever the value differs from Castle's. Old files import exactly as before. This also fixes Desert's escape floor, which picked up Castle's `act4` music after an export/re-import.

### Notes

- **Survival arenas verified in game.** A user playtest confirmed that the `LevelLoaded` clock fires and the alcove opens.

## [0.8.0]

### Fixed

- **Tier roll now respects per-type `upgradeChance`.** Every monster type had `upgradeChance: 1.0`, so the tier check was always true and every monster always upgraded to the top tier. Restored per-type values from the original Java source; only types with 3+ tiers are affected. This also ships **per-actor variant pinning** (e.g., `skeleton1#1` spawns the small skeleton without rolling the tier ladder), reusing the syntax already supported in boss arena waves.
- **Castle boss-death wave now drops `tower_nova2` instead of `tower_static_frost`.**
- **Bonus Gauntlet boss presets rebalanced.** Wave 4 and 5 lich counts drop sharply; anchored towers swap from stacks to singles; wave 4 gains arrow traps and a potion drop; boss-prep lobby grants one of every free upgrade and raises starting gold to 25,000.

### Notes

- **Dependency audit.** `npm audit fix` bumps `fast-uri` (3.1.5→3.1.7).

## [0.7.0]

### Added

- **Rearrangeable lobbies.** The lobby and the boss prep room were the same room wearing two names — the same shop stalls, the same diamond payout, the same free upgrades, the same revive-on-arrival, built by two copies of one function. They are now one thing, a **lobby**, with a **preset** picking which hand-authored room it is: `BETA-dungeon-prep` (what used to be the lobby) or `BETA-boss-prep` (what used to be the prep room). A campaign can hold **as many as you like**, each fully independent — its own preset, gold, shop columns and free upgrades — and the Floor order tab places them anywhere as `L1 … Ln`: one at the front as a starting hub, one before each fight, one halfway through the floors, none at all. The Lobby tab gains a count field, `Lobby 1 / Lobby 2 …` sub-tabs and a copy button, mirroring the fight tabs; the Boss tab loses its Prep room sub-tab, because a fight is an arena now. A lobby may not be the campaign's **last** slot — it carries no victory orb — and the reorder arrow is disabled rather than reporting it afterwards. A floor now has **three** visually distinct ways out, decided by what the order puts next: stairs to another floor, the red portal into an arena, and a new **blue teleport** into a lobby. `parameters.txt`: `lobbies=2`, `lobby<i>Preset|Gold|Shops|Upgrades`, and `levelOrder` accepts `L` tokens (`levelOrder=L1,1,2,L2,B1,3`).

  **Breaking**, deliberately, pre-release: `lobby`, `lobbyGold`, `lobbyShops`, `lobbyUpgrades` and `boss<i>Gold` / `boss<i>Shops` / `boss<i>Upgrades` are gone. A file carrying them still imports — they are reported as unknown keys, never fatal — but their values are ignored, so re-enter that room's settings as a lobby. The stock campaign emits the same rooms it did before (`L1 1…7 L2 B1 8`), and because the blue portal shares the red one's room-selection branch, every existing seed's escape floor is byte-identical; the fight-adjacent floor differs only in its portal art and target. A boss fight is entered at its arena rather than its prep room, so `bossprep<i>.xml` no longer exists and floors that lead into a fight name `boss<i>` instead.

- **Traps — projectile spewers on the boss arena walls.** A new Boss-tab section under Wave pickups. Each of the five health tiers can run any number of spewers: pick a projectile from the 45 of the game's own that work as a hazard, the direction it fires, how wide it fans (spread, 0 to 2 in decimals), how often it shoots in milliseconds, and how many to place. A trap stands on the wall it fires *away* from — `up` on the south wall shooting north, `down` on the north, `left` on the east, `right` on the west — on the innermost floor tile, at a seeded position clear of the corners, the entrance, the alcove mouth, the cover pillars and each other. Several rows can share a direction, so one wall can mix ammunition: three axes at 100 ms with 0.5 spread plus two homing fireballs at 1500 ms with none. Like the wave buffs and unlike the drops, a tier's traps **replace** the previous tier's, so the arena's hazard changes with the phase instead of piling up into a crossfire nobody can cross; the 100% tier is live from the moment the fight loads. Every projectile's tooltip carries its real damage, speed and behaviour read off the game's own files. The roster is deliberately 45 of the game's 68: a projectile with `damage: 0` gets its damage from the weapon and the character firing it, and a spewer has neither, so all 22 of those (every `player_*`, the sorcerer shards, the coin spray) are decoration from a wall and are not offered, and `sorcerer_ice_orb` — the Sorcerer group's only other entry — crashes the game outright when a spewer fires it. Two things the tooltips do still warn about: `shooter_stone_ball` does 1000 damage, an unconditional kill, and a `seeker` fired from a wall does **not** home — behaviour belongs to the monster's aim, not the shot. `parameters.txt`: `boss<i>WaveTrapN=<projectile>:<direction>:<spread>:<rate>:<count>|…`, on its own key, so files written before the feature round-trip byte for byte. This ships **off** — no preset carries a trap — so every existing seed is unchanged. Turning it on shifts that arena's floor-tile cosmetics and any later fight's stream, but never the arena's layout: the same seed lays out the same room with the same pillars, trapped or not.

- **Rearrangeable floors.** A new **Floor order** tab, between Boss and Player, shows the campaign as a row of chips — `1 2 B1 3 4 B2` — that the ◀ ▶ buttons move. A boss fight can sit before the first floor, between two floors, or at the end. Floors keep their relative order and so do fights; only the interleave is free, and the arrows are disabled for an illegal move rather than reporting it afterwards. Whichever slot is **last** holds the victory orb, so a run can end on a dungeon floor instead of in an arena. A mid-campaign floor that leads into a fight gets the boss portal. Every other link follows the order too: the lobby's teleport, the stairs' target, each arena's exit, `levels.xml`, the in-game floor numbering, and the preview tabs (which now read `B1 1 2 B2 3`). `parameters.txt`: `levelOrder=1,2,B1,3`, written only when the order was changed. Absent means the historical order and generates byte-identical output.

- **Save game in lobbies.** A new `lobbySaves` toggle places a save checkpoint (`items/trigger_button_save.xml`) by every lobby's exit, so quitting mid-run doesn't throw the whole campaign away. Campaign-wide rather than per-lobby — a run where only some shop rooms can be saved at is a trap, not a choice. Draws no randomness and touches no `levels/level*.xml` — only the lobby files gain the one item. On by default. `parameters.txt`: `lobbySaves=1`.

- **Boss arena checkpoints.** A new Checkpoints / Save game section on the Boss tab adds two independent milestone presets: **Respawn player** pulls dead or lagging players back into the arena, and **Save game** moves the respawn point and writes a save. Both share four presets — `never`, `50`, `75-50-25`, and `75-50-25-dead` (adds the `Boss Died` event) — and a milestone picked by both gets one shared `GlobalEventTrigger`, never two. Both at "Never" emits nothing at all — no trigger, no Checkpoint node, no RespawnPlayers node — so a disabled feature cannot append so much as an id. Independent of `invulnerability` and the wave rig: it listens to the same `Boss 75%`/`50%`/`25%`/`Boss Died` events but wires its own dedicated triggers, so neither rig's `connections` array is touched. Draws no randomness from any stream. Defaults: respawn at 75/50/25/dead, save at 50%. `parameters.txt`: `boss<i>Checkpoints=<respawnPreset>,<saveGamePreset>`.

- **Music picker.** Swap a dungeon floor, lobby, or boss arena's music for any of the game's stock tracks — the base soundbank's `none`, `main`, `act1`–`act4`, `bonus_1`, `bonus_2`, `boss_1`, `boss_killed`, `boss_final`, `custom_1`, `custom_2`, and the desert bank's `desert_cavern`, `desert_temple`, `desert_village`. A new Music section in the Settings tab holds all three pickers. Written only for levels that chose a track — the default (`default`) emits no `PlayMusic` node at all and leaves the template's own music untouched, so every file written before music existed round-trips byte-for-byte. `parameters.txt`: `musicN=<track>`, `lobby<i>Music=<track>`, `boss<i>Music=<track>`.

- **Wall traps on regular dungeon floors.** Projectile spewers that previously lived only in the boss arena can now line ordinary dungeon floors, live from the moment the floor loads — no health tiers, no triggers, every spewer enabled at spawn. One flat slot pool per direction per floor, spread over every eligible room in index order so bigger rooms attract proportionally more traps; the entrance, shop and sealed final room are skipped whole, but a locked vault is deliberately kept. Shares the arena's placement primitives (direction enum, tile-centre correction, wall margin and spacing) extracted to `traps/slots.ts` — the arena's suite passes untouched, which is the proof the extraction moved no seed. RNG is a fourth stream, `ctx.trapRand` (seed + 3), so arming a floor leaves every floor's rooms, walls, doodads, actors, items and pre-existing ids byte-identical. Runs after the retry loop accepts a floor, never inside the `Level` constructor, so it can't tie a floor's traps to how many times reachability rejected it. `count` has no upper bound — `floorTrapCapacity` computes the real ceiling and only warns, never blocks. Off by default; ships empty so the stock campaign is unchanged. `parameters.txt`: `trapN=<projectile>:<direction>:<spread>:<rate>:<count>|…`.


### Changed

- **The final room's gold-key gate is gone; the button is the only one.** "Lock final room" still toggles on and off — off leaves the victory orb open, exactly as before — but the "Opened by" choice underneath it is removed, and the gate is always the destructible wall with a floor button outside it. The gold door was the one gate a party could lock itself out of, by hoarding gold keys on earlier floors or spending this floor's key on a chance-rolled door; the wall cannot be opened wrong. `finalLockMode` is no longer read or written: a file that still carries it imports fine and gets the button, with the key reported as unknown, never fatal. `button` was already the default, so every existing seed generates byte-identical output. Chance-rolled gold doors elsewhere on a floor are untouched and still get their keys.

### Fixed

- **Campaign level references are now closure-validated.** Every way out of a level — a floor's stairs, an arena's portal, a lobby's teleport — ends up as a `<string name="level">` on a `LevelExitArea` node. A new test walks every such reference against `levels.xml`'s listing and fails if any target is absent, which would otherwise crash the game at runtime with `KeyNotFoundException` in `LevelList.SetLevel`. Every listed level's res file is also checked against the pack's contents, so a dangling target or a phantom entry both fail the build rather than crashing the host.

### Notes

- **Co-op known issues.** When hosting a generated campaign in Hammerwatch 1.41: a rare host crash deep in a boss fight (a Hammerwatch engine issue with networked item pickup, not a fault in the generated campaign — single-player runs clean; reduce wave counts or disable item drops on the later tiers if it recurs), and dead players who reconnect after a crash stay dead for one floor (they revive at the next stairs).
- **Dependency audit.** `npm audit fix` bumps `@xmldom/xmldom` (0.8.13→0.8.15) and `fast-uri` (3.1.5→3.1.7), both dev-only.

## [0.6.0]

### Added

- **Escape floor after the boss, on all three presets.** Every preset now ends on one dungeon floor played *after* the boss arena. Kill the boss, land on the floor, a 90-second clock starts. At zero the floor deals 1 health every 100 ms until you find the orb and leave. The floor is packed with `tower_empty` battlements — roughly a 4-in-9 share of the pool against a cap of 150, a median of 213 per floor. They are 450-HP obstacles that block movement and never attack, so the play is to find the way out, not to clear the floor. Castle gains an 8th floor (`f - mixed`), Desert a 6th (`i - mixed`), Bonus a 6th (`bonus 5`), each with its own chasers, turrets and swarm tiers. This is preset data only, built from `levelOrder`, timer mode and pool weighting; no generator module changed. Two consequences: each preset's old last floor changes shape for a given seed (it was the portal/locked-orb floor and is now an ordinary stairs floor), and a stock `parameters.txt` export gains a `levelOrder=` line and a `timer<N>=` line.

- **Multiple boss fights.** The Boss tab gains a **Number of boss fights** field, a row of **Fight 1, Fight 2, …** tabs above the Prep room / Boss room sub-tabs, and a **Copy to next fight** button. Each fight is fully independent: its own prep room (shop columns, gold, free upgrades) and its own arena (theme, size, boss pool, all five wave tiers with buffs and pickups, cover, spawn tuning, invulnerability, multipliers). Beating a fight teleports the party into the **next** fight's prep room, so a chain reads fight, shop, fight. Only the last arena carries the victory orb and the campaign's single `GameEnd`. There is no upper limit on the count, same as `levels`. The fights share `ctx.bossRand` in list order, so fight 1 is exactly the arena a single-fight campaign has always generated, and every dungeon floor is untouched.

- **Wave pickups — item drops per boss health tier.** A new Boss-tab section under Wave buffs. Each of the five tiers (100/75/50/25% and after the boss dies) can drop any mix of health, mana, potions and free upgrades, with a count per row, up to 64 per row. Copies appear the moment the threshold fires and stay on the floor; unlike the buffs, the tiers do **not** replace one another. They land on a **drop pad** just inside the arena entrance, laid out identically on every seed (health up the left, mana up the right, the eight upgrades in the middle, potions in the row by the door), so a party can learn it once and run back to it mid-fight. Stock table on all three presets: 1× Health (Huge) + 2× Mana (Large) at 50%, one rejuvenation potion at 25%, and double the resupply once the boss is down. `parameters.txt`: `boss<i>WavePickupN=<item>:<count>|…`, on its own key, so files written before the feature still round-trip byte for byte, and a tier the file describes without a pickup line drops nothing rather than inheriting the stock table. This ships **on**, so a stock arena differs from one generated before it. Dungeon floors are unchanged. Extra lives (`powerup_1up`, `powerup_7up`) are in the roster but in no stock table.

### Changed

- **`parameters.txt`: every `boss*` key now carries its fight index.** `bossGold` is `boss0Gold`, `bossWave3` is `boss0Wave3`, and a second fight adds a full `boss1*` block alongside a new `bossFights=N` count. This is a deliberate pre-1.0 break of the flat keys, but importing an older file still works: the unprefixed spelling reads as fight 0. Nothing writes it any more, so re-exporting an old file rewrites it in the indexed form. The emitted campaign follows the same indexing: `levels/bossprep0.xml` and `levels/boss0.xml`, with level ids `bossprep0` / `boss0`.

- **Boss arena rebalanced from two 4-player playtests.** The arena is now 42–64 on both axes, was 24–32 × 32–44. Too small and the horde stacks on itself; too big and a scattered wave arrives dispersed, never re-forms, and gets picked off. Cover defaults to `symmetric` at 0.08 density. Castle's wave counts are cut by about 60% (152/137/117/38/21 per tier) — the 100% tier used to ask for 480 monsters, and roughly 1140 were alive by the 50% threshold. Desert and Bonus keep their tables. `parameters.txt`: `boss<i>Width`, `boss<i>Height`, `boss<i>Cover`.

- **Scattered spawns arrive in batches instead of on one frame.** A monster entry gets at most `batchSize` (8) spawn points per tier; anything past that trickles in every `batchIntervalMs` (1500), the way the anchor rig splits a horde over its nine anchors. Inside the budget the old one-shot shape is emitted unchanged. `parameters.txt`: `boss<i>Spawn` grew two fields to `spacing,ringSpacing,clusters,batchSize,batchIntervalMs`; the three-field form still parses.

- **The horde is bloodlusted after the boss dies.** Every preset's boss-death tier carries `bloodlust` aimed at monsters (+50% damage, +50% move speed), so the walk to the orb is a fight. It is the only tier the stock presets buff. `parameters.txt`: `boss0WaveBuff5=bloodlust:monsters`. This is the first 0.5.0-era feature that ships **on**, so a stock arena is no longer byte-identical to one generated before it. Dungeon floors are unchanged.

### Fixed

- **Monsters spawned inside a centre-placed boss.** The arena put a `centre` boss on `(midX, midY)` and the `C` spawn anchor on the same tile, so anything sent to `C` appeared inside the queen and could not be hit. `C` is now pushed clear of the boss's collider.

- **`random` scatter only used the corners and compass points.** Spawn placement accumulated one occupied-floor list across all five tiers, so the floor saturated and every overflow was padded onto the nine anchors. Placement now resets per tier, refuses tiles the pillars sealed off from the entrance, retries a short request at tighter spacing, and pads onto real spare floor before considering an anchor.

## [0.5.0]

### Added

- **Free upgrades in the lobby and prep room.** Drop any number of the game's 8 stock upgrade pickups (damage, defense, health, mana, plus tier-2) on the floor of either room. Defaults to 0 of each, so stock balance is unchanged. Both rooms also got two extra lights. `parameters.txt`: `lobbyUpgrades` / `bossUpgrades`, eight space-separated counts.
- **Buffs per boss wave tier.** Each of the five arena tiers (100%, 75%, 50%, 25%, boss dead) can carry one arena-wide buff aimed at players, monsters or both. Tiers *replace* each other, so only one aura is live at a time and the fight reads as phases. **Copy to tiers below** repeats a buff downward. Off by default. `parameters.txt`: `bossWaveBuffN=<id>:<target>`.
- **Buff auras per floor.** Hang any of the game's 41 buffs on a floor, targeting players, monsters or both. Covers the whole floor, live on arrival, never expires. Several per floor allowed. Each buff's numbers show in the dropdown. Off by default. `parameters.txt`: `buffN=<id>:<target>|<id>:<target>`.
- **Timer mode.** Give a floor a countdown; when it hits zero the whole floor damages the party every few hundred ms until they leave. Negative damage heals instead. Monsters unaffected. Per-floor length, damage, frequency, and optional on-screen `M:SS`. Off by default. `parameters.txt`: `timerN=enabled|seconds|damage|freqMs|countdown`.
- **Boss invulnerability windows.** Boss goes immortal for 30s (configurable, per threshold) each time its health crosses 75%, 50% and 25%, with an on-screen countdown. Stops a geared party from bursting the boss before its waves happen — which used to fire all three tiers at once and lag the arena. `parameters.txt`: `bossInvuln`, `bossInvulnCountdown`.
- **Final room opens with a button, not a gold key.** `finalLockMode=button` (default) bars the orb corridor with a destructible wall and hides a floor button elsewhere on the floor; stepping on it blows the wall open. No key needed, so spending gold keys earlier can't lock you out of the ending. `finalLockMode=key` keeps the old gold door.

### Fixed

- **Dead players stayed dead in the lobby, prep room and arena.** Only numbered dungeon floors revived players on entry, so a partner who died on the last floor couldn't shop before the boss. All three rooms now use the same one-shot `RespawnPlayers` rig. Dying mid-fight is still permanent.

### Notes

- Every 0.5.0 feature is off or zero by default, and none of them draw RNG. A given seed's `levels/level*.xml` stays byte-identical whether they're on or off — only the extra level files change.

## [0.4.0]

### Added

- **Boss tab** — full campaign endpoint with three stages:
  - **Prep room** — a safe zone where the party gathers before facing the boss, with healing stations and light to recover from dungeon runs. Selectable with `bossprep` parameter.
  - **Boss arena** — a tailored combat space where all monster tiers can spawn as mini-bosses, configurable difficulty via scatter spawn modes (wall clusters, arena centre, arena edges) and wave timing. Includes pillars for cover and mixed theming.
  - **Victory condition** — win by defeating the boss, with the arena wired into the generation pipeline so campaigns play through from dungeon entrance to final victory.
  - Three new parameters: `boss` (enable/disable), `bossprep` (enable/disable), and `bossRoomTheme` (selectable theme for the arena).
  - `bossMonsterMultiplier` and `bossFoodMultiplier` for scaling monster spawns and food drops specific to the boss fight.

- **Alt-tileset overlay themes (c-tiles, d-carpet, f-frozen, etc.)** — visual variety by layering alternate tilesets on top of the base theme, giving players more themed progression within a campaign without creating new monster pools.

- **Mixed themes** — per-region and per-pattern floor mixing, allowing campaigns to blend two themes on the same floor for visual depth and variety. Controlled via `mixedThemes` parameter.

- **Reachability validation test** — ensures every generated dungeon floor is completeable by flood-filling from entrance to exit/orb/portal, accounting for wall art's two-row overhang. Rejected floors are automatically re-rolled up to 60 attempts.

- **Monster picker UI improvements**:
  - Collapsible monster groups for better organization in the picker.
  - Count hint (`#N`) showing how many of each type are in the current pool.
  - Paste/copy pools for easier sharing of monster configurations.
  - Slime variants regrouped for clarity.

- **Boss wave spawn modes** — scattered one-shot spawners with preset pools and arena themes, offering variety in how monsters enter the boss fight.

### Changed

- **Money cap removed from lobbies** — starting gold is now uncapped, allowing campaigns to gift any amount of gold in the lobby. Previously capped at 12,000 per player.

- **Boss arena preset tuned** — the "boss death" monster tier in arena waves now has balanced difficulty progression matching the updated presets.

### Fixed

- **Northern spawn stuck in north wall** — boss arena north wall no longer traps spawners, ensuring safe monster entry from all directions.

- **Dragon boss spawning inside wall** — dragon positioning corrected to avoid collision with the north wall during its spawn animation.

### Notes

- The boss arena is fully playable in game (Hammerwatch 1.41). All monster tiers spawn, corpse passability allows free movement through defeated enemies, and the victory condition lands the player back in the main menu. The arena scales from a 5-monster gauntlet to a complex multi-tier challenge depending on campaign settings.
  - Do note you might want to kill off the monsters while fighting the boss vs ganking the boss in one go causing a giant spawn to rush to extraction otherwise it's you vs lag
- Monster pool tiers now include a dedicated boss-arena tier, keeping early-dungeon and boss-fight difficulty separate so campaigns can tune the endgame independent of lobby and regular floors.



## [0.3.0]

### Added

- **Campaign presets** — three curated starting templates simplify setup for new players:
  - **Castle** (7 floors, default) — the classic balanced layout with four thematic dungeon tiers and mixed monster types that ramp smoothly. Intended as the reference difficulty; tuned for parties playing cautiously through all upgrades.
  - **Desert** (5 floors) — daytime ruins with a guard-heavy palette from the desert theme. Rebalanced for tougher early combat with adjusted spawn limits reflecting that theme's monster pool.
  - **Bonus Gauntlet** (5 floors) — a compact gauntlet run skipping the default's extra floors, good for speedrun or high-difficulty testing.
  - All three are selectable from a new dropdown in the header and can be imported via `campaignPreset=` parameter. Existing seeds preserve their custom settings unchanged.

- **Monster filtering by Hammerwatch act** — the monster pool editor now groups monsters by the acts they appear in (Act 1, Act 2, etc.), making it clearer which types are thematically appropriate for each difficulty tier. The full roster remains available; filtering is purely organizational in the UI.

- **Lock final room option** — new `lockFinalRoom` parameter gates the victory orb behind a gold door at the end of a dead-end corridor, forcing players to choose between safety and treasure. Enabled by default for added challenge. When locked:
  - A gold door replaces the final room's front passage
  - Gold keys are matched to the generated doors so players can actually reach the orb
  - The victory condition and level flow remain intact; you're just adding a small detour

- **New monster types:**
  - **`skeleton3`** — a fast melee swarm skeleton (20 HP, 8 damage, speed 1.1) from stock levels 10 and 11, and what `lich_3` summons. Versus the vanilla `skeleton1` (40 HP, 20 damage, speed 0.4), it trades survivability for speed and crowd potential. Capped at 100; playtested at double that they swarm and overrun a party long before frame rate becomes a concern. Opt-in from the monster pool editor or `monstersN=` parameter.
  - **`tower_empty`** — the empty battlement, a 450-HP obstacle with no attack skills and full 32×32 blocking collision. Suitable for walling off passages and creating terrain features. Defaults to 0 pool weight since it does not attack.

- **New theme: Desert outdoors (theme_h)** — a daytime ruins aesthetic expanding the desert campaign tier. Includes custom wall tilemaps and doodad placement that fit a sun-baked exterior. Visual overlap tuned so corner artifacts from adjacent themes don't leak through.

- **Bonus themes (bonus1–5)** — five extra theme variants with corrected wall collision behavior and fixed stair alcove placement, allowing more terrain variety within a campaign.

- **Monster roster audit** — introduced a guard test that validates every actor path in `MONSTER_TYPES` against `tests/fixtures/actor-paths.txt`, a committed snapshot of the game's actor folder. Previously nothing verified that an enabled monster type pointed to a file the game actually has. This catches actor path typos and vanished actors immediately.

- **Lobby tab** — a prebuilt starting level where the party spawns into a safe room with five upgrade vendors arranged in a row, optional starting gold on the floor, and a teleport portal down to the dungeon. Enabled by default with no gold, so new users see a shop and spawn room rather than jumping straight into configuration. Features:
  - **Per-column shop control:** each vendor stall can independently show any subset of its columns (21 total across five shops), with all/none toggles. Vendors with no columns selected are removed from the level entirely.
  - **Starting gold in increments of 500:** gold is spawned as red diamonds, filling the 12 floor slots and stacking beyond. Stack depth capped at 12,000 (confirmed to pay out in-game, two diamonds per slot).
  - **Upgrade impact preview:** each column displays how many upgrades it actually contains after the Player tab's edits. A column the Player tab has emptied raises a single advisory warning rather than blocking the generation.
  - **Three new parameters:** `lobby` (enable/disable), `lobbyGold` (amount), `lobbyShops` (space-separated column list).

- **`GeneratedFile.encoding`** — campaign files can now carry binary content as base64, allowing a lobby template with custom non-stock artwork to be embedded. The generator still returns strings only (no Node I/O, maintaining purity); encoding and decoding happen at the pack/write boundary.

### Changed

- **Monster pool editor now sorts alphabetically** — categories and max-count table list types by name, not append order. `MONSTER_TYPES` is append-only for compatibility, so newly added types used to land at the bottom of their group regardless of name. Both lists now sort through the same path and hide deprecated types.

- **`levels.xml` start point moves with the lobby** — when enabled, the lobby ships as level `"lobby"` and becomes the start; dungeon levels keep their numbered ids. This ensures that existing seeds produce byte-identical output whether the lobby is on or off (verified by test).

- **Default starting gold raised to 10,000** — campaigns now start with 10k gold on the ground instead of the original lower amount, giving players more flexibility in their opening upgrade choices.

- **Tileset definitions refined** — wall and floor tilesets are now more clearly defined per theme, reducing visual ambiguity and improving consistency across the desert and bonus theme variants.

### Fixed

- **`tower_archer2` emitted a non-existent actor path.** The type pointed at `actors/tower_battlement_archer_2.xml`, which the game never shipped — Hammerwatch only has battlement archer variants 1 and 3. Enabling it wrote an unresolvable path into the level. Now repointed to `tower_battlement_empty` and hidden from the GUI in favour of `tower_empty`, but the id deliberately survives so existing `parameters.txt` files with `maxTowers_Archer2` keep loading.

- **Theme_h (desert outdoors) corner artifacts removed** — adjusted visual overlap so corner tilemaps from adjacent themes no longer leak through during level generation.

### Notes

- **The lobby is verified in game** (Hammerwatch 1.41, Windows, real Steam install). Walls enclose the room — the full perimeter was walked and there is no way out; torches and lighting render; every stall and vendor doodad renders; diamond pickups pay out at 0, 1500 and 12,000 gold; deselecting a vendor's every column removes it cleanly; and the exit teleport lands the party in dungeon level 0. The committed template is the Dreadmann Mansion `levels/test_lobby.xml` imported verbatim by `scripts/import-lobby-assets.mjs`, and the 10 campaign-local files it needs ride along in `LOBBY_ASSETS` — which also confirms that a campaign can ship its own doodads and textures and have them render. Note that starting gold is a per-player figure: each player keeps their own purse, and one player walking over the diamonds credits the full amount to everyone, so the configured number is what *every* player starts with regardless of party size.
- Campaign presets can be reconfigured from the preset dropdown after selection, so they serve as starting points rather than locked-in templates.

## [0.2.0] - 2026-07-30

### Added

- **All characters** on the Player tab: bulk-edit the whole roster instead of
  walking ~1,400 individual fields. *Enemy difficulty* stays a top-level sibling;
  the roster-wide knobs and all eight player files live inside this one section, so
  a quick setup never has to scroll past seven class accordions
  - A master `×` knob plus one per stat group (health, mana, damage, defense,
    utility, costs) that scales each starting stat **and every upgrade tier that
    writes it**, across all seven classes at once. Higher always means stronger:
    mana regen and skill costs are divided rather than multiplied
  - Upgrade shop modes: **stock prices**, **all free** (which also pre-unlocks each
    class's 2nd and ultimate skill), **no upgrades** for a base-stats-only campaign,
    or **one custom price** — negative pays the player
  - **Fully upgraded roster** preset — everyone starts with every upgrade bought
    and every skill unlocked, at whatever balance is currently set, and the shop is
    cleared of everything that can no longer improve them
  - **Skills unlocked at start**, grouped by class in one place, filling in the
    stats and asset paths the game leaves unset until the upgrade is bought
  - **Remove extra lives from the shop**, since `life` is a repeatable purchase
    players can farm by leaving a level and returning
- **A "tiers sold" limit on every upgrade ladder.** Set it to 2 and the shop offers
  only the first two tiers; the rest disappear, because each tier requires the one
  below it and the emitted file drops the whole dependent subtree. Single-purchase
  entries get a checkbox instead
- `player.<file>.remove.<upgradeId>` overrides, which drop an upgrade from the
  emitted tweak file entirely; removal cascades to anything that requires it, so
  a file never ships a dangling `req`

### Fixed

- **"Fully upgraded roster" no longer leaves the shop selling downgrades.** A maxed
  Thief was still offered *Knives Damage 1* for 800 gold, which would have dropped
  `knives-dmg` from 46 to 16. The preset now takes every upgrade that can no longer
  improve anything out of the shop. Upgrades with no stats — extra lives,
  rejuvenation and the three potions — stay buyable, because "already better"
  cannot be computed for them and they still do something for a maxed character
- The shop-price toggle no longer reads **Mixed** when no price has been touched.
  Removing extra lives, or shortening a ladder, used to flip it off *Stock prices*
- **Pre-unlocked skills no longer crash the game.** `combo-nova-projectile` and
  `aura-buff` are empty in the stock files and only an upgrade fills them in, so
  arming a combo nova's numbers without its projectile threw a
  `NullReferenceException` mid-combat — after several minutes of play, not at load.
  Both presets now carry an upgrade's string children alongside its numbers, and a
  new blocking validation rule rejects any skill left pointing at an empty path.
  As a side effect a fully-upgraded Knight also gets the wider sword-arc graphic
  its upgrades imply

### Changed

- **Upgrade shop modes reworked after play-testing.** "Locked out" priced every
  upgrade at 999,999; it is now **No upgrades**, which leaves them out of the
  emitted files so the shop genuinely has nothing to sell. A new **Set a price**
  mode takes any single price instead
- **Negative upgrade prices are now allowed.** Confirmed in game: an upgrade
  priced below zero *pays* the player. Useful for a "sell your character down"
  shop — start with high stats and take debuffs for gold. Validation reports the
  whole bounty shop in one warning rather than once per upgrade
- `SHOP_PRICE_MAX` (999,999, the most the shop will display) replaces
  `DEFAULT_LOCK_PRICE` and is now a clamp rather than a lockout mechanism
- **Percentage stats over 100% now warn.** Confirmed in game: anything past 100
  is wasted, because a chance cannot exceed always. The warning also distinguishes
  the two kinds, which look identical in the data — `dodge-chance` at 100 makes a
  Thief or Ranger literally unhittable (its stock ladder tops out at 50, so a
  Defense ×2 gets there), while `shield-chance` at 100 leaves a Sorcerer taking
  full damage because it is the frost-shield proc, not evasion. One warning covers
  the whole set
- `bool` tweak params are now editable, stored as `0`/`1`, so skill unlocks
  round-trip through `parameters.txt` like every other override
- `string` tweak params are now editable, stored as an **index** into the values
  the stock data offers, so an unshipped asset path cannot be emitted
- The "buying it would downgrade the character" warnings no longer fire when a
  starting stat sits exactly on a rung of its own ladder — the signature of a
  deliberately fully-upgraded character. Overshooting a ladder still warns

## [0.1.0] - 2026-07-28

### Added

- Initial Alpha release of the [converted Java Rogue-like Dungeon Generator 1.1](https://web.archive.org/web/20191207045849/http://hammerwatch.com/forum/index.php?topic=1658.30)
- Electron main process and React GUI with map preview
- Dungeon generator TypeScript port from original Java tool with full test suite and validation rules
- README and documentation for the project
- Default parameters file and parameter parsing
- LevelPacker integration tests for campaign packaging
- Orchestrator subagents and project context skills for Claude Code integration

### Changed

- Upgraded Electron to 43.2.0

### Security

- Fixed all 16 npm security vulnerabilities via dependency overrides
