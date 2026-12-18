import { configureStore } from '@reduxjs/toolkit'
import monstersReducer from './slices/monstersSlice'

export const store = configureStore({
    reducer: {
        monsters: monstersReducer,
    },
})

export type AppStore = typeof store
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
