import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Edit, Package, Save, X } from 'lucide-react';
import ActionButton from './ActionButton';
import Loader from './Loader';
import { formatCurrency } from '../helpers';
import StyledInput from './StyledInput';

const DetailItem = ({ label, value, children }) => (
    <div className="flex-1">
      <p className="text-xs font-medium text-on-surface-variant uppercase tracking-wider">{label}</p>
      <div className="text-2xl font-bold text-on-surface mt-1">{children || value || 'Н/Д'}</div>
    </div>
);

const getInitialFormData = () => ({ name: '', partNumber: '', quantity: 1, price: 0.00 });

const InventoryDetailsPanel = ({ itemId, onSelectItem }) => {
    const { inventory, handleSaveInventoryItem, showToast } = useAppContext();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState(null);
    
    const isCreating = itemId === 'new';
    const item = useMemo(() => isCreating ? null : inventory?.find(i => i.id === itemId), [inventory, itemId, isCreating]);
    
    useEffect(() => {
        if (isCreating) {
            setFormData(getInitialFormData());
            setIsEditing(true);
        } else if (item) {
            setFormData(item);
            setIsEditing(false);
        }
    }, [item, isCreating, itemId]);

    if (!itemId && inventory && inventory.length > 0) {
        return (
            <div className="pane h-full flex flex-col items-center justify-center text-center text-on-surface-variant">
                <Package size={48} className="mb-4" />
                <h3 className="text-lg font-semibold">Виберіть позицію</h3>
                <p>Детальна інформація з'явиться тут.</p>
            </div>
        );
    }
    
    if ((!inventory || inventory.length === 0) && !isCreating) {
        return (
           <div className="pane h-full flex flex-col items-center justify-center text-center text-on-surface-variant">
               <Package size={48} className="mb-4" />
               <h3 className="text-lg font-semibold">Склад порожній</h3>
               <p>Натисніть "Нова позиція", щоб почати.</p>
           </div>
       );
   }

    if (!formData) return <Loader message="Завантаження..." />;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        if (!formData.name || !formData.partNumber) {
            showToast("Будь ласка, заповніть назву та артикул.", "error");
            return;
        }
        const success = await handleSaveInventoryItem(formData);
        if (success) {
            setIsEditing(false);
        }
    };

    const handleCancel = () => {
        if (isCreating) {
            onSelectItem(inventory[0]?.id || null);
        } else {
            setFormData(item);
            setIsEditing(false);
        }
    };

    return (
        <div className="pane h-full flex flex-col">
            <div className="p-4 border-b border-outline-variant flex justify-between items-center shrink-0">
                <div>
                    <h2 className="text-2xl font-bold text-on-surface">{isCreating ? "Нова позиція на складі" : formData.name}</h2>
                    {!isCreating && <p className="text-on-surface-variant">Артикул: {formData.partNumber}</p>}
                </div>
                <div className="flex items-center gap-2">
                    {isEditing || isCreating ? (
                        <>
                           <ActionButton text="Скасувати" onClick={handleCancel} icon={X} variant="outlined" />
                           <ActionButton text={isCreating ? "Створити" : "Зберегти"} onClick={handleSave} icon={Save} variant="filled" />
                        </>
                    ) : (
                        <ActionButton text="Редагувати" onClick={() => setIsEditing(true)} variant="filled" icon={Edit} />
                    )}
                </div>
            </div>
            <div className="flex-grow overflow-y-auto p-6">
                {isEditing || isCreating ? (
                    <div className="space-y-4 max-w-md">
                        <StyledInput label="Назва" name="name" value={formData.name || ''} onChange={handleChange} required />
                        <StyledInput label="Артикул" name="partNumber" value={formData.partNumber || ''} onChange={handleChange} required />
                        <StyledInput label="Кількість" name="quantity" type="number" value={formData.quantity || 0} onChange={handleChange} min="0" />
                        <StyledInput label="Ціна" name="price" type="number" value={formData.price || 0.00} onChange={handleChange} min="0" step="0.01" />
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-6">
                        <DetailItem label="Кількість" value={item.quantity} />
                        <DetailItem label="Ціна">{formatCurrency(item.price)}</DetailItem>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InventoryDetailsPanel;