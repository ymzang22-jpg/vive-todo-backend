const API_BASE_URL = window.location.origin;
const API_URL = `${API_BASE_URL}/api/todos`;

const addForm = document.getElementById('addForm');
const todoInput = document.getElementById('todoInput');
const addButton = addForm.querySelector('button[type="submit"]');
const todoList = document.getElementById('todoList');
const emptyMessage = document.getElementById('emptyMessage');
const todoCount = document.getElementById('todoCount');
const connectionStatus = document.getElementById('connectionStatus');
const errorDetail = document.getElementById('errorDetail');

let todos = [];
let editingId = null;
let isAdding = false;

function setAddLoading(loading) {
  isAdding = loading;
  addButton.disabled = loading;
  todoInput.disabled = loading;
  addButton.textContent = loading ? '추가 중...' : '추가';
}

function setConnectionStatus(state, message) {
  connectionStatus.className = 'connection-status ' + state;
  connectionStatus.textContent = message;
}

function showError(action, error) {
  const message = error.message || String(error);
  const detail = '단계: ' + action + '\n메시지: ' + message;

  console.error('[API ' + action + ']', message);
  setConnectionStatus('error', '[' + action + '] ' + message);
  errorDetail.classList.remove('hidden');
  errorDetail.textContent = detail;
}

function clearError() {
  errorDetail.classList.add('hidden');
  setConnectionStatus('connected', `백엔드 서버 연결됨 (${API_BASE_URL})`);
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || '요청에 실패했습니다.');
  }

  return data;
}

function updateStats() {
  todoCount.textContent =
    todos.length === 0 ? '0개의 할일' : todos.length + '개의 할일';
  emptyMessage.classList.toggle('hidden', todos.length > 0);
}

async function fetchTodos() {
  setConnectionStatus('loading', '할일 목록 불러오는 중...');

  try {
    todos = await apiRequest(API_URL);
    render();
    clearError();
  } catch (error) {
    showError('할일 조회', error);
  }
}

async function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed || isAdding) return;

  setAddLoading(true);

  try {
    await apiRequest(API_URL, {
      method: 'POST',
      body: JSON.stringify({ title: trimmed }),
    });
    todoInput.value = '';
    todoInput.focus();
    await fetchTodos();
  } catch (error) {
    showError('할일 추가', error);
  } finally {
    setAddLoading(false);
  }
}

async function deleteTodo(id) {
  if (editingId === id) editingId = null;

  try {
    await apiRequest(API_URL + '/' + id, { method: 'DELETE' });
    await fetchTodos();
  } catch (error) {
    showError('할일 삭제', error);
  }
}

function startEdit(id) {
  editingId = id;
  render();
  const input = todoList.querySelector('[data-edit-id="' + id + '"]');
  if (input) {
    input.focus();
    input.select();
  }
}

async function saveEdit(id, newText) {
  const trimmed = newText.trim();
  if (!trimmed) {
    await deleteTodo(id);
    return;
  }

  try {
    await apiRequest(API_URL + '/' + id, {
      method: 'PUT',
      body: JSON.stringify({ title: trimmed }),
    });
    editingId = null;
    await fetchTodos();
  } catch (error) {
    showError('할일 수정', error);
  }
}

function cancelEdit() {
  editingId = null;
  render();
}

function createTodoElement(todo) {
  const li = document.createElement('li');
  li.className = 'todo-item';
  li.dataset.id = todo._id;

  if (editingId === todo._id) {
    li.classList.add('editing');

    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'edit-input';
    editInput.value = todo.title;
    editInput.dataset.editId = todo._id;
    editInput.maxLength = 200;

    const editActions = document.createElement('div');
    editActions.className = 'edit-actions';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'btn btn-save';
    saveBtn.textContent = '저장';
    saveBtn.addEventListener('click', function () {
      saveEdit(todo._id, editInput.value);
    });

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn-cancel';
    cancelBtn.textContent = '취소';
    cancelBtn.addEventListener('click', cancelEdit);

    editInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') saveEdit(todo._id, editInput.value);
      if (e.key === 'Escape') cancelEdit();
    });

    editActions.append(saveBtn, cancelBtn);
    li.append(editInput, editActions);
  } else {
    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.title;

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-icon btn-edit';
    editBtn.textContent = '수정';
    editBtn.addEventListener('click', function () {
      startEdit(todo._id);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-icon btn-delete';
    deleteBtn.textContent = '삭제';
    deleteBtn.addEventListener('click', function () {
      deleteTodo(todo._id);
    });

    actions.append(editBtn, deleteBtn);
    li.append(text, actions);
  }

  return li;
}

function render() {
  todoList.innerHTML = '';
  todos.forEach(function (todo) {
    todoList.appendChild(createTodoElement(todo));
  });
  updateStats();
}

addForm.addEventListener('submit', function (e) {
  e.preventDefault();
  addTodo(todoInput.value);
});

fetchTodos();
