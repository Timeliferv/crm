// src/components/CommandPalette.js
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import { Search, Hash, User, Settings, LogOut, Package, PlusCircle } from 'lucide-react';
import { highlightText } from '../helpers';

const CommandPalette = () => {
    const { 
        isCommandPaletteOpen, 
        closeCommandPalette, 
        orders, 
        clients, 
        inventory, 
        setActiveScreen, 
        openDialog,
        logout
    } = useAppContext();

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => {
        if (isCommandPaletteOpen) {
            setSearchTerm('');
            setSelectedIndex(0);
        }
    }, [isCommandPaletteOpen]);

    const allCommands = useMemo(() => {
        if (!isCommandPaletteOpen) return [];

        const actions = [
            { type: 'action', id: 'new-order', title: 'Нове замовлення', icon: PlusCircle, onSelect: () => openDialog('orderForm') },
            { type: 'action', id: 'new-client', title: 'Новий клієнт', icon: User, onSelect: () => openDialog('clientForm') },
            { type: 'action', id: 'new-inventory', title: 'Нова позиція на складі', icon: Package, onSelect: () => openDialog('inventoryForm') },
            { type: 'action', id: 'go-settings', title: 'Перейти до Налаштувань', icon: Settings, onSelect: () => setActiveScreen('settings') },
            { type: 'action', id: 'logout', title: 'Вийти з системи', icon: LogOut, onSelect: logout },
        ];

        const orderItems = (orders || []).map(order => ({
            type: 'Замовлення',
            id: order.id,
            title: `#${order.order_num} - ${order.client} - ${order.manufacturer} ${order.model}`,
            icon: Hash,
            onSelect: () => openDialog('orderDetails', { order })
        }));

        const clientItems = (clients || []).map(client => ({
            type: 'Клієнт',
            id: client.id,
            title: `${client.name} - ${client.phone}`,
            icon: User,
            onSelect: () => openDialog('clientOrders', { client })
        }));

        const inventoryItems = (inventory || []).map(item => ({
            type: 'Склад',
            id: item.id,
            title: `${item.name} (Арт: ${item.partNumber || 'N/A'})`,
            icon: Package,
            onSelect: () => openDialog('inventoryForm', { item })
        }));

        return [...actions, ...orderItems, ...clientItems, ...inventoryItems];
    }, [isCommandPaletteOpen, orders, clients, inventory, setActiveScreen, openDialog, logout]);

    const filteredResults = useMemo(() => {
        if (!searchTerm) {
            return allCommands.filter(cmd => cmd.type === 'action');
        }
        const lowerSearchTerm = searchTerm.toLowerCase();
        return allCommands.filter(cmd => cmd.title.toLowerCase().includes(lowerSearchTerm));
    }, [searchTerm, allCommands]);

    const handleKeyDown = useCallback((e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev + 1) % filteredResults.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev - 1 + filteredResults.length) % filteredResults.length);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (filteredResults[selectedIndex]) {
                filteredResults[selectedIndex].onSelect();
                closeCommandPalette();
            }
        }
    }, [filteredResults, selectedIndex, closeCommandPalette]);

    useEffect(() => {
        if (isCommandPaletteOpen) {
            window.addEventListener('keydown', handleKeyDown);
        }
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isCommandPaletteOpen, handleKeyDown]);

    if (!isCommandPaletteOpen) {
        return null;
    }

    return (
        <div 
            className="dialog-backdrop"
            onClick={closeCommandPalette}
        >
            <div 
                className="dialog-pane w-full max-w-2xl h-fit max-h-[60vh] flex flex-col overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center border-b border-outlineVariant p-3">
                    <Search className="text-onSurfaceVariant mx-2" size={20} />
                    <input 
                        type="text"
                        autoFocus
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setSelectedIndex(0); }}
                        placeholder="Пошук замовлень, клієнтів або команд..."
                        className="w-full bg-transparent text-onSurface placeholder:text-onSurfaceVariant focus:outline-none text-lg"
                    />
                </div>
                <div className="overflow-y-auto">
                    {filteredResults.length > 0 ? (
                        <ul className="p-2">
                            {filteredResults.map((item, index) => (
                                <li 
                                    key={`${item.type}-${item.id}`}
                                    onMouseMove={() => setSelectedIndex(index)}
                                    onClick={() => { item.onSelect(); closeCommandPalette(); }}
                                    className={`flex items-center p-3 rounded-xl cursor-pointer ${selectedIndex === index ? 'bg-primaryContainer text-onPrimaryContainer' : 'text-onSurface'}`}
                                >
                                    <item.icon size={18} className="mr-3 shrink-0" />
                                    <div className="flex-grow truncate">
                                        {highlightText(item.title, searchTerm)}
                                    </div>
                                    <span className="text-xs bg-surfaceContainerHigh text-onSurfaceVariant px-2 py-1 rounded-md">{item.type}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-center text-onSurfaceVariant p-8">Нічого не знайдено.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CommandPalette;
