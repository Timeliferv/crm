// src/screens/ClientsScreen.js
import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import ClientList from '../components/ClientList';
import ClientDetailsPanel from '../components/ClientDetailsPanel';
import Loader from '../components/Loader';

const ClientsScreen = () => {
    const { clients, dataLoading, focusedClientId, setFocusedClientId } = useAppContext();
    const [selectedClientId, setSelectedClientId] = useState(null);

    useEffect(() => {
        if (focusedClientId) {
            setSelectedClientId(focusedClientId);
            setFocusedClientId(null);
        }
    }, [focusedClientId, setFocusedClientId]);

    useEffect(() => {
        if (!selectedClientId && clients && clients.length > 0) {
            setSelectedClientId(clients[0].id);
        }
    }, [clients, selectedClientId]);

    if (dataLoading && !clients) {
        return <Loader message="Завантаження клієнтів..." />;
    }

    return (
        <div className="flex h-full gap-6 animate-fade-in">
            <div className="w-1/3 max-w-sm shrink-0">
                <ClientList 
                    clients={clients || []} 
                    selectedClientId={selectedClientId}
                    onSelectClient={setSelectedClientId}
                />
            </div>
            <div className="flex-grow">
                <ClientDetailsPanel 
                    clientId={selectedClientId} 
                    onSelectClient={setSelectedClientId} 
                />
            </div>
        </div>
    );
};

export default ClientsScreen;
