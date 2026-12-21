import type { Encounter, EncounterDifficulty, Monster } from '../types'

export interface MonsterGroup {
    monster: Monster
    count: number
}

/** Total XP of every creature in the encounter. */
export const totalXp = (encounter: Encounter): number =>
    encounter.monsters.reduce((sum, m) => sum + m.xp, 0)

/** Groups creatures by monster, keeping the order in which each monster first appears. */
export const groupMonsters = (monsters: Monster[]): MonsterGroup[] => {
    const groups = new Map<number, MonsterGroup>()
    for (const m of monsters) {
        const group = groups.get(m.id)
        if (group) group.count += 1
        else groups.set(m.id, { monster: m, count: 1 })
    }
    return [...groups.values()]
}

/** e.g. "4 PCs · Level 5", or "4 PCs · Levels 3–5" when levels differ. */
export const partySummary = (levels: number[]): string => {
    const pcs = `${levels.length} ${levels.length === 1 ? 'PC' : 'PCs'}`
    if (levels.length === 0) return pcs
    const min = Math.min(...levels)
    const max = Math.max(...levels)
    return min === max ? `${pcs} · Level ${min}` : `${pcs} · Levels ${min}–${max}`
}

/** Ordering of difficulties from easiest to hardest, for sorting. */
export const difficultyRank: Record<EncounterDifficulty, number> = {
    Low: 0,
    Moderate: 1,
    High: 2,
}

export const difficultyColor: Record<EncounterDifficulty, 'success' | 'warning' | 'error'> = {
    Low: 'success',
    Moderate: 'warning',
    High: 'error',
}
