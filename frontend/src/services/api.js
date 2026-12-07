import axios from 'axios';

const CLINIC_API_URL = import.meta.env.VITE_CLINIC_API_URL || 'http://127.0.0.1:8001/api';
const QUEUE_API_URL = import.meta.env.VITE_QUEUE_API_URL || 'http://127.0.0.1:8002/api';

function createApiClient(baseURL) {
  const client = axios.create({
    baseURL,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });

  client.interceptors.request.use((config) => {
    const token = localStorage.getItem('dental_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401 && localStorage.getItem('dental_token')) {
        localStorage.removeItem('dental_token');
        localStorage.removeItem('dental_user');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }
      return Promise.reject(error);
    }
  );

  return client;
}

export const clinicApi = createApiClient(CLINIC_API_URL);
export const queueApi = createApiClient(QUEUE_API_URL);

export default clinicApi;
