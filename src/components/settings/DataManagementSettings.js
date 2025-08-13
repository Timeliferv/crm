// src/components/settings/DataManagementSettings.js
import React, { useState, useEffect } from 'react';
import { Trash2, Upload, Download, History, AlertTriangle } from 'lucide-react';
import ActionButton from '../ActionButton';
import { useAppContext } from '../../context/AppContext';
import StyledSelect from '../StyledSelect';

const DataManagementSettings = () => {
    const { isOnline, handleExportData, handleImportData, handleConfirmAction, dataService, showToast } = useAppContext();
    const [backups, setBackups] = useState([]);
    const [selectedBackup, setSelectedBackup] = useState('');

    useEffect(() => {
        const fetchBackups = async () => {
            if (window.electronAPI && typeof window.electronAPI.listBackups === 'function') {
                const backupFiles = await window.electronAPI.listBackups();
                setBackups(backupFiles);
                if (backupFiles.length > 0) {
                    setSelectedBackup(backupFiles[0].name);
                }
            }
        };
        fetchBackups();
    }, []);

    const onImportClick = async () => {
        if (!isOnline) {
            showToast('Імпорт неможливий в офлайн-режимі.', 'error');
            return;
        }
        try {
            const fileContent = await window.electronAPI.openFile();
            if (fileContent) {
                handleImportData(fileContent);
            }
        } catch (error) {
            console.error('File open error:', error);
            showToast('Не вдалося прочитати файл.', 'error');
        }
    };

    const handleRestore = () => {
        if (!selectedBackup) {
            showToast('Будь ласка, виберіть резервну копію для відновлення.', 'error');
            return;
        }

        const date = new Date(backups.find(b => b.name === selectedBackup)?.createdAt).toLocaleString('uk-UA');

        handleConfirmAction(
            `Ви впевнені, що хочете відновити дані до стану на ${date}? Всі поточні незбережені дані буде втрачено. Програма перезапуститься.`,
            async () => {
                showToast('Починаю процес відновлення...', 'success');
                if (window.electronAPI && typeof window.electronAPI.restoreBackup === 'function') {
                    const result = await window.electronAPI.restoreBackup(selectedBackup);
                    if (!result.success) {
                        showToast(`Помилка відновлення: ${result.error}`, 'error');
                    }
                }
            }
        );
    };

    // НОВА ФУНКЦІЯ
    const handleFullReset = () => {
        handleConfirmAction(
            "Ця дія видалить ВСІ ДАНІ як локально, так і в хмарі. Це неможливо буде скасувати. Ви абсолютно впевнені?",
            () => {
                if (dataService && dataService.fullReset) {
                    dataService.fullReset();
                }
            }
        );
    };

    return (
        <div>
            <h2 className="text-xl font-semibold text-text-primary">Керування даними</h2>
            <p className="text-text-secondary mt-1">Імпорт, експорт та відновлення даних.</p>
            
            <div className="mt-6 space-y-6">
                <div className="p-4 border border-outline-variant rounded-lg">
                    <h3 className="font-semibold text-text-primary">Резервне копіювання та імпорт</h3>
                    <p className="text-text-secondary text-sm mt-2">Збережіть (експорт) або завантажте (імпорт) копію всіх даних. Імпорт повністю перезапише поточні дані.</p>
                    <div className="flex space-x-4 mt-4">
                        <ActionButton text="Імпорт" icon={Upload} variant="secondary" onClick={onImportClick} disabled={!isOnline} />
                        <ActionButton text="Експорт" icon={Download} variant="secondary" onClick={handleExportData} disabled={!isOnline} />
                    </div>
                </div>

                <div className="p-4 border border-outline-variant rounded-lg">
                    <h3 className="font-semibold text-text-primary flex items-center gap-2"><History size={16} /> Відновлення з локальної копії</h3>
                    <p className="text-text-secondary text-sm mt-2">Програма автоматично створює резервну копію раз на день. Ви можете відновити дані до одного з останніх 7 збережень.</p>
                    <div className="flex items-end space-x-4 mt-4">
                        <StyledSelect 
                            label="Виберіть дату відновлення"
                            value={selectedBackup}
                            onChange={(e) => setSelectedBackup(e.target.value)}
                            className="flex-grow"
                        >
                            {backups.length > 0 ? (
                                backups.map(backup => (
                                    <option key={backup.name} value={backup.name}>
                                        {new Date(backup.createdAt).toLocaleString('uk-UA')}
                                    </option>
                                ))
                            ) : (
                                <option disabled>Резервних копій не знайдено</option>
                            )}
                        </StyledSelect>
                        <ActionButton text="Відновити" onClick={handleRestore} variant="secondary" disabled={backups.length === 0} />
                    </div>
                </div>

                <div className="p-4 border border-danger/50 bg-danger/10 rounded-lg">
                    <h3 className="font-semibold text-danger flex items-center gap-2"><AlertTriangle size={16} />Небезпечна зона</h3>
                    <p className="text-danger/80 text-sm mt-2">Ця дія є незворотною. Вона видалить абсолютно всі дані з локальної бази та хмарного сховища.</p>
                    <div className="mt-4">
                         <ActionButton text="Повне скидання даних" variant="danger" onClick={handleFullReset} disabled={!isOnline} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DataManagementSettings;
