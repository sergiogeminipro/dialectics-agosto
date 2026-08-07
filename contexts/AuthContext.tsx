import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { onAuthChange, loginWithEmail, loginWithGoogle, registerWithEmail, logout as firebaseLogout, User } from '../services/authService';
import { saveUserProfile, migrateLocalStorageToFirestore, initializeNewUser, getUserSubscription, updateUserSubscription } from '../services/firestoreService';
import { UserSubscription } from '../types';

interface AuthContextType {
    user: User | null;
    subscription: UserSubscription | null;
    loading: boolean;
    error: string | null;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, name?: string) => Promise<void>;
    googleLogin: () => Promise<void>;
    logout: () => Promise<void>;
    guestLogin: () => void;
    clearError: () => void;
    refreshSubscription: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
    return ctx;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [subscription, setSubscription] = useState<UserSubscription | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refreshSubscription = async () => {
        if (user) {
            let sub = await getUserSubscription(user.uid);
            const email = (user.email || '').toLowerCase();
            if (email === 'admin@dialectics-idiomas.com' || email.endsWith('@dialectics-admin.com')) {
                sub = {
                    tier: 'premium',
                    status: 'active'
                };
            }
            setSubscription(sub);
        }
    };

    useEffect(() => {
        const unsubscribe = onAuthChange(async (firebaseUser) => {
            setUser(firebaseUser);
            if (firebaseUser) {
                try {
                    // Initialize user if not exists
                    await initializeNewUser(
                        firebaseUser.uid,
                        firebaseUser.email || '',
                        firebaseUser.displayName || undefined
                    ).catch(e => console.error("Error in initializeNewUser:", e));

                    // Fetch subscription
                    let sub = await getUserSubscription(firebaseUser.uid);
                    const email = (firebaseUser.email || '').toLowerCase();
                    if (email === 'admin@dialectics-idiomas.com' || email.endsWith('@dialectics-admin.com')) {
                        sub = {
                            tier: 'premium',
                            status: 'active'
                        };
                    }
                    setSubscription(sub);

                    // Save profile & try migration on every login
                    await saveUserProfile(firebaseUser.uid, {
                        email: firebaseUser.email || '',
                        displayName: firebaseUser.displayName || undefined
                    }).catch(e => console.error("Error in saveUserProfile:", e));
                    
                    await migrateLocalStorageToFirestore(firebaseUser.uid).catch(e => console.error("Error in migration:", e));
                } catch (e) {
                    console.error("Critical error during user initialization:", e);
                }
            }
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    // Escucha y procesa el retorno exitoso de Stripe Checkout (Client-side sync)
    useEffect(() => {
        const handleStripeCallback = async () => {
            if (!user) return;
            const params = new URLSearchParams(window.location.search);
            if (params.get('checkout') === 'success') {
                const tier = params.get('tier') as 'basic' | 'premium';
                if (tier) {
                    try {
                        console.log(`Stripe success callback detected. Updating subscription to ${tier}...`);
                        await updateUserSubscription(user.uid, {
                            tier: tier,
                            status: 'active'
                        });
                        const sub = await getUserSubscription(user.uid);
                        setSubscription(sub);
                        
                        // Limpia los parámetros de la URL para estética y seguridad
                        window.history.replaceState(null, '', window.location.origin);
                    } catch (e) {
                        console.error("Error updating subscription after Stripe checkout:", e);
                    }
                }
            }
        };

        handleStripeCallback();
    }, [user]);

    const translateError = (code: string): string => {
        const map: Record<string, string> = {
            'auth/email-already-in-use': 'Este email ya está registrado',
            'auth/invalid-email': 'Email inválido',
            'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres',
            'auth/user-not-found': 'No existe una cuenta con este email',
            'auth/wrong-password': 'Contraseña incorrecta',
            'auth/invalid-credential': 'Credenciales inválidas. Verifica tu email y contraseña',
            'auth/too-many-requests': 'Demasiados intentos. Espera un momento',
            'auth/popup-closed-by-user': 'Se cerró la ventana de inicio de sesión',
            'auth/network-request-failed': 'Error de conexión. Revisa tu internet',
            'auth/operation-not-allowed': 'Esta operación no está permitida. Contacta a soporte',
            'auth/unauthorized-domain': 'Este dominio no está autorizado para autenticación',
            'auth/app-not-authorized': 'La aplicación no está autorizada (posible error de App Check)',
        };
        return map[code] || `Error de autenticación (${code}). Intenta de nuevo`;
    };

    const login = async (email: string, password: string) => {
        try {
            setError(null);
            console.log("Attempting login for:", email);
            await loginWithEmail(email, password);
        } catch (e: any) {
            console.error("Firebase Login Detailed Error:", e);
            console.error("Error Code:", e.code);
            console.error("Error Message:", e.message);
            setError(translateError(e.code));
            throw e;
        }
    };

    const register = async (email: string, password: string, name?: string) => {
        try {
            setError(null);
            await registerWithEmail(email, password, name);
        } catch (e: any) {
            setError(translateError(e.code));
            throw e;
        }
    };

    const googleLogin = async () => {
        try {
            setError(null);
            console.log("Attempting Google login...");
            await loginWithGoogle();
        } catch (e: any) {
            console.error("Firebase Google Login Detailed Error:", e);
            setError(translateError(e.code));
            throw e;
        }
    };

    const guestLogin = () => {
        setError(null);
        setUser({
            uid: 'guest-dev-user',
            email: 'guest@example.com',
            displayName: 'Invitado (Modo Desarrollador)',
        } as User);
        setLoading(false);
    };

    return (
        <AuthContext.Provider value={{
            user,
            subscription,
            loading,
            error,
            login,
            register,
            googleLogin,
            logout: firebaseLogout,
            guestLogin,
            clearError: () => setError(null),
            refreshSubscription
        }}>
            {children}
        </AuthContext.Provider>
    );
};
