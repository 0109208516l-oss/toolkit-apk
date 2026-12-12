// Game Constants and Setup
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const GRID_SIZE = 20;
const TILE_COUNT = 20;
const CANVAS_SIZE = 400;

// UI Elements
const currentScoreEl = document.getElementById('current-score');
const highScoreEl = document.getElementById('high-score');
const modalOverlay = document.getElementById('modal-overlay');
const finalScoreEl = document.getElementById('final-score');
const newRecordTag = document.getElementById('new-record-tag');
const restartBtn = document.getElementById('restart-btn');

// Game State Variables
let snake = [];
let food = { x: 0, y: 0 };
let dx = 1;
let dy = 0;
let nextDx = 1;
let nextDy = 0;
let score = 0;
let highScore = 0;
let gameInterval = null;
let isGameOver = false;
let speed = 120;

// Web Audio API Synth Sounds
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playTone(freq, type, duration) {
  if (!audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function soundEat() {
  playTone(600, 'sine', 0.1);
}

function soundGameOver() {
  playTone(180, 'sawtooth', 0.4);
}

// LocalStorage High Score Management
function loadHighScore() {
  try {
    const saved = localStorage.getItem('snake_high_score');
    if (saved !== null) {
      highScore = parseInt(saved, 10) || 0;
    }
  } catch (e) {
    highScore = 0;
  }
  highScoreEl.textContent = highScore;
}

function saveHighScore(newScore) {
  if (newScore > highScore) {
    highScore = newScore;
    highScoreEl.textContent = highScore;
    try {
      localStorage.setItem('snake_high_score', highScore);
    } catch (e) {}
    return true;
  }
  return false;
}

// Snake Logic
function resetGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  dx = 1;
  dy = 0;
  nextDx = 1;
  nextDy = 0;
  score = 0;
  speed = 120;
  isGameOver = false;
  currentScoreEl.textContent = score;
  modalOverlay.classList.add('hidden');
  newRecordTag.classList.add('hidden');
  spawnFood();
  
  if (gameInterval) clearInterval(gameInterval);
  gameInterval = setInterval(gameStep, speed);
}

function spawnFood() {
  let valid = false;
  while (!valid) {
    food.x = Math.floor(Math.random() * TILE_COUNT);
    food.y = Math.floor(Math.random() * TILE_COUNT);
    valid = !snake.some(segment => segment.x === food.x && segment.y === food.y);
  }
}

function gameStep() {
  if (isGameOver) return;

  dx = nextDx;
  dy = nextDy;

  const head = { x: snake[0].x + dx, y: snake[0].y + dy };

  // Collision with Walls
  if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
    triggerGameOver();
    return;
  }

  // Collision with Self
  for (let i = 0; i < snake.length; i++) {
    if (snake[i].x === head.x && snake[i].y === head.y) {
      triggerGameOver();
      return;
    }
  }

  snake.unshift(head);

  // Check Food Collision
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    currentScoreEl.textContent = score;
    soundEat();
    spawnFood();
    // Speed up slightly
    if (speed > 60) {
      speed -= 2;
      clearInterval(gameInterval);
      gameInterval = setInterval(gameStep, speed);
    }
  } else {
    snake.pop();
  }

  render();
}

function triggerGameOver() {
  isGameOver = true;
  clearInterval(gameInterval);
  soundGameOver();

  const isNewRecord = saveHighScore(score);
  finalScoreEl.textContent = score;
  
  if (isNewRecord && score > 0) {
    newRecordTag.classList.remove('hidden');
  }

  modalOverlay.classList.remove('hidden');
}

// Render Canvas
function render() {
  // Clear background
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // Draw Grid Lines (Subtle)
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1;
  for (let i = 0; i < CANVAS_SIZE; i += GRID_SIZE) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, CANVAS_SIZE);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(CANVAS_SIZE, i);
    ctx.stroke();
  }

  // Draw Food
  ctx.fillStyle = '#ef4444';
  ctx.shadowColor = '#ef4444';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(
    food.x * GRID_SIZE + GRID_SIZE / 2,
    food.y * GRID_SIZE + GRID_SIZE / 2,
    GRID_SIZE / 2 - 2,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.shadowBlur = 0; // Reset shadow

  // Draw Snake
  snake.forEach((segment, index) => {
    if (index === 0) {
      // Snake Head
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(segment.x * GRID_SIZE, segment.y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
      
      // Draw Eyes
      ctx.fillStyle = '#0f172a';
      const eyeOffset = 5;
      const eyeSize = 3;
      if (dx === 1) { // Right
        ctx.fillRect(segment.x * GRID_SIZE + 13, segment.y * GRID_SIZE + eyeOffset, eyeSize, eyeSize);
        ctx.fillRect(segment.x * GRID_SIZE + 13, segment.y * GRID_SIZE + 20 - eyeOffset - eyeSize, eyeSize, eyeSize);
      } else if (dx === -1) { // Left
        ctx.fillRect(segment.x * GRID_SIZE + 4, segment.y * GRID_SIZE + eyeOffset, eyeSize, eyeSize);
        ctx.fillRect(segment.x * GRID_SIZE + 4, segment.y * GRID_SIZE + 20 - eyeOffset - eyeSize, eyeSize, eyeSize);
      } else if (dy === -1) { // Up
        ctx.fillRect(segment.x * GRID_SIZE + eyeOffset, segment.y * GRID_SIZE + 4, eyeSize, eyeSize);
        ctx.fillRect(segment.x * GRID_SIZE + 20 - eyeOffset - eyeSize, segment.y * GRID_SIZE + 4, eyeSize, eyeSize);
      } else if (dy === 1) { // Down
        ctx.fillRect(segment.x * GRID_SIZE + eyeOffset, segment.y * GRID_SIZE + 13, eyeSize, eyeSize);
        ctx.fillRect(segment.x * GRID_SIZE + 20 - eyeOffset - eyeSize, segment.y * GRID_SIZE + 13, eyeSize, eyeSize);
      }
    } else {
      // Snake Body
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(segment.x * GRID_SIZE + 1, segment.y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2);
    }
  });
}

// Direction Control Handler
function setDirection(newDx, newDy) {
  initAudio();
  // Prevent 180-degree reverse turns
  if (newDx === -dx && newDx !== 0) return;
  if (newDy === -dy && newDy !== 0) return;
  nextDx = newDx;
  nextDy = newDy;
}

// Event Listeners for Controls
document.getElementById('btn-up').addEventListener('click', () => setDirection(0, -1));
document.getElementById('btn-down').addEventListener('click', () => setDirection(0, 1));
document.getElementById('btn-left').addEventListener('click', () => setDirection(-1, 0));
document.getElementById('btn-right').addEventListener('click', () => setDirection(1, 0));

restartBtn.addEventListener('click', () => {
  initAudio();
  resetGame();
});

// Keyboard Navigation
window.addEventListener('keydown', (e) => {
  initAudio();
  switch (e.key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      setDirection(0, -1);
      break;
    case 'ArrowDown':
    case 's':
    case 'S':
      setDirection(0, 1);
      break;
    case 'ArrowLeft':
    case 'a':
    case 'A':
      setDirection(-1, 0);
      break;
    case 'ArrowRight':
    case 'd':
    case 'D':
      setDirection(1, 0);
      break;
  }
});

// Touch Swipe Control on Canvas
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
  initAudio();
  touchStartX = e.changedTouches[0].clientX;
  touchStartY = e.changedTouches[0].clientY;
}, { passive: true });

canvas.addEventListener('touchend', (e) => {
  const touchEndX = e.changedTouches[0].clientX;
  const touchEndY = e.changedTouches[0].clientY;
  
  const diffX = touchEndX - touchStartX;
  const diffY = touchEndY - touchStartY;
  
  if (Math.abs(diffX) > Math.abs(diffY)) {
    if (Math.abs(diffX) > 20) {
      if (diffX > 0) setDirection(1, 0); // Right
      else setDirection(-1, 0); // Left
    }
  } else {
    if (Math.abs(diffY) > 20) {
      if (diffY > 0) setDirection(0, 1); // Down
      else setDirection(0, -1); // Up
    }
  }
}, { passive: true });

// Initialization
loadHighScore();
resetGame();
