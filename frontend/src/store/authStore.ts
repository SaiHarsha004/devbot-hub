import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
    _id: string;
    username: string;
    email: string;
    avatar?: string;
    reputation: number;
    role: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    setUser: (user: User | null, token?: string | null) => void;
    login: (user: User, token: string) => void;
    logout: () => void;
}

// Helper to universally sync auth cookie for NextJS middleware
const syncCookie = (token: string | null) => {
    if (typeof window !== 'undefined') {
        if (token) {
            document.cookie = `devbot-token=${token}; path=/; max-age=604800; samesite=lax`;
        } else {
            document.cookie = `devbot-token=; path=/; max-age=0; samesite=lax`;
        }
    }
};

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            setUser: (user, token) => set((state) => {
                const newToken = token !== undefined ? token : state.token;
                syncCookie(newToken);
                return { user, token: newToken };
            }),
            login: (user, token) => {
                syncCookie(token);
                set({ user, token });
            },
            logout: () => {
                syncCookie(null);
                set({ user: null, token: null });
            },
        }),
        {
            name: 'devbot-auth-storage', // name of item in the storage (must be unique)
        }
    )
);


