// src/components/dashboards/StakeholderMapDashboard.jsx (New File)

import React, { useState, useEffect, useMemo } from 'react';
import { Users, Loader2, Map, LayoutList } from 'lucide-react';
import { ref, onValue } from 'firebase/database';
import { getDbPaths } from '../../services/firebase.js';
import CardTitle from '../ui/CardTitle.jsx';

const snapshotToArray = (snapshot) => {
    if (!snapshot.exists()) return [];
    const val = snapshot.val();
    return Object.keys(val).map(key => ({
        id: key,
        ...val[key],
    }));
};

const StakeholderMapDashboard = ({ db }) => {
    const [agendaItems, setAgendaItems] = useState([]);
    const [milestones, setMilestones] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // 1. Fetch data from Agenda and Milestones
    useEffect(() => {
        if (!db) return;

        const agendaRef = ref(db, getDbPaths().agenda);
        const milestonesRef = ref(db, getDbPaths().milestones);
        let unsubs = [];
        let itemsFetched = 0;

        const checkDone = () => {
            itemsFetched++;
            if (itemsFetched === 2) setIsLoading(false);
        };

        const unsubAgenda = onValue(agendaRef, (snapshot) => {
            setAgendaItems(snapshotToArray(snapshot));
            checkDone();
        }, (error) => { console.error("Agenda fetch error:", error); checkDone(); });
        unsubs.push(unsubAgenda);

        const unsubMilestones = onValue(milestonesRef, (snapshot) => {
            setMilestones(snapshotToArray(snapshot));
            checkDone();
        }, (error) => { console.error("Milestones fetch error:", error); checkDone(); });
        unsubs.push(unsubMilestones);
        
        return () => unsubs.forEach(unsub => unsub());
    }, [db]);

    // 2. Aggregate Stakeholders and their activity
    const stakeholderMetrics = useMemo(() => {
        const stakeholderMap = {};
        const uniqueInstitutions = new Set();
        let totalRecords = 0;

        // Process Agenda Items
        agendaItems.forEach(item => {
            const institution = item.institucion || 'N/A';
            const sector = item.sector || 'N/A';
            const condicion = item.condicion || 'N/A';
            
            uniqueInstitutions.add(institution);
            totalRecords++;

            stakeholderMap[institution] = stakeholderMap[institution] || { agendaCount: 0, milestoneCount: 0, sectors: new Set(), conditions: { 'en seguimiento': 0, 'finalizado': 0 } };
            stakeholderMap[institution].agendaCount++;
            stakeholderMap[institution].sectors.add(sector);
            stakeholderMap[institution].conditions[condicion] = (stakeholderMap[institution].conditions[condicion] || 0) + 1;
        });

        // Process Milestones
        milestones.forEach(item => {
            const institution = item.institucion || 'N/A';
            uniqueInstitutions.add(institution);
            totalRecords++;

            stakeholderMap[institution] = stakeholderMap[institution] || { agendaCount: 0, milestoneCount: 0, sectors: new Set(), conditions: { 'en seguimiento': 0, 'finalizado': 0 } };
            stakeholderMap[institution].milestoneCount++;
        });

        // Convert Sets to Arrays and calculate totals
        const finalStakeholders = Object.entries(stakeholderMap).map(([name, metrics]) => ({
            name,
            totalActivity: metrics.agendaCount + metrics.milestoneCount,
            ...metrics,
            sectors: Array.from(metrics.sectors).join(', '),
        })).sort((a, b) => b.totalActivity - a.totalActivity);

        return {
            totalUnique: uniqueInstitutions.size - (uniqueInstitutions.has('N/A') ? 1 : 0),
            totalRecords,
            stakeholderList: finalStakeholders,
        };
    }, [agendaItems, milestones]);

    if (!db) { 
        return <div className="p-8 text-center bg-red-50 rounded-xl m-8"><p className="text-lg font-semibold text-red-700">Database Not Initialized</p></div>;
    }

    if (isLoading) {
        return (
            <div className="flex justify-center items-center p-8">
                <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
                <p className="ml-3 text-gray-600">Loading Stakeholder Data...</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center">
                <Map className="w-8 h-8 mr-3 text-amber-600" />
                Stakeholder Map Overview
            </h1>
            
            {/* Summary Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                 <div className="p-4 bg-white rounded-xl shadow-lg flex flex-col items-center justify-center">
                    <p className="text-4xl font-extrabold text-gray-700">{stakeholderMetrics.totalUnique}</p>
                    <p className="text-sm text-gray-500 mt-1">Unique Institutions Tracked</p>
                </div>
                 <div className="p-4 bg-white rounded-xl shadow-lg flex flex-col items-center justify-center">
                    <p className="text-4xl font-extrabold text-amber-600">{stakeholderMetrics.totalRecords}</p>
                    <p className="text-sm text-gray-500 mt-1">Total Records Across All Tables</p>
                </div>
            </div>

            {/* Stakeholder Activity Table */}
            <div className="bg-white rounded-xl shadow-xl overflow-hidden">
                <CardTitle title="Institution Activity Breakdown" icon={LayoutList} />
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                {['Institution', 'Total Activity', 'Agenda Items', 'Milestones', 'In Progress (Seguimiento)', 'Finalized', 'Sectors Involved'].map(header => (
                                    <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {stakeholderMetrics.stakeholderList.length > 0 ? (
                                stakeholderMetrics.stakeholderList.map(item => (
                                    <tr key={item.name} className="hover:bg-amber-50/10">
                                        <td className="px-6 py-2 text-sm font-medium text-gray-900">{item.name}</td>
                                        <td className="px-6 py-2 text-sm font-bold text-amber-700">{item.totalActivity}</td>
                                        <td className="px-6 py-2 text-sm text-gray-500">{item.agendaCount}</td>
                                        <td className="px-6 py-2 text-sm text-gray-500">{item.milestoneCount}</td>
                                        <td className="px-6 py-2 text-sm text-yellow-600">{item.conditions['en seguimiento'] || 0}</td>
                                        <td className="px-6 py-2 text-sm text-green-600">{item.conditions['finalizado'] || 0}</td>
                                        <td className="px-6 py-2 text-sm text-gray-500 truncate max-w-xs">{item.sectors}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="7" className="px-6 py-4 text-center text-gray-500">No stakeholder data available.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default StakeholderMapDashboard;