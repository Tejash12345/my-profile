import axios from 'axios';

// Same-origin /api by default. VITE_API_URL is only needed for a separately hosted API.
const baseURL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

export const api = axios.create({ baseURL });

// Turn a path returned by the API into a usable URL
export const assetUrl = path =>
  !path || /^(https?:|data:|blob:)/i.test(path) ? path : `${baseURL}/${path.replace(/^\/+/, '')}`;
