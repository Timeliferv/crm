// src/context/AppContext.js
import React, { createContext, useState, useEffect, useCallback, useContext, useMemo } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, queueSync } from '../db/dexie';
import { startFirestoreSync, processSyncQueue } from '../services/syncService';
import { createDataService } from '../services/dataService';
import { generateActContent } from '../helpers';
import useHotkeys from '../hooks/useHotkeys';
import { orderStatuses } from '../constants';
import { generatePalette, applyPaletteToDOM, getDefaultStatusColors, createDefaultTheme } from '../utils/themeUtils';
import { v4 as uuidv4 } from 'uuid';
import useContextMenu from '../hooks/useContextMenu';

const AppContext = createContext();
export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const { user, isAuthReady, login, logout, authLoading, authError } = useAuth();
  const { contextMenu, showContextMenu, hideContextMenu } = useContextMenu();
  
  // ВИПРАВЛЕНО: Додано стан для відстеження готовності БД
  const [isDbReady, setIsDbReady] = useState(false);

  useEffect(() => {
    // Гарантуємо, що БД відкрита перед використанням
    db.open().then(() => {
      console.log("Dexie DB opened successfully");
      setIsDbReady(true);
    }).catch(err => {
      console.error("Failed to open Dexie DB:", err);
      // Можна показати повідомлення про помилку користувачу
      setIsDbReady(false);
    });
  }, []);

  // ВИПРАВЛЕНО: useLiveQuery викликається тільки коли isDbReady === true
  const orders = useLiveQuery(() => isDbReady ? db.orders.orderBy('created_at').reverse().toArray() : undefined, [isDbReady]);
  const clients = useLiveQuery(() => isDbReady ? db.clients.orderBy('name').toArray() : undefined, [isDbReady]);
  const inventory = useLiveQuery(() => isDbReady ? db.inventory.toArray() : undefined, [isDbReady]);
  const logs = useLiveQuery(() => isDbReady ? db.logs.orderBy('timestamp').reverse().toArray() : undefined, [isDbReady]);
  const settingsDoc = useLiveQuery(() => isDbReady ? db.settings.get('main') : undefined, [isDbReady]);
  const predefinedValuesDocs = useLiveQuery(() => isDbReady ? db.predefinedValues.toArray() : undefined, [isDbReady]);
  const templatesDocs = useLiveQuery(() => isDbReady ? db.templates.toArray() : undefined, [isDbReady]);

  const [notifications, setNotifications] = useState([]);
  const settings = useMemo(() => settingsDoc || {}, [settingsDoc]);
  
  const predefinedValues = useMemo(() => {
    const values = { devices: {}, issue_description: [] };
    if (predefinedValuesDocs) {
        predefinedValuesDocs.forEach(doc => {
            if (doc.id === 'devices') {
                const { id, ...deviceData } = doc;
                values.devices = deviceData;
            } else if (doc.id === 'issue_description') {
                values.issue_description = doc.values || [];
            }
        });
    }
    return values;
  }, [predefinedValuesDocs]);

  const templates = useMemo(() => {
    const tpls = {};
    if (templatesDocs) {
        templatesDocs.forEach(doc => {
            tpls[doc.id] = doc.content;
        });
    }
    return tpls;
  }, [templatesDocs]);
  
  const [statusColors, setStatusColors] = useState(getDefaultStatusColors());
  const [theme, setTheme] = useState(createDefaultTheme());
  const [isOnline, setIsOnline] = useState(navigator.onLine); 
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [toast, setToast] = useState(null);
  const [globalSearchTerm, setGlobalSearchTerm] = useState('');
  
  const [focusedOrderId, setFocusedOrderId] = useState(null);
  const [focusedClientId, setFocusedClientId] = useState(null);
  const [focusedInventoryId, setFocusedInventoryId] = useState(null);
  const [newOrderPrefill, setNewOrderPrefill] = useState(null);

  const [dialogs, setDialogs] = useState({
    confirm: { isOpen: false, message: '', onConfirm: null, onCancel: null },
    deviceChecklist: { isOpen: false, order: null, type: null, onSave: null },
  });
  
  const showToast = useCallback((message, type = 'success') => setToast({ message, type }), []);
  
  const addLog = useCallback(async (action, details) => {
      if (!isDbReady) return;
      const id = uuidv4();
      const logEntry = { id, user: user?.email || 'unknown', action, details, timestamp: new Date() };
      await db.logs.put(logEntry);
      await queueSync('logs', id, 'put', logEntry);
  }, [user, isDbReady]);

  const dataService = useMemo(() => createDataService(showToast, addLog), [showToast, addLog]);

  const viewOrder = (orderId) => { setActiveScreen('orders'); setFocusedOrderId(orderId); };

  useEffect(() => {
    if (!orders || !inventory) return;
    const newNotifications = [];
    const now = new Date();
    orders.forEach(order => {
        const orderDate = new Date(order.created_at);
        const daysDiff = (now - orderDate) / (1000 * 3600 * 24);
        if (order.priority === 'high' || order.priority === 'medium') {
            newNotifications.push({ id: `${order.id}-priority`, type: 'priority', message: `Замовлення №${order.order_num} має високий пріоритет.`, timestamp: order.updated_at || order.created_at, onClick: () => viewOrder(order.id) });
        }
        if (order.status === 'Очікує запчастини' && daysDiff > 14) {
            newNotifications.push({ id: `${order.id}-parts`, type: 'parts', message: `Замовлення №${order.order_num} очікує запчастини більше 14 днів.`, timestamp: order.created_at, onClick: () => viewOrder(order.id) });
        }
        if (order.status === 'Готово до видачі' && daysDiff > 7) {
            newNotifications.push({ id: `${order.id}-pickup`, type: 'pickup', message: `Клієнт не забирає готове замовлення №${order.order_num} більше 7 днів.`, timestamp: order.created_at, onClick: () => viewOrder(order.id) });
        }
    });
    inventory.forEach(item => {
        if (item.quantity <= 3) {
            newNotifications.push({ id: `${item.id}-stock`, type: 'stock', message: `Товар "${item.name}" закінчується на складі (залишилось ${item.quantity}).`, timestamp: item.updated_at || item.created_at, onClick: () => viewInventoryItem(item.id) });
        }
    });
    setNotifications(newNotifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
  }, [orders, inventory]);

  const dismissNotification = useCallback((id) => {
      setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  useEffect(() => {
    if (settings.theme && settings.theme.palette) setTheme(settings.theme);
    if (settings.statusColors) {
        const mergedColors = getDefaultStatusColors();
        if(settings.statusColors.light) Object.assign(mergedColors.light, settings.statusColors.light);
        if(settings.statusColors.dark) Object.assign(mergedColors.dark, settings.statusColors.dark);
        setStatusColors(mergedColors);
    }
  }, [settings]);

  useEffect(() => {
    let unsubscribers = [];
    let syncInterval;
    if (user && isOnline && isDbReady) {
      const collectionsToSync = ['orders', 'clients', 'inventory', 'settings', 'predefinedValues', 'templates', 'logs'];
      unsubscribers = collectionsToSync.map(startFirestoreSync);
      syncInterval = setInterval(processSyncQueue, 15000);
      processSyncQueue();
    }
    return () => {
      unsubscribers.forEach(unsub => unsub());
      if (syncInterval) clearInterval(syncInterval);
    };
  }, [user, isOnline, isDbReady]);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
        window.removeEventListener('online', goOnline);
        window.removeEventListener('offline', goOffline);
    };
  }, []);

  useEffect(() => {
    if (theme && theme.palette) {
        applyPaletteToDOM(theme.palette);
        document.documentElement.className = theme.mode;

        if (window.electronAPI && typeof window.electronAPI.updateTitleBarColor === 'function') {
            const isDark = theme.mode === 'dark';
            const color = `hsl(${theme.palette.surfaceContainer})`;
            const symbolColor = `hsl(${theme.palette.onSurfaceVariant})`;
            window.electronAPI.updateTitleBarColor({ color, symbolColor });
        }
    }
  }, [theme]);

  const openDialog = useCallback((name, props) => setDialogs(prev => ({ ...prev, [name]: { ...props, isOpen: true } })), []);
  const closeDialog = useCallback((name) => setDialogs(prev => ({ ...prev, [name]: { ...prev[name], isOpen: false } })), []);
  const hideToast = useCallback(() => setToast(null), []);
  
  const toggleTheme = useCallback(() => {
    const newMode = theme.mode === 'dark' ? 'light' : 'dark';
    const newPalette = generatePalette(theme.palette.primary, newMode);
    const newTheme = { mode: newMode, palette: newPalette };
    setTheme(newTheme);
    if (dataService) {
        dataService.saveSettings({ theme: newTheme });
    }
  }, [theme, dataService]);
  
  const handleConfirmAction = useCallback((message, action) => { openDialog('confirm', { message, onConfirm: async () => { if(action) await action(); closeDialog('confirm'); }, onCancel: () => closeDialog('confirm') }); }, [openDialog, closeDialog]);
  const handleLogout = useCallback(() => { handleConfirmAction("Ви впевнені, що хочете вийти?", logout); }, [handleConfirmAction, logout]);
  
  const viewClient = (clientId) => { setActiveScreen('clients'); setFocusedClientId(clientId); };
  const viewInventoryItem = (itemId) => { setActiveScreen('inventory'); setFocusedInventoryId(itemId); };

  const handleSaveOrder = useCallback(async (orderData) => { if (dataService) { const isNewOrder = !orderData.id; const newOrderId = await dataService.saveOrder(orderData); if (newOrderId && isNewOrder) { viewOrder(newOrderId); } return !!newOrderId; } return false; }, [dataService, viewOrder]);
  const handleSaveClient = useCallback(async (clientData) => { if (dataService) { const isNewClient = !clientData.id; const newClientId = await dataService.saveClient(clientData); if (newClientId && isNewClient) { viewClient(newClientId); } return !!newClientId; } return false; }, [dataService, viewClient]);
  const handleSaveInventoryItem = useCallback(async (itemData) => { if (dataService) { const newId = await dataService.saveInventoryItem(itemData); const isNew = !itemData.id; if (newId && isNew) { viewInventoryItem(newId); } return !!newId; } return false; }, [dataService, viewInventoryItem]);
  
  const handleViewAct = useCallback((order, type) => {
    const template = templates[type];
    if (!template) {
        showToast(`Шаблон для "${type}" не знайдено.`, 'error');
        return;
    }
    const content = generateActContent(order, type, settings.profile, template);
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }, [settings.profile, templates, showToast]);

  const handleSaveStatusColors = useCallback(async (newColors) => { if (dataService) { const success = await dataService.saveSettings({ statusColors: newColors }); if (success) { setStatusColors(newColors); } return success; } return false; }, [dataService]);
  const handleSaveTemplate = useCallback(async (templateId, content) => { if (dataService) { const success = await dataService.saveTemplate(templateId, content); return success; } return false; }, [dataService]);

  const createNewOrderForClient = useCallback((clientId) => {
    const client = clients?.find(c => c.id === clientId);
    if (!client) return;
    
    setNewOrderPrefill({ client });
    viewOrder('new');
  }, [clients, viewOrder]);

  const clearNewOrderPrefill = useCallback(() => {
    setNewOrderPrefill(null);
  }, []);

  const handleExportData = useCallback(async () => { if (!dataService) return; const data = await dataService.exportData(); if (data) { const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`; const link = document.createElement("a"); link.href = jsonString; link.download = `crm_backup_local_${new Date().toISOString().split('T')[0]}.json`; link.click(); showToast('Експорт локальних даних завершено.', 'success'); } }, [dataService, showToast]);
  const handleImportData = useCallback((jsonData) => { if (!dataService) return; handleConfirmAction( "Імпорт даних перезапише ВСІ поточні локальні дані. Ви впевнені?", () => dataService.importData(jsonData) ); }, [dataService, handleConfirmAction]);
  
  const createRepeatOrder = useCallback(async (parentOrderId) => {
    if (dataService) {
      const newOrderId = await dataService.createRepeatOrder(parentOrderId);
      if (newOrderId) {
        viewOrder(newOrderId);
      }
    }
  }, [dataService, viewOrder]);

  useHotkeys([{ key: 'escape', callback: () => Object.keys(dialogs).forEach(key => closeDialog(key)) }], [closeDialog, dialogs]);

  const value = {
    user, isAuthReady, authLoading, authError, login, logout: handleLogout,
    isOnline, dataLoading: !isDbReady || orders === undefined || clients === undefined || inventory === undefined,
    orders, clients, inventory, logs, predefinedValues,
    activeScreen, setActiveScreen, isSidebarCollapsed, setIsSidebarCollapsed,
    theme, setTheme, toggleTheme,
    toast, showToast, hideToast,
    globalSearchTerm, setGlobalSearchTerm,
    dialogs, openDialog, closeDialog,
    dataService, addLog,
    handleConfirmAction, handleSaveOrder, handleViewAct,
    handleSaveInventoryItem, handleSaveClient,
    focusedOrderId, setFocusedOrderId, viewOrder,
    focusedClientId, setFocusedClientId, viewClient,
    focusedInventoryId, setFocusedInventoryId, viewInventoryItem,
    settings,
    statusColors, handleSaveStatusColors,
    templates, handleSaveTemplate,
    handleExportData, handleImportData,
    createNewOrderForClient, newOrderPrefill, clearNewOrderPrefill,
    contextMenu, showContextMenu, hideContextMenu,
    createRepeatOrder,
    notifications, dismissNotification
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
