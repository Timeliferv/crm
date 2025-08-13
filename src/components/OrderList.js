// src/components/OrderList.js
import React, { useState, useMemo } from 'react';
import { PlusCircle, Filter, Edit, FileText, Trash2, Tag, Check, AlertTriangle, Repeat, DollarSign, User, Smartphone, Wrench } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { getStatusStyles, highlightText, formatCurrency } from '../helpers';
import ActionButton from './ActionButton';
import { orderStatuses, priorityLevels, allOrderColumns } from '../constants';

const FilterPopover = ({ filters, setFilters, onClose }) => {
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };
    
    const resetFilters = () => {
        setFilters({ status: '', dateFrom: '', dateTo: '' });
        onClose();
    };

    return (
        <div className="absolute top-full right-0 mt-2 w-72 bg-surface border border-outline rounded-lg shadow-lg z-20 p-4 animate-scale-in">
            <h4 className="font-semibold text-text-primary mb-4">Фільтри</h4>
            <div className="space-y-4">
                <label className="flex flex-col text-sm font-medium text-text-secondary">
                    <span className="mb-1">Статус</span>
                    <select value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)} className="input-base text-sm">
                        <option value="">Всі статуси</option>
                        {orderStatuses.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </label>
                <div className="flex gap-2">
                    <label className="flex flex-col text-sm font-medium text-text-secondary w-1/2">
                        <span className="mb-1">Від дати</span>
                        <input type="date" value={filters.dateFrom} onChange={(e) => handleFilterChange('dateFrom', e.target.value)} className="input-base text-sm" />
                    </label>
                    <label className="flex flex-col text-sm font-medium text-text-secondary w-1/2">
                        <span className="mb-1">До дати</span>
                        <input type="date" value={filters.dateTo} onChange={(e) => handleFilterChange('dateTo', e.target.value)} className="input-base text-sm" />
                    </label>
                </div>
            </div>
            <div className="flex justify-between mt-4">
                <ActionButton text="Скинути" onClick={resetFilters} variant="outlined" />
                <ActionButton text="Готово" onClick={onClose} variant="filled" />
            </div>
        </div>
    );
};

const OrderList = ({ orders, selectedOrderId, onSelectOrder }) => {
    const { globalSearchTerm, statusColors, theme, showContextMenu, handleConfirmAction, dataService, handleViewAct, createRepeatOrder, settings } = useAppContext();
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filters, setFilters] = useState({ status: '', dateFrom: '', dateTo: '' });

    const visibleFields = useMemo(() => {
        const defaultFields = {};
        allOrderColumns.forEach(col => {
            defaultFields[col.key] = { visible: col.defaultVisible };
        });
        return settings?.orderListFields || defaultFields;
    }, [settings?.orderListFields]);

    const isFilterActive = filters.status || filters.dateFrom || filters.dateTo;

    const filteredOrders = (orders || []).filter(order => {
        if (globalSearchTerm) {
            const lowerSearchTerm = globalSearchTerm.toLowerCase();
            const searchFields = [order.order_num, order.client, order.manufacturer, order.model, order.phone, order.serial_number];
            if (!searchFields.some(value => String(value).toLowerCase().includes(lowerSearchTerm))) {
                return false;
            }
        }

        if (filters.status && order.status !== filters.status) return false;
        const orderDate = order.created_at;
        if (orderDate instanceof Date) {
            if (filters.dateFrom && orderDate < new Date(filters.dateFrom)) return false;
            if (filters.dateTo) {
                const endDate = new Date(filters.dateTo);
                endDate.setHours(23, 59, 59, 999);
                if (orderDate > endDate) return false;
            }
        }
        
        return true;
    });

    const handleDelete = (order) => {
        handleConfirmAction(
            `Ви впевнені, що хочете видалити замовлення №${order.order_num}?`,
            () => dataService.deleteItems('orders', [order.id])
        );
    };

    const handleStatusChange = (order, newStatus) => {
        dataService.updateOrder(order.id, { status: newStatus });
    };

    const handlePriorityChange = (order, newPriority) => {
        dataService.updateOrder(order.id, { priority: newPriority });
    };

    const handleContextMenu = (event, order) => {
        event.preventDefault();
        const menuItems = [
            { label: 'Переглянути / Редагувати', icon: Edit, onClick: () => onSelectOrder(order.id) },
            { label: 'Створити повторне', icon: Repeat, onClick: () => createRepeatOrder(order.id) },
            { type: 'separator' },
            {
                label: 'Змінити статус',
                icon: Check,
                submenu: orderStatuses.map(status => ({
                    label: status,
                    onClick: () => handleStatusChange(order, status)
                }))
            },
            {
                label: 'Пріоритет',
                icon: Tag,
                submenu: priorityLevels.map(p => ({
                    label: p.name,
                    onClick: () => handlePriorityChange(order, p.value)
                }))
            },
            { type: 'separator' },
            { label: 'Акт прийому', icon: FileText, onClick: () => handleViewAct(order, 'acceptance') },
            { type: 'separator' },
            { label: 'Видалити', icon: Trash2, onClick: () => handleDelete(order), destructive: true }
        ];
        showContextMenu(event, menuItems);
    };

    const CardRow = ({ icon: Icon, isVisible, children }) => {
        if (!isVisible) return null;
        return (
            <div className="flex items-start gap-2 text-xs text-onSurfaceVariant truncate mt-1.5">
                <Icon size={14} className="shrink-0 mt-px" />
                <span className="truncate">{children}</span>
            </div>
        );
    };

    return (
        <div className="pane flex flex-col h-full bg-surfaceContainer">
            <div className="p-3 border-b border-outlineVariant shrink-0 flex gap-2">
                <ActionButton 
                    text="Нове замовлення" 
                    onClick={() => onSelectOrder('new')} 
                    variant="filled" 
                    icon={PlusCircle}
                    className="flex-grow"
                />
                <div className="relative">
                    <ActionButton 
                        icon={Filter} 
                        onClick={() => setIsFilterOpen(prev => !prev)} 
                        variant="tonal"
                        className={isFilterActive ? '!bg-primary/20 !text-primary' : ''}
                    />
                    {isFilterOpen && <FilterPopover filters={filters} setFilters={setFilters} onClose={() => setIsFilterOpen(false)} />}
                </div>
            </div>
            <div className="flex-grow overflow-y-auto">
                {filteredOrders.length > 0 ? (
                    <div className="p-2 space-y-2">
                        {filteredOrders.map(order => {
                            const isSelected = order.id === selectedOrderId;
                            const { textColor, backgroundColor } = getStatusStyles(order.status, statusColors, theme.mode);
                            
                            const priority = priorityLevels.find(p => p.value === order.priority);

                            return (
                                <div 
                                    key={order.id}
                                    onClick={() => onSelectOrder(order.id)}
                                    onContextMenu={(e) => handleContextMenu(e, order)}
                                    style={{ backgroundColor: isSelected ? 'hsl(var(--color-secondaryContainer))' : backgroundColor }}
                                    className={`p-3 rounded-2xl cursor-pointer transition-all duration-200 border-2 ${isSelected ? 'border-primary' : 'border-transparent'}`}
                                >
                                    <div className="flex justify-between items-start text-sm mb-1.5">
                                        <span className={`font-bold ${isSelected ? 'text-onSecondaryContainer' : 'text-onSurface'}`}>
                                            №{highlightText(order.order_num, globalSearchTerm)}
                                        </span>
                                        <span className={`text-xs ${isSelected ? 'text-onSecondaryContainer/80' : 'text-onSurfaceVariant'}`}>
                                            {order.created_at instanceof Date ? order.created_at.toLocaleDateString() : ''}
                                        </span>
                                    </div>
                                    
                                    <CardRow icon={User} isVisible={visibleFields.client?.visible}>
                                        {highlightText(order.client, globalSearchTerm)}
                                    </CardRow>

                                    <CardRow icon={Smartphone} isVisible={visibleFields.manufacturer?.visible}>
                                        {highlightText(`${order.manufacturer} ${order.model}`, globalSearchTerm)}
                                    </CardRow>

                                    <CardRow icon={Wrench} isVisible={visibleFields.issue_description?.visible}>
                                        {highlightText(order.issue_description, globalSearchTerm)}
                                    </CardRow>

                                    <CardRow icon={DollarSign} isVisible={visibleFields.cost?.visible}>
                                        {formatCurrency(order.cost)}
                                    </CardRow>

                                    <div className="flex items-center justify-between mt-2">
                                        <div className={`text-xs font-medium px-2 py-0.5 rounded-md inline-block`} style={{ color: textColor, backgroundColor: `${textColor.replace(')', ', 0.15)').replace('hsl', 'hsla')}` }}>
                                            {order.status}
                                        </div>
                                        {visibleFields.priority?.visible && priority && priority.value !== 'none' && (
                                            <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium ${priority.bg} ${priority.color}`}>
                                                <AlertTriangle size={12} />
                                                <span>{priority.name}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="text-center p-8 text-onSurfaceVariant">
                        <p>Замовлення не знайдено.</p>
                        <p className="text-xs mt-2">Спробуйте змінити параметри пошуку.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderList;
