window.reaction = (function() {
    let state = 'waiting';
    let startTime = 0;
    let timeout = null;
    let attempts = 0;
    let maxAttempts = 3;
    let totalReactionTime = 0;

    function start(difficulty) {
        attempts = 0;
        totalReactionTime = 0;
        maxAttempts = difficulty === 'hard' ? 5 : 3;
        
        const container = document.getElementById('game-container');
        container.innerHTML = `
            <p>Wait for green, then click as fast as you can!</p>
            <p>Attempt: <span id="reaction-attempt">1</span>/${maxAttempts}</p>
            <div class="reaction-area" id="reaction-area">Click to Start</div>
        `;
        
        const area = document.getElementById('reaction-area');
        area.addEventListener('click', handleClick);
    }

    function handleClick() {
        const area = document.getElementById('reaction-area');
        if (state === 'waiting' && area.textContent === 'Click to Start') {
            beginRound();
        } else if (state === 'waiting') {
            clearTimeout(timeout);
            area.textContent = 'Too early! Click to try again.';
            area.style.backgroundColor = 'var(--accent)';
            window.app.playSound('error');
        } else if (state === 'ready') {
            const reactionTime = Date.now() - startTime;
            state = 'waiting';
            totalReactionTime += reactionTime;
            attempts++;
            
            area.textContent = `${reactionTime} ms. Click for next.`;
            area.style.backgroundColor = 'var(--primary)';
            window.app.playSound('success');

            if (attempts >= maxAttempts) {
                const avg = Math.floor(totalReactionTime / maxAttempts);
                area.textContent = `Average: ${avg} ms`;
                setTimeout(() => {
                    stop();
                    window.app.endGame(true, `Average reaction time: ${avg}ms`);
                }, 1000);
            } else {
                document.getElementById('reaction-attempt').textContent = attempts + 1;
            }
        }
    }

    function beginRound() {
        state = 'waiting';
        const area = document.getElementById('reaction-area');
        area.textContent = 'Wait...';
        area.style.backgroundColor = 'var(--card-hover)';
        
        const delay = Math.random() * 3000 + 1000;
        timeout = setTimeout(() => {
            state = 'ready';
            area.style.backgroundColor = 'var(--success)';
            area.textContent = 'CLICK!';
            startTime = Date.now();
        }, delay);
    }

    function stop() {
        clearTimeout(timeout);
    }

    return { start, stop };
})();
