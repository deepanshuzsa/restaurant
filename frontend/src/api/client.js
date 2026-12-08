import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    Accept: 'application/json',
  },
});

export function getStoredToken() {
  let token = sessionStorage.getItem('erp_token');
  if (!token) {
    token = localStorage.getItem('erp_token');
    if (token) {
      sessionStorage.setItem('erp_token', token);
      const savedUser = localStorage.getItem('erp_user');
      if (savedUser) {
        sessionStorage.setItem('erp_user', savedUser);
      }
    }
  }
  return token;
}

export function setStoredAuth(token, user) {
  sessionStorage.setItem('erp_token', token);
  sessionStorage.setItem('erp_user', JSON.stringify(user));
  localStorage.setItem('erp_token', token);
  localStorage.setItem('erp_user', JSON.stringify(user));
}

export function clearStoredAuth() {
  const currentToken = sessionStorage.getItem('erp_token');
  sessionStorage.removeItem('erp_token');
  sessionStorage.removeItem('erp_user');
  if (!currentToken || localStorage.getItem('erp_token') === currentToken) {
    localStorage.removeItem('erp_token');
    localStorage.removeItem('erp_user');
  }
}

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.startsWith('/login')) {
      clearStoredAuth();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
