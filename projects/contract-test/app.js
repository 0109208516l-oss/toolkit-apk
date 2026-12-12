document.addEventListener('DOMContentLoaded', () => {
    const startScreen = document.getElementById('start-screen');
    const gameScreen = document.getElementById('game-screen');
    const resultScreen = document.getElementById('result-screen');
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const cells = document.querySelectorAll('.cell');
    const statusText = document.getElementById('status');
    const resultMessage = document.getElementById('result-message');

    let currentPlayer = 'X';
    let gameState = ["", "", "", "", "", "", "", "", ""];
    let gameActive = false;

    const winningConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    function initGame() {
        gameState = ["", "", "", "", "", "", "", "", ""];
        currentPlayer = 'X';
        gameActive = true;
        statusText.innerText = `دور اللاعب: ${currentPlayer}`;
        cells.forEach(cell => {
            cell.innerText = "";
            cell.classList.remove('x', 'o');
        });
        
        startScreen.classList.add('hidden');
        resultScreen.classList.add('hidden');
        gameScreen.classList.remove('hidden');
    }

    function handleCellClick(e) {
        const clickedCell = e.target;
        const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

        if (gameState[clickedCellIndex] !== "" || !gameActive) return;

        gameState[clickedCellIndex] = currentPlayer;
        clickedCell.innerText = currentPlayer;
        clickedCell.classList.add(currentPlayer.toLowerCase());

        checkResult();
    }

    function checkResult() {
        let roundWon = false;
        for (let i = 0; i < winningConditions.length; i++) {
            const [a, b, c] = winningConditions[i];
            if (gameState[a] && gameState[a] === gameState[b] && gameState[a] === gameState[c]) {
                roundWon = true;
                break;
            }
        }

        if (roundWon) {
            endGame(`الفائز هو ${currentPlayer}!`);
            return;
        }

        if (!gameState.includes("")) {
            endGame("تعادل!");
            return;
        }

        currentPlayer = currentPlayer === "X" ? "O" : "X";
        statusText.innerText = `دور اللاعب: ${currentPlayer}`;
    }

    function endGame(message) {
        gameActive = false;
        resultMessage.innerText = message;
        gameScreen.classList.add('hidden');
        resultScreen.classList.remove('hidden');
        
        try {
            if (window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate(100);
            }
        } catch (e) {}
    }

    function resetToStart() {
        // تصفير كل شيء والعودة لشاشة البداية
        gameActive = false;
        gameState = ["", "", "", "", "", "", "", "", ""];
        resultScreen.classList.add('hidden');
        gameScreen.classList.add('hidden');
        startScreen.classList.remove('hidden');
    }

    startBtn.addEventListener('click', initGame);
    restartBtn.addEventListener('click', resetToStart);
    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
});