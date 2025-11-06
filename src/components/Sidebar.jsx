import React from 'react';
import { ChevronRight, BarChart2, Briefcase, LayoutGrid, Plus, Bookmark, Database, Calendar, Target, Users, Clock } from 'lucide-react'; // Added Users (Stakeholder) and Clock

const Sidebar = ({ activeView, setActiveView, isDashboard, role }) => {
    // Define core views accessible to both Admin and Director
    const commonViews = [
        { id: 'resumen', label: 'Resumen', icon: BarChart2, requiredRole: ['admin', 'director'] }, 
        { id: 'logros', label: 'Logros', icon: Briefcase, requiredRole: ['admin', 'director'] },
        { id: 'objectivos', label: 'Objectives', icon: Target, requiredRole: ['admin', 'director'] },
        // NEW: Stakeholder Map - Visible to Admin and Director
        { id: 'stakeholder_map', label: 'Stakeholder Map', icon: Users, requiredRole: ['admin', 'director'] },
    ];

    // Define Admin-specific views (always at the start)
    const adminOnlyViews = [
        { id: 'policy_data', label: 'Policy Data', icon: Database, requiredRole: ['admin'] },
        // NEW: Activity Log - Visible to Admin Only
        { id: 'activity_log', label: 'Activity Log', icon: Clock, requiredRole: ['admin'] },
    ];

    // Agenda View - positioned at the end
    const agendaView = [
        { id: 'agenda_view', label: 'Agenda', icon: Calendar, requiredRole: ['admin', 'director'] }
    ];

    // Defines the links in the sidebar by concatenating arrays based on role
    const NAV_ITEMS = [
        // 1. Admin only views (Policy Data, Activity Log)
        ...(role === 'admin' ? adminOnlyViews : []),
        
        // 2. Common views (Resumen, Logros, Objectives, Stakeholder Map)
        ...commonViews,

        // 3. Agenda View (appears last)
        ...agendaView,
    ].filter(item => item.requiredRole.includes(role)); // Final filter ensures only relevant items are shown
    
    // We only show the sidebar if the user is not on the Admin Form view
    if (!isDashboard) return null;

    // Determine which icon to use
    const getIcon = (id) => {
        switch(id) {
            case 'resumen': return BarChart2;
            case 'logros': return Briefcase;
            case 'objectivos': return Target;
            case 'policy_data': return Database; 
            case 'agenda_view': return Calendar;
            case 'stakeholder_map': return Users; // New case
            case 'activity_log': return Clock;    // New case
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