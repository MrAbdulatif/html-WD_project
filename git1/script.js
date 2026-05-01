// Vazifalarni saqlash uchun massiv
let tasks = [];
let currentFilter = 'all';

// DOM elementlari
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksList = document.getElementById('tasksList');
const totalTasksSpan = document.getElementById('totalTasks');
const completedTasksSpan = document.getElementById('completedTasks');
const activeTasksSpan = document.getElementById('activeTasks');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const filterBtns = document.querySelectorAll('.filter-btn');

// LocalStorage dan ma'lumotlarni yuklash
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
    renderTasks();
}

// LocalStorage ga saqlash
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Yangi vazifa qo'shish
function addTask() {
    const text = taskInput.value.trim();
    if (text === '') {
        alert('Iltimos, vazifa matnini kiriting!');
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    taskInput.value = '';
    saveTasks();
    renderTasks();
}

// Vazifani o'chirish
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

// Vazifa holatini o'zgartirish (bajarilgan/bajarilmagan)
function toggleTask(id) {
    const task = tasks.find(task => task.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

// Tugallangan vazifalarni tozalash
function clearCompleted() {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
}

// Statistikani yangilash
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const active = total - completed;

    totalTasksSpan.textContent = total;
    completedTasksSpan.textContent = completed;
    activeTasksSpan.textContent = active;
}

// Vazifalarni filtrlash
function getFilteredTasks() {
    switch(currentFilter) {
        case 'active':
            return tasks.filter(task => !task.completed);
        case 'completed':
            return tasks.filter(task => task.completed);
        default:
            return tasks;
    }
}

// Vazifalarni render qilish
function renderTasks() {
    const filteredTasks = getFilteredTasks();
    
    if (filteredTasks.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <div style="font-size: 3rem;">📭</div>
                <p>Hech qanday vazifa topilmadi</p>
                <p style="font-size: 0.9rem;">Yangi vazifa qo'shing!</p>
            </div>
        `;
        updateStats();
        return;
    }

    tasksList.innerHTML = filteredTasks.map(task => `
        <div class="task-item" data-id="${task.id}">
            <input 
                type="checkbox" 
                class="task-checkbox" 
                ${task.completed ? 'checked' : ''}
                onchange="toggleTask(${task.id})"
            >
            <span class="task-text ${task.completed ? 'completed' : ''}">${escapeHtml(task.text)}</span>
            <button class="delete-btn" onclick="deleteTask(${task.id})">O'chirish</button>
        </div>
    `).join('');
    
    updateStats();
}

// XSS hujumlaridan himoya qilish
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Filterni o'zgartirish
function setFilter(filter) {
    currentFilter = filter;
    
    // Active filter button ni yangilash
    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderTasks();
}

// Event listeners
addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});
clearCompletedBtn.addEventListener('click', clearCompleted);

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter);
    });
});

// Ilovani ishga tushirish
loadTasks();

// Konsolga chiqarish
console.log('Task Manager ilovasi ishga tushdi!');
console.log('Vazifalar soni:', tasks.length);