import { configureStore } from '@reduxjs/toolkit'
import type { ThunkAction, UnknownAction } from '@reduxjs/toolkit'
import encounterBuilderReducer from './slices/encounterBuilderSlice'
import encountersReducer from './slices/encountersSlice'
import monstersReducer from './slices/monstersSlice'

export const store = configureStore({
    reducer: {
        monsters: monstersReducer,
        encounters: encountersReducer,
        encounterBuilder: encounterBuilderReducer,
    },
})

export type AppStore = typeof store
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
export type AppThunk<R = void> = ThunkAction<R, RootState, unknown, UnknownAction>
