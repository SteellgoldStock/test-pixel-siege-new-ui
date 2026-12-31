# Pixel Siege interface: rules for agents

A standalone prototype of the out-of-game interface of Pixel Siege 3D. It shows
what the menus become before anything moves into the game. The game itself
(Three.js, the engine, the Blockbench imports) is not here and is not touched.

## Language

What the player reads is in French. Everything else is in English: code,
comments, file names, commits.

## Commands

npm is the only package manager.

| Command             | Purpose                      |
| ------------------- | ---------------------------- |
| `npm run dev`       | dev server on port 5183      |
| `npm run build`     | production build in `dist/`  |
| `npm run lint`      | oxlint                       |
| `npm run typecheck` | TypeScript                   |
| `npm run format`    | Prettier over the repository |
| `npm test`          | Vitest                       |

Run `lint`, `typecheck`, `format:check` and `test` before a commit.

## Code

- Files are in kebab-case, 600 lines at most, one component a file.
- Every import that reaches `src/` goes through `@/`, without extension.
- Components are arrow functions, never a `function` declaration.
- No dead code, no code for later, no placeholder in the logic. A comment says
  why, or what a name cannot.
- What two components share is a component; a variant is a prop, not a restyle
  elsewhere.

## Layers

An import only goes down this list.

| Layer                        | Uses                                            |
| ---------------------------- | ----------------------------------------------- |
| `src/app/`                   | providers, router, layout: wires the screens    |
| `src/features/<feature>/`    | a screen and its parts; reads the providers     |
| `src/components/game/`       | the game's cards and indicators; plain props    |
| `src/components/navigation/` | nav bar, indicators; plain props                |
| `src/components/ui/`         | the primitives; plain props, never the game     |
| `src/engine/`                | the port the game plugs into; no Three.js here  |
| `src/data/`, `src/types/`    | the catalogues and their shapes; French strings |
| `src/hooks/`, `src/lib/`     | the small helpers                               |

A feature never imports another feature. A component of `components/` never
reads a provider: the screen hands it what it shows.

## Style

- Tailwind classes in the JSX, read from the tokens of
  `src/styles/tailwind.css`; the values are in `src/styles/tokens.css`.
- Every length is in units: `p-4` is `calc(var(--ui-unit) * 4)`, one pixel at
  1280 x 720. No value in `rem`, no colour outside the theme, no `!important`.
- Corners are cut to the pixel step: `px-block` with `px-notch` or `px-stair`.
  No rounded corner anywhere, no anti-aliased line: icons are 16 x 16 grids.
- Blocks are flat: no drop shadow under a button, no sink when pressed, the fill darkens. Only what floats above the scene casts a soft shadow (`--px-lift`).
- What floats above the scene is translucent (`--color-plate`), never opaque.

## Data

- The catalogues under `src/data/` are shaped like the game's: a row added there
  shows in every screen that lists it. No condition by item in a component.
- The browser never decides a level, a price or a draw: the mock store under
  `src/app/providers/player-provider.tsx` stands in for the server.
