import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createTodo,
  deleteTodo,
  fetchTodos,
  updateTodo,
} from './api/todos';
import './App.css';

function App() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState({
    state: 'loading',
    message: '할일 목록 불러오는 중...',
  });
  const [errorDetail, setErrorDetail] = useState('');
  const editInputRef = useRef(null);

  const showError = useCallback((action, error) => {
    const message = error.message || String(error);
    console.error(`[API ${action}]`, message);
    setConnectionStatus({ state: 'error', message: `[${action}] ${message}` });
    setErrorDetail(`단계: ${action}\n메시지: ${message}`);
  }, []);

  const clearError = useCallback(() => {
    setErrorDetail('');
    setConnectionStatus({
      state: 'connected',
      message: `백엔드 서버 연결됨 (${import.meta.env.VITE_API_BASE_URL || 'https://vibe-todo-yangmi-7b6afcdd2ebe.herokuapp.com'})`,
    });
  }, []);

  const loadTodos = useCallback(async () => {
    setConnectionStatus({ state: 'loading', message: '할일 목록 불러오는 중...' });

    try {
      const data = await fetchTodos();
      setTodos(data);
      clearError();
    } catch (error) {
      showError('할일 조회', error);
    }
  }, [clearError, showError]);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  async function handleAdd(e) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isAdding) return;

    setIsAdding(true);
    try {
      await createTodo(trimmed);
      setInput('');
      await loadTodos();
    } catch (error) {
      showError('할일 추가', error);
    } finally {
      setIsAdding(false);
    }
  }

  async function handleDelete(id) {
    if (editingId === id) setEditingId(null);

    try {
      await deleteTodo(id);
      await loadTodos();
    } catch (error) {
      showError('할일 삭제', error);
    }
  }

  function startEdit(todo) {
    setEditingId(todo._id);
    setEditText(todo.title);
  }

  async function saveEdit(id) {
    const trimmed = editText.trim();
    if (!trimmed) {
      await handleDelete(id);
      return;
    }

    try {
      await updateTodo(id, trimmed);
      setEditingId(null);
      await loadTodos();
    } catch (error) {
      showError('할일 수정', error);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setEditText('');
  }

  return (
    <div className="app">
      <header className="header">
        <h1>할일 관리</h1>
        <p className="subtitle">React + Vite 프론트엔드</p>
        <span className={`connection-status ${connectionStatus.state}`}>
          {connectionStatus.message}
        </span>
        {errorDetail && (
          <pre className="error-detail">{errorDetail}</pre>
        )}
      </header>

      <form className="add-form" onSubmit={handleAdd}>
        <input
          type="text"
          className="todo-input"
          placeholder="새 할일을 입력하세요"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isAdding}
          maxLength={200}
        />
        <button type="submit" className="btn btn-primary" disabled={isAdding}>
          {isAdding ? '추가 중...' : '추가'}
        </button>
      </form>

      <p className="stats">
        {todos.length === 0 ? '0개의 할일' : `${todos.length}개의 할일`}
      </p>

      {todos.length === 0 ? (
        <p className="empty-message">등록된 할일이 없습니다.</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <li
              key={todo._id}
              className={`todo-item${editingId === todo._id ? ' editing' : ''}`}
            >
              {editingId === todo._id ? (
                <>
                  <input
                    ref={editInputRef}
                    type="text"
                    className="edit-input"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    maxLength={200}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit(todo._id);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                  />
                  <div className="edit-actions">
                    <button
                      type="button"
                      className="btn btn-save"
                      onClick={() => saveEdit(todo._id)}
                    >
                      저장
                    </button>
                    <button
                      type="button"
                      className="btn btn-cancel"
                      onClick={cancelEdit}
                    >
                      취소
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className="todo-text">{todo.title}</span>
                  <div className="todo-actions">
                    <button
                      type="button"
                      className="btn btn-icon btn-edit"
                      onClick={() => startEdit(todo)}
                    >
                      수정
                    </button>
                    <button
                      type="button"
                      className="btn btn-icon btn-delete"
                      onClick={() => handleDelete(todo._id)}
                    >
                      삭제
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;
