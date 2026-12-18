import { createContext, useContext, useMemo, useState } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);
const TOKEN_KEY = 'review_token';
const USER_KEY = 'review_user';

function readStoredUser() {
    try {
        return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
        localStorage.removeItem(USER_KEY);
        return null;
    }
}

function saveSession(result) {
    if (!result?.token || !result?.id || !result?.role) {
        throw new Error('The server returned an incomplete login response.');
    }

    const profile = {
        id: result.id,
        name: result.name,
        email: result.email,
        role: result.role
    };

    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(USER_KEY, JSON.stringify(profile));
    return profile;
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(readStoredUser);

    async function login(email, password) {
        const result = await api('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        const profile = saveSession(result);
        setUser(profile);
        return profile;
    }

    async function register(name, email, password) {
        const result = await api('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password })
        });
        const profile = saveSession(result);
        setUser(profile);
        return profile;
    }

    function logout() {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setUser(null);
    }

    const value = useMemo(
        () => ({ user, login, register, logout }),
        [user]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider');
    }
    return context;
}