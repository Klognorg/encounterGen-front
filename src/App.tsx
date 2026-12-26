import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { Outlet } from 'react-router'

/**
 * Root layout route. The AppBar header shows on every page; the matched child
 * route renders in place of <Outlet />.
 */
function App() {
    return (
        <>
            <AppBar position="static">
                <Toolbar>
                    <Typography variant="h6" component="div">
                        Encounter Generator
                    </Typography>
                </Toolbar>
            </AppBar>
            {/* Page content is inset 2 spacing units further than the Toolbar's gutters (2 / 3 at sm+). */}
            <Box component="main" sx={{ px: { xs: 4, sm: 5 }, py: 3 }}>
                <Outlet />
            </Box>
            <Box component="footer" sx={{ px: { xs: 4, sm: 5 }, pb: 3 }}>
                <Typography variant="caption" color="text.secondary">
                    This work includes material from the System Reference Document 5.2.1 ("SRD
                    5.2.1") by Wizards of the Coast LLC, available at{' '}
                    <Link href="https://www.dndbeyond.com/srd">https://www.dndbeyond.com/srd</Link>.
                    The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0
                    International License, available at{' '}
                    <Link href="https://creativecommons.org/licenses/by/4.0/legalcode">
                        https://creativecommons.org/licenses/by/4.0/legalcode
                    </Link>
                    .
                </Typography>
            </Box>
        </>
    )
}

export default App
