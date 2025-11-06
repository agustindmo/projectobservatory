import React, { useState } from 'react';
import { ref, set, push, serverTimestamp } from 'firebase/database'; // Realtime DB Imports
import { Calendar, X } from 'lucide-react';
import CardTitle from '../ui/CardTitle.jsx';
import InputField from '../ui/InputField.jsx';
import SelectField from '../ui/SelectField.jsx';
import { INITIAL_AGENDA_STATE, PILAR_OPTIONS, TIPO_DE_ACTO_OPTIONS, SECTOR_OPTIONS, CONDICION_OPTIONS, AGENDA_OPTIONS, ANO_OPTIONS, ALL_YEAR_FILTER } from '../../utils/constants.js'; // IMPORT ANO_OPTIONS, ALL_YEAR_FILTER
import { getDbPaths } from '../../services/firebase.js'; 

// AgendaForm now receives 'db', 'mode', 'initialData', and 'onClose' as props
const AgendaForm = ({ userId, db, mode = 'add', initialData = null, onClose }) => {
    const [formData, setFormData] = useState(initialData || INITIAL_AGENDA_STATE);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');

    const isReady = !!db && !!userId; // Safety check for button state
    const formTitle = mode === 'edit' ? `Edit Agenda Item: ${initialData?.nombre}` : 'Form: Add New Agenda Item';

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!isReady) return; 

        setIsLoading(true);
        setMessage('');

        try {
            const path = getDbPaths().agenda;
            
            if (mode === 'edit' && initialData?.id) {
                // UPDATE Logic: Use set/update on the specific item reference
                const itemRef = ref(db, `${path}/${initialData.id}`);
                await set(itemRef, {
                    ...formData,
                    updatedAt: serverTimestamp(),
                });
                setMessage('Agenda Item updated successfully!');
            } else {
                // ADD Logic: Use push to get a new unique ID
                const newItemRef = push(ref(db, path));
                await set(newItemRef, {
                    ...formData,
                    id: newItemRef.key, // Manually store the ID/key
                    createdAt: serverTimestamp(),
                    createdBy: userId,
                });
                setMessage('Agenda Item added successfully!');
            }

            setTimeout(onClose, 1000); // Close form after successful operation
        } catch (error) {
            console.error(`Error ${mode} Agenda document in Realtime DB: `, error);
            setMessage(`Failed to ${mode} item. Check console for details.`);
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden max-w-4xl mx-auto">
            <div className="flex justify-between items-center">
                <CardTitle title={formTitle} icon={Calendar} />
                <button onClick={onClose} className="p-3 text-gray-500 hover:text-gray-900 transition" title="Close Form">
                    <X className="w-5 h-5" />
                </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <InputField label="Nombre" name="nombre" value={formData.nombre} onChange={handleChange} />
                <InputField label="Solicitud" name="solicitud" value={formData.solicitud} onChange={handleChange} rows={2} />
                
                <div className="grid grid-cols-2 gap-4">
                    <SelectField label="Pilar" name="pilar" options={PILAR_OPTIONS} value={formData.pilar} onChange={handleChange} />
                    <SelectField label="Tipo de Acto" name="tipoDeActo" options={TIPO_DE_ACTO_OPTIONS} value={formData.tipoDeActo} onChange={handleChange} />
                </div>
                
                <InputField label="Impacto" name="impacto" value={formData.impacto} onChange={handleChange} rows={2} />
                
                <div className="grid grid-cols-2 gap-4">
                    <SelectField label="Sector" name="sector" options={SECTOR_OPTIONS} value={formData.sector} onChange={handleChange} />
                    <InputField label="Institución" name="institucion" value={formData.institucion} onChange={handleChange} />
                </div>
                
                <div className="grid grid-cols-2 gap-4"> 
                    <SelectField label="Condición" name="condicion" options={CONDICION_OPTIONS} value={formData.condicion} onChange={handleChange} />
                    <SelectField label="Agenda" name="agenda" options={AGENDA_OPTIONS} value={formData.agenda} onChange={handleChange} />
                </div>

                {/* ADDED: Year Selection Field */}
                <div className="grid grid-cols-2 gap-4"> 
                    <SelectField 
                        label="Año" 
                        name="ano" 
                        options={ANO_OPTIONS.filter(opt => opt !== ALL_YEAR_FILTER)} 
                        value={formData.ano} 
                        onChange={handleChange} 
                    />
                </div>

                <InputField label="Ayuda Memoria (URL)" name="ayudaMemoria" type="url" value={formData.ayudaMemoria} onChange={handleChange} required={false} />

                <button
                    type="submit"
                    disabled={isLoading || !isReady}
                    className={`w-full flex justify-center items-center py-2 px-4 border border-transparent text-sm font-medium rounded-lg text-white transition duration-300 ease-in-out ${
                        isLoading || !isReady ? 'bg-gray-400 cursor-not-allowed' : 'bg-amber-600 hover:bg-amber-700'
                    }`}
                >
                    {isLoading ? 'Saving...' : !isReady ? 'Connecting to Database...' : (mode === 'edit' ? 'Update Item' : 'Add Item')}
                </button>
                {message && (
                    <p className="text-center text-sm text-green-600 mt-2">{message}</p>
                )}
            </form>
        </div>
    );
};

export default AgendaForm;