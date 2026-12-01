import type { GeneratedFile } from '../index'

/**
 * Merging several generated campaigns into one campaign folder, each keeping
 * its own chain of levels.
 *
 * Every campaign the generator emits numbers its levels the same way (`0`,
 * `boss0`, `lobby0`, `world0`, …) and names its files the same way
 * (`levels/01_floor1.xml`, …), so two of them collide on both. Exactly one
 * thing in a generated level names another level: the `level` string of a
 * `LevelExitArea` node (`<string name="level">X</string>` — stairs, portals,
 * world exits and every lobby template's one exit all write it). Prefixing
 * that, every `levels.xml` id and every level file name is therefore the
 * whole job; the `start id` beside it names a `LevelStart` node inside the
 * target, not a level, and stays as it is.
 *
 * Pure: strings in, strings out, no draw from any stream.
 */

/** One generated campaign to fold in. */
export interface ShowcasePart {
  /** prepended to every level id and level file name; letters, digits and `_` */
  prefix: string
  /** everything `generateDungeon` returned for it */
  files: GeneratedFile[]
}

/** One `<level>` line of a generated `levels.xml`. */
export interface LevelEntry {
  id: string
  res: string
  name: string
}

export interface ParsedLevels {
  start: string
  levels: LevelEntry[]
}

const LEVEL_LINE = /<level id="([^"]*)" res="([^"]*)" name="([^"]*)" \/>/g
const EXIT_LEVEL = /<string name="level">([^<]*)<\/string>/g

/** Reads the `levels.xml` the generator writes (`index.ts`, one act). */
export function parseLevelsXml(xml: string): ParsedLevels {
  const start = /<levels start="([^"]*)">/.exec(xml)
  if (start === null) throw new Error('levels.xml has no start attribute')
  const levels = [...xml.matchAll(LEVEL_LINE)].map((m) => ({ id: m[1], res: m[2], name: m[3] }))
  if (levels.length === 0) throw new Error('levels.xml lists no level')
  return { start: start[1], levels }
}

export function prefixedId(prefix: string, id: string): string {
  return `${prefix}_${id}`
}

/** `levels/01_floor1.xml` -> `levels/<prefix>_01_floor1.xml`: still flat. */
export function prefixedRes(prefix: string, res: string): string {
  const slash = res.lastIndexOf('/')
  return `${res.slice(0, slash + 1)}${prefix}_${res.slice(slash + 1)}`
}

function levelsXmlOf(part: ShowcasePart): ParsedLevels {
  const file = part.files.find((f) => f.path === 'levels.xml')
  if (file === undefined) throw new Error(`Campaign "${part.prefix}" has no levels.xml`)
  return parseLevelsXml(file.content)
}

/** The level id a hub portal into this campaign leads to. */
export function partEntryId(part: ShowcasePart): string {
  return prefixedId(part.prefix, levelsXmlOf(part).start)
}

export interface MergeInput {
  parts: readonly ShowcasePart[]
  /** the hub's level XML; listed first and set as the campaign's start */
  hubXml: string
  /** `info.xml`'s name and description */
  name: string
  description: string
}

export const HUB_LEVEL_ID = 'hub'
export const HUB_LEVEL_PATH = 'levels/00_hub.xml'

function sameFile(a: GeneratedFile, b: GeneratedFile): boolean {
  return a.content === b.content && (a.encoding ?? 'utf-8') === (b.encoding ?? 'utf-8')
}

/**
 * One campaign folder: `info.xml`, a `levels.xml` starting at the hub, the hub,
 * every part's levels under its prefix, the shared assets once and the
 * `tweak/` files once.
 *
 * Throws rather than guessing when the parts disagree: two prefixes the same,
 * an exit naming a level its own campaign does not have, one asset path with
 * two contents, or tweak files that differ between parts (a campaign's tweak
 * files replace the game's wholesale, so there can only be one set).
 */
export function mergeShowcase(input: MergeInput): GeneratedFile[] {
  for (const text of [input.name, input.description]) {
    if (/[<>&]/.test(text)) throw new Error(`info.xml text may not contain <, > or &: ${text}`)
  }

  const seenPrefixes = new Set<string>()
  const levelFiles: GeneratedFile[] = []
  const levelLines: string[] = []
  const assets = new Map<string, GeneratedFile>()
  let tweaks: GeneratedFile[] | null = null

  for (const part of input.parts) {
    if (!/^[A-Za-z0-9_]+$/.test(part.prefix)) throw new Error(`Bad campaign prefix "${part.prefix}"`)
    if (seenPrefixes.has(part.prefix)) throw new Error(`Two campaigns share the prefix "${part.prefix}"`)
    seenPrefixes.add(part.prefix)

    const parsed = levelsXmlOf(part)
    const ids = new Set(parsed.levels.map((l) => l.id))
    if (!ids.has(parsed.start)) throw new Error(`Campaign "${part.prefix}" starts at "${parsed.start}", which it does not list`)
    const resPaths = new Set(parsed.levels.map((l) => l.res))
    for (const l of parsed.levels) {
      levelLines.push(
        `<level id="${prefixedId(part.prefix, l.id)}" res="${prefixedRes(part.prefix, l.res)}" name="${l.name}" />`
      )
    }

    const partTweaks: GeneratedFile[] = []
    for (const file of part.files) {
      if (file.path === 'levels.xml' || file.path === 'info.xml') continue
      if (resPaths.has(file.path)) {
        const content = file.content.replace(EXIT_LEVEL, (_, target: string) => {
          if (!ids.has(target)) {
            throw new Error(`${part.prefix}: ${file.path} leads to level "${target}", which its campaign does not list`)
          }
          return `<string name="level">${prefixedId(part.prefix, target)}</string>`
        })
        levelFiles.push({ ...file, path: prefixedRes(part.prefix, file.path), content })
      } else if (file.path.startsWith('levels/')) {
        throw new Error(`${part.prefix}: ${file.path} is not listed in its levels.xml`)
      } else if (file.path.startsWith('tweak/')) {
        partTweaks.push(file)
      } else {
        const prior = assets.get(file.path)
        if (prior === undefined) assets.set(file.path, file)
        else if (!sameFile(prior, file)) throw new Error(`Two campaigns ship different ${file.path}`)
      }
    }

    if (tweaks === null) {
      tweaks = partTweaks
    } else {
      const same =
        tweaks.length === partTweaks.length &&
        tweaks.every((t, i) => t.path === partTweaks[i].path && sameFile(t, partTweaks[i]))
      if (!same) throw new Error(`${part.prefix}: its player tweaks differ from the first campaign's`)
    }
  }

  const info =
    '<info>\n' +
    `\t<name>${input.name}</name>\n` +
    `\t<description>${input.description}</description>\n` +
    '\t<lives>0</lives>\n' +
    '</info>'

  const levelsXml =
    `<levels start="${HUB_LEVEL_ID}">\n` +
    '<act name="lvl.act1">\n' +
    `<level id="${HUB_LEVEL_ID}" res="${HUB_LEVEL_PATH}" name="lvl.floor?floor=0" />\n` +
    levelLines.map((l) => `${l}\n`).join('') +
    '       </act>\n' +
    '</levels>'

  return [
    { path: 'info.xml', content: info },
    { path: 'levels.xml', content: levelsXml },
    { path: HUB_LEVEL_PATH, content: input.hubXml },
    ...levelFiles,
    ...assets.values(),
    ...(tweaks ?? [])
  ]
}
