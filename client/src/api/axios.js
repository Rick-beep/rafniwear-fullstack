import axios from "axios";

//  kirim dann simpan cookie session
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,       
});

let accessToken = null;
export const setAccessToken = (t) => { accessToken = t; };

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

//cegah refresh ganda bersamaan
let refreshing = null;            

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { response, config } = error;

    if (!response || response.status !== 401 || config._retry) {
      return Promise.reject(error);
    }
    // jangan mencoba refresh dari endpoint auth itu sendiri
    if (config.url.includes("/auth/refresh") || config.url.includes("/auth/login")) {
      return Promise.reject(error);
    }

    config._retry = true;
    try {
      if (!refreshing) {
        refreshing = api.post("/auth/refresh").finally(() => { refreshing = null; });
      }
      const { data } = await refreshing;
      setAccessToken(data.token);
      config.headers.Authorization = `Bearer ${data.token}`;
      return api(config);         // ulangi request yang asli
    } catch (e) {
      setAccessToken(null);
      return Promise.reject(e);
    }
  }
);

export default api;