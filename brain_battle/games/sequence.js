window.sequence = (function() {
    let solved = 0;

    function start(difficulty) {
        solved = 0;
        generateProblem(difficulty);
    }

    function generateProblem(difficulty) {
        const container = document.getElementById('game-container');
        
        let startNum = Math.floor(Math.random() * 10) + 1;
        let step = Math.floor(Math.random() * 5) + 2;
        let type = Math.floor(Math.random() * 3);
        
        let seq = [];
        let currentNum = startNum;
        
        for(let i=0; i<4; i++) {
            seq.push(currentNum);
            if (difficulty === 'hard') {
                if (type === 0) currentNum += step + i;
                else if (type === 1) currentNum = currentNum * 2 + 1;
                else if (type === 2) currentNum = currentNum * currentNum;
            } else {
                if (type === 0) currentNum += step;
                else if (type === 1) currentNum *= step;
                else if (type === 2) currentNum = (i+2)*(i+2);
            }
        }
        
        let missingIndex = Math.floor(Math.random() * 4);
        let answer = seq[missingIndex];
        seq[missingIndex] = '?';

        let options = [answer];
        while(options.length < 3) {
            let fake = answer + Math.floor(Math.random() * 10) - 5;
            if (!options.includes(fake) && fake > 0) options.push(fake);
        }
        options.sort(() => Math.random() - 0.5);

        container.innerHTML = `
            <p>Solved: ${solved}/5</p>
            <div class="sequence-container">${seq.join(', ')}</div>
            <div class="sequence-options">
                ${options.map(opt => `<button class="sequence-btn">${opt}</button>`).join('')}
            </div>
        `;

        document.querySelectorAll('.sequence-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (parseInt(btn.textContent) === answer) {
                    solved++;
                    window.app.playSound('success');

                    if (solved >= 5) {
                        window.app.endGame(true, "You solved all 5 sequences!");
                    } else {
                        setTimeout(() => generateProblem(difficulty), 500);
                    }
                } else {
                    window.app.playSound('error');
                    window.app.endGame(false, `Wrong! The answer was ${answer}.`);
                }
            });
        });
    }

    function stop() {}

    return { start, stop };
})();
