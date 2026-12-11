
// ==============================
// ToDo機能
// ==============================

const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

let todos = loadTodos();

render();

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  todos.push({
    id: crypto.randomUUID(),
    text: text,
    completed: false
  });

  input.value = '';
  saveAndRender();
  input.focus();
});

function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  render();
}

function render() {
  list.replaceChildren();

  for (const todo of todos) {
    const item = document.createElement('li');
    item.className = 'todo-item' +
      (todo.completed ? ' completed' : '');

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);
    check.setAttribute(
      'aria-label',
      todo.text + 'を完了にする'
    );

    check.addEventListener('change', () => {
      todo.completed = check.checked;
      saveAndRender();
    });

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';
    deleteButton.setAttribute(
      'aria-label',
      todo.text + 'を削除'
    );

    deleteButton.addEventListener('click', () => {
      todos = todos.filter(item => item.id !== todo.id);
      saveAndRender();
    });

    item.append(check, text, deleteButton);
    list.append(item);
  }

  emptyMessage.hidden = todos.length > 0;
}


// ==============================
// 健康チェック機能
// ==============================

const questions = [
  {
    question: '最近、睡眠は十分にとれていますか？',
    options: [
      { text: '十分とれている', score: 2 },
      { text: 'だいたいとれている', score: 1 },
      { text: 'あまりとれていない', score: 0 }
    ],
    advice: '睡眠時間や寝る前の過ごし方を振り返ってみよう。'
  },
  {
    question: '普段、食事は規則正しくとれていますか？',
    options: [
      { text: '毎日規則正しい', score: 2 },
      { text: 'だいたい規則正しい', score: 1 },
      { text: '不規則になりがち', score: 0 }
    ],
    advice: 'できる範囲で食事の時間を整えてみよう。'
  },
  {
    question: '普段、体を動かす機会はありますか？',
    options: [
      { text: 'よくある', score: 2 },
      { text: 'ときどきある', score: 1 },
      { text: 'あまりない', score: 0 }
    ],
    advice: '散歩や軽いストレッチなど、無理のない活動を取り入れてみよう。'
  },
  {
    question: '最近、気分転換できていますか？',
    options: [
      { text: '十分できている', score: 2 },
      { text: 'ときどきできている', score: 1 },
      { text: 'あまりできていない', score: 0 }
    ],
    advice: '好きなことをする時間や、ゆっくり休む時間を作ってみよう。'
  }
];

const quiz = document.getElementById('health-quiz');
const resultArea = document.getElementById('health-result');

const questionCount = document.getElementById('question-count');
const questionText = document.getElementById('question-text');
const answerOptions = document.getElementById('answer-options');
const progressFill = document.getElementById('progress-fill');

const resultTitle = document.getElementById('result-title');
const resultMessage = document.getElementById('result-message');
const resultAdvice = document.getElementById('result-advice');
const restartButton = document.getElementById('restart-button');

let currentQuestion = 0;
let totalScore = 0;
let answers = [];

showQuestion();

function showQuestion() {
  const question = questions[currentQuestion];

  questionCount.textContent =
    `質問 ${currentQuestion + 1} / ${questions.length}`;

  questionText.textContent = question.question;

  progressFill.style.width =
    `${((currentQuestion + 1) / questions.length) * 100}%`;

  answerOptions.replaceChildren();

  question.options.forEach((option) => {
    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'answer-button';
    button.textContent = option.text;

    button.addEventListener('click', () => {
      selectAnswer(option.score);
    });

    answerOptions.append(button);
  });
}

function selectAnswer(score) {
  totalScore += score;
  answers.push(score);

  currentQuestion++;

  if (currentQuestion < questions.length) {
    showQuestion();
  } else {
    showResult();
  }
}

function showResult() {
  quiz.hidden = true;
  resultArea.hidden = false;

  const maxScore = questions.length * 2;

  if (totalScore >= 7) {
    resultTitle.textContent = 'いい調子！';
    resultMessage.textContent =
      '日々の生活習慣を大切にできているようだね。今の習慣を続けてみよう！';
  } else if (totalScore >= 4) {
    resultTitle.textContent = '少しずつ整えてみよう';
    resultMessage.textContent =
      'できていることもあるね。気になる項目から少しずつ見直してみよう。';
  } else {
    resultTitle.textContent = '自分のペースで見直そう';
    resultMessage.textContent =
      '無理をせず、休息や生活習慣を少しずつ振り返ってみよう。';
  }

  resultAdvice.replaceChildren();

  questions.forEach((question, index) => {
    if (answers[index] < 2) {
      const item = document.createElement('li');
      item.textContent = question.advice;
      resultAdvice.append(item);
    }
  });

  if (resultAdvice.children.length === 0) {
    const item = document.createElement('li');
    item.textContent = '今の生活習慣を大切に続けてみよう！';
    resultAdvice.append(item);
  }
}

restartButton.addEventListener('click', () => {
  currentQuestion = 0;
  totalScore = 0;
  answers = [];

  resultArea.hidden = true;
  quiz.hidden = false;

  showQuestion();
});
