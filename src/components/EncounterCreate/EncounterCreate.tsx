import { useState } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useNavigate } from 'react-router'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
    builderReset,
    saveEncounter,
    selectBuilderName,
    selectIsDirty,
    selectSelectedEntries,
} from '../../store/slices/encounterBuilderSlice'
import EncounterPanel from '../EncounterPanel/EncounterPanel'
import EncounterSetupBar from '../EncounterSetupBar/EncounterSetupBar'
import MonsterTable from '../MonsterTable/MonsterTable'

/**
 * "New encounter" page: party setup and XP budget, a filterable monster table, and a
 * panel of selected monsters with a random generator. Draft state lives in the
 * encounterBuilder slice.
 */
function EncounterCreate() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const name = useAppSelector(selectBuilderName)
    const entries = useAppSelector(selectSelectedEntries)
    const dirty = useAppSelector(selectIsDirty)
    const [confirmOpen, setConfirmOpen] = useState(false)

    const canSave = name.trim() !== '' && entries.length > 0

    const discard = () => {
        dispatch(builderReset())
        navigate('/')
    }

    const handleCancel = () => {
        if (dirty) setConfirmOpen(true)
        else discard()
    }

    const handleSave = () => {
        const id = dispatch(saveEncounter())
        navigate(`/encounters/${id}`)
    }

    return (
        <Stack spacing={2}>
            <Typography variant="h4" component="h1">
                New encounter
            </Typography>

            <EncounterSetupBar />

            <Stack
                direction={{ xs: 'column', lg: 'row' }}
                spacing={2}
                sx={{ alignItems: 'stretch' }}
            >
                <MonsterTable />
                <EncounterPanel />
            </Stack>

            <Paper
                square
                elevation={0}
                sx={{
                    position: 'sticky',
                    bottom: 0,
                    zIndex: 'appBar',
                    py: 2,
                    borderTop: 1,
                    borderColor: 'divider',
                }}
            >
                <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
                    <Button variant="outlined" onClick={handleCancel}>
                        Cancel
                    </Button>
                    <Button variant="contained" disabled={!canSave} onClick={handleSave}>
                        Save encounter
                    </Button>
                </Stack>
            </Paper>

            <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
                <DialogTitle>Discard this encounter?</DialogTitle>
                <DialogContent>
                    <DialogContentText>Your unsaved changes will be lost.</DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmOpen(false)}>Keep editing</Button>
                    <Button color="error" onClick={discard}>
                        Discard
                    </Button>
                </DialogActions>
            </Dialog>
        </Stack>
    )
}

export default EncounterCreate
