import Container from '@mui/material/Container'
import { Outlet } from 'react-router'

/**
 * Root layout route. Shared page chrome (nav bar, footer, etc.) goes here;
 * the matched child route renders in place of <Outlet />.
 */
function App() {
    return (
        <Container maxWidth="sm" sx={{ py: 6 }}>
            <Outlet />
        </Container>
    )
}

export default App
