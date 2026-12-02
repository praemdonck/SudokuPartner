const CellMode = {
    EMPTY: 'EMPTY',
    STARTING_CELL: 'STARTING_CELL',
    SET: 'SET',
    NOTES: 'NOTES'          // empty cell with notes1 and/or notes2
};

class Cell {
    constructor(row, col, value, cellMode) {
        this.row = row;
        this.col = col;
        this.value = value;
        this.cellMode = cellMode;
        this.notes1 = new Set();   // shown as a 3x3 grid (Notes 1)
        this.notes2 = new Set();   // shown as a single line (Notes 2)
    }
}

export { Cell, CellMode };