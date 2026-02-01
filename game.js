const gameBoard = document.getElementById('gameBoard');
const scoreElement = document.getElementById('score');
const bestScoreElement = document.getElementById('bestScore');
const gameOverDiv = document.getElementById('gameOver');
const gameOverTitle = document.getElementById('gameOverTitle');
const finalScoreElement = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');

const SIZE = 4;
let board = [];
let score = 0;
let bestScore = localStorage.getItem('2048-best') || 0;
let gameWon = false;

// 初期化
function init() {
    board = Array(SIZE).fill().map(() => Array(SIZE).fill(0));
    score = 0;
    gameWon = false;
    bestScoreElement.textContent = bestScore;
    scoreElement.textContent = score;
    gameOverDiv.style.display = 'none';
    addRandomTile();
    addRandomTile();
    render();
}

// ランダムなタイルを追加
function addRandomTile() {
    const emptyCells = [];
    for (let i = 0; i < SIZE; i++) {
        for (let j = 0; j < SIZE; j++) {
            if (board[i][j] === 0) {
                emptyCells.push({row: i, col: j});
            }
        }
    }
    
    if (emptyCells.length > 0) {
        const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        board[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
    }
}

// 行を左にスライド
function slideRow(row) {
    const filtered = row.filter(val => val !== 0);
    const merged = [];
    let i = 0;
    
    while (i < filtered.length) {
        if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
            merged.push(filtered[i] * 2);
            score += filtered[i] * 2;
            i += 2;
        } else {
            merged.push(filtered[i]);
            i++;
        }
    }
    
    while (merged.length < SIZE) {
        merged.push(0);
    }
    
    return merged;
}

// ボードを回転
function rotateBoard() {
    const rotated = Array(SIZE).fill().map(() => Array(SIZE).fill(0));
    for (let i = 0; i < SIZE; i++) {
        for (let j = 0; j < SIZE; j++) {
            rotated[j][SIZE - 1 - i] = board[i][j];
        }
    }
    board = rotated;
}

// 左に移動
function moveLeft() {
    let moved = false;
    for (let i = 0; i < SIZE; i++) {
        const original = [...board[i]];
        board[i] = slideRow(board[i]);
        if (JSON.stringify(original) !== JSON.stringify(board[i])) {
            moved = true;
        }
    }
    return moved;
}

// 右に移動
function moveRight() {
    rotateBoard();
    rotateBoard();
    const moved = moveLeft();
    rotateBoard();
    rotateBoard();
    return moved;
}

// 上に移動
function moveUp() {
    rotateBoard();
    rotateBoard();
    rotateBoard();
    const moved = moveLeft();
    rotateBoard();
    return moved;
}

// 下に移動
function moveDown() {
    rotateBoard();
    const moved = moveLeft();
    rotateBoard();
    rotateBoard();
    rotateBoard();
    return moved;
}

// 移動処理
function move(direction) {
    let moved = false;
    
    switch(direction) {
        case 'left':
            moved = moveLeft();
            break;
        case 'right':
            moved = moveRight();
            break;
        case 'up':
            moved = moveUp();
            break;
        case 'down':
            moved = moveDown();
            break;
    }
    
    if (moved) {
        addRandomTile();
        scoreElement.textContent = score;
        
        if (score > bestScore) {
            bestScore = score;
            bestScoreElement.textContent = bestScore;
            localStorage.setItem('2048-best', bestScore);
        }
        
        // 2048達成チェック
        if (!gameWon) {
            for (let i = 0; i < SIZE; i++) {
                for (let j = 0; j < SIZE; j++) {
                    if (board[i][j] === 2048) {
                        gameWon = true;
                        gameOverTitle.textContent = 'おめでとうございます！2048達成！';
                        gameOverTitle.style.color = '#edc22e';
                    }
                }
            }
        }
        
        render();
        
        if (isGameOver()) {
            setTimeout(() => {
                gameOverDiv.style.display = 'block';
                finalScoreElement.textContent = score;
            }, 300);
        }
    }
}

// ゲームオーバー判定
function isGameOver() {
    // 空きマスがあるかチェック
    for (let i = 0; i < SIZE; i++) {
        for (let j = 0; j < SIZE; j++) {
            if (board[i][j] === 0) return false;
        }
    }
    
    // 隣接するタイルで同じ値があるかチェック
    for (let i = 0; i < SIZE; i++) {
        for (let j = 0; j < SIZE; j++) {
            const current = board[i][j];
            if ((i < SIZE - 1 && board[i + 1][j] === current) ||
                (j < SIZE - 1 && board[i][j + 1] === current)) {
                return false;
            }
        }
    }
    
    return true;
}

// 描画
function render() {
    gameBoard.innerHTML = '';
    for (let i = 0; i < SIZE; i++) {
        for (let j = 0; j < SIZE; j++) {
            const tile = document.createElement('div');
            tile.className = 'tile';
            const value = board[i][j];
            
            if (value !== 0) {
                tile.textContent = value;
                tile.classList.add(`tile-${value}`);
                if (value >= 2048) {
                    tile.classList.add('tile-super');
                }
                if (value === 2048 && gameWon) {
                    tile.classList.add('win');
                }
            }
            
            gameBoard.appendChild(tile);
        }
    }
}

// キーボードイベント
let touchStartX, touchStartY;

document.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowLeft':
            e.preventDefault();
            move('left');
            break;
        case 'ArrowRight':
            e.preventDefault();
            move('right');
            break;
        case 'ArrowUp':
            e.preventDefault();
            move('up');
            break;
        case 'ArrowDown':
            e.preventDefault();
            move('down');
            break;
    }
});

// タッチイベント（スワイプ）
gameBoard.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

gameBoard.addEventListener('touchend', (e) => {
    if (!touchStartX || !touchStartY) return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const diffX = touchStartX - touchEndX;
    const diffY = touchStartY - touchEndY;
    
    if (Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX > 0) {
            move('left');
        } else {
            move('right');
        }
    } else {
        if (diffY > 0) {
            move('up');
        } else {
            move('down');
        }
    }
    
    touchStartX = null;
    touchStartY = null;
});

// リスタートボタン
restartBtn.addEventListener('click', () => {
    init();
});

// 初期化
init();
