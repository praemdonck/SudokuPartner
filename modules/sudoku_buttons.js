import { debugLog, debugText } from './debug.js';
import { ICONS } from './icons.js';

class SudokuButtons {

    // Buttons in reading order, as [id, tooltip, CSS class]. The panel is a
    // grid: a 3x3 number pad with the entry modes in a column to its right,
    // then two rows of actions. Ids 1-9 show the digit, the rest an icon.
    static BUTTONS = [
        ["1", "1", "btn-num"], ["2", "2", "btn-num"], ["3", "3", "btn-num"],
        ["value",  "Value (V)",           "btn-icon"],
        ["4", "4", "btn-num"], ["5", "5", "btn-num"], ["6", "6", "btn-num"],
        ["notes1", "Notes 1 (N)",         "btn-icon"],
        ["7", "7", "btn-num"], ["8", "8", "btn-num"], ["9", "9", "btn-num"],
        ["notes2", "Notes 2 (M)",         "btn-icon"],
        ["x",      "X",                   "btn-icon"],
        ["erase",  "Erase (E)",           "btn-icon btn-erase"],
        ["color",  "Color",               "btn-icon"],
        ["undo",   "Undo (Ctrl+Z)",       "btn-icon btn-fifth"],
        ["redo",   "Redo (Ctrl+Y)",       "btn-icon btn-fifth"],
        ["clear",  "Clear selection",     "btn-icon btn-fifth"],
        ["select", "Select multiple (S)", "btn-icon btn-fifth"],
        ["menu",   "Main Menu",           "btn-icon btn-fifth"],
    ];

    static ENTRY_MODES = ["value", "notes1", "notes2"];

    constructor(width = 320) {
        // Look and layout come from the .panel / .btn* classes in styles.css
        this.buttons = $("<div></div>");
        $(this.buttons).addClass("panel buttons-panel");
        $(this.buttons).css("width", width);

        this.buttonsMap = new Map();

        for (const [id, label, cssClass] of SudokuButtons.BUTTONS) {
            const button = $("<button type='button'></button>");
            $(button).addClass("btn " + cssClass);
            if (id in ICONS) {
                $(button).html(ICONS[id]);
                $(button).attr({title: label, "aria-label": label});
            }
            else {
                $(button).append($("<span></span>").text(id));
            }
            $(button).click(() => this.buttonClickHandler(id));
            $(this.buttons).append(button);
            this.buttonsMap.set(id, button);
        }

        this.setEntryMode("value");
        this.setButtonActive("select", false);

        $("body").on({
            keydown:  (evt) => {this.keyPressHandler(evt);},
        });

    }

    // Makes the panel as large as fits in maxWidth x maxHeight pixels and
    // scales digits and icons to match. The buttons are square, so the height
    // follows from the width. Returns the panel's height.
    resize(maxWidth, maxHeight = Infinity) {
        const panel = this.buttons[0];
        // Drop the old size first so it can't hold the buttons open
        panel.style.removeProperty("--btn-size");
        $(this.buttons).css("width", maxWidth);
        // Every pixel of width adds 1.2 to the height: 1/4 for each of the four
        // rows of four buttons and 1/5 for the row of five
        const excess = panel.offsetHeight - maxHeight;
        if (excess > 0)
            $(this.buttons).css("width", Math.floor(maxWidth - excess / 1.2));
        panel.style.setProperty("--btn-size", this.buttonsMap.get("1")[0].offsetWidth + "px");
        return panel.offsetHeight;
    }

    // Highlights the entry mode ("value", "notes1" or "notes2"). styles.css
    // uses data-mode to draw the number buttons the way the mode enters them.
    setEntryMode(mode) {
        for (const id of SudokuButtons.ENTRY_MODES)
            this.setButtonActive(id, id === mode);
        $(this.buttons).attr("data-mode", mode);
    }

    // Highlights a toggle button (Select, Value, Notes) as switched on
    setButtonActive(button, active) {
        if (!this.buttonsMap.has(button)) {
            console.warn("Invalid button: " + button);
            return;
        }
        $(this.buttonsMap.get(button)).toggleClass("active", active).attr("aria-pressed", active);
    }

    setButtonEnabled(button, enabled) {
        if (!this.buttonsMap.has(button)) {
            console.warn("Invalid button: " + button);
            return;
        }
        $(this.buttonsMap.get(button)).prop("disabled", !enabled);
    }

    keyPressHandler(evt) {
        // Ignore keys while the buttons are hidden (e.g. the main menu is showing)
        if (!$(this.buttons).is(":visible"))
            return;

        // Ctrl+Z -> undo, Ctrl+Y or Ctrl+Shift+Z -> redo (Cmd on macOS)
        if (evt.ctrlKey || evt.metaKey) {
            if (evt.which === 90 && !evt.shiftKey) {
                evt.preventDefault();
                this.buttonClickHandler("undo");
            }
            else if (evt.which === 89 || (evt.which === 90 && evt.shiftKey)) {
                evt.preventDefault();
                this.buttonClickHandler("redo");
            }
            // Leave other Ctrl shortcuts (copy, reload, ...) to the browser
            return;
        }

        // Number keys (1-9) and Keypad numbers (1-9)
        if ( (evt.which >= 49 && evt.which <= 57) || (evt.which >= 97 && evt.which <= 105) ) {
            this.buttonClickHandler(evt.key);
        }
        // Arrow keys
        if (evt.which >= 37 && evt.which <= 40) {
            // console.log("Arrow Key pressed " + evt.key + " (" + evt.shiftKey + ")");
            // console.log("Arrow Key pressed foo1" + evt.key + " foo2 (" + evt.shiftKey + ")");
            debugText("#logParagraph2", "Arrow Key pressed " + evt.key + " (" + evt.shiftKey + ")");
            this.buttonClickHandler(evt.key);
        }
        else if (evt.which === 69) {  // e -> erase (8 is backspace)
            this.buttonClickHandler("erase");
        }
        else if (evt.which === 83) { // s -> select
            this.buttonClickHandler("select");
        }
        // else if (evt.which === 69) {
        //     this.buttonClickHandler("erase");
        // }
        // else if (evt.which === 88) {
        //     this.buttonClickHandler("x");
        // }
        else if (evt.which === 86) {
            this.buttonClickHandler("value");
        }
        else if (evt.which === 78) {
            this.buttonClickHandler("notes1");
        }
        else if (evt.which === 77) {
            this.buttonClickHandler("notes2");
        }
        // else if (evt.which === 85) {
        //     this.buttonClickHandler("undo");
        // }
        // else if (evt.which === 82) {
        //     this.buttonClickHandler("redo");
        // }
    }


    buttonClickHandler(buttonId) {
        if (typeof this.buttonClickCallback === 'function')
            this.buttonClickCallback(buttonId);
    }

    // buttonClickCallback sample function. 
    // This function can be replaced by the user with a callback
    buttonClickCallback = (buttonId) => {
        debugLog("Button clicked " + buttonId);
        debugText("#logParagraph2", "Button clicked " + buttonId);
    }
}

export { SudokuButtons };
