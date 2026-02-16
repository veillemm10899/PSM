class SpriteCanvas {
    constructor(canvasId, gridSize, zoom) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = gridSize;
        this.zoom = zoom;
        
        this.canvas.width = gridSize * zoom;
        this.canvas.height = gridSize * zoom;
        
        this.frames = [this.createEmptyFrame()];
        this.currentFrame = 0;
        
        this.undoStack = [];
        this.redoStack = [];
        this.maxUndoSteps = 50;
        
        this.isPlaying = false;
    }
    
    createEmptyFrame() {
        return Array(this.gridSize).fill(null).map(() => Array(this.gridSize).fill(null));
    }
    
    setZoom(newZoom) {
        this.zoom = newZoom;
        this.canvas.width = this.gridSize * newZoom;
        this.canvas.height = this.gridSize * newZoom;
    }
    
    get currentPixels() {
        return this.frames[this.currentFrame];
    }
    
    setPixel(x, y, color) {
        if (x >= 0 && x < this.gridSize && y >= 0 && y < this.gridSize) {
            this.frames[this.currentFrame][y][x] = color;
        }
    }
    
    getPixel(x, y) {
        if (x >= 0 && x < this.gridSize && y >= 0 && y < this.gridSize) {
            return this.frames[this.currentFrame][y][x];
        }
        return null;
    }
    
    saveState() {
        const state = this.frames.map(frame => frame.map(row => [...row]));
        this.undoStack.push(state);
        if (this.undoStack.length > this.maxUndoSteps) {
            this.undoStack.shift();
        }
        this.redoStack = [];
    }
    
    undo() {
        if (this.undoStack.length > 0) {
            const currentState = this.frames.map(frame => frame.map(row => [...row]));
            this.redoStack.push(currentState);
            this.frames = this.undoStack.pop();
            this.draw();
        }
    }
    
    redo() {
        if (this.redoStack.length > 0) {
            const currentState = this.frames.map(frame => frame.map(row => [...row]));
            this.undoStack.push(currentState);
            this.frames = this.redoStack.pop();
            this.draw();
        }
    }
    
    clear() {
        this.saveState();
        this.frames = [this.createEmptyFrame()];
        this.currentFrame = 0;
        this.draw();
    }
    
    addFrame() {
        const newFrame = this.createEmptyFrame();
        this.frames.push(newFrame);
        this.currentFrame = this.frames.length - 1;
        this.draw();
    }
    
    deleteFrame(index) {
        if (this.frames.length > 1) {
            this.frames.splice(index, 1);
            if (this.currentFrame >= this.frames.length) {
                this.currentFrame = this.frames.length - 1;
            }
            this.draw();
        }
    }
    
    selectFrame(index) {
        if (index >= 0 && index < this.frames.length) {
            this.currentFrame = index;
            this.draw();
        }
    }
    
    nextFrame() {
        this.currentFrame = (this.currentFrame + 1) % this.frames.length;
        this.draw();
    }
    
    prevFrame() {
        this.currentFrame = (this.currentFrame - 1 + this.frames.length) % this.frames.length;
        this.draw();
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                const px = x * this.zoom;
                const py = y * this.zoom;
                
                this.ctx.fillStyle = '#2a2e38';
                this.ctx.fillRect(px, py, this.zoom, this.zoom);
                
                this.ctx.strokeStyle = '#3a3f4a';
                this.ctx.lineWidth = 1;
                this.ctx.strokeRect(px, py, this.zoom, this.zoom);
                
                const color = this.frames[this.currentFrame][y][x];
                if (color) {
                    this.ctx.fillStyle = color;
                    this.ctx.fillRect(px, py, this.zoom, this.zoom);
                }
            }
        }
    }
    
    flipHorizontal() {
        this.saveState();
        const newFrame = this.createEmptyFrame();
        
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                newFrame[y][this.gridSize - 1 - x] = this.frames[this.currentFrame][y][x];
            }
        }
        
        this.frames[this.currentFrame] = newFrame;
        this.draw();
    }
    
    flipVertical() {
        this.saveState();
        const newFrame = this.createEmptyFrame();
        
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                newFrame[this.gridSize - 1 - y][x] = this.frames[this.currentFrame][y][x];
            }
        }
        
        this.frames[this.currentFrame] = newFrame;
        this.draw();
    }
    
    getData() {
        return this.frames[this.currentFrame].map(row => [...row]);
    }
    
    setData(data) {
        this.frames[this.currentFrame] = data.map(row => [...row]);
        this.draw();
    }
    
    exportToImage(size = 64) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = size;
        tempCanvas.height = size;
        const tempCtx = tempCanvas.getContext('2d');
        
        const pixelSize = size / this.gridSize;
        const data = this.frames[this.currentFrame];
        
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                if (data[y][x]) {
                    tempCtx.fillStyle = data[y][x];
                    tempCtx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
                }
            }
        }
        
        return tempCanvas;
    }
    
    floodFill(startX, startY, newColor) {
        const targetColor = this.getPixel(startX, startY);
        if (targetColor === newColor) return;
        
        this.saveState();
        
        const stack = [[startX, startY]];
        const visited = new Set();
        
        while (stack.length > 0) {
            const [x, y] = stack.pop();
            const key = `${x},${y}`;
            
            if (visited.has(key)) continue;
            if (x < 0 || x >= this.gridSize || y < 0 || y >= this.gridSize) continue;
            if (this.frames[this.currentFrame][y][x] !== targetColor) continue;
            
            visited.add(key);
            this.frames[this.currentFrame][y][x] = newColor;
            
            stack.push([x + 1, y]);
            stack.push([x - 1, y]);
            stack.push([x, y + 1]);
            stack.push([x, y - 1]);
        }
        
        this.draw();
    }
    
    drawLine(x0, y0, x1, y1, color) {
        const dx = Math.abs(x1 - x0);
        const dy = Math.abs(y1 - y0);
        const sx = x0 < x1 ? 1 : -1;
        const sy = y0 < y1 ? 1 : -1;
        let err = dx - dy;
        
        while (true) {
            this.setPixel(x0, y0, color);
            
            if (x0 === x1 && y0 === y1) break;
            
            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                x0 += sx;
            }
            if (e2 < dx) {
                err += dx;
                y0 += sy;
            }
        }
    }
    
    drawRect(x0, y0, x1, y1, color) {
        const minX = Math.min(x0, x1);
        const maxX = Math.max(x0, x1);
        const minY = Math.min(y0, y1);
        const maxY = Math.max(y0, y1);
        
        for (let x = minX; x <= maxX; x++) {
            this.setPixel(x, minY, color);
            this.setPixel(x, maxY, color);
        }
        
        for (let y = minY; y <= maxY; y++) {
            this.setPixel(minX, y, color);
            this.setPixel(maxX, y, color);
        }
    }
    
    drawCircle(cx, cy, radius, color) {
        let x = radius;
        let y = 0;
        let err = 0;
        
        while (x >= y) {
            this.setPixel(cx + x, cy + y, color);
            this.setPixel(cx + y, cy + x, color);
            this.setPixel(cx - y, cy + x, color);
            this.setPixel(cx - x, cy + y, color);
            this.setPixel(cx - x, cy - y, color);
            this.setPixel(cx - y, cy - x, color);
            this.setPixel(cx + y, cy - x, color);
            this.setPixel(cx + x, cy - y, color);
            
            if (err <= 0) {
                y += 1;
                err += 2 * y + 1;
            }
            if (err > 0) {
                x -= 1;
                err -= 2 * x + 1;
            }
        }
    }
}
