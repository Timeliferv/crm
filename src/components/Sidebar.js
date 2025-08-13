// src/components/Sidebar.js
import React from 'react';
import { LayoutDashboard, ClipboardList, Users, BarChart, Settings, Sun, Moon, Package, ChevronsLeft, ChevronsRight, LogOut, History } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import NavButton from './NavButton';

const Sidebar = () => {
  const {
    activeScreen,
    setActiveScreen,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    theme,
    toggleTheme,
    logout,
  } = useAppContext();

  const navItems = [
    { name: "Дашборд", icon: LayoutDashboard, screen: "dashboard" },
    { name: "Замовлення", icon: ClipboardList, screen: "orders" },
    { name: "Клієнти", icon: Users, screen: "clients" },
    { name: "Склад", icon: Package, screen: "inventory" },
    { name: "Статистика", icon: BarChart, screen: "stats" },
    { name: "Журнал", icon: History, screen: "logs" },
  ];

  return (
    <aside className={`flex flex-col h-full bg-surfaceContainer border-r border-outlineVariant transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'w-20' : 'w-64'}`}>
        <div className={`flex items-center h-20 shrink-0 px-4 ${isSidebarCollapsed ? 'justify-center' : 'justify-start'}`}>
             <div className="flex items-center">
                <div className="w-8 h-8 bg-primaryContainer rounded-full flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-onPrimaryContainer">
                        <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M2 7L12 12L22 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M12 12V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                </div>
                {!isSidebarCollapsed && <span className="ml-3 text-xl font-bold text-onSurface">Service CRM</span>}
             </div>
        </div>
        <nav className="flex-grow p-2 space-y-1">
            {navItems.map(item => (
                <NavButton
                    key={item.name}
                    icon={item.icon}
                    text={item.name}
                    isActive={activeScreen === item.screen}
                    onClick={() => setActiveScreen(item.screen)}
                    isCollapsed={isSidebarCollapsed}
                />
            ))}
        </nav>
        <div className="mt-auto p-2 space-y-1">
             <NavButton
                icon={Settings}
                text="Налаштування"
                isActive={activeScreen === 'settings'}
                onClick={() => setActiveScreen('settings')}
                isCollapsed={isSidebarCollapsed}
              />
            <button onClick={toggleTheme} className={`flex items-center w-full p-3 rounded-full text-onSurfaceVariant hover:bg-onSurface/10 hover:text-onSurface ${isSidebarCollapsed ? 'justify-center' : ''}`}>
                 {theme.mode === 'dark' ? <Moon size={20} className="shrink-0" /> : <Sun size={20} className="shrink-0" />}
                {!isSidebarCollapsed && <span className="ml-4 font-medium text-base">Тема</span>}
            </button>
            <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className={`flex items-center w-full p-3 rounded-full text-onSurfaceVariant hover:bg-onSurface/10 hover:text-onSurface ${isSidebarCollapsed ? 'justify-center' : ''}`}>
                 {isSidebarCollapsed ? <ChevronsRight size={20} className="shrink-0" /> : <ChevronsLeft size={20} className="shrink-0" />}
                {!isSidebarCollapsed && <span className="ml-4 font-medium text-base">Згорнути</span>}
            </button>
            <NavButton
                icon={LogOut}
                text="Вийти"
                onClick={logout}
                isCollapsed={isSidebarCollapsed}
              />
        </div>
    </aside>
  );
};

export default Sidebar;
