import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import ActionButton from '../ActionButton';
import StyledInput from '../StyledInput';
import { Save, Plus, Trash2 } from 'lucide-react';

const TABS = [
  { id: 'devices', title: 'Пристрої' },
  { id: 'issue_description', title: 'Несправності' },
];

const ReferenceSettings = () => {
    const { predefinedValues, dataService, showToast, handleConfirmAction } = useAppContext();
    
    const [activeTab, setActiveTab] = useState('devices');
    
    // State for devices (manufacturer -> models)
    const [devices, setDevices] = useState({});
    const [selectedManufacturer, setSelectedManufacturer] = useState(null);
    const [newManufacturer, setNewManufacturer] = useState('');
    const [newModel, setNewModel] = useState('');

    // State for issues
    const [issuesContent, setIssuesContent] = useState('');

    useEffect(() => {
        if (predefinedValues) {
            const initialDevices = predefinedValues.devices || {};
            setDevices(initialDevices);
            
            const manufacturers = Object.keys(initialDevices);
            if (manufacturers.length > 0 && !selectedManufacturer) {
                setSelectedManufacturer(manufacturers[0]);
            } else if (manufacturers.length === 0) {
                setSelectedManufacturer(null);
            }

            setIssuesContent((predefinedValues.issue_description || []).join('\n'));
        }
    }, [predefinedValues]);

    useEffect(() => {
        // If the selected manufacturer is deleted, select the first one in the list
        const manufacturers = Object.keys(devices);
        if (selectedManufacturer && !manufacturers.includes(selectedManufacturer)) {
            setSelectedManufacturer(manufacturers[0] || null);
        }
    }, [devices, selectedManufacturer]);

    const handleSelectManufacturer = (manufacturer) => {
        setSelectedManufacturer(manufacturer);
        setNewModel('');
    };

    const handleAddManufacturer = () => {
        if (newManufacturer && !devices[newManufacturer]) {
            const newDevices = { ...devices, [newManufacturer]: [] };
            setDevices(newDevices);
            setSelectedManufacturer(newManufacturer);
            setNewManufacturer('');
        }
    };

    const handleDeleteManufacturer = (manufacturer) => {
        handleConfirmAction(`Ви впевнені, що хочете видалити виробника "${manufacturer}" та всі пов'язані моделі?`, () => {
            const { [manufacturer]: _, ...remainingDevices } = devices;
            setDevices(remainingDevices);
        });
    };

    const handleAddModel = () => {
        if (newModel && selectedManufacturer && !devices[selectedManufacturer].includes(newModel)) {
            const updatedModels = [...devices[selectedManufacturer], newModel].sort();
            const newDevices = { ...devices, [selectedManufacturer]: updatedModels };
            setDevices(newDevices);
            setNewModel('');
        }
    };

    const handleDeleteModel = (modelToDelete) => {
        const updatedModels = devices[selectedManufacturer].filter(model => model !== modelToDelete);
        const newDevices = { ...devices, [selectedManufacturer]: updatedModels };
        setDevices(newDevices);
    };

    const handleSave = async () => {
        if (!dataService) return;

        // Save devices
        await dataService.updatePredefinedValues('devices', devices);

        // Save issues
        const issuesValues = issuesContent
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0);
        const uniqueIssues = [...new Set(issuesValues)];
        await dataService.updatePredefinedValues('issue_description', uniqueIssues);

        showToast('Довідники успішно оновлено!', 'success');
    };

    const manufacturers = Object.keys(devices).sort();

    return (
        <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-semibold text-text-primary">Керування Довідниками</h2>
                    <p className="text-text-secondary mt-1">Редагуйте ієрархічні списки для автодоповнення.</p>
                </div>
                <ActionButton text="Зберегти всі зміни" icon={Save} onClick={handleSave} variant="primary" />
            </div>

            <div className="flex border-b border-outline-variant mb-4">
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-2 text-sm font-semibold transition-colors ${
                            activeTab === tab.id
                                ? 'border-b-2 border-primary text-primary'
                                : 'text-text-secondary hover:text-text-primary'
                        }`}
                    >
                        {tab.title}
                    </button>
                ))}
            </div>

            <div className="flex-grow overflow-y-auto">
                {activeTab === 'devices' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                        {/* Manufacturers Column */}
                        <div className="pane p-4 flex flex-col">
                            <h3 className="text-lg font-semibold text-text-primary mb-4">Виробники</h3>
                            <div className="flex gap-2 mb-4">
                                <StyledInput 
                                    value={newManufacturer}
                                    onChange={(e) => setNewManufacturer(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleAddManufacturer()}
                                    placeholder="Новий виробник..."
                                />
                                <ActionButton icon={Plus} onClick={handleAddManufacturer} variant="secondary" />
                            </div>
                            <div className="flex-grow overflow-y-auto space-y-1 pr-2">
                                {manufacturers.map(m => (
                                    <div key={m} onClick={() => handleSelectManufacturer(m)}
                                        className={`flex justify-between items-center p-2 rounded-md cursor-pointer transition-colors ${selectedManufacturer === m ? 'bg-primary/10 text-primary' : 'hover:bg-surface-200'}`}>
                                        <span className="font-medium">{m}</span>
                                        <button onClick={(e) => { e.stopPropagation(); handleDeleteManufacturer(m); }} className="text-danger opacity-50 hover:opacity-100">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Models Column */}
                        <div className="pane p-4 flex flex-col">
                            {selectedManufacturer ? (
                                <>
                                    <h3 className="text-lg font-semibold text-text-primary mb-4">Моделі для "{selectedManufacturer}"</h3>
                                    <div className="flex gap-2 mb-4">
                                        <StyledInput 
                                            value={newModel}
                                            onChange={(e) => setNewModel(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && handleAddModel()}
                                            placeholder="Нова модель..."
                                        />
                                        <ActionButton icon={Plus} onClick={handleAddModel} variant="secondary" />
                                    </div>
                                    <div className="flex-grow overflow-y-auto space-y-1 pr-2">
                                        {(devices[selectedManufacturer] || []).map(model => (
                                            <div key={model} className="flex justify-between items-center p-2 rounded-md bg-surface-200">
                                                <span>{model}</span>
                                                <button onClick={() => handleDeleteModel(model)} className="text-danger opacity-50 hover:opacity-100">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div className="flex items-center justify-center h-full text-text-secondary">
                                    <p>Виберіть виробника, щоб переглянути моделі.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'issue_description' && (
                    <div className="flex-grow flex flex-col">
                        <textarea
                            value={issuesContent}
                            onChange={(e) => setIssuesContent(e.target.value)}
                            className="input-base w-full flex-grow !h-auto p-4 font-mono text-sm resize-none"
                            placeholder="Введіть кожну несправність з нового рядка..."
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReferenceSettings;
