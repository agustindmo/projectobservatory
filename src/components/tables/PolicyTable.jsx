import React, { useState, useEffect } from 'react';
import { ref, onValue, remove, update } from 'firebase/database';
import { PlusCircle, Loader2 } from 'lucide-react';
import { getDbPaths } from '../../services/firebase.js';
import AgendaTableRow from './AgendaTableRow.jsx';
import MilestoneTableRow from './MilestoneTableRow.jsx'; // CRITICAL: Correct filename reference

const TabButton = ({ isActive, onClick, children }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-semibold transition-all duration-300 rounded-t-lg 
            ${isActive 
                ? 'bg-amber-600 text-white shadow-md' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`
        }
    >
        {children}
    </button>
);

const PolicyTable = ({ db, onOpenForm, userId }) => {
    const [activeTab, setActiveTab] = useState('agenda');
    const [agendaItems, setAgendaItems] = useState([]);
    const [milestones, setMilestones] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Helper to convert Realtime DB snapshot object to an array
    const snapshotToArray = (snapshot) => {
        if (!snapshot.exists()) return [];
        const val = snapshot.val();
        // Returns array of objects with the Realtime DB key added as 'id'
        return Object.keys(val).map(key => ({
            id: key,
            ...val[key],
        }));
    };

    // 1. Data Fetching and Subscription Management
    useEffect(() => {
        if (!db) {
            setIsLoading(true);
            return;
        }
        
        setIsLoading(true); 

        const agendaRef = ref(db, getDbPaths().agenda);
        const milestonesRef = ref(db, getDbPaths().milestones);
        let unsubs = [];

        // Agenda Subscription
        const unsubAgenda = onValue(agendaRef, (snapshot) => {
            try {
                const items = snapshotToArray(snapshot);
                setAgendaItems(items);
                setIsLoading(false);
            } catch (e) {
                console.error("Error processing Agenda snapshot:", e);
                setIsLoading(false);
            }
        }, (error) => {
             console.error("Agenda Subscription Error:", error);
             setIsLoading(false);
        });
        unsubs.push(unsubAgenda);


        // Milestones Subscription
        const unsubMilestones = onValue(milestonesRef, (snapshot) => {
            try {
                const items = snapshotToArray(snapshot);
                setMilestones(items);
                setIsLoading(false);
            } catch (e) {
                console.error("Error processing Milestones snapshot:", e);
                setIsLoading(false);
            }
        }, (error) => {
            console.error("Milestones Subscription Error:", error);
            setIsLoading(false);
        });
        unsubs.push(unsubMilestones);
        
        // CRITICAL CLEANUP: Cancel all subscriptions when the component unmounts or db changes
        return () => {
            console.log("Cleaning up PolicyTable subscriptions.");
            unsubs.forEach(unsub => unsub());
        };
    }, [db]); // Re-subscribe if the DB instance changes


    // 2. Data Handlers (Delete and Update for the Table Rows)
    const handleDelete = async (collectionName, id) => {
        if (db && window.confirm(`Are you sure you want to delete this ${collectionName} item?`)) { 
            try {
                const itemRef = ref(db, `${getDbPaths()[collectionName]}/${id}`);
                await remove(itemRef); // Realtime DB remove
            } catch (e) {
                console.error("Error deleting document:", e);
            }
        }
    };

    const handleUpdate = async (collectionName, id, updatedData) => {
        if (!db) return;
        try {
            const itemRef = ref(db, `${getDbPaths()[collectionName]}/${id}`);
            await update(itemRef, updatedData); // Realtime DB update
        } catch (e) {
            console.error("Error updating document:", e);
        }
    };


    // 3. Render Logic
    const renderTable = () => {
        if (isLoading) {
            return (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="w-6 h-6 text-amber-600 animate-spin" />
                    <p className="ml-3 text-gray-600">Loading policy records...</p>
                </div>
            );
        }

        if (activeTab === 'agenda') {
            const headers = ["Nombre", "Pilar", "Tipo de Acto", "Impacto", "Institución", "Condición", "Agenda", "Acciones"];
            return (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                {headers.map(header => (
                                    <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {agendaItems.length > 0 ? (
                                agendaItems.map(item => (
                                    <AgendaTableRow
                                        key={item.id}
                                        item={item}
                                        onEdit={() => onOpenForm('agenda', item)}
                                        onDelete={() => handleDelete('agenda', item.id)}
                                        onSave={handleUpdate}
                                    />
                                ))
                            ) : (
                                <tr><td colSpan={headers.length} className="px-6 py-4 text-center text-gray-500">No agenda items found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            );
        } else if (activeTab === 'milestones') {
            const headers = ["Nombre", "OKRs", "Institución", "Ámbito", "Tipo de Acto", "Año", "Ahorro ($)", "Acciones"];
            return (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                {headers.map(header => (
                                    <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {milestones.length > 0 ? ( 
                                milestones.map(item => (
                                    <MilestoneTableRow
                                        key={item.id}
                                        item={item}
                                        onEdit={() => onOpenForm('milestone', item)}
                                        onDelete={() => handleDelete('milestones', item.id)}
                                        onSave={handleUpdate}
                                    />
                                ))
                            ) : (
                                <tr><td colSpan={headers.length} className="px-6 py-4 text-center text-gray-500">No milestones found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            );
        }
    };


    return (
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
            <div className="p-4 flex justify-between items-center bg-gray-100 border-b">
                <div className="space-x-2">
                    <TabButton isActive={activeTab === 'agenda'} onClick={() => setActiveTab('agenda')}>
                        Agenda Items
                    </TabButton>
                    <TabButton isActive={activeTab === 'milestones'} onClick={() => setActiveTab('milestones')}>
                        Milestones (Logros)
                    </TabButton>
                </div>
                <button
                    onClick={() => onOpenForm(activeTab)} // Calls onOpenForm('milestones') or ('agenda')
                    className="flex items-center space-x-2 bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-700 transition shadow-md"
                >
                    <PlusCircle className="w-4 h-4" />
                    <span>Add New {activeTab === 'agenda' ? 'Agenda Item' : 'Milestone'}</span>
                </button>
            </div>
            {renderTable()}
        </div>
    );
};

export default PolicyTable;