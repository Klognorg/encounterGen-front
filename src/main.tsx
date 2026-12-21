import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import '@fontsource/roboto/300.css'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'
import { store } from './store'
import { theme } from './theme'
import App from './App.tsx'
import Home from './components/Home/Home.tsx'
import EncounterCreate from './components/EncounterCreate/EncounterCreate.tsx'
import EncounterPage from './components/EncounterPage/EncounterPage.tsx'

const router = createBrowserRouter([
    {
        path: '/',
        Component: App,
        children: [
            { index: true, Component: Home },
            { path: 'encounters/new', Component: EncounterCreate },
            { path: 'encounters/:id', Component: EncounterPage },
        ],
    },
])

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <Provider store={store}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                <RouterProvider router={router} />
            </ThemeProvider>
        </Provider>
    </StrictMode>,
)
