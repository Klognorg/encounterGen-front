import type { GeneratorStyle, Monster } from '../types'

/** What the generator may still add on top of the kept monsters. */
export interface GeneratorLimits {
    /** XP left after kept monsters. */
    xp: number
    /** Creature slots left (advised 2 × party size, minus kept creatures). */
    slots: number
    /** Distinct stat blocks left (advised 3, minus kept stat blocks). */
    statBlocks: number
}

/** Monster id → quantity. */
export type Quantities = Record<number, number>

const ATTEMPTS = 300
/** Attempts whose leftover XP is within this share of the budget of the best are equally good. */
const TOLERANCE = 0.15

const pick = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)]

const randomInt = (min: number, max: number): number =>
    min + Math.floor(Math.random() * (max - min + 1))

/** Picks up to `n` distinct items at random. */
const sample = <T>(items: T[], n: number): T[] => {
    const copy = [...items]
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy.slice(0, n)
}

interface Attempt {
    added: Quantities
    xp: number
}

/** Tracks one attempt's additions against the limits. */
class Builder {
    added: Quantities = {}
    xp = 0
    count = 0
    limits: GeneratorLimits

    constructor(limits: GeneratorLimits) {
        this.limits = limits
    }

    fits(m: Monster, qty = 1): boolean {
        return this.count + qty <= this.limits.slots && this.xp + m.xp * qty <= this.limits.xp
    }

    add(m: Monster, qty = 1) {
        this.added[m.id] = (this.added[m.id] ?? 0) + qty
        this.xp += m.xp * qty
        this.count += qty
    }

    /** Adds one of a random fitting monster from `choices` until none fit. */
    fill(choices: Monster[]) {
        for (;;) {
            const fitting = choices.filter((m) => this.fits(m))
            if (fitting.length === 0) return
            this.add(pick(fitting))
        }
    }

    result(): Attempt | null {
        return this.count > 0 ? { added: this.added, xp: this.xp } : null
    }
}

const attempt = (
    pool: Monster[],
    limits: GeneratorLimits,
    style: GeneratorStyle,
): Attempt | null => {
    const b = new Builder(limits)
    const affordable = pool.filter((m) => b.fits(m))
    if (affordable.length === 0 || limits.statBlocks < 1) return null

    switch (style) {
        case 'single': {
            b.add(pick(affordable))
            return b.result()
        }
        case 'any': {
            const kinds = randomInt(1, Math.min(3, limits.statBlocks))
            const chosen = sample(affordable, kinds)
            // One of each first, so every chosen monster appears, then fill at random.
            for (const m of chosen) if (b.fits(m)) b.add(m)
            b.fill(chosen)
            return b.result()
        }
        case 'leaderMinions': {
            if (limits.statBlocks < 2) return null
            const leader = pick(affordable)
            b.add(leader)
            const minions = pool.filter(
                (m) => m.id !== leader.id && m.xp <= leader.xp / 2 && b.fits(m, 2),
            )
            if (minions.length === 0) return null
            const minion = pick(minions)
            b.add(minion, 2)
            b.fill([minion])
            return b.result()
        }
        case 'horde': {
            const m = pick(affordable)
            const qty = Math.min(limits.slots, Math.floor(limits.xp / Math.max(m.xp, 1)))
            const fourWouldFit = limits.slots >= 4 && pool.some((p) => p.xp * 4 <= limits.xp)
            if (qty < 1 || (qty < 4 && fourWouldFit)) return null
            b.add(m, qty)
            return b.result()
        }
    }
}

/**
 * Runs many random attempts and returns the monsters to add on top of the kept ones,
 * or null when nothing fits. Never exceeds the limits. Picks at random among the attempts
 * that come within TOLERANCE × budget of the least leftover XP.
 */
export const generateAdditions = (
    pool: Monster[],
    limits: GeneratorLimits,
    style: GeneratorStyle,
    budget: number,
): Quantities | null => {
    if (limits.xp <= 0 || limits.slots <= 0) return null
    const attempts: Attempt[] = []
    for (let i = 0; i < ATTEMPTS; i++) {
        const a = attempt(pool, limits, style)
        if (a) attempts.push(a)
    }
    if (attempts.length === 0) return null
    const leftover = (a: Attempt) => limits.xp - a.xp
    const best = Math.min(...attempts.map(leftover))
    const good = attempts.filter((a) => leftover(a) <= best + TOLERANCE * budget)
    return pick(good).added
}
