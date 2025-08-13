// src/components/ClientDetailsPanel.js
import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Edit, User, Package, Hash, Save, X, DollarSign, History, PlusCircle, Phone, Mail, Trash2 } from 'lucide-react';
import ActionButton from './ActionButton';
import Loader from './Loader';
import { highlightText, formatCurrency, getStatusStyles } from '../helpers';
import StyledInput from './StyledInput';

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

const getInitialFormData = () => ({ name: '', phones: [''], email: '' });

const ClientDetailsPanel = ({ clientId, onSelectClient }) => {
    const { clients, orders, viewOrder, globalSearchTerm, handleSaveClient, showToast, statusColors, theme, createNewOrderForClient } = useAppContext();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState(null);
    const [activeTab, setActiveTab] = useState('info');
    
    const isCreating = clientId === 'new';
    const client = useMemo(() => isCreating ? null : clients?.find(c => c.id === clientId), [clients, clientId, isCreating]);
    
    useEffect(() => {
        if (isCreating) {
            setFormData(getInitialFormData());
            setIsEditing(true);
            setActiveTab('info');
        } else if (client) {
            setFormData({
                ...getInitialFormData(),
                ...client,
                phones: Array.isArray(client.phones) && client.phones.length > 0 ? client.phones : ['']
            });
            setIsEditing(false);
            setActiveTab('info');
        }
    }, [client, isCreating, clientId]);

    const clientHistory = useMemo(() => {
        if (!client || !orders) return [];
        return orders.filter(o => o.client === client.name || (Array.isArray(client.phones) && client.phones.includes(o.phone)));
    }, [client, orders]);

    const financialStats = useMemo(() => {
        if (!clientHistory || clientHistory.length === 0) {
            return { totalRevenue: 0, totalDebt: 0, orderCount: 0, avgCheck: 0 };
        }
        const completedOrders = clientHistory.filter(o => o.status === 'Видано');
        const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.cost || 0), 0);
        const totalDebt = clientHistory.filter(o => o.status === 'Готово до видачі').reduce((sum, o) => sum + (o.cost || 0), 0);
        
        return {
            totalRevenue,
            totalDebt,
            orderCount: clientHistory.length,
            avgCheck: completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0,
        };
    }, [clientHistory]);

    if (!clientId && clients && clients.length > 0) { return ( <div className="pane h-full flex flex-col items-center justify-center text-center text-onSurfaceVariant"> <User size={48} className="mb-4" /> <h3 className="text-lg font-semibold">Виберіть клієнта</h3> <p>Детальна інформація з'явиться тут.</p> </div> ); }
    if ((!clients || clients.length === 0) && !isCreating) { return ( <div className="pane h-full flex flex-col items-center justify-center text-center text-onSurfaceVariant"> <User size={48} className="mb-4" /> <h3 className="text-lg font-semibold">Список клієнтів порожній</h3> <p>Натисніть "Новий клієнт", щоб почати.</p> </div> ); }
    if (!formData) return <div className="pane h-full"><Loader message="Завантаження..." /></div>;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhoneChange = (index, value) => {
        const newPhones = [...(formData.phones || [])];
        newPhones[index] = value;
        setFormData(prev => ({ ...prev, phones: newPhones }));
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

    const handleSave = async () => {
        const finalData = {
            ...formData,
            phones: formData.phones ? formData.phones.map(p => p.trim()).filter(p => p) : []
        };

        if (!finalData.name || finalData.phones.length === 0) {
            showToast("Будь ласка, заповніть ім'я та хоча б один телефон.", "error");
            return;
        }
        const newClientId = await handleSaveClient(finalData);
        if (newClientId) {
            setIsEditing(false);
            if (isCreating) {
                onSelectClient(newClientId);
            }
        }
    };

    const handleCancel = () => {
        if (isCreating) {
            onSelectClient(clients[0]?.id || null);
        } else {
            setFormData({
                ...getInitialFormData(),
                ...client,
                phones: Array.isArray(client.phones) && client.phones.length > 0 ? client.phones : ['']
            });
            setIsEditing(false);
        }
    };

    const renderInfo = () => (
        isEditing ? (
            <DetailSection>
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-onSurface">Редагування контактної інформації</h3>
                    <StyledInput label="Ім'я / Назва компанії" name="name" value={formData.name} onChange={handleChange} required />
                    {formData.phones && formData.phones.map((phone, index) => (
                        <div key={index} className="flex items-end gap-2">
                            <StyledInput label={index === 0 ? "Телефон(и)" : ""} name={`phone-${index}`} value={phone} onChange={(e) => handlePhoneChange(index, e.target.value)} required={index === 0} />
                            {formData.phones.length > 1 && <ActionButton icon={Trash2} onClick={() => removePhoneField(index)} variant="tonal" className="!h-14 !w-14 !p-0 mb-0.5"/>}
                        </div>
                    ))}
                    <ActionButton icon={PlusCircle} text="Додати телефон" onClick={addPhoneField} variant="text" />
                    <StyledInput label="Email" name="email" value={formData.email || ''} onChange={handleChange} />
                </div>
            </DetailSection>
        ) : (
            <DetailSection>
                <div className="space-y-4 text-onSurfaceVariant">
                    <h3 className="text-lg font-semibold text-onSurface mb-3">Контактна інформація</h3>
                    <div className="flex items-center gap-3">
                        <Phone size={18} className="text-onSurfaceVariant" />
                        <div>
                            {(client.phones && client.phones.length > 0) ? client.phones.map((p, i) => <p key={i}>{p}</p>) : <p>Телефон не вказано</p>}
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Mail size={18} className="text-onSurfaceVariant" />
                        <p>{client.email || 'Email не вказано'}</p>
                    </div>
                </div>
            </DetailSection>
        )
    );
    
    const renderHistory = () => (
        <DetailSection>
            <h3 className="text-lg font-semibold text-onSurface mb-3">Історія замовлень ({clientHistory.length})</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
                {clientHistory.length > 0 ? clientHistory.map(order => {
                    const { textColor, backgroundColor } = getStatusStyles(order.status, statusColors, theme.mode);
                    return (
                        <div key={order.id} className="p-3 rounded-xl bg-surfaceContainerHigh cursor-pointer hover:bg-onSurface/10" onClick={() => viewOrder(order.id)}>
                            <div className="flex justify-between text-sm">
                                <span className="font-bold flex items-center gap-2 text-onSurface"><Hash size={14} />{highlightText(order.order_num, globalSearchTerm)}</span>
                                <span className="text-onSurfaceVariant">{order.created_at?.toLocaleDateString()}</span>
                            </div>
                            <p className="text-sm text-onSurfaceVariant truncate mt-1 flex items-center gap-2"><Package size={14} />{highlightText(`${order.manufacturer} ${order.model}`, globalSearchTerm)}</p>
                            <div className="mt-2 text-xs font-medium px-2 py-0.5 rounded-md inline-block" style={{ color: textColor, backgroundColor }}>
                                {order.status}
                            </div>
                        </div>
                    )
                }) : <p className="text-sm text-onSurfaceVariant">У цього клієнта ще немає замовлень.</p>}
            </div>
        </DetailSection>
    );

    const renderFinances = () => (
         <DetailSection>
            <h3 className="text-lg font-semibold text-onSurface mb-3">Зведена статистика</h3>
            <div className="grid grid-cols-2 gap-6">
                <DetailItem label="Всього замовлень" value={financialStats.orderCount} />
                <DetailItem label="Середній чек"><span className="text-green-500">{formatCurrency(financialStats.avgCheck)}</span></DetailItem>
                <DetailItem label="Загальний дохід"><span className="text-green-500">{formatCurrency(financialStats.totalRevenue)}</span></DetailItem>
                <DetailItem label="Поточний борг"><span className="text-yellow-500">{formatCurrency(financialStats.totalDebt)}</span></DetailItem>
            </div>
        </DetailSection>
    );

    const renderContent = () => {
        if (isCreating || (isEditing && activeTab === 'info')) {
            return renderInfo();
        }
        switch (activeTab) {
            case 'history': return renderHistory();
            case 'finances': return renderFinances();
            case 'info':
            default:
                return renderInfo();
        }
    }
    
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
                    <h2 className="text-2xl font-bold text-onSurface">{isCreating ? "Створення нового клієнта" : formData.name}</h2>
                    {!isCreating && formData && <p className="text-onSurfaceVariant">{Array.isArray(formData.phones) ? formData.phones.join(', ') : ''}</p>}
                </div>
                <div className="flex items-center gap-2">
                    {isEditing || isCreating ? (
                        <>
                           <ActionButton text="Скасувати" onClick={handleCancel} icon={X} variant="outlined" />
                           <ActionButton text={isCreating ? "Створити" : "Зберегти"} onClick={handleSave} icon={Save} variant="filled" />
                        </>
                    ) : (
                        <>
                            <ActionButton text="Нове замовлення" onClick={() => createNewOrderForClient(client.id)} icon={PlusCircle} variant="tonal" />
                            <ActionButton text="Редагувати" onClick={() => setIsEditing(true)} variant="filled" icon={Edit} />
                        </>
                    )}
                </div>
            </div>
            {!isCreating && (
                <div className="p-2 border-b border-outlineVariant">
                    <div className="flex gap-1 bg-surfaceContainerHigh p-1 rounded-2xl">
                        <TabButton id="info" icon={User} label="Інфо" />
                        <TabButton id="history" icon={History} label="Історія" count={clientHistory.length} />
                        <TabButton id="finances" icon={DollarSign} label="Фінанси" />
                    </div>
                </div>
            )}
            <div className="flex-grow overflow-y-auto p-6 space-y-6">
                {renderContent()}
            </div>
        </div>
    );
};

export default ClientDetailsPanel;
