import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../store/auth';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://tu-dominio.com/api';

const client = axios.create({
    baseURL: API_URL,
    headers: {
        Accept: 'application/json',
    },
});

// Request Interceptor
client.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
        const token = useAuthStore.getState().token;
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        console.log(`[API REQUEST] ${config.method?.toUpperCase()} ${config.url}`, config.data || '');
        return config;
    },
    (error: AxiosError) => {
        console.error('[API REQUEST ERROR]', error);
        return Promise.reject(error);
    }
);

// Response Interceptor
client.interceptors.response.use(
    (response) => {
        console.log(`[API RESPONSE] ${response.status} ${response.config.url}`, response.data);
        return response;
    },
    (error: AxiosError) => {
        const { response } = error;
        console.error(`[API ERROR] ${response?.status} ${response?.config.url}`, response?.data || error.message);

        if (response) {
            if (response.status === 401) {
                // Unauthorized - Logout
                useAuthStore.getState().logout();
            }

            if (response.status === 422) {
                // Unprocessable Entity - Format errors
                const data = response.data as any;
                return Promise.reject({
                    message: data?.message || 'Validation error',
                    errors: data?.errors || {},
                    status: 422,
                });
            }
        }

        return Promise.reject(error);
    }
);

export default client;
