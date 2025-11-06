import React, { useState } from 'react';
import { LogIn, Database } from 'lucide-react';
import { useTranslation } from './context/TranslationContext.jsx'; // Import useTranslation

// Assuming your logo is accessible at the public root (e.g., /logo.png)
const LOGO_URL = '/logo.png'; 

const LoginScreen = ({ setRole, isAuthReady }) => {
    const { t } = useTranslation(); // Use the translation hook
    const [selectedRole, setSelectedRole] = useState('user');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = (e) => {
        e.preventDefault();
        if (!isAuthReady) {
            console.error("Firebase Auth not ready.");
            return;
        }
        setIsLoading(true);
        setTimeout(() => {
            setRole(selectedRole);
            setIsLoading(false);
        }, 800);
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-2xl border border-gray-100">
                
                <div className="flex justify-center mb-6">
                    <img 
                        src={LOGO_URL} 
                        alt="Project Observatory Logo" 
                        className="h-32 w-auto" 
                    />
                </div>
                
                <h1 className="text-3xl font-extrabold text-center text-gray-800 mb-6">
                    {t('login.title')} {/* TRANSLATED */}
                </h1>
                <p className="text-center text-sm text-gray-500 mb-8">
                    {t('login.subtitle')} {/* TRANSLATED */}
                </p>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700">{t('login.role_label')}</label> {/* TRANSLATED */}
                        <select
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(e.target.value)}
                            className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-amber-500 focus:border-amber-500 transition duration-150 ease-in-out bg-white text-gray-700"
                        >
                            <option value="admin">{t('role.admin')}</option> {/* TRANSLATED */}
                            <option value="user">{t('role.user')}</option> {/* TRANSLATED */}
                            <option value="director">{t('role.director')}</option> {/* TRANSLATED */}
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading || !isAuthReady}
                        className={`w-full flex justify-center items-center py-3 px-4 border border-transparent text-lg font-semibold rounded-xl text-white shadow-md transition duration-300 ease-in-out ${
                            isLoading || !isAuthReady
                                ? 'bg-amber-400 cursor-not-allowed'
                                : 'bg-amber-600 hover:bg-amber-700 hover:shadow-lg'
                        }`}
                    >
                        {isLoading ? (
                            <svg className="animate-spin h-5 w-5 text-white mr-3" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        ) : (
                            <LogIn className="w-5 h-5 mr-2" />
                        )}
                        {isAuthReady ? t('button.signin') : t('button.initializing')} {/* TRANSLATED */}
                    </button>
                </form>

                {!isAuthReady && (
                    <p className="mt-4 text-center text-xs text-red-500">
                        {t('error.auth_wait')} {/* TRANSLATED */}
                    </p>
                )}
            </div>
        </div>
    );
};

export default LoginScreen;