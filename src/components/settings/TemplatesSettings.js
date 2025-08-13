// src/components/settings/TemplatesSettings.js
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useAppContext } from '../../context/AppContext';
import ActionButton from '../ActionButton';
import { Save, FileText, Edit, X, ChevronDown, RefreshCw } from 'lucide-react';
import * as defaultTemplates from '../../templates';

const templateNames = {
    acceptance: 'Акт прийому',
    completion: 'Акт виконаних робіт',
    warranty: 'Гарантійний талон',
    diagnostic: 'Акт діагностики',
};

const placeholders = [
    { 
        group: 'Профіль СЦ', 
        items: [
            { label: 'Назва СЦ', value: '{{profile.name}}' },
            { label: 'Адреса', value: '{{profile.address}}' },
            { label: 'Телефон', value: '{{profile.phone}}' }
        ] 
    },
    { 
        group: 'Замовлення', 
        items: [
            { label: 'Номер замовлення', value: '{{order.order_num}}' },
            { label: 'Ім\'я клієнта', value: '{{order.client}}' },
            { label: 'Телефон клієнта', value: '{{order.phone}}' },
            { label: 'Виробник', value: '{{order.manufacturer}}' },
            { label: 'Модель', value: '{{order.model}}' },
            { label: 'Серійний номер', value: '{{order.serial_number}}' },
            { label: 'Опис несправності', value: '{{order.issue_description}}' },
            { label: 'Стан пристрою', value: '{{order.device_condition}}' },
            { label: 'Результати діагностики', value: '{{order.diagnostic_results}}' },
            { label: 'Виконані роботи', value: '{{order.repair_actions}}' },
            { label: 'Список запчастин', value: '{{order.parts_list}}' }
        ] 
    },
    { 
        group: 'Фінанси', 
        items: [
            { label: 'Орієнтовна вартість', value: '{{order.estimated_cost}}' },
            { label: 'Вартість роботи', value: '{{order.labor_cost_formatted}}' },
            { label: 'Вартість запчастин', value: '{{order.parts_cost_formatted}}' },
            { label: 'Загальна вартість', value: '{{order.cost_formatted}}' }
        ] 
    },
    { 
        group: 'Дати та Гарантія', 
        items: [
            { label: 'Поточна дата', value: '{{current_date}}' },
            { label: 'Термін гарантії (днів)', value: '{{order.warranty_period}}' },
            { label: 'Дата закінчення гарантії', value: '{{warranty_end_date}}' }
        ] 
    },
];

// --- Новий компонент візуального редактора ---
const VisualTemplateEditor = ({ htmlContent, previewData, isEditing, onContentChange }) => {
    const editorRef = useRef(null);

    // Функція для оновлення стану батьківського компонента при зміні контенту
    const handleInput = useCallback((key, newHtml) => {
        onContentChange(key, newHtml);
    }, [onContentChange]);

    // Обробка HTML для відображення
    const processedHtml = useMemo(() => {
        let processed = htmlContent || '';
        
        // Замінюємо змінні на стилізовані, нередаговані елементи
        processed = processed.replace(/{{(.*?)}}/g, (match) => 
            `<span class="placeholder" contenteditable="false">${match}</span>`
        );

        // Робимо редаговані секції інтерактивними
        processed = processed.replace(/<!-- editable:(.*?) -->([\s\S]*?)<!-- \/editable -->/g, (match, key, content) => 
            `<div class="editable-section" data-key="${key.trim()}" contenteditable="${isEditing}">${content.trim()}</div>`
        );

        // Якщо не в режимі редагування, вставляємо дані для попереднього перегляду
        if (!isEditing) {
            for (const [key, value] of Object.entries(previewData)) {
                processed = processed.replace(new RegExp(key.replace(/\{/g, '{\\s*').replace(/\}/g, '\\s*}'), 'g'), String(value));
            }
        }

        return processed;
    }, [htmlContent, isEditing, previewData]);

    // Додаємо слухачів подій до редагованих блоків
    useEffect(() => {
        const editorNode = editorRef.current;
        if (!editorNode || !isEditing) return;

        const handleInputEvent = (event) => {
            const target = event.target;
            if (target.classList.contains('editable-section')) {
                const key = target.dataset.key;
                handleInput(key, target.innerHTML);
            }
        };

        editorNode.addEventListener('input', handleInputEvent);
        return () => {
            if (editorNode) {
                editorNode.removeEventListener('input', handleInputEvent);
            }
        };
    }, [isEditing, handleInput]);

    return (
        <>
            <style>{`
                .placeholder {
                    background-color: hsl(var(--color-primary) / 0.1);
                    color: hsl(var(--color-primary));
                    padding: 2px 4px;
                    border-radius: 4px;
                    font-family: monospace;
                    font-size: 0.9em;
                    cursor: default;
                }
                .editable-section {
                    outline: none;
                    padding: 4px;
                    margin: -4px;
                    border-radius: 4px;
                    transition: all 0.2s ease-in-out;
                }
                .editable-section[contenteditable="true"] {
                    outline: 2px dashed hsl(var(--color-primary) / 0.5);
                    background-color: hsl(var(--color-surface-200));
                    box-shadow: 0 0 0 4px hsl(var(--color-primary) / 0.1);
                }
                 .editable-section[contenteditable="true"]:focus {
                    background-color: hsl(var(--color-surface));
                 }
            `}</style>
            <div
                ref={editorRef}
                className="prose prose-sm max-w-none p-4 bg-white text-black rounded-md border border-outline h-full overflow-y-auto"
                dangerouslySetInnerHTML={{ __html: processedHtml }}
            />
        </>
    );
};


const PlaceholderGroup = ({ group, items, onCopy }) => {
    const [isOpen, setIsOpen] = useState(true);
    return (
        <div className="group/placeholder">
            <button onClick={() => setIsOpen(!isOpen)} className="font-bold text-text-secondary mb-1 mt-2 flex items-center justify-between w-full">
                <span>{group}</span>
                <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && items.map(item => (
                <p key={item.value} onClick={() => onCopy(item.value)} className="cursor-pointer text-text-tertiary hover:text-text-primary p-1 rounded hover:bg-surface text-xs flex justify-between items-center">
                    <span>{item.label}</span>
                    <span className="text-gray-500 font-mono opacity-0 group-hover/placeholder:opacity-100 transition-opacity">{item.value}</span>
                </p>
            ))}
        </div>
    );
};

const TemplatesSettings = () => {
    const { templates, handleSaveTemplate, showToast, orders, settings, handleConfirmAction } = useAppContext();
    const [activeTemplate, setActiveTemplate] = useState('acceptance');
    const [templateContent, setTemplateContent] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (templates && templates[activeTemplate]) {
            setTemplateContent(templates[activeTemplate]);
        } else {
            setTemplateContent('');
        }
        setIsEditing(false); // Скидаємо режим редагування при зміні шаблону
    }, [templates, activeTemplate]);

    const handleSave = () => {
        if (handleSaveTemplate) {
            handleSaveTemplate(activeTemplate, templateContent);
            setIsEditing(false);
        }
    };
    
    const copyPlaceholder = (placeholder) => {
        navigator.clipboard.writeText(placeholder);
        showToast(`Скопійовано! Тепер вставте це у шаблон.`, 'success');
    };

    const handleReset = () => {
        const templateKey = `${activeTemplate}Template`;
        const defaultContent = defaultTemplates[templateKey];
        if (defaultContent) {
            handleConfirmAction(
                `Скинути шаблон "${templateNames[activeTemplate]}" до стандартного? Ваші зміни буде втрачено.`,
                () => {
                    setTemplateContent(defaultContent);
                    showToast('Шаблон скинуто. Не забудьте зберегти зміни.', 'success');
                }
            );
        }
    };
    
    const handleContentChange = useCallback((key, newContent) => {
        setTemplateContent(currentContent => {
            return currentContent.replace(
                new RegExp(`(<!-- editable:${key} -->)([\\s\\S]*?)(<!-- /editable -->)`, 'g'),
                `$1\n${newContent}\n$3`
            );
        });
    }, []);

    const previewData = useMemo(() => {
        const fallback = {
            '{{profile.name}}': settings?.profile?.name || 'Ваш Сервісний Центр', 
            '{{profile.address}}': settings?.profile?.address || 'м. Київ, вул. Хрещатик, 1', 
            '{{profile.phone}}': settings?.profile?.phone || '+380 (44) 123-45-67',
            '{{order.order_num}}': '12345', 
            '{{current_date}}': new Date().toLocaleDateString('uk-UA'), 
            '{{order.client}}': 'Іванов Іван Іванович',
            '{{order.phone}}': '+380 (50) 987-65-43', 
            '{{order.manufacturer}}': 'Apple', 
            '{{order.model}}': 'iPhone 14 Pro',
            '{{order.serial_number}}': 'A1B2C3D4E5F6', 
            '{{order.device_condition}}': 'Подряпини на корпусі, захисне скло',
            '{{order.issue_description}}': 'Не вмикається, не реагує на зарядку', 
            '{{order.diagnostic_results}}': 'Несправність контролера живлення',
            '{{order.repair_actions}}': 'Заміна контролера живлення U2', 
            '{{order.parts_list}}': 'Контролер Tristar (1 шт.)',
            '{{order.estimated_cost}}': '2500,00 ₴', 
            '{{order.labor_cost_formatted}}': '1500,00 ₴', 
            '{{order.parts_cost_formatted}}': '1000,00 ₴',
            '{{order.cost_formatted}}': '2500,00 ₴', 
            '{{order.warranty_period}}': '90',
            '{{warranty_end_date}}': new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toLocaleDateString('uk-UA'),
        };
        if (orders && orders.length > 0) {
            const lastOrder = orders[0];
            fallback['{{order.order_num}}'] = lastOrder.order_num || '12345';
            fallback['{{order.client}}'] = lastOrder.client || 'Іванов Іван Іванович';
        }
        return fallback;
    }, [orders, settings]);

    return (
        <div className="flex h-full gap-6">
            <div className="w-1/4 max-w-[280px] flex flex-col shrink-0">
                <h2 className="text-xl font-semibold text-text-primary mb-4">Шаблони</h2>
                <div className="space-y-2">
                    {Object.entries(templateNames).map(([key, name]) => (
                        <button key={key} onClick={() => setActiveTemplate(key)} className={`w-full text-left p-3 rounded-lg transition-colors text-sm font-medium flex items-center ${activeTemplate === key ? 'bg-primary/10 text-primary' : 'text-text-secondary hover:bg-surface-200'}`}>
                            <FileText size={16} className="mr-3" /> {name}
                        </button>
                    ))}
                </div>
                <div className="mt-6 p-3 bg-surface-200 rounded-lg flex-grow flex flex-col">
                    <h4 className="font-semibold text-text-primary mb-2">Доступні змінні</h4>
                    <div className="overflow-y-auto flex-grow pr-2 group">
                        {placeholders.map(group => (
                            <PlaceholderGroup key={group.group} {...group} onCopy={copyPlaceholder} />
                        ))}
                    </div>
                </div>
            </div>
            <div className="flex-grow flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-text-primary">Редагування: {templateNames[activeTemplate]}</h3>
                    <div className="flex gap-2">
                        <ActionButton text="Скинути" icon={RefreshCw} onClick={handleReset} variant="secondary" />
                        {isEditing ? (
                            <>
                                <ActionButton text="Скасувати" icon={X} onClick={() => { setIsEditing(false); setTemplateContent(templates[activeTemplate]); }} variant="secondary" />
                                <ActionButton text="Зберегти" icon={Save} onClick={handleSave} variant="primary" />
                            </>
                        ) : (
                            <ActionButton text="Редагувати" icon={Edit} onClick={() => setIsEditing(true)} variant="primary" />
                        )}
                    </div>
                </div>
                <div className="flex-grow">
                   <VisualTemplateEditor 
                        htmlContent={templateContent}
                        previewData={previewData}
                        isEditing={isEditing}
                        onContentChange={handleContentChange}
                   />
                </div>
            </div>
        </div>
    );
};

export default TemplatesSettings;
