class ExportManager {
    constructor() {
        this.spriteCanvas = null;
    }
    
    setSpriteCanvas(canvas) {
        this.spriteCanvas = canvas;
    }
    
    exportCurrentFrames() {
        if (!this.spriteCanvas) return [];
        
        const files = [];
        
        this.spriteCanvas.frames.forEach((frame, i) => {
            const dataUrl = this.pixelsToImage(frame);
            files.push({
                name: `frame_${i + 1}.png`,
                dataUrl: dataUrl
            });
        });
        
        return files;
    }
    
    exportCurrentFramesJPG() {
        if (!this.spriteCanvas) return [];
        
        const files = [];
        
        this.spriteCanvas.frames.forEach((frame, i) => {
            const dataUrl = this.pixelsToImageJPG(frame);
            files.push({
                name: `frame_${i + 1}.jpg`,
                dataUrl: dataUrl
            });
        });
        
        return files;
    }
    
    pixelsToImage(pixels, size = 64) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = size;
        tempCanvas.height = size;
        const tempCtx = tempCanvas.getContext('2d');
        
        const gridSize = pixels.length;
        const pixelSize = size / gridSize;
        
        for (let y = 0; y < gridSize; y++) {
            for (let x = 0; x < gridSize; x++) {
                if (pixels[y][x]) {
                    tempCtx.fillStyle = pixels[y][x];
                    tempCtx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
                }
            }
        }
        
        return tempCanvas.toDataURL('image/png');
    }
    
    pixelsToImageJPG(pixels, size = 64) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = size;
        tempCanvas.height = size;
        const tempCtx = tempCanvas.getContext('2d');
        
        tempCtx.fillStyle = '#ffffff';
        tempCtx.fillRect(0, 0, size, size);
        
        const gridSize = pixels.length;
        const pixelSize = size / gridSize;
        
        for (let y = 0; y < gridSize; y++) {
            for (let x = 0; x < gridSize; x++) {
                if (pixels[y][x]) {
                    tempCtx.fillStyle = pixels[y][x];
                    tempCtx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
                }
            }
        }
        
        return tempCanvas.toDataURL('image/jpeg', 0.9);
    }
    
    downloadFile(dataUrl, filename) {
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    downloadCurrentFrames() {
        const files = this.exportCurrentFrames();
        
        files.forEach(file => {
            this.downloadFile(file.dataUrl, file.name);
        });
        
        if (files.length > 0) {
            alert(`Downloaded ${files.length} PNG frames!`);
        }
    }
    
    downloadCurrentFramesJPG() {
        const files = this.exportCurrentFramesJPG();
        
        files.forEach(file => {
            this.downloadFile(file.dataUrl, file.name);
        });
        
        if (files.length > 0) {
            alert(`Downloaded ${files.length} JPG frames!`);
        }
    }
}
