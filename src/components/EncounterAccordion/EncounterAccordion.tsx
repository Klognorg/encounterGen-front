import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { Link } from 'react-router'
import type { Encounter } from '../../types'
import { difficultyColor, groupMonsters, partySummary, totalXp } from '../../utils/encounter'
import MonsterSummaryCard from '../MonsterSummaryCard/MonsterSummaryCard'

interface EncounterAccordionProps {
    encounter: Encounter
}

function EncounterAccordion({ encounter }: EncounterAccordionProps) {
    const creatureCount = encounter.monsters.length
    const sameLevel = new Set(encounter.partyLevels).size === 1
    const summaryId = `encounter-${encounter.id}-summary`
    const detailsId = `encounter-${encounter.id}-details`

    return (
        <Accordion>
            {/* View sits beside the summary, not inside it, so it doesn't toggle the accordion. */}
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    id={summaryId}
                    aria-controls={detailsId}
                    sx={{ flex: 1 }}
                >
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: 'repeat(2, minmax(0, 1fr))',
                                md: 'minmax(0, 2fr) 7rem 7rem repeat(3, minmax(0, 1fr))',
                            },
                            columnGap: 3,
                            rowGap: 1,
                            alignItems: 'center',
                            width: '100%',
                        }}
                    >
                        <Typography
                            variant="subtitle1"
                            component="h2"
                            noWrap
                            sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}
                        >
                            {encounter.title}
                        </Typography>
                        <Box>
                            <Chip
                                label={encounter.difficulty}
                                size="small"
                                color={difficultyColor[encounter.difficulty]}
                            />
                        </Box>
                        <Box>
                            {encounter.habitat && (
                                <Chip label={encounter.habitat} size="small" variant="outlined" />
                            )}
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                            {totalXp(encounter).toLocaleString()} XP
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {creatureCount} {creatureCount === 1 ? 'creature' : 'creatures'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {partySummary(encounter.partyLevels)}
                        </Typography>
                    </Box>
                </AccordionSummary>
                <Button
                    component={Link}
                    to={`/encounters/${encounter.id}`}
                    variant="outlined"
                    size="small"
                    sx={{ mx: 2 }}
                >
                    View
                </Button>
            </Box>
            <AccordionDetails id={detailsId} aria-labelledby={summaryId}>
                <Stack spacing={2}>
                    <Typography variant="body2">
                        <Typography component="span" variant="subtitle2">
                            {sameLevel ? 'Party level:' : 'Party levels:'}
                        </Typography>{' '}
                        {sameLevel ? encounter.partyLevels[0] : encounter.partyLevels.join(', ')}
                    </Typography>
                    {encounter.notes && <Typography variant="body2">{encounter.notes}</Typography>}
                    <Grid container spacing={2}>
                        {groupMonsters(encounter.monsters).map(({ monster, count }) => (
                            <Grid key={monster.id} size={{ xs: 12, sm: 6, md: 4 }}>
                                <MonsterSummaryCard monster={monster} count={count} />
                            </Grid>
                        ))}
                    </Grid>
                </Stack>
            </AccordionDetails>
        </Accordion>
    )
}

export default EncounterAccordion
