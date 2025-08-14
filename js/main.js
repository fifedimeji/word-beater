const diff = document.getElementById('difficulty');
const gameContainer = document.querySelector('.container');
const secondsSpan = document.getElementById('seconds');
const easyBtn = document.getElementById('easy-btn');
const mediumBtn = document.getElementById('medium-btn');
const hardBtn = document.getElementById('hard-btn');
const currentWord = document.getElementById('current-word')
const wordInput = document.getElementById('word-input')
const message = document.getElementById('message')
const timeDisplay = document.getElementById('time')
const scoreDisplay = document.getElementById('score')

let score = 0
let time = 0
let isPlaying = false
let currentDifficulty = ''
let countdownInterval = null
let isGameOver = false

// TRANSITION TIME
const shakeTime = 200 // SHAKE ON FAIL

// DIFFICULTY SETTINGS
const difficulties = {
    easy: {time: 5},
    medium: {time: 3},
    hard: {time: 2}
};

// EVENTS FOR DIFFICULTY
document.addEventListener('DOMContentLoaded', getDifficulty)
easyBtn.addEventListener('click', () => startGame('easy'));
mediumBtn.addEventListener('click', () => startGame('medium'));
hardBtn.addEventListener('click', () => startGame('hard'));

// WORD CHECKING
wordInput.addEventListener('input', checkWord)

// ANSWER
// wordInput.addEventListener('keyup', function(e){
//     if(e.key === 'Enter'){
//         submitAnswer()
//     }
// })

function getDifficulty(){
    diff.style.display = 'block'
}


async function startGame(difficulty, firstWord = null) {
    // RESET GAME STATE
    score = 0
    isPlaying = true
    currentDifficulty = difficulty

    // ShOW GAME CONTAINER
    gameContainer.style.display = 'block';

    // CLEAR INPUT
    wordInput.value = ''
    wordInput.focus()

    // UPDATE DISPLAYS
    scoreDisplay.textContent = score
    message.textContent = ''
   
    // SET THE TIME FOR THE SELECTED DIFFICULTY
    secondsSpan.textContent = difficulties[difficulty].time;

    // START ROUND
    await nextWord()
}

// NEXT WORD
async function nextWord(specifiedWord = null){
    if(!isPlaying && isGameOver) return

    // SET TIMER
    time = difficulties[currentDifficulty].time
    timeDisplay.textContent = time

    // SHOW RANDOM WORD
    let word
    if(specifiedWord){
        word = specifiedWord
    } else {
        word = await fetchRandomWord();
    }
    currentWord.textContent = word;

    // CLEAR INPUT
    wordInput.value = ''
    wordInput.focus()

    // CLEAR PREVIOUS INTERVAL
    if(countdownInterval)(
        clearInterval(countdownInterval)
    )

    // CALL COUNTDOWN
    countdownInterval = setInterval(countdown, 1000)
}

// FUNCTION TO GET A SINGLE RANDOM WORD
async function fetchRandomWord() {
  try {
    const response = await fetch('https://random-word-api.herokuapp.com/word');
    const data = await response.json();
    return data[0]; // API RETURNS AN ARRAY< GET FIRST WORD
  } catch (error) {
    console.error('Error fetching word:', error);
    return 'error'; // FALLBACK WORD
  }
}

function submitAnswer() {
    if (!isPlaying && !isGameOver) return
  
    const typedWord = wordInput.value.toLowerCase().trim()
    const targetWord = currentWord.textContent.toLowerCase().trim()
  
    if (typedWord === targetWord) {
        if(isGameOver){
            startGame(currentDifficulty, typedWord)
            return
        }
    // CORRECT WORD
        score++
        scoreDisplay.textContent = score
        message.textContent = 'Correct!'
        message.className = 'mt-3 text-success'
    
    // CLEAR INTERVAL START NEXT ROUND
    clearInterval(countdownInterval)
    setTimeout(() => {
        message.textContent = ''
        nextWord()
    }, 500)} else if(isGameOver){
        // WRONG WORD
        message.textContent = `Final score ${score}. Type "${currentWord.textContent}" to restart.`
        message.className = 'mt-3 text-danger'
        return
    } else {
        // WRONG ANSWER
        clearInterval(countdownInterval)

        // SHAKE EFFECT
        gameContainer.style.animation = `shake ${shakeTime}ms`
        message.textContent = 'Game Over! Try again.'
        message.className = 'mt-3 text-danger'

        // REMOVE SHAKE EFFECT
        setTimeout(() => {
            gameContainer.style.animation = ''
        }, shakeTime)

        // GAME OVER
        setTimeout(() => {
            gameOver()
        }, 1000)
    }
}

function checkWord(){
    if(!isPlaying && !isGameOver) return

    const typedWord = wordInput.value.toLowerCase().trim()
    const targetWord = currentWord.textContent.toLowerCase().trim()

    if(typedWord === targetWord){
        if(isGameOver){
            startGame(currentDifficulty, typedWord)
            return
        }
        // CORRECT WORD
        score ++
        scoreDisplay.textContent = score
        message.textContent = 'Correct!'
        message.className = 'mt-3 text-success'

        // CLEAR INTERVAL, START NEXT WORD
        clearInterval(countdownInterval)
        setTimeout(() => {
            message.textContent = ''
            nextWord()
        }, 500)
    }
}

function countdown(){
    // MAKE SURE TIME IS NOT RUN OUT
    if(time > 0){
        // DECREASE THE TIME
        time --
    } else if(time === 0) {
        // GAME OVER
        clearInterval(countdownInterval)

        // SHAKE EFFECT
        gameContainer.style.animation = `shake ${shakeTime}ms`
        message.textContent = 'Game Over'
        message.className = 'mt-3 text-danger'

        // REMOVE SHAKE EFFECT
        setTimeout(() => {
            gameOver()
        }, 1000)
    }
    // TIME DISPLAY
    timeDisplay.textContent = time
}

function gameOver(){
    isPlaying = false
    isGameOver = true
    clearInterval(countdownInterval)

    // SHOW FINAL SCORE AND RESTART INSTRUCTION
    message.textContent = `Final Score: ${score}. Type "${currentWord.textContent}" to restart!`
    message.className = 'mt-3 text-danger'
    
    // KEEP INPUT FOCUSED FOR RESTART
    wordInput.focus()
}