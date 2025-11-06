import React from 'react';
import { User, BarChart2, Briefcase } from 'lucide-react';
import CardTitle from '../ui/CardTitle.jsx';

// --- Mock Utility Components (kept here for encapsulation) ---
const MockDashboardMetric = ({ value, label, color = 'text-amber-600' }) => (
    <div className="p-4 bg-white rounded-xl shadow-lg flex flex-col items-center">
        <p className={`text-4xl font-extrabold ${color}`}>{value}</p>
        <p className="text-sm text-gray-500 mt-1 text-center">{label}</p>
    </div>
);

const MockDashboardChart = ({ title, dataLabel }) => (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <CardTitle title={title} icon={BarChart2} />
        <div className="p-4 h-48 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full border-8 border-gray-200 flex items-center justify-center relative">
                <div className="absolute top-0 right-0 w-12 h-12 bg-amber-600 rounded-full" style={{ clipPath: 'polygon(50% 0%, 100% 0, 100% 50%, 50% 50%)' }}></div>
                <div className="absolute top-0 right-0 w-12 h-12 bg-gray-400 rounded-full" style={{ clipPath: 'polygon(50% 50%, 100% 50%, 100% 100%, 50% 100%)' }}></div>
                <div className="text-xs font-semibold text-gray-700">75%</div>
            </div>
            <div className="ml-4 text-sm space-y-1">
                <p className="flex items-center"><span className="w-2 h-2 mr-2 bg-amber-600 rounded-full"></span>{dataLabel} 75%</p>
                <p className="flex items-center"><span className="w-2 h-2 mr-2 bg-gray-400 rounded-full"></span>Other 25%</p>
            </div>
        </div>
    </div>
);
// -----------------------------------------------------------------


const UserDashboardDisplay = ({ db }) => { // db prop is unused here, but kept for consistency
    if (!db) { 
        return (
            <div className="p-8 text-center bg-red-50 rounded-xl m-8">
                <p className="text-lg font-semibold text-red-700">Database Not Initialized</p>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            <header className="flex justify-between items-center p-4 bg-amber-600 rounded-xl shadow-md mb-6">
                <h1 className="text-2xl font-bold text-white flex items-center">
                    <User className="w-6 h-6 mr-2" />
                    Resumen (Summary) Dashboard
                </h1>
            </header>

            {/* Filters (Mocked) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-white rounded-xl shadow">
                <select className="px-4 py-2 border rounded-lg focus:ring-amber-500 focus:border-amber-500">
                    <option>Año: Todas</option>
                </select>
                <select className="px-4 py-2 border rounded-lg focus:ring-amber-500 focus:border-amber-500">
                    <option>Pilar: Competitividad</option>
                </select>
                <select className="px-4 py-2 border rounded-lg focus:ring-amber-500 focus:border-amber-500">
                    <option>Impacto: Exportador</option>
                </select>
                <button className="bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition">Apply Filters</button>
            </div>

            {/* Key Metrics (Mimics Screenshot 151353) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                <MockDashboardMetric value="165" label="Proyectos" />
                <MockDashboardMetric value="27" label="Instituciones públicas" color="text-gray-700" />
                <MockDashboardMetric value="27.27%" label="Proyectos enfocados al sector exportador" color="text-orange-500" />
                <MockDashboardMetric value="56.97%" label="Proyectos enfocados al sector productor" color="text-orange-500" />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <MockDashboardChart title="Proyectos en Proceso" dataLabel="Active" />
                <MockDashboardChart title="Proyectos en Monitoreo Continuo" dataLabel="Monitored" />
                <MockDashboardChart title="Instituciones" dataLabel="Ejecutivo" />
            </div>
            
            <div className="mt-8 p-6 bg-white rounded-xl shadow-lg">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Instrumento Normativo (Mock Data)</h3>
                <div className="flex justify-around text-center mt-4">
                    <MockDashboardMetric value="65" label="Resoluciones" color="text-amber-700" />
                    <MockDashboardMetric value="24" label="Operativo y Administrativo" color="text-amber-700" />
                    <MockDashboardMetric value="16" label="Leyes Tratadas" color="text-amber-700" />
                </div>
            </div>
        </div>
    );
};

export default UserDashboardDisplay;