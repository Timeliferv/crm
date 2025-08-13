// src/components/settings/OrderDisplaySettings.js
import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import { allOrderColumns } from '../../constants';
import ActionButton from '../ActionButton';
import { Save, Eye, EyeOff } from 'lucide-react';

const OrderDisplaySettings = () => {
    const { settings, dataService, showToast } = useAppContext();
    
    // Ініціалізуємо стан на основі збережених налаштувань або дефолтних значень
    const [visibleFields, setVisibleFields] = useState(() => {
        const initialFields = {};
        allOrderColumns.forEach(col => {
            // Поля, які не можна приховати (номер, дата, статус)
            const isImmutable = ['order_num', 'created_at', 'status'].includes(col.key);
            initialFields[col.key] = {
                label: col.label,
                visible: settings?.orderListFields?.[col.key]?.visible ?? col.defaultVisible,
                immutable: isImmutable,
            };
        });
        return initialFields;
    });

    const handleToggle = (key) => {
        if (visibleFields[key].immutable) return; // Забороняємо змінювати ключові поля
        setVisibleFields(prev => ({
            ...prev,
            [key]: { ...prev[key], visible: !prev[key].visible }
        }));
    };

    const handleSave = async () => {
        if (dataService) {
            await dataService.saveSettings({ orderListFields: visibleFields });
            showToast('Налаштування вигляду списку збережено!', 'success');
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-semibold text-text-primary">Налаштування списку замовлень</h2>
                    <p className="text-text-secondary mt-1">Виберіть, які поля відображати на картці замовлення.</p>
                </div>
                <ActionButton text="Зберегти" icon={Save} onClick={handleSave} variant="primary" />
            </div>

            <div className="space-y-3">
                {Object.entries(visibleFields).map(([key, field]) => (
                    <div 
                        key={key}
                        onClick={() => handleToggle(key)}
                        className={`flex items-center justify-between p-3 rounded-lg transition-colors ${field.immutable ? 'opacity-60 cursor-not-allowed bg-surface-200' : 'cursor-pointer hover:bg-surface-200'}`}
                    >
                        <span className="font-medium text-text-primary">{field.label}</span>
                        <div className="flex items-center gap-2 text-sm">
                            {field.visible ? (
                                <>
                                    <Eye size={16} className="text-success" />
                                    <span className="text-text-secondary">Видно</span>
                                </>
                            ) : (
                                <>
                                    <EyeOff size={16} className="text-danger" />
                                    <span className="text-text-secondary">Приховано</span>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
             <p className="text-xs text-text-tertiary mt-4">* Номер, дата та статус замовлення є обов'язковими і не можуть бути приховані.</p>
        </div>
    );
};

export default OrderDisplaySettings;
