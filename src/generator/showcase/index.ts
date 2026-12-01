import type { GeneratedFile } from '../index'
import { buildShowcaseHub } from './hub'
import type { HubEntry, HubOptions } from './hub'
import { mergeShowcase, partEntryId } from './merge'
import type { ShowcasePart } from './merge'

/**
 * The showcase campaign (`scripts/dev/build-showcase.ts`): several generated
 * campaigns behind one hub, a portal each, every chain ending at its own orb.
 * Not reachable from the app's UI — it is a release tool for the Workshop demo.
 */

export { buildShowcaseHub, hubRowOffsets, HUB_DEFAULT_SIZE, HUB_NPCS, HUB_TILESET } from './hub'
export type { HubEntry, HubOptions } from './hub'
export { HUB_LEVEL_ID, HUB_LEVEL_PATH, mergeShowcase, parseLevelsXml, partEntryId, prefixedId, prefixedRes } from './merge'
export type { LevelEntry, MergeInput, ParsedLevels, ShowcasePart } from './merge'

export interface ShowcaseCampaign extends ShowcasePart {
  /** the hub row it sits in; rows keep the order their first campaign appears */
  row: string
  /** what its NPC says; `\n` (backslash, n) breaks the line */
  label: string
}

export interface ShowcaseInput {
  campaigns: readonly ShowcaseCampaign[]
  name: string
  description: string
  hub?: HubOptions
}

/** A preset id as a level-id prefix: letters, digits and `_` only. */
export function showcasePrefix(presetId: string): string {
  return presetId.replace(/[^A-Za-z0-9]+/g, '_')
}

export function buildShowcase(input: ShowcaseInput): GeneratedFile[] {
  const rows = new Map<string, HubEntry[]>()
  for (const c of input.campaigns) {
    const row = rows.get(c.row) ?? []
    row.push({ label: c.label, target: partEntryId(c) })
    rows.set(c.row, row)
  }
  return mergeShowcase({
    parts: input.campaigns,
    hubXml: buildShowcaseHub([...rows.values()], input.hub),
    name: input.name,
    description: input.description
  })
}
