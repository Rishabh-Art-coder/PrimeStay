import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

const api = axios.create({
  baseURL,
  withCredentials: true, // Send & receive HttpOnly JWT auth cookies securely
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 45000,
});

// Remove any legacy token left in localStorage from older versions
try {
  localStorage.removeItem('primestay_token');
} catch {
  // Ignore storage access errors in restricted browser contexts
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED' ? 'Request timed out. Please try again.' : null) ||
      error.message ||
      'Something went wrong';
    const enriched = new Error(message);
    enriched.status = error.response?.status;
    return Promise.reject(enriched);
  }
);

export default api;
