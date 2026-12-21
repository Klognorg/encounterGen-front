import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import type { EncounterDifficulty, Habitat } from '../../types'

export type EncounterSort = 'newest' | 'oldest' | 'title' | 'difficulty' | 'xp'

const sortLabels: Record<EncounterSort, string> = {
    newest: 'Newest',
    oldest: 'Oldest',
    title: 'Title A–Z',
    difficulty: 'Difficulty',
    xp: 'Total XP',
}

const difficulties: EncounterDifficulty[] = ['Low', 'Moderate', 'High']

interface EncounterToolbarProps {
    sort: EncounterSort
    onSortChange: (sort: EncounterSort) => void
    difficulty: EncounterDifficulty | 'All'
    onDifficultyChange: (difficulty: EncounterDifficulty | 'All') => void
    habitat: Habitat | 'All'
    onHabitatChange: (habitat: Habitat | 'All') => void
    /** Habitats that appear in at least one encounter. */
    habitats: Habitat[]
}

function EncounterToolbar({
    sort,
    onSortChange,
    difficulty,
    onDifficultyChange,
    habitat,
    onHabitatChange,
    habitats,
}: EncounterToolbarProps) {
    return (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
                select
                size="small"
                label="Sort by"
                value={sort}
                onChange={(e) => onSortChange(e.target.value as EncounterSort)}
                sx={{ minWidth: '10rem' }}
            >
                {(Object.keys(sortLabels) as EncounterSort[]).map((key) => (
                    <MenuItem key={key} value={key}>
                        {sortLabels[key]}
                    </MenuItem>
                ))}
            </TextField>
            <TextField
                select
                size="small"
                label="Difficulty"
                value={difficulty}
                onChange={(e) => onDifficultyChange(e.target.value as EncounterDifficulty | 'All')}
                sx={{ minWidth: '10rem' }}
            >
                <MenuItem value="All">All</MenuItem>
                {difficulties.map((d) => (
                    <MenuItem key={d} value={d}>
                        {d}
                    </MenuItem>
                ))}
            </TextField>
            <TextField
                select
                size="small"
                label="Habitat"
                value={habitat}
                onChange={(e) => onHabitatChange(e.target.value as Habitat | 'All')}
                sx={{ minWidth: '10rem' }}
            >
                <MenuItem value="All">All</MenuItem>
                {habitats.map((h) => (
                    <MenuItem key={h} value={h}>
                        {h}
                    </MenuItem>
                ))}
            </TextField>
        </Stack>
    )
}

export default EncounterToolbar
