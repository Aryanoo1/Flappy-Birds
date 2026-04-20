class Particle {
    constructor(x, y, isExplosion = false) {
        this.x = x;
        this.y = y;
        this.isExplosion = isExplosion;
        
        if (isExplosion) {
            this.vx = (Math.random() - 0.5) * 10;
            this.vy = (Math.random() - 0.5) * 10;
            this.life = 1.0;
            this.decay = Math.random() * 0.02 + 0.02;
            this.color = Math.random() > 0.5 ? '#0ff' : '#f0f';
            this.size = Math.random() * 4 + 2;
        } else {
            // Trail particle
            this.vx = -2 - Math.random();
            this.vy = (Math.random() - 0.5) * 1;
            this.life = 1.0;
            this.decay = Math.random() * 0.05 + 0.05;
            this.color = '#0ff';
            this.size = Math.random() * 3 + 1;
        }
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    addTrail(x, y) {
        if (Math.random() > 0.5) {
            this.particles.push(new Particle(x, y, false));
        }
    }

    addExplosion(x, y) {
        for (let i = 0; i < 30; i++) {
            this.particles.push(new Particle(x, y, true));
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
    }
    
    reset() {
        this.particles = [];
    }
}
