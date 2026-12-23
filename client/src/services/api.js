import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
});

api.interceptors.response.use(
  (res) => res.data,
  (error) => {
    const body = error.response?.data;
    if (error.response?.status === 401) window.dispatchEvent(new Event('session-expired'));
    const details = body?.errors?.map((e) => `${e.field}: ${e.message}`).join('; ');
    return Promise.reject(new Error(details || body?.message || 'Cannot reach the server'));
  },
);

export async function downloadPdf(path, filename) {
  const blob = await api.get(path, { responseType: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
