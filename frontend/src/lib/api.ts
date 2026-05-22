import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
});

// Request Interceptor: Attach JWT token automatically
api.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().token;
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401 Unauthorized globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            useAuthStore.getState().logout();
            // Redirect will be handled by components watching the store, 
            // or we could force window.location.href = '/login' here if strictly necessary
            if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;

// -- API HELPER FUNCTIONS --

export const loginUser = async (credentials: Record<string, unknown>) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
};

export const registerUser = async (userData: Record<string, unknown>) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
};

export const getQuestions = async (params: Record<string, string | number> = {}) => {
    // Force cache bust to guarantee fresh results for rapid operations like post creation
    const _t = Date.now();
    const response = await api.get('/questions', { params: { ...params, _t } });
    return response.data;
};

export const getQuestionById = async (id: string) => {
    const response = await api.get(`/questions/${id}`);
    return response.data;
};

export const createQuestion = async (questionData: Record<string, unknown>) => {
    const response = await api.post('/questions', questionData);
    return response.data;
};

export const getAnswers = async (questionId: string) => {
    const response = await api.get(`/answers/question/${questionId}`);
    return response.data;
};

/**
 * Vote on a specific target
 * @param targetId ID of the question or answer
 * @param targetType 'question' or 'answer'
 * @param value 1 (upvote) or -1 (downvote)
 */
export const vote = async (targetId: string, targetType: string, value: number) => {
    const response = await api.post('/votes', { targetId, targetType, value });
    return response.data;
};
