import { describe, expect, it } from 'vitest'
import { generateDungeon } from '../src/generator'
import type { GeneratedFile } from '../src/generator'
import { campaignPresetById } from '../src/generator/config/presets'
import { playerPresetById } from '../src/generator/tweak/presets'
import { emitTweakFiles } from '../src/generator/tweak/overrides'
import {
  HUB_DEFAULT_SIZE,
  HUB_LEVEL_ID,
  HUB_LEVEL_PATH,
  buildShowcase,
  buildShowcaseHub,
  hubRowOffsets,
  mergeShowcase,
  parseLevelsXml,
  prefixedId,
  showcasePrefix
} from '../src/generator/showcase'
import type { ShowcaseCampaign } from '../src/generator/showcase'
import { allIds, badIntArray, nodesOfType } from './xmlHelpers'

const EXIT_LEVEL = /<string name="level">([^<]*)<\/string>/g

function exitTargets(xml: string): string[] {
  return [...xml.matchAll(EXIT_LEVEL)].map((m) => m[1])
}

function staticIds(body: string, dict: string): number[] {
  const m = new RegExp(`<dictionary name="${dict}">\\s*<int-arr name="static">([^<]*)</int-arr>`).exec(body)
  return m === null ? [] : m[1].split(' ').map(Number)
}

describe('showcase hub', () => {
  const rows = [
    [{ label: 'Pre-Alpha:\\nPre-Alpha', target: 'pre_alpha_0' }],
    [
      { label: 'Classic:\\nCastle (default)', target: 'castle_lobby0' },
      { label: 'Classic:\\nDesert', target: 'desert_lobby0' }
    ],
    [{ label: 'Claude Generated:\\nBoss Rush', target: 'claude_boss_rush_lobby0' }]
  ]
  const xml = buildShowcaseHub(rows)

  it('has one portal per entry, each leading to its own target', () => {
    expect(exitTargets(xml)).toEqual(rows.flat().map((e) => e.target))
    expect(nodesOfType(xml, 'LevelExitArea')).toHaveLength(4)
  })

  it('has an NPC per portal whose hit shows that portal\'s label over that NPC', () => {
    const npcs = nodesOfType(xml, 'doodads/special/npc_wizard.xml')
      .concat(nodesOfType(xml, 'doodads/special/npc_knight.xml'))
      .concat(nodesOfType(xml, 'doodads/special/npc_ranger.xml'))
      .concat(nodesOfType(xml, 'doodads/special/npc_thief.xml'))
    expect(npcs).toHaveLength(4)
    for (const npc of npcs) expect(npc.body).toContain('<bool name="need-sync">True</bool>')

    const hits = nodesOfType(xml, 'ObjectEventTrigger')
    const bubbles = nodesOfType(xml, 'ShowSpeechBubble')
    expect(hits).toHaveLength(4)
    expect(bubbles).toHaveLength(4)
    const labels: string[] = []
    for (const hit of hits) {
      expect(hit.body).toContain('<string name="event">Hit</string>')
      const [watched] = staticIds(hit.body, 'object')
      const connected = Number(/<int-arr name="connections">(\d+)<\/int-arr>/.exec(hit.body)![1])
      const bubble = bubbles.find((b) => b.id === connected)!
      expect(staticIds(bubble.body, 'objects')).toEqual([watched])
      expect(npcs.some((n) => n.id === watched)).toBe(true)
      labels.push(/<string name="text">([^<]*)<\/string>/.exec(bubble.body)![1])
    }
    expect(labels).toEqual(rows.flat().map((e) => e.label))
  })

  it('starts the party at the centre, with no row through it', () => {
    const [start] = nodesOfType(xml, 'LevelStart')
    const centre = (HUB_DEFAULT_SIZE / 2 + 0.5).toFixed(6)
    expect(start.body).toContain(`<float name="x">${centre}</float>`)
    expect(start.body).toContain(`<float name="y">${centre}</float>`)
    for (let n = 1; n <= 8; n++) {
      const offsets = hubRowOffsets(n)
      expect(offsets).toHaveLength(n)
      expect(offsets.every((o) => o !== 0)).toBe(true)
      expect([...offsets].sort((a, b) => a - b)).toEqual(offsets)
    }
  })

  it('is well formed and identical every build (no random draw)', () => {
    // element ids only: LevelStart's own `id` parameter (the arrival point, 0)
    // is an <int name="id"> too, and allIds would count it
    const ids = [...xml.matchAll(/<dictionary>\s*<int name="id">(-?\d+)<\/int>\s*<string name="type">/g)].map((m) => Number(m[1]))
    expect(ids.length).toBeGreaterThan(0)
    expect(ids.length).toBeLessThan(allIds(xml).length)
    expect(new Set(ids).size).toBe(ids.length)
    expect(badIntArray(xml)).toBeNull()
    expect(buildShowcaseHub(rows)).toBe(xml)
  })

  it('falls back to an announce-on-approach rig without the bubble', () => {
    const plain = buildShowcaseHub(rows, { bubble: false })
    expect(nodesOfType(plain, 'ShowSpeechBubble')).toHaveLength(0)
    const announces = nodesOfType(plain, 'AnnounceText')
    expect(announces).toHaveLength(4)
    for (const a of announces) expect(a.body).toContain('<int name="type">3</int>')
    expect(nodesOfType(plain, 'AreaTrigger')).toHaveLength(4)
  })

  it('rejects text the level dialect cannot carry, and a floor too small', () => {
    expect(() => buildShowcaseHub([[{ label: 'a < b', target: 'x_0' }]])).toThrow(/may not contain/)
    expect(() => buildShowcaseHub(rows, { size: 20 })).toThrow(/too small/)
  })
})

describe('showcase merge', () => {
  const tweaks = playerPresetById('dungeon-rebalanced')!.build()
  const ids = ['castle', 'pre-alpha', 'claude-lunch-break']
  const campaigns: ShowcaseCampaign[] = ids.map((id, i) => {
    const preset = campaignPresetById(id)!
    const params = preset.build()
    params.playerTweaks = { ...tweaks }
    const result = generateDungeon(params, 1 + i)
    if (!result.ok) throw new Error(result.errors.join('; '))
    return { prefix: showcasePrefix(id), row: preset.group, label: preset.label, files: result.files }
  })
  const merged = buildShowcase({ campaigns, name: 'Showcase', description: 'Every preset' })
  const byPath = new Map(merged.map((f) => [f.path, f]))
  const levels = parseLevelsXml(byPath.get('levels.xml')!.content)

  it('starts at the hub and lists every level once, each file present', () => {
    expect(levels.start).toBe(HUB_LEVEL_ID)
    expect(levels.levels[0]).toMatchObject({ id: HUB_LEVEL_ID, res: HUB_LEVEL_PATH })
    const levelIds = levels.levels.map((l) => l.id)
    expect(new Set(levelIds).size).toBe(levelIds.length)
    for (const l of levels.levels) expect(byPath.has(l.res)).toBe(true)
    const levelFiles = merged.filter((f) => f.path.startsWith('levels/'))
    expect(levelFiles).toHaveLength(levels.levels.length)
  })

  it('points every exit at a listed level of its own campaign', () => {
    const listed = new Set(levels.levels.map((l) => l.id))
    for (const f of merged.filter((m) => m.path.startsWith('levels/') && m.path !== HUB_LEVEL_PATH)) {
      const prefix = campaigns.find((c) => f.path.startsWith(`levels/${c.prefix}_`))!.prefix
      for (const target of exitTargets(f.content)) {
        expect(listed.has(target)).toBe(true)
        expect(target.startsWith(`${prefix}_`)).toBe(true)
      }
    }
    // the hub leads to each campaign's own first level
    const hubTargets = exitTargets(byPath.get(HUB_LEVEL_PATH)!.content)
    expect(hubTargets).toEqual(
      campaigns.map((c) => prefixedId(c.prefix, parseLevelsXml(c.files.find((f) => f.path === 'levels.xml')!.content).start))
    )
  })

  it('changes a level only in the level names its exits carry', () => {
    for (const c of campaigns) {
      const source = parseLevelsXml(c.files.find((f) => f.path === 'levels.xml')!.content)
      for (const l of source.levels) {
        const original = c.files.find((f) => f.path === l.res)!.content
        const expected = original.replace(EXIT_LEVEL, (_, id: string) => `<string name="level">${prefixedId(c.prefix, id)}</string>`)
        const out = merged.find((f) => f.path === `levels/${c.prefix}_${l.res.slice('levels/'.length)}`)!
        expect(out.content === expected).toBe(true)
      }
    }
  })

  it('ships each asset once and one set of tweak files', () => {
    const paths = merged.map((f) => f.path)
    expect(new Set(paths).size).toBe(paths.length)
    const tweakFiles = merged.filter((f) => f.path.startsWith('tweak/'))
    expect(tweakFiles).toEqual(emitTweakFiles(tweaks))
    expect(byPath.get('info.xml')!.content).toContain('<name>Showcase</name>')
  })

  it('refuses parts it cannot merge safely', () => {
    const [a, b] = campaigns
    const base = { hubXml: '', name: 'n', description: 'd' }
    expect(() => mergeShowcase({ ...base, parts: [a, { ...b, prefix: a.prefix }] })).toThrow(/share the prefix/)

    const otherTweaks: GeneratedFile[] = b.files.filter((f) => !f.path.startsWith('tweak/'))
    expect(() => mergeShowcase({ ...base, parts: [a, { ...b, files: otherTweaks }] })).toThrow(/tweaks differ/)

    const broken = b.files.map((f) =>
      f.path.startsWith('levels/') ? { ...f, content: f.content.replace(EXIT_LEVEL, '<string name="level">nowhere</string>') } : f
    )
    expect(() => mergeShowcase({ ...base, parts: [a, { ...b, files: broken }] })).toThrow(/does not list/)
  })
})
