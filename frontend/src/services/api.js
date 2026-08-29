const envApiUrl = import.meta.env.VITE_API_URL;

export const API_BASE = envApiUrl
  ? (envApiUrl.endsWith('/api') ? envApiUrl.replace(/\/$/, '') : `${envApiUrl.replace(/\/$/, '')}/api`)
  : (typeof window !== 'undefined' && window.location.hostname
      ? `http://${window.location.hostname}:5000/api`
      : 'http://localhost:5000/api');

export const SERVER_BASE = API_BASE.endsWith('/api')
  ? API_BASE.slice(0, -4)
  : API_BASE;

export function getFileUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${SERVER_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function getAuthToken() {
  return localStorage.getItem('grootx_token');
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('grootx_token', token);
  } else {
    localStorage.removeItem('grootx_token');
  }
}

export async function apiFetch(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = options.headers || {};

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const config = {
    ...options,
    headers
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);

  if (response.status === 401) {
    localStorage.removeItem('grootx_token');
    localStorage.removeItem('grootx_user');
  }

  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'API Request failed');
    }
    return data;
  } else if (contentType && contentType.includes('text/csv')) {
    const text = await response.text();
    return text;
  } else {
    if (!response.ok) {
      throw new Error('API Request failed');
    }
    return response;
  }
}

export function downloadReport(endpoint, filename) {
  const token = getAuthToken();
  const url = `${API_BASE}${endpoint}?token=${encodeURIComponent(token || '')}`;
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}