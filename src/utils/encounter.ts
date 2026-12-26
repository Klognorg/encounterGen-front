import type { ChallengeRating, Encounter, EncounterDifficulty, Monster, PartyGroup } from '../types'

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

// ---------------------------------------------------------------------------
// XP budget and challenge rating arithmetic (SRD 5.2.1, CC BY 4.0)
// ---------------------------------------------------------------------------

export const difficulties: EncounterDifficulty[] = ['Low', 'Moderate', 'High']

/** XP Budget per Character by level (index 0 is level 1). */
const xpBudgetPerCharacter: Record<EncounterDifficulty, number>[] = [
    [50, 75, 100],
    [100, 150, 200],
    [150, 225, 400],
    [250, 375, 500],
    [500, 750, 1100],
    [600, 1000, 1400],
    [750, 1300, 1700],
    [1000, 1700, 2100],
    [1300, 2000, 2600],
    [1600, 2300, 3100],
    [1900, 2900, 4100],
    [2200, 3700, 4700],
    [2600, 4200, 5400],
    [2900, 4900, 6200],
    [3300, 5400, 7800],
    [3800, 6100, 9800],
    [4500, 7200, 11700],
    [5000, 8700, 14200],
    [5500, 10700, 17200],
    [6400, 13200, 22000],
].map(([Low, Moderate, High]) => ({ Low, Moderate, High }))

/**
 * Total XP budget: per-character budget × count, summed over groups. Summing per group
 * for mixed levels is this app's extension; with one group it matches the SRD.
 */
export const xpBudget = (party: PartyGroup[], difficulty: EncounterDifficulty): number =>
    party.reduce((sum, g) => sum + xpBudgetPerCharacter[g.level - 1][difficulty] * g.count, 0)

/** Numeric value of a challenge rating ("1/4" → 0.25). Always sort and compare by this. */
export const crValue = (cr: ChallengeRating): number => {
    const [num, den] = cr.split('/').map(Number)
    return den ? num / den : num
}

/** Every challenge rating, lowest first, with its numeric value. */
export const challengeRatings: { cr: ChallengeRating; value: number }[] = (
    [
        '0',
        '1/8',
        '1/4',
        '1/2',
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '8',
        '9',
        '10',
        '11',
        '12',
        '13',
        '14',
        '15',
        '16',
        '17',
        '18',
        '19',
        '20',
        '21',
        '22',
        '23',
        '24',
        '25',
        '26',
        '27',
        '28',
        '29',
        '30',
    ] as ChallengeRating[]
).map((cr) => ({ cr, value: crValue(cr) }))

/** Display label for a numeric CR (0.25 → "1/4"). */
export const crLabel = (value: number): string =>
    challengeRatings.find((c) => c.value === value)?.cr ?? String(value)
