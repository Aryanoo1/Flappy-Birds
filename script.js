const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const scoreHud = document.getElementById('score-hud');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const finalScoreEl = document.getElementById('final-score');
const bestScoreEl = document.getElementById('best-score');

let width, height;
let bird;
let pipes = [];
let particles;
let score = 0;
let bestScore = localStorage.getItem('neonFlapBestScore') || 0;
let frameCount = 0;
let gameState = 'START'; // START, PLAYING, GAMEOVER
let animationId;

// Initialize
function init() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', startGame);
    
    // Input handling
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            handleInput();
        }
    });
    
    canvas.addEventListener('mousedown', handleInput);
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleInput();
    }, {passive: false});

    particles = new ParticleSystem();
    drawStartScreen();
}

function resizeCanvas() {
    const container = document.getElementById('game-container');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    width = canvas.width;
    height = canvas.height;
}

function startGame() {
    bird = new Bird(width, height);
    pipes = [];
    particles.reset();
    score = 0;
    frameCount = 0;
    gameState = 'PLAYING';
    
    startScreen.classList.remove('active');
    gameOverScreen.classList.remove('active');
    scoreHud.classList.add('visible');
    scoreHud.textContent = score;
    
    if (animationId) cancelAnimationFrame(animationId);
    gameLoop();
}

function handleInput() {
    if (gameState === 'PLAYING') {
        bird.jump();
    } else if (gameState === 'START' || gameState === 'GAMEOVER') {
        // Can optionally start game on any click, but buttons handle this
    }
}

function gameOver() {
    gameState = 'GAMEOVER';
    particles.addExplosion(bird.x, bird.y);
    
    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem('neonFlapBestScore', bestScore);
    }
    
    scoreHud.classList.remove('visible');
    gameOverScreen.classList.add('active');
    finalScoreEl.textContent = score;
    bestScoreEl.textContent = bestScore;
}

function checkCollision(birdBounds, pipeBoundsArray) {
    // Check ground and ceiling
    if (birdBounds.y + birdBounds.radius >= height || birdBounds.y - birdBounds.radius <= 0) {
        return true;
    }
    
    // Check pipes
    for (let rect of pipeBoundsArray) {
        // Find closest point to the circle within the rectangle
        let closestX = Math.max(rect.x, Math.min(birdBounds.centerX, rect.x + rect.width));
        let closestY = Math.max(rect.y, Math.min(birdBounds.centerY, rect.y + rect.height));

        // Calculate distance between circle center and closest point
        let distanceX = birdBounds.centerX - closestX;
        let distanceY = birdBounds.centerY - closestY;

        // If distance is less than circle radius, collision
        let distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);
        if (distanceSquared < (birdBounds.radius * birdBounds.radius)) {
            return true;
        }
    }
    return false;
}

function update() {
    if (gameState !== 'PLAYING') return;

    bird.update();
    particles.addTrail(bird.x - bird.radius, bird.y);
    particles.update();

    // Spawn pipes
    if (frameCount % 100 === 0) {
        pipes.push(new Pipe(width, height));
    }

    for (let i = pipes.length - 1; i >= 0; i--) {
        let p = pipes[i];
        p.update();
        
        // Collision check
        if (checkCollision(bird.getBounds(), p.getBounds())) {
            gameOver();
            return;
        }

        // Score update
        if (!p.passed && bird.x > p.x + p.width) {
            score++;
            scoreHud.textContent = score;
            p.passed = true;
        }

        if (p.isOffScreen()) {
            pipes.splice(i, 1);
        }
    }
    
    frameCount++;
}

function drawBackground() {
    ctx.clearRect(0, 0, width, height);
    
    // Draw some moving stars/grid lines for speed effect
    ctx.save();
    ctx.strokeStyle = 'rgba(138, 43, 226, 0.1)';
    ctx.lineWidth = 1;
    
    let offset = (frameCount * 0.5) % 40;
    for(let i = 0; i < width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i - offset, 0);
        ctx.lineTo(i - offset, height);
        ctx.stroke();
    }
    ctx.restore();
}

function draw() {
    drawBackground();
    
    if (gameState === 'PLAYING' || gameState === 'GAMEOVER') {
        pipes.forEach(p => p.draw(ctx));
        particles.draw(ctx);
        if (gameState === 'PLAYING') {
            bird.draw(ctx);
        }
    }
}

function gameLoop() {
    update();
    draw();
    
    if (gameState === 'PLAYING' || particles.particles.length > 0) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

function drawStartScreen() {
    drawBackground();
    bird = new Bird(width, height);
    bird.draw(ctx);
}

// Start everything
init();
