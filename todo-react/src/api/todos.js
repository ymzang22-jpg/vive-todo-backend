const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://vibe-todo-yangmi-7b6afcdd2ebe.herokuapp.com';
const API_URL = `${API_BASE_URL}/api/todos`;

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

export function fetchTodos() {
  return apiRequest(API_URL);
}

export function createTodo(title) {
  return apiRequest(API_URL, {
    method: 'POST',
    body: JSON.stringify({ title }),
  });
}

export function updateTodo(id, title) {
  return apiRequest(`${API_URL}/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ title }),
  });
}

export function deleteTodo(id) {
  return apiRequest(`${API_URL}/${id}`, { method: 'DELETE' });
}
