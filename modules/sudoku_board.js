import { debugLog, debugText } from './debug.js';

class SudokuBoard {
    mainBorderWidth = 3;
    boxBorderWidth = 3;
    cellBorderWidth = 0.5;

    lastSelectedCell = undefined;

    constructor(size) {
        this.board = $("<div></div>");

        $(this.board).attr("id", "sudokuBoard");

        $(this.board).css("position", "relative");
        $(this.board).css("margin", "var(--gap)");
        $(this.board).css("border", this.mainBorderWidth+"px solid black");
        $(this.board).css("box-sizing", "border-box");

        // Generate the boxes
        this.boxesArray = [];
        for (let i = 0; i < 9; i++) {
            const box = $("<div></div>");
            $(box).css("position", "absolute");
            $(box).css("border", (this.boxBorderWidth / 2) + "px solid black");
            $(box).css("box-sizing", "border-box");
            $(box).css("z-index", -1);
            $(this.board).append(box);
            this.boxesArray.push(box);
        }

        // Array to hold the cells
        this.cellsArray = [];
        // generate the cells
        for (let i = 0; i < 81; i++) {
            const cell = $("<div></div>");
            $(cell).css("position", "absolute");
            $(cell).css("border", (this.cellBorderWidth / 2) + "px solid grey");
            $(cell).css("box-sizing", "border-box");
            $(cell).css("z-index", -2);
            $(cell).addClass("cell");
            $(this.board).append(cell);
            this.cellsArray.push(cell);
        }

        this.resize(size);

        // Register the handlers for mouse and touch events
        $(this.board).on({
            mousemove:  (evt) => {this.mouseHandler(evt);},
            mousedown:  (evt) => {this.mouseHandler(evt);},
            mouseup:    (evt) => {this.mouseHandler(evt);},
            touchstart: (evt) => {this.touchHandler(evt);},
            touchend:   (evt) => {this.touchHandler(evt);},
            touchmove:  (evt) => {this.touchHandler(evt);},
        });


    }

    // Sets the board's size in pixels and lays out boxes and cells to match.
    // Notes are drawn at the cell size of the moment, so redraw the cell
    // contents (SudokuController.updateBoard) after calling this.
    resize(size) {
        this.size = size;
        $(this.board).css({height: size, width: size});
        // Font sizes in styles.css scale with this
        this.board[0].style.setProperty("--cell-size", (size / 9) + "px");

        for (let i = 0; i < 9; i++) {
            $(this.boxesArray[i]).css({
                height: size / 3,
                width:  size / 3,
                top:  -this.mainBorderWidth + (Math.floor(i / 3) * size / 3),
                left: -this.mainBorderWidth + ((i % 3) * size / 3),
            });
        }

        for (let i = 0; i < 81; i++) {
            $(this.cellsArray[i]).css({
                height: size / 9,
                width:  size / 9,
                top:  -this.mainBorderWidth + (Math.floor(i / 9) * size / 9),
                left: -this.mainBorderWidth + ((i % 9) * size / 9),
            });
        }
    }

    getCellId(x, y) {
        for (let i=0; i<81; i++)
        {
            const cell = this.cellsArray[i];
            const boundingBox = cell[0].getBoundingClientRect();

            if (x >= boundingBox.left && x <= boundingBox.right && y >= boundingBox.top && y <= boundingBox.bottom)
            {
                return i;
            }
        }
        return undefined;
    }

    touchHandler(evt) {
        evt.preventDefault();
        evt.stopPropagation();

        if (evt.type === 'touchend')
        {
            this.lastSelectedCell = undefined;
            // $("#logParagraph").text("touchHandler (" + evt.type + ")");
            return;
        }

        // Get the cell under the mouse
        const x = evt.touches[0].clientX;
        const y = evt.touches[0].clientY;
        debugLog("touchHandler (" + evt.type + "): x " + x + ", y " + y);
        
        const onCell = this.getCellId(x, y);
        debugText("#logParagraph", "touchHandler (" + evt.type + "): x " + x + ", y " + y + ", cell " + onCell);

        if (onCell === undefined)
            return

        if (evt.type === 'touchstart')
        {
            if (typeof this.selectionFirstCell === 'function')
                this.selectionFirstCell(onCell);
            this.lastSelectedCell = onCell;
        }
        if (evt.type === 'touchmove' && onCell !== this.lastSelectedCell && this.lastSelectedCell !== undefined)
        {
            if (typeof this.selectionNextCell === 'function')
                this.selectionNextCell(onCell);
            this.lastSelectedCell = onCell;
        }
    }

// evt.button -> button associated with event: 0->Left; 1->Center; 2->Right
// evt.buttons -> bitmask of the currently pressed buttons: bit[0]->Left; bit[1]->Right; bit[2]->Center
    mouseHandler(evt) {
        evt.preventDefault();
        evt.stopPropagation();

        // Ignore mouseup or mousedown events for buttons other than left (button 0)
        if ((evt.type === 'mousedown' || evt.type === 'mouseup') && (evt.button !== 0))
            return;

        // Get the cell under the mouse
        const x = evt.clientX;
        const y = evt.clientY;
        const onCell = this.getCellId(x, y);

        if (onCell === undefined)
            return

        debugText("#logParagraph", "mouseHandler (" + evt.type + "): x " + x + ", y " + y + ", cell " + onCell);

        if (evt.type === 'mousedown')
        {
            if (typeof this.selectionFirstCell === 'function')
                this.selectionFirstCell(onCell);
            this.lastSelectedCell = onCell;
        }
        if (evt.type === 'mouseup' ||
            (evt.type === 'mousemove' && evt.buttons !== 1))
        {
            this.lastSelectedCell = undefined;
        }
        if (evt.type === 'mousemove' && onCell !== this.lastSelectedCell && this.lastSelectedCell !== undefined)
        {
            if (typeof this.selectionNextCell === 'function')
                this.selectionNextCell(onCell);
            this.lastSelectedCell = onCell;
        }

        // console.log("Mouse on cell " + onCell);
        // console.log("received event " + evt.type + " button " + evt.button + " buttons " + evt.buttons);
    }

    // selectionFirstCell sample function. 
    // This function can be replaced by the user with a callback
    selectionFirstCell = (cell) => {
        debugLog("First cell selected: " + cell);
        debugText("#logParagraph2", "First cell selected: " + cell);
    }

    // selectionNextCell sample function. 
    // This function can be replaced by the user with a callback
    selectionNextCell = (cell) => {
        debugLog("Next cell selected: " + cell);
        debugText("#logParagraph2", "Next cell selected: " + cell);
    }


    // userValue: the value was entered by the player (shown in teal, see
    // .cell-user in styles.css) rather than given by the puzzle
    setCellValue(cell, value, userValue = false) {
        if (cell < 0 || cell > 80) {
            console.warn("Invalid cell number: " + cell);
            return;
        }
        this.cellsArray[cell].empty();
        $(this.cellsArray[cell]).css("font-size", "");
        $(this.cellsArray[cell]).text(value).toggleClass("cell-user", userValue);
    }

    setCellBackgroundColor(cell, color) {
        if (cell < 0 || cell > 80) {
            console.warn("Invalid cell number: " + cell);
            return;
        }
        $(this.cellsArray[cell]).css("background-color", color);
    }
    
    // Draws a cell's notes in three rows.
    // notes2 is a single line (e.g. "1479") in the middle row.
    // notes1 digits go in sorted order into the top row, then the bottom row
    // (3 each), and only use the middle row when there are more than 6.
    // When the cell also has notes2, all notes1 digits are split between the
    // top and bottom rows so the middle stays free for the notes2 line.
    setCellNotes(cell, notes1, notes2)
    {
        if (cell < 0 || cell > 80) {
            console.warn("Invalid cell number: " + cell);
            return;
        }

        const cellDiv = this.cellsArray[cell];
        cellDiv.empty();
        $(cellDiv).css("font-size", "").removeClass("cell-user");

        const padding = 3;
        const inner = cellDiv.width() - 2 * padding;
        const rowHeight = inner / 3;
        const digits1 = Array.from(notes1).toSorted();
        const line = Array.from(notes2).toSorted().join('');

        let rows;   // [top, middle, bottom]
        if (notes2.size > 0) {
            const half = Math.ceil(digits1.length / 2);
            rows = [digits1.slice(0, half), [], digits1.slice(half)];
        } else {
            rows = [digits1.slice(0, 3), digits1.slice(6), digits1.slice(3, 6)];
        }

        rows.forEach((digits, r) =>
            this.drawNotesRow(cellDiv, digits, padding + r * rowHeight, padding, inner, rowHeight));

        if (notes2.size > 0) {
            // Alone it may use the whole cell height; next to notes1 only the middle row
            const height = notes1.size > 0 ? rowHeight : inner;
            this.drawNotesLine(cellDiv, line, padding + (inner - height) / 2, padding, inner, height,
                               notes1.size > 0);
        }
    }

    // One row of notes1 digits, in 3 slots (more if the row has more digits)
    drawNotesRow(cellDiv, digits, top, left, width, height)
    {
        const slots = Math.max(3, digits.length);
        const slotWidth = width / slots;
        // .noteType1 sets the normal size; shrink it when the row holds more than 3
        const fontSize = slots > 3 ? Math.min(height * 0.9, slotWidth * 1.3) : undefined;

        digits.forEach((digit, i) => {
            const note = $("<div></div>").text(digit).addClass("noteType1");
            $(note).css({
                position: "absolute",
                height: height,
                width:  slotWidth,
                top:  top,
                left: left + i * slotWidth,
            });
            if (fontSize !== undefined)
                $(note).css("font-size", fontSize + "px");
            $(cellDiv).append(note);
        });
    }

    // Single line of note digits, shrunk to fit the given area
    drawNotesLine(cellDiv, text, top, left, width, height, combined)
    {
        // 15px on a 400px board, scaled with the cell size
        let fontSize = 15 * cellDiv.width() / (400 / 9);
        fontSize = Math.min(fontSize, width / text.length / 0.6, height * 0.95);

        const note = $("<div></div>").text(text).addClass("noteType2");
        if (combined)
            $(note).addClass("noteType2-combined");
        $(note).css({
            position: "absolute",
            top: top,
            left: left,
            width: width,
            height: height,
            "font-size": fontSize + "px",
        });
        $(cellDiv).append(note);
    }
};
    

export { SudokuBoard};
