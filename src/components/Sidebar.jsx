import React from 'react';
import { ChevronRight, BarChart2, Briefcase, LayoutGrid, Plus, Bookmark, Database } from 'lucide-react';

const Sidebar = ({ activeView, setActiveView, isDashboard, role }) => {
    // Defines the links in the sidebar
    const NAV_ITEMS = [
        // Updated: Dedicated entry for Policy Data (was 'data_entry')
        ...(role === 'admin' ? [{ id: 'policy_data', label: 'Policy Data', icon: Database, requiredRole: ['admin'] }] : []),
        
        // Standard data views (visible to Admin and Director)
        { id: 'resumen', label: 'Resumen', icon: BarChart2, requiredRole: ['admin', 'director'] }, 
        { id: 'logros', label: 'Logros', icon: Briefcase, requiredRole: ['admin', 'director'] },
        { id: 'objectivos', label: 'Objetivos Estratégicos CB', icon: BarChart2, requiredRole: ['admin'] },
        { id: 'sector', label: 'Sector e Institución', icon: LayoutGrid, requiredRole: ['admin'] },
        { id: 'pilar', label: 'Pilar y Agenda', icon: Plus, requiredRole: ['admin'] },
        { id: 'condicion', label: 'Condición e Instrumento', icon: Bookmark, requiredRole: ['admin'] },
    ];
    
    // We only show the sidebar if the user is not on the Admin Form view
    if (!isDashboard) return null;

    // Determine which icon to use
    const getIcon = (id) => {
        switch(id) {
            case 'resumen': return BarChart2;
            case 'logros': return Briefcase;
            case 'objectivos': return BarChart2;
            case 'sector': return LayoutGrid;
            case 'pilar': return Plus;
            case 'condicion': return Bookmark;
            case 'policy_data': return Database; // Use Database icon for Policy Data
            default: return BarChart2;
        }
    }


    return (
        <nav className="w-64 flex-shrink-0 bg-gray-800 p-4 pt-10 h-full fixed top-0 left-0 z-30 shadow-2xl">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6 px-2">Navigation</h3>
            <div className="space-y-3">
                {NAV_ITEMS.map((item) => {
                    const Icon = getIcon(item.id);
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveView(item.id)}
                            className={`w-full flex items-center justify-between p-3 rounded-xl transition duration-200 
                                ${activeView === item.id 
                                    ? 'bg-amber-600 shadow-lg text-white' 
                                    : 'bg-gray-700 hover:bg-gray-600 text-gray-200'}`
                            }
                        >
                            <span className="flex items-center space-x-3">
                                <Icon className="w-5 h-5" />
                                <span className="text-sm font-medium">{item.label}</span>
                            </span>
                            <ChevronRight className="w-4 h-4 opacity-70" />
                        </button>
                    );
                })}
            </div>
        </nav>
    );
};

export default Sidebar;