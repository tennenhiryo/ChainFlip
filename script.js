const gameGridEl = document.getElementById('gameGrid');
const statusInfoEl = document.getElementById('stageInfo');
const messageEl = document.getElementById('message');
const startButton = document.getElementById('startButton');

const STAGES_PER_DIFFICULTY = 5; // 5ステージごとに難易度アップ
const BASE_SIZE = 3;             // 最小グリッドサイズ (3x3)
const MAX_SIZE = 7;              // 最大グリッドサイズ (7x7)

let currentStageIndex = 0; // 現在のステージ (0からスタート)
let GRID_SIZE = BASE_SIZE;
let board = []; // [row][col] で状態 (0:オフ, 1:オン) を保持

// --- 盤面生成と初期化 ---

// ステージ番号に基づいてGRID_SIZEを決定
function determineGridSize(stageIndex) {
    const difficultyLevel = Math.floor(stageIndex / STAGES_PER_DIFFICULTY);
    let newSize = BASE_SIZE + difficultyLevel;
    return Math.min(newSize, MAX_SIZE);
}

// 初期盤面をランダムなクリックで生成 (必ず解ける問題になる)
function generateInitialBoard(size) {
    let newBoard = Array(size).fill(0).map(() => Array(size).fill(0));
    
    // ランダムな位置をN回「クリック」して問題を作成
    const clickCount = size * 2; 
    for (let i = 0; i < clickCount; i++) {
        const r = Math.floor(Math.random() * size);
        const c = Math.floor(Math.random() * size);
        // 仮の盤面で反転処理を実行
        simulateFlip(newBoard, r, c);
    }
    return newBoard;
}

// 盤面配列上で状態を反転させる (視覚的な更新は行わない)
function simulateFlip(targetBoard, r, c) {
    const size = targetBoard.length;
    // 自身と上下左右の座標をリスト化
    const positions = [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
    
    positions.forEach(([pr, pc]) => {
        if (pr >= 0 && pr < size && pc >= 0 && pc < size) {
            targetBoard[pr][pc] = 1 - targetBoard[pr][pc]; // 状態反転 (0->1, 1->0)
        }
    });
}

// --- ゲームロジック ---

// マスをクリックしたときの処理
function handleCellClick(event) {
    const r = parseInt(event.target.dataset.row);
    const c = parseInt(event.target.dataset.col);

    // 自身と上下左右のマスを反転
    const positions = [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];

    positions.forEach(([pr, pc]) => {
        // 盤面内なら反転処理
        if (pr >= 0 && pr < GRID_SIZE && pc >= 0 && pc < GRID_SIZE) {
            board[pr][pc] = 1 - board[pr][pc];
            // 対応するHTML要素のクラスをトグル
            const cellEl = document.querySelector(`.cell[data-row="${pr}"][data-col="${pc}"]`);
            cellEl.classList.toggle('on');
        }
    });

    checkWin();
}

// 勝利判定
function checkWin() {
    const isWin = board.every(row => row.every(cell => cell === 1));

    if (isWin) {
        messageEl.textContent = '🎉 ステージクリア！ 🎉';
        gameGridEl.removeEventListener('click', handleCellClick);
        startButton.textContent = '次のステージへ';
        startButton.style.display = 'block';
    }
}

// --- UIとステージ管理 ---

function updateUI() {
    // グリッドサイズに基づいてCSS Gridのレイアウトを設定
    gameGridEl.style.gridTemplateColumns = `repeat(${GRID_SIZE}, 1fr)`;
    gameGridEl.style.gridTemplateRows = `repeat(${GRID_SIZE}, 1fr)`;
    // マスの大きさも動的に設定 (padding-topで正方形を維持しているため、ここでは不要だが一応)
    // 実際にマスをabsoluteで配置するため、この処理は不要。

    statusInfoEl.textContent = `ステージ: ${currentStageIndex + 1} (${GRID_SIZE}x${GRID_SIZE})`;
    startButton.textContent = `ステージ ${currentStageIndex + 1} スタート`;
    messageEl.textContent = '';
}

// 盤面をクリアし、新しいマスを動的に作成
function createGridElements() {
    gameGridEl.innerHTML = '';
    const cellSize = 100 / GRID_SIZE; // CSSで使うパーセント値

    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            // absolute配置のための位置とサイズ
            cell.style.top = `${r * cellSize}%`;
            cell.style.left = `${c * cellSize}%`;
            cell.style.width = `${cellSize}%`;
            cell.style.height = `${cellSize}%`;
            
            // 初期状態を反映
            if (board[r][c] === 1) {
                cell.classList.add('on');
            }
            gameGridEl.appendChild(cell);
        }
    }
}

// ステージ開始関数
function loadStage() {
    GRID_SIZE = determineGridSize(currentStageIndex);
    board = generateInitialBoard(GRID_SIZE);
    
    updateUI();
    createGridElements();
    
    // イベントリスナーを再設定
    gameGridEl.removeEventListener('click', handleCellClick);
    gameGridEl.addEventListener('click', handleCellClick);
    
    startButton.style.display = 'none';
}

// --- イベントリスナー ---

startButton.addEventListener('click', () => {
    // 最初のスタート、またはステージクリア後の「次のステージへ」
    if (startButton.textContent.includes('次のステージ')) {
        currentStageIndex++;
    }
    loadStage();
});

// 初期ロード時にUIをセットアップ
window.onload = updateUI;
