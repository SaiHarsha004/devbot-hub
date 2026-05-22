'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';

export default function AuthInitializer({ children }: { children: React.ReactNode }) {
    const { token } = useAuthStore();

    useEffect(() => {
        if (token) {
            // Restore token to Axios default headers if page reloaded
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
    }, [token]);

    return <>{children}</>;
}
