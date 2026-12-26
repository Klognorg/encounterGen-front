import { useState } from 'react'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'

interface FilterMenuProps<T extends string> {
    label: string
    options: readonly T[]
    selected: T[]
    onChange: (values: T[]) => void
}

/** A button that opens a multi-select checkbox menu; shows "Label (n)" when active. */
function FilterMenu<T extends string>({ label, options, selected, onChange }: FilterMenuProps<T>) {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null)
    const active = selected.length > 0

    const toggle = (value: T) =>
        onChange(
            selected.includes(value)
                ? selected.filter((v) => v !== value)
                : // Keep the options' order so chips appear in a stable order.
                  options.filter((o) => o === value || selected.includes(o)),
        )

    return (
        <>
            <Button
                variant={active ? 'contained' : 'outlined'}
                color={active ? 'primary' : 'inherit'}
                disableElevation
                endIcon={<ArrowDropDownIcon />}
                onClick={(e) => setAnchor(e.currentTarget)}
                aria-haspopup="true"
                aria-expanded={anchor ? 'true' : undefined}
            >
                {active ? `${label} (${selected.length})` : label}
            </Button>
            <Menu
                anchorEl={anchor}
                open={anchor !== null}
                onClose={() => setAnchor(null)}
                slotProps={{ paper: { sx: { maxHeight: '24rem' } } }}
            >
                {options.map((option) => (
                    <MenuItem key={option} dense onClick={() => toggle(option)}>
                        <ListItemIcon>
                            <Checkbox
                                edge="start"
                                size="small"
                                checked={selected.includes(option)}
                                tabIndex={-1}
                                disableRipple
                            />
                        </ListItemIcon>
                        <ListItemText>{option}</ListItemText>
                    </MenuItem>
                ))}
            </Menu>
        </>
    )
}

export default FilterMenu
