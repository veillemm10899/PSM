class App {
    constructor() {
        this.spriteCanvas = null;
        this.toolManager = null;
        this.exportManager = new ExportManager();
        
        this.currentColor = '#000000';
        this.palette = [...COLORS];
        
        this.init();
    }
    
    init() {
        this.spriteCanvas = new SpriteCanvas('main-canvas', CONFIG.GRID_SIZE, CONFIG.DEFAULT_ZOOM);
        this.toolManager = new ToolManager(this.spriteCanvas.canvas, this.spriteCanvas);
        
        this.exportManager.setSpriteCanvas(this.spriteCanvas);
        
        this.setupUI();
        this.setupKeyboardShortcuts();
        
        this.spriteCanvas.draw();
        this.updateZoomDisplay();
        this.renderFrames();
    }
    
    setupUI() {
        this.setupToolbar();
        this.setupPalette();
        this.setupRightPanel();
        this.setupLeftPanel();
    }
    
    setupToolbar() {
        document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
            btn.addEventListener('click', () => {
                const tool = btn.dataset.tool;
                this.toolManager.setTool(tool);
                
                document.querySelectorAll('.tool-btn[data-tool]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
        
        document.getElementById('color-picker').addEventListener('input', (e) => {
            this.setCurrentColor(e.target.value);
        });
        
        document.getElementById('brush-size').addEventListener('input', (e) => {
            const size = parseInt(e.target.value);
            this.toolManager.setBrushSize(size);
            document.getElementById('brush-size-display').textContent = size;
        });
        
        document.getElementById('zoom-in').addEventListener('click', () => {
            const newZoom = Math.min(this.spriteCanvas.zoom + 2, CONFIG.MAX_ZOOM);
            this.spriteCanvas.zoom = newZoom;
            this.spriteCanvas.canvas.width = this.spriteCanvas.gridSize * newZoom;
            this.spriteCanvas.canvas.height = this.spriteCanvas.gridSize * newZoom;
            this.spriteCanvas.draw();
            this.updateZoomDisplay();
        });
        
        document.getElementById('zoom-out').addEventListener('click', () => {
            const newZoom = Math.max(this.spriteCanvas.zoom - 2, CONFIG.MIN_ZOOM);
            this.spriteCanvas.zoom = newZoom;
            this.spriteCanvas.canvas.width = this.spriteCanvas.gridSize * newZoom;
            this.spriteCanvas.canvas.height = this.spriteCanvas.gridSize * newZoom;
            this.spriteCanvas.draw();
            this.updateZoomDisplay();
        });
        
        document.getElementById('color-picker').addEventListener('input', (e) => {
            this.setCurrentColor(e.target.value);
        });
        
        document.getElementById('color-picker').addEventListener('click', (e) => {
            e.stopPropagation();
        });
        
        document.querySelector('.color-preview').addEventListener('click', () => {
            document.getElementById('color-picker').click();
        });
        
        document.querySelector('.color-preview').addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.toolManager.setColor(null);
            document.getElementById('current-color-preview').style.background = 'transparent';
        });
    }
    
    setupPalette(checkStorage = true) {
        const paletteGrid = document.getElementById('palette-grid');
        paletteGrid.innerHTML = '';
        
        this.palette.forEach((color, index) => {
            const swatch = document.createElement('div');
            swatch.className = 'palette-swatch' + (index === 0 ? ' selected' : '');
            swatch.style.backgroundColor = color;
            swatch.addEventListener('click', () => this.selectPaletteColor(color, swatch));
            paletteGrid.appendChild(swatch);
        });
        
        document.getElementById('add-color-btn').addEventListener('click', () => {
            const color = document.getElementById('color-picker').value;
            this.addPaletteColor(color);
        });
        
        document.getElementById('save-palette-btn').addEventListener('click', () => {
            localStorage.setItem('psm-palette', JSON.stringify(this.palette));
            alert('Palette saved!');
        });
        
        if (checkStorage) {
            const savedPalette = localStorage.getItem('psm-palette');
            if (savedPalette) {
                try {
                    this.palette = JSON.parse(savedPalette);
                    this.setupPalette(false);
                } catch (e) {}
            }
        }
    }
    
    selectPaletteColor(color, swatch) {
        this.setCurrentColor(color);
        
        document.querySelectorAll('.palette-swatch').forEach(s => s.classList.remove('selected'));
        swatch.classList.add('selected');
    }
    
    addPaletteColor(color) {
        if (!this.palette.includes(color)) {
            this.palette.push(color);
            this.setupPalette(false);
        }
    }
    
    setCurrentColor(color) {
        this.currentColor = color;
        this.toolManager.setColor(color);
        
        document.getElementById('current-color-preview').style.background = color || 'transparent';
        document.getElementById('color-picker').value = color || '#000000';
    }
    
    setupRightPanel() {
        document.getElementById('clear-btn').addEventListener('click', () => {
            this.spriteCanvas.clear();
            this.renderFrames();
        });
        
        document.getElementById('flip-h-btn').addEventListener('click', () => {
            this.spriteCanvas.flipHorizontal();
        });
        
        document.getElementById('flip-v-btn').addEventListener('click', () => {
            this.spriteCanvas.flipVertical();
        });
        
        document.getElementById('export-frames-btn').addEventListener('click', () => {
            this.exportManager.downloadCurrentFrames();
        });
        
        document.getElementById('export-jpg-btn').addEventListener('click', () => {
            this.exportManager.downloadCurrentFramesJPG();
        });
    }
    
    setupLeftPanel() {
        document.getElementById('add-frame-btn').addEventListener('click', () => {
            this.addFrame();
        });
        
        document.getElementById('play-btn').addEventListener('click', () => {
            this.togglePlay();
        });
        
        document.getElementById('stop-btn').addEventListener('click', () => {
            this.stopAnimation();
        });
        
        document.getElementById('fps-slider').addEventListener('input', (e) => {
            const fps = parseInt(e.target.value);
            document.getElementById('fps-display').textContent = fps;
            if (this.spriteCanvas.isPlaying) {
                this.startAnimation(fps);
            }
        });
    }
    
    togglePlay() {
        if (this.spriteCanvas.isPlaying) {
            this.stopAnimation();
        } else {
            this.startAnimation();
        }
    }
    
    startAnimation(fps) {
        const currentFps = fps || parseInt(document.getElementById('fps-slider').value);
        this.spriteCanvas.isPlaying = true;
        this.spriteCanvas.animationInterval = setInterval(() => {
            this.spriteCanvas.nextFrame();
            this.renderFrames();
        }, 1000 / currentFps);
        document.getElementById('play-btn').textContent = '■ Stop';
    }
    
    stopAnimation() {
        this.spriteCanvas.isPlaying = false;
        if (this.spriteCanvas.animationInterval) {
            clearInterval(this.spriteCanvas.animationInterval);
            this.spriteCanvas.animationInterval = null;
        }
        document.getElementById('play-btn').textContent = '▶ Play';
    }
    
    addFrame() {
        if (this.spriteCanvas.isPlaying) this.stopAnimation();
        this.spriteCanvas.addFrame();
        this.renderFrames();
    }
    
    renderFrames() {
        const container = document.getElementById('frame-list');
        const count = this.spriteCanvas.frames.length;
        const current = this.spriteCanvas.currentFrame;
        
        container.innerHTML = '';
        for (let i = 0; i < count; i++) {
            const frame = document.createElement('div');
            frame.className = 'frame' + (i === current ? ' active' : '');
            frame.textContent = i + 1;
            
            if (!this.spriteCanvas.isPlaying) {
                frame.addEventListener('click', () => {
                    this.spriteCanvas.selectFrame(i);
                    this.renderFrames();
                });
                
                frame.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    if (count > 1) {
                        this.spriteCanvas.deleteFrame(i);
                        this.renderFrames();
                    }
                });
            }
            
            container.appendChild(frame);
        }
    }
    
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT') return;
            
            const key = e.key.toLowerCase();
            
            if (KEYBOARD_SHORTCUTS[key]) {
                const tool = KEYBOARD_SHORTCUTS[key];
                this.toolManager.setTool(tool);
                
                document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.tool === tool);
                });
            }
            
            if (e.ctrlKey || e.metaKey) {
                if (key === 'z') {
                    e.preventDefault();
                    if (e.shiftKey) {
                        this.spriteCanvas.redo();
                    } else {
                        this.spriteCanvas.undo();
                    }
                }
            }
        });
    }
    
    updateZoomDisplay() {
        const zoomPercent = Math.round((this.spriteCanvas.zoom / CONFIG.DEFAULT_ZOOM) * 100);
        document.getElementById('zoom-level').textContent = zoomPercent + '%';
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
