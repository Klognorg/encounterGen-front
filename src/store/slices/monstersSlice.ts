import { createSelector, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { Habitat, Monster } from '../../types'

/*
 * Sample stat blocks modeled on the 2024 (5.5e) stat block layout.
 * Values are taken from the System Reference Document 5.2.1 (SRD 5.2.1) by
 * Wizards of the Coast LLC, licensed under CC BY 4.0:
 * https://creativecommons.org/licenses/by/4.0/legalcode
 */

export interface MonstersState {
    byId: Record<number, Monster>
    allIds: number[]
    selectedId: number | null
    /**
     * The monster_habitats table: habitat tags per monster id. These tags are the
     * project's own (not SRD data), kept apart from the stat blocks so they can be edited.
     */
    habitatsById: Record<number, Habitat[]>
}

export const sampleMonsters: Monster[] = [
    {
        id: 1,
        name: 'Goblin Warrior',
        size: ['Small'],
        type: 'Fey',
        tags: ['Goblinoid'],
        alignment: 'Chaotic Neutral',
        armorClass: 15,
        hitPoints: { average: 10, formula: '3d6' },
        speed: { walk: 30 },
        initiative: 2,
        abilities: { str: 8, dex: 15, con: 10, int: 10, wis: 8, cha: 8 },
        skills: { Stealth: 6 },
        gear: ['Leather Armor', 'Scimitar', 'Shield', 'Shortbow'],
        senses: { darkvision: 60, passivePerception: 9 },
        languages: { spoken: ['Common', 'Goblin'] },
        challengeRating: '1/4',
        xp: 50,
        proficiencyBonus: 2,
        actions: [
            {
                name: 'Scimitar',
                description:
                    'Melee Attack Roll: +4, reach 5 ft. Hit: 5 (1d6 + 2) Slashing damage, plus 2 (1d4) Slashing damage if the attack roll had Advantage.',
            },
            {
                name: 'Shortbow',
                description:
                    'Ranged Attack Roll: +4, range 80/320 ft. Hit: 5 (1d6 + 2) Piercing damage, plus 2 (1d4) Piercing damage if the attack roll had Advantage.',
            },
        ],
        bonusActions: [
            {
                name: 'Nimble Escape',
                description: 'The goblin takes the Disengage or Hide action.',
            },
        ],
    },
    {
        id: 2,
        name: 'Skeleton',
        size: ['Medium'],
        type: 'Undead',
        alignment: 'Lawful Evil',
        armorClass: 14,
        hitPoints: { average: 13, formula: '2d8 + 4' },
        speed: { walk: 30 },
        initiative: 3,
        abilities: { str: 10, dex: 16, con: 15, int: 6, wis: 8, cha: 5 },
        vulnerabilities: ['Bludgeoning'],
        immunities: { damage: ['Poison'], conditions: ['Exhaustion', 'Poisoned'] },
        gear: ['Shortbow', 'Shortsword'],
        senses: { darkvision: 60, passivePerception: 9 },
        languages: { spoken: ["Understands Common plus one other language but can't speak"] },
        challengeRating: '1/4',
        xp: 50,
        proficiencyBonus: 2,
        actions: [
            {
                name: 'Shortsword',
                description: 'Melee Attack Roll: +5, reach 5 ft. Hit: 6 (1d6 + 3) Piercing damage.',
            },
            {
                name: 'Shortbow',
                description:
                    'Ranged Attack Roll: +5, range 80/320 ft. Hit: 6 (1d6 + 3) Piercing damage.',
            },
        ],
    },
    {
        id: 3,
        name: 'Bugbear Warrior',
        size: ['Medium'],
        type: 'Fey',
        tags: ['Goblinoid'],
        alignment: 'Chaotic Evil',
        armorClass: 14,
        hitPoints: { average: 33, formula: '6d8 + 6' },
        speed: { walk: 30 },
        initiative: 2,
        abilities: { str: 15, dex: 14, con: 13, int: 8, wis: 11, cha: 9 },
        skills: { Stealth: 6, Survival: 2 },
        gear: ['Hide Armor', 'Light Hammers (3)'],
        senses: { darkvision: 60, passivePerception: 10 },
        languages: { spoken: ['Common', 'Goblin'] },
        challengeRating: '1',
        xp: 200,
        proficiencyBonus: 2,
        traits: [
            {
                name: 'Abduct',
                description:
                    "The bugbear needn't spend extra movement to move a creature it is grappling.",
            },
        ],
        actions: [
            {
                name: 'Grab',
                description:
                    'Melee Attack Roll: +4, reach 10 ft. Hit: 9 (2d6 + 2) Bludgeoning damage. If the target is a Medium or smaller creature, it has the Grappled condition (escape DC 12).',
            },
            {
                name: 'Light Hammer',
                description:
                    'Melee or Ranged Attack Roll: +4 (with Advantage if the target is Grappled by the bugbear), reach 10 ft. or range 20/60 ft. Hit: 9 (3d4 + 2) Bludgeoning damage.',
            },
        ],
    },
    {
        id: 4,
        name: 'Ogre',
        size: ['Large'],
        type: 'Giant',
        alignment: 'Chaotic Evil',
        armorClass: 11,
        hitPoints: { average: 68, formula: '8d10 + 24' },
        speed: { walk: 40 },
        initiative: -1,
        abilities: { str: 19, dex: 8, con: 16, int: 5, wis: 7, cha: 7 },
        gear: ['Greatclub', 'Javelins (3)'],
        senses: { darkvision: 60, passivePerception: 8 },
        languages: { spoken: ['Common', 'Giant'] },
        challengeRating: '2',
        xp: 450,
        proficiencyBonus: 2,
        actions: [
            {
                name: 'Greatclub',
                description:
                    'Melee Attack Roll: +6, reach 5 ft. Hit: 13 (2d8 + 4) Bludgeoning damage.',
            },
            {
                name: 'Javelin',
                description:
                    'Melee or Ranged Attack Roll: +6, reach 5 ft. or range 30/120 ft. Hit: 11 (2d6 + 4) Piercing damage.',
            },
        ],
    },
    {
        id: 5,
        name: 'Owlbear',
        size: ['Large'],
        type: 'Monstrosity',
        alignment: 'Unaligned',
        armorClass: 13,
        hitPoints: { average: 59, formula: '7d10 + 21' },
        speed: { walk: 40, climb: 40 },
        initiative: 1,
        abilities: { str: 20, dex: 12, con: 17, int: 3, wis: 12, cha: 7 },
        skills: { Perception: 5 },
        senses: { darkvision: 60, passivePerception: 15 },
        languages: { spoken: [] },
        challengeRating: '3',
        xp: 700,
        proficiencyBonus: 2,
        actions: [
            {
                name: 'Multiattack',
                description: 'The owlbear makes two Rend attacks.',
            },
            {
                name: 'Rend',
                description:
                    'Melee Attack Roll: +7, reach 5 ft. Hit: 14 (2d8 + 5) Slashing damage.',
            },
        ],
    },
    {
        id: 6,
        name: 'Young Red Dragon',
        size: ['Large'],
        type: 'Dragon',
        tags: ['Chromatic'],
        alignment: 'Chaotic Evil',
        armorClass: 18,
        hitPoints: { average: 178, formula: '17d10 + 85' },
        speed: { walk: 40, climb: 40, fly: 80 },
        initiative: 4,
        abilities: { str: 23, dex: 10, con: 21, int: 14, wis: 11, cha: 19 },
        savingThrows: { dex: 4, wis: 4 },
        skills: { Perception: 8, Stealth: 4 },
        immunities: { damage: ['Fire'] },
        senses: { blindsight: 30, darkvision: 120, passivePerception: 18 },
        languages: { spoken: ['Common', 'Draconic'] },
        challengeRating: '10',
        xp: 5900,
        proficiencyBonus: 4,
        actions: [
            {
                name: 'Multiattack',
                description: 'The dragon makes three Rend attacks.',
            },
            {
                name: 'Rend',
                description:
                    'Melee Attack Roll: +10, reach 10 ft. Hit: 13 (2d6 + 6) Slashing damage plus 3 (1d6) Fire damage.',
            },
            {
                name: 'Fire Breath (Recharge 5–6)',
                description:
                    'Dexterity Saving Throw: DC 17, each creature in a 30-foot Cone. Failure: 56 (16d6) Fire damage. Success: Half damage.',
            },
        ],
    },
]

/** Project-assigned habitat tags for the sample monsters, keyed by monster id. */
const sampleMonsterHabitats: Record<number, Habitat[]> = {
    1: ['Forest', 'Hill', 'Underdark'],
    2: ['Underdark', 'Urban'],
    3: ['Forest', 'Hill', 'Underdark'],
    4: ['Forest', 'Grassland', 'Hill', 'Mountain', 'Swamp'],
    5: ['Forest', 'Hill', 'Mountain'],
    6: ['Hill', 'Mountain'],
}

const initialState: MonstersState = {
    byId: Object.fromEntries(sampleMonsters.map((m) => [m.id, m])),
    allIds: sampleMonsters.map((m) => m.id),
    selectedId: null,
    habitatsById: sampleMonsterHabitats,
}

const monstersSlice = createSlice({
    name: 'monsters',
    initialState,
    reducers: {
        monsterSelected(state, action: PayloadAction<number | null>) {
            const id = action.payload
            state.selectedId = id !== null && id in state.byId ? id : null
        },
    },
    selectors: {
        selectMonsterIds: (state) => state.allIds,
        selectAllMonsters: createSelector(
            [(state: MonstersState) => state.allIds, (state: MonstersState) => state.byId],
            (ids, byId) => ids.map((id) => byId[id]),
        ),
        selectMonsterById: (state, id: number): Monster | undefined => state.byId[id],
        selectMonsterHabitats: (state) => state.habitatsById,
        selectSelectedMonster: (state): Monster | null =>
            state.selectedId !== null ? (state.byId[state.selectedId] ?? null) : null,
    },
})

export const { monsterSelected } = monstersSlice.actions
export const {
    selectMonsterIds,
    selectAllMonsters,
    selectMonsterById,
    selectMonsterHabitats,
    selectSelectedMonster,
} = monstersSlice.selectors

export const abilityModifier = (score: number): number => Math.floor((score - 10) / 2)

export default monstersSlice.reducer
