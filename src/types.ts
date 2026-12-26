/*
 * Shared domain types for the app.
 *
 * The Monster type mirrors the sections of a 2024 (5.5e) stat block, as laid out in the
 * System Reference Document 5.2.1 (CC BY 4.0). Monster habitats are app-specific tags kept
 * in their own table (`habitatsById` in monstersSlice), not on the Monster itself.
 */

// ---------------------------------------------------------------------------
// Header line: size, creature type, alignment
// ---------------------------------------------------------------------------

export type Size = 'Tiny' | 'Small' | 'Medium' | 'Large' | 'Huge' | 'Gargantuan'

export type CreatureType =
    | 'Aberration'
    | 'Beast'
    | 'Celestial'
    | 'Construct'
    | 'Dragon'
    | 'Elemental'
    | 'Fey'
    | 'Fiend'
    | 'Giant'
    | 'Humanoid'
    | 'Monstrosity'
    | 'Ooze'
    | 'Plant'
    | 'Undead'

export type Alignment =
    | 'Lawful Good'
    | 'Neutral Good'
    | 'Chaotic Good'
    | 'Lawful Neutral'
    | 'Neutral'
    | 'Chaotic Neutral'
    | 'Lawful Evil'
    | 'Neutral Evil'
    | 'Chaotic Evil'
    | 'Unaligned'
    | 'Any Alignment'

// ---------------------------------------------------------------------------
// Habitat (app-specific encounter criteria, not part of the SRD stat block)
// ---------------------------------------------------------------------------

export type Habitat =
    | 'Any'
    | 'Arctic'
    | 'Coastal'
    | 'Desert'
    | 'Forest'
    | 'Grassland'
    | 'Hill'
    | 'Mountain'
    | 'Swamp'
    | 'Underdark'
    | 'Underwater'
    | 'Urban'

// ---------------------------------------------------------------------------
// Movement and abilities
// ---------------------------------------------------------------------------

/** Speeds in feet. */
export interface Speed {
    walk: number
    burrow?: number
    climb?: number
    fly?: number
    swim?: number
    /** The creature can hover while flying. */
    hover?: boolean
}

export type AbilityName = 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha'

export type AbilityScores = Record<AbilityName, number>

export type Skill =
    | 'Acrobatics'
    | 'Animal Handling'
    | 'Arcana'
    | 'Athletics'
    | 'Deception'
    | 'History'
    | 'Insight'
    | 'Intimidation'
    | 'Investigation'
    | 'Medicine'
    | 'Nature'
    | 'Perception'
    | 'Performance'
    | 'Persuasion'
    | 'Religion'
    | 'Sleight of Hand'
    | 'Stealth'
    | 'Survival'

// ---------------------------------------------------------------------------
// Damage and conditions
// ---------------------------------------------------------------------------

export type DamageType =
    | 'Acid'
    | 'Bludgeoning'
    | 'Cold'
    | 'Fire'
    | 'Force'
    | 'Lightning'
    | 'Necrotic'
    | 'Piercing'
    | 'Poison'
    | 'Psychic'
    | 'Radiant'
    | 'Slashing'
    | 'Thunder'

export type Condition =
    | 'Blinded'
    | 'Charmed'
    | 'Deafened'
    | 'Exhaustion'
    | 'Frightened'
    | 'Grappled'
    | 'Incapacitated'
    | 'Invisible'
    | 'Paralyzed'
    | 'Petrified'
    | 'Poisoned'
    | 'Prone'
    | 'Restrained'
    | 'Stunned'
    | 'Unconscious'

/** The 2024 stat block lists damage and condition immunities on one "Immunities" line. */
export interface Immunities {
    damage?: DamageType[]
    conditions?: Condition[]
}

// ---------------------------------------------------------------------------
// Senses and languages
// ---------------------------------------------------------------------------

/** Special sense ranges in feet, plus Passive Perception. */
export interface Senses {
    blindsight?: number
    darkvision?: number
    tremorsense?: number
    truesight?: number
    passivePerception: number
}

export interface Languages {
    /** Languages known, or descriptive entries; empty means "None". */
    spoken: string[]
    /** Telepathy range in feet. */
    telepathy?: number
}

// ---------------------------------------------------------------------------
// Challenge rating
// ---------------------------------------------------------------------------

export type ChallengeRating =
    | '0'
    | '1/8'
    | '1/4'
    | '1/2'
    | '1'
    | '2'
    | '3'
    | '4'
    | '5'
    | '6'
    | '7'
    | '8'
    | '9'
    | '10'
    | '11'
    | '12'
    | '13'
    | '14'
    | '15'
    | '16'
    | '17'
    | '18'
    | '19'
    | '20'
    | '21'
    | '22'
    | '23'
    | '24'
    | '25'
    | '26'
    | '27'
    | '28'
    | '29'
    | '30'

// ---------------------------------------------------------------------------
// Traits, actions, bonus actions, reactions, legendary actions
// ---------------------------------------------------------------------------

/** A named entry in any stat block section (trait, action, reaction, etc.). */
export interface StatBlockEntry {
    name: string
    description: string
}

export interface LegendaryActions {
    /** Legendary Action Uses per round. */
    uses: number
    /** Uses per round when the creature is in its lair, if different. */
    usesInLair?: number
    actions: StatBlockEntry[]
}

// ---------------------------------------------------------------------------
// Monster
// ---------------------------------------------------------------------------

export interface Monster {
    id: number
    name: string

    // Header
    /** Usually one size; some creatures are "Medium or Small". */
    size: Size[]
    type: CreatureType
    /** Type tags shown in parentheses, e.g. ["Goblinoid"] for "Fey (Goblinoid)". */
    tags?: string[]
    alignment: Alignment

    // Defenses and movement
    armorClass: number
    hitPoints: { average: number; formula: string }
    speed: Speed
    /** Initiative modifier; the stat block's initiative score is 10 + this value. */
    initiative: number

    // Abilities
    abilities: AbilityScores
    /** Saving throw bonuses that differ from the plain ability modifier (proficient saves). */
    savingThrows?: Partial<Record<AbilityName, number>>

    // Details
    skills?: Partial<Record<Skill, number>>
    vulnerabilities?: DamageType[]
    resistances?: DamageType[]
    immunities?: Immunities
    gear?: string[]
    senses: Senses
    languages: Languages
    challengeRating: ChallengeRating
    xp: number
    /** XP when encountered in its lair, if different. */
    xpInLair?: number
    proficiencyBonus: number

    // Sections
    traits?: StatBlockEntry[]
    actions: StatBlockEntry[]
    bonusActions?: StatBlockEntry[]
    reactions?: StatBlockEntry[]
    legendaryActions?: LegendaryActions
}

// ---------------------------------------------------------------------------
// Encounter
// ---------------------------------------------------------------------------

export type EncounterDifficulty = 'Low' | 'Moderate' | 'High'

/** A group of characters at the same level. */
export interface PartyGroup {
    /** Number of characters, 1–8. */
    count: number
    /** Character level, 1–20. */
    level: number
}

/** Filters for the monster table on the encounter builder. */
export interface MonsterFilters {
    /** Name contains, case-insensitive. */
    search: string
    habitats: Habitat[]
    types: CreatureType[]
    alignments: Alignment[]
    sizes: Size[]
    /** Numeric CR bounds, inclusive (1/4 is 0.25). */
    crMin: number
    crMax: number
    /** Hide monsters whose XP exceeds the remaining budget. */
    fitsRemaining: boolean
}

export type GeneratorStyle = 'any' | 'single' | 'leaderMinions' | 'horde'

export interface Encounter {
    id: number
    title: string
    difficulty: EncounterDifficulty
    /** Creatures in the encounter; a monster appears once per creature (three goblins = three entries). */
    monsters: Monster[]
    /** Level of each character in the party; the XP budget for a difficulty is derived from these. */
    partyLevels: number[]
    /** Where the encounter takes place. */
    habitat?: Habitat
    notes?: string
    /** ISO 8601 timestamp. */
    createdAt: string
    /** Party groups the encounter was built for (set by the encounter builder). */
    party?: PartyGroup[]
    /** XP budget at the time of saving. */
    budget?: number
    /** Monster table filters used while building. */
    filters?: MonsterFilters
}
