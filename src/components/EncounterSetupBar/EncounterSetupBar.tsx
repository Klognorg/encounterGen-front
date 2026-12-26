import Button from '@mui/material/Button'
import FormControl from '@mui/material/FormControl'
import IconButton from '@mui/material/IconButton'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
    difficultyChanged,
    nameChanged,
    partyGroupAdded,
    partyGroupChanged,
    partyGroupRemoved,
    selectBudgets,
    selectBuilderName,
    selectDifficulty,
    selectParty,
} from '../../store/slices/encounterBuilderSlice'
import type { EncounterDifficulty } from '../../types'
import { difficulties } from '../../utils/encounter'

const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i)

const characterCounts = range(1, 8)
const levels = range(1, 20)

/** Encounter name, party groups and difficulty, in one wrapping row. */
function EncounterSetupBar() {
    const dispatch = useAppDispatch()
    const name = useAppSelector(selectBuilderName)
    const party = useAppSelector(selectParty)
    const difficulty = useAppSelector(selectDifficulty)
    const budgets = useAppSelector(selectBudgets)

    return (
        <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack
                direction="row"
                useFlexGap
                spacing={3}
                sx={{ flexWrap: 'wrap', alignItems: 'center' }}
            >
                <TextField
                    label="Encounter name"
                    required
                    value={name}
                    onChange={(e) => dispatch(nameChanged(e.target.value))}
                    sx={{ flex: '1 1 16rem' }}
                />

                <Stack
                    direction="row"
                    useFlexGap
                    spacing={2}
                    sx={{ flexWrap: 'wrap', alignItems: 'center' }}
                >
                    {party.map((group, index) => (
                        <Stack
                            key={index}
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: 'center' }}
                        >
                            <FormControl sx={{ width: '6.5rem' }}>
                                <InputLabel id={`party-count-${index}`}>Characters</InputLabel>
                                <Select
                                    labelId={`party-count-${index}`}
                                    label="Characters"
                                    value={group.count}
                                    onChange={(e) =>
                                        dispatch(
                                            partyGroupChanged({
                                                index,
                                                changes: { count: Number(e.target.value) },
                                            }),
                                        )
                                    }
                                >
                                    {characterCounts.map((n) => (
                                        <MenuItem key={n} value={n}>
                                            {n}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl sx={{ width: '5.5rem' }}>
                                <InputLabel id={`party-level-${index}`}>Level</InputLabel>
                                <Select
                                    labelId={`party-level-${index}`}
                                    label="Level"
                                    value={group.level}
                                    onChange={(e) =>
                                        dispatch(
                                            partyGroupChanged({
                                                index,
                                                changes: { level: Number(e.target.value) },
                                            }),
                                        )
                                    }
                                >
                                    {levels.map((n) => (
                                        <MenuItem key={n} value={n}>
                                            {n}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            {party.length > 1 && (
                                <IconButton
                                    size="small"
                                    aria-label={`Remove group ${index + 1}`}
                                    onClick={() => dispatch(partyGroupRemoved(index))}
                                >
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            )}
                        </Stack>
                    ))}
                    <Button startIcon={<AddIcon />} onClick={() => dispatch(partyGroupAdded())}>
                        Add level
                    </Button>
                </Stack>

                <Stack spacing={0.5}>
                    <Typography variant="caption" color="text.secondary">
                        Difficulty and XP budget
                    </Typography>
                    <ToggleButtonGroup
                        exclusive
                        color="primary"
                        value={difficulty}
                        onChange={(_, value: EncounterDifficulty | null) => {
                            if (value) dispatch(difficultyChanged(value))
                        }}
                        aria-label="Difficulty"
                    >
                        {difficulties.map((d) => (
                            <ToggleButton key={d} value={d} sx={{ textTransform: 'none', gap: 1 }}>
                                <Typography variant="button" component="span">
                                    {d}
                                </Typography>
                                <Typography variant="body2" component="span">
                                    {budgets[d].toLocaleString()}
                                </Typography>
                            </ToggleButton>
                        ))}
                    </ToggleButtonGroup>
                </Stack>
            </Stack>
        </Paper>
    )
}

export default EncounterSetupBar
