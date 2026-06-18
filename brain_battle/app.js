// Global State
const state = {
    streak: parseInt(localStorage.getItem('brainBattleStreak')) || 0,
    lastPlayed: localStorage.getItem('brainBattleLastPlayed') || null,
    currentGame: null,
    currentDifficulty: 'easy'
};

// Sound Engine
let audioCtx = null;
const initAudio = () => {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
};

const playSound = (type) => {
    if (!audioCtx) initAudio();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'success') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.setValueAtTime(600, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, audioCtx.currentTime);
        osc.frequency.setValueAtTime(150, audioCtx.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.2);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.2);
    }
};

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    updateHeaderStats();
    checkStreak();
    setupNavigation();
    setupGameLaunchers();
    
    document.body.addEventListener('click', () => {
        initAudio();
    }, { once: true });

    document.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON' || e.target.closest('button') || e.target.closest('.game-card') || e.target.closest('.chess-square')) {
            if(audioCtx) playSound('click');
        }
    });

    document.getElementById('modal-play-again').addEventListener('click', () => {
        document.getElementById('game-over-modal').classList.add('hidden');
        if (state.currentGame && window[state.currentGame]) {
            window[state.currentGame].start(state.currentDifficulty);
        }
    });

    document.getElementById('modal-close').addEventListener('click', () => {
        document.getElementById('game-over-modal').classList.add('hidden');
        switchView('dashboard');
    });
    
    document.getElementById('back-to-dash').addEventListener('click', () => {
        if (state.currentGame && window[state.currentGame] && window[state.currentGame].stop) {
            window[state.currentGame].stop();
        }
        switchView('dashboard');
    });
});

function checkStreak() {
    const today = new Date().toDateString();
    if (state.lastPlayed) {
        const last = new Date(state.lastPlayed);
        const diffTime = Math.abs(new Date() - last);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        
        if (diffDays === 1 && state.lastPlayed !== today) {
            state.streak++;
        } else if (diffDays > 1) {
            state.streak = 1; // reset streak
        }
    } else {
        state.streak = 1;
    }
    state.lastPlayed = today;
    saveState();
}

function updateHeaderStats() {
    document.getElementById('streak-counter').textContent = `🔥 ${state.streak}`;
}

function saveState() {
    localStorage.setItem('brainBattleStreak', state.streak);
    localStorage.setItem('brainBattleLastPlayed', state.lastPlayed);
    updateHeaderStats();
}

function setupNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            navBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            switchView(e.target.dataset.target);
        });
    });
}

function switchView(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
        view.classList.add('hidden');
    });
    const target = document.getElementById(viewId);
    if(target) {
        target.classList.remove('hidden');
        target.classList.add('active');
    }
}

function setupGameLaunchers() {
    document.querySelectorAll('.game-card').forEach(card => {
        card.querySelector('.play-btn').addEventListener('click', () => {
            const gameId = card.dataset.game;
            const title = card.querySelector('h3').textContent;
            startGameArena(gameId, title);
        });
    });
}

function startGameArena(gameId, title) {
    state.currentGame = gameId;
    document.getElementById('current-game-title').textContent = title;
    switchView('game-arena');
    
    // Customize difficulty buttons based on game
    const diffSelector = document.getElementById('difficulty-selector');
    if (gameId === 'chess') {
        diffSelector.innerHTML = '';
    } else {
        diffSelector.innerHTML = `
            <button class="diff-btn active" data-level="easy">Easy</button>
            <button class="diff-btn" data-level="medium">Medium</button>
            <button class="diff-btn" data-level="hard">Hard</button>
        `;
        // Rebind difficulty events
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                state.currentDifficulty = e.target.dataset.level;
                if (state.currentGame && window[state.currentGame]) {
                    if (window[state.currentGame].stop) window[state.currentGame].stop();
                    window[state.currentGame].start(state.currentDifficulty);
                }
            });
        });
    }

    state.currentDifficulty = 'easy';
    
    const container = document.getElementById('game-container');
    container.innerHTML = ''; 
    
    if (gameId === 'chess') {
        container.innerHTML = `
            <div style="text-align:center; padding: 40px; width:100%;">
                <h2 style="margin-bottom:30px; font-size:2rem; color:var(--primary);">Choose Game Mode</h2>
                <div style="display:flex; flex-direction:column; gap:15px; align-items:center;">
                    <button class="play-btn slide-in" style="max-width:300px; animation-delay:0s;" onclick="app.startChessMode('easy')">Local 2-Player</button>
                    <button class="play-btn slide-in" style="max-width:300px; background:var(--secondary); animation-delay:0.1s;" onclick="app.showChessBotMenu()">Play vs Computer</button>
                </div>
            </div>
        `;
        return; // Board will be rendered when mode is selected
    }

    if (window[gameId] && window[gameId].start) {
        window[gameId].start(state.currentDifficulty);
    } else {
        container.innerHTML = '<h3>Game logic not implemented yet!</h3>';
    }
}

function endGame(success, message = "Good job!") {
    playSound(success ? 'success' : 'error');
    
    document.getElementById('modal-final-msg').innerHTML = message;
    
    const modal = document.getElementById('game-over-modal');
    modal.classList.remove('hidden');
}

function startChessMode(mode) {
    state.currentDifficulty = mode;
    
    // Re-inject the top difficulty selector so they can switch without going back
    const diffSelector = document.getElementById('difficulty-selector');
    diffSelector.innerHTML = `
        <button class="diff-btn ${mode === 'easy' ? 'active' : ''}" onclick="app.startChessMode('easy')">Local 2-Player</button>
        <button class="diff-btn ${mode !== 'easy' ? 'active' : ''}" onclick="app.showChessBotMenu()">Play vs Computer</button>
    `;

    if (window.chess) {
        if (window.chess.stop) window.chess.stop();
        window.chess.start(mode);
    }
}

function showChessBotMenu() {
    const container = document.getElementById('game-container');
    container.innerHTML = `
        <div style="text-align:center; padding: 40px; width:100%;">
            <h2 style="margin-bottom:30px; font-size:2rem; color:var(--secondary);">Select Bot Difficulty</h2>
            <div style="display:flex; flex-direction:column; gap:15px; align-items:center;">
                <button class="play-btn slide-in" style="max-width:300px; background:var(--success); animation-delay: 0s;" onclick="app.startChessMode('bot-easy')">i dont have gut to play</button>
                <button class="play-btn slide-in" style="max-width:300px; background:var(--accent); animation-delay: 0.1s;" onclick="app.startChessMode('bot-hard')">I have gut</button>
            </div>
        </div>
    `;
}

window.app = {
    endGame,
    playSound,
    startGameArena,
    showChessBotMenu,
    startChessMode
};
