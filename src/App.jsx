import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getDatabase } from 'firebase/database'; // Realtime Database
import { LogOut, Globe } from 'lucide-react';

// Import services and components
import { getDbPaths } from './services/firebase.js'; 
import LoginScreen from './LoginScreen.jsx';
import Sidebar from './components/Sidebar.jsx';
import AdminDashboard from './components/dashboards/AdminDashboard.jsx';
import UserDashboardDisplay from './components/dashboards/UserDashboard.jsx';
import DirectorDashboardDisplay from './components/dashboards/DirectorDashboard.jsx';
import AgendaDashboard from './components/dashboards/AgendaDashboard.jsx';
import ObjectivesDashboard from './components/dashboards/ObjectivesDashboard.jsx';
import ActivityLogDashboard from './components/dashboards/ActivityLogDashboard.jsx';
import StakeholderMapDashboard from './components/dashboards/StakeholderMapDashboard.jsx';
import { TranslationProvider, useTranslation } from './context/TranslationContext.jsx'; // Import Context

// Placeholder views 
const SectorDashboard = () => <div className="ml-64 p-8 text-center text-gray-600">Sector e Institución View (Placeholder)</div>;
const PilarDashboard = () => <div className="ml-64 p-8 text-center text-gray-600">Pilar y Agenda View (Placeholder)</div>;
const CondicionDashboard = () => <div className="ml-64 p-8 text-center text-gray-600">Condición e Instrumento View (Placeholder)</div>;


// --- 1. CONFIGURATION FALLBACK ---

const HARDCODED_FALLBACK_CONFIG = {
    apiKey: "AIzaSyBC8dNvx1YFTrwJN74wuYWL7AzZg18cLso", 
    authDomain: "policyapp-e5b9e.firebaseapp.com",
    projectId: "policyapp-e5b9e", 
    storageBucket: "policyapp-e5b9e.firebasestorage.app",
    messagingSenderId: "87174025679",
    appId: "1:87174025679:web:8c8ef3781274356c8542ba",
    measurementId: "G-66W843QQY2"
};

const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

const getFirebaseConfig = () => {
    const envConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
    
    if (envConfig.projectId && envConfig.projectId !== 'missing-project-id-fallback') {
        return envConfig; 
    }
    
    return HARDCODED_FALLBACK_CONFIG;
};

// --------------------------------------------------------

function AppContent() {
    const { t, toggleLanguage, language } = useTranslation();
    const [dbInstance, setDbInstance] = useState(null);
    const [authInstance, setAuthInstance] = useState(null);
    const [userId, setUserId] = useState(null);
    const [role, setRole] = useState(null);
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [activeView, setActiveView] = useState('resumen'); 

    // 1. Firebase Initialization and Auth Setup (CENTRALIZED)
    useEffect(() => {
        let auth, db;
        const config = getFirebaseConfig(); 
        let unsubscribe = () => {};

        // --- PHASE 1: Initialize Services ---
        if (!config.projectId) {
            console.error("CRITICAL: Configuration check failed. Cannot initialize Firebase.");
            setIsAuthReady(true); 
            return;
        }

        try {
            const app = initializeApp(config);
            db = getDatabase(app); // Realtime DB
            auth = getAuth(app);
            
            // Set instances immediately after successful creation
            setDbInstance(db); 
            setAuthInstance(auth);
            console.log(`Firebase services initialized for project: ${config.projectId}`);
        } catch (error) {
            console.error("CRITICAL: Firebase initialization failed:", error);
            setIsAuthReady(true); // Ensure release even on init failure
            return;
        }

        // --- PHASE 2: Authentication Listener ---
        unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (!user) {
                // Attempt silent sign-in
                try {
                    if (initialAuthToken) {
                        await signInWithCustomToken(auth, initialAuthToken);
                    } else {
                        await signInAnonymously(auth);
                    }
                } catch (e) {
                    // Log the error but do not block state update
                    console.error("Silent sign-in (custom/anonymous) failed:", e);
                }
            }
            setUserId(auth.currentUser?.uid || 'anonymous');
            // This is the guaranteed release point:
            setIsAuthReady(true); 
        });

        // 3. Cleanup: Ensure listener is removed on unmount
        return () => {
            unsubscribe();
        };
    }, []);

    // Set initial activeView based on selected role after login
    useEffect(() => {
        if (role === 'admin') {
            setActiveView('policy_data'); 
        } else if (role === 'director' || role === 'user') {
            setActiveView('resumen');
        }
    }, [role]);
    
    // Function to handle logout and role reset
    const handleLogout = () => {
        setRole(null);
        setActiveView('resumen'); 
    };

    // 2. Conditional Rendering/Routing
    const renderDashboardView = () => {
        // Handle failure state explicitly before rendering dashboards
        if (!dbInstance) {
            return (
                <div className="p-8 text-center bg-red-50 rounded-xl m-8">
                    <p className="text-xl font-bold text-red-700 mb-2">Database Not Connected</p>
                    <p className="text-sm text-red-600">Connection failed after initialization attempt. Check the console for errors.</p>
                </div>
            );
        }
        
        // Pass dbInstance to all dashboards that need data
        switch (activeView) {
            case 'policy_data':
                return <AdminDashboard userId={userId} db={dbInstance} />;
            case 'activity_log': 
                return <ActivityLogDashboard />; 
            case 'stakeholder_map': 
                return <StakeholderMapDashboard db={dbInstance} />;
            case 'objectivos': 
                return <ObjectivesDashboard db={dbInstance} />;
            case 'agenda_view': 
                return <AgendaDashboard db={dbInstance} />;
            case 'resumen':
                return <UserDashboardDisplay db={dbInstance} />;
            case 'logros':
                return <DirectorDashboardDisplay db={dbInstance} />;
            case 'sector':
                return <SectorDashboard />;
            case 'pilar':
                return <PilarDashboard />;
            case 'condicion':
                return <CondicionDashboard />;
            default:
                return <p className="p-8 text-center text-gray-600">View not found.</p>;
        }
    };

    const renderContent = () => {
        if (!role) {
            return <LoginScreen setRole={setRole} isAuthReady={isAuthReady} />;
        }

        // Display generic failure message if authentication is ready but db is null
        if (!dbInstance && isAuthReady) {
            return (
                <div className="flex justify-center items-center h-screen bg-gray-100">
                     <div className="p-8 text-center bg-red-100 rounded-xl m-8 shadow-lg">
                        <p className="text-xl font-bold text-red-700 mb-2">Application Failed to Load</p>
                        <p className="text-sm text-red-600">The database connection could not be established. Please ensure the project configuration is correct.</p>
                        <p className="text-xs text-gray-500 mt-4">Error Code: CONFIG_INIT_FAILURE</p>
                    </div>
                </div>
            );
        }

        const showSidebar = role === 'admin' || role === 'director';
        const contentPadding = showSidebar ? 'pl-64' : 'px-4'; 

        return (
            <div className="flex min-h-screen">
                {/* Sidebar (Admin & Director) */}
                {showSidebar && (
                    <Sidebar 
                        activeView={activeView} 
                        setActiveView={setActiveView}
                        isDashboard={true} 
                        role={role} 
                    />
                )}

                {/* Main Content Area: Use a div to apply left margin/padding */}
                <main className={`w-full ${contentPadding} transition-all duration-300`}>
                    {renderDashboardView()}
                </main>
            </div>
        );
    };

    return (
        <div className="font-sans min-h-screen bg-gray-50">
            {/* Language Toggle Button (Always visible) */}
            <button
                onClick={toggleLanguage}
                className={`fixed top-4 ${role ? 'right-28' : 'right-4'} z-50 p-2 bg-gray-800 text-white rounded-full shadow-lg hover:bg-gray-600 transition duration-300 flex items-center text-sm`}
                title={language === 'es' ? 'Change to English' : 'Cambiar a Español'}
            >
                <Globe className="w-4 h-4 mr-1" />
                {language === 'es' ? 'EN' : 'ES'}
            </button>
            
            {/* Logout Button */}
            {role && (
                <button
                    onClick={handleLogout}
                    className="fixed top-4 right-4 z-50 p-2 bg-gray-800 text-white rounded-full shadow-lg hover:bg-gray-600 transition duration-300 flex items-center text-sm"
                    title={t('button.logout')}
                >
                    <LogOut className="w-4 h-4 mr-1" />
                    {t('button.logout')}
                </button>
            )}
            {renderContent()}
        </div>
    );
}

export default function App() {
    return (
        <TranslationProvider>
            <AppContent />
        </TranslationProvider>
    );
}