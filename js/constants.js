const CONFIG = {
    GRID_SIZE: 64,
    DEFAULT_ZOOM: 8,
    MIN_ZOOM: 2,
    MAX_ZOOM: 20,
    DEFAULT_FPS: 8
};

const COLORS = [
    '#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff',
    '#ffff00', '#ff00ff', '#00ffff', '#808080', '#ff8000',
    '#800080', '#a52a2a', '#ffc0cb', '#006400', '#4682b4',
    '#ffd700', '#c0c0c0', '#8b4513', '#2e8b57', '#4169e1',
    '#dc143c', '#00ced1', '#9400d3', '#ff1493', '#32cd32',
    '#1e90ff', '#ff6347', '#7fff00', '#daa520', '#9370db'
];

const TOOLS = {
    PENCIL: 'pencil',
    ERASER: 'eraser',
    FILL: 'fill',
    EYEDROPPER: 'eyedropper',
    LINE: 'line',
    RECT: 'rect',
    CIRCLE: 'circle',
    MOVE: 'move',
    SELECT: 'select'
};

const ANIMATION_VIEWS = ['front', 'side', 'walk', 'attack', 'defeated', 'idle'];

const KEYBOARD_SHORTCUTS = {
    'b': TOOLS.PENCIL,
    'e': TOOLS.ERASER,
    'g': TOOLS.FILL,
    'i': TOOLS.EYEDROPPER,
    'l': TOOLS.LINE,
    'u': TOOLS.RECT,
    'o': TOOLS.CIRCLE,
    'm': TOOLS.MOVE,
    'v': TOOLS.SELECT
};
