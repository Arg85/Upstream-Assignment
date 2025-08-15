// web/src/services/api.js
import axios from 'axios';
 
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';
 
// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});
 
// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`🔄 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);
 
// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    const message = error.response?.data?.error || error.message || 'Unknown error';
    const code = error.response?.data?.code || 'UNKNOWN_ERROR';
    
    console.error(`❌ API Error: ${error.response?.status || 'Network'} - ${message}`);
    
    return Promise.reject({
      message,
      code,
      status: error.response?.status,
      originalError: error
    });
  }
);
 
// Approval API functions
export const approvalAPI = {
  // Create a new approval request
  async create(approvalData) {
    try {
      const response = await api.post('/approvals', approvalData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        code: error.code
      };
    }
  },
 
  // Get all approvals with optional filtering
  async list(params = {}) {
    try {
      const response = await api.get('/approvals', { params });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        code: error.code
      };
    }
  },
 
  // Get a single approval by ID
  async getById(id) {
    try {
      const response = await api.get(`/approvals/${id}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        code: error.code
      };
    }
  },
 
  // Health check
  async healthCheck() {
    try {
      const response = await api.get('/health');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
};
 
export default api;
 