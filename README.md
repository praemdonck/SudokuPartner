# Sudoku

A browser-based Sudoku game written in plain JavaScript (ES modules) and jQuery, built as a JavaScript learning project. There is no build step and no dependencies to install.

## Running it

The app uses ES modules (`<script type="module">`), so browsers won't load it from a `file://` URL. Serve the folder over HTTP instead, for example:

```sh
# Python 3
python -m http.server 8000

# or Node.js
npx serve .
```

Then open <http://localhost:8000>. The VS Code **Live Server** extension works too.

jQuery 3.7.1 is loaded from the Google CDN, so the first visit needs an internet connection. After that the service worker has a copy (see below).

## Installing as an app

Sudoku is a Progressive Web App (PWA): it has a web app manifest, icons and a service worker, so browsers can install it like a native app, and it works offline.

- **Desktop Chrome / Edge:** open the page and click the install icon in the address bar (or *⋮ → Cast, save and share → Install page as app*).
- **Android Chrome:** *⋮ → Add to Home screen* (or *Install app*).
- **iPhone / iPad Safari:** *Share → Add to Home Screen*.

The installed app opens in its own window without browser bars.

Browsers only allow service workers, and so installing, on `https://` sites or on `localhost`. To install it on a phone, host the folder somewhere with HTTPS (GitHub Pages works). Opening your computer's IP address over plain `http://` won't offer the install option.

**Offline and updates.** The service worker (`service-worker.js`) saves every file it serves. When the network is available it always fetches the latest version first, so a normal reload picks up code changes. Without a network it uses the saved copies. If you add a new file the game needs, add it to `APP_FILES` in `service-worker.js` and bump `CACHE_NAME` (e.g. `sudoku-v2`) so it's available offline from the first visit.

## How to play

1. The app opens on the **main menu**.
2. Pick a puzzle from the dropdown. It loads right away. (The puzzle you played last is already loaded, or the first one in the list when you start.)
3. Click **Start Game** (or **Continue Game**) to switch to the board.
4. Select cells and enter numbers with the on-screen buttons or the keyboard.
5. Click **Main Menu** to go back.

When a puzzle loads, the built-in solver works out the solution. Any value you enter that doesn't match it is highlighted in red. Starting numbers are black and the numbers you enter are dark teal.

### Saving and restarting

The game is saved after every move: the puzzle, your numbers and notes, and the undo/redo history. After a reload, or closing and reopening the app, click **Continue Game** to go on where you left off. Every puzzle has its own saved game, so you can pick another one and come back later. Saved games are kept in that browser's `localStorage` under `sudoku.game.` plus the puzzle's 81 digits, and `sudoku.currentPuzzle` remembers which puzzle was open.

**Restart Game** on the main menu deletes your numbers, notes and undo history and starts the open puzzle again, after asking you to confirm. Other puzzles are not affected.

### On phones and tablets

The board and buttons resize to fill the screen in both portrait and landscape. Pinch and double-tap zoom are turned off so the game doesn't shift while you play.

### Selecting cells

- **Click or tap** a cell to select it. Click it again to deselect it.
- **Drag** across cells to select several at once.
- Turn on **Select** (multi-select) to add cells to the selection one click at a time. In this mode, clicking a selected cell (or dragging from one) deselects cells.
- **Arrow keys** move the selection around the grid.
- **Clear** deselects all cells. It doesn't change any values or notes.

The board highlights the selected cells, their row, column and box, and any other cells (or notes) with the same value as the selected cell.

### Buttons

The number pad sits next to a column of entry modes, with the other actions below. Hover over an icon to see its name.

| Icon | Button |
|------|--------|
| Cell with a large `9` | **Value** mode |
| Cell with `1 2 3` in the corners | **Notes 1** mode |
| Cell with a small `12` | **Notes 2** mode |
| Backspace key | **Erase** |
| Curved arrows | **Undo** and **Redo** |
| Dashed square with a cross | **Clear** |
| Grid with filled cells | **Select** |
| House | **Main Menu** |
| Cross, color wheel | **X** and **Color** (not implemented yet) |

The numbers on the pad change with the mode: large for Value, small and spread left, middle and right for Notes 1, small and centered for Notes 2.

### Entering numbers

| Mode | What a number does |
|------|--------------------|
| **Value** (default) | With one cell selected, sets its value. With several selected, toggles that number as a Notes 1 note in the empty ones. |
| **Notes 1** | Toggles a note, shown as small digits in sorted order: the first three on the top row, the next three on the bottom row, and the middle row only once there are more than six. |
| **Notes 2** | Toggles a note, shown as a single line of digits (e.g. `1479`) in the middle of the cell. |

Notes 1 and Notes 2 are kept separately, so a cell can have both. Switching mode doesn't change existing notes. In a cell with both, the Notes 2 line stays in the middle in bold, and the Notes 1 digits are split between the top and bottom rows.

If every selected empty cell already has the note (of the current mode's type), pressing the number removes it from all of them. Otherwise it adds it to all of them. Starting (given) cells can't be changed.

**Erase** (or `E`) depends on the mode. In **Value** mode it clears everything in the selected cells: values and both note types. In **Notes 1** or **Notes 2** mode it clears only that type of note and leaves values and the other note type alone.

### Undo and redo

**Undo** reverts your last value or note entry, or your last **Erase**. Press it repeatedly to step further back. **Redo** brings back what you undid. As soon as you enter a new value or note (or erase) after undoing, the undone steps are dropped and Redo is disabled. Each puzzle keeps its own history. Each button is greyed out when there is nothing to undo or redo.

### Keyboard shortcuts

| Key | Action |
|-----|--------|
| `1`–`9` (top row or numpad) | Enter number |
| Arrow keys | Move selection |
| `E` | Erase selected cells |
| `S` | Toggle multi-select |
| `V` | Value mode |
| `N` | Notes 1 mode |
| `M` | Notes 2 mode |
| `Ctrl`+`Z` | Undo |
| `Ctrl`+`Y` or `Ctrl`+`Shift`+`Z` | Redo |

### Not implemented yet

The **X** and **Color** buttons are placeholders and don't do anything yet.

## Project structure

```
index.html                 Page shell; loads jQuery and main.js, links the manifest and icons
manifest.webmanifest       Web app manifest: name, colors, icons (makes the app installable)
service-worker.js          Caches the app files so it starts and runs offline
icons/                     App icons (192 and 512 px, Apple touch icon, favicon)
styles.css                 Cell, note, menu and button styling (teal theme)
main.js                    Entry point: registers the service worker, creates the components, wires callbacks, switches views
modules/
  main_menu.js             MainMenu: Start/Continue and Restart buttons, puzzle dropdown, Save Sudoku form
  sudoku_store.js          SudokuStore: saved puzzle list in localStorage, plus the built-in puzzles; GameStore: the games in progress
  sudoku_board.js          SudokuBoard: draws the 9×9 grid, handles mouse/touch selection
  sudoku_buttons.js        SudokuButtons: control and number buttons, keyboard input
  icons.js                 SVG icons for the game buttons
  sudoku_controller.js     SudokuController: game state, input modes, highlighting
  sudoku_map.js            SudokuMap: grid index helpers and a backtracking solver
  Cell.js                  Cell model and the CellMode enum
  debug.js                 Debug logging switch (off by default)
  canvas.js, square.js     Leftover module-learning examples, not used by the game
```

### How the pieces fit together

The view components (`SudokuBoard`, `SudokuButtons`, `MainMenu`) only render and report input. They expose callback properties (`selectionFirstCell`, `selectionNextCell`, `buttonClickCallback`) that default to logging stubs. `SudokuController` replaces those stubs with its own handlers, keeps an array of 81 `Cell` objects as the game state, and calls `updateBoard()` to redraw the board after every change.

Cells are numbered `0`–`80`, row by row. `SudokuMap` converts between cell numbers and row/column/box indexes.

### Puzzle format

A puzzle is an 81-character string read row by row, with `0` for an empty cell:

```
400315087087000193100879050052730004038000510600050730000507600804000000200906001
```

To add a puzzle, type a name and its 81-digit string into the main menu and click **Save Sudoku**, which also opens it. Saved puzzles are kept in the browser's `localStorage` under the key `sudoku.savedGames`, so they last across reloads but stay in that one browser and are lost if you clear its site data. The built-in puzzles in [modules/sudoku_store.js](modules/sudoku_store.js) are used the first time the app runs, or if the stored list is missing or corrupted.

### Solver

`SudokuMap.solveSudoku()` is a backtracking search. At each step it guesses on the empty cell with the fewest candidates. It solves the array in place and returns `-1` when it finds a solution, or `-2` if the puzzle can't be solved.

## Debugging

- Debug logging is off by default. Set `DEBUG = true` in `modules/debug.js`, or run `setDebug(true)` in the browser console, to turn it on. The console then logs input events, and two paragraphs at the top of the page (`#logParagraph`, `#logParagraph2`) show the latest mouse/touch and button events.
- `main.js` puts the main objects on `window` (`sudokuController`, `sudokuBoard`, `sudokuButtons`, `mainMenu`, plus the `SB`/`SM` classes) so you can inspect them from the browser console.
