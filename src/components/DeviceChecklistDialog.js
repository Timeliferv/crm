// src/components/DeviceChecklistDialog.js
import React, { useState } from 'react';
import ActionButton from './ActionButton';
import { X, Save } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import Modal from './Modal';

const DeviceChecklistDialog = ({ title, initialChecks, orderId, checkType }) => {
  const { closeDialog, dataService, showToast } = useAppContext();

  if (!orderId || !checkType) return null; 

  const checklistItems = [
    "Заряджання", "Wi-Fi", "Bluetooth", "Кнопки", "Динаміки", "Мікрофони",
    "Вібро", "Основна камера", "Фронтальна камера", "Сканер відбитка",
    "Face ID", "Дисплей", "Сенсор", "Роз'єм зарядки",
    "Роз'єм навушників", "Датчик наближення", "Датчик освітлення"
  ];

  const [checks, setChecks] = useState(() => {
    const initial = initialChecks || {};
    const newChecks = {};
    checklistItems.forEach(item => {
      newChecks[item] = initial[item] !== undefined ? initial[item] : true;
    });
    return { ...newChecks, notes: initial.notes || '' };
  });

  const handleToggle = (item) => setChecks(prev => ({ ...prev, [item]: !prev[item] }));
  const handleNotesChange = (e) => setChecks(prev => ({ ...prev, notes: e.target.value }));

  const handleSave = async () => {
    const success = await dataService.updateOrder(orderId, { [checkType]: checks });
    if (success) {
      showToast('Чек-ліст збережено!', 'success');
      closeDialog('deviceChecklist');
    } else {
      showToast('Помилка збереження чек-ліста.', 'error');
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={() => closeDialog('deviceChecklist')}
      title={title}
      size="max-w-2xl"
      footer={
        <div className="flex justify-end gap-2">
          <ActionButton text="Скасувати" onClick={() => closeDialog('deviceChecklist')} variant="secondary" />
          <ActionButton text="Зберегти" onClick={handleSave} icon={Save} variant="primary" />
        </div>
      }
    >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            {checklistItems.map(item => (
              <div key={item} className="flex items-center justify-between p-2 rounded-lg hover:bg-surfaceVariant">
                <span className="text-onSurfaceVariant flex-grow pr-4">{item}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={checks[item]} onChange={() => handleToggle(item)} />
                  <div className="w-11 h-6 bg-outline rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-outlineVariant">
            <label className="flex flex-col text-sm font-medium text-onSurfaceVariant mb-1">
              Примітки до перевірки:
              <textarea
                value={checks.notes}
                onChange={handleNotesChange}
                placeholder="Додаткові примітки..."
                rows="3"
                className="mt-1 input-base"
              ></textarea>
            </label>
          </div>
        </div>
    </Modal>
  );
};

export default DeviceChecklistDialog;
