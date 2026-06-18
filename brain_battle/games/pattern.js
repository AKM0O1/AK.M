window.pattern = (function() {
    let sequence = [];
    let userSequence = [];
    let level = 1;
    let gridSize = 3;
    let showingPattern = false;

    function start(difficulty) {
        level = 1;
        sequence = [];
        gridSize = difficulty === 'hard' ? 4 : 3;

        const container = document.getElementById('game-container');
        container.innerHTML = `
            <p>Level: <span id="pattern-level">${level}</span></p>
            <div class="pattern-grid" id="pattern-grid" style="grid-template-columns: repeat(${gridSize}, 60px); grid-template-rows: repeat(${gridSize}, 60px);"></div>
        `;

        const grid = document.getElementById('pattern-grid');
        for (let i = 0; i < gridSize * gridSize; i++) {
            const cell = document.createElement('div');
            cell.className = 'pattern-cell';
            cell.dataset.index = i;
            cell.addEventListener('click', () => handleCellClick(i));
            grid.appendChild(cell);
        }

        setTimeout(nextLevel, 1000);
    }

    function nextLevel() {
        userSequence = [];
        sequence.push(Math.floor(Math.random() * (gridSize * gridSize)));
        document.getElementById('pattern-level').textContent = level;
        playPattern();
    }

    function playPattern() {
        showingPattern = true;
        let delay = 0;
        sequence.forEach((index, i) => {
            setTimeout(() => {
                activateCell(index);
                window.app.playSound('click');
            }, delay);
            delay += 600;
        });
        setTimeout(() => {
            showingPattern = false;
        }, delay);
    }

    function activateCell(index) {
        const cell = document.querySelector(`.pattern-cell[data-index="${index}"]`);
        if (cell) {
            cell.classList.add('active');
            setTimeout(() => cell.classList.remove('active'), 300);
        }
    }

    function handleCellClick(index) {
        if (showingPattern) return;
        
        activateCell(index);
        userSequence.push(index);

        if (userSequence[userSequence.length - 1] !== sequence[userSequence.length - 1]) {
            window.app.playSound('error');
            stop();
            window.app.endGame(false, `Wrong pattern! You reached Level ${level}.`);
            return;
        }

        window.app.playSound('click');

        if (userSequence.length === sequence.length) {
            level++;
            showingPattern = true;
            setTimeout(nextLevel, 1000);
        }
    }

    function stop() {}

    return { start, stop };
})();
