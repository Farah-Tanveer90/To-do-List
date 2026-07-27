// ===== State (the single source of truth) =====
// Every task is an object: { id, text, completed }
let tasks = [];
let currentFilter = 'all'; // 'all' | 'active' | 'completed'
let nextId = 1;

// ===== Selecting elements =====
const form = document.querySelector('#todo-form');
const input = document.querySelector('#todo-input');
const list = document.querySelector('#todo-list');
const counter = document.querySelector('#counter');
const emptyState = document.querySelector('#empty-state');
const filterButtons = document.querySelectorAll('.filter-btn');
const progressFill = document.querySelector('#progress-fill');

// ===== Add a new task =====
form.addEventListener('submit', (e) => {
  e.preventDefault(); // stop the page from reloading
  const text = input.value.trim();
  if (text === '') return;

  tasks.push({
    id: nextId++,
    text: text,
    completed: false
  });

  input.value = '';
  render();
});

// ===== Filter buttons =====
filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;

    // update which button looks "active"
    filterButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    render();
  });
});

// ===== Toggle complete / delete (event delegation) =====
list.addEventListener('click', (e) => {
  const item = e.target.closest('.todo-item');
  if (!item) return;
  const id = Number(item.dataset.id);

  if (e.target.matches('input[type="checkbox"]')) {
    const task = tasks.find((t) => t.id === id);
    task.completed = e.target.checked;
    render();
  }

  if (e.target.matches('.btn-delete')) {
    tasks = tasks.filter((t) => t.id !== id);
    render();
  }
});

// ===== Build one <li> element for a task (DOM creation, no innerHTML) =====
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'todo-item' + (task.completed ? ' completed' : '');
  li.dataset.id = task.id;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;

  const span = document.createElement('span');
  span.className = 'todo-text';
  span.textContent = task.text; // textContent, not innerHTML — safe from injection

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn-delete';
  deleteBtn.type = 'button';
  deleteBtn.textContent = '✕';

  li.appendChild(checkbox);
  li.appendChild(span);
  li.appendChild(deleteBtn);

  return li;
}

// ===== Render: rebuild the list from the current data + filter =====
function render() {
  // clear the list
  list.innerHTML = '';

  // apply the current filter to the data
  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true; // 'all'
  });

  // build and insert each task element
  visibleTasks.forEach((task) => {
    list.appendChild(createTaskElement(task));
  });

  // empty state message
  emptyState.classList.toggle('visible', visibleTasks.length === 0);

  // live counter — counts ALL incomplete tasks, not just visible ones
  const remaining = tasks.filter((t) => !t.completed).length;
  counter.textContent = `${remaining} task${remaining !== 1 ? 's' : ''} remaining`;

  // progress bar — % of ALL tasks completed
  const completedCount = tasks.length - remaining;
  const percent = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);
  progressFill.style.width = `${percent}%`;
}

// initial render
render();