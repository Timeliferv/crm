// src/components/ClientList.js
import React from 'react';
import { UserPlus, Edit, PlusCircle, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import ActionButton from './ActionButton';
import { highlightText } from '../helpers';

const ClientList = ({ clients, selectedClientId, onSelectClient }) => {
    const { globalSearchTerm, showContextMenu, handleConfirmAction, dataService, createNewOrderForClient } = useAppContext();

    const filteredClients = (clients || []).filter(client => {
        if (!globalSearchTerm) return true;
        const lowerSearchTerm = globalSearchTerm.toLowerCase();
        // Оновлено: phones тепер є масивом
        const phoneString = Array.isArray(client.phones) ? client.phones.join(' ') : '';
        const searchFields = [client.name, phoneString, client.email];
        return searchFields.some(value =>
            String(value).toLowerCase().includes(lowerSearchTerm)
        );
    });

    const handleDelete = (client) => {
        handleConfirmAction(
            `Видалити клієнта "${client.name}"? Це не видалить його замовлення.`,
            () => dataService.deleteItems('clients', [client.id])
        );
    };

    const handleContextMenu = (event, client) => {
        event.preventDefault();
        event.stopPropagation();
        const menuItems = [
            { label: 'Переглянути / Редагувати', icon: Edit, onClick: () => onSelectClient(client.id) },
            { label: 'Створити замовлення', icon: PlusCircle, onClick: () => createNewOrderForClient(client.id) },
            { type: 'separator' },
            { label: 'Видалити', icon: Trash2, onClick: () => handleDelete(client), destructive: true }
        ];
        showContextMenu(event, menuItems);
    };

    return (
        <div className="pane flex flex-col h-full bg-surfaceContainer">
            <div className="p-3 border-b border-outlineVariant shrink-0 space-y-3">
                <ActionButton 
                    text="Новий клієнт" 
                    onClick={() => onSelectClient('new')} 
                    variant="filled" 
                    icon={UserPlus}
                    className="w-full"
                />
            </div>
            <div className="flex-grow overflow-y-auto">
                {filteredClients.length > 0 ? (
                    <div className="p-2 space-y-1">
                        {filteredClients.map(client => {
                            const isSelected = client.id === selectedClientId;
                            return (
                                <div 
                                    key={client.id}
                                    onClick={() => onSelectClient(client.id)}
                                    onContextMenu={(e) => handleContextMenu(e, client)}
                                    className={`p-3 rounded-xl cursor-pointer transition-colors ${isSelected ? 'bg-secondaryContainer' : 'hover:bg-onSurface/10'}`}
                                >
                                    <p className={`font-semibold ${isSelected ? 'text-onSecondaryContainer' : 'text-onSurface'}`}>
                                        {highlightText(client.name, globalSearchTerm)}
                                    </p>
                                    <p className={`text-sm ${isSelected ? 'text-onSecondaryContainer/80' : 'text-onSurfaceVariant'}`}>{highlightText(Array.isArray(client.phones) ? client.phones.join(', ') : '', globalSearchTerm)}</p>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <p className="text-center p-8 text-onSurfaceVariant">Клієнтів не знайдено.</p>
                )}
            </div>
        </div>
    );
};

export default ClientList;
