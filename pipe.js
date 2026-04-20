class Pipe {
    constructor(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.width = 60;
        this.x = canvasWidth;
        this.speed = 3;
        
        // Gap configuration
        this.gap = 160;
        const minHeight = 50;
        const maxHeight = canvasHeight - this.gap - minHeight;
        
        this.topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
        this.bottomHeight = canvasHeight - this.topHeight - this.gap;
        
        this.passed = false;
        this.color = '#f0f';
    }

    update() {
        this.x -= this.speed;
    }

    draw(ctx) {
        ctx.save();
        
        ctx.fillStyle = 'rgba(255, 0, 255, 0.1)';
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;

        // Top pipe
        ctx.fillRect(this.x, 0, this.width, this.topHeight);
        ctx.strokeRect(this.x, 0, this.width, this.topHeight);
        
        // Top pipe cap
        ctx.fillRect(this.x - 5, this.topHeight - 20, this.width + 10, 20);
        ctx.strokeRect(this.x - 5, this.topHeight - 20, this.width + 10, 20);

        // Bottom pipe
        ctx.fillRect(this.x, this.canvasHeight - this.bottomHeight, this.width, this.bottomHeight);
        ctx.strokeRect(this.x, this.canvasHeight - this.bottomHeight, this.width, this.bottomHeight);
        
        // Bottom pipe cap
        ctx.fillRect(this.x - 5, this.canvasHeight - this.bottomHeight, this.width + 10, 20);
        ctx.strokeRect(this.x - 5, this.canvasHeight - this.bottomHeight, this.width + 10, 20);

        ctx.restore();
    }

    isOffScreen() {
        return this.x + this.width < 0;
    }

    getBounds() {
        return [
            // Top pipe bounds
            { x: this.x, y: 0, width: this.width, height: this.topHeight },
            // Bottom pipe bounds
            { x: this.x, y: this.canvasHeight - this.bottomHeight, width: this.width, height: this.bottomHeight }
        ];
    }
}
