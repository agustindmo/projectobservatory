import React, { useState } from 'react';
import { Crown, Loader2 } from 'lucide-react';
import PolicyTable from '../tables/PolicyTable.jsx'; // NEW: The main data table view
import AgendaForm from '../forms/AgendaForm.jsx';
import MilestoneForm from '../forms/MilestoneForm.jsx';

const AdminDashboard = ({ userId, db }) => { 
    // State to toggle between the Table view and the Form view
    const [view, setView] = useState('table'); // 'table' or 'form'
    // State to hold the record being edited, or null for new entry
    const [activeRecord, setActiveRecord] = useState(null); 
    // State to define which type of record (agenda/milestone) is being processed
    const [recordType, setRecordType] = useState('agenda'); 
    
    const isDbReady = !!db;

    // Handler to switch to form view (for adding or editing)
    const handleOpenForm = (type, record = null) => {
        setRecordType(type);
        setActiveRecord(record);
        setView('form');
    };

    // Handler to close form and return to table view
    const handleCloseForm = () => {
        setView('table');
        setActiveRecord(null);
        setRecordType('agenda'); // Reset type default
    };


    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
                <Crown className="w-8 h-8 mr-3 text-amber-600" />
                Admin Panel: Policy Data Management
            </h1>
            <p className="text-sm text-gray-500 mb-4">
                User ID: <span className="font-mono text-xs p-1 bg-gray-100 rounded">{userId}</span>
            </p>

            <div className="w-full">
                {!isDbReady ? (
                    <div className="flex flex-col items-center justify-center h-48 bg-gray-50 rounded-xl shadow-inner">
                        <Loader2 className="w-6 h-6 text-amber-600 animate-spin" />
                        <p className="mt-3 text-gray-600">Awaiting database connection...</p>
                    </div>
                ) : (
                    <>
                        {view === 'table' && (
                            <PolicyTable 
                                db={db} 
                                onOpenForm={handleOpenForm} 
                                userId={userId}
                            />
                        )}

                        {view === 'form' && recordType === 'agenda' && (
                            <AgendaForm 
                                userId={userId} 
                                db={db} 
                                initialData={activeRecord} 
                                onClose={handleCloseForm}
                                mode={activeRecord ? 'edit' : 'add'}
                            />
                        )}

                        {view === 'form' && recordType === 'milestone' && (
                            <MilestoneForm 
                                userId={userId} 
                                db={db} 
                                initialData={activeRecord} 
                                onClose={handleCloseForm}
                                mode={activeRecord ? 'edit' : 'add'}
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;