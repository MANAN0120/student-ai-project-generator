import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api/v1';

const api = axios.create({
    baseURL: API_URL,
    timeout: 60000, // 60 seconds
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const auth = {
    login: (email) => api.post('/auth/login', { email }),
    verify: (email, otp) => api.post('/auth/verify', { email, otp }),
    signup: (data) => api.post('/auth/signup', data),
    loginPassword: (identifier, password) => api.post('/auth/login-password', { identifier, password }),
};

export const projects = {
    generate: (data) => api.post('/projects/generate', data),
    list: () => api.get('/projects/'),
    get: (id) => api.get(`/projects/${id}`),
    delete: (id) => api.delete(`/projects/${id}`),
    download: (id, type) => api.get(`/projects/${id}/download/${type}`, { responseType: 'blob' }),
    ask: (id, question) => api.post(`/projects/${id}/ask`, { question }),
};

export const payments = {
    createOrder: (projectId) => api.post('/payments/create-order', { project_id: projectId }),
    verifyManual: (paymentId, orderId, signature) =>
        api.post('/payments/verify-payment', null, { params: { payment_id: paymentId, order_id: orderId, signature } }),
};

export const users = {
    getProfile: () => api.get('/users/me'),
    updateProfile: (data) => api.put('/users/me', data),
};

export const collaboration = {
    invite: (projectId, email) => api.post(`/collaboration/${projectId}/invite`, { email }),
    getMembers: (projectId) => api.get(`/collaboration/${projectId}/members`),
    getMessages: (projectId) => api.get(`/collaboration/${projectId}/messages`),
    sendMessage: (projectId, content) => api.post(`/collaboration/${projectId}/messages`, { content }),
};

export default api;
