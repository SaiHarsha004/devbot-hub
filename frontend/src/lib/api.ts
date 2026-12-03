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
            const hadToken = !!useAuthStore.getState().token;
            const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
            const isAuthPage = pathname === '/login' || pathname === '/register';

            if (hadToken) {
                useAuthStore.getState().logout();
                if (typeof window !== 'undefined' && !isAuthPage) {
                    window.location.href = `/login?from=${encodeURIComponent(pathname)}`;
                }
            }
        }
        return Promise.reject(error);
    }
);

export default api;

// -- AUTH & PROFILE --

export const loginUser = async (credentials: Record<string, unknown>) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
};

export const registerUser = async (userData: Record<string, unknown>) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
};

export const getProfile = async () => {
    const response = await api.get('/auth/profile');
    return response.data;
};

export const updateProfile = async (profileData: { username?: string; bio?: string; avatar?: string }) => {
    const response = await api.patch('/auth/me', profileData);
    return response.data;
};

// -- QUESTIONS & TAGS --

export const getQuestions = async (params: Record<string, string | number> = {}) => {
    const _t = Date.now();
    const response = await api.get('/questions', { params: { ...params, _t } });
    return response.data;
};

export const getTags = async () => {
    const response = await api.get('/questions/tags');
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

export const updateQuestion = async (id: string, questionData: { title: string; content: string; tags: string[] }) => {
    const response = await api.patch(`/questions/${id}`, questionData);
    return response.data;
};

export const deleteQuestion = async (id: string) => {
    const response = await api.delete(`/questions/${id}`);
    return response.data;
};

// -- ANSWERS --

export const getAnswers = async (questionId: string) => {
    const response = await api.get(`/answers/question/${questionId}`);
    return response.data;
};

export const createAnswer = async (data: { question: string; body: string }) => {
    const response = await api.post('/answers', data);
    return response.data;
};

export const updateAnswer = async (id: string, body: string) => {
    const response = await api.patch(`/answers/${id}`, { body });
    return response.data;
};

export const acceptAnswer = async (id: string) => {
    const response = await api.patch(`/answers/${id}/accept`);
    return response.data;
};

export const deleteAnswer = async (id: string) => {
    const response = await api.delete(`/answers/${id}`);
    return response.data;
};

// -- VOTES --

export const vote = async (targetId: string, targetType: string, value: number) => {
    const response = await api.post('/votes', { targetId, targetType, value });
    return response.data;
};
