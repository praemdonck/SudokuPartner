// Debug logging switch.
// Set DEBUG to true to turn logging back on, or run setDebug(true) in the
// browser console to turn it on until the page is reloaded.
const DEBUG = false;

let enabled = DEBUG;

// Turns debug logging on or off and shows or hides the
// #logParagraph / #logParagraph2 lines at the top of the page
function setDebug(on) {
    enabled = on;
    $("#logParagraph, #logParagraph2").toggle(on);
    // The paragraphs take space above the board, so let the game refit
    $(window).trigger("resize");
}

// console.log, only when debugging is on
function debugLog(...args) {
    if (enabled)
        console.log(...args);
}

// Shows text in one of the log paragraphs ("#logParagraph" or
// "#logParagraph2"), only when debugging is on
function debugText(selector, text) {
    if (enabled)
        $(selector).text(text);
}

export { DEBUG, setDebug, debugLog, debugText };
