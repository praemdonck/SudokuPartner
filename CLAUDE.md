# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Browser Sudoku game in plain JavaScript (ES modules) + jQuery 3.7.1 (loaded from the Google CDN in `index.html`). A personal JavaScript learning project. No build step, no package.json, no linter, no test suite. [README.md](README.md) documents gameplay, keyboard shortcuts and the puzzle format in detail. Keep it in sync when behavior changes.

## Running

ES modules don't load from `file://`, so serve the folder over HTTP and open http://localhost:8000:

```sh
python -m http.server 8000
```

Verify changes by loading the page in a browser. `main.js` puts `setDebug`, `sudokuController`, `sudokuBoard`, `sudokuButtons`, `mainMenu`, `displayGame`, `displayMenu` and the `SB` (SudokuBoard) / `SM` (SudokuMap) classes on `window` for console inspection. Debug logging goes through `modules/debug.js` (`debugLog` for the console, `debugText` for the `#logParagraph` / `#logParagraph2` lines at the top of the page) and is off by default: set `DEBUG = true` there, or run `setDebug(true)` in the console. Use those helpers instead of bare `console.log`; real problems use `console.warn` so they always show.

## Architecture

- **`main.js`** builds the components, appends their jQuery roots to `<body>`, wires the main-menu callback, and switches between the menu view and the game view by toggling `display` (`displayMenu` / `displayGame`). The board and buttons sit together in a `.game-area` wrapper that `styles.css` lays out side by side in landscape and stacked in portrait. `fitGameToWindow()` (on `displayGame` and window resize) picks the board size that fits the window and calls `SudokuBoard.resize(size)` then `updateBoard()`, since notes are drawn at the current cell size. Touch devices (`pointer: coarse`) get smaller gaps (the `--gap` CSS variable), and no board size cap. `SudokuButtons.resize(maxWidth, maxHeight)` fits the panel of square buttons into that space and sets `--btn-size`, which digits and icons scale with. Pinch zoom is blocked by the viewport tag, `touch-action` and, for iOS, a `gesturestart` handler in `main.js`. Installed iOS apps get extra top padding in portrait, because iOS blurs a strip below the status bar.
- **View components** (`SudokuBoard`, `SudokuButtons`, `MainMenu`) only render DOM and report input. The menu and buttons panel are styled by CSS classes in `styles.css` (`.panel`, `.btn`, `.btn.active` for switched-on toggles, `.field`), with colors matching the controller's cell highlight colors; the board still sets its geometry inline (in `resize()`), and cell font sizes scale with the `--cell-size` variable it sets. Each exposes its root as a jQuery object (`.board`, `.buttons`, `.menu`) and callback properties (`selectionFirstCell`, `selectionNextCell`, `buttonClickCallback`) that default to logging stubs.
- **`SudokuButtons`** builds its grid from the `BUTTONS` table, with icons from `modules/icons.js`. `setEntryMode()` highlights the mode and sets `data-mode` on the panel, which `styles.css` uses to restyle the number keys. The Notes 1 rules use `nth-child`, so they depend on the button order.
- **`SudokuController`** owns the game state. It takes the board and buttons in its constructor, overwrites their callback properties with its own handlers, holds an array of 81 `Cell` objects, and calls `updateBoard()` to redraw after every change. Input modes, multi-select, highlighting and error marking live here. Undo/redo also lives here: any code path that changes cells on player input must run inside `recordChange(() => ...)`, which diffs cell states before/after and pushes one undo step (and drops the redo stack). It calls back to `main.js` through `menuCallback` and `gameChangedCallback`. The latter runs after every change to the puzzle, cells or history, and `main.js` uses it to save `getGameState()` through `GameStore`. `restoreGame()` validates saved data before applying it. If you add state the player can change, add it to both.
- **`Cell`** (`modules/Cell.js`) is the cell model. `CellMode` (EMPTY, STARTING_CELL, SET, NOTES) decides both how a cell renders and whether it can be edited. Notes live in two independent sets, `notes1` (small digits filling the top row, then the bottom row, then the middle) and `notes2` (single line in the middle row); a NOTES cell can have either or both, drawn by `SudokuBoard.setCellNotes()`. STARTING_CELL cells are never changed by input.
- **`SudokuMap`** holds static index helpers (cells numbered 0–80 row-major, converted to row/column/box) and the backtracking solver `solveSudoku()`. It solves the array in place and returns `-1` on success or `-2` if unsolvable. `loadGame()` runs the solver so wrong entries can be shown in red.
- **`SudokuStore`** (`modules/sudoku_store.js`) keeps the saved-puzzle list in `localStorage` under `sudoku.savedGames` and falls back to built-in puzzles when that key is missing or corrupt. The same file has `GameStore`, which keeps one game in progress per puzzle under `sudoku.game.<81 digits>` and the open puzzle under `sudoku.currentPuzzle`. `MainMenu` uses `SudokuStore` for the puzzle dropdown and the Save Sudoku form.
- Puzzles are 81-character digit strings, row by row, `0` = empty.
- **Installable web app (PWA):** `manifest.webmanifest` (name, theme colors, icons in `icons/`) plus `service-worker.js`, registered at the top of `main.js`. The service worker is network first: online requests always hit the server and refresh the cache, and the cache is used only when offline, so development reloads aren't stale. When adding a file the game loads, add it to `APP_FILES` in `service-worker.js` and bump `CACHE_NAME`.

## Notes

- `modules/canvas.js` and `modules/square.js` are leftover module-learning examples, not used by the game. `trash.txt` (untracked) is scratch HTML.
- The X and Color buttons are placeholders with no behavior yet.
