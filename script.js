// Game State Management
class GameState {
    constructor() {
        this.unlockedLevels = JSON.parse(localStorage.getItem('unlockedLevels') || '[0]');
        this.currentLevel = parseInt(localStorage.getItem('currentLevel')) || 0; 
        this.challenges = {
            quiz: false,
            drag: false,
            typing: false
        };
    }

    unlockLevel(level) {
        if (!this.unlockedLevels.includes(level)) {
            this.unlockedLevels.push(level);
            localStorage.setItem('unlockedLevels', JSON.stringify(this.unlockedLevels));
        }
        this.updateProgressBar();
    }

    updateProgressBar() {
        const progressLevels = document.querySelectorAll('.progress-level');
        progressLevels.forEach((level, index) => {
            level.classList.remove('unlocked', 'current');
            if (this.unlockedLevels.includes(index)) {
                level.classList.add('unlocked');
            }
            if (index === this.currentLevel) {
                level.classList.add('current');
            }
        });
    }

    switchToLevel(levelNum) {
        if (!this.unlockedLevels.includes(levelNum)) return;
        
        document.querySelectorAll('.level').forEach(level => {
            level.classList.remove('active');
        });
        document.getElementById(`level-${levelNum}`).classList.add('active');
        this.currentLevel = levelNum;
        this.updateProgressBar();
        localStorage.setItem('currentLevel', levelNum);
        if (levelNum > 0) {
            document.getElementById('progress-container').style.display = 'block';
        }
    }
}

const game = new GameState();
window.onload = function() {
    game.updateProgressBar();
    initializeDragAndDrop();
    initializeTypingChallenge();
    if (game.currentLevel !== 0) {
        document.getElementById('level-0').classList.remove('active');
        game.switchToLevel(game.currentLevel); 
    }
};

// Start Game Function
function startGame() {
    game.unlockLevel(1);
    game.switchToLevel(1);
}

// Level Navigation
function unlockLevel(level) {
    game.unlockLevel(level);
    game.switchToLevel(level);
}

// Progress bar
document.querySelectorAll('.progress-level').forEach((level, index) => {
    level.addEventListener('click', () => {
        if (game.unlockedLevels.includes(index)) {
            game.switchToLevel(index);
        } else {
            alert("🔒 Level " + index + " is locked! Complete the previous challenges first.");
        }
    });
});

// Quiz Challenge
function checkAnswer(button, isCorrect) {
    const options = document.querySelectorAll('.quiz-option');
    options.forEach(option => {
        option.disabled = true;
        if (option === button) {
            option.classList.add(isCorrect ? 'correct' : 'incorrect');
        }
    });

    const result = document.getElementById('quiz-result');
    if (isCorrect) {
        result.innerHTML = `
            <div class="success-message">
                <strong>🎉 Correct!</strong> You've unlocked the Projects showcase!
                <button class="btn" onclick="showProjects()" style="margin-left: 1rem;">View Projects</button>
            </div>
        `;
        game.challenges.quiz = true;
    } else {
        result.innerHTML = `
            <div style="color: #ff6b35; margin-top: 1rem;">
                ❌ Not quite! Try again to unlock the next level.
                <button class="btn" onclick="resetQuiz()" style="margin-left: 1rem;">Try Again</button>
            </div>
        `;
    }
}

function resetQuiz() {
    const options = document.querySelectorAll('.quiz-option');
    options.forEach(option => {
        option.disabled = false;
        option.classList.remove('correct', 'incorrect');
    });
    document.getElementById('quiz-result').innerHTML = '';
}

// showProjects 
function showProjects() {
    document.getElementById('projects-content').style.display = 'grid';
    document.getElementById('projects-footer').style.display = 'block'; 
}


// Drag and Drop Challenge
function initializeDragAndDrop() {
    const dragItems = document.querySelectorAll('.drag-item');
    const dropZones = document.querySelectorAll('.drop-zone');
    let draggedElement = null;
    let correctPlacements = 0;

    dragItems.forEach(item => {
        item.addEventListener('dragstart', (e) => {
            draggedElement = e.target;
            e.target.classList.add('dragging');
        });

        item.addEventListener('dragend', (e) => {
            e.target.classList.remove('dragging');
        });
    });

    dropZones.forEach(zone => {
        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            zone.classList.add('drag-over');
        });

        zone.addEventListener('dragleave', () => {
            zone.classList.remove('drag-over');
        });

        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('drag-over');
            
            if (draggedElement && !zone.classList.contains('filled')) {
                const dragCategory = draggedElement.dataset.category;
                const dropCategory = zone.dataset.category;
                
                if (dragCategory === dropCategory) {
                    zone.appendChild(draggedElement);
                    zone.classList.add('filled');
                    correctPlacements++;
                    
                    if (correctPlacements === 4) { 
                        checkDragComplete();
                    }
                } else {
                    draggedElement.style.animation = 'none';
                    setTimeout(() => {
                        draggedElement.style.animation = '';
                    }, 10);
                }
            }
            draggedElement = null;
        });
    });
}

// checkDragComplete 
function checkDragComplete() {
    document.querySelector('.drag-container').style.gridTemplateColumns = '1fr';
    document.querySelector('.drag-items').style.display = 'none';
    const result = document.getElementById('drag-result');
    result.innerHTML = `
        <div class="success-message">
            <strong>🎯 Perfect Match!</strong> You've mastered the skill categories!
            <button class="btn" onclick="showSkills()" style="margin-left: 1rem;">View Skills</button>
        </div>
    `;
    game.challenges.drag = true;
}

// showSkills 
function showSkills() {
    document.getElementById('skills-content').style.display = 'grid';
    setTimeout(() => {
        const skillBars = document.querySelectorAll('.skill-progress');
        skillBars.forEach(bar => {
            const width = bar.style.width;
            bar.style.width = '0%';
            setTimeout(() => {
                bar.style.width = width;
            }, 200);
        });
        document.getElementById('skills-footer').style.display = 'block'; 
    }, 500);
}
// Typing Challenge 
function initializeTypingChallenge() {
    const typingText = document.getElementById('typing-text').textContent.trim();
    const typingInput = document.getElementById('typing-input');
    let startTime = null;
    let isTyping = false;
    typingInput.addEventListener('cut', (e) => e.preventDefault());
    typingInput.addEventListener('drop', (e) => e.preventDefault()); 

    typingInput.addEventListener('input', (e) => {
        if (!isTyping) {
            startTime = new Date().getTime();
            isTyping = true;
        }

        const typed = e.target.value;
        const accuracy = calculateAccuracy(typingText, typed);
        const speed = calculateWPM(typed, startTime);
        const progress = Math.min((typed.length / typingText.length) * 100, 100);

        document.getElementById('accuracy').textContent = accuracy + '%';
        document.getElementById('speed').textContent = speed + ' WPM';
        document.getElementById('typing-progress').textContent = Math.round(progress) + '%';

        if (typed === typingText) {
            completeTypingChallenge(accuracy, speed);
        }
    });
}

function calculateAccuracy(original, typed) {
    if (typed.length === 0) return 0;
    
    let correct = 0;
    const minLength = Math.min(original.length, typed.length);
    
    for (let i = 0; i < minLength; i++) {
        if (original[i] === typed[i]) correct++;
    }
    
    return Math.round((correct / typed.length) * 100);
}

function calculateWPM(typed, startTime) {
    if (!startTime) return 0;
    
    const timeElapsed = (new Date().getTime() - startTime) / 1000 / 60; // minutes
    const words = typed.trim().split(/\s+/).length;
    
    return Math.round(words / timeElapsed) || 0;
}

function completeTypingChallenge(accuracy, speed) {
    const result = document.getElementById('typing-result');
    if (accuracy >= 90) { 
        result.innerHTML = `
            <div class="success-message">
                <strong>⚡ Excellent Typing!</strong><br>
                Accuracy: ${accuracy}% | Speed: ${speed} WPM
                <button class="btn" onclick="showContact()" style="margin-left: 1rem;">Access Contact</button>
            </div>
        `;
        game.challenges.typing = true;
    } else {
        result.innerHTML = `
            <div style="color: #ff6b35; margin-top: 1rem;">
                🎯 Good effort! You need 90%+ accuracy to unlock the contact form.<br>
                Current: ${accuracy}% accuracy
                <button class="btn" onclick="resetTyping()" style="margin-left: 1rem;">Try Again</button>
            </div>
        `;
    }
}

function resetTyping() {
    document.getElementById('typing-input').value = '';
    document.getElementById('typing-result').innerHTML = '';
    document.getElementById('accuracy').textContent = '0%';
    document.getElementById('speed').textContent = '0 WPM';
    document.getElementById('typing-progress').textContent = '0%';
}

function showContact() {
    game.unlockLevel(4); 
    game.switchToLevel(4); 
    document.getElementById('contact-content').style.display = 'block';
}
// Contact Form Handling 
document.getElementById('contact-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get('name');
    const email = formData.get('email');
    const message = formData.get('message');
    if (!name || !email || !message) {
        alert('Please fill in all fields!');
        return;
    }
    
    if (!isValidEmail(email)) {
        alert('Please enter a valid email address!');
        return;
    }
    const button = e.target.querySelector('button');
    const originalText = button.textContent;
    button.textContent = 'Sending...';
    button.disabled = true;
    
    setTimeout(() => {
        alert('🎉 Message sent successfully! Thanks for completing the Portfolio Quest!');
        e.target.reset();
        button.textContent = originalText;
        button.disabled = false;
        
        showGameComplete();
    }, 1500);
});

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showGameComplete() {
    const completionMessage = document.createElement('div');
    completionMessage.innerHTML = `
        <div style="
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.95);
            border: 3px solid #00ff88;
            border-radius: 20px;
            padding: 40px;
            text-align: center;
            z-index: 10000;
            box-shadow: 0 0 50px rgba(0, 255, 136, 0.8);
        ">
            <h2 style="color: #00ff88; font-size: 2.5rem; margin-bottom: 1rem;">
                🏆 QUEST COMPLETE! 🏆
            </h2>
            <p style="font-size: 1.2rem; margin-bottom: 2rem;">
                Congratulations! You've successfully navigated through all levels<br>
                and discovered the secrets of this developer's portfolio.
            </p>
            <p style="color: #ff6b35; font-size: 1rem;">
                Thanks for playing Portfolio Quest!
            </p>
            <button class="btn" onclick="this.parentElement.parentElement.remove()" style="margin-top: 1rem;">
                Close
            </button>
        </div>
    `;
    document.body.appendChild(completionMessage);
}

// Keyboard navigation 
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        game.switchToLevel(0);
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        const nextLevel = Math.min(game.currentLevel + 1, 4);
        
        if (game.unlockedLevels.includes(nextLevel)) {
            game.switchToLevel(nextLevel);
        } else {
            alert("🔒 Level " + nextLevel + " is locked! Complete the previous challenges first.");
        }
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        const prevLevel = Math.max(game.currentLevel - 1, 0);
        game.switchToLevel(prevLevel);
    }
});

// Easter egg: Konami Code
let konamiCode = [];
const konamiSequence = [
    'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
    'KeyB', 'KeyA'
];
document.addEventListener('keydown', (e) => {
    konamiCode.push(e.code);
    
    if (konamiCode.length > konamiSequence.length) {
        konamiCode.shift();
    }
    
    if (JSON.stringify(konamiCode) === JSON.stringify(konamiSequence)) {
        game.unlockedLevels = [0, 1, 2, 3, 4];
        localStorage.setItem('unlockedLevels', JSON.stringify(game.unlockedLevels));
        game.updateProgressBar();
        
        alert('🎮 CHEAT CODE ACTIVATED! All levels unlocked!');
        konamiCode = [];
    }
});

// Particle effect functions
function createParticle(x, y) {
    const particle = document.createElement('div');
    particle.style.cssText = `
        position: fixed;
        left: ${x}px;
        top: ${y}px;
        width: 4px;
        height: 4px;
        background: #00ff88;
        border-radius: 50%;
        pointer-events: none;
        z-index: 1001;
        animation: particleFade 2s ease-out forwards;
    `;
    
    document.body.appendChild(particle);
    
    setTimeout(() => {
        particle.remove();
    }, 2000);
}

const particleStyle = document.createElement('style');
particleStyle.textContent = `
    @keyframes particleFade {
        0% {
            opacity: 1;
            transform: scale(1) translateY(0);
        }
        100% {
            opacity: 0;
            transform: scale(0.5) translateY(-50px);
        }
    }
`;
document.head.appendChild(particleStyle);

document.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn') || 
        e.target.classList.contains('quiz-option') ||
        e.target.classList.contains('start-btn')) {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                createParticle(
                    e.clientX + (Math.random() - 0.5) * 20,
                    e.clientY + (Math.random() - 0.5) * 20
                );
            }, i * 100);
        }
    }
});