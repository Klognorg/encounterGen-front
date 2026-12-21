# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Encounter Generator: a React front end for building Dungeons & Dragons (2024 rules / 5.5e) encounters. Stack: Vite, React 19, TypeScript, Redux Toolkit, MUI, React Router v8.

## Commands

- `npm run dev`: start the Vite dev server
- `npm run build`: type-check (`tsc -b`) then production build to `dist/`
- `npx tsc -b`: type-check only
- `npm run lint`: ESLint (flat config in `eslint.config.js`)
- `npm run preview`: serve the production build
- `npm run format`: format files with Prettier

There is no test framework set up yet.

## Architecture

**Provider stack (`src/main.tsx`):** Redux `Provider` → MUI `ThemeProvider` (theme in `src/theme.ts`) → `CssBaseline` → `RouterProvider`. There is no global CSS file: `CssBaseline` plus the theme handle global styles, so restyle through the theme or `sx`, not by adding stylesheets.

**Routing:** the router is defined with `createBrowserRouter` in `src/main.tsx`. `src/App.tsx` is the root layout route (shared page chrome + `<Outlet />`); pages are its `children`, with `Home` as the index route. Add new pages as child routes there.

- React Router v8 removed the `react-router-dom` package. Import `RouterProvider` from `react-router/dom` and everything else (`createBrowserRouter`, `Outlet`, `Link`, `useNavigate`, …) from `react-router`. Most online examples target v6/v7 and use the old imports.

**Components:** each page/component lives in its own folder: `src/components/<Name>/<Name>.tsx`.

**State (`src/store/`):**

- `index.ts` configures the store and derives `RootState`, `AppDispatch` and `AppStore` from it; register new slice reducers there.
- Always use the typed hooks from `src/store/hooks.ts` (`useAppSelector`, `useAppDispatch`), never plain `useSelector`/`useDispatch`.
- Slices live in `src/store/slices/`. Selectors are defined via the slice's `selectors` field; any selector that builds a new array/object must be memoized with `createSelector` (react-redux warns in dev otherwise).
- `monstersSlice.ts` holds normalized sample data (`byId` / `allIds` / `selectedId`).

**Types (`src/types.ts`):** shared domain types live here, including `Monster` (modeled on the 2024 stat block layout) and its supporting unions (`Size`, `CreatureType`, `Alignment`, `Habitat`, `DamageType`, `Condition`, `Skill`, `ChallengeRating`, …). Add new app-wide types here, not in slices.

## Monster data and licensing

Monster stats must come from the SRD 5.2 (CC BY 4.0), whose attribution comment sits at the top of `monstersSlice.ts`, or be original. Do not copy stat blocks from the Monster Manual (2024) or other non-SRD books.

## TypeScript constraints

`tsconfig.app.json` enables `verbatimModuleSyntax` and `erasableSyntaxOnly`:

- Type-only imports must use `import type` (e.g. `import type { PayloadAction } from '@reduxjs/toolkit'`).
- No `enum`s, namespaces or constructor parameter properties; use string-literal unions instead (see `Size` in `src/types.ts`).

`noUnusedLocals` / `noUnusedParameters` are on, so unused code fails the build.

## Preferences

- use MUI components, not plain HTML elements
- Use theme spacing numbers for margin/padding (p: 2) and theme typography variants for text. For explicit sizes use rem or % strings (width: '20rem'), never bare numbers or px.
- Entity ids are numeric (`id: number`), mirroring the eventual backend's integer primary keys; never use string slugs as ids. Normalized slices key by number (`byId: Record<number, T>`, `allIds: number[]`). Route params arrive as strings, so convert them with `Number(...)` before looking anything up.

## Overall Vision for the App

- An encounter generator and encounter planner for Dungeons & Dragons 2024 rules.
- Encounters will be calculated based on logic, arithmetic, and rules laid out in the Dungeon Master's Guide (2024). Direct text or assets from the Dungeon Master's Guide will not be used, only the arithmetic needed to calculate encounters.
- Monster stat blocks should be derived from SRD 5.2.1.
- App will be for personal use

## Future Plans

- There is no backend yet; sample data lives in Redux slices.
- Keep data access inside slices/thunks so it can be swapped for API calls later.
- backend will be in separate repo with separate CLAUDE.md
- Adding creature habitat as further criteria for creating encounters, similar to creature type and alignment
