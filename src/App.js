// src/App.js
import React from 'react';
import { AppProvider, useAppContext } from './context/AppContext';

// Screens
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import OrdersScreen from './screens/OrdersScreen';
import ClientsScreen from './screens/ClientsScreen';
import InventoryScreen from './screens/InventoryScreen';
import StatsScreen from './screens/StatsScreen';
import LogScreen from './screens/LogScreen';
import SettingsScreen from './screens/SettingsScreen';

// Components
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Loader from './components/Loader';
import Toast from './components/Toast';
import ConfirmationDialog from './components/ConfirmationDialog';
import DeviceChecklistDialog from './components/DeviceChecklistDialog';
import ContextMenu from './components/ContextMenu';
import TitleBar from './components/TitleBar';

const AppContent = () => {
    // ВИПРАВЛЕНО: activeScreen тепер отримується на верхньому рівні
    const { isAuthReady, user, toast, hideToast, dialogs, contextMenu, hideContextMenu, activeScreen } = useAppContext();

    if (!isAuthReady) {
        return <Loader message="Завантаження..." />;
    }

    if (!user) {
        return <LoginScreen />;
    }

    const renderActiveScreen = () => {
        // Логіка вибору екрана залишається тут, але хук більше не викликається
        switch (activeScreen) {
            case 'dashboard': return <DashboardScreen />;
            case 'orders': return <OrdersScreen />;
            case 'clients': return <ClientsScreen />;
            case 'inventory': return <InventoryScreen />;
            case 'stats': return <StatsScreen />;
            case 'logs': return <LogScreen />;
            case 'settings': return <SettingsScreen />;
            default: return <DashboardScreen />;
        }
    };

    return (
        <>
            <div className="flex h-screen bg-background text-onSurface font-sans">
                <Sidebar />
                <div className="flex flex-col flex-1 overflow-hidden">
                    <TitleBar />
                    <TopBar />
                    <main className="flex-1 overflow-y-auto p-6">
                        {renderActiveScreen()}
                    </main>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
            {dialogs.confirm.isOpen && <ConfirmationDialog />}
            {dialogs.deviceChecklist.isOpen && <DeviceChecklistDialog {...dialogs.deviceChecklist} />}
            <ContextMenu menu={contextMenu} hideMenu={hideContextMenu} />
        </>
    );
};


const App = () => {
    return (
        <AppProvider>
            <AppContent />
        </AppProvider>
    );
}

export default App;
