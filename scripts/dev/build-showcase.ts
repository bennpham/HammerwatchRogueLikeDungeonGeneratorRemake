// Builds the showcase campaign for the Steam Workshop: every stock campaign
// preset on its own random seed, all behind one hub level with a portal each.
//
//   npm run showcase -- [--seed N] [--only id,id] [--out DIR] [--install]
//                       [--name TEXT] [--folder NAME] [--no-bubble]
//
//   --seed N      reproducible run: preset i starts at seed N + i (a retry
//                 adds 7919 per attempt). Omitted: a random seed per preset.
//   --only ids    just these preset ids (quick checks); default every preset
//   --out DIR     where the campaign folder is written (default showcase/)
//   --install     also pack it with LevelPacker into <Hammerwatch>/levels/.
//                 The install is HAMMERWATCH_PATH, else the default Steam path.
//   --name TEXT   the campaign name the game lists
//   --folder NAME the editor folder / .hwm name (default rogue_like_showcase)
//   --no-bubble   NPCs announce on approach instead of a hit speech bubble
//
// Every preset is played with the Dungeon Rebalanced player preset (which
// also keeps lives out of the shop). Seeds go to <out>/seeds.txt.
import { randomInt } from 'crypto'
import { existsSync } from 'fs'
import { mkdir, rm, writeFile } from 'fs/promises'
import { join } from 'path'
import { generateDungeon, validateParameters } from '../../src/generator'
import type { GeneratedFile } from '../../src/generator'
import { CAMPAIGN_PRESETS, PRESET_GROUPS } from '../../src/generator/config/presets'
import { playerPresetById } from '../../src/generator/tweak/presets'
import { buildShowcase, showcasePrefix } from '../../src/generator/showcase'
import type { ShowcaseCampaign } from '../../src/generator/showcase'
import { installCampaign, writeCampaign } from '../../src/main/packer'

const PLAYER_PRESET = 'dungeon-rebalanced'
const MAX_ATTEMPTS = 5
const SEED_LIMIT = 2 ** 31 - 1
const DEFAULT_HW = 'D:\\Program Files (x86)\\Steam\\steamapps\\common\\Hammerwatch'
const REPO_URL = 'github.com/bennpham/HammerwatchRogueLikeDungeonGeneratorRemake'
const DEFAULT_NAME = 'Rogue-like Dungeon Generator Showcase'
const DESCRIPTION =
  'One portal for every preset of the Hammerwatch Rogue-like Dungeon Generator, each a freshly generated campaign. ' +
  `Hit an NPC to hear where its portal leads. Make your own: ${REPO_URL}`
const WELCOME = 'Hit an NPC to hear where its portal leads'

interface Args {
  seed?: number
  only?: string[]
  out: string
  install: boolean
  name: string
  folder: string
  bubble: boolean
}

function parseArgs(argv: string[]): Args {
  const args: Args = { out: 'showcase', install: false, name: DEFAULT_NAME, folder: 'rogue_like_showcase', bubble: true }
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i]
    const value = (): string => {
      const v = argv[++i]
      if (v === undefined) throw new Error(`${flag} needs a value`)
      return v
    }
    if (flag === '--seed') {
      const n = Number(value())
      if (!Number.isInteger(n) || n < 0 || n >= SEED_LIMIT) throw new Error('--seed must be a whole number from 0 to 2147483646')
      args.seed = n
    } else if (flag === '--only') args.only = value().split(',').filter((s) => s !== '')
    else if (flag === '--out') args.out = value()
    else if (flag === '--install') args.install = true
    else if (flag === '--name') args.name = value()
    else if (flag === '--folder') args.folder = value()
    else if (flag === '--no-bubble') args.bubble = false
    else throw new Error(`Unknown flag ${flag}`)
  }
  if (!/^[A-Za-z0-9_-]+$/.test(args.folder)) throw new Error('--folder may only use letters, digits, - and _')
  return args
}

function seedFor(args: Args, index: number, attempt: number): number {
  if (args.seed === undefined) return randomInt(1, SEED_LIMIT)
  return (args.seed + index + attempt * 7919) % SEED_LIMIT
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2))
  const tweaks = playerPresetById(PLAYER_PRESET)?.build()
  if (tweaks === undefined) throw new Error(`No player preset "${PLAYER_PRESET}"`)

  // The preset dialog's order: group by group, presets in registry order.
  const presets = PRESET_GROUPS.flatMap((g) => CAMPAIGN_PRESETS.filter((p) => p.group === g.id).map((p) => ({ preset: p, group: g })))
  const chosen = args.only === undefined ? presets : presets.filter(({ preset }) => args.only!.includes(preset.id))
  if (args.only !== undefined) {
    const unknown = args.only.filter((id) => !presets.some(({ preset }) => preset.id === id))
    if (unknown.length > 0) throw new Error(`Unknown preset id(s): ${unknown.join(', ')}`)
  }

  const campaigns: ShowcaseCampaign[] = []
  // no timings in here: a --seed run must write the same file every time
  const seedLines: string[] = ['# preset\tseed\tattempt\tlevels']
  const started = Date.now()

  for (const [index, { preset, group }] of chosen.entries()) {
    const params = preset.build()
    params.playerTweaks = { ...tweaks }
    const validation = validateParameters(params)
    if (!validation.valid) {
      throw new Error(`${preset.id} does not validate with ${PLAYER_PRESET}:\n  ${validation.errors.map((e) => `${e.field}: ${e.message}`).join('\n  ')}`)
    }

    let files: GeneratedFile[] | null = null
    for (let attempt = 0; attempt < MAX_ATTEMPTS && files === null; attempt++) {
      const seed = seedFor(args, index, attempt)
      const t0 = Date.now()
      let failure = ''
      try {
        const result = generateDungeon(params, seed)
        if (result.ok) {
          files = result.files
          const levelCount = files.filter((f) => f.path.startsWith('levels/')).length
          const seconds = ((Date.now() - t0) / 1000).toFixed(1)
          seedLines.push(`${preset.id}\t${seed}\t${attempt}\t${levelCount}`)
          console.log(`${group.label}: ${preset.label} — seed ${seed}, ${levelCount} levels, ${seconds}s`)
        } else {
          failure = result.errors.join('; ')
        }
      } catch (e) {
        failure = e instanceof Error ? e.message : String(e)
      }
      if (files === null) console.warn(`  ${preset.id} failed on seed ${seed}: ${failure}`)
    }
    if (files === null) throw new Error(`${preset.id} failed on ${MAX_ATTEMPTS} seeds in a row`)

    campaigns.push({
      prefix: showcasePrefix(preset.id),
      row: group.id,
      label: `${group.label}:\\n${preset.label}`,
      files
    })
  }

  const merged = buildShowcase({
    campaigns,
    name: args.name,
    description: DESCRIPTION,
    hub: { bubble: args.bubble, welcome: WELCOME }
  })

  // Clear only a folder this script wrote before (it has our levels.xml).
  const campaignDir = join(args.out, args.folder)
  if (existsSync(campaignDir)) {
    if (!existsSync(join(campaignDir, 'levels.xml'))) throw new Error(`${campaignDir} exists and is not a campaign folder; not touching it`)
    await rm(campaignDir, { recursive: true, force: true })
  }
  await writeCampaign(campaignDir, merged)
  await mkdir(args.out, { recursive: true })
  await writeFile(join(args.out, 'seeds.txt'), `${seedLines.join('\n')}\n`, 'utf-8')

  const levelCount = merged.filter((f) => f.path.startsWith('levels/')).length
  console.log(
    `\n${campaigns.length} campaigns, ${levelCount} levels, ${merged.length} files in ${((Date.now() - started) / 1000).toFixed(0)}s` +
      `\nWrote ${campaignDir} and ${join(args.out, 'seeds.txt')}`
  )

  if (args.install) {
    const hw = process.env.HAMMERWATCH_PATH || DEFAULT_HW
    console.log(`Packing into ${hw} ...`)
    // no <name>_description.txt beside it: the Workshop page carries the blurb
    const result = await installCampaign(hw, args.folder, merged, true, undefined, 15 * 60_000)
    if (!result.ok) throw new Error(result.message)
    console.log(result.outputPath ?? result.message)
  }
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
})
