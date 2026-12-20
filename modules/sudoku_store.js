// Keeps the puzzle list (SudokuStore) and the games in progress (GameStore)
// in the browser's localStorage.
//
// The puzzle list:
// Each entry is {text: "Name shown in the menu", value: "81 digits, 0 = empty"}.

const STORAGE_KEY = "sudoku.savedGames";
const GAME_KEY_PREFIX = "sudoku.game.";           // + the puzzle's 81 digits
const CURRENT_PUZZLE_KEY = "sudoku.currentPuzzle";

// Used the first time the app runs, or if the stored list is missing or corrupted
const DEFAULT_SUDOKUS = [
    {text: "Easy",   value: "400315087087000193100879050052730004038000510600050730000507600804000000200906001"},
    {text: "Medium", value: "050601000000080000000000509500070820063000004278050000002000006600004010030900070"},
    {text: "Hard",   value: "000000016400020000050001800000070304060805000000030090002090000003000720604000000"},
    {text: "Christmas Cracker Medium 2", value: "006040000000600002904008001240309870070050090059801023400100708800006000000080500"}
];

class SudokuStore {
    // Returns the saved list, or a copy of the defaults if nothing valid is stored
    static load() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (Array.isArray(saved) && saved.length > 0)
                return saved;
        } catch (e) {
            console.warn("Could not read saved sudokus: " + e);
        }
        return [...DEFAULT_SUDOKUS];
    }

    static save(sudokus) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(sudokus));
        } catch (e) {
            // Storage can be full or blocked (e.g. some private browsing modes)
            throw new Error("Could not save the sudoku list: " + e.message);
        }
    }

    // Adds a puzzle, saves the list and returns it
    static add(name, puzzle) {
        if (!/^[0-9]{81}$/.test(puzzle))
            throw new Error("A sudoku must be exactly 81 digits, with 0 for empty cells");

        const sudokus = this.load();
        sudokus.push({text: name, value: puzzle});
        this.save(sudokus);
        return sudokus;
    }
}

// Games in progress, as returned by SudokuController.getGameState(). Every
// puzzle has its own entry, stored under its 81 digits.
class GameStore {
    // Returns the saved state of a puzzle, or undefined if there is none. The
    // content is checked by SudokuController.restoreGame().
    static load(puzzle) {
        try {
            return JSON.parse(localStorage.getItem(GAME_KEY_PREFIX + puzzle)) ?? undefined;
        } catch (e) {
            console.warn("Could not read the saved game: " + e);
            return undefined;
        }
    }

    // Called after every move, so a failure only warns and the game goes on
    static save(state) {
        try {
            localStorage.setItem(GAME_KEY_PREFIX + state.puzzle, JSON.stringify(state));
        } catch (e) {
            console.warn("Could not save the game: " + e);
        }
    }

    static remove(puzzle) {
        try {
            localStorage.removeItem(GAME_KEY_PREFIX + puzzle);
        } catch (e) {
            console.warn("Could not delete the saved game: " + e);
        }
    }

    // The puzzle that was open last, or undefined
    static loadCurrentPuzzle() {
        try {
            const puzzle = localStorage.getItem(CURRENT_PUZZLE_KEY);
            return /^[0-9]{81}$/.test(puzzle) ? puzzle : undefined;
        } catch (e) {
            console.warn("Could not read the current puzzle: " + e);
            return undefined;
        }
    }

    static saveCurrentPuzzle(puzzle) {
        try {
            localStorage.setItem(CURRENT_PUZZLE_KEY, puzzle);
        } catch (e) {
            console.warn("Could not save the current puzzle: " + e);
        }
    }
}

export { SudokuStore, GameStore };
