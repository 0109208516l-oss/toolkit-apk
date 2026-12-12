const GRID_SIZE = 15;
const CANVAS_SIZE = 300;
const CELL_SIZE = CANVAS_SIZE / GRID_SIZE;

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const finalScoreEl = document.getElementById('final-score');
const newRecordMsg = document.getElementById('new-record-msg');

const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');

const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

const btnUp = document.getElementById('btn-up');
const btnDown = document.getElementById('btn-down');
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');

let snake = [];
let dir = { x: 1, y: 0 };
let nextDir = { x: 1, y: 0 };
let food = { x: 0, y: 0 };
let score = 0;
let gameInterval = null;
let gameState = 'START';

function safePlaySound(type) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const audioCtx = new AudioCtx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'eat') {
      osc.frequency.setValueAtTime(300, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } else if (type === 'over') {
      osc.frequency.setValueAtTime(220, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    }
  } catch (e) {}
}

function safeVibrate() {
  try {
    if (navigator.vibrate) {
      navigator.vibrate(40);
    }
  } catch (e) {}
}

function getHighScore() {
  try {
    return parseInt(localStorage.getItem('snake_high_score') || '0', 10);
  } catch (e) {
    return 0;
  }
}

function saveHighScore(val) {
  try {
    localStorage.setItem('snake_high_score', val.toString());
  } catch (e) {}
}

function spawnFood() {
  let valid = false;
  while (!valid) {
    food.x = Math.floor(Math.random() * GRID_SIZE);
    food.y = Math.floor(Math.random() * GRID_SIZE);
    valid = !snake.some(segment => segment.x === food.x && segment.y === food.y);
  }
}

function setDirection(dx, dy) {
  if (gameState !== 'PLAYING') return;
  if (snake.length > 1 && dir.x === -dx && dir.y === -dy) return;
  nextDir = { x: dx, y: dy };
}

function draw() {
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1;
  for (let i = 0; i <= CANVAS_SIZE; i += CELL_SIZE) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, CANVAS_SIZE);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(CANVAS_SIZE, i);
    ctx.stroke();
  }

  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  const fx = food.x * CELL_SIZE + CELL_SIZE / 2;
  const fy = food.y * CELL_SIZE + CELL_SIZE / 2;
  ctx.arc(fx, fy, CELL_SIZE / 2 - 2, 0, Math.PI * 2);
  ctx.fill();

  snake.forEach((segment, index) => {
    if (index === 0) {
      ctx.fillStyle = '#4ade80';
    } else {
      ctx.fillStyle = '#22c55e';
    }
    ctx.beginPath();
    ctx.roundRect(
      segment.x * CELL_SIZE + 1,
      segment.y * CELL_SIZE + 1,
      CELL_SIZE - 2,
      CELL_SIZE - 2,
      index === 0 ? 6 : 4
    );
    ctx.fill();
  });
}

function gameStep() {
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
    handleGameOver();
    return;
  }

  for (let i = 0; i < snake.length; i++) {
    if (snake[i].x === head.x && snake[i].y === head.y) {
      handleGameOver();
      return;
    }
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    safePlaySound('eat');
    safeVibrate();
    spawnFood();
  } else {
    snake.pop();
  }

  draw();
}

function handleGameOver() {
  if (gameInterval) {
    clearInterval(gameInterval);
    gameInterval = null;
  }
  gameState = 'GAMEOVER';
  safePlaySound('over');
  safeVibrate();

  finalScoreEl.textContent = score;
  const currentHigh = getHighScore();
  if (score > currentHigh) {
    saveHighScore(score);
    highScoreEl.textContent = score;
    newRecordMsg.classList.remove('hidden');
  } else {
    newRecordMsg.classList.add('hidden');
  }

  gameOverScreen.classList.remove('hidden');
}

function resetAndStartGame() {
  if (gameInterval) {
    clearInterval(gameInterval);
    gameInterval = null;
  }

  score = 0;
  scoreEl.textContent = '0';
  snake = [
    { x: 5, y: 7 },
    { x: 4, y: 7 },
    { x: 3, y: 7 }
  ];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };

  startScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  newRecordMsg.classList.add('hidden');

  spawnFood();
  draw();

  gameState = 'PLAYING';
  gameInterval = setInterval(gameStep, 130);
}

function init() {
  highScoreEl.textContent = getHighScore();
  snake = [
    { x: 5, y: 7 },
    { x: 4, y: 7 },
    { x: 3, y: 7 }
  ];
  food = { x: 10, y: 7 };
  draw();
}

startBtn.addEventListener('click', resetAndStartGame);
restartBtn.addEventListener('click', resetAndStartGame);

btnUp.addEventListener('click', () => setDirection(0, -1));
btnDown.addEventListener('click', () => setDirection(0, 1));
btnLeft.addEventListener('click', () => setDirection(-1, 0));
btnRight.addEventListener('click', () => setDirection(1, 0));

window.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      setDirection(0, -1);
      e.preventDefault();
      break;
    case 'ArrowDown':
    case 's':
    case 'S':
      setDirection(0, 1);
      e.preventDefault();
      break;
    case 'ArrowLeft':
    case 'a':
    case 'A':
      setDirection(-1, 0);
      e.preventDefault();
      break;
    case 'ArrowRight':
    case 'd':
    case 'D':
      setDirection(1, 0);
      e.preventDefault();
      break;
  }
});

let touchStartX = 0;
let touchStartY = 0;
canvas.addEventListener('touchstart', (e) => {
  if (e.touches && e.touches[0]) {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }
}, { passive: true });

canvas.addEventListener('touchend', (e) => {
  if (!e.changedTouches || !e.changedTouches[0]) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > Math.abs(dy)) {
    if (Math.abs(dx) > 20) {
      if (dx > 0) setDirection(1, 0);
      else setDirection(-1, 0);
    }
  } else {
    if (Math.abs(dy) > 20) {
      if (dy > 0) setDirection(0, 1);
      else setDirection(0, -1);
    }
  }
}, { passive: true });

init();