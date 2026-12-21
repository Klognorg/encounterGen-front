import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { Link, useParams } from 'react-router'
import { useAppSelector } from '../../store/hooks'
import { selectEncounterById } from '../../store/slices/encountersSlice'

/** Placeholder for the single-encounter page. */
function EncounterPage() {
    // Route params are strings; a non-numeric id becomes NaN and matches nothing.
    const id = Number(useParams().id)
    const encounter = useAppSelector((state) => selectEncounterById(state, id))

    return (
        <Stack spacing={3} sx={{ alignItems: 'flex-start' }}>
            <Button component={Link} to="/" startIcon={<ArrowBackIcon />}>
                Back to encounters
            </Button>
            <Typography variant="h4" component="h1">
                {encounter ? encounter.title : 'Encounter not found'}
            </Typography>
        </Stack>
    )
}

export default EncounterPage
