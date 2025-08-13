// src/components/TopBar.js
import React, { useState, useMemo } from 'react';
import { Bell } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import StyledInput from './StyledInput';
import NotificationsPanel from './NotificationsPanel';

const screenTitles = {
  dashboard: "Дашборд",
  orders: "Замовлення",
  clients: "Клієнти",
  inventory: "Склад",
  stats: "Статистика",
  logs: "Журнал",
  settings: "Налаштування",
};

const TopBar = () => {
  const {
    activeScreen,
    globalSearchTerm,
    setGlobalSearchTerm,
    notifications,
    user,
    logout,
  } = useAppContext();
  
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const currentTitle = useMemo(() => screenTitles[activeScreen] || 'Dashboard', [activeScreen]);

  return (
    <header className="flex items-center justify-between h-20 shrink-0 px-6 bg-background border-b border-outlineVariant">
        {/* Заголовок поточного екрана */}
        <h1 className="text-2xl font-bold text-onSurface">{currentTitle}</h1>

        <div className="flex items-center space-x-4">
            <StyledInput 
                type="text" 
                placeholder="Глобальний пошук..." 
                value={globalSearchTerm}
                onChange={(e) => setGlobalSearchTerm(e.target.value)}
                onClear={() => setGlobalSearchTerm('')}
                className="w-64"
            />
            <div className="relative">
                <button 
                    className="btn btn-tonal !rounded-full !h-10 !w-10 !p-0" 
                    onClick={() => setIsNotificationsOpen(prev => !prev)}
                    title="Сповіщення"
                >
                    <Bell size={20} />
                    {notifications && notifications.length > 0 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-error text-onError text-xs font-bold rounded-full flex items-center justify-center border-2 border-background">
                            {notifications.length}
                        </span>
                    )}
                </button>
                {isNotificationsOpen && <NotificationsPanel onClose={() => setIsNotificationsOpen(false)} />}
            </div>
             <div 
                className="w-10 h-10 rounded-full bg-primaryContainer flex items-center justify-center font-bold text-onPrimaryContainer cursor-pointer" 
                onClick={logout} 
                title="Вийти"
            >
                {user?.email?.charAt(0).toUpperCase() || 'A'}
            </div>
        </div>
    </header>
  );
};

export default TopBar;
