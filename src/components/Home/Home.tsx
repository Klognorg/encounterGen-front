import { useMemo, useState } from 'react'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import { Link } from 'react-router'
import { useAppSelector } from '../../store/hooks'
import { selectAllEncounters } from '../../store/slices/encountersSlice'
import type { Encounter, EncounterDifficulty, Habitat } from '../../types'
import { difficultyRank, totalXp } from '../../utils/encounter'
import EncounterAccordion from '../EncounterAccordion/EncounterAccordion'
import EncounterToolbar from '../EncounterToolbar/EncounterToolbar'
import type { EncounterSort } from '../EncounterToolbar/EncounterToolbar'

const comparators: Record<EncounterSort, (a: Encounter, b: Encounter) => number> = {
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
    title: (a, b) => a.title.localeCompare(b.title),
    difficulty: (a, b) => difficultyRank[a.difficulty] - difficultyRank[b.difficulty],
    xp: (a, b) => totalXp(b) - totalXp(a),
}

function Home() {
    const encounters = useAppSelector(selectAllEncounters)
    const [sort, setSort] = useState<EncounterSort>('newest')
    const [difficulty, setDifficulty] = useState<EncounterDifficulty | 'All'>('All')
    const [habitat, setHabitat] = useState<Habitat | 'All'>('All')

    const habitats = useMemo(
        () => [...new Set(encounters.flatMap((e) => (e.habitat ? [e.habitat] : [])))].sort(),
        [encounters],
    )

    const shown = useMemo(
        () =>
            encounters
                .filter((e) => difficulty === 'All' || e.difficulty === difficulty)
                .filter((e) => habitat === 'All' || e.habitat === habitat)
                .sort(comparators[sort]),
        [encounters, sort, difficulty, habitat],
    )

    const createButton = (
        <Button component={Link} to="/encounters/new" variant="contained" startIcon={<AddIcon />}>
            Create Encounter
        </Button>
    )

    return (
        <Stack spacing={3}>
            <Stack
                direction="row"
                useFlexGap
                spacing={2}
                sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
            >
                <Typography variant="h4" component="h1">
                    Your Encounters
                </Typography>
                {createButton}
            </Stack>

            {encounters.length === 0 ? (
                <Paper variant="outlined" sx={{ p: 4 }}>
                    <Stack spacing={2} sx={{ alignItems: 'center' }}>
                        <Typography variant="body1">
                            You haven't created any encounters yet.
                        </Typography>
                        {createButton}
                    </Stack>
                </Paper>
            ) : (
                <>
                    <EncounterToolbar
                        sort={sort}
                        onSortChange={setSort}
                        difficulty={difficulty}
                        onDifficultyChange={setDifficulty}
                        habitat={habitat}
                        onHabitatChange={setHabitat}
                        habitats={habitats}
                    />
                    {shown.length === 0 ? (
                        <Paper variant="outlined" sx={{ p: 4 }}>
                            <Typography variant="body1" sx={{ textAlign: 'center' }}>
                                No encounters match these filters.
                            </Typography>
                        </Paper>
                    ) : (
                        <Stack>
                            {shown.map((encounter) => (
                                <EncounterAccordion key={encounter.id} encounter={encounter} />
                            ))}
                        </Stack>
                    )}
                </>
            )}
        </Stack>
    )
}

export default Home
