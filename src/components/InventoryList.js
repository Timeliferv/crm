// src/components/InventoryList.js
import React from 'react';
import { PlusCircle, Edit, Trash2, Copy } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import ActionButton from './ActionButton';
import { highlightText } from '../helpers';

const InventoryList = ({ inventory, selectedItemId, onSelectItem }) => {
    const { globalSearchTerm, showContextMenu, handleConfirmAction, dataService, showToast } = useAppContext();

    const filteredInventory = (inventory || []).filter(item => {
        if (!globalSearchTerm) return true;
        const lowerSearchTerm = globalSearchTerm.toLowerCase();
        const searchFields = [item.name, item.partNumber];
        return searchFields.some(value =>
            String(value).toLowerCase().includes(lowerSearchTerm)
        );
    });

    const handleDelete = (item) => {
        handleConfirmAction(
            `Видалити позицію "${item.name}" зі складу?`,
            () => dataService.deleteItems('inventory', [item.id])
        );
    };

    const handleContextMenu = (event, item) => {
        event.preventDefault();
        event.stopPropagation();
        const menuItems = [
            { label: 'Переглянути / Редагувати', icon: Edit, onClick: () => onSelectItem(item.id) },
            { 
                label: 'Копіювати артикул', 
                icon: Copy, 
                onClick: () => {
                    navigator.clipboard.writeText(item.partNumber);
                    showToast('Артикул скопійовано!', 'success');
                } 
            },
            { type: 'separator' },
            { label: 'Видалити', icon: Trash2, onClick: () => handleDelete(item), destructive: true }
        ];
        showContextMenu(event, menuItems);
    };

    return (
        <div className="pane flex flex-col h-full">
            <div className="p-3 border-b border-outline-variant shrink-0">
                <ActionButton 
                    text="Нова позиція" 
                    onClick={() => onSelectItem('new')} 
                    variant="primary" 
                    icon={PlusCircle}
                    className="w-full"
                />
            </div>
            <div className="flex-grow overflow-y-auto">
                {filteredInventory.length > 0 ? (
                    <div className="p-2 space-y-1">
                        {filteredInventory.map(item => {
                            const isSelected = item.id === selectedItemId;
                            const isLowStock = item.quantity <= 5;
                            return (
                                <div 
                                    key={item.id}
                                    onClick={() => onSelectItem(item.id)}
                                    onContextMenu={(e) => handleContextMenu(e, item)}
                                    className={`p-3 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-primary/10' : 'hover:bg-surface-200'}`}
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex-grow pr-2">
                                            <p className={`font-semibold truncate ${isSelected ? 'text-primary' : 'text-text-primary'}`}>
                                                {highlightText(item.name, globalSearchTerm)}
                                            </p>
                                            <p className="text-sm text-text-secondary truncate">{highlightText(item.partNumber, globalSearchTerm)}</p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <span className={`font-bold text-sm ${isLowStock ? 'text-danger' : 'text-text-primary'}`}>
                                                {item.quantity}
                                            </span>
                                            <span className={`text-xs ${isLowStock ? 'text-danger/80' : 'text-text-tertiary'}`}> шт.</span>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <p className="text-center p-8 text-text-secondary">Позицій не знайдено.</p>
                )}
            </div>
        </div>
    );
};

export default InventoryList;
