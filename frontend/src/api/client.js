import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

const client = axios.create({ baseURL });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('blog_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    // Centralize the "session expired" UX: if the server says the token is
    // invalid, clear local auth state so the UI falls back to logged-out.
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('blog_token');
      localStorage.removeItem('blog_user');
    }
    return Promise.reject(error);
  }
);

export default client;
