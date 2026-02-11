const STORAGE_KEY = 'taskbloom.todos.v1';
const THEME_KEY = 'taskbloom.theme';

const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const filterButtons = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompleted');
const tasksLeft = document.getElementById('tasksLeft');
const progressBar = document.getElementById('progressBar');
const progressLabel = document.getElementById('progressLabel');
const themeToggle = document.getElementById('themeToggle');
const todoItemTemplate = document.getElementById('todoItemTemplate');

let todos = loadTodos();
let currentFilter = 'all';

initializeTheme();
render();

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createTodo(text) {
  return {
    id: crypto.randomUUID(),
    text,
    completed: false,
    createdAt: new Date().toISOString()
  };
}

function formatDate(iso) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(iso));
}

function getFilteredTodos() {
  if (currentFilter === 'active') {
    return todos.filter((todo) => !todo.completed);
  }

  if (currentFilter === 'completed') {
    return todos.filter((todo) => todo.completed);
  }

  return todos;
}

function updateStats() {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;
  const left = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  tasksLeft.textContent = String(left);
  progressBar.style.width = `${percent}%`;
  progressLabel.textContent = `${percent}% completed`;
}

function render() {
  todoList.innerHTML = '';
  const visibleTodos = getFilteredTodos();

  visibleTodos.forEach((todo) => {
    const node = todoItemTemplate.content.firstElementChild.cloneNode(true);
    const toggle = node.querySelector('.toggle');
    const textNode = node.querySelector('.todo-text');
    const timeNode = node.querySelector('.todo-time');
    const editBtn = node.querySelector('.edit-btn');
    const deleteBtn = node.querySelector('.delete-btn');

    node.dataset.id = todo.id;
    toggle.checked = todo.completed;
    textNode.textContent = todo.text;
    timeNode.textContent = `Added ${formatDate(todo.createdAt)}`;
    node.classList.toggle('completed', todo.completed);

    toggle.addEventListener('change', () => {
      todos = todos.map((item) =>
        item.id === todo.id ? { ...item, completed: toggle.checked } : item
      );
      saveTodos();
      render();
    });

    editBtn.addEventListener('click', () => {
      const updated = prompt('Edit task', todo.text);
      if (updated === null) return;
      const clean = updated.trim();
      if (!clean) return;

      todos = todos.map((item) =>
        item.id === todo.id ? { ...item, text: clean } : item
      );
      saveTodos();
      render();
    });

    deleteBtn.addEventListener('click', () => {
      todos = todos.filter((item) => item.id !== todo.id);
      saveTodos();
      render();
    });

    todoList.appendChild(node);
  });

  emptyState.style.display = visibleTodos.length ? 'none' : 'block';
  updateStats();
}

function initializeTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  const isDark = savedTheme === 'dark';
  document.body.classList.toggle('dark', isDark);
  themeToggle.textContent = isDark ? '☀️' : '🌙';
}

todoForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  todos.unshift(createTodo(text));
  saveTodos();
  render();
  todoInput.value = '';
  todoInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((btn) => {
      const active = btn === button;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    render();
  });
});

clearCompletedBtn.addEventListener('click', () => {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
});

themeToggle.addEventListener('click', () => {
  const darkNow = document.body.classList.toggle('dark');
  localStorage.setItem(THEME_KEY, darkNow ? 'dark' : 'light');
  themeToggle.textContent = darkNow ? '☀️' : '🌙';
});
