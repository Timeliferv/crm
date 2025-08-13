// src/components/ThemeCustomizer.js
import React, { useState, useEffect, useMemo } from 'react';
import { Sun, Moon, Check, Palette, Info } from 'lucide-react';
import { generatePalette, getPredefinedColors, applyPaletteToDOM } from '../utils/themeUtils';

// Компонент для попереднього перегляду теми
const ThemePreview = ({ palette }) => {
    const previewStyle = {
        '--color-primary': `hsl(${palette.primary})`,
        '--color-background-primary': `hsl(${palette.background.primary})`,
        '--color-background-secondary': `hsl(${palette.background.secondary})`,
        '--color-text-primary': `hsl(${palette.text.primary})`,
        '--color-text-secondary': `hsl(${palette.text.secondary})`,
        '--color-border': `hsl(${palette.border})`,
    };

    return (
        <div style={previewStyle} className="p-6 rounded-xl border" data-theme-preview>
            <div className="bg-[var(--color-background-primary)] p-6 rounded-xl border-[1px] border-[var(--color-border)]">
                <h4 className="font-bold text-lg text-[var(--color-text-primary)] mb-1">Заголовок картки</h4>
                <p className="text-sm text-[var(--color-text-secondary)] mb-4">
                    Це приклад того, як виглядатиме ваш інтерфейс.
                </p>
                <button className="w-full px-4 py-2 rounded-lg text-white font-semibold bg-[var(--color-primary)]">
                    Основна кнопка
                </button>
            </div>
        </div>
    );
};


const ThemeCustomizer = ({ currentTheme, onThemeChange, onSave }) => {
    const [mode, setMode] = useState(currentTheme.mode || 'dark');
    const [primaryColor, setPrimaryColor] = useState(currentTheme.palette.primary || '221 83% 53%');
    
    const predefinedColors = useMemo(() => getPredefinedColors(), []);

    // Генеруємо палітру при зміні налаштувань
    const generatedPalette = useMemo(() => generatePalette(primaryColor, mode), [primaryColor, mode]);

    // Ефект для тимчасового застосування палітри для live-preview
    useEffect(() => {
        // Створюємо тимчасову палітру для всього додатку, щоб бачити зміни в реальному часі
        const livePalette = generatePalette(primaryColor, mode);
        applyPaletteToDOM(livePalette);
        
        // Повертаємо оригінальну тему при розмонтуванні компонента, якщо не зберегли
        return () => {
            applyPaletteToDOM(currentTheme.palette);
        };
    }, [primaryColor, mode, currentTheme.palette]);


    const handleSave = () => {
        const newTheme = {
            mode,
            palette: generatedPalette
        };
        onThemeChange(newTheme); // Оновлюємо стан в App.js
        onSave(newTheme); // Зберігаємо в Firestore
    };

    const handleCancel = () => {
        // Відновлюємо початкові значення
        setMode(currentTheme.mode);
        setPrimaryColor(currentTheme.palette.primary);
        applyPaletteToDOM(currentTheme.palette); // Повертаємо візуально стару тему
    };

    return (
        <div className="p-4 md:p-6 bg-background-secondary rounded-lg">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Ліва колонка: Налаштування */}
                <div>
                    <h3 className="text-xl font-bold text-text-primary mb-6">Налаштування теми</h3>

                    {/* Вибір режиму */}
                    <div className="mb-8">
                        <label className="block text-sm font-medium text-text-secondary mb-2">Режим</label>
                        <div className="flex items-center gap-2 rounded-lg bg-background-tertiary p-1">
                            <button
                                onClick={() => setMode('light')}
                                className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${mode === 'light' ? 'bg-background-primary text-text-primary shadow' : 'text-text-secondary hover:bg-background-tertiary'}`}
                            >
                                <Sun size={18} /> Світлий
                            </button>
                            <button
                                onClick={() => setMode('dark')}
                                className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${mode === 'dark' ? 'bg-background-primary text-text-primary shadow' : 'text-text-secondary hover:bg-background-tertiary'}`}
                            >
                                <Moon size={18} /> Темний
                            </button>
                        </div>
                    </div>

                    {/* Вибір основного кольору */}
                    <div className="mb-8">
                        <label className="block text-sm font-medium text-text-secondary mb-3">Основний колір</label>
                        <div className="flex flex-wrap gap-3">
                            {predefinedColors.map(color => (
                                <button
                                    key={color.name}
                                    title={color.name}
                                    onClick={() => setPrimaryColor(color.value)}
                                    className="w-10 h-10 rounded-full flex items-center justify-center transition-transform duration-200 transform hover:scale-110"
                                    style={{ backgroundColor: `hsl(${color.value})` }}
                                >
                                    {primaryColor === color.value && <Check size={20} className="text-white" />}
                                </button>
                            ))}
                        </div>
                    </div>

                     <div className="bg-primary/10 text-primary p-4 rounded-lg flex items-start gap-3">
                        <Info size={20} className="mt-0.5 flex-shrink-0" />
                        <p className="text-sm">
                           Система автоматично генерує всю палітру кольорів на основі обраного вами основного кольору для забезпечення гармонійного вигляду.
                        </p>
                    </div>
                </div>

                {/* Права колонка: Попередній перегляд */}
                <div className="space-y-6">
                     <h3 className="text-xl font-bold text-text-primary mb-6">Попередній перегляд</h3>
                    <ThemePreview palette={generatedPalette} />
                </div>
            </div>

            {/* Кнопки дій */}
            <div className="mt-10 pt-6 border-t border-border-color flex justify-end gap-3">
                <button
                    onClick={handleCancel}
                    className="px-5 py-2 rounded-lg text-sm font-semibold bg-background-tertiary text-text-secondary hover:opacity-80"
                >
                    Скасувати
                </button>
                <button
                    onClick={handleSave}
                    className="px-5 py-2 rounded-lg text-sm font-semibold bg-primary text-white hover:opacity-90"
                >
                    Зберегти зміни
                </button>
            </div>
        </div>
    );
};

export default ThemeCustomizer;
