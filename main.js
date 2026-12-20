import { DEBUG, setDebug, debugLog, debugText } from './modules/debug.js';
import { SudokuBoard } from './modules/sudoku_board.js';
import { SudokuButtons } from './modules/sudoku_buttons.js';
import { SudokuController } from './modules/sudoku_controller.js';
import { MainMenu } from './modules/main_menu.js';

import { SudokuMap } from './modules/sudoku_map.js';
import { GameStore } from './modules/sudoku_store.js';

// Service worker for installing the app and playing offline.
// Browsers only allow it over https or on localhost.
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("service-worker.js")
        .catch((e) => console.warn("Service worker registration failed: " + e));
}

// iOS ignores user-scalable=no in the viewport tag. Cancelling Safari's own
// gesture events blocks pinch zoom there; other browsers don't have them.
for (const type of ["gesturestart", "gesturechange"])
    document.addEventListener(type, (evt) => evt.preventDefault(), {passive: false});

$(document).ready(function(){

    setDebug(DEBUG);

    const sudokuBoard = new SudokuBoard(400);
    const sudokuButtons = new SudokuButtons();
    const sudokuController = new SudokuController(sudokuBoard, sudokuButtons);
    const mainMenu = new MainMenu(400);


    // Save after every change. A puzzle without progress needs no saved game.
    sudokuController.gameChangedCallback = () => {
        if (sudokuController.hasProgress())
            GameStore.save(sudokuController.getGameState());
        else
            GameStore.remove(sudokuController.puzzle);
    };

    // Go on with the puzzle that was open last. If it is no longer in the list,
    // only do so when it has progress. Otherwise open the first in the list.
    const lastPuzzle = GameStore.loadCurrentPuzzle();
    const keepLast = lastPuzzle !== undefined &&
        (mainMenu.getSudokuName(lastPuzzle) !== undefined || GameStore.load(lastPuzzle) !== undefined);
    openPuzzle(keepLast ? lastPuzzle : mainMenu.getSelectedSudoku());
    mainMenu.setSelectedSudoku(sudokuController.puzzle);

    $("body").append(mainMenu.menu);
    // Board and buttons share a container that styles.css lays out side by
    // side in landscape and stacked in portrait
    const gameArea = $("<div class='game-area'></div>");
    gameArea.append(sudokuBoard.board, sudokuButtons.buttons);
    $("body").append(gameArea);

    displayMenu(); // Show the main menu initially

    sudokuController.menuCallback = displayMenu;

    mainMenu.buttonClickCallback = (buttonId) => {
        debugLog("Button clicked (main.js) " + buttonId);
        debugText("#logParagraph2", "Button clicked (main.js) " + buttonId);
        if (buttonId === "start")
        {
            debugText("#logParagraph2", "Button clicked (main.js) " + buttonId);
            displayGame();
        }
        if (buttonId === "load")
        {
            debugText("#logParagraph2", "Button clicked (main.js) " + buttonId);
            openPuzzle(mainMenu.getSelectedSudoku());
            mainMenu.setGameInProgress(sudokuController.hasProgress());
        }
        if (buttonId === "restart")
        {
            const name = mainMenu.getSudokuName(sudokuController.puzzle) ?? "this puzzle";
            if (confirm("Restart " + name + "? Your numbers, notes and undo history will be deleted.")) {
                sudokuController.restartGame();
                displayGame();
            }
        }
    }

    // Opens a puzzle where the player left off, or from the start
    function openPuzzle(puzzle) {
        const savedGame = GameStore.load(puzzle);
        if (savedGame?.puzzle !== puzzle || !sudokuController.restoreGame(savedGame))
            sudokuController.loadGame(puzzle);
        GameStore.saveCurrentPuzzle(puzzle);
    }

    function displayMenu() {
        mainMenu.setGameInProgress(sudokuController.hasProgress());
        mainMenu.menu[0].style.display = "grid";
        gameArea[0].style.display = "none";
    }

    function displayGame() {
        mainMenu.menu[0].style.display = "none";
        gameArea[0].style.display = "";
        fitGameToWindow();
    }

    // Sizes the board and the buttons panel so the whole game fits the window
    // without scrolling. Layout direction comes from the orientation media
    // query in styles.css. On touch devices the board may grow as large as the
    // screen allows. The square buttons get as large as the space left over.
    const PANEL_MIN_WIDTH = 220;         // buttons panel width in landscape
    const PANEL_MAX_WIDTH = 320;
    const PANEL_MAX_TOUCH_WIDTH = 400;
    // Least panel width in portrait: pixels, and share of the window's width
    const PANEL_MIN_WIDTH_PORTRAIT = 200;
    const PANEL_MIN_SHARE_PORTRAIT = 0.35;
    const MIN_BOARD = 200;
    const MAX_BOARD = 700;               // not applied on touch devices

    function fitGameToWindow() {
        const area = gameArea[0];
        if (area.style.display === "none")
            return;

        const landscape = window.matchMedia("(orientation: landscape)").matches;
        const touch = window.matchMedia("(pointer: coarse)").matches;
        const maxBoard = touch ? Infinity : MAX_BOARD;
        const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--gap"));
        const body = getComputedStyle(document.body);

        // Space for board and panel, without the gaps around them.
        // clientWidth/Height exclude scrollbars; body's margin and padding
        // (notches) are already part of the area's position at the top left.
        const availW = document.documentElement.clientWidth - area.offsetLeft
            - parseFloat(body.marginRight) - parseFloat(body.paddingRight) - 2 * gap;
        const availH = document.documentElement.clientHeight
            - (area.getBoundingClientRect().top + window.scrollY)
            - parseFloat(body.marginBottom) - parseFloat(body.paddingBottom) - 2 * gap;

        const limitBoard = (size) => Math.floor(Math.max(MIN_BOARD, Math.min(maxBoard, size)));
        let size, panelWidth, panelHeight;

        if (landscape) {
            // Give the board the full height if it can, the panel gets the rest
            const restW = availW - gap;
            const maxPanel = touch ? PANEL_MAX_TOUCH_WIDTH : PANEL_MAX_WIDTH;
            panelWidth = Math.max(PANEL_MIN_WIDTH, Math.min(maxPanel, restW - availH));
            size = limitBoard(Math.min(restW - panelWidth, availH));
            panelHeight = size;
        }
        else {
            // Keep room for the smallest panel, the board gets the rest
            const minPanelHeight = sudokuButtons.resize(
                Math.max(PANEL_MIN_WIDTH_PORTRAIT, availW * PANEL_MIN_SHARE_PORTRAIT));
            size = limitBoard(Math.min(availW, availH - gap - minPanelHeight));
            panelWidth = size;
            panelHeight = Math.max(minPanelHeight, availH - gap - size);
        }

        sudokuButtons.resize(panelWidth, panelHeight);
        sudokuBoard.resize(size);
        sudokuController.updateBoard();
    }

    $(window).on("resize", fitGameToWindow);


    window.setDebug = setDebug;
    window.displayGame = displayGame;
    window.displayMenu = displayMenu;
    window.sudokuBoard = sudokuBoard;
    window.SB = SudokuBoard;
    window.SM = SudokuMap;
    window.sudokuButtons = sudokuButtons;
    window.sudokuController = sudokuController;
    window.mainMenu = mainMenu;
    
    // const sudokuBoard2 = new SudokuBoard(401);
    // const sudokuButtons2 = new SudokuButtons();
    // const sudokuController2 = new SudokuController(sudokuBoard2, sudokuButtons2);
    // $("body").append(sudokuBoard2.board);
    // $("body").append(sudokuButtons2.buttons);

    // $("body").append("<button id='btnTest'>Create Sudoku</button>");
    // $("#btnTest").click(function(){
    //     $("body").append(sudokuBoard.board);
    // });
});