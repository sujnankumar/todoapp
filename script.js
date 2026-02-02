let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

let editTodoId = null;
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const itemsLeft = document.getElementById('items-left');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed');
const editModal = document.getElementById('edit-modal');
const editInput = document.getElementById('edit-input');
const saveEditBtn = document.getElementById('save-edit');
const cancelEditBtn = document.getElementById('cancel-edit');

function init() {
    renderTodos();
    setupEventListeners();
}

function setupEventListeners() {
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (text) {
            addTodo(text);
            todoInput.value = '';
        }
    });

    todoList.addEventListener('click', (e) => {
        const item = e.target.closest('.todo-item');
        if (!item) return;

        const id = parseInt(item.dataset.id);

        if (e.target.closest('.todo-checkbox')) {
            toggleTodo(id);
        } else if (e.target.closest('.edit-btn')) {
            openEditModal(id);
        } else if (e.target.closest('.delete-btn')) {
            deleteTodo(id);
        }
    });
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    clearCompletedBtn.addEventListener('click', () => {
        todos = todos.filter(todo => !todo.completed);
        saveAndRender();
    });

    saveEditBtn.addEventListener('click', saveEdit);
    cancelEditBtn.addEventListener('click', closeEditModal);
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeEditModal();
    });
}

function addTodo(text) {
    const newTodo = {
        id: Date.now(),
        text: text,
        completed: false
    };
    todos.unshift(newTodo);
    saveAndRender();
}

function toggleTodo(id) {
    todos = todos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveAndRender();
}

function deleteTodo(id) {
    const element = document.querySelector(`.todo-item[data-id="${id}"]`);
    if (element) {
        element.style.transform = 'translateX(20px)';
        element.style.opacity = '0';
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveAndRender();
        }, 300);
    }
}

function openEditModal(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        editTodoId = id;
        editInput.value = todo.text;
        editModal.style.display = 'flex';
        editInput.focus();
    }
}

function closeEditModal() {
    editModal.style.display = 'none';
    editTodoId = null;
}

function saveEdit() {
    const newText = editInput.value.trim();
    if (newText && editTodoId) {
        todos = todos.map(todo =>
            todo.id === editTodoId ? { ...todo, text: newText } : todo
        );
        saveAndRender();
        closeEditModal();
    }
}

function saveAndRender() {
    localStorage.setItem('todos', JSON.stringify(todos));
    renderTodos();
}

function renderTodos() {
    let filteredTodos = todos;
    if (currentFilter === 'pending') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }

    todoList.innerHTML = '';

    if (filteredTodos.length === 0) {
        emptyState.style.display = 'flex';
    } else {
        emptyState.style.display = 'none';
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;
            li.innerHTML = `
                <div class="checkbox-wrapper">
                    <div class="todo-checkbox ${todo.completed ? 'checked' : ''}">
                        <i data-lucide="check"></i>
                    </div>
                </div>
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <div class="todo-actions">
                    <button class="action-btn edit-btn" aria-label="Edit">
                        <i data-lucide="pencil"></i>
                    </button>
                    <button class="action-btn delete-btn" aria-label="Delete">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            `;
            todoList.appendChild(li);
        });
        if (window.lucide) {
            lucide.createIcons();
        }
    }


    const activeCount = todos.filter(todo => !todo.completed).length;
    itemsLeft.innerText = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

init();
