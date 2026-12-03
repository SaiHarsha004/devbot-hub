import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
    _id: string;
    id?: string;
    username: string;
    email: string;
    avatar?: string;
    bio?: string;
    reputation: number;
    role: string;
    createdAt?: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    setUser: (user: User | null, token?: string | null) => void;
    login: (user: User, token: string) => void;
    logout: () => void;
}

const normalizeUser = (user: User | null): User | null => {
    if (!user) return null;
    const resolvedId = user._id || user.id || '';
    return { ...user, _id: resolvedId, id: resolvedId };
};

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
                return { user: normalizeUser(user), token: newToken };
            }),
            login: (user, token) => {
                syncCookie(token);
                set({ user: normalizeUser(user), token });
            },
            logout: () => {
                syncCookie(null);
                set({ user: null, token: null });
            },
        }),
        {
            name: 'devbot-auth-storage',
            onRehydrateStorage: () => (state) => {
                if (state?.user) {
                    state.user = normalizeUser(state.user);
                }
            },
        }
    )
);
