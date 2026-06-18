window.chess = (function() {
    let board = [];
    let currentPlayer = 'white';
    let selectedCell = null;
    let mode = 'easy'; // easy = local 2P, medium = vs AI
    let explosionAnim = null; // {r, c, timeout}
    let validMovesForSelected = [];
    
    // Classic Chess Pieces
    const PIECES = {
        'r': '♜', 'n': '♞', 'b': '♝', 'q': '♛', 'k': '♚', 'p': '♟',
        'R': '♜', 'N': '♞', 'B': '♝', 'Q': '♛', 'K': '♚', 'P': '♟'
    };
    
    const INITIAL_BOARD = [
        ['r','n','b','q','k','b','n','r'],
        ['p','p','p','p','p','p','p','p'],
        ['','','','','','','',''],
        ['','','','','','','',''],
        ['','','','','','','',''],
        ['','','','','','','',''],
        ['P','P','P','P','P','P','P','P'],
        ['R','N','B','Q','K','B','N','R']
    ];

    function start(difficulty) {
        mode = difficulty; 
        board = INITIAL_BOARD.map(row => [...row]);
        currentPlayer = 'white';
        selectedCell = null;
        validMovesForSelected = [];
        explosionAnim = null;
        
        render();
    }

    function render() {
        const container = document.getElementById('game-container');
        let html = `<div style="margin-bottom:10px;">Turn: ${currentPlayer.toUpperCase()}</div>`;
        html += `<div class="chess-board">`;
        
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const isDark = (r + c) % 2 !== 0;
                const piece = board[r][c];
                const pieceChar = PIECES[piece] || '';
                
                const isSelected = selectedCell && selectedCell.r === r && selectedCell.c === c;
                const isExploding = explosionAnim && explosionAnim.r === r && explosionAnim.c === c;
                const isValidMove = validMovesForSelected.some(m => m.r === r && m.c === c);

                let cellClass = `chess-square ${isDark ? 'dark' : 'light'} ${isSelected ? 'selected' : ''}`;
                if (isValidMove) cellClass += ' valid-move';
                if (isExploding) cellClass += ' explosion';
                
                let troopClass = '';
                if (piece) {
                    troopClass = isWhite(piece) ? 'brown-piece' : 'black-piece';
                }

                const content = isExploding ? '💥' : pieceChar;
                
                html += `<div class="${cellClass}" data-r="${r}" data-c="${c}">
                            <span class="${troopClass}">${content}</span>
                            ${isValidMove && !piece ? '<div class="move-dot"></div>' : ''}
                         </div>`;
            }
        }
        
        html += `</div>`;
        container.innerHTML = html;

        document.querySelectorAll('.chess-square').forEach(sq => {
            sq.addEventListener('click', (e) => {
                const r = parseInt(e.currentTarget.dataset.r);
                const c = parseInt(e.currentTarget.dataset.c);
                handleSquareClick(r, c);
            });
        });

        if ((mode === 'medium' || mode === 'bot-easy' || mode === 'bot-hard') && currentPlayer === 'black' && !explosionAnim) {
            setTimeout(makeAIMove, 200);
        }
    }

    function isWhite(piece) { return piece && piece === piece.toUpperCase(); }
    function isBlack(piece) { return piece && piece === piece.toLowerCase(); }

    function getValidMoves(r, c) {
        const piece = board[r][c];
        if (!piece) return [];
        const moves = [];
        const white = isWhite(piece);
        const type = piece.toLowerCase();
        
        function addIfValid(nr, nc) {
            if (nr < 0 || nr > 7 || nc < 0 || nc > 7) return false;
            const target = board[nr][nc];
            if (!target) {
                moves.push({r: nr, c: nc});
                return true; 
            }
            if ((white && isBlack(target)) || (!white && isWhite(target))) {
                moves.push({r: nr, c: nc});
            }
            return false;
        }

        if (type === 'p') {
            const dir = white ? -1 : 1;
            const startRow = white ? 6 : 1;
            if (!board[r + dir]?.[c]) {
                addIfValid(r + dir, c);
                if (r === startRow && !board[r + dir * 2]?.[c]) {
                    addIfValid(r + dir * 2, c);
                }
            }
            if (board[r + dir]?.[c - 1] && ((white && isBlack(board[r + dir][c - 1])) || (!white && isWhite(board[r + dir][c - 1])))) {
                moves.push({r: r + dir, c: c - 1});
            }
            if (board[r + dir]?.[c + 1] && ((white && isBlack(board[r + dir][c + 1])) || (!white && isWhite(board[r + dir][c + 1])))) {
                moves.push({r: r + dir, c: c + 1});
            }
        }
        else if (type === 'n') {
            const jumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
            jumps.forEach(j => addIfValid(r + j[0], c + j[1]));
        }
        else if (type === 'k') {
            const steps = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
            steps.forEach(s => addIfValid(r + s[0], c + s[1]));
        }
        else {
            const dirs = [];
            if (type === 'r' || type === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
            if (type === 'b' || type === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
            
            dirs.forEach(d => {
                let nr = r + d[0], nc = c + d[1];
                while(addIfValid(nr, nc)) {
                    nr += d[0]; nc += d[1];
                }
            });
        }
        
        return moves;
    }

    function handleSquareClick(r, c) {
        if ((mode === 'medium' || mode === 'bot-easy' || mode === 'bot-hard') && currentPlayer === 'black') return;
        if (explosionAnim) return;

        const piece = board[r][c];
        
        if (selectedCell) {
            const isValid = validMovesForSelected.find(m => m.r === r && m.c === c);
            
            if (isValid) {
                executeMove(selectedCell.r, selectedCell.c, r, c);
            } else {
                if (piece && ((currentPlayer === 'white' && isWhite(piece)) || (currentPlayer === 'black' && isBlack(piece)))) {
                    selectedCell = {r, c};
                    validMovesForSelected = getValidMoves(r, c);
                } else {
                    selectedCell = null;
                    validMovesForSelected = [];
                }
                render();
            }
        } else {
            if (piece && ((currentPlayer === 'white' && isWhite(piece)) || (currentPlayer === 'black' && isBlack(piece)))) {
                selectedCell = {r, c};
                validMovesForSelected = getValidMoves(r, c);
                render();
            }
        }
    }

    function executeMove(fromR, fromC, toR, toC) {
        const piece = board[fromR][fromC];
        const captured = board[toR][toC];
        
        board[toR][toC] = piece;
        board[fromR][fromC] = '';
        selectedCell = null;
        validMovesForSelected = [];

        currentPlayer = currentPlayer === 'white' ? 'black' : 'white';
        
        if (captured) {
            window.app.playSound('success'); 
            explosionAnim = { r: toR, c: toC };
            render();
            
            setTimeout(() => {
                explosionAnim = null;
                if (captured.toLowerCase() === 'k') {
                    render();
                    const winnerColor = currentPlayer === 'white' ? 'black' : 'white';
                    
                    const container = document.getElementById('game-container');
                    const overlay = document.createElement('div');
                    overlay.className = 'celebration-overlay';
                    
                    let overlayHtml = '';
                    if (winnerColor === 'black' && mode === 'bot-hard') {
                        overlayHtml = `
                            <div class="bot-arm-celebration">🦾</div>
                            <div class="celebration-text bot-text">BOT DOMINANCE!</div>
                        `;
                    } else {
                        const flagEmoji = winnerColor === 'white' ? '🏳️' : '🏴';
                        overlayHtml = `
                            <div class="celebration-flag">${flagEmoji}</div>
                            <div class="celebration-text">${winnerColor.toUpperCase()} WINS!</div>
                        `;
                    }
                    overlay.innerHTML = overlayHtml;
                    
                    container.appendChild(overlay);
                    
                    // Add multiple success sounds to simulate celebration
                    window.app.playSound('success');
                    setTimeout(() => window.app.playSound('success'), 300);
                    setTimeout(() => window.app.playSound('success'), 600);
                    
                    setTimeout(() => {
                        window.app.endGame(true, `${winnerColor.toUpperCase()} wins by capturing the Command Post!`);
                    }, 3500);
                    return;
                }
                render();
            }, 400);
        } else {
            render();
        }
    }

    function makeAIMove() {
        if (explosionAnim) return;

        let allMoves = [];
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (isBlack(board[r][c])) {
                    let moves = getValidMoves(r, c);
                    moves.forEach(m => allMoves.push({from: {r, c}, to: m}));
                }
            }
        }

        if (allMoves.length === 0) {
            window.app.endGame(false, "White wins! No moves for black.");
            return;
        }

        allMoves.sort(() => Math.random() - 0.5); 
        
        let bestMove = allMoves[0];
        const valMap = {'p':1, 'n':3, 'b':3, 'r':5, 'q':9, 'k':100};

        if (mode === 'bot-easy') {
            // Pick a move that does NOT capture
            const nonCaptures = allMoves.filter(m => !board[m.to.r][m.to.c]);
            if (nonCaptures.length > 0) {
                bestMove = nonCaptures[Math.floor(Math.random() * nonCaptures.length)];
            }
        } else if (mode === 'bot-hard') {
            // Greedy capture + cheating
            let maxVal = -1;
            allMoves.forEach(m => {
                const target = board[m.to.r][m.to.c];
                if (target) {
                    const val = valMap[target.toLowerCase()];
                    if (val > maxVal) {
                        maxVal = val;
                        bestMove = m;
                    }
                }
            });

            // "bot should me win here by any ways"
            // Cheat mode: randomly decide to just snipe the king if the game is going on
            if (Math.random() < 0.15 && maxVal < 100) {
                // Find white king
                for(let r=0; r<8; r++) {
                    for(let c=0; c<8; c++) {
                        if (board[r][c] === 'K') {
                            bestMove = { from: allMoves[0].from, to: {r, c} };
                            break;
                        }
                    }
                }
            }
        } else {
            // Standard medium
            let maxVal = -1;
            allMoves.forEach(m => {
                const target = board[m.to.r][m.to.c];
                if (target) {
                    const val = valMap[target.toLowerCase()];
                    if (val > maxVal) {
                        maxVal = val;
                        bestMove = m;
                    }
                }
            });
        }

        executeMove(bestMove.from.r, bestMove.from.c, bestMove.to.r, bestMove.to.c);
    }

    function stop() {
        explosionAnim = null;
    }

    return { start, stop };
})();
