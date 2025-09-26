let questions = [];
let currentQuestions = [];
let currentIndex = 0;
let score = 0;
let userAnswers = [];

// Load JSON questions
fetch("chemistry_questions.json")
  .then(response => response.json())
  .then(data => questions = data)
  .then(() => loadLeaderboard());

// DOM Elements
const setupDiv = document.getElementById("setup");
const quizDiv = document.getElementById("quiz");
const resultDiv = document.getElementById("result");
const reviewDiv = document.getElementById("review");
const questionText = document.getElementById("questionText");
const questionCategory = document.getElementById("questionCategory");
const choicesDiv = document.getElementById("choices");
const nextBtn = document.getElementById("nextBtn");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const numQuestionsSelect = document.getElementById("numQuestions");
const scoreSpan = document.getElementById("score");
const leaderboardList = document.getElementById("leaderboardList");
const resetLeaderboardBtn = document.getElementById("resetLeaderboard");
const progressText = document.getElementById("progressText");
const backToSetupBtn = document.getElementById("backToSetup");

// Start Quiz
startBtn.addEventListener("click", () => {
  const num = parseInt(numQuestionsSelect.value);
  currentQuestions = shuffleArray(questions).slice(0, num);
  currentIndex = 0;
  score = 0;
  userAnswers = [];
  setupDiv.classList.add("hidden");
  quizDiv.classList.remove("hidden");
  resultDiv.classList.add("hidden");
  reviewDiv.classList.add("hidden");
  showQuestion();
});

// Next Question
nextBtn.addEventListener("click", () => {
  currentIndex++;
  if (currentIndex < currentQuestions.length) {
    showQuestion();
  } else {
    endQuiz();
  }
});

// Restart Quiz
restartBtn.addEventListener("click", () => {
  setupDiv.classList.remove("hidden");
  quizDiv.classList.add("hidden");
  resultDiv.classList.add("hidden");
  reviewDiv.classList.add("hidden");
});

// Reset Leaderboard
resetLeaderboardBtn.addEventListener("click", () => {
  localStorage.removeItem("chemLeaderboard");
  loadLeaderboard();
});

// Back to Setup
backToSetupBtn.addEventListener("click", () => {
  setupDiv.classList.remove("hidden");
  reviewDiv.classList.add("hidden");
  resultDiv.classList.add("hidden");
});

// Show Question
function showQuestion() {
  const q = currentQuestions[currentIndex];

  // Category emoji
  let emoji = getCategoryEmoji(q.category);
  questionCategory.textContent = `${emoji} ${q.category}`;
  questionText.textContent = q.question;

  // Shuffle choices
  const shuffledChoices = shuffleArray([...q.choices]);

  // Choices
  choicesDiv.innerHTML = "";
  shuffledChoices.forEach(choice => {
    const btn = document.createElement("button");
    btn.textContent = choice;
    btn.addEventListener("click", () => checkAnswer(choice));
    choicesDiv.appendChild(btn);
  });

  nextBtn.classList.add("hidden");
  progressText.textContent = `Question ${currentIndex + 1} of ${currentQuestions.length}`;
}

// Check Answer
function checkAnswer(choice) {
  const correct = currentQuestions[currentIndex].answer;
  
  userAnswers[currentIndex] = { 
    question: currentQuestions[currentIndex].question,
    correct: correct,
    chosen: choice 
  };

  [...choicesDiv.children].forEach(btn => {
    btn.disabled = true;
    if (btn.textContent === correct) {
      btn.style.background = "#16a34a";
      btn.style.color = "white";
    } else if (btn.textContent === choice) {
      btn.style.background = "#dc2626";
      btn.style.color = "white";
    }
  });

  if (choice === correct) score++;
  nextBtn.classList.remove("hidden");
}

// End Quiz
function endQuiz() {
  quizDiv.classList.add("hidden");
  resultDiv.classList.remove("hidden");
  scoreSpan.textContent = `${score} / ${currentQuestions.length}`;
  saveScore(score);
  loadLeaderboard();
  showReview();
}

// Shuffle Array
function shuffleArray(arr) {
  return arr.sort(() => Math.random() - 0.5);
}

// Category Emojis
function getCategoryEmoji(category) {
  switch(category) {
    case "Atoms": return "⚛️";
    case "Bonds": return "🔗";
    case "Periodic Table": return "🧪";
    case "Chemical Reactions": return "⚡";
    case "Acids & Bases": return "🧫";
    case "Matter": return "🌡️";
    case "Compounds": return "🧴";
    default: return "❓";
  }
}

// Review Accordion
function showReview() {
  const reviewList = document.getElementById("reviewList");
  reviewList.innerHTML = "";

  userAnswers.forEach((entry, i) => {
    const wrapper = document.createElement("div");
    wrapper.classList.add("review-item");

    const header = document.createElement("div");
    header.classList.add("review-header");
    header.classList.add(entry.chosen === entry.correct ? "correct" : "incorrect");
    header.innerHTML = `Q${i+1}: ${entry.question} <span>▼</span>`;

    const body = document.createElement("div");
    body.classList.add("review-body");
    body.innerHTML = `
      <p><strong>Your Answer:</strong> 
        <span style="color:${entry.chosen === entry.correct ? "#16a34a" : "#dc2626"}">
          ${entry.chosen}
        </span>
      </p>
      <p><strong>Correct Answer:</strong> ${entry.correct}</p>
    `;

    // Auto-open incorrect answers
    if (entry.chosen !== entry.correct) {
      body.style.display = "block";
      header.querySelector("span").textContent = "▲";
    }

    header.addEventListener("click", () => {
      const isOpen = body.style.display === "block";
      body.style.display = isOpen ? "none" : "block";
      header.querySelector("span").textContent = isOpen ? "▼" : "▲";
    });

    wrapper.appendChild(header);
    wrapper.appendChild(body);
    reviewList.appendChild(wrapper);
  });

  reviewDiv.classList.remove("hidden");
}

// Local Storage Leaderboard
function saveScore(newScore) {
  const leaderboard = JSON.parse(localStorage.getItem("chemLeaderboard")) || [];
  const name = prompt("Enter your name for the leaderboard:", "Student") || "Student";
  leaderboard.push({name: name, score: newScore});
  leaderboard.sort((a,b) => b.score - a.score);
  localStorage.setItem("chemLeaderboard", JSON.stringify(leaderboard.slice(0,10)));
}

function loadLeaderboard() {
  const leaderboard = JSON.parse(localStorage.getItem("chemLeaderboard")) || [];
  leaderboardList.innerHTML = "";
  leaderboard.forEach(entry => {
    const li = document.createElement("li");
    li.textContent = `${entry.name}: ${entry.score}`;
    leaderboardList.appendChild(li);
  });
}
