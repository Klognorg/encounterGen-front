import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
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
        </>
    )
}

export default App
