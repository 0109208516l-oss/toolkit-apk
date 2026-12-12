(function() {
    const startScreen = document.getElementById('start-screen');
    const gameScreen = document.getElementById('game-screen');
    const resultScreen = document.getElementById('result-screen');
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const resultMessage = document.getElementById('result-message');
    const playerIndicator = document.getElementById('current-player-name');
    const cells = document.querySelectorAll('.cell');

    let board = ['', '', '', '', '', '', '', '', ''];
    let currentPlayer = 'X';
    let gameActive = false;

    const winningConditions = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
    ];

    function init() {
        startBtn.addEventListener('click', startGame);
        restartBtn.addEventListener('click', backToHome);
        cells.forEach(cell => {
            cell.addEventListener('click', handleCellClick);
        });
    }

    function startGame() {
        resetGameState();
        startScreen.classList.remove('active');
        resultScreen.classList.remove('active');
        gameScreen.classList.add('active');
        gameActive = true;
    }

    function backToHome() {
        resetGameState();
        gameScreen.classList.remove('active');
        resultScreen.classList.remove('active');
        startScreen.classList.add('active');
    }

    function resetGameState() {
        board = ['', '', '', '', '', '', '', '', ''];
        currentPlayer = 'X';
        gameActive = false;
        playerIndicator.textContent = currentPlayer;
        cells.forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('x', 'o');
        });
        
        try {
            // Reset any stored state if needed
            // localStorage.removeItem('tic_tac_toe_state');
        } catch (e) {}
    }

    function handleCellClick(e) {
        const clickedCell = e.target;
        const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

        if (board[clickedCellIndex] !== '' || !gameActive) {
            return;
        }

        updateCell(clickedCell, clickedCellIndex);
        checkResult();
    }

    function updateCell(cell, index) {
        board[index] = currentPlayer;
        cell.textContent = currentPlayer;
        cell.classList.add(currentPlayer.toLowerCase());
    }

    function checkResult() {
        let roundWon = false;

        for (let i = 0; i < winningConditions.length; i++) {
            const winCondition = winningConditions[i];
            let a = board[winCondition[0]];
            let b = board[winCondition[1]];
            let c = board[winCondition[2]];

            if (a === '' || b === '' || c === '') {
                continue;
            }
            if (a === b && b === c) {
                roundWon = true;
                break;
            }
        }

        if (roundWon) {
            endGame(`الفائز هو ${currentPlayer}!`);
            return;
        }

        let roundDraw = !board.includes('');
        if (roundDraw) {
            endGame('تعادل!');
            return;
        }

        changePlayer();
    }

    function changePlayer() {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        playerIndicator.textContent = currentPlayer;
    }

    function endGame(message) {
        gameActive = false;
        resultMessage.textContent = message;
        setTimeout(() => {
            gameScreen.classList.remove('active');
            resultScreen.classList.add('active');
        }, 500);
    }

    init();
})();