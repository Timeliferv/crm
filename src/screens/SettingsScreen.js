// src/screens/SettingsScreen.js
import React, { useState } from 'react';
import { User, Palette, FileText, Database, SlidersHorizontal, List } from 'lucide-react';

import ProfileSettings from '../components/settings/ProfileSettings';
import ReferenceSettings from '../components/settings/ReferenceSettings';
import DataManagementSettings from '../components/settings/DataManagementSettings';
import AppearanceSettings from '../components/settings/AppearanceSettings';
import TemplatesSettings from '../components/settings/TemplatesSettings';
import OrderDisplaySettings from '../components/settings/OrderDisplaySettings';

const settingsConfig = [
  {
    category: 'Загальні',
    items: [
      { id: 'profile', label: 'Профіль СЦ', icon: User, component: ProfileSettings },
      { id: 'appearance', label: 'Тема та кольори', icon: Palette, component: AppearanceSettings },
      { id: 'order-display', label: 'Вигляд списку', icon: List, component: OrderDisplaySettings },
    ],
  },
  {
    category: 'Робоча область',
    items: [
      { id: 'references', label: 'Довідники', icon: SlidersHorizontal, component: ReferenceSettings },
      { id: 'templates', label: 'Шаблони документів', icon: FileText, component: TemplatesSettings },
    ],
  },
  {
    category: 'Система та Дані',
    items: [
      { id: 'data', label: 'Керування даними', icon: Database, component: DataManagementSettings },
    ],
  },
];

const SettingsScreen = () => {
  const [activeTab, setActiveTab] = useState('profile');

  const ActiveComponent = settingsConfig
    .flatMap(cat => cat.items)
    .find(item => item.id === activeTab)?.component || ProfileSettings;

  const NavItem = ({ item }) => (
    <button
      onClick={() => setActiveTab(item.id)}
      className={`flex items-center w-full text-left p-2.5 rounded-lg transition-colors text-sm font-medium ${
        activeTab === item.id 
          ? 'bg-primary/10 text-primary' 
          : 'text-text-secondary hover:bg-surface-200 hover:text-text-primary'
      }`}
    >
      <item.icon size={16} className="mr-3 shrink-0" />
      {item.label}
    </button>
  );

  return (
    <div className="animate-fade-in flex h-full gap-6">
      <div className="w-1/4 max-w-[240px] shrink-0 pane p-4">
        <div className="space-y-4">
          {settingsConfig.map(category => (
            <div key={category.category}>
              <h2 className="px-2 mb-2 text-xs font-semibold uppercase text-text-tertiary tracking-wider">{category.category}</h2>
              <div className="space-y-1">
                {category.items.map(item => <NavItem key={item.id} item={item} />)}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex-grow overflow-y-auto pane p-6">
        <ActiveComponent />
      </div>
    </div>
  );
};

export default SettingsScreen;
