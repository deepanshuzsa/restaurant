import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    Accept: 'application/json',
  },
});

export function getStoredToken() {
  return sessionStorage.getItem('erp_token');
}

export function setStoredAuth(token, user) {
  sessionStorage.setItem('erp_token', token);
  sessionStorage.setItem('erp_user', JSON.stringify(user));
}

export function clearStoredAuth() {
  sessionStorage.removeItem('erp_token');
  sessionStorage.removeItem('erp_user');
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
