import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://slanchi-4.onrender.com/api/v1',
});

function getOrCreateGuestId() {
  let guestId = localStorage.getItem('slanchi_guest_id');
  if (!guestId) {
    guestId = `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem('slanchi_guest_id', guestId);
  }
  return guestId;
}

// Attach token (or lightweight anonymous guest session ID) and active UI language to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('slanchi_token') || localStorage.getItem('herspace_token');
  const lang = localStorage.getItem('slanchi_lang') || localStorage.getItem('herspace_lang') || 'en';
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    config.headers['X-Guest-Id'] = getOrCreateGuestId();
  }
  config.headers['Accept-Language'] = lang;
  config.params = { ...(config.params || {}), lang };
  return config;
});

// Handle 401 globally when an authenticated session expires
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const hadToken = Boolean(localStorage.getItem('slanchi_token') || localStorage.getItem('herspace_token'));
    if (err.response?.status === 401 && hadToken) {
      localStorage.removeItem('slanchi_token');
      localStorage.removeItem('slanchi_user');
      localStorage.removeItem('herspace_token');
      localStorage.removeItem('herspace_user');
      window.location.href = `${import.meta.env.BASE_URL}signin`;
    }
    return Promise.reject(err);
  }
);

export default api;
