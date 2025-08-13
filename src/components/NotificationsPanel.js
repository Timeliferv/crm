// src/components/NotificationsPanel.js
import React from 'react';
import { useAppContext } from '../context/AppContext';
import { AlertTriangle, Package, Clock, X } from 'lucide-react';

const iconMap = {
    priority: AlertTriangle,
    parts: Clock,
    pickup: Clock,
    stock: Package,
};

const NotificationsPanel = ({ onClose }) => {
    const { notifications, dismissNotification, viewOrder } = useAppContext();

    const handleNotificationClick = (notification) => {
        if (notification.onClick) {
            notification.onClick();
        }
        dismissNotification(notification.id);
        onClose();
    };

    return (
        <div 
            className="absolute top-full right-0 mt-2 w-80 bg-surface border border-outline-variant rounded-xl shadow-2xl z-50 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="p-4 border-b border-outline-variant">
                <h3 className="font-semibold text-text-primary">Сповіщення</h3>
            </div>
            <div className="max-h-96 overflow-y-auto">
                {notifications && notifications.length > 0 ? (
                    <ul className="p-2">
                        {notifications.map(notif => {
                            const Icon = iconMap[notif.type] || AlertTriangle;
                            return (
                                <li 
                                    key={notif.id} 
                                    className="p-3 rounded-lg hover:bg-surface-200 cursor-pointer"
                                    onClick={() => handleNotificationClick(notif)}
                                >
                                    <div className="flex items-start gap-3">
                                        <Icon className="w-5 h-5 mt-0.5 text-primary shrink-0" />
                                        <div className="flex-grow">
                                            <p className="text-sm text-text-primary">{notif.message}</p>
                                            <p className="text-xs text-text-secondary mt-1">{new Date(notif.timestamp).toLocaleString('uk-UA')}</p>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <p className="p-8 text-center text-sm text-text-secondary">Нових сповіщень немає.</p>
                )}
            </div>
        </div>
    );
};

export default NotificationsPanel;
