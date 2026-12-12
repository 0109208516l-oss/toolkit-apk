(function() {
    // عناصر الواجهة
    const startScreen = document.getElementById('start-screen');
    const gameScreen = document.getElementById('game-screen');
    const resultOverlay = document.getElementById('result-overlay');
    const btnStart = document.getElementById('btn-start');
    const btnReset = document.getElementById('btn-reset');
    const boardElement = document.getElementById('board');
    const cells = document.querySelectorAll('.cell');
    const turnIndicator = document.getElementById('current-turn');
    const resultMessage = document.getElementById('result-message');
    const scoreXElement = document.getElementById('score-x');
    const scoreOElement = document.getElementById('score-o');

    // حالة اللعبة
    let board = ['', '', '', '', '', '', '', '', ''];
    let currentPlayer = 'X';
    let isGameActive = false;
    let scores = { X: 0, O: 0 };

    // محاولة تحميل النتائج
    try {
        const savedScores = localStorage.getItem('tictactoe_scores');
        if (savedScores) {
            scores = JSON.parse(savedScores);
            updateScoreUI();
        }
    } catch (e) {
        console.error("Could not load scores", e);
    }

    function updateScoreUI() {
        scoreXElement.textContent = scores.X;
        scoreOElement.textContent = scores.O;
    }

    function saveScores() {
        try {
            localStorage.setItem('tictactoe_scores', JSON.stringify(scores));
        } catch (e) {
            console.error("Could not save scores", e);
        }
    }

    function init() {
        btnStart.addEventListener('click', startGame);
        btnReset.addEventListener('click', resetToStart);
        cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    }

    function startGame() {
        isGameActive = true;
        board = ['', '', '', '', '', '', '', '', ''];
        currentPlayer = 'X';
        
        // تحديث الواجهة
        cells.forEach(cell => {
            cell.textContent = '';
            cell.className = 'cell';
        });
        turnIndicator.textContent = currentPlayer;
        
        startScreen.classList.add('hidden');
        resultOverlay.classList.add('hidden');
        gameScreen.classList.remove('hidden');
    }

    function resetToStart() {
        // تصفير كل شيء والعودة لشاشة البداية حسب القاعدة 13
        isGameActive = false;
        board = ['', '', '', '', '', '', '', '', ''];
        
        resultOverlay.classList.add('hidden');
        gameScreen.classList.add('hidden');
        startScreen.classList.remove('hidden');
    }

    function handleCellClick(e) {
        const index = e.target.getAttribute('data-index');

        if (board[index] !== '' || !isGameActive) return;

        board[index] = currentPlayer;
        e.target.textContent = currentPlayer;
        e.target.classList.add(currentPlayer.toLowerCase());

        checkResult();
    }

    function checkResult() {
        const winConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // صفوف
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // أعمدة
            [0, 4, 8], [2, 4, 6]             // أقطار
        ];

        let roundWon = false;

        for (let condition of winConditions) {
            const [a, b, c] = condition;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                roundWon = true;
                break;
            }
        }

        if (roundWon) {
            endGame(`فاز اللاعب ${currentPlayer}!`);
            scores[currentPlayer]++;
            updateScoreUI();
            saveScores();
            return;
        }

        if (!board.includes('')) {
            endGame('تعادل!');
            return;
        }

        // تبديل الدور
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        turnIndicator.textContent = currentPlayer;
    }

    function endGame(message) {
        isGameActive = false;
        resultMessage.textContent = message;
        setTimeout(() => {
            resultOverlay.classList.remove('hidden');
        }, 300);
    }

    // تشغيل التطبيق
    init();
})();