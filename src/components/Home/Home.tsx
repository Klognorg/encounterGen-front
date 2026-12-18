import type { ReactNode } from 'react'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select from '@mui/material/Select'
import type { SelectChangeEvent } from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
    abilityModifier,
    monsterSelected,
    selectAllMonsters,
    selectSelectedMonster,
} from '../../store/slices/monstersSlice'
import type { AbilityName } from '../../store/slices/monstersSlice'

const ABILITIES: AbilityName[] = ['str', 'dex', 'con', 'int', 'wis', 'cha']

const formatMod = (n: number) => (n >= 0 ? `+${n}` : `${n}`)

/** Bold inline label; renders a semantic <strong> that inherits the parent's typography. */
function Label({ children }: { children: ReactNode }) {
    return (
        <Typography component="strong" variant="inherit" sx={{ fontWeight: 'bold' }}>
            {children}
        </Typography>
    )
}

function Home() {
    const dispatch = useAppDispatch()
    const monsters = useAppSelector(selectAllMonsters)
    const selected = useAppSelector(selectSelectedMonster)

    const handleChange = (event: SelectChangeEvent) => {
        dispatch(monsterSelected(event.target.value || null))
    }

    return (
        <Stack spacing={3}>
            <Typography variant="h4" component="h1">
                Encounter Generator
            </Typography>

            <FormControl fullWidth>
                <InputLabel id="monster-select-label">Monster</InputLabel>
                <Select
                    labelId="monster-select-label"
                    id="monster-select"
                    label="Monster"
                    value={selected?.id ?? ''}
                    onChange={handleChange}
                >
                    {monsters.map((m) => (
                        <MenuItem key={m.id} value={m.id}>
                            {m.name} (CR {m.challengeRating})
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>

            {selected && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="h6">{selected.name}</Typography>
                    <Typography variant="body2" sx={{ fontStyle: 'italic', mb: 1 }}>
                        {selected.size} {selected.type}, {selected.alignment}
                    </Typography>
                    <Typography variant="body2">
                        <Label>AC</Label> {selected.armorClass} · <Label>HP</Label>{' '}
                        {selected.hitPoints.average} ({selected.hitPoints.formula}) ·{' '}
                        <Label>Speed</Label> {selected.speed.walk} ft.
                    </Typography>
                    <Stack direction="row" spacing={2} sx={{ my: 1 }}>
                        {ABILITIES.map((a) => (
                            <Stack key={a} sx={{ alignItems: 'center' }}>
                                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                    {a.toUpperCase()}
                                </Typography>
                                <Typography variant="body2">
                                    {selected.abilities[a]} (
                                    {formatMod(abilityModifier(selected.abilities[a]))})
                                </Typography>
                            </Stack>
                        ))}
                    </Stack>
                    <Typography variant="body2">
                        <Label>CR</Label> {selected.challengeRating} (XP{' '}
                        {selected.xp.toLocaleString()}; PB {formatMod(selected.proficiencyBonus)})
                    </Typography>
                </Paper>
            )}
        </Stack>
    )
}

export default Home
