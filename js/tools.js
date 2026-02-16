class ToolManager {
    constructor(canvas, spriteCanvas) {
        this.canvas = canvas;
        this.spriteCanvas = spriteCanvas;
        this.currentTool = 'pencil';
        this.brushSize = 1;
        this.currentColor = '#000000';
        this.isDrawing = false;
        this.isErasing = false;
        this.lastX = -1;
        this.lastY = -1;
        
        this.lineStart = null;
        this.rectStart = null;
        this.circleStart = null;
        
        this.setupEvents();
    }
    
    setTool(tool) {
        this.currentTool = tool;
    }
    
    setColor(color) {
        this.currentColor = color;
    }
    
    setBrushSize(size) {
        this.brushSize = size;
    }
    
    getPixelCoords(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        
        const x = Math.floor(((e.clientX - rect.left) * scaleX) / this.spriteCanvas.zoom);
        const y = Math.floor(((e.clientY - rect.top) * scaleY) / this.spriteCanvas.zoom);
        
        return { x, y };
    }
    
    paintPixel(x, y, color, erase = false) {
        for (let dy = 0; dy < this.brushSize; dy++) {
            for (let dx = 0; dx < this.brushSize; dx++) {
                const px = x + dx;
                const py = y + dy;
                this.spriteCanvas.setPixel(px, py, erase ? null : color);
            }
        }
    }
    
    setupEvents() {
        this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
        this.canvas.addEventListener('mouseleave', (e) => this.onMouseLeave(e));
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    
    onMouseDown(e) {
        if (this.spriteCanvas.isPlaying) return;
        
        const { x, y } = this.getPixelCoords(e);
        
        if (e.button === 2) {
            this.isErasing = true;
            this.spriteCanvas.saveState();
            this.paintPixel(x, y, null, true);
            this.spriteCanvas.draw();
            return;
        }
        
        switch (this.currentTool) {
            case 'pencil':
                this.isDrawing = true;
                this.spriteCanvas.saveState();
                this.paintPixel(x, y, this.currentColor);
                this.spriteCanvas.draw();
                break;
                
            case 'eraser':
                this.isDrawing = true;
                this.spriteCanvas.saveState();
                this.paintPixel(x, y, null, true);
                this.spriteCanvas.draw();
                break;
                
            case 'fill':
                this.spriteCanvas.saveState();
                this.spriteCanvas.floodFill(x, y, this.currentColor);
                break;
                
            case 'eyedropper':
                const color = this.spriteCanvas.getPixel(x, y);
                if (color) {
                    this.currentColor = color;
                    window.app?.setCurrentColor(color);
                }
                break;
                
            case 'line':
                this.lineStart = { x, y };
                break;
                
            case 'rect':
                this.rectStart = { x, y };
                break;
                
            case 'circle':
                this.circleStart = { x, y };
                break;
                
            case 'move':
                break;
        }
        
        this.lastX = x;
        this.lastY = y;
    }
    
    onMouseMove(e) {
        const { x, y } = this.getPixelCoords(e);
        
        document.getElementById('cursor-pos').textContent = `${x}, ${y}`;
        
        if (this.isDrawing && (this.currentTool === 'pencil' || this.currentTool === 'eraser')) {
            if (this.lastX !== -1 && this.lastY !== -1) {
                this.drawLine(this.lastX, this.lastY, x, y, 
                    this.currentTool === 'eraser' ? null : this.currentColor);
            } else {
                this.paintPixel(x, y, 
                    this.currentTool === 'eraser' ? null : this.currentColor,
                    this.currentTool === 'eraser');
            }
            this.spriteCanvas.draw();
        }
        
        this.lastX = x;
        this.lastY = y;
    }
    
    onMouseUp(e) {
        const { x, y } = this.getPixelCoords(e);
        
        if (this.isDrawing) {
            this.isDrawing = false;
        }
        
        if (this.isErasing) {
            this.isErasing = false;
        }
        
        if (this.lineStart) {
            this.spriteCanvas.saveState();
            this.spriteCanvas.drawLine(
                this.lineStart.x, this.lineStart.y,
                x, y, this.currentColor
            );
            this.spriteCanvas.draw();
            this.lineStart = null;
        }
        
        if (this.rectStart) {
            this.spriteCanvas.saveState();
            const x0 = this.rectStart.x;
            const y0 = this.rectStart.y;
            const x1 = x;
            const y1 = y;
            
            this.spriteCanvas.drawRect(x0, y0, x1, y1, this.currentColor);
            this.spriteCanvas.draw();
            this.rectStart = null;
        }
        
        if (this.circleStart) {
            this.spriteCanvas.saveState();
            const radius = Math.max(
                Math.abs(x - this.circleStart.x),
                Math.abs(y - this.circleStart.y)
            );
            this.spriteCanvas.drawCircle(
                this.circleStart.x,
                this.circleStart.y,
                radius,
                this.currentColor
            );
            this.spriteCanvas.draw();
            this.circleStart = null;
        }
        
        this.lastX = -1;
        this.lastY = -1;
    }
    
    onMouseLeave() {
        this.isDrawing = false;
        this.isErasing = false;
        this.lastX = -1;
        this.lastY = -1;
    }
    
    drawLine(x0, y0, x1, y1, color) {
        const dx = Math.abs(x1 - x0);
        const dy = Math.abs(y1 - y0);
        const sx = x0 < x1 ? 1 : -1;
        const sy = y0 < y1 ? 1 : -1;
        let err = dx - dy;
        
        while (true) {
            this.paintPixel(x0, y0, color);
            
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
}
