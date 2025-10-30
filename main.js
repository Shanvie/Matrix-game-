// --- Puzzle Data ---
const PUZZLES = [
    {
        level: 1,
        A: 5, B: 4, C: 6, D: 2, E: 2, F: 6, G: 5, H: 8, I: 5,
        R1: 15, R2: 10, R3: 18, C1: 12, C2: 14, C3: 17, missing: { 'E': 2, 'F': 6 }
    },
    {
        level: 2,
        A: 10, B: 3, C: 7, D: 1, E: 5, F: 8, G: 4, H: 9, I: 2,
        R1: 20, R2: 14, R3: 15, C1: 15, C2: 17, C3: 17, missing: { 'E': 5, 'F': 8 }
    },
    {
        level: 3,
        A: 8, B: 1, C: 4, D: 3, E: 7, F: 2, G: 6, H: 5, I: 9,
        R1: 13, R2: 12, R3: 20, C1: 17, C2: 13, C3: 15, missing: { 'E': 7, 'F': 2 }
    },
    {
        level: 4,
        A: 15, B: 12, C: 1, D: 4, E: 10, F: 8, G: 7, H: 3, I: 6,
        R1: 28, R2: 22, R3: 16, C1: 26, C2: 25, C3: 15, missing: { 'E': 10, 'F': 8 }
    }
];

// --- Game State Variables ---
let currentPuzzleIndex = 0;
let currentAnswers = {};
let startTime = Date.now();
let timerInterval = null;
let gameFinished = false;

// DOM element references
const feedbackElement = document.getElementById('feedback');
const timeValueElement = document.getElementById('timeValue');
const levelValueElement = document.getElementById('levelValue');
const checkBtn = document.getElementById('checkBtn');

// --- Utility Functions ---

/**
 * Converts base64 encoded PCM audio data to an ArrayBuffer. 
 * Included for completeness, though not used here.
 */
const base64ToArrayBuffer = (base64) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
};

// --- Timer Functions ---

function startTimer() {
    startTime = Date.now();
    if (timerInterval) clearInterval(timerInterval); // Clear any existing interval
    timerInterval = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        timeValueElement.textContent = elapsed.toFixed(2);
    }, 100);
}

function stopTimer() {
    clearInterval(timerInterval);
}

// --- Puzzle Management ---

/**
 * Loads a puzzle's data into the HTML grid.
 * @param {number} index The index of the puzzle to load from the PUZZLES array.
 */
function loadPuzzle(index) {
    gameFinished = false;
    if (index >= PUZZLES.length) {
        // All levels completed!
        feedbackElement.innerHTML = `<span class="text-yellow-600">ALL PUZZLES SOLVED!</span> Fantastic job! You mastered the matrices.`;
        feedbackElement.className = 'mt-4 text-center font-bold text-2xl text-purple-700';
        stopTimer();
        checkBtn.textContent = "Game Complete";
        checkBtn.disabled = true;
        document.querySelectorAll('.input-cell input').forEach(input => {
            input.parentElement.classList.add('disabled');
        });
        return;
    }

    const puzzle = PUZZLES[index];
    currentAnswers = puzzle.missing;

    // 1. Update Fixed Grid Cells (A, B, C, D, G, H, I)
    ['A', 'B', 'C', 'D', 'G', 'H', 'I'].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.textContent = puzzle[id];
    });

    // 2. Update Sum Cells (R1, R2, R3, C1, C2, C3)
    ['R1', 'R2', 'R3', 'C1', 'C2', 'C3'].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.textContent = puzzle[id];
    });

    // 3. Reset Input Cells (E, F)
    const inputFields = document.querySelectorAll('.input-cell input');
    inputFields.forEach(input => {
        const parentCell = input.parentElement;
        
        // Clear state
        input.value = '';
        input.setAttribute('data-answer', currentAnswers[parentCell.id]);
        
        // Clear styling and re-enable
        parentCell.classList.remove('correct-input-style', 'incorrect-input-style', 'disabled');
        input.parentElement.classList.remove('disabled');
        input.disabled = false;
    });
    
    // 4. Update Level & Feedback
    currentPuzzleIndex = index;
    levelValueElement.textContent = index + 1;
    feedbackElement.textContent = `Level ${index + 1} loaded. Go!`;
    feedbackElement.className = 'mt-4 text-center font-bold text-lg text-yellow-600 min-h-6';
    
    // 5. Restart Timer
    startTimer();
    checkBtn.textContent = "Check All (or just keep typing!)";
    checkBtn.disabled = false;
}

// --- Game Logic Functions ---

/**
 * Provides instant feedback on the user input and checks for a win.
 * @param {HTMLInputElement} inputElement The input field being updated.
 */
function updateInput(inputElement) {
    if (gameFinished) return;

    const parentCell = inputElement.parentElement;
    const parentId = parentCell.id;
    const userAnswer = parseInt(inputElement.value, 10);
    const correctAnswer = currentAnswers[parentId]; // Use dynamic answers

    // Clear previous styling
    parentCell.classList.remove('correct-input-style', 'incorrect-input-style');

    if (inputElement.value === "") {
        // If the field is cleared, reset feedback slightly
        feedbackElement.textContent = `Level ${currentPuzzleIndex + 1}: Solve the puzzle!`;
        feedbackElement.className = 'mt-4 text-center font-bold text-lg text-yellow-600 min-h-6';
    } else if (userAnswer === correctAnswer) {
        // Correct
        parentCell.classList.add('correct-input-style');
    } else {
        // Incorrect
        parentCell.classList.add('incorrect-input-style');
    }
    
    // Check for victory after every input change
    checkWinCondition();
}

/**
 * Checks if all fields are correctly filled.
 */
function checkWinCondition() {
    if (gameFinished) return;

    const inputFields = document.querySelectorAll('.input-cell input');
    let allCorrect = true;
    let answeredCount = 0;
    
    inputFields.forEach(input => {
        const parentId = input.parentElement.id;
        const userAnswer = parseInt(input.value, 10);
        const correctAnswer = currentAnswers[parentId];
        
        if (input.value !== "") {
            answeredCount++;
        }

        if (userAnswer !== correctAnswer) {
            allCorrect = false;
        }
    });

    if (allCorrect && answeredCount === inputFields.length) {
        handleVictory();
    } else if (answeredCount === inputFields.length) {
         feedbackElement.textContent = "Almost! Some inputs are still incorrect. Try again.";
         feedbackElement.className = 'mt-4 text-center font-bold text-lg text-red-600 min-h-6';
    } else {
         feedbackElement.textContent = "Keep solving!";
         feedbackElement.className = 'mt-4 text-center font-bold text-lg text-yellow-600 min-h-6';
    }
}

/**
 * Executes when the user wins the game.
 */
function handleVictory() {
    stopTimer();
    gameFinished = true;
    const finalTime = timeValueElement.textContent;
    
    feedbackElement.innerHTML = `<span class="text-green-600">VICTORY! Level ${currentPuzzleIndex + 1} solved in **${finalTime}s!**</span><br>Loading next puzzle...`;
    feedbackElement.className = 'mt-4 text-center font-bold text-2xl animate-pulse';

    // Visually disable inputs after winning
    document.querySelectorAll('.input-cell').forEach(cell => {
        cell.classList.add('disabled');
    });
    checkBtn.textContent = "Next Level Loading...";
    checkBtn.disabled = true;

    // Wait a moment before loading the next level
    setTimeout(() => {
        loadPuzzle(currentPuzzleIndex + 1);
    }, 1500);
}

// --- Initialization ---

window.onload = function() {
    // Start the game by loading the first puzzle
    loadPuzzle(0);
};