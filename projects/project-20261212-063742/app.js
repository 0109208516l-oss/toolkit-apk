const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const resultScreen = document.getElementById('result-screen');

const startBtn = document.getElementById('start-btn');
const resetGameBtn = document.getElementById('reset-game-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const backHomeBtn = document.getElementById('back-home-btn');

const cells = document.querySelectorAll('.cell');
const currentPlayerName = document.getElementById('current-player-name');
const resultMessage = document.getElementById('result-message');
const scoreXEl = document.getElementById('score-x');
const scoreOEl = document.getElementById('score-o');

let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let isGameActive = false;
let scores = { X: 0, O: 0 };

const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// Load scores
try {
    const savedScores = localStorage.getItem('tictactoe_scores');
    if (savedScores) {
        scores = JSON.parse(savedScores);
        updateScoreDisplay();
    }
} catch (e) {}

function updateScoreDisplay() {
    scoreXEl.textContent = scores.X;
    scoreOEl.textContent = scores.O;
}

function showScreen(screen) {
    startScreen.classList.add('hidden');
    gameScreen.classList.add('hidden');
    resultScreen.classList.add('hidden');
    screen.classList.remove('hidden');
}

function initGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    isGameActive = true;
    currentPlayerName.textContent = currentPlayer;
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o');
    });
    showScreen(gameScreen);
}

function handleCellClick(e) {
    const index = e.target.getAttribute('data-index');

    if (board[index] !== '' || !isGameActive) return;

    board[index] = currentPlayer;
    e.target.textContent = currentPlayer;
    e.target.classList.add(currentPlayer.toLowerCase());

    if (checkWin()) {
        endGame(false);
    } else if (board.every(cell => cell !== '')) {
        endGame(true);
    } else {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        currentPlayerName.textContent = currentPlayer;
    }
}

function checkWin() {
    return winPatterns.some(pattern => {
        return pattern.every(index => board[index] === currentPlayer);
    });
}

function endGame(draw) {
    isGameActive = false;
    if (draw) {
        resultMessage.textContent = 'تعادل!';
    } else {
        resultMessage.textContent = `فاز اللاعب ${currentPlayer}!`;
        scores[currentPlayer]++;
        updateScoreDisplay();
        try {
            localStorage.setItem('tictactoe_scores', JSON.stringify(scores));
        } catch (e) {}
    }
    showScreen(resultScreen);
}

function resetAll() {
    isGameActive = false;
    board = ['', '', '', '', '', '', '', '', ''];
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o');
    });
    showScreen(startScreen);
}

startBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', initGame);

resetGameBtn.addEventListener('click', resetAll);
backHomeBtn.addEventListener('click', resetAll);

cells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
});