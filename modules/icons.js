// Icons for the game buttons, as inline SVG strings. They are drawn with
// currentColor, so they follow the button's text color.

const svg = (content) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;

// A sudoku cell, used by the three entry mode icons
const CELL = `<rect x="2" y="2" width="20" height="20" rx="2.5"/>`;

const digits = (x, y, size, text) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-family="Arial, sans-serif" font-weight="bold"
           text-anchor="middle" fill="currentColor" stroke="none">${text}</text>`;

const WHEEL_COLORS = ["#f4a6a0", "#f6cf8b", "#f5ee9e", "#b9e3a8", "#9cdfee", "#c9b3e6"];

// Color wheel made of equal slices
function wheel() {
    const point = (i) => {
        const angle = (i / WHEEL_COLORS.length) * 2 * Math.PI;
        return `${(12 + 9 * Math.sin(angle)).toFixed(2)} ${(12 - 9 * Math.cos(angle)).toFixed(2)}`;
    };
    const slices = WHEEL_COLORS.map((color, i) =>
        `<path d="M12 12L${point(i)}A9 9 0 0 1 ${point(i + 1)}Z" fill="${color}" stroke="none"/>`);
    return slices.join("") + `<circle cx="12" cy="12" r="9.5"/>`;
}

const ICONS = {
    value:  svg(CELL + digits(12, 17.5, 15.5, "9")),
    notes1: svg(CELL + digits(7.5, 10.5, 8, "1") + digits(16.5, 10.5, 8, "2") + digits(7.5, 19.5, 8, "3")),
    notes2: svg(CELL + digits(12, 15.2, 9, "12")),
    color:  svg(wheel()),
    x:      svg(`<path d="M6 6L18 18M18 6L6 18"/>`),
    // Backspace key
    erase:  svg(`<path d="M8 5H20a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H8L2 12Z"/><path d="M11.5 9L17.5 15M17.5 9L11.5 15"/>`),
    undo:   svg(`<path d="M8 5L3 10L8 15"/><path d="M3 10H14a6 6 0 0 1 6 6V19"/>`),
    redo:   svg(`<path d="M16 5L21 10L16 15"/><path d="M21 10H10a6 6 0 0 0-6 6V19"/>`),
    // Dashed selection outline being removed
    clear:  svg(`<rect x="3" y="3" width="18" height="18" rx="2" stroke-dasharray="3 3.2"/><path d="M9 9L15 15M15 9L9 15"/>`),
    // Grid with several cells selected
    select: svg(`<path d="M3 9H9V15H15V21H9V15H3ZM15 3H21V9H15Z" fill="currentColor" stroke="none"/>
                 <rect x="3" y="3" width="18" height="18" rx="2" stroke-width="1.6"/>
                 <path d="M9 3V21M15 3V21M3 9H21M3 15H21" stroke-width="1.2"/>`),
    menu:   svg(`<path d="M3 11L12 3L21 11"/><path d="M5.5 9.5V20H18.5V9.5"/><path d="M10 20V14H14V20"/>`),
};

export { ICONS };
