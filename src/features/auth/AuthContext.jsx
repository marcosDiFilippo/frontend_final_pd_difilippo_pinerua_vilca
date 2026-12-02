import { createContext, useContext, useEffect, useState } from 'react';
import { getSession, logout as logoutRequest } from './api';

const AuthContext = createContext();

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [initializing, setInitializing] = useState(true);

    useEffect(() => {
        let active = true;

        getSession()
            .then((sessionUser) => {
                if (active && sessionUser) setUser(sessionUser);
            })
            .catch(() => {
                // Sin sesión válida: queda deslogueado.
            })
            .finally(() => {
                if (active) setInitializing(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const login = (userData) => {
        if (userData?.active === false) {
            throw new Error(
                'Tu cuenta está desactivada. Contactá a la veterinaria.'
            );
        }

        setUser(userData);
    };

    const logout = () => {
        // Limpia el estado ya y avisa al backend en segundo plano.
        setUser(null);
        logoutRequest().catch(() => {});
    };

    const isLoggedIn = user !== null;

    return (
        <AuthContext.Provider
            value={{ user, isLoggedIn, initializing, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    return useContext(AuthContext);
};