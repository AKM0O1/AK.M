window.visual = (function() {
    let found = 0;
    let timer = null;
    let timeRemaining = 30;

    const charSets = [
        ['O', '0'], ['I', 'l'], ['db', 'qp'], ['🔥', '📛'], ['😁', '😀'], ['8', 'B']
    ];

    function start(difficulty) {
        found = 0;
        timeRemaining = difficulty === 'hard' ? 20 : 30;
        
        generateGrid(difficulty);

        timer = setInterval(() => {
            timeRemaining--;
            document.getElementById('visual-time').textContent = timeRemaining;
            if (timeRemaining <= 0) {
                stop();
                window.app.endGame(false, `Time's up! You found ${found}.`);
            }
        }, 1000);
    }

    function generateGrid(difficulty) {
        const container = document.getElementById('game-container');
        const count = difficulty === 'hard' ? 36 : 25;
        const set = charSets[Math.floor(Math.random() * charSets.length)];
        const normalChar = set[0];
        const oddChar = set[1];

        let chars = Array(count).fill(normalChar);
        let oddIndex = Math.floor(Math.random() * count);
        chars[oddIndex] = oddChar;

        container.innerHTML = `
            <div style="width:100%; display:flex; justify-content:space-between; margin-bottom:10px;">
                <span>Time: <span id="visual-time">${timeRemaining}</span>s</span>
                <span>Found: <span id="visual-found">${found}</span></span>
            </div>
            <div class="visual-grid">
                ${chars.map((c, i) => `<div class="visual-item" data-odd="${i === oddIndex}">${c}</div>`).join('')}
            </div>
        `;

        document.querySelectorAll('.visual-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.dataset.odd === 'true') {
                    found++;
                    window.app.playSound('success');
                    generateGrid(difficulty);
                } else {
                    window.app.playSound('error');
                }
            });
        });
    }

    function stop() {
        if (timer) clearInterval(timer);
    }

    return { start, stop };
})();
