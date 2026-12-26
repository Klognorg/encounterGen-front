import { createSelector, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type {
    Encounter,
    EncounterDifficulty,
    GeneratorStyle,
    Monster,
    MonsterFilters,
    PartyGroup,
} from '../../types'
import { crValue, difficulties, xpBudget } from '../../utils/encounter'
import { generateAdditions } from '../../utils/generator'
import type { Quantities } from '../../utils/generator'
import type { AppThunk, RootState } from '../index'
import { encounterAdded, selectNextEncounterId } from './encountersSlice'
import { selectAllMonsters, selectMonsterHabitats } from './monstersSlice'

/*
 * Draft state for the "New encounter" page. Budget, spent XP, the filtered rows, the
 * generator pool and the balance checks are all derived by selectors, never stored.
 */

/** Advised maximum number of distinct stat blocks in one encounter. */
export const MAX_STAT_BLOCKS = 3
/** Advised maximum creatures per character. */
export const CREATURES_PER_CHARACTER = 2

export const CR_MIN = 0
export const CR_MAX = 30

type FilterListKey = 'habitats' | 'types' | 'alignments' | 'sizes'

export interface MonsterSort {
    field: 'name' | 'cr'
    dir: 'asc' | 'desc'
}

interface Selection {
    selected: Quantities
    kept: number[]
}

export interface EncounterBuilderState {
    name: string
    party: PartyGroup[]
    difficulty: EncounterDifficulty
    filters: MonsterFilters
    sort: MonsterSort
    /** Monster id → quantity. */
    selected: Quantities
    /** Ids of monsters the generator must keep. */
    kept: number[]
    generator: { style: GeneratorStyle; allowTougher: boolean }
    /** The selection before the last generation, for Undo. */
    undoSnapshot: Selection | null
    /** The last generation found nothing that fits. */
    generationFailed: boolean
}

export const defaultFilters: MonsterFilters = {
    search: '',
    habitats: [],
    types: [],
    alignments: [],
    sizes: [],
    crMin: CR_MIN,
    crMax: CR_MAX,
    fitsRemaining: false,
}

const initialState: EncounterBuilderState = {
    name: '',
    party: [{ count: 4, level: 1 }],
    difficulty: 'Moderate',
    filters: defaultFilters,
    sort: { field: 'cr', dir: 'desc' },
    selected: {},
    kept: [],
    generator: { style: 'any', allowTougher: false },
    undoSnapshot: null,
    generationFailed: false,
}

const removeMonster = (state: EncounterBuilderState, id: number) => {
    delete state.selected[id]
    state.kept = state.kept.filter((k) => k !== id)
}

const encounterBuilderSlice = createSlice({
    name: 'encounterBuilder',
    initialState,
    reducers: {
        nameChanged(state, action: PayloadAction<string>) {
            state.name = action.payload
        },
        partyGroupChanged(
            state,
            action: PayloadAction<{ index: number; changes: Partial<PartyGroup> }>,
        ) {
            const group = state.party[action.payload.index]
            if (group) Object.assign(group, action.payload.changes)
        },
        partyGroupAdded(state) {
            const last = state.party[state.party.length - 1]
            state.party.push({ count: 1, level: Math.min(20, (last?.level ?? 0) + 1) })
        },
        partyGroupRemoved(state, action: PayloadAction<number>) {
            if (state.party.length > 1) state.party.splice(action.payload, 1)
        },
        difficultyChanged(state, action: PayloadAction<EncounterDifficulty>) {
            state.difficulty = action.payload
        },

        searchChanged(state, action: PayloadAction<string>) {
            state.filters.search = action.payload
        },
        /** Replaces the selected values of one multi-select filter. */
        filterListChanged: {
            reducer(state, action: PayloadAction<{ key: FilterListKey; values: string[] }>) {
                // The key/value pairing is enforced by the prepare callback's signature.
                ;(state.filters[action.payload.key] as string[]) = action.payload.values
            },
            prepare<K extends FilterListKey>(key: K, values: MonsterFilters[K]) {
                return { payload: { key, values: values as string[] } }
            },
        },
        /** Removes one value from a multi-select filter (its chip was deleted). */
        filterValueRemoved: {
            reducer(state, action: PayloadAction<{ key: FilterListKey; value: string }>) {
                const { key, value } = action.payload
                ;(state.filters[key] as string[]) = (state.filters[key] as string[]).filter(
                    (v) => v !== value,
                )
            },
            prepare<K extends FilterListKey>(key: K, value: MonsterFilters[K][number]) {
                return { payload: { key, value: value as string } }
            },
        },
        crRangeChanged(state, action: PayloadAction<{ min: number; max: number }>) {
            const { min, max } = action.payload
            state.filters.crMin = Math.min(min, max)
            state.filters.crMax = Math.max(min, max)
        },
        fitsRemainingChanged(state, action: PayloadAction<boolean>) {
            state.filters.fitsRemaining = action.payload
        },
        filtersCleared(state) {
            state.filters = defaultFilters
        },
        sortChanged(state, action: PayloadAction<MonsterSort['field']>) {
            const field = action.payload
            if (state.sort.field === field) {
                state.sort.dir = state.sort.dir === 'asc' ? 'desc' : 'asc'
            } else {
                state.sort = { field, dir: field === 'cr' ? 'desc' : 'asc' }
            }
        },

        /** Adds one of a monster by hand; hand-added monsters are kept automatically. */
        monsterAdded(state, action: PayloadAction<number>) {
            const id = action.payload
            state.selected[id] = (state.selected[id] ?? 0) + 1
            if (!state.kept.includes(id)) state.kept.push(id)
            state.generationFailed = false
        },
        /** Changes a monster's quantity; below 1 removes it. */
        quantityChanged(state, action: PayloadAction<{ id: number; quantity: number }>) {
            const { id, quantity } = action.payload
            if (!(id in state.selected)) return
            if (quantity < 1) removeMonster(state, id)
            else state.selected[id] = quantity
            state.generationFailed = false
        },
        monsterRemoved(state, action: PayloadAction<number>) {
            removeMonster(state, action.payload)
            state.generationFailed = false
        },
        keepToggled(state, action: PayloadAction<number>) {
            const id = action.payload
            if (!(id in state.selected)) return
            state.kept = state.kept.includes(id)
                ? state.kept.filter((k) => k !== id)
                : [...state.kept, id]
        },

        generatorStyleChanged(state, action: PayloadAction<GeneratorStyle>) {
            state.generator.style = action.payload
        },
        allowTougherChanged(state, action: PayloadAction<boolean>) {
            state.generator.allowTougher = action.payload
        },
        /** Replaces the selection with a generated one, saving the old one for Undo. */
        generationApplied(state, action: PayloadAction<Quantities>) {
            state.undoSnapshot = { selected: state.selected, kept: state.kept }
            state.selected = action.payload
            state.generationFailed = false
        },
        generationFailed(state) {
            state.generationFailed = true
        },
        generationUndone(state) {
            if (!state.undoSnapshot) return
            state.selected = state.undoSnapshot.selected
            state.kept = state.undoSnapshot.kept
            state.undoSnapshot = null
            state.generationFailed = false
        },

        builderReset() {
            return initialState
        },
    },
    selectors: {
        selectBuilderName: (state) => state.name,
        selectParty: (state) => state.party,
        selectDifficulty: (state) => state.difficulty,
        selectFilters: (state) => state.filters,
        selectSort: (state) => state.sort,
        selectSelectedQuantities: (state) => state.selected,
        selectKept: (state) => state.kept,
        selectGenerator: (state) => state.generator,
        selectCanUndo: (state) => state.undoSnapshot !== null,
        selectGenerationFailed: (state) => state.generationFailed,
        selectPartySize: (state) => state.party.reduce((sum, g) => sum + g.count, 0),
        selectLowestLevel: (state) => Math.min(...state.party.map((g) => g.level)),
        selectMixedLevels: (state) => new Set(state.party.map((g) => g.level)).size > 1,
        selectBudget: (state) => xpBudget(state.party, state.difficulty),
        selectBudgets: createSelector(
            [(state: EncounterBuilderState) => state.party],
            (party) =>
                Object.fromEntries(difficulties.map((d) => [d, xpBudget(party, d)])) as Record<
                    EncounterDifficulty,
                    number
                >,
        ),
        selectHasActiveFilters: (state) => {
            const f = state.filters
            return (
                f.habitats.length + f.types.length + f.alignments.length + f.sizes.length > 0 ||
                f.crMin !== CR_MIN ||
                f.crMax !== CR_MAX ||
                f.fitsRemaining ||
                f.search !== ''
            )
        },
        /** Unsaved changes worth confirming before Cancel discards them. */
        selectIsDirty: (state) =>
            state.name.trim() !== '' ||
            Object.keys(state.selected).length > 0 ||
            state.difficulty !== initialState.difficulty ||
            JSON.stringify(state.party) !== JSON.stringify(initialState.party),
    },
})

export const {
    nameChanged,
    partyGroupChanged,
    partyGroupAdded,
    partyGroupRemoved,
    difficultyChanged,
    searchChanged,
    filterListChanged,
    filterValueRemoved,
    crRangeChanged,
    fitsRemainingChanged,
    filtersCleared,
    sortChanged,
    monsterAdded,
    quantityChanged,
    monsterRemoved,
    keepToggled,
    generatorStyleChanged,
    allowTougherChanged,
    generationApplied,
    generationFailed,
    generationUndone,
    builderReset,
} = encounterBuilderSlice.actions

export const {
    selectBuilderName,
    selectParty,
    selectDifficulty,
    selectFilters,
    selectSort,
    selectSelectedQuantities,
    selectKept,
    selectGenerator,
    selectCanUndo,
    selectGenerationFailed,
    selectPartySize,
    selectLowestLevel,
    selectMixedLevels,
    selectBudget,
    selectBudgets,
    selectHasActiveFilters,
    selectIsDirty,
} = encounterBuilderSlice.selectors

// ---------------------------------------------------------------------------
// Cross-slice selectors (builder state + monster data)
// ---------------------------------------------------------------------------

export interface SelectedEntry {
    monster: Monster
    quantity: number
    kept: boolean
}

/** Selected monsters with their quantities, highest total XP first. */
export const selectSelectedEntries = createSelector(
    [selectAllMonsters, selectSelectedQuantities, selectKept],
    (monsters, selected, kept): SelectedEntry[] =>
        monsters
            .filter((m) => m.id in selected)
            .map((m) => ({ monster: m, quantity: selected[m.id], kept: kept.includes(m.id) }))
            .sort(
                (a, b) =>
                    b.monster.xp * b.quantity - a.monster.xp * a.quantity ||
                    a.monster.name.localeCompare(b.monster.name),
            ),
)

export const selectSpent = createSelector([selectSelectedEntries], (entries) =>
    entries.reduce((sum, e) => sum + e.monster.xp * e.quantity, 0),
)

export const selectRemaining = (state: RootState) => selectBudget(state) - selectSpent(state)

/** Monsters passing search, Habitat/Type/Alignment/Size and CR range (not "fits remaining"). */
const selectMatchingMonsters = createSelector(
    [selectAllMonsters, selectMonsterHabitats, selectFilters],
    (monsters, habitatsById, f) => {
        const search = f.search.trim().toLowerCase()
        return monsters.filter((m) => {
            const cr = crValue(m.challengeRating)
            const habitats = habitatsById[m.id] ?? []
            return (
                (search === '' || m.name.toLowerCase().includes(search)) &&
                // A monster tagged "Any" turns up in every habitat.
                (f.habitats.length === 0 ||
                    habitats.includes('Any') ||
                    habitats.some((h) => f.habitats.includes(h))) &&
                (f.types.length === 0 || f.types.includes(m.type)) &&
                (f.alignments.length === 0 || f.alignments.includes(m.alignment)) &&
                (f.sizes.length === 0 || m.size.some((s) => f.sizes.includes(s))) &&
                cr >= f.crMin &&
                cr <= f.crMax
            )
        })
    },
)

/** Rows for the monster table: all filters applied, then sorted. */
export const selectMonsterRows = createSelector(
    [selectMatchingMonsters, selectFilters, selectRemaining, selectSort],
    (matching, f, remaining, sort) => {
        const rows = f.fitsRemaining ? matching.filter((m) => m.xp <= remaining) : [...matching]
        const byName = (a: Monster, b: Monster) => a.name.localeCompare(b.name)
        const sign = sort.dir === 'asc' ? 1 : -1
        return rows.sort((a, b) =>
            sort.field === 'name'
                ? sign * byName(a, b)
                : sign * (crValue(a.challengeRating) - crValue(b.challengeRating)) || byName(a, b),
        )
    },
)

export const selectMonsterCount = (state: RootState) => selectAllMonsters(state).length

/** Monsters the random generator may draw from. Ignores "Fits remaining XP". */
export const selectGeneratorPool = createSelector(
    [selectMatchingMonsters, selectLowestLevel, selectGenerator],
    (matching, lowestLevel, generator) =>
        generator.allowTougher
            ? matching
            : matching.filter((m) => crValue(m.challengeRating) <= lowestLevel),
)

export interface BalanceChecks {
    monsters: { value: number; advised: number }
    statBlocks: { value: number; advised: number }
    /** Highest CR among selected monsters, or null with none selected. */
    highestCr: { value: Monster['challengeRating'] | null; advised: number }
}

/** Advisory checks on the selection; each is exceeded when value > advised. */
export const selectBalanceChecks = createSelector(
    [selectSelectedEntries, selectPartySize, selectLowestLevel],
    (entries, partySize, lowestLevel): BalanceChecks => {
        const highest = entries.reduce<Monster | null>(
            (top, e) =>
                !top || crValue(e.monster.challengeRating) > crValue(top.challengeRating)
                    ? e.monster
                    : top,
            null,
        )
        return {
            monsters: {
                value: entries.reduce((sum, e) => sum + e.quantity, 0),
                advised: CREATURES_PER_CHARACTER * partySize,
            },
            statBlocks: { value: entries.length, advised: MAX_STAT_BLOCKS },
            highestCr: { value: highest?.challengeRating ?? null, advised: lowestLevel },
        }
    },
)

/** "Reroll" when un-kept (generated) monsters are selected, otherwise "Generate". */
export const selectHasUnkept = createSelector(
    [selectSelectedQuantities, selectKept],
    (selected, kept) => Object.keys(selected).some((id) => !kept.includes(Number(id))),
)

// ---------------------------------------------------------------------------
// Thunks
// ---------------------------------------------------------------------------

/** Fills the selection at random around the kept monsters, within the budget. */
export const generateEncounter = (): AppThunk => (dispatch, getState) => {
    const state = getState()
    const builder = state.encounterBuilder
    const monsters = selectAllMonsters(state)
    const budget = selectBudget(state)

    const keptSelection: Quantities = {}
    let keptXp = 0
    let keptCount = 0
    for (const id of builder.kept) {
        const qty = builder.selected[id]
        const monster = monsters.find((m) => m.id === id)
        if (!qty || !monster) continue
        keptSelection[id] = qty
        keptXp += monster.xp * qty
        keptCount += qty
    }

    // Kept monsters are the base; the generator adds new stat blocks around them.
    const pool = selectGeneratorPool(state).filter((m) => !(m.id in keptSelection))
    const additions = generateAdditions(
        pool,
        {
            xp: budget - keptXp,
            slots: CREATURES_PER_CHARACTER * selectPartySize(state) - keptCount,
            statBlocks: MAX_STAT_BLOCKS - Object.keys(keptSelection).length,
        },
        builder.generator.style,
        budget,
    )

    if (additions) dispatch(generationApplied({ ...keptSelection, ...additions }))
    else dispatch(generationFailed())
}

/**
 * Saves the draft as a new encounter and resets the builder. Returns the new id.
 * Persistence is the encounters slice for now; swap this for an API call (POST
 * /encounters with the same fields) once the backend exists.
 */
export const saveEncounter = (): AppThunk<number> => (dispatch, getState) => {
    const state = getState()
    const builder = state.encounterBuilder
    const id = selectNextEncounterId(state)
    const entries = selectSelectedEntries(state)
    const { habitats } = builder.filters

    const encounter: Encounter = {
        id,
        title: builder.name.trim(),
        difficulty: builder.difficulty,
        monsters: entries.flatMap((e) => Array.from({ length: e.quantity }, () => e.monster)),
        partyLevels: builder.party.flatMap((g) => Array.from({ length: g.count }, () => g.level)),
        habitat: habitats.length === 1 ? habitats[0] : undefined,
        createdAt: new Date().toISOString(),
        party: builder.party,
        budget: selectBudget(state),
        filters: builder.filters,
    }

    dispatch(encounterAdded(encounter))
    dispatch(builderReset())
    return id
}

export default encounterBuilderSlice.reducer
