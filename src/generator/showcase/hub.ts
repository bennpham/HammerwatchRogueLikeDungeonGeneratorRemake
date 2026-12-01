import { GenerationContext } from '../core/context'
import { LEVEL_LOADED_EVENT } from '../core/events'
import { defaultParameters } from '../config/parameters'
import { Doodad } from '../objects/doodad'
import {
  NodeAnnounceText,
  NodeAreaTrigger,
  NodeGlobalEventTrigger,
  NodeLevelStart,
  NodeObjectEventTrigger,
  NodeRectangleShape,
  NodeShowSpeechBubble
} from '../objects/nodes'
import { ObjectSet } from '../objects/objectSet'
import { XMLArray, XMLDictionary, XMLInt, XMLIntArray, XMLString } from '../xml'
import { dataAFromDataT, waterDataset } from '../map/tilemapOverlay'
import { DEFAULT_LIGHTING, levelSectionsXML } from '../xml/levelSections'

/**
 * The showcase campaign's starting level: one big open floor, the party in the
 * middle, and a portal per stock preset with an NPC beside it who names the
 * destination when hit.
 *
 * Hand-placed, not generated: it draws no random value from any stream, so it
 * is the same bytes for every set of seeds. There are deliberately no walls —
 * the owner's call, so a future preset can join a row without a wall cutting
 * it off; a party that walks off the edge has only itself to blame.
 */

/** One portal: what its NPC says, and the level id it leads to. */
export interface HubEntry {
  label: string
  target: string
}

export interface HubOptions {
  /** side of the square floor, in tiles */
  size?: number
  /**
   * `true` (default) uses the stock hit-the-NPC speech bubble. `false` swaps
   * in the rig this generator has already proven in game — walking up to the
   * NPC announces the label as a Pickup line (`AnnounceText` type 3) — in
   * case the bubble does not show.
   */
  bubble?: boolean
  /** a subtitle shown once when the hub loads; empty for none */
  welcome?: string
}

/** The desert floor: two variants, read from the tileset (ASSET-REGISTRY). */
export const HUB_TILESET = 'tilemaps/h_default.xml'
const HUB_TILE_VARIANTS = 2
export const HUB_DEFAULT_SIZE = 160
/** tiles between two portals of a row */
export const HUB_COLUMN_SPACING = 10
/** tiles between two rows */
export const HUB_ROW_SPACING = 12
/** how far left of its portal an NPC stands */
export const HUB_NPC_OFFSET = 3
const TILEMAP_SIZE = 20

/** The stock NPC doodads, used round-robin. Static sprites that fire `Hit`. */
export const HUB_NPCS: readonly string[] = [
  'doodads/special/npc_wizard.xml',
  'doodads/special/npc_knight.xml',
  'doodads/special/npc_ranger.xml',
  'doodads/special/npc_thief.xml',
  'doodads/special/npc_desertguard.xml',
  'doodads/special/npc_teacher.xml',
  'doodads/special/npc_engineer.xml',
  'doodads/special/npc_miner.xml',
  'doodads/special/npc_wizard_old.xml'
]

/** The level dialect does not escape, so these would break the file. */
function assertPlainText(text: string, what: string): void {
  if (/[<>&]/.test(text)) throw new Error(`${what} may not contain <, > or &: ${text}`)
}

/**
 * Floor variant for a tile, without a random draw: a fixed integer hash, so the
 * sand does not read as a checkerboard.
 */
function variantAt(tx: number, ty: number): number {
  return (((tx * 73856093) ^ (ty * 19349663)) >>> 0) % HUB_TILE_VARIANTS + 1
}

function fullArray(name: string): XMLIntArray {
  return new XMLIntArray(name, new Array<number>(TILEMAP_SIZE * TILEMAP_SIZE).fill(255))
}

/**
 * Water under a `size` x `size` sand square, the arena's stacking (water
 * first). Blocks are declared on the 20-grid, and cell `i` of block (bx, by)
 * is tile `(20bx - 10 + i%20, 20by - 10 + i/20)` — `Level.getTiles`'s mapping.
 */
function hubTilemap(size: number): XMLDictionary {
  const tiledata = new XMLArray('tiledata')
  const blocks = Math.ceil(size / TILEMAP_SIZE)
  for (let bx = -1; bx <= blocks + 1; bx++) {
    for (let by = -1; by <= blocks + 1; by++) {
      const dataT: number[] = []
      for (let i = 0; i < TILEMAP_SIZE * TILEMAP_SIZE; i++) {
        const tx = bx * TILEMAP_SIZE - 10 + (i % TILEMAP_SIZE)
        const ty = by * TILEMAP_SIZE - 10 + Math.trunc(i / TILEMAP_SIZE)
        dataT.push(tx >= 0 && ty >= 0 && tx < size && ty < size ? variantAt(tx, ty) : 0)
      }
      const sand = new XMLDictionary('')
      sand.addData(new XMLString('tileset', HUB_TILESET))
      sand.addData(new XMLIntArray('data-t', dataT))
      sand.addData(fullArray('data-r'))
      sand.addData(fullArray('data-g'))
      sand.addData(fullArray('data-b'))
      sand.addData(dataAFromDataT(dataT))

      const datasets = new XMLArray('datasets')
      datasets.addData(waterDataset())
      datasets.addData(sand)

      const block = new XMLDictionary('')
      block.addData(new XMLInt('x', bx * TILEMAP_SIZE))
      block.addData(new XMLInt('y', by * TILEMAP_SIZE))
      block.addData(datasets)
      tiledata.addData(block)
    }
  }
  const tilemap = new XMLDictionary('tilemap')
  tilemap.addData(tiledata)
  return tilemap
}

/**
 * Row offsets from the centre: half the rows above the start, half below, and
 * never one through it — the nearest row sits half a spacing away whatever the
 * count.
 */
export function hubRowOffsets(rows: number): number[] {
  const above = Math.floor(rows / 2)
  const offsets: number[] = []
  for (let i = 0; i < rows; i++) {
    offsets.push(i < above ? -(HUB_ROW_SPACING / 2 + (above - 1 - i) * HUB_ROW_SPACING) : HUB_ROW_SPACING / 2 + (i - above) * HUB_ROW_SPACING)
  }
  return offsets
}

/**
 * Builds the hub's level XML. `rows` is one row of portals per entry list, laid
 * out top to bottom in that order and centred left to right.
 */
export function buildShowcaseHub(rows: readonly (readonly HubEntry[])[], options: HubOptions = {}): string {
  const size = options.size ?? HUB_DEFAULT_SIZE
  const bubble = options.bubble ?? true
  const widest = Math.max(0, ...rows.map((r) => r.length))
  const spanX = (widest - 1) * HUB_COLUMN_SPACING + 2 * HUB_NPC_OFFSET
  const spanY = rows.length * HUB_ROW_SPACING
  if (spanX + 8 > size || spanY + 8 > size) {
    throw new Error(`The hub is ${size} tiles across, too small for ${rows.length} rows of up to ${widest} portals.`)
  }

  const ctx = new GenerationContext(defaultParameters(), 0)
  ctx.clearLevel()
  const centre = size / 2

  // Id 0 is where every portal into this level arrives; nothing leads back here
  // today, but the arrival point is the centre either way.
  new NodeLevelStart(ctx, centre + 0.5, centre + 0.5)

  if (options.welcome !== undefined && options.welcome !== '') {
    assertPlainText(options.welcome, 'The hub welcome')
    const loaded = new NodeGlobalEventTrigger(ctx, centre + 0.5, centre - 1.5, LEVEL_LOADED_EVENT)
    loaded.triggerTimes = 1
    const announce = new NodeAnnounceText(ctx, centre + 0.5, centre - 1.5)
    announce.setText(options.welcome)
    announce.textType = 1
    announce.time = 8000
    loaded.connectTo(announce)
  }

  const offsets = hubRowOffsets(rows.length)
  let npcIndex = 0
  rows.forEach((row, r) => {
    const y = centre + offsets[r] + 0.5
    row.forEach((entry, c) => {
      assertPlainText(entry.label, 'A portal label')
      assertPlainText(entry.target, 'A portal target')
      const x = centre + (c - (row.length - 1) / 2) * HUB_COLUMN_SPACING + 0.5

      ObjectSet.create(ctx, x, y, 'LobbyPortal', 'a', entry.target)

      const npc = Doodad.prop(ctx, x - HUB_NPC_OFFSET, y, HUB_NPCS[npcIndex % HUB_NPCS.length])
      npc.needSync = true
      npcIndex += 1

      if (bubble) {
        const hit = new NodeObjectEventTrigger(ctx, x - HUB_NPC_OFFSET, y - 1)
        hit.event = 'Hit'
        hit.connectObject(npc)
        const say = new NodeShowSpeechBubble(ctx, x - HUB_NPC_OFFSET, y - 2)
        say.text = entry.label
        say.width = 200
        say.connectObject(npc)
        hit.connectTo(say)
      } else {
        const shape = new NodeRectangleShape(ctx, x - HUB_NPC_OFFSET, y)
        shape.width = 3
        shape.height = 3
        shape.types = 1
        const near = new NodeAreaTrigger(ctx, x - HUB_NPC_OFFSET, y - 1)
        near.connectToShape(shape)
        const say = new NodeAnnounceText(ctx, x - HUB_NPC_OFFSET, y - 2)
        say.setText(entry.label.replace(/\\n/g, ' '))
        say.textType = 3
        say.time = 4000
        near.connectTo(say)
      }
    })
  })

  return levelSectionsXML(ctx, hubTilemap(size), DEFAULT_LIGHTING)
}
