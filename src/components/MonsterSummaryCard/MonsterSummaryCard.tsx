import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { Monster, Speed } from '../../types'

interface MonsterSummaryCardProps {
    monster: Monster
    count: number
}

/** e.g. "Small Fey (Goblinoid), Chaotic Neutral". */
const headerLine = (m: Monster): string => {
    const tags = m.tags?.length ? ` (${m.tags.join(', ')})` : ''
    return `${m.size.join(' or ')} ${m.type}${tags}, ${m.alignment}`
}

/** e.g. "30 ft., Fly 60 ft. (hover)". */
const speedLine = (speed: Speed): string => {
    const modes = (['burrow', 'climb', 'fly', 'swim'] as const)
        .filter((mode) => speed[mode] !== undefined)
        .map((mode) => {
            const label = mode.charAt(0).toUpperCase() + mode.slice(1)
            const hover = mode === 'fly' && speed.hover ? ' (hover)' : ''
            return `${label} ${speed[mode]} ft.${hover}`
        })
    return [`${speed.walk} ft.`, ...modes].join(', ')
}

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <Stack>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
            <Typography variant="body2">{value}</Typography>
        </Stack>
    )
}

function MonsterSummaryCard({ monster, count }: MonsterSummaryCardProps) {
    return (
        <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 0.5 }}>
                    <Typography variant="subtitle1" component="h3">
                        {monster.name}
                    </Typography>
                    <Chip label={`×${count}`} size="small" color="primary" />
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    {headerLine(monster)}
                </Typography>
                <Stack direction="row" useFlexGap spacing={2} sx={{ flexWrap: 'wrap' }}>
                    <Stat label="AC" value={String(monster.armorClass)} />
                    <Stat label="HP" value={String(monster.hitPoints.average)} />
                    <Stat label="Speed" value={speedLine(monster.speed)} />
                    <Stat label="CR" value={monster.challengeRating} />
                    <Stat label="XP each" value={monster.xp.toLocaleString()} />
                </Stack>
            </CardContent>
        </Card>
    )
}

export default MonsterSummaryCard
