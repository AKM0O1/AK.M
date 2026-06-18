window.memory = (function() {
    let cards = [];
    let flippedCards = [];
    let matchedPairs = 0;
    let timer = null;
    let timeRemaining = 60;
    let difficultyParams = {
        easy: { pairs: 4, time: 60 },
        medium: { pairs: 8, time: 90 },
        hard: { pairs: 12, time: 120 }
    };

    const emojis = ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮'];

    function start(difficulty) {
        const params = difficultyParams[difficulty];
        matchedPairs = 0;
        flippedCards = [];
        timeRemaining = params.time;

        const selectedEmojis = emojis.slice(0, params.pairs);
        const deck = [...selectedEmojis, ...selectedEmojis].sort(() => Math.random() - 0.5);
        cards = deck;

        const container = document.getElementById('game-container');
        container.innerHTML = `
            <div style="width:100%; display:flex; justify-content:space-between; margin-bottom:10px;">
                <span>Time: <span id="memory-time">${timeRemaining}</span>s</span>
            </div>
            <div class="memory-grid" id="memory-grid"></div>
        `;

        const grid = document.getElementById('memory-grid');
        grid.style.gridTemplateColumns = `repeat(${Math.ceil(Math.sqrt(params.pairs * 2))}, 1fr)`;

        deck.forEach((emoji, index) => {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.dataset.value = emoji;
            card.dataset.index = index;
            card.innerHTML = `
                <div class="front">❓</div>
                <div class="back">${emoji}</div>
            `;
            card.addEventListener('click', () => flipCard(card));
            grid.appendChild(card);
        });

        timer = setInterval(() => {
            timeRemaining--;
            document.getElementById('memory-time').textContent = timeRemaining;
            if (timeRemaining <= 0) {
                stop();
                window.app.endGame(false, "Time's up!");
            }
        }, 1000);
    }

    function flipCard(card) {
        if (flippedCards.length >= 2 || card.classList.contains('flipped') || card.classList.contains('matched')) return;
        
        window.app.playSound('click');
        card.classList.add('flipped');
        flippedCards.push(card);

        if (flippedCards.length === 2) {
            setTimeout(checkMatch, 600);
        }
    }

    function checkMatch() {
        const [card1, card2] = flippedCards;
        if (card1.dataset.value === card2.dataset.value) {
            card1.classList.add('matched');
            card2.classList.add('matched');
            matchedPairs++;
            window.app.playSound('success');
            
            if (matchedPairs === cards.length / 2 || !document.querySelector('.memory-card:not(.matched)')) {
                setTimeout(() => {
                    stop();
                    window.app.endGame(true, "You found all matches!");
                }, 500);
                return;
            }
        } else {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            window.app.playSound('error');
        }
        flippedCards = [];
    }

    function stop() {
        if (timer) clearInterval(timer);
    }

    return { start, stop };
})();
