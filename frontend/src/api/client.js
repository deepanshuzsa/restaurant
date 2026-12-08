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
    const p = window.location.pathname;
    const isAuthPage = ['/admin', '/superadmin', '/manager', '/pos', '/kitchen'].includes(p);
    if (error.response?.status === 401 && !isAuthPage) {
      clearStoredAuth();
      if (p.startsWith('/admin')) window.location.href = '/admin';
      else if (p.startsWith('/manager')) window.location.href = '/manager';
      else if (p.startsWith('/pos')) window.location.href = '/pos';
      else if (p.startsWith('/kitchen')) window.location.href = '/kitchen';
      else window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export default api;
