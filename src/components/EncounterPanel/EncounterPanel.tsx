import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Divider from '@mui/material/Divider'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import LinearProgress from '@mui/material/LinearProgress'
import Link from '@mui/material/Link'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import RemoveIcon from '@mui/icons-material/Remove'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
    allowTougherChanged,
    generateEncounter,
    generationUndone,
    generatorStyleChanged,
    keepToggled,
    monsterRemoved,
    quantityChanged,
    selectBalanceChecks,
    selectBudget,
    selectCanUndo,
    selectGenerationFailed,
    selectGenerator,
    selectGeneratorPool,
    selectHasUnkept,
    selectLowestLevel,
    selectMixedLevels,
    selectSelectedEntries,
    selectSpent,
} from '../../store/slices/encounterBuilderSlice'
import type { SelectedEntry } from '../../store/slices/encounterBuilderSlice'
import type { GeneratorStyle } from '../../types'
import { crValue } from '../../utils/encounter'

const styleLabels: Record<GeneratorStyle, string> = {
    any: 'Any mix',
    single: 'Single monster',
    leaderMinions: 'Leader and minions',
    horde: 'Horde',
}

function BudgetHeader() {
    const budget = useAppSelector(selectBudget)
    const spent = useAppSelector(selectSpent)
    const remaining = budget - spent
    const over = remaining < 0

    return (
        <Stack spacing={1}>
            <Stack
                direction="row"
                useFlexGap
                spacing={1}
                sx={{ justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' }}
            >
                <Typography variant="h5" component="p" color={over ? 'error' : undefined}>
                    {Math.abs(remaining).toLocaleString()} XP {over ? 'over' : 'left'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {spent.toLocaleString()} of {budget.toLocaleString()} spent
                </Typography>
            </Stack>
            <LinearProgress
                variant="determinate"
                color={over ? 'error' : 'primary'}
                value={budget > 0 ? Math.min(100, (spent / budget) * 100) : 0}
                sx={{ height: '0.5rem', borderRadius: 1 }}
                aria-label="XP spent"
            />
        </Stack>
    )
}

function GeneratorControls() {
    const dispatch = useAppDispatch()
    const generator = useAppSelector(selectGenerator)
    const pool = useAppSelector(selectGeneratorPool)
    const lowestLevel = useAppSelector(selectLowestLevel)
    const hasUnkept = useAppSelector(selectHasUnkept)
    const failed = useAppSelector(selectGenerationFailed)
    const canUndo = useAppSelector(selectCanUndo)

    return (
        <Stack spacing={1}>
            <Stack direction="row" spacing={1}>
                <FormControl size="small" sx={{ flex: 1 }}>
                    <Select
                        value={generator.style}
                        inputProps={{ 'aria-label': 'Generator style' }}
                        onChange={(e) =>
                            dispatch(generatorStyleChanged(e.target.value as GeneratorStyle))
                        }
                    >
                        {(Object.keys(styleLabels) as GeneratorStyle[]).map((s) => (
                            <MenuItem key={s} value={s}>
                                {styleLabels[s]}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <Button
                    variant="outlined"
                    disabled={pool.length === 0}
                    onClick={() => dispatch(generateEncounter())}
                >
                    {hasUnkept ? 'Reroll' : 'Generate'}
                </Button>
            </Stack>
            <FormControlLabel
                control={
                    <Checkbox
                        size="small"
                        checked={generator.allowTougher}
                        onChange={(e) => dispatch(allowTougherChanged(e.target.checked))}
                    />
                }
                label="Allow tougher monsters"
            />
            <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline' }}>
                <Typography variant="caption" color={failed ? 'error' : 'text.secondary'}>
                    {failed
                        ? 'Nothing fits. Loosen a filter or keep fewer monsters.'
                        : `Draws from ${pool.length} matching ${pool.length === 1 ? 'monster' : 'monsters'}, ${
                              generator.allowTougher ? 'any CR' : `CR ${lowestLevel} or lower`
                          }`}
                </Typography>
                {canUndo && (
                    <Link
                        component="button"
                        variant="caption"
                        onClick={() => dispatch(generationUndone())}
                    >
                        Undo
                    </Link>
                )}
            </Stack>
        </Stack>
    )
}

function SelectedRow({ entry }: { entry: SelectedEntry }) {
    const dispatch = useAppDispatch()
    const { monster: m, quantity, kept } = entry

    return (
        <Box sx={{ py: 1.5 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Typography variant="subtitle2" sx={{ flex: 1 }}>
                    {m.name}
                </Typography>
                <FormControlLabel
                    control={
                        <Checkbox
                            size="small"
                            checked={kept}
                            onChange={() => dispatch(keepToggled(m.id))}
                        />
                    }
                    label={<Typography variant="body2">Keep</Typography>}
                    sx={{ mr: 0 }}
                />
                <Typography variant="subtitle2" sx={{ minWidth: '4.5rem', textAlign: 'right' }}>
                    {(m.xp * quantity).toLocaleString()} XP
                </Typography>
            </Stack>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                        CR {m.challengeRating} · {m.xp.toLocaleString()} XP each
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {m.type}, {m.alignment}
                    </Typography>
                </Box>
                <IconButton
                    size="small"
                    aria-label={`One fewer ${m.name}`}
                    onClick={() => dispatch(quantityChanged({ id: m.id, quantity: quantity - 1 }))}
                >
                    <RemoveIcon fontSize="small" />
                </IconButton>
                <Typography variant="body2" sx={{ minWidth: '1.5rem', textAlign: 'center' }}>
                    {quantity}
                </Typography>
                <IconButton
                    size="small"
                    aria-label={`One more ${m.name}`}
                    onClick={() => dispatch(quantityChanged({ id: m.id, quantity: quantity + 1 }))}
                >
                    <AddIcon fontSize="small" />
                </IconButton>
                <IconButton
                    size="small"
                    aria-label={`Remove ${m.name}`}
                    onClick={() => dispatch(monsterRemoved(m.id))}
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </Stack>
        </Box>
    )
}

function BalanceRow({
    label,
    value,
    exceeded,
}: {
    label: string
    value: string
    exceeded: boolean
}) {
    const color = exceeded ? 'error' : 'text.secondary'
    return (
        <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            <Typography variant="body2" color={color}>
                {label}
            </Typography>
            <Typography variant="body2" color={exceeded ? 'error' : 'text.primary'}>
                {value}
            </Typography>
        </Stack>
    )
}

function BalanceChecks() {
    const checks = useAppSelector(selectBalanceChecks)
    const mixed = useAppSelector(selectMixedLevels)
    const { monsters, statBlocks, highestCr } = checks

    return (
        <Stack spacing={0.5}>
            <Typography variant="subtitle2">Balance checks</Typography>
            <BalanceRow
                label={`Monsters (up to ${monsters.advised} advised)`}
                value={String(monsters.value)}
                exceeded={monsters.value > monsters.advised}
            />
            <BalanceRow
                label={`Stat blocks (up to ${statBlocks.advised} advised)`}
                value={String(statBlocks.value)}
                exceeded={statBlocks.value > statBlocks.advised}
            />
            <BalanceRow
                label={`Highest CR (${mixed ? 'lowest level' : 'party level'} ${highestCr.advised})`}
                value={highestCr.value ?? '–'}
                exceeded={highestCr.value !== null && crValue(highestCr.value) > highestCr.advised}
            />
        </Stack>
    )
}

/** Right-hand panel: budget, random generator, selected monsters and balance checks. */
function EncounterPanel() {
    const entries = useAppSelector(selectSelectedEntries)

    return (
        <Paper
            variant="outlined"
            sx={{
                width: { xs: '100%', lg: '22.5rem' },
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Stack spacing={2} sx={{ p: 2 }}>
                <BudgetHeader />
                <GeneratorControls />
            </Stack>
            <Divider />
            <Box sx={{ px: 2, flex: 1, overflowY: 'auto', maxHeight: '28rem' }}>
                {entries.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 4 }}>
                        No monsters yet. Add one from the table to start spending XP.
                    </Typography>
                ) : (
                    <Stack divider={<Divider flexItem />}>
                        {entries.map((entry) => (
                            <SelectedRow key={entry.monster.id} entry={entry} />
                        ))}
                    </Stack>
                )}
            </Box>
            <Divider />
            <Box sx={{ p: 2, mt: 'auto' }}>
                <BalanceChecks />
            </Box>
        </Paper>
    )
}

export default EncounterPanel
