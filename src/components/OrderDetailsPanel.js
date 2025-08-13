// src/components/OrderDetailsPanel.js
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import { Edit, Printer, ClipboardList, Smartphone, User, DollarSign, Wrench, Save, X, History, FileText, ShieldCheck, Notebook, Zap, CheckSquare, Square, Repeat, PlusCircle, CheckCircle, ArrowRightCircle, Trash2, AlertTriangle } from 'lucide-react';
import { formatCurrency, formatFirebaseTimestamp, getStatusStyles } from '../helpers';
import ActionButton from './ActionButton';
import Loader from './Loader';
import StyledInput from './StyledInput';
import StyledSelect from './StyledSelect';
import { orderStatuses, priorityLevels } from '../constants';

const DetailSection = ({ children, className = '' }) => ( 
    <div className={`bg-surfaceContainer p-4 rounded-2xl ${className}`}>
        {children}
    </div> 
);

const DetailItem = ({ label, value, children }) => (
    <div>
      <p className="text-xs font-medium text-onSurfaceVariant uppercase tracking-wider">{label}</p>
      <div className="text-base text-onSurface mt-1">{children || value || <span className="text-onSurfaceVariant/70">Н/Д</span>}</div>
    </div>
);

const StatusPicker = ({ currentStatus, onStatusChange }) => {
    const { statusColors, theme } = useAppContext();
    const [isOpen, setIsOpen] = useState(false);
    const { textColor, dotColor } = getStatusStyles(currentStatus, statusColors, theme.mode);

    const handleSelect = (status) => {
        onStatusChange(status);
        setIsOpen(false);
    };

    return (
        <div className="relative">
            <div 
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center px-3 py-1 rounded-full bg-surfaceContainerHigh cursor-pointer hover:bg-onSurface/10 transition-colors"
            >
                <span style={{ backgroundColor: dotColor }} className="h-2 w-2 rounded-full mr-2"></span>
                <span style={{ color: textColor }} className="text-sm font-semibold">{currentStatus}</span>
            </div>
            {isOpen && (
                <div 
                    className="absolute top-full mt-2 w-48 bg-surface border border-outline rounded-lg shadow-lg z-10 animate-scale-in"
                    onMouseLeave={() => setIsOpen(false)}
                >
                    {orderStatuses.map(status => (
                        <button 
                            key={status} 
                            onClick={() => handleSelect(status)}
                            className="w-full text-left px-3 py-2 text-sm text-onSurface hover:bg-onSurface/10"
                        >
                            {status}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

const getInitialFormData = () => ({
    client: '', phones: [''], manufacturer: '', model: '', serial_number: '', imei: '',
    issue_description: '', repair_actions: '',
    cost: 0, labor_cost: 0, parts_cost: 0,
    status: 'Прийнято',
    priority: 'none',
    created_at: new Date().toISOString().split('T')[0],
    internal_notes: '',
    warranty_period: 14,
    parent_order_id: null,
});

const AutoSaveNotes = ({ order, dataService, showToast }) => {
    const [notes, setNotes] = useState(order.internal_notes || '');
    const [isSaving, setIsSaving] = useState(false);
    const [timeoutId, setTimeoutId] = useState(null);

    useEffect(() => {
        setNotes(order.internal_notes || '');
    }, [order.id, order.internal_notes]);

    const handleNotesChange = (e) => {
        setNotes(e.target.value);
        if (timeoutId) clearTimeout(timeoutId);
        const newTimeoutId = setTimeout(() => handleSave(e.target.value), 1000);
        setTimeoutId(newTimeoutId);
    };

    const handleSave = async (currentNotes) => {
        if (currentNotes === (order.internal_notes || '')) return;
        setIsSaving(true);
        const success = await dataService.updateOrder(order.id, { internal_notes: currentNotes });
        if (success) {
            showToast('Нотатки збережено', 'success');
        } else {
            showToast('Помилка збереження нотаток', 'error');
        }
        setIsSaving(false);
    };

    return (
        <DetailSection>
            <div className="space-y-2">
                <div className="flex items-center gap-3">
                    <Notebook className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-semibold text-onSurface">Внутрішні нотатки</h3>
                    {isSaving && <span className="text-xs text-onSurfaceVariant">Збереження...</span>}
                </div>
                <textarea 
                    name="internal_notes" 
                    value={notes} 
                    onChange={handleNotesChange}
                    placeholder="Нотатки для внутрішнього використання..." 
                    rows="4" 
                    className="input-base w-full"
                />
            </div>
        </DetailSection>
    );
};

const OrderDetailsPanel = ({ orderId, onSelectOrder }) => {
    const { orders, clients, logs, handleSaveOrder, dataService, predefinedValues, showToast, handleViewAct, statusColors, theme, newOrderPrefill, clearNewOrderPrefill, openDialog, createRepeatOrder } = useAppContext();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState(null);
    const [activeTab, setActiveTab] = useState('details');
    
    const [clientSuggestions, setClientSuggestions] = useState([]);
    const [deviceHistory, setDeviceHistory] = useState([]);
    const [issueSuggestions, setIssueSuggestions] = useState([]);
    const [suggestionAnchor, setSuggestionAnchor] = useState(null);

    const isCreating = orderId === 'new';
    const order = useMemo(() => isCreating ? null : orders?.find(o => o.id === orderId), [orders, orderId, isCreating]);
    
    const priority = useMemo(() => formData ? priorityLevels.find(p => p.value === formData.priority) : null, [formData]);

    const parentOrder = useMemo(() => {
        if (order?.parent_order_id) {
            return orders?.find(o => o.id === order.parent_order_id);
        }
        return null;
    }, [order, orders]);
    
    const clientHistory = useMemo(() => {
        if (!order || !clients || !orders) return [];
        const currentClient = clients.find(c => c.name === order.client || (c.phones && c.phones.includes(order.phone)));
        if (!currentClient) return [];
        return orders.filter(o => (o.client === currentClient.name) && o.id !== order.id);
    }, [order, clients, orders]);

    const orderLogs = useMemo(() => {
        if (!order || !logs) return [];
        return logs.filter(log => log.details.includes(`№${order?.order_num}`));
    }, [order, logs]);
    
    const manufacturersList = useMemo(() => {
        return predefinedValues?.devices ? Object.keys(predefinedValues.devices).sort() : [];
    }, [predefinedValues.devices]);

    const modelsList = useMemo(() => {
        if (predefinedValues?.devices && formData?.manufacturer) {
            return predefinedValues.devices[formData.manufacturer] || [];
        }
        return [];
    }, [predefinedValues.devices, formData?.manufacturer]);

    const updateDeviceHistory = useCallback((client) => {
        const clientOrders = (orders || []).filter(o => o.client === client.name);
        const uniqueDevices = [...new Map(clientOrders.map(o => [`${o.manufacturer}-${o.model}-${o.serial_number || ''}`, o])).values()];
        setDeviceHistory(uniqueDevices);
    }, [orders]);

    useEffect(() => {
        if (isCreating) {
            let initialData = getInitialFormData();
            if (newOrderPrefill) {
                const client = newOrderPrefill.client;
                initialData.client = client.name;
                initialData.phones = client.phones && client.phones.length > 0 ? client.phones : [''];
                updateDeviceHistory(client);
                clearNewOrderPrefill();
            }
            setFormData(initialData);
            setIsEditing(true);
            setActiveTab('details');
        } else if (order) {
            const clientData = clients?.find(c => c.name === order.client);
            setFormData({ 
                ...getInitialFormData(),
                ...order, 
                phones: clientData?.phones && clientData.phones.length > 0 ? clientData.phones : [order.phone || ''],
                created_at: formatFirebaseTimestamp(order.created_at) 
            });
            setIsEditing(false);
            setActiveTab('details');
            setClientSuggestions([]);
            setDeviceHistory([]);
        } else {
            setFormData(null); 
        }
    }, [orderId, order, isCreating, newOrderPrefill, clearNewOrderPrefill, updateDeviceHistory, clients]);
    
    const handleSelectClient = (client) => {
        setFormData(prev => ({ ...prev, client: client.name, phones: client.phones && client.phones.length > 0 ? client.phones : [''] }));
        setClientSuggestions([]);
        updateDeviceHistory(client);
        setSuggestionAnchor(null);
    };

    const handleSelectDevice = (device) => {
        setFormData(prev => ({
            ...prev,
            manufacturer: device.manufacturer,
            model: device.model,
            serial_number: device.serial_number || '',
            imei: device.imei || '',
        }));
    };
    
    const handleSelectIssue = (issue) => {
        setFormData(prev => ({ ...prev, issue_description: issue }));
        setIssueSuggestions([]);
    };

    const handlePhoneChange = (index, value) => {
        const newPhones = [...(formData.phones || [])];
        newPhones[index] = value;
        setFormData(prev => ({ ...prev, phones: newPhones }));
        
        if (value.length > 1) {
             const lowerValue = value.toLowerCase();
             const suggestions = [...new Map((clients || []).filter(c => 
                 c.name.toLowerCase().includes(lowerValue) || 
                 (c.phones && c.phones.some(p => p.includes(lowerValue)))
             ).map(item => [item.id, item])).values()].slice(0, 5);
             setClientSuggestions(suggestions);
        } else {
            setClientSuggestions([]);
        }
    };

    const addPhoneField = () => {
        setFormData(prev => ({ ...prev, phones: [...(prev.phones || []), ''] }));
    };

    const removePhoneField = (index) => {
        if (formData.phones && formData.phones.length > 1) {
            const newPhones = formData.phones.filter((_, i) => i !== index);
            setFormData(prev => ({ ...prev, phones: newPhones }));
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        setFormData(prev => {
            const isNumeric = ['labor_cost', 'parts_cost', 'warranty_period'].includes(name);
            const processedValue = isNumeric ? parseFloat(value) || 0 : value;

            const newState = { ...prev, [name]: processedValue };
            
            if (name === 'manufacturer') {
                newState.model = '';
            }

            // --- ВИПРАВЛЕНО: Більш надійна логіка перерахунку ---
            if (name === 'labor_cost') {
                newState.cost = processedValue + (newState.parts_cost || 0);
            } else if (name === 'parts_cost') {
                newState.cost = (newState.labor_cost || 0) + processedValue;
            }

            return newState;
        });

        if (name === 'client' && value.length > 1) {
            const lowerValue = value.toLowerCase();
            const suggestions = [...new Map((clients || []).filter(c => 
                c.name.toLowerCase().includes(lowerValue) || 
                (c.phones && c.phones.some(p => p.includes(lowerValue)))
            ).map(item => [item.id, item])).values()].slice(0, 5);
            setClientSuggestions(suggestions);
        } else if (name !== 'client') {
            setClientSuggestions([]);
        }

        if (name === 'issue_description' && value.length > 2) {
            const lowerValue = value.toLowerCase();
            const suggestions = (predefinedValues.issue_description || []).filter(issue =>
                issue.toLowerCase().includes(lowerValue)
            );
            setIssueSuggestions(suggestions.slice(0, 5));
        } else {
            setIssueSuggestions([]);
        }
    };
    
    const handleSave = async () => {
        if (!formData.client || !formData.phones[0] || !formData.manufacturer || !formData.model) {
            showToast("Будь ласка, заповніть ім'я, основний телефон, виробника та модель.", "error");
            return;
        }
        const newOrderId = await handleSaveOrder(formData);
        if (newOrderId) {
            setIsEditing(false);
            if (isCreating) {
                onSelectOrder(newOrderId);
            }
        }
    };

    const handleCancel = () => {
        if (isCreating) {
            onSelectOrder(orders?.[0]?.id || null);
        } else {
            const clientData = clients?.find(c => c.name === order.client);
            setFormData({ 
                ...getInitialFormData(),
                ...order, 
                phones: clientData?.phones && clientData.phones.length > 0 ? clientData.phones : [order.phone || ''],
                created_at: formatFirebaseTimestamp(order.created_at) 
            });
            setIsEditing(false);
        }
        setClientSuggestions([]);
        setSuggestionAnchor(null);
    };
    
    const handleStatusChange = async (newStatus) => {
        if(dataService && order) {
            const success = await dataService.updateOrder(order.id, { status: newStatus });
            if (success) {
                setFormData(prev => ({...prev, status: newStatus}));
            }
        }
    };

    if (!formData) {
        if (!orderId && orders && orders.length > 0) {
            return ( <div className="pane h-full flex flex-col items-center justify-center text-center text-text-secondary"> <ClipboardList size={48} className="mb-4" /> <h3 className="text-lg font-semibold">Виберіть замовлення</h3> <p>Детальна інформація про вибране замовлення з'явиться тут.</p> </div> );
        }
        if ((!orders || orders.length === 0) && !isCreating) {
            return ( <div className="pane h-full flex flex-col items-center justify-center text-center text-text-secondary"> <ClipboardList size={48} className="mb-4" /> <h3 className="text-lg font-semibold">Список замовлень порожній</h3> <p>Натисніть "Нове замовлення", щоб почати.</p> </div> );
        }
        return <div className="pane h-full"><Loader message="Завантаження замовлення..." /></div>;
    }

    const renderDetails = () => (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <DetailSection>
                    <div className="space-y-4">
                        <div className="flex items-center gap-3"><User className="w-5 h-5 text-primary" /><h3 className="text-lg font-semibold text-onSurface">Клієнт</h3></div>
                        <DetailItem label="Ім'я" value={formData.client} />
                        <DetailItem label="Телефони">
                            {(Array.isArray(formData.phones) ? formData.phones : [formData.phone]).map((p, i) => <div key={i}>{p}</div>)}
                        </DetailItem>
                    </div>
                </DetailSection>
                <DetailSection>
                    <div className="space-y-4">
                        <div className="flex items-center gap-3"><Smartphone className="w-5 h-5 text-primary" /><h3 className="text-lg font-semibold text-onSurface">Пристрій</h3></div>
                        <DetailItem label="Тип" value={formData.manufacturer} />
                        <DetailItem label="Модель" value={formData.model} />
                        <DetailItem label="IMEI / S/N" value={formData.imei || formData.serial_number} />
                    </div>
                </DetailSection>
            </div>
            <DetailSection>
                <div className="space-y-4">
                    <div className="flex items-center gap-3"><Wrench className="w-5 h-5 text-primary" /><h3 className="text-lg font-semibold text-onSurface">Деталі ремонту</h3></div>
                    <DetailItem label="Заявлена несправність"><p className="whitespace-pre-wrap text-onSurfaceVariant">{formData.issue_description}</p></DetailItem>
                     <DetailItem label="Виконані роботи"><p className="whitespace-pre-wrap text-onSurfaceVariant">{formData.repair_actions || 'Не вказано'}</p></DetailItem>
                </div>
            </DetailSection>
            <DetailSection>
                <div className="space-y-4">
                    <div className="flex items-center gap-3"><CheckSquare className="w-5 h-5 text-primary" /><h3 className="text-lg font-semibold text-onSurface">Чек-лісти</h3></div>
                    <div className="flex flex-wrap gap-2">
                        <ActionButton text="Перевірка при прийомі" icon={Square} onClick={() => openDialog('deviceChecklist', { title: 'Перевірка при прийомі', orderId: formData.id, checkType: 'pre_repair_check', initialChecks: formData.pre_repair_check })} variant="tonal" />
                        <ActionButton text="Перевірка при видачі" icon={CheckSquare} onClick={() => openDialog('deviceChecklist', { title: 'Перевірка при видачі', orderId: formData.id, checkType: 'post_repair_check', initialChecks: formData.post_repair_check })} variant="tonal" />
                    </div>
                </div>
            </DetailSection>
            {!isCreating && order && <AutoSaveNotes order={order} dataService={dataService} showToast={showToast} />}
        </>
    );

    const renderFinances = () => (
        <>
            <DetailSection>
                <div className="space-y-4">
                    <div className="flex items-center gap-3"><DollarSign className="w-5 h-5 text-primary" /><h3 className="text-lg font-semibold text-onSurface">Розрахунок вартості</h3></div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <DetailItem label="Вартість роботи" value={formatCurrency(formData.labor_cost)} />
                        <DetailItem label="Вартість запчастин" value={formatCurrency(formData.parts_cost)} />
                        <DetailItem label="Загальна вартість"><span className="font-bold text-lg text-green-500">{formatCurrency(formData.cost)}</span></DetailItem>
                    </div>
                </div>
            </DetailSection>
            
            <DetailSection>
                <div className="space-y-4">
                    <div className="flex items-center gap-3"><ShieldCheck className="w-5 h-5 text-primary" /><h3 className="text-lg font-semibold text-onSurface">Гарантія</h3></div>
                    <DetailItem label="Термін гарантії">
                        {formData.warranty_period || 14} днів
                    </DetailItem>
                    <DetailItem label="Гарантія діє до">
                        {formData.issued_at 
                            ? new Date(new Date(formData.issued_at).setDate(new Date(formData.issued_at).getDate() + (formData.warranty_period || 14))).toLocaleDateString('uk-UA')
                            : 'Замовлення не видано'
                        }
                    </DetailItem>
                </div>
            </DetailSection>

            <DetailSection>
                <div className="space-y-4">
                    <div className="flex items-center gap-3"><Printer className="w-5 h-5 text-primary" /><h3 className="text-lg font-semibold text-onSurface">Документи</h3></div>
                    <div className="flex flex-wrap gap-2">
                        <ActionButton text="Акт прийому" icon={FileText} onClick={() => handleViewAct(formData, 'acceptance')} variant="tonal" />
                        <ActionButton text="Акт діагностики" icon={FileText} onClick={() => handleViewAct(formData, 'diagnostic')} variant="tonal" />
                        <ActionButton text="Акт видачі" icon={FileText} onClick={() => handleViewAct(formData, 'completion')} variant="tonal" />
                        <ActionButton text="Гарантія" icon={ShieldCheck} onClick={() => handleViewAct(formData, 'warranty')} variant="tonal" />
                    </div>
                </div>
            </DetailSection>
        </>
    );

    const renderHistory = () => {
        const keyEvents = [];
        if (order) {
            keyEvents.push({ id: `created-${order.id}`, date: order.created_at, text: `Замовлення №${order.order_num} створено`, icon: PlusCircle, color: 'text-primary' });
            if (order.issued_at) {
                keyEvents.push({ id: `issued-${order.id}`, date: order.issued_at, text: 'Замовлення видано клієнту', icon: CheckCircle, color: 'text-green-500' });
            }
        }
        
        const statusChanges = orderLogs
            .filter(log => log.action === 'Оновлення замовлення' && log.details.includes('статус'))
            .map(log => ({
                id: log.id,
                date: log.timestamp,
                text: log.details.replace(`Замовлення №${order.order_num}: `, ''),
                icon: ArrowRightCircle,
                color: 'text-onSurfaceVariant'
            }));

        const allEvents = [...keyEvents, ...statusChanges].sort((a, b) => new Date(b.date) - new Date(a.date));

        return (
            <div className="space-y-6">
                <DetailSection>
                    <h3 className="text-lg font-semibold text-onSurface mb-4">Ключові події</h3>
                    <div className="space-y-4">
                        {allEvents.map((event) => {
                            const Icon = event.icon;
                            return (
                                <div key={event.id} className="flex items-start">
                                    <div className={`w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full mr-4 bg-opacity-10 ${event.color.replace('text-', 'bg-')}`}>
                                        <Icon size={18} className={event.color} />
                                    </div>
                                    <div>
                                        <p className="font-medium text-onSurface">{event.text}</p>
                                        <p className="text-xs text-onSurfaceVariant">{event.date instanceof Date ? event.date.toLocaleString('uk-UA') : ''}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </DetailSection>
                <DetailSection>
                    <h3 className="text-lg font-semibold text-onSurface mb-4">Повна історія змін</h3>
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                        {orderLogs.length > 0 ? orderLogs.map(log => (
                             <div key={log.id} className="flex items-start">
                                 <div className="w-2 h-2 rounded-full bg-surfaceContainerHigh mt-1.5 mr-4 shrink-0"></div>
                                 <div>
                                     <p className="font-medium text-onSurface">{log.action}</p>
                                     <p className="text-sm text-onSurfaceVariant">{log.details}</p>
                                     <p className="text-xs text-onSurfaceVariant/70 mt-1">{log.timestamp?.toLocaleString()}</p>
                                 </div>
                             </div>
                        )) : <p className="text-onSurfaceVariant text-center py-8">Історія по цьому замовленню відсутня.</p>}
                    </div>
                </DetailSection>
            </div>
        );
    };

    const renderClientHistory = () => (
        <div className="space-y-2">
            {clientHistory.length > 0 ? clientHistory.map(histOrder => {
                const { textColor, backgroundColor } = getStatusStyles(histOrder.status, statusColors, theme.mode);
                return (
                    <div 
                        key={histOrder.id} 
                        className="p-3 rounded-xl transition-colors cursor-pointer bg-surfaceContainerHigh hover:bg-onSurface/10"
                        onClick={() => onSelectOrder(histOrder.id)}
                    >
                        <div className="flex justify-between text-sm">
                            <span className="font-bold text-onSurface">№{histOrder.order_num}</span>
                            <span className="text-onSurfaceVariant">{histOrder.created_at?.toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-onSurfaceVariant truncate mt-1">{histOrder.manufacturer} {histOrder.model}</p>
                        <p className="text-xs text-onSurfaceVariant/70 truncate mt-1">{histOrder.issue_description}</p>
                        <div className="mt-2 text-xs font-medium px-2 py-0.5 rounded-md inline-block" style={{ color: textColor, backgroundColor }}>
                            {histOrder.status}
                        </div>
                    </div>
                )
            }) : <p className="text-onSurfaceVariant text-center py-8">Інших замовлень у цього клієнта немає.</p>}
        </div>
    );
    
    const renderForm = () => (
        <>
            {deviceHistory.length > 0 && (
                <div className="mb-4 p-3 bg-primaryContainer rounded-lg">
                    <p className="text-sm text-onPrimaryContainer mb-2">Виберіть пристрій цього клієнта з історії:</p>
                    <div className="flex flex-wrap gap-2">
                        {deviceHistory.map(device => (
                            <button key={device.id} onClick={() => handleSelectDevice(device)} className="btn-tonal text-xs">
                                <Zap size={14} className="mr-1" /> {device.manufacturer} {device.model}
                            </button>
                        ))}
                    </div>
                </div>
            )}
            <DetailSection>
                <div className="space-y-4">
                    <div className="flex items-center gap-3"><User className="w-5 h-5 text-primary" /><h3 className="text-lg font-semibold text-onSurface">Клієнт</h3></div>
                    
                    <div className="relative">
                        <StyledInput 
                            label="Ім'я" 
                            name="client"
                            placeholder="Ім'я та прізвище"
                            value={formData.client} 
                            onChange={handleChange} 
                            autoComplete="off"
                            onFocus={() => setSuggestionAnchor('client')}
                            onBlur={() => setTimeout(() => { if (suggestionAnchor === 'client') setSuggestionAnchor(null); }, 150)}
                        />
                        {clientSuggestions.length > 0 && suggestionAnchor === 'client' && (
                            <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-surfaceContainerHigh border border-outline rounded-md shadow-lg">
                                {clientSuggestions.map((c, index) => (
                                    <div key={`sugg-name-${c.id}-${index}`} onMouseDown={() => handleSelectClient(c)} className="px-4 py-2 hover:bg-onSurface/10 cursor-pointer">
                                        <p className="font-semibold text-onSurface">{c.name}</p>
                                        <p className="text-sm text-onSurfaceVariant">{Array.isArray(c.phones) ? c.phones.join(', ') : ''}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="relative">
                        {formData.phones && formData.phones.map((phone, index) => (
                            <div key={index} className="flex items-center gap-2 mb-2">
                                <StyledInput 
                                    label={index === 0 ? "Телефон(и)" : ""}
                                    name={`phone-${index}`}
                                    placeholder="+380..."
                                    value={phone} 
                                    onChange={(e) => handlePhoneChange(index, e.target.value)} 
                                    autoComplete="off"
                                    onFocus={() => setSuggestionAnchor(`phone-${index}`)}
                                    onBlur={() => setTimeout(() => { if (suggestionAnchor === `phone-${index}`) setSuggestionAnchor(null); }, 150)}
                                />
                                {formData.phones.length > 1 && (
                                    <ActionButton icon={Trash2} onClick={() => removePhoneField(index)} variant="tonal" className="!h-14 !w-14 !p-0 mb-0.5"/>
                                )}
                                {index === formData.phones.length - 1 && (
                                    <ActionButton icon={PlusCircle} onClick={addPhoneField} variant="tonal" className="!h-14 !w-14 !p-0 mb-0.5"/>
                                )}
                            </div>
                        ))}
                        {clientSuggestions.length > 0 && suggestionAnchor?.startsWith('phone') && (
                            <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-surfaceContainerHigh border border-outline rounded-md shadow-lg">
                                {clientSuggestions.map((c, index) => (
                                    <div key={`sugg-phone-${c.id}-${index}`} onMouseDown={() => handleSelectClient(c)} className="px-4 py-2 hover:bg-onSurface/10 cursor-pointer">
                                        <p className="font-semibold text-onSurface">{c.name}</p>
                                        <p className="text-sm text-onSurfaceVariant">{Array.isArray(c.phones) ? c.phones.join(', ') : ''}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </DetailSection>
            <DetailSection>
                 <div className="space-y-4">
                    <div className="flex items-center gap-3"><Smartphone className="w-5 h-5 text-primary" /><h3 className="text-lg font-semibold text-onSurface">Пристрій</h3></div>
                    <StyledInput label="Виробник" name="manufacturer" placeholder="Apple" value={formData.manufacturer} onChange={handleChange} list="manufacturer-list" />
                    <StyledInput label="Модель" name="model" placeholder="iPhone 14 Pro" value={formData.model} onChange={handleChange} list="model-list" />
                    <StyledInput label="Серійний номер" name="serial_number" placeholder="C02X..." value={formData.serial_number || ''} onChange={handleChange} />
                    <StyledInput label="IMEI" name="imei" placeholder="35..." value={formData.imei || ''} onChange={handleChange} />
                </div>
            </DetailSection>
            <DetailSection>
                <div className="space-y-4">
                    <div className="flex items-center gap-3"><Wrench className="w-5 h-5 text-primary" /><h3 className="text-lg font-semibold text-onSurface">Деталі ремонту</h3></div>
                    <div className="relative">
                        <textarea name="issue_description" value={formData.issue_description} onChange={handleChange} placeholder="Заявлена несправність..." rows="3" className="input-base"></textarea>
                        {issueSuggestions.length > 0 && (
                            <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-surfaceContainerHigh border border-outline rounded-md shadow-lg">
                                {issueSuggestions.map((issue, index) => (
                                    <div key={`${issue}-${index}`} onClick={() => handleSelectIssue(issue)} className="px-4 py-2 hover:bg-onSurface/10 cursor-pointer text-sm">
                                        {issue}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <textarea name="repair_actions" value={formData.repair_actions || ''} onChange={handleChange} placeholder="Виконані роботи..." rows="3" className="input-base"></textarea>
                </div>
            </DetailSection>
            <DetailSection>
                <div className="space-y-4">
                    <div className="flex items-center gap-3"><Notebook className="w-5 h-5 text-primary" /><h3 className="text-lg font-semibold text-onSurface">Внутрішні нотатки</h3></div>
                    <textarea name="internal_notes" value={formData.internal_notes || ''} onChange={handleChange} placeholder="Нотатки для внутрішнього використання..." rows="3" className="input-base"></textarea>
                </div>
            </DetailSection>
            <DetailSection>
                <div className="space-y-4">
                    <div className="flex items-center gap-3"><DollarSign className="w-5 h-5 text-primary" /><h3 className="text-lg font-semibold text-onSurface">Фінанси та статус</h3></div>
                    <StyledInput label="Вартість роботи" name="labor_cost" type="number" value={formData.labor_cost || 0} onChange={handleChange} />
                    <StyledInput label="Вартість запчастин" name="parts_cost" type="number" value={formData.parts_cost || 0} onChange={handleChange} />
                    <StyledInput label="Термін гарантії (днів)" name="warranty_period" type="number" value={formData.warranty_period || 14} onChange={handleChange} />
                    <StyledSelect label="Пріоритет" name="priority" value={formData.priority} onChange={handleChange}>
                        {priorityLevels.map(p => <option key={p.value} value={p.value}>{p.name}</option>)}
                    </StyledSelect>
                    {/* --- ДОДАНО: Відображення загальної вартості в режимі редагування --- */}
                    <div className="mt-4 pt-4 border-t border-outlineVariant">
                        <p className="text-sm font-medium text-onSurfaceVariant">Загальна вартість</p>
                        <p className="text-2xl font-bold text-primary">{formatCurrency(formData.cost)}</p>
                    </div>
                </div>
            </DetailSection>
        </>
    );

    const renderContent = () => {
        if (isEditing || isCreating) return renderForm();
        switch (activeTab) {
            case 'details': return renderDetails();
            case 'finances': return renderFinances();
            case 'history': return renderHistory();
            case 'client': return renderClientHistory();
            default: return renderDetails();
        }
    };

    const TabButton = ({ id, icon: Icon, label, count }) => (
        <button 
            onClick={() => setActiveTab(id)} 
            className={`flex items-center justify-center gap-2 flex-1 py-2 text-sm font-semibold rounded-full transition-colors ${activeTab === id ? 'bg-surface shadow-sm text-primary' : 'text-onSurfaceVariant hover:text-onSurface'}`}
        >
            <Icon size={16} />
            {label}
            {count !== undefined && <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">{count}</span>}
        </button>
    );

    return (
        <div className="pane h-full flex flex-col">
            <div className="p-4 border-b border-outlineVariant flex justify-between items-center shrink-0">
                <div>
                    <h2 className="text-2xl font-bold text-onSurface">
                        {isCreating ? "Створення нового замовлення" : `Замовлення #${formData.order_num}`}
                    </h2>
                    {!isCreating && (
                        <div className="flex items-center gap-4 mt-2">
                             {priority && priority.value !== 'none' && (
                                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${priority.bg} ${priority.color}`}>
                                    <AlertTriangle size={14} />
                                    <span>{priority.name}</span>
                                </div>
                            )}
                            <p className="text-onSurfaceVariant">{formData.manufacturer} {formData.model}</p>
                            <StatusPicker currentStatus={formData.status} onStatusChange={handleStatusChange} />
                        </div>
                    )}
                    {parentOrder && (
                        <p className="text-xs text-onSurfaceVariant mt-1">
                            Повторне звернення до замовлення <button onClick={() => onSelectOrder(parentOrder.id)} className="text-primary hover:underline">№{parentOrder.order_num}</button>
                        </p>
                    )}
                </div>
                <div className="flex flex-wrap items-center gap-2 justify-end">
                    {isEditing || isCreating ? (
                        <>
                            <ActionButton text="Скасувати" onClick={handleCancel} icon={X} variant="outlined" />
                            <ActionButton text={isCreating ? "Створити" : "Зберегти"} onClick={handleSave} icon={Save} variant="filled" />
                        </>
                    ) : (
                        <>
                            <ActionButton text="Повторне" icon={Repeat} onClick={() => createRepeatOrder(order.id)} variant="tonal" />
                            <ActionButton text="Редагувати" icon={Edit} onClick={() => { setActiveTab('details'); setIsEditing(true); }} variant="filled" />
                        </>
                    )}
                </div>
            </div>

            {!isCreating && (
                <div className="p-2 border-b border-outlineVariant">
                    <div className="flex gap-1 bg-surfaceContainerHigh p-1 rounded-2xl">
                        <TabButton id="details" icon={ClipboardList} label="Деталі" />
                        <TabButton id="finances" icon={DollarSign} label="Фінанси" />
                        <TabButton id="history" icon={History} label="Історія" />
                        <TabButton id="client" icon={User} label="Клієнт" count={clientHistory.length} />
                    </div>
                </div>
            )}
            <div className="flex-grow overflow-y-auto p-6 space-y-6">
                {renderContent()}
            </div>
            <datalist id="manufacturer-list">{manufacturersList.map(m => <option key={m} value={m} />)}</datalist>
            <datalist id="model-list">{modelsList.map(m => <option key={m} value={m} />)}</datalist>
        </div>
    );
};

export default OrderDetailsPanel;
