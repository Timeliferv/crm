// src/services/dataService.js
import { db, queueSync } from '../db/dexie';
import { v4 as uuidv4 } from 'uuid';
import { acceptanceTemplate, completionTemplate, warrantyTemplate, diagnosticTemplate } from '../templates';
import { getFirestore, collection, getDocs, writeBatch, serverTimestamp } from 'firebase/firestore';
import { appId, WORKSPACE_ID } from '../firebase/config';

export const createDataService = (showToast, addLog) => {
  
  const firestoreDB = getFirestore();

  const saveClient = async (clientData) => {
    try {
      const isNew = !clientData.id;
      
      if (isNew && clientData.phones && clientData.phones[0]) {
          const existingByPhone = await db.clients.where('phones').equals(clientData.phones[0]).first();
          if (existingByPhone) {
              return existingByPhone.id;
          }
      }

      const id = isNew ? uuidv4() : clientData.id;
      const processedData = { 
          ...clientData, 
          id, 
          updated_at: new Date(),
          created_at: isNew ? new Date() : (clientData.created_at ? new Date(clientData.created_at) : new Date()),
      };
      await db.clients.put(processedData);
      await queueSync('clients', id, 'put', processedData);
      
      if (!clientData.fromOrder) {
        showToast(isNew ? 'Нового клієнта створено!' : 'Дані клієнта оновлено!', 'success');
      }
      addLog(isNew ? 'Створення клієнта' : 'Оновлення клієнта', `Клієнт: ${processedData.name}`);
      return id;
    } catch (error) {
      showToast('Помилка збереження клієнта.', 'error');
      console.error("Error saving client locally: ", error);
      return null;
    }
  };

  const getInitialFormData = () => ({
    client: '', phones: [''], manufacturer: '', model: '', serial_number: '', imei: '',
    issue_description: '', repair_actions: '',
    cost: 0, labor_cost: 0, parts_cost: 0,
    status: 'Прийнято',
    priority: 'none',
    created_at: new Date().toISOString().split('T')[0],
    internal_notes: '',
    warranty_period: 14,
    parent_order_id: null,
  });

  const saveOrder = async (orderData) => {
    try {
        const isNewOrder = !orderData.id;
        const id = isNewOrder ? uuidv4() : orderData.id;
        
        let order_num = orderData.order_num;
        if (isNewOrder && !orderData.parent_order_id) {
            const allOrders = await db.orders.toArray();
            const maxNum = allOrders.reduce((max, o) => {
                const num = parseInt(String(o.order_num).replace(/\D/g, ''), 10);
                return isNaN(num) ? max : Math.max(max, num);
            }, 0);
            order_num = String(maxNum + 1);
        }

        if (isNewOrder && orderData.client && orderData.phones && orderData.phones[0]) {
            await saveClient({
                name: orderData.client,
                phones: orderData.phones.filter(p => p.trim() !== ''),
                fromOrder: true
            });
        }

        const processedData = {
            ...orderData,
            id,
            order_num,
            phone: orderData.phones[0] || '',
            cost: parseFloat(orderData.labor_cost || 0) + parseFloat(orderData.parts_cost || 0),
            created_at: isNewOrder ? new Date() : new Date(orderData.created_at),
            updated_at: new Date(),
            warranty_period: parseInt(orderData.warranty_period, 10) || 14,
        };
        
        await db.orders.put(processedData);
        await queueSync('orders', id, 'put', processedData);

        showToast(isNewOrder ? 'Нове замовлення створено!' : 'Замовлення оновлено!', 'success');
        addLog(isNewOrder ? 'Створення замовлення' : 'Оновлення замовлення', `Замовлення №${processedData.order_num}`);
        return id;
    } catch (error) {
        showToast('Помилка збереження замовлення.', 'error');
        console.error("Error saving order locally: ", error);
        return null;
    }
  };

  const updateOrder = async (orderId, dataToUpdate) => {
    try {
        const order = await db.orders.get(orderId);
        if (!order) throw new Error("Order not found");
        
        const updatedOrder = { ...order, ...dataToUpdate, updated_at: new Date() };

        if (dataToUpdate.status === 'Видано' && !order.issued_at) {
            updatedOrder.issued_at = new Date();
        }

        await db.orders.put(updatedOrder);
        await queueSync('orders', orderId, 'put', updatedOrder);
        
        if (dataToUpdate.status && dataToUpdate.status !== order.status) {
            addLog('Оновлення замовлення', `Замовлення №${order.order_num}: змінено статус з "${order.status}" на "${dataToUpdate.status}"`);
        }

        return true;
    } catch (error) {
        console.error("Error updating order locally:", error);
        return false;
    }
  };
  
  const deleteItems = async (collectionName, ids) => {
    if (!ids || ids.length === 0) return;
    try {
      await db[collectionName].bulkDelete(ids);
      for (const id of ids) {
          await queueSync(collectionName, id, 'delete', null);
      }
      showToast(`Вибрані елементи (${ids.length}) видалено.`, 'success');
      addLog(`Масове видалення з ${collectionName}`, `Видалено ${ids.length} елементів`);
    } catch (error) {
      console.error(`Error deleting items from ${collectionName}: `, error);
      showToast('Помилка видалення.', 'error');
    }
  };

  const saveInventoryItem = async (itemData) => {
    try {
      const isNew = !itemData.id;
      const id = isNew ? uuidv4() : itemData.id;
      const processedData = {
        ...itemData,
        id,
        quantity: parseInt(itemData.quantity || 0, 10),
        price: parseFloat(itemData.price || 0),
        updated_at: new Date(),
        created_at: isNew ? new Date() : (itemData.created_at ? new Date(itemData.created_at) : new Date()),
      };

      await db.inventory.put(processedData);
      await queueSync('inventory', id, 'put', processedData);
      showToast(isNew ? 'Нову позицію додано на склад!' : 'Позицію на складі оновлено!', 'success');
      addLog(isNew ? 'Додавання на склад' : 'Оновлення складу', `Позиція: ${processedData.name}`);
      return id;
    } catch (error) {
      console.error("Error saving inventory item locally: ", error);
      showToast('Помилка збереження позиції.', 'error');
      return null;
    }
  };

  const saveSettings = async (settingsData) => {
    try {
        const currentSettings = await db.settings.get('main') || { id: 'main' };
        const newSettings = { ...currentSettings, ...settingsData };
        await db.settings.put(newSettings);
        await queueSync('settings', 'main', 'put', newSettings);
        showToast('Налаштування збережено!', 'success');
        addLog('Оновлення налаштувань', `Змінено налаштування`);
        return true;
    } catch(error) {
        console.error("Error saving settings locally:", error);
        showToast('Помилка збереження налаштувань.', 'error');
        return false;
    }
  };

  const updatePredefinedValues = async (docId, data) => {
      try {
        const payload = { id: docId, ...(docId === 'devices' ? data : { values: data }) };
        await db.predefinedValues.put(payload);
        await queueSync('predefinedValues', docId, 'put', payload);
        return true;
      } catch(error) {
        console.error("Error updating predefined values locally:", error);
        showToast('Помилка оновлення довідника.', 'error');
        return false;
      }
  };

  const saveTemplate = async (templateId, content) => {
      try {
          const payload = { id: templateId, content };
          await db.templates.put(payload);
          await queueSync('templates', templateId, 'put', payload);
          showToast(`Шаблон "${templateId}" збережено!`, 'success');
          addLog('Оновлення шаблону', `Збережено шаблон: ${templateId}`);
          return true;
      } catch (error) {
          console.error("Error saving template locally:", error);
          showToast('Помилка збереження шаблону.', 'error');
          return false;
      }
  };

  const initializeTemplates = async () => {
      try {
          const templates = {
              acceptance: acceptanceTemplate,
              completion: completionTemplate,
              warranty: warrantyTemplate,
              diagnostic: diagnosticTemplate,
          };
          for (const [id, content] of Object.entries(templates)) {
              await saveTemplate(id, content);
          }
          addLog('Ініціалізація шаблонів', 'Створено стандартні шаблони документів');
          return true;
      } catch (error) {
          console.error("Error initializing templates:", error);
          return false;
      }
  };
  
  const exportData = async () => {
    try {
        const collectionsToExport = ['orders', 'clients', 'inventory', 'settings', 'predefinedValues', 'templates'];
        const dataToExport = {};
        for (const collectionName of collectionsToExport) {
            dataToExport[collectionName] = await db[collectionName].toArray();
        }
        addLog('Експорт даних', 'Створено резервну копію локальної бази даних');
        return dataToExport;
    } catch (error) {
        console.error("Error exporting data: ", error);
        showToast('Помилка експорту даних.', 'error');
        return null;
    }
  };

  const clearDatabase = async () => {
    try {
        await db.close(); // Закриваємо з'єднання перед очищенням
        await db.delete(); // Видаляємо базу
        await db.open(); // Відкриваємо заново, щоб створити чисту структуру
        showToast('Локальну базу даних успішно очищено.', 'success');
        addLog('Очищення БД', 'Всі локальні дані було видалено');
        return true;
    } catch (error) {
        console.error("Error clearing local database: ", error);
        showToast('Помилка очищення локальної бази даних.', 'error');
        return false;
    }
  };

  const importData = async (jsonData) => {
    try {
        const data = JSON.parse(jsonData);
        await clearDatabase();
        
        for (const collectionName in data) {
            if (db[collectionName]) {
                const items = data[collectionName].map(item => {
                    const newItem = {...item};
                    // --- ВИПРАВЛЕНО: Приводимо фінансові поля до типу number ---
                    if (collectionName === 'orders') {
                        newItem.cost = parseFloat(item.cost) || 0;
                        newItem.labor_cost = parseFloat(item.labor_cost) || 0;
                        newItem.parts_cost = parseFloat(item.parts_cost) || 0;
                    }
                    if (newItem.created_at) newItem.created_at = new Date(newItem.created_at);
                    if (newItem.updated_at) newItem.updated_at = new Date(newItem.updated_at);
                    if (newItem.timestamp) newItem.timestamp = new Date(newItem.timestamp);
                    return newItem;
                });
                await db[collectionName].bulkPut(items);
            }
        }
        showToast('Дані успішно імпортовано! Перезавантаження...', 'success');
        addLog('Імпорт даних', 'Локальну базу даних відновлено з файлу');
        
        // Перезавантажуємо додаток, щоб гарантувати оновлення стану
        setTimeout(() => window.location.reload(), 2000);
        
        return true;
    } catch (error) {
        console.error("Error importing data: ", error);
        showToast('Помилка імпорту даних. Перевірте формат файлу.', 'error');
        return false;
    }
  };

  const createRepeatOrder = async (parentOrderId) => {
    try {
        const parentOrder = await db.orders.get(parentOrderId);
        if (!parentOrder) {
            showToast('Батьківське замовлення не знайдено.', 'error');
            return null;
        }

        const newOrderData = {
            ...getInitialFormData(),
            client: parentOrder.client,
            phone: parentOrder.phone,
            manufacturer: parentOrder.manufacturer,
            model: parentOrder.model,
            serial_number: parentOrder.serial_number,
            imei: parentOrder.imei,
            parent_order_id: parentOrderId,
            order_num: `${parentOrder.order_num}-R`,
            issue_description: `Повторне звернення. Попередня несправність: ${parentOrder.issue_description}`,
        };

        const newOrderId = await saveOrder(newOrderData);
        if (newOrderId) {
            showToast('Створено повторне замовлення.', 'success');
            addLog('Створення повторного замовлення', `Для замовлення №${parentOrder.order_num}`);
        }
        return newOrderId;
    } catch (error) {
        console.error("Error creating repeat order:", error);
        showToast('Помилка створення повторного замовлення.', 'error');
        return null;
    }
  };

  const fullReset = async () => {
    try {
      await clearDatabase();
      showToast('Локальну базу очищено.', 'success');

      const collectionsToDelete = ['orders', 'clients', 'inventory', 'settings', 'predefinedValues', 'templates', 'logs'];
      
      for (const collectionName of collectionsToDelete) {
        const path = `artifacts/${appId}/workspaces/${WORKSPACE_ID}/${collectionName}`;
        const collectionRef = collection(firestoreDB, path);
        const snapshot = await getDocs(collectionRef);
        
        if (snapshot.empty) {
          console.log(`Firestore collection '${collectionName}' is already empty.`);
          continue;
        }

        const batches = [];
        let currentBatch = writeBatch(firestoreDB);
        let operationCount = 0;

        snapshot.docs.forEach((doc) => {
            currentBatch.delete(doc.ref);
            operationCount++;
            if (operationCount >= 499) {
                batches.push(currentBatch);
                currentBatch = writeBatch(firestoreDB);
                operationCount = 0;
            }
        });

        if (operationCount > 0) {
            batches.push(currentBatch);
        }

        if (batches.length > 0) {
            console.log(`Deleting ${snapshot.size} documents from ${collectionName} in ${batches.length} batches.`);
            await Promise.all(batches.map(b => b.commit()));
        }
      }
      
      showToast('Хмарне сховище очищено. Перезавантаження...', 'success');
      addLog('ПОВНЕ СКИДАННЯ', 'Всі дані видалено з локальної та хмарної баз даних.');

      if (window.electronAPI && typeof window.electronAPI.restartApp === 'function') {
        setTimeout(() => {
            window.electronAPI.restartApp();
        }, 2000);
      }

      return true;
    } catch (error) {
      console.error("Full reset error: ", error);
      showToast(`Помилка повного скидання: ${error.message}`, 'error');
      return false;
    }
  };

  return { 
    saveOrder, updateOrder, deleteItems, saveClient, saveInventoryItem,
    saveSettings, updatePredefinedValues, 
    saveTemplate, initializeTemplates,
    exportData, importData, clearDatabase,
    createRepeatOrder, fullReset
  };
};
