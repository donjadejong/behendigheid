// Variabelen voor DOM-elementen
const target = document.getElementById('target');
const scoreDisplay = document.getElementById('score');
const timerDisplay = document.getElementById('timer');
const gameArea = document.getElementById('gameArea');
const restartBtn = document.getElementById('restartBtn');
const pauseBtn = document.getElementById('pauseBtn');
const leaderboardEl = document.getElementById('leaderboard');
const timeSelect = document.getElementById('timeSelect');
const speedRange = document.getElementById('speedRange');
const startBtn = document.getElementById('startBtn');
const gameInfo = document.getElementById('gameInfo');

let score;
let timeLeft;
let gameActive;
let countdownTimeout;
let moveTimeout;
let paused = false;

// Functie: Verplaats het doelwit naar een willekeurige positie binnen het speelveld
function moveTarget() {
  if (!gameActive || paused) return;

  const maxX = gameArea.clientWidth - target.clientWidth;
  const maxY = gameArea.clientHeight - target.clientHeight;
  const randomX = Math.floor(Math.random() * maxX);
  const randomY = Math.floor(Math.random() * maxY);
  target.style.left = randomX + 'px';
  target.style.top = randomY + 'px';

  clearTimeout(moveTimeout);
  moveTimeout = setTimeout(moveTarget, Number(speedRange.value));
}

// Functie: Werk de score bij en update de weergave
function updateScore(newScore) {
  score = newScore;
  scoreDisplay.textContent = 'Score: ' + score;
}

// Functie: Werk de timer bij en update de weergave
function updateTimer(newTime) {
  timeLeft = newTime;
  timerDisplay.textContent = 'Tijd: ' + timeLeft + ' seconden';
}

// Functie: Laad leaderboard uit localStorage en toon de top 5 scores
function loadLeaderboard() {
  let leaderboard = JSON.parse(localStorage.getItem('leaderboard')) || [];
  leaderboardEl.innerHTML = '';
  leaderboard.slice(0, 5).forEach(entry => {
    const li = document.createElement('li');
    li.textContent = `${entry.name}: ${entry.score}`;
    leaderboardEl.appendChild(li);
  });
  return leaderboard;
}

// Functie: Sla nieuwe score met naam op in leaderboard en update de opslag
function saveScoreToLeaderboard(name, score) {
  let leaderboard = loadLeaderboard();
  leaderboard.push({name, score});
  leaderboard.sort((a, b) => b.score - a.score);
  leaderboard = leaderboard.slice(0, 5);
  localStorage.setItem('leaderboard', JSON.stringify(leaderboard));
  loadLeaderboard();
}

// Functie: Stop het spel en vraag om naam voor leaderboard
function endGame() {
  gameActive = false;
  paused = false;
  timerDisplay.textContent = 'Tijd om! Je eindscore is: ' + score;
  target.style.display = 'none';
  restartBtn.style.display = 'inline-block';
  pauseBtn.style.display = 'none';   // Pauzeerknop expliciet verbergen bij einde
  startBtn.style.display = 'inline-block';

  let playerName = prompt('Spel afgelopen! Voer je naam in voor het leaderboard:', 'Speler');
  if (playerName) {
    saveScoreToLeaderboard(playerName.trim() || 'Speler', score);
  }
}

// Functie: Aftellen van de timer tijdens het spel
function countdown() {
  if (!gameActive || paused) return;
  if (timeLeft <= 0) {
    endGame();
    return;
  }
  updateTimer(timeLeft - 1);
  countdownTimeout = setTimeout(countdown, 1000);
}

// Event: Klik op het doelwit verhoogt de score en verplaatst het doelwit
target.addEventListener('click', (event) => {
  if (!gameActive || paused) return;
  event.stopPropagation();
  updateScore(score + 1);
  moveTarget();
});

// Event: Klikken buiten het doelwit geeft strafpunten (score en tijd)
gameArea.addEventListener('click', () => {
  if (!gameActive || paused) return;
  updateScore(Math.max(0, score - 1));
  updateTimer(Math.max(0, timeLeft - 3));
});

// Event: Knop 'Speel opnieuw' start het spel opnieuw
restartBtn.addEventListener('click', () => {
  restartBtn.style.display = 'none';
  gameInfo.style.display = 'block';
  startGame();
});

// Event: Knop pauze/afspelen wisselt tussen pauzeren en spelen; knop blijft zichtbaar zolang spel actief
pauseBtn.addEventListener('click', () => {
  if (!gameActive) return;

  paused = !paused;
  if (paused) {
    pauseBtn.textContent = 'Verder spelen';
  } else {
    pauseBtn.textContent = 'Pauzeer';
    countdown();
    moveTarget();
  }
});

// Event: Startknop toont de game controls en start het spel
startBtn.addEventListener('click', () => {
  startBtn.style.display = 'none';
  gameInfo.style.display = 'block';
  pauseBtn.style.display = 'inline-block';  // Pauzeerknop altijd tonen bij start
  restartBtn.style.display = 'none';
  startGame();
});

// Event: Wijzig speeltijd alleen mogelijk buiten actief spel
timeSelect.addEventListener('change', () => {
  if (!gameActive) {
    updateTimer(Number(timeSelect.value));
  }
});

// Event: Wijzig speelsnelheid tijdens het spel
speedRange.addEventListener('input', () => {
  if (gameActive && !paused) {
    clearTimeout(moveTimeout);
    moveTarget();
  }
});

// Functie: Begin het spel met reset variabelen en start timer en target
function startGame() {
  updateScore(0);
  updateTimer(Number(timeSelect.value));
  gameActive = true;
  paused = false;
  target.style.display = 'block';
  moveTarget();
  countdown();
  pauseBtn.style.display = 'inline-block';  // Pauzeerknop altijd zichtbaar bij spelstart
  restartBtn.style.display = 'none';
  startBtn.style.display = 'none';
}

// Initialiseer leaderboard bij laden
loadLeaderboard();
