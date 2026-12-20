import { debugLog, debugText } from './debug.js';
import { SudokuMap } from './sudoku_map.js';
import { Cell, CellMode } from './Cell.js';

class SudokuController {
    static SELECTED_CELL_COLOR = " #21bca7";
    static SELECTED_UNIT_COLOR = " #bae9e5";
    static SAME_VALUE_NOTE_COLOR = " #9cdfee";
    static SAME_VALUE_COLOR = " #84c0bb";
    static CELL_ERROR_COLOR = " #fd6e77";

    constructor(sudokuBoard, sudokuButtons) {
        this.sudokuBoard = sudokuBoard;
        this.sudokuButtons = sudokuButtons;
        this.selectedCellsSet = new Set();
        this.multiSelect = false;
        this.deSelect = false;
        this.solutionAvailable = false;
        this.sudokuSolution = undefined;
        this.sudokuBoard.selectionFirstCell = (cellId) => this.selectionFirstCellHander(cellId);
        this.sudokuBoard.selectionNextCell = (cellId) => this.selectionNextCellHander(cellId);
        this.sudokuButtons.buttonClickCallback = (buttonId) => this.buttonsCallback(buttonId);

        this.entryMode = "NORMAL"; // NORMAL, NOTES1, NOTES2 
        if (sudokuButtons) {
            this.sudokuButtons.setEntryMode("value");
        }

        this.sudokuCells = Array.from({ length: 9 * 9 }, (v, i) => new Cell(
            Math.floor(i / 9),
            i % 9,
            0,
            CellMode.EMPTY));

        // Undo/redo history. Each entry is a list of {cellIndex, before, after}
        // cell states, one entry per player action (number input or erase).
        this.undoStack = [];
        this.redoStack = [];
        this.updateUndoRedoButtons();
    }

    // selectionFirstCellHander(cellId)
    // {
    //     if (this.selectedCellsSet.size === 1 && this.selectedCellsSet.has(cellId)) {
    //         this.selectedCellsSet.clear();
    //         this.selectedRow = undefined;
    //         this.selectedCol = undefined;
    //         this.selectedBox = undefined;
    //     }
    //     else
    //     {
    //         if (!this.multiSelect)
    //             this.selectedCellsSet.clear();
    //         this.selectedCellsSet.add(cellId);
    //         this.selectedRow = SudokuMap.cellRow(cellId);
    //         this.selectedCol = SudokuMap.cellCol(cellId);
    //         this.selectedBox = SudokuMap.cellBox(cellId);
    //     }

    //     this.updateBoard();
    // };

    // selectionNextCellHander(cellId)
    // {
    //     this.selectedCellsSet.add(cellId);

    //     if (SudokuMap.cellRow(cellId) !== this.selectedRow) this.selectedRow = undefined;
    //     if (SudokuMap.cellCol(cellId) !== this.selectedCol) this.selectedCol = undefined;
    //     if (SudokuMap.cellBox(cellId) !== this.selectedBox) this.selectedBox = undefined;

    //     this.updateBoard();
    // }


    selectionFirstCellHander(cellId)
    {
        debugLog("selectionFirstCellHander " + cellId);
        this.deSelect = false;
        if (this.selectedCellsSet.size === 1 && this.selectedCellsSet.has(cellId)) {
            this.selectedCellsSet.clear();
        }
        else
        {
            if (!this.multiSelect) {
                this.selectedCellsSet.clear();
                this.selectedCellsSet.add(cellId);
            } 
            else {
                if (this.selectedCellsSet.has(cellId)) {
                    this.selectedCellsSet.delete(cellId);
                    this.deSelect = true;
                }
                else {
                    this.selectedCellsSet.add(cellId);
                }
            }   

        }

        this.updateBoard();
    };

    selectionNextCellHander(cellId)
    {
        if (this.deSelect) {
            this.selectedCellsSet.delete(cellId);
        }
        else {
            this.selectedCellsSet.add(cellId);
        }

        this.updateBoard();
    }



    buttonsCallback(buttonId) {
        switch (buttonId) {
            case "ArrowLeft":
            case "ArrowRight":
            case "ArrowUp":
            case "ArrowDown":
                // let currentCell = Array.from(this.selectedCellsSet)[0];
                let currentCell = Array.from(this.selectedCellsSet).pop();
                currentCell = currentCell === undefined ? 0 : currentCell;
                let nextCell = 0;
                
                if (buttonId === "ArrowRight")
                    nextCell = currentCell < 80 ? currentCell + 1 : 0;
                if (buttonId === "ArrowLeft")
                    nextCell = currentCell > 0 ? currentCell - 1 : 80;
                if (buttonId === "ArrowUp")
                    nextCell = currentCell > 8 ? currentCell - 9 : currentCell;
                if (buttonId === "ArrowDown")
                    nextCell = currentCell < 72 ? currentCell + 9 : currentCell;
                
                this.selectionFirstCellHander(nextCell);
                break;
            case "clear":
                // Deselect all cells (cell values and notes are left alone)
                this.selectedCellsSet.clear();
                this.deSelect = false;
                this.updateBoard();
                break;
            case "select":
                this.multiSelect = !this.multiSelect;
                if (this.sudokuButtons) {
                    this.sudokuButtons.setButtonActive("select", this.multiSelect);
                }
                break;
            case "erase":
                // In a notes mode, erase only that note type; in Value mode, everything
                if (this.entryMode === "NOTES1")
                    this.recordChange(() => this.clearNotes(this.selectedCellsSet, "notes1"));
                else if (this.entryMode === "NOTES2")
                    this.recordChange(() => this.clearNotes(this.selectedCellsSet, "notes2"));
                else
                    this.recordChange(() => this.deleteCells(this.selectedCellsSet));
                this.updateBoard();
                break;
            case "x":
                break;
            case "value":
                this.entryMode = "NORMAL";
                if (this.sudokuButtons) {
                    this.sudokuButtons.setEntryMode("value");
                }
                break;
            case "notes1":
                this.entryMode = "NOTES1";
                if (this.sudokuButtons) {
                    this.sudokuButtons.setEntryMode("notes1");
                }
                break;
            case "notes2":
                this.entryMode = "NOTES2";
                if (this.sudokuButtons) {
                    this.sudokuButtons.setEntryMode("notes2");
                }
                break;
            case "undo":
                this.undo();
                break;
            case "redo":
                this.redo();
                break;
            case "menu":
                if (typeof this.menuCallback === 'function')
                    this.menuCallback();

                break;
            default:
                break;
        }
        if (buttonId >= 1 && buttonId <= 9) {
            this.recordChange(() => this.handleNumberInput(buttonId));
        }
        else {
            debugLog("sudoku Controller Button clicked " + buttonId);
            debugText("#logParagraph2", "sudoku Controller Button clicked " + buttonId);
        }
    }

    // buttonClickCallback sample function. 
    // This function can be replaced by the user with a callback
    menuCallback = () => {
        debugLog("menuCallBack default handler");
        debugText("#logParagraph2", "menuCallBack default handler");
    }

    // Called after every change to the puzzle, cells or undo history.
    // Replaced by main.js to save the game.
    gameChangedCallback = () => {
        debugLog("gameChangedCallback default handler");
    }

    handleNumberInput(number) {
        number = parseInt(number);
        debugLog("handleInput number " + number);

        const emptySelectedCells = new Set();
        this.selectedCellsSet.forEach(cell => {if (this.sudokuCells[cell].value === 0) emptySelectedCells.add(cell)});

        // Notes 1 and Notes 2 are separate sets, so a cell can have both.
        // Several cells selected in Value mode toggle Notes 1.
        let notesKey = undefined;
        switch (this.entryMode) {
            case "NORMAL":
                if (this.selectedCellsSet.size === 1) {
                    const cellIndex = Array.from(this.selectedCellsSet)[0];
                    if (this.sudokuCells[cellIndex].cellMode !== CellMode.STARTING_CELL)
                        this.setValue([cellIndex], number);
                } else {
                    notesKey = "notes1";
                }
                break;
            case "NOTES1":
                notesKey = "notes1";
                break;
            case "NOTES2":
                notesKey = "notes2";
                break;
        }

        if (notesKey !== undefined) {
            if (this.isNoteInAllSelectedCells(number, notesKey))
                this.removeNote(emptySelectedCells, number, notesKey);
            else
                this.addNote(emptySelectedCells, number, notesKey);
        }
        this.updateBoard();
    }


    // ---- Undo / redo ----

    // Copy of the parts of a cell that the player can change
    getCellState(cellIndex) {
        const cell = this.sudokuCells[cellIndex];
        return {value: cell.value, cellMode: cell.cellMode,
                notes1: new Set(cell.notes1), notes2: new Set(cell.notes2)};
    }

    setCellState(cellIndex, state) {
        const cell = this.sudokuCells[cellIndex];
        cell.value = state.value;
        cell.cellMode = state.cellMode;
        cell.notes1 = new Set(state.notes1);
        cell.notes2 = new Set(state.notes2);
    }

    static sameSet(a, b) {
        if (a.size !== b.size)
            return false;
        for (const item of a) {
            if (!b.has(item))
                return false;
        }
        return true;
    }

    static sameCellState(a, b) {
        return a.value === b.value && a.cellMode === b.cellMode &&
               SudokuController.sameSet(a.notes1, b.notes1) &&
               SudokuController.sameSet(a.notes2, b.notes2);
    }

    // Runs action (which changes cells) and saves the cells it changed as
    // one undo step. A new change makes the undone steps unreachable, so
    // the redo history is dropped. Actions that change nothing are not saved.
    recordChange(action) {
        const before = this.sudokuCells.map((cell, i) => this.getCellState(i));
        action();

        const changes = [];
        for (let i = 0; i < 81; i++) {
            const after = this.getCellState(i);
            if (!SudokuController.sameCellState(before[i], after))
                changes.push({cellIndex: i, before: before[i], after: after});
        }

        if (changes.length > 0) {
            this.undoStack.push(changes);
            this.redoStack = [];
            this.updateUndoRedoButtons();
            this.gameChangedCallback();
        }
    }

    undo() {
        const changes = this.undoStack.pop();
        if (changes === undefined)
            return;
        changes.forEach(change => this.setCellState(change.cellIndex, change.before));
        this.redoStack.push(changes);
        this.updateUndoRedoButtons();
        this.gameChangedCallback();
        this.updateBoard();
    }

    redo() {
        const changes = this.redoStack.pop();
        if (changes === undefined)
            return;
        changes.forEach(change => this.setCellState(change.cellIndex, change.after));
        this.undoStack.push(changes);
        this.updateUndoRedoButtons();
        this.gameChangedCallback();
        this.updateBoard();
    }

    clearHistory() {
        this.undoStack = [];
        this.redoStack = [];
        this.updateUndoRedoButtons();
    }

    updateUndoRedoButtons() {
        if (this.sudokuButtons) {
            this.sudokuButtons.setButtonEnabled("undo", this.undoStack.length > 0);
            this.sudokuButtons.setButtonEnabled("redo", this.redoStack.length > 0);
        }
    }

    setValue(cells, value) {
        cells.forEach(cellIndex => {
            const cell = this.sudokuCells[cellIndex];
            cell.value = value;
            cell.notes1.clear();
            cell.notes2.clear();
            cell.cellMode = CellMode.SET;
        });
    }

    // notesKey is "notes1" or "notes2"
    addNote(cells, number, notesKey) {
        cells.forEach(cellIndex => {
            const cell = this.sudokuCells[cellIndex];
            cell[notesKey].add(number);
            cell.cellMode = CellMode.NOTES;
        });
    }

    removeNote(cells, number, notesKey) {
        cells.forEach(cellIndex => {
            const cell = this.sudokuCells[cellIndex];
            cell[notesKey].delete(number);
            if (cell.notes1.size === 0 && cell.notes2.size === 0)
                cell.cellMode = CellMode.EMPTY;
        });
    }

    deleteCells(cells) {
        cells.forEach(cellIndex => {
            const cell = this.sudokuCells[cellIndex];
            if (cell.cellMode != CellMode.STARTING_CELL) {
                cell.value = 0;
                cell.notes1.clear();
                cell.notes2.clear();
                cell.cellMode = CellMode.EMPTY;
            }
        });
    }

    // Removes all notes of one type ("notes1" or "notes2"), leaving values
    // and the other note type alone
    clearNotes(cells, notesKey) {
        cells.forEach(cellIndex => {
            const cell = this.sudokuCells[cellIndex];
            if (cell.cellMode !== CellMode.NOTES)
                return;
            cell[notesKey].clear();
            if (cell.notes1.size === 0 && cell.notes2.size === 0)
                cell.cellMode = CellMode.EMPTY;
        });
    }

    isNoteInAllSelectedCells(number, notesKey)
    {
        for (const cell of this.selectedCellsSet) {
            if (this.sudokuCells[cell].value === 0 &&
                !this.sudokuCells[cell][notesKey].has(number))
                return false;
        }
        return true;
    }

    updateBoard()
    {
        const selectedCellsArray = Array.from(this.selectedCellsSet);
        let selectedCellValue = -1;

        // Get the value of the selected cell if only one cell is selected
        if (selectedCellsArray.length === 1 && this.sudokuCells[selectedCellsArray[0]].value != 0)
            selectedCellValue = this.sudokuCells[selectedCellsArray[0]].value;

        debugLog("selected Cells " + selectedCellsArray.toString() + " selectedCellValue " + selectedCellValue);
        // console.log("selectedCellsArray size " + selectedCellsArray.length);
        // console.log("selected Row " +    this.selectedRow);
        // console.log("selected Column " + this.selectedCol);
        // console.log("selected Box " +    this.selectedBox);


        let selectedRow = undefined;
        let selectedCol = undefined;
        let selectedBox = undefined;

        if (this.selectedCellsSet.size === 0) {
            selectedRow = undefined;
            selectedCol = undefined;
            selectedBox = undefined;
        } else {
            const firstSelectedCell = selectedCellsArray[0];
            selectedRow = SudokuMap.cellRow(firstSelectedCell);
            selectedCol = SudokuMap.cellCol(firstSelectedCell);
            selectedBox = SudokuMap.cellBox(firstSelectedCell);
        }

        // Check if selected cells are in the same row, column or box
        this.selectedCellsSet.forEach (cell => {
            if (selectedRow != SudokuMap.cellRow(cell)) selectedRow = -1
            if (selectedCol != SudokuMap.cellCol(cell)) selectedCol = -1
            if (selectedBox != SudokuMap.cellBox(cell)) selectedBox = -1
        });

        for (let cell = 0; cell <=80; cell++)
        {
            // Set Cell highlight color
            if (this.solutionAvailable && 
                this.sudokuCells[cell].value !=0 && 
                this.sudokuCells[cell].value != this.sudokuSolution[cell]) {
                this.sudokuBoard.setCellBackgroundColor(cell, this.constructor.CELL_ERROR_COLOR)
            }
            else if (this.selectedCellsSet.has(cell)) {
                this.sudokuBoard.setCellBackgroundColor(cell, this.constructor.SELECTED_CELL_COLOR);
            }
            else if (this.sudokuCells[cell].value === selectedCellValue) {
                this.sudokuBoard.setCellBackgroundColor(cell, this.constructor.SAME_VALUE_COLOR);
            }
            else if (this.sudokuCells[cell].cellMode === CellMode.NOTES &&
                     (this.sudokuCells[cell].notes1.has(selectedCellValue) ||
                      this.sudokuCells[cell].notes2.has(selectedCellValue))) {
                this.sudokuBoard.setCellBackgroundColor(cell, this.constructor.SAME_VALUE_NOTE_COLOR);
            }
            else if (SudokuMap.cellRow(cell) === selectedRow ||
                     SudokuMap.cellCol(cell) === selectedCol ||
                     SudokuMap.cellBox(cell) === selectedBox) {
                this.sudokuBoard.setCellBackgroundColor(cell, this.constructor.SELECTED_UNIT_COLOR);
            }
            else {
                this.sudokuBoard.setCellBackgroundColor(cell, "");
            }

            // Set Cell Value
            if (this.sudokuCells[cell].cellMode === CellMode.EMPTY ||
                this.sudokuCells[cell].cellMode === CellMode.STARTING_CELL ||
                this.sudokuCells[cell].cellMode === CellMode.SET) {
                const value = this.sudokuCells[cell].value === 0 ? "" : this.sudokuCells[cell].value;
                this.sudokuBoard.setCellValue(cell, value, this.sudokuCells[cell].cellMode === CellMode.SET);
            }
            else if (this.sudokuCells[cell].cellMode === CellMode.NOTES) {
                this.sudokuBoard.setCellNotes(cell, this.sudokuCells[cell].notes1, this.sudokuCells[cell].notes2);
            }
        }
    }

    // Starts a puzzle from scratch
    loadGame(sudokuString)
    {
        this.setPuzzle(sudokuString);
        this.updateBoard();
        this.gameChangedCallback();
    }

    // Removes everything the player did in the current puzzle
    restartGame()
    {
        this.loadGame(this.puzzle);
    }

    // True if the player has entered (or undone) anything
    hasProgress()
    {
        return this.undoStack.length > 0 || this.redoStack.length > 0;
    }

    // Resets cells, selection and history to the start of a puzzle
    setPuzzle(sudokuString)
    {
        this.puzzle = sudokuString;
        this.sudokuSolution = SudokuMap.sudokuStringToArray(sudokuString);
        this.solutionAvailable = SudokuMap.solveSudoku(this.sudokuSolution) === -1;
        this.selectedCellsSet.clear();

        for (let i=0; i<81; i++)
        {
            let cellValue = sudokuString[i];
            cellValue = parseInt(cellValue);
            // let cellValue = this.sudokuSolution[i];

            this.sudokuCells[i].value = cellValue;
            this.sudokuCells[i].notes1.clear();
            this.sudokuCells[i].notes2.clear();
            this.sudokuCells[i].cellMode = cellValue === 0 ? CellMode.EMPTY : CellMode.STARTING_CELL;
            // this.sudokuBoard.setCellValue(i, cellValue);
        }

        this.clearHistory();
    }

    // ---- Saving and restoring ----

    // The game as plain data that can be stored as JSON. The cell modes are
    // left out because they follow from the puzzle, values and notes.
    getGameState()
    {
        const packCell = (state) => ({value: state.value,
                                      notes1: [...state.notes1], notes2: [...state.notes2]});
        const packHistory = (stack) => stack.map(changes => changes.map(change => (
            {cellIndex: change.cellIndex, before: packCell(change.before), after: packCell(change.after)})));

        return {
            puzzle: this.puzzle,
            cells: this.sudokuCells.map(packCell),
            undo: packHistory(this.undoStack),
            redo: packHistory(this.redoStack),
        };
    }

    // Continues a game saved with getGameState(). Returns false and leaves the
    // current game alone if the saved data is not valid.
    restoreGame(saved)
    {
        const check = (ok, what) => {
            if (!ok)
                throw new Error("invalid " + what);
        };
        const isDigit = (n) => Number.isInteger(n) && n >= 1 && n <= 9;
        const unpackNotes = (notes) => {
            check(Array.isArray(notes) && notes.every(isDigit), "notes");
            return new Set(notes);
        };
        const unpackCell = (cell) => {
            check(cell.value === 0 || isDigit(cell.value), "value");
            const notes1 = unpackNotes(cell.notes1);
            const notes2 = unpackNotes(cell.notes2);
            let cellMode = CellMode.EMPTY;
            if (cell.value !== 0)
                cellMode = CellMode.SET;
            else if (notes1.size > 0 || notes2.size > 0)
                cellMode = CellMode.NOTES;
            return {value: cell.value, cellMode, notes1, notes2};
        };
        const unpackHistory = (stack) => stack.map(changes => changes.map(change => {
            // Also rejects indexes outside the puzzle
            check(saved.puzzle[change.cellIndex] === "0", "cell index");
            return {cellIndex: change.cellIndex,
                    before: unpackCell(change.before), after: unpackCell(change.after)};
        }));

        // Read everything before changing the current game
        let cells, undoStack, redoStack;
        try {
            check(/^[0-9]{81}$/.test(saved.puzzle), "puzzle");
            check(Array.isArray(saved.cells) && saved.cells.length === 81, "cells");
            cells = saved.cells.map(unpackCell);
            undoStack = unpackHistory(saved.undo);
            redoStack = unpackHistory(saved.redo);
        } catch (e) {
            console.warn("Could not restore the saved game: " + e);
            return false;
        }

        this.setPuzzle(saved.puzzle);
        cells.forEach((state, i) => {
            if (this.sudokuCells[i].cellMode !== CellMode.STARTING_CELL)
                this.setCellState(i, state);
        });
        this.undoStack = undoStack;
        this.redoStack = redoStack;
        this.updateUndoRedoButtons();
        this.updateBoard();
        return true;
    }
}

export { SudokuController };



