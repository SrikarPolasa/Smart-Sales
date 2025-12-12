// API Configuration - automatically uses correct URL for development vs production
const API_BASE_URL = import.meta.env.PROD
  ? "/api/auth" // Production: relative URL (Nginx proxies to backend)
  : "http://localhost:5000/api/auth"; // Development: direct backend URL

export default API_BASE_URL;
