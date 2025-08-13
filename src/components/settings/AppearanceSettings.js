// src/components/settings/AppearanceSettings.js
import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { orderStatuses } from '../../constants';
import ActionButton from '../ActionButton';
import { Save, Sun, Moon, Check, Info, RotateCcw } from 'lucide-react';
import { hexToHsl, hslToHex } from '../../helpers';
import { generatePalette, getPredefinedColors, applyPaletteToDOM } from '../../utils/themeUtils';

// Компонент для попереднього перегляду теми
const ThemePreview = ({ palette }) => {
    const previewStyle = {
        '--p-color-primary': `hsl(${palette.primary})`,
        '--p-color-onPrimary': `hsl(${palette.onPrimary})`,
        '--p-color-primaryContainer': `hsl(${palette.primaryContainer})`,
        '--p-color-onPrimaryContainer': `hsl(${palette.onPrimaryContainer})`,
        '--p-color-surface': `hsl(${palette.surface})`,
        '--p-color-onSurface': `hsl(${palette.onSurface})`,
        '--p-color-surfaceVariant': `hsl(${palette.surfaceVariant})`,
        '--p-color-onSurfaceVariant': `hsl(${palette.onSurfaceVariant})`,
        '--p-color-outline': `hsl(${palette.outline})`,
    };

    return (
        <div style={previewStyle}>
            <div className="p-6 rounded-3xl bg-[var(--p-color-surface)] border border-[var(--p-color-outline)]">
                <h4 className="font-bold text-lg text-[var(--p-color-onSurface)] mb-1">Заголовок картки</h4>
                <p className="text-sm text-[var(--p-color-onSurfaceVariant)] mb-4">
                    Це приклад того, як виглядатиме ваш інтерфейс.
                </p>
                <div className="flex gap-2">
                    <button className="flex-1 h-10 rounded-full text-sm font-medium bg-[var(--p-color-primaryContainer)] text-[var(--p-color-onPrimaryContainer)]">
                        Додаткова
                    </button>
                    <button className="flex-1 h-10 rounded-full text-sm font-medium bg-[var(--p-color-primary)] text-[var(--p-color-onPrimary)]">
                        Основна
                    </button>
                </div>
            </div>
        </div>
    );
};


const AppearanceSettings = () => {
    const { theme, setTheme, statusColors, dataService, showToast } = useAppContext();
    
    // Локальний стан для попереднього перегляду
    const [previewTheme, setPreviewTheme] = useState(theme);
    const [previewStatusColors, setPreviewStatusColors] = useState(statusColors);

    // Застосовуємо зміни теми в реальному часі для попереднього перегляду
    useEffect(() => {
        applyPaletteToDOM(previewTheme.palette);
        document.documentElement.className = previewTheme.mode;

        // Повертаємо збережену тему при виході з компонента
        return () => {
            applyPaletteToDOM(theme.palette);
            document.documentElement.className = theme.mode;
        };
    }, [previewTheme, theme]);

    const handleModeChange = (mode) => {
        setPreviewTheme(prev => ({
            ...prev,
            mode,
            palette: generatePalette(prev.palette.primary, mode)
        }));
    };

    const handlePrimaryColorChange = (hslString) => {
        setPreviewTheme(prev => ({
            ...prev,
            palette: generatePalette(hslString, prev.mode)
        }));
    };
    
    const handleStatusColorChange = (status, newColorHex) => {
        const newColorHsl = hexToHsl(newColorHex);
        const [h, s] = parseHsl(newColorHsl);
        const mode = previewTheme.mode;
        
        setPreviewStatusColors(prev => ({
            ...prev,
            [mode]: {
                ...prev[mode],
                [status]: { 
                    textColor: `${h} ${s}% ${mode === 'dark' ? '80' : '30'}%`,
                    bgColor: `${h} ${s}% ${mode === 'dark' ? '30' : '90'}%`,
                    bgOpacity: mode === 'dark' ? 0.15 : 0.5,
                }
            }
        }));
    };
    
    const handleSave = async () => {
        if (dataService) {
            setTheme(previewTheme); // Зберігаємо нову тему в основний стан
            await dataService.saveSettings({ theme: previewTheme, statusColors: previewStatusColors });
            showToast('Налаштування вигляду збережено!', 'success');
        }
    };
    
    const handleReset = () => {
        setPreviewTheme(theme);
        setPreviewStatusColors(statusColors);
        showToast('Зміни скасовано.', 'success');
    };

    const parseHsl = (hslString) => {
        if (!hslString) return [0,0,0];
        return hslString.match(/\d+(\.\d+)?/g).map(Number);
    };

    const predefinedColors = useMemo(() => getPredefinedColors(), []);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-onSurface">Тема та кольори</h2>
                <div className="flex gap-2">
                    <ActionButton text="Скасувати" icon={RotateCcw} onClick={handleReset} variant="outlined" />
                    <ActionButton text="Зберегти" icon={Save} onClick={handleSave} variant="filled" />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div>
                        <h3 className="font-medium text-onSurface mb-2">Режим</h3>
                        <div className="flex gap-2 rounded-full bg-surfaceContainer p-1">
                            <button onClick={() => handleModeChange('light')} className={`flex-1 flex justify-center items-center gap-2 p-2 rounded-full text-sm transition-colors ${previewTheme.mode === 'light' ? 'bg-secondaryContainer text-onSecondaryContainer shadow-sm' : 'text-onSurfaceVariant'}`}><Sun size={16}/> Світла</button>
                            <button onClick={() => handleModeChange('dark')} className={`flex-1 flex justify-center items-center gap-2 p-2 rounded-full text-sm transition-colors ${previewTheme.mode === 'dark' ? 'bg-secondaryContainer text-onSecondaryContainer shadow-sm' : 'text-onSurfaceVariant'}`}><Moon size={16}/> Темна</button>
                        </div>
                    </div>
                    <div>
                        <h3 className="font-medium text-onSurface mb-2">Основний колір</h3>
                        <div className="grid grid-cols-4 gap-3">
                            {predefinedColors.map(color => (
                                <button key={color.name} onClick={() => handlePrimaryColorChange(color.value)} className="h-12 w-full rounded-2xl transition-transform hover:scale-105 flex items-center justify-center" style={{ backgroundColor: `hsl(${color.value})` }}>
                                    {previewTheme.palette.primary === generatePalette(color.value, previewTheme.mode).primary && <Check className="text-white" />}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="p-4 bg-tertiaryContainer text-onTertiaryContainer rounded-2xl flex items-start gap-3">
                        <Info size={20} className="mt-0.5 flex-shrink-0" />
                        <p className="text-sm">Система автоматично генерує всю палітру на основі обраного вами основного кольору для гармонійного вигляду.</p>
                    </div>
                </div>
                
                <div>
                    <h3 className="font-medium text-onSurface mb-2">Кольори статусів</h3>
                    <div className="space-y-2">
                        {orderStatuses.map(status => {
                            const colorValue = previewStatusColors?.[previewTheme.mode]?.[status]?.textColor;
                            return (
                                <div key={status} className="flex items-center justify-between p-2 rounded-lg hover:bg-surfaceContainer">
                                    <span className="text-sm text-onSurfaceVariant">{status}</span>
                                    <input 
                                        type="color" 
                                        value={hslToHex(colorValue)}
                                        onChange={(e) => handleStatusColorChange(status, e.target.value)}
                                        className="w-8 h-8 p-0 border-none bg-transparent rounded-md cursor-pointer"
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AppearanceSettings;
