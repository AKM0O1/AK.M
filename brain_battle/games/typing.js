window.typing = (function() {
    let timer = null;
    let timeRemaining = 30;
    let currentText = "";
    let typedText = "";
    
    const texts = {
        easy: ["the quick brown fox jumps over the lazy dog", "hello world this is a typing test"],
        medium: ["JavaScript is a versatile programming language used for web development.", "Function components are a great way to build UI in modern frameworks."],
        hard: ["const obj = { prop: 'value' }; Object.freeze(obj); console.log(obj.prop);", "Asynchronous programming using Promises and async/await improves performance."]
    };

    function start(difficulty) {
        timeRemaining = difficulty === 'hard' ? 45 : 30;
        const textArr = texts[difficulty];
        currentText = textArr[Math.floor(Math.random() * textArr.length)];
        typedText = "";

        const container = document.getElementById('game-container');
        container.innerHTML = `
            <div style="width:100%; display:flex; justify-content:space-between; margin-bottom:10px;">
                <span>Time: <span id="typing-time">${timeRemaining}</span>s</span>
                <span>WPM: <span id="typing-wpm">0</span></span>
            </div>
            <div class="typing-text" id="typing-display"></div>
            <input type="text" class="typing-input" id="typing-input" autocomplete="off" placeholder="Start typing here..." autofocus>
        `;

        renderText();

        const input = document.getElementById('typing-input');
        input.addEventListener('input', handleInput);
        
        input.addEventListener('input', startTimer, { once: true });
    }

    function startTimer() {
        const initialTime = timeRemaining;
        timer = setInterval(() => {
            timeRemaining--;
            document.getElementById('typing-time').textContent = timeRemaining;
            
            const wordsTyped = typedText.length / 5;
            const minutes = (initialTime - timeRemaining) / 60;
            const wpm = minutes > 0 ? Math.floor(wordsTyped / minutes) : 0;
            document.getElementById('typing-wpm').textContent = wpm;

            if (timeRemaining <= 0) {
                finishGame(wpm);
            }
        }, 1000);
    }

    function handleInput(e) {
        typedText = e.target.value;
        renderText();
        window.app.playSound('click');

        if (typedText === currentText) {
            const initialTime = document.getElementById('typing-time').textContent || timeRemaining;
            const wordsTyped = typedText.length / 5;
            const minutes = (parseInt(initialTime) - timeRemaining) / 60 || 0.05;
            const wpm = Math.floor(wordsTyped / minutes);
            finishGame(wpm);
        }
    }

    function renderText() {
        const display = document.getElementById('typing-display');
        display.innerHTML = '';
        for (let i = 0; i < currentText.length; i++) {
            const span = document.createElement('span');
            span.textContent = currentText[i];
            span.className = 'typing-char';
            if (i < typedText.length) {
                if (typedText[i] === currentText[i]) {
                    span.classList.add('correct');
                } else {
                    span.classList.add('incorrect');
                }
            }
            display.appendChild(span);
        }
    }

    function finishGame(wpm) {
        stop();
        window.app.endGame(true, `You typed at ${wpm} WPM!`);
    }

    function stop() {
        if (timer) clearInterval(timer);
    }

    return { start, stop };
})();
