// State
let tasks = JSON.parse(localStorage.getItem('focusTasks')) || [];
let stats = JSON.parse(localStorage.getItem('focusStats')) || { tasksCompleted: 0, pomodorosCompleted: 0 };

// Timer State
let timerInterval;
let timeLeft = 25 * 60; // default 25 mins
let isRunning = false;
let currentMode = 'work'; // 'work' or 'break'

// DOM Elements
const timeDisplay = document.getElementById('time-display');
const btnStart = document.getElementById('btn-start');
const btnPause = document.getElementById('btn-pause');
const btnReset = document.getElementById('btn-reset');
const modeWorkBtn = document.getElementById('mode-work');
const modeBreakBtn = document.getElementById('mode-break');

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('new-task-input');
const taskList = document.getElementById('task-list');

const tasksCompletedEl = document.getElementById('tasks-completed-count');
const pomodorosCompletedEl = document.getElementById('pomodoros-completed-count');

// --- Initialization ---
function init() {
    renderTasks();
    updateStatsDisplay();
    updateTimerDisplay();
}

// --- Timer Logic ---
function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    document.title = `${timeDisplay.textContent} - FocusTime`;
}

function startTimer() {
    if (isRunning) return;
    isRunning = true;
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            isRunning = false;
            handleTimerComplete();
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerInterval);
    isRunning = false;
}

function resetTimer() {
    pauseTimer();
    timeLeft = currentMode === 'work' ? 25 * 60 : 5 * 60;
    updateTimerDisplay();
}

function setMode(mode) {
    currentMode = mode;
    if (mode === 'work') {
        modeWorkBtn.classList.add('active');
        modeBreakBtn.classList.remove('active');
        timeLeft = 25 * 60;
    } else {
        modeBreakBtn.classList.add('active');
        modeWorkBtn.classList.remove('active');
        timeLeft = 5 * 60;
    }
    resetTimer();
}

function handleTimerComplete() {
    // Play sound or notification (simplified for now)
    if (currentMode === 'work') {
        stats.pomodorosCompleted++;
        saveStats();
        updateStatsDisplay();
        setMode('break');
        alert('Pomodoro completed! Time for a break.');
    } else {
        setMode('work');
        alert('Break over! Back to work.');
    }
}

// Timer Event Listeners
btnStart.addEventListener('click', startTimer);
btnPause.addEventListener('click', pauseTimer);
btnReset.addEventListener('click', resetTimer);
modeWorkBtn.addEventListener('click', () => setMode('work'));
modeBreakBtn.addEventListener('click', () => setMode('break'));

// --- Task Logic ---
function renderTasks() {
    taskList.innerHTML = '';
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        li.innerHTML = `
            <div class="task-content">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-index="${index}">
                <span class="task-text">${escapeHtml(task.text)}</span>
            </div>
            <button class="btn-delete" data-index="${index}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
        `;
        taskList.appendChild(li);
    });
}

function addTask(e) {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;
    
    tasks.push({ text, completed: false });
    taskInput.value = '';
    saveTasks();
    renderTasks();
}

function toggleTask(index) {
    tasks[index].completed = !tasks[index].completed;
    
    if (tasks[index].completed) {
        stats.tasksCompleted++;
    } else {
        stats.tasksCompleted = Math.max(0, stats.tasksCompleted - 1);
    }
    
    saveTasks();
    saveStats();
    renderTasks();
    updateStatsDisplay();
}

function deleteTask(index) {
    if (tasks[index].completed) {
        stats.tasksCompleted = Math.max(0, stats.tasksCompleted - 1);
        saveStats();
        updateStatsDisplay();
    }
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
}

// Task Event Listeners
taskForm.addEventListener('submit', addTask);

taskList.addEventListener('click', (e) => {
    if (e.target.classList.contains('task-checkbox')) {
        toggleTask(e.target.dataset.index);
    } else if (e.target.closest('.btn-delete')) {
        const btn = e.target.closest('.btn-delete');
        deleteTask(btn.dataset.index);
    }
});

// --- Storage & Utils ---
function saveTasks() {
    localStorage.setItem('focusTasks', JSON.stringify(tasks));
}

function saveStats() {
    localStorage.setItem('focusStats', JSON.stringify(stats));
}

function updateStatsDisplay() {
    tasksCompletedEl.textContent = stats.tasksCompleted;
    pomodorosCompletedEl.textContent = stats.pomodorosCompleted;
}

function escapeHtml(unsafe) {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

// Start app
init();
