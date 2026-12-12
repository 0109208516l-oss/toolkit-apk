const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const finalScoreEl = document.getElementById('final-score');
const overlay = document.getElementById('overlay');
const startUI = document.getElementById('start-ui');
const gameoverUI = document.getElementById('gameover-ui');

// Game Constants
const GRID_SIZE = 20;
let TILE_COUNT;
let snake = [];
let food = { x: 5, y: 5 };
let dx = 0;
let dy = 0;
let nextDx = 0;
let nextDy = 0;
let score = 0;
let highScore = 0;
let gameInterval = null;
let lastUpdateTime = 0;
const GAME_SPEED = 150; // ms

// Initialize Canvas Size
function resize() {
    const size = Math.min(window.innerWidth - 40, 400);
    canvas.width = size;
    canvas.height = size;
    TILE_COUNT = Math.floor(canvas.width / GRID_SIZE);
}

// Load High Score
try {
    highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
    highScoreEl.textContent = highScore;
} catch (e) {
    highScore = 0;
}

function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 10, y: 11 },
        { x: 10, y: 12 }
    ];
    dx = 0;
    dy = -1;
    nextDx = 0;
    nextDy = -1;
    score = 0;
    scoreEl.textContent = score;
    spawnFood();
}

function spawnFood() {
    food = {
        x: Math.floor(Math.random() * TILE_COUNT),
        y: Math.floor(Math.random() * TILE_COUNT)
    };
    // Don't spawn food on snake
    if (snake.some(segment => segment.x === food.x && segment.y === food.y)) {
        spawnFood();
    }
}

function update(timestamp) {
    if (!lastUpdateTime) lastUpdateTime = timestamp;
    const delta = timestamp - lastUpdateTime;

    if (delta > GAME_SPEED) {
        lastUpdateTime = timestamp;
        
        dx = nextDx;
        dy = nextDy;

        const head = { x: snake[0].x + dx, y: snake[0].y + dy };

        // Collision check (walls)
        if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
            return gameOver();
        }

        // Collision check (self)
        if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            return gameOver();
        }

        snake.unshift(head);

        // Food check
        if (head.x === food.x && head.y === food.y) {
            score += 10;
            scoreEl.textContent = score;
            if (score > highScore) {
                highScore = score;
                highScoreEl.textContent = highScore;
                try { localStorage.setItem('snakeHighScore', highScore); } catch(e){}
            }
            spawnFood();
        } else {
            snake.pop();
        }
    }

    draw();
    gameInterval = requestAnimationFrame(update);
}

function draw() {
    // Clear
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Food
    ctx.fillStyle = '#ff4444';
    ctx.beginPath();
    ctx.arc(
        (food.x * GRID_SIZE) + GRID_SIZE/2,
        (food.y * GRID_SIZE) + GRID_SIZE/2,
        GRID_SIZE/2 - 2,
        0, Math.PI * 2
    );
    ctx.fill();

    // Draw Snake
    snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? '#4CAF50' : '#388E3C';
        ctx.fillRect(
            segment.x * GRID_SIZE + 1,
            segment.y * GRID_SIZE + 1,
            GRID_SIZE - 2,
            GRID_SIZE - 2
        );
    });
}

function gameOver() {
    cancelAnimationFrame(gameInterval);
    gameInterval = null;
    finalScoreEl.textContent = score;
    overlay.classList.remove('hidden');
    startUI.classList.add('hidden');
    gameoverUI.classList.remove('hidden');
}

function startGame() {
    overlay.classList.add('hidden');
    initGame();
    lastUpdateTime = 0;
    gameInterval = requestAnimationFrame(update);
}

function resetToMenu() {
    cancelAnimationFrame(gameInterval);
    gameInterval = null;
    overlay.classList.remove('hidden');
    startUI.classList.remove('hidden');
    gameoverUI.classList.add('hidden');
    score = 0;
    scoreEl.textContent = "0";
    draw(); // Clear screen
}

// Input Handling
function setDir(x, y) {
    if (x !== 0 && dx !== 0) return; // Prevent 180 horizontal
    if (y !== 0 && dy !== 0) return; // Prevent 180 vertical
    nextDx = x;
    nextDy = y;
}

document.getElementById('btn-up').onclick = () => setDir(0, -1);
document.getElementById('btn-down').onclick = () => setDir(0, 1);
document.getElementById('btn-left').onclick = () => setDir(-1, 0);
document.getElementById('btn-right').onclick = () => setDir(1, 0);

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') setDir(0, -1);
    if (e.key === 'ArrowDown') setDir(0, 1);
    if (e.key === 'ArrowLeft') setDir(-1, 0);
    if (e.key === 'ArrowRight') setDir(1, 0);
});

document.getElementById('start-button').onclick = startGame;
document.getElementById('restart-button').onclick = resetToMenu;

// Init
window.addEventListener('resize', resize);
resize();
draw();