import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableSortLabel from '@mui/material/TableSortLabel'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
    CR_MAX,
    CR_MIN,
    crRangeChanged,
    filterListChanged,
    filterValueRemoved,
    filtersCleared,
    fitsRemainingChanged,
    monsterAdded,
    searchChanged,
    selectFilters,
    selectHasActiveFilters,
    selectMonsterCount,
    selectMonsterRows,
    selectRemaining,
    selectSelectedQuantities,
    selectSort,
    sortChanged,
} from '../../store/slices/encounterBuilderSlice'
import type { Alignment, CreatureType, Habitat, MonsterFilters, Size } from '../../types'
import { challengeRatings, crLabel } from '../../utils/encounter'
import FilterMenu from '../FilterMenu/FilterMenu'

const habitatOptions: Habitat[] = [
    'Any',
    'Arctic',
    'Coastal',
    'Desert',
    'Forest',
    'Grassland',
    'Hill',
    'Mountain',
    'Swamp',
    'Underdark',
    'Underwater',
    'Urban',
]

const typeOptions: CreatureType[] = [
    'Aberration',
    'Beast',
    'Celestial',
    'Construct',
    'Dragon',
    'Elemental',
    'Fey',
    'Fiend',
    'Giant',
    'Humanoid',
    'Monstrosity',
    'Ooze',
    'Plant',
    'Undead',
]

const alignmentOptions: Alignment[] = [
    'Lawful Good',
    'Neutral Good',
    'Chaotic Good',
    'Lawful Neutral',
    'Neutral',
    'Chaotic Neutral',
    'Lawful Evil',
    'Neutral Evil',
    'Chaotic Evil',
    'Unaligned',
    'Any Alignment',
]

const sizeOptions: Size[] = ['Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan']

type ListKey = 'habitats' | 'types' | 'alignments' | 'sizes'
const listKeys: ListKey[] = ['habitats', 'types', 'alignments', 'sizes']

/** Searchable, filterable, sortable list of monsters to add to the encounter. */
function MonsterTable() {
    const dispatch = useAppDispatch()
    const filters = useAppSelector(selectFilters)
    const sort = useAppSelector(selectSort)
    const rows = useAppSelector(selectMonsterRows)
    const total = useAppSelector(selectMonsterCount)
    const remaining = useAppSelector(selectRemaining)
    const selected = useAppSelector(selectSelectedQuantities)
    const hasActiveFilters = useAppSelector(selectHasActiveFilters)

    const crRangeActive = filters.crMin !== CR_MIN || filters.crMax !== CR_MAX

    const setList =
        <K extends ListKey>(key: K) =>
        (values: MonsterFilters[K]) =>
            dispatch(filterListChanged(key, values))

    return (
        <Paper
            variant="outlined"
            sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}
        >
            <Stack spacing={1.5} sx={{ p: 2 }}>
                <Stack
                    direction="row"
                    useFlexGap
                    spacing={1}
                    sx={{ flexWrap: 'wrap', alignItems: 'center' }}
                >
                    <TextField
                        size="small"
                        placeholder="Search monsters"
                        value={filters.search}
                        onChange={(e) => dispatch(searchChanged(e.target.value))}
                        slotProps={{ htmlInput: { 'aria-label': 'Search monsters' } }}
                        sx={{ flex: '1 1 12rem' }}
                    />
                    <FilterMenu
                        label="Habitat"
                        options={habitatOptions}
                        selected={filters.habitats}
                        onChange={setList('habitats')}
                    />
                    <FilterMenu
                        label="Type"
                        options={typeOptions}
                        selected={filters.types}
                        onChange={setList('types')}
                    />
                    <FilterMenu
                        label="Alignment"
                        options={alignmentOptions}
                        selected={filters.alignments}
                        onChange={setList('alignments')}
                    />
                    <FilterMenu
                        label="Size"
                        options={sizeOptions}
                        selected={filters.sizes}
                        onChange={setList('sizes')}
                    />
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                            CR
                        </Typography>
                        <Select
                            size="small"
                            value={filters.crMin}
                            inputProps={{ 'aria-label': 'Minimum CR' }}
                            onChange={(e) =>
                                dispatch(
                                    crRangeChanged({
                                        min: Number(e.target.value),
                                        max: filters.crMax,
                                    }),
                                )
                            }
                        >
                            {challengeRatings.map(({ cr, value }) => (
                                <MenuItem key={cr} value={value}>
                                    {cr}
                                </MenuItem>
                            ))}
                        </Select>
                        <Typography variant="body2" color="text.secondary">
                            to
                        </Typography>
                        <Select
                            size="small"
                            value={filters.crMax}
                            inputProps={{ 'aria-label': 'Maximum CR' }}
                            onChange={(e) =>
                                dispatch(
                                    crRangeChanged({
                                        min: filters.crMin,
                                        max: Number(e.target.value),
                                    }),
                                )
                            }
                        >
                            {challengeRatings.map(({ cr, value }) => (
                                <MenuItem key={cr} value={value}>
                                    {cr}
                                </MenuItem>
                            ))}
                        </Select>
                    </Stack>
                    <FormControlLabel
                        control={
                            <Checkbox
                                size="small"
                                checked={filters.fitsRemaining}
                                onChange={(e) => dispatch(fitsRemainingChanged(e.target.checked))}
                            />
                        }
                        label="Fits remaining XP"
                    />
                </Stack>

                <Stack
                    direction="row"
                    useFlexGap
                    spacing={1}
                    sx={{ flexWrap: 'wrap', alignItems: 'center' }}
                >
                    {listKeys.flatMap((key) =>
                        filters[key].map((value) => (
                            <Chip
                                key={`${key}-${value}`}
                                size="small"
                                label={value}
                                onDelete={() => dispatch(filterValueRemoved(key, value))}
                            />
                        )),
                    )}
                    {crRangeActive && (
                        <Chip
                            size="small"
                            label={`CR ${crLabel(filters.crMin)}–${crLabel(filters.crMax)}`}
                            onDelete={() => dispatch(crRangeChanged({ min: CR_MIN, max: CR_MAX }))}
                        />
                    )}
                    {filters.fitsRemaining && (
                        <Chip
                            size="small"
                            label="Fits remaining XP"
                            onDelete={() => dispatch(fitsRemainingChanged(false))}
                        />
                    )}
                    {hasActiveFilters && (
                        <Button size="small" onClick={() => dispatch(filtersCleared())}>
                            Clear filters
                        </Button>
                    )}
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
                        {rows.length} of {total} monsters
                    </Typography>
                </Stack>
            </Stack>

            <TableContainer sx={{ flex: 1, maxHeight: '36rem' }}>
                <Table stickyHeader size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell sortDirection={sort.field === 'name' ? sort.dir : false}>
                                <TableSortLabel
                                    active={sort.field === 'name'}
                                    direction={sort.field === 'name' ? sort.dir : 'asc'}
                                    onClick={() => dispatch(sortChanged('name'))}
                                >
                                    Name
                                </TableSortLabel>
                            </TableCell>
                            <TableCell
                                align="right"
                                sortDirection={sort.field === 'cr' ? sort.dir : false}
                            >
                                <TableSortLabel
                                    active={sort.field === 'cr'}
                                    direction={sort.field === 'cr' ? sort.dir : 'desc'}
                                    onClick={() => dispatch(sortChanged('cr'))}
                                >
                                    CR
                                </TableSortLabel>
                            </TableCell>
                            <TableCell align="right">XP</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Size</TableCell>
                            <TableCell>Alignment</TableCell>
                            <TableCell align="right">Add</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} sx={{ py: 6, textAlign: 'center' }}>
                                    <Typography variant="body2" color="text.secondary">
                                        No monsters match these filters.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            rows.map((m) => {
                                const qty = selected[m.id]
                                return (
                                    <TableRow key={m.id} hover>
                                        <TableCell sx={{ fontWeight: 'fontWeightMedium' }}>
                                            {m.name}
                                        </TableCell>
                                        <TableCell align="right">{m.challengeRating}</TableCell>
                                        <TableCell
                                            align="right"
                                            sx={{
                                                color: m.xp > remaining ? 'error.main' : undefined,
                                            }}
                                        >
                                            {m.xp.toLocaleString()}
                                        </TableCell>
                                        <TableCell>{m.type}</TableCell>
                                        <TableCell>{m.size.join(' or ')}</TableCell>
                                        <TableCell>{m.alignment}</TableCell>
                                        <TableCell align="right">
                                            <Button
                                                size="small"
                                                variant={qty ? 'contained' : 'outlined'}
                                                disableElevation
                                                onClick={() => dispatch(monsterAdded(m.id))}
                                                aria-label={`Add ${m.name}`}
                                                sx={{ minWidth: '4rem' }}
                                            >
                                                {qty ? `+1 (${qty})` : 'Add'}
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                )
                            })
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Paper>
    )
}

export default MonsterTable
