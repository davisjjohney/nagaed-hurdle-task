const AUTH_API_URL = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:5000/api';
const AI_API_URL = import.meta.env.VITE_AI_API_URL || 'http://localhost:8000/api';

async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      throw new Error(data.errors.map((e) => e.message).join(' | '));
    }
    throw new Error(data.message || data.detail || `Request failed (${response.status})`);
  }
  return data;
}

export const authService = {
  async register({ username, email, password, address }) {
    const response = await fetch(`${AUTH_API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, address }),
    });
    return handleResponse(response);
  },

  async login({ email, password }) {
    const response = await fetch(`${AUTH_API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(response);
  },

  async getUserProfile(userId, token) {
    const response = await fetch(`${AUTH_API_URL}/users/${userId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },
};

export const aiService = {
  async suggestUsernames(interests) {
    const response = await fetch(`${AI_API_URL}/suggest-username`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ interests }),
    });
    return handleResponse(response);
  },
};
