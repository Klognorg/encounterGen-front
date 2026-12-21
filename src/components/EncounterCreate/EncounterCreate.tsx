import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { Link } from 'react-router'

/** Placeholder for the encounter creation page. */
function EncounterCreate() {
    return (
        <Stack spacing={3} sx={{ alignItems: 'flex-start' }}>
            <Button component={Link} to="/" startIcon={<ArrowBackIcon />}>
                Back to encounters
            </Button>
            <Typography variant="h4" component="h1">
                Create Encounter
            </Typography>
        </Stack>
    )
}

export default EncounterCreate
