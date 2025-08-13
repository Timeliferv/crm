// src/screens/InventoryScreen.js
import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import InventoryList from '../components/InventoryList';
import InventoryDetailsPanel from '../components/InventoryDetailsPanel';
import Loader from '../components/Loader';

const InventoryScreen = () => {
    const { inventory, dataLoading } = useAppContext();
    const [selectedItemId, setSelectedItemId] = useState(null);

    useEffect(() => {
        if (!selectedItemId && inventory && inventory.length > 0) {
            setSelectedItemId(inventory[0].id);
        }
    }, [inventory, selectedItemId]);

    if (dataLoading && !inventory) {
        return <Loader message="Завантаження складу..." />;
    }

    return (
        <div className="flex h-full gap-4 animate-fade-in">
            <div className="w-1/3 max-w-sm shrink-0">
                <InventoryList 
                    inventory={inventory || []} 
                    selectedItemId={selectedItemId}
                    onSelectItem={setSelectedItemId}
                />
            </div>
            <div className="flex-grow">
                <InventoryDetailsPanel 
                    itemId={selectedItemId}
                    onSelectItem={setSelectedItemId}
                />
            </div>
        </div>
    );
};

export default InventoryScreen;