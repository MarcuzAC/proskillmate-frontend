// src/services/api.js
import axios from 'axios';

const API_BASE_URL = 'https://localhost:7089/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle token expiry
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth endpoints
export const authAPI = {
    login: (credentials) => api.post('/Auth/login', credentials),
    windowsLogin: () => api.get('/Auth/windows-login'),//USE THIS END-POINT FOR USER LOGIN
    getCurrentUser: () => api.get('/Auth/current-user'),//USE THIS END-POINT TO GET LOGGED IN USER DETAILS
    changePassword: (data) => api.post('/Auth/change-password', data),
};

// Employee endpoints
export const employeeAPI = {
    getAll: () => api.get('/Employees'),
    getById: (id) => api.get(`/Employees/${id}`),
    create: (data) => api.post('/Employees', data),
    updateStatus: (id, status) => api.put(`/Employees/${id}/status`, `"${status}"`, {
        headers: { 'Content-Type': 'application/json' }
    }),
    getWorkload: (id) => api.get(`/Employees/${id}/workload`),
    getAllWorkloads: () => api.get('/Employees/workload'),
    getAvailable: () => api.get('/Employees/available'),
    getBySkills: (skillIds, minProficiency) =>
        api.get('/Employees/skills', { params: { skillIds, minProficiency } }),
};

// Project endpoints
export const projectAPI = {
    getAll: () => api.get('/Projects'),
    getById: (id) => api.get(`/Projects/${id}`),
    create: (data) => api.post('/Projects', data),
    update: (id, data) => api.put(`/Projects/${id}`, data),
    delete: (id) => api.delete(`/Projects/${id}`),
    getByPriority: () => api.get('/Projects/priority'),
    getByStatus: (status) => api.get(`/Projects/status/${status}`),
    getGantt: (id) => api.get(`/Projects/${id}/gantt`),

    // Role-based Gantt endpoints
    getProjectGanttWithRole: (id, userId, userRole) =>
        api.get(`/Projects/${id}/gantt/role`, { params: { userId, userRole } }),
    getPortfolioGantt: () => api.get('/Projects/gantt/portfolio'),
    getPersonalGantt: (employeeId) => api.get(`/Projects/gantt/personal/${employeeId}`),

    // Employee and Manager specific endpoints
    getEmployeeProjects: (employeeId) => api.get(`/Projects/employee/${employeeId}`),
    getManagedProjects: (managerUserName) => api.get(`/Projects/manager/${managerUserName}`),

    // Workload and deadline endpoints
    getEmployeeWorkloadSummary: (employeeId) => api.get(`/Projects/employee/${employeeId}/workload-summary`),
    getUpcomingEmployeeDeadlines: (employeeId, daysAhead = 7) =>
        api.get(`/Projects/employee/${employeeId}/deadlines`, { params: { daysAhead } }),

    updateProgress: (id) => api.put(`/Projects/${id}/progress`),
    getOverdue: () => api.get('/Projects/overdue'),
};

// Task endpoints
export const taskAPI = {
    getAll: () => api.get('/Tasks'),
    getById: (id) => api.get(`/Tasks/${id}`),
    create: (data) => api.post('/Tasks', data),
    update: (id, data) => api.put(`/Tasks/${id}`, data),
    delete: (id) => api.delete(`/Tasks/${id}`),
    getProjectTasks: (projectId) => api.get(`/Tasks/project/${projectId}`),
    getEmployeeTasks: (employeeId) => api.get(`/Tasks/employee/${employeeId}`),
    updateProgress: (id, data) => api.put(`/Tasks/${id}/progress`, data),
    updateStatus: (id, status) => api.put(`/Tasks/${id}/status/${status}`),
    logHours: (id, hours, notes) => api.put(`/Tasks/${id}/hours`, null, {
        params: { hours, notes }
    }),
    reassign: (id, newEmployeeId) => api.put(`/Tasks/${id}/reassign/${newEmployeeId}`),
    getOverdue: () => api.get('/Tasks/overdue'),
    getUpcoming: () => api.get('/Tasks/upcoming'),
};

// Skill endpoints
export const skillAPI = {
    getAll: () => api.get('/Skills'),
    create: (data) => api.post('/Skills', data),
    delete: (id) => api.delete(`/Skills/${id}`),
    getByCategory: (category) => api.get(`/Skills/category/${category}`),
    getEmployeeSkills: (employeeId) => api.get(`/Skills/employee/${employeeId}`),
    addEmployeeSkill: (employeeId, data) => api.post(`/Skills/employee/${employeeId}`, data),
    removeEmployeeSkill: (employeeId, skillId) => api.delete(`/Skills/employee/${employeeId}/${skillId}`),
    getEmployeesBySkill: (skillId, minProficiency) =>
        api.get(`/Skills/${skillId}/employees`, { params: { minProficiency } }),
    getProjectSkills: (projectId) => api.get(`/Skills/project/${projectId}`),
};

// Utility functions for token management
export const authUtils = {
    getToken: () => localStorage.getItem('token'),
    setToken: (token) => localStorage.setItem('token', token),
    removeToken: () => localStorage.removeItem('token'),
    getUser: () => {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },
    setUser: (user) => localStorage.setItem('user', JSON.stringify(user)),
    removeUser: () => localStorage.removeItem('user'),
    isAuthenticated: () => {
        const token = localStorage.getItem('token');
        if (!token) return false;

        // Check if token is expired
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.exp * 1000 > Date.now();
        } catch {
            return false;
        }
    },
    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    }
};

export default api;