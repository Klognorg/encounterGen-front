import { createSelector, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { Encounter, Monster } from '../../types'
import { sampleMonsters } from './monstersSlice'

export interface EncountersState {
    byId: Record<number, Encounter>
    allIds: number[]
}

// Sample monster ids, from monstersSlice.
const GOBLIN_WARRIOR = 1
const SKELETON = 2
const BUGBEAR_WARRIOR = 3
const OGRE = 4
const OWLBEAR = 5

const monster = (id: number): Monster => {
    const found = sampleMonsters.find((m) => m.id === id)
    if (!found) throw new Error(`Unknown sample monster: ${id}`)
    return found
}

/** `count` copies of a monster, since an encounter lists one entry per creature. */
const times = (count: number, id: number): Monster[] =>
    Array.from({ length: count }, () => monster(id))

const sampleEncounters: Encounter[] = [
    {
        id: 1,
        title: 'Goblin Ambush',
        difficulty: 'Moderate',
        monsters: [...times(3, GOBLIN_WARRIOR), monster(BUGBEAR_WARRIOR)],
        partyLevels: [2, 2, 2, 2],
        habitat: 'Forest',
        notes: 'The goblins hide in the treeline while the bugbear blocks the road.',
        createdAt: '2026-11-02T18:30:00Z',
    },
    {
        id: 2,
        title: 'Crypt Patrol',
        difficulty: 'Low',
        monsters: times(4, SKELETON),
        partyLevels: [3, 3, 3, 3],
        habitat: 'Urban',
        createdAt: '2026-11-20T20:00:00Z',
    },
    {
        id: 3,
        title: 'Owlbear Den',
        difficulty: 'High',
        monsters: [monster(OWLBEAR)],
        partyLevels: [2, 2, 3],
        habitat: 'Forest',
        notes: 'A nest of owlbear cubs lies at the back of the cave.',
        createdAt: '2026-12-05T17:15:00Z',
    },
    {
        id: 4,
        title: 'Ogre Toll Bridge',
        difficulty: 'Moderate',
        monsters: [monster(OGRE), ...times(2, GOBLIN_WARRIOR)],
        partyLevels: [3, 3, 4, 4],
        habitat: 'Hill',
        createdAt: '2026-12-14T19:45:00Z',
    },
]

const initialState: EncountersState = {
    byId: Object.fromEntries(sampleEncounters.map((e) => [e.id, e])),
    allIds: sampleEncounters.map((e) => e.id),
}

const encountersSlice = createSlice({
    name: 'encounters',
    initialState,
    reducers: {
        /** Stores a new encounter; its id must be unused (see `nextEncounterId`). */
        encounterAdded(state, action: PayloadAction<Encounter>) {
            const encounter = action.payload
            state.byId[encounter.id] = encounter
            state.allIds.push(encounter.id)
        },
    },
    selectors: {
        selectAllEncounters: createSelector(
            [(state: EncountersState) => state.allIds, (state: EncountersState) => state.byId],
            (ids, byId) => ids.map((id) => byId[id]),
        ),
        selectEncounterById: (state, id: number): Encounter | undefined => state.byId[id],
        /** The id the next saved encounter gets, mirroring an auto-increment primary key. */
        selectNextEncounterId: (state): number => Math.max(0, ...state.allIds) + 1,
    },
})

export const { encounterAdded } = encountersSlice.actions
export const { selectAllEncounters, selectEncounterById, selectNextEncounterId } =
    encountersSlice.selectors

export default encountersSlice.reducer
