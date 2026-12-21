import raw from '../../content/catalogue.yaml'
import type { Experience, Impact } from '../domain/types'

interface Catalogue {
  version: number
  prompt: { a: string; b: string }
  scale: { version: number; levels: { value: Impact; label: string; meaning: string }[] }
  experiences: Experience[]
  questionPrompts: string[]
}

export const catalogue = raw as Catalogue

export const experiences: readonly Experience[] = catalogue.experiences
export const experienceById = new Map(experiences.map(e => [e.id, e]))
export const starterIds = experiences.filter(e => e.starter && !e.sensitive).map(e => e.id)

export function levelLabel(v: Impact): string {
  return catalogue.scale.levels.find(l => l.value === v)?.label ?? String(v)
}

export function levelMeaning(v: Impact): string {
  return catalogue.scale.levels.find(l => l.value === v)?.meaning ?? ''
}

export function promptText(wording: 'a' | 'b'): string {
  return catalogue.prompt[wording]
}
