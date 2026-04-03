import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cafeos_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  console.debug(`[API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
  return config;
});

api.interceptors.response.use(
  (res) => {
    console.debug(`[API] Response:`, res.status, res.data);
    return res;
  },
  async (error) => {
    const original = error.config;
    console.error(`[API] Error:`, error.response?.status, error.message, error.response?.data);
    
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('cafeos_refresh_token');
      if (refreshToken) {
        try {
          const { data } = await axios.post('/api/auth/refresh', { refreshToken });
          const newToken = data.data.tokens.accessToken;
          localStorage.setItem('cafeos_token', newToken);
          localStorage.setItem('cafeos_refresh_token', data.data.tokens.refreshToken);
          original.headers.Authorization = `Bearer ${newToken}`;
          return api(original);
        } catch (retryError) {
          console.error('[API] Token refresh failed:', retryError);
          localStorage.removeItem('cafeos_token');
          localStorage.removeItem('cafeos_refresh_token');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
