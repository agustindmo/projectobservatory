// src/components/dashboards/ActivityLogDashboard.jsx (New File)

import React from 'react';
import { Clock } from 'lucide-react';

const ActivityLogDashboard = () => {
    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
                <Clock className="w-8 h-8 mr-3 text-amber-600" />
                Activity Log (Admin Only)
            </h1>
            <div className="bg-white p-6 rounded-xl shadow-xl">
                <p className="text-gray-600">
                    This dashboard will show a detailed history of all data changes (add, edit, delete) and notification triggers.
                </p>
                <div className="mt-4 p-4 border rounded-lg bg-gray-50">
                    <p className="font-semibold">Recent Activities Mock:</p>
                    <ul className="list-disc ml-5 text-sm text-gray-500">
                        <li>Milestone 'Project Alpha' was Updated by user anonymous (Timestamp)</li>
                        <li>Agenda Item 'Reglamento X' was Added by user anonymous (Timestamp)</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default ActivityLogDashboard;