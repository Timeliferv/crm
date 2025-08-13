// src/db/dexie.js
import Dexie from 'dexie';

export const db = new Dexie('ServiceCenterDB_v3');

// ВИПРАВЛЕНО: Всі визначення таблиць об'єднані в останній версії для стабільності
db.version(4).stores({
  orders: 'id, order_num, client, manufacturer, model, status, created_at, imei, priority, issued_at, parent_order_id, cost, labor_cost, parts_cost',
  clients: 'id, name, *phones',
  inventory: 'id, name, partNumber',
  // ВИПРАВЛЕНО: Повернено стабільну схему для логів, щоб уникнути UpgradeError
  logs: '++localId, &id, timestamp', 
  settings: 'id',
  predefinedValues: 'id',
  templates: 'id',
  syncQueue: '++id, [collectionName+docId], type', 
}).upgrade(tx => {
  // Ця міграція потрібна для користувачів, що оновлюються з версії 1
  return tx.table('clients').toCollection().modify(client => {
    if (client.phone || client.secondary_phone) {
        const phones = [];
        if (client.phone) phones.push(client.phone);
        if (client.secondary_phone) phones.push(client.secondary_phone);
        client.phones = phones;
        delete client.phone;
        delete client.secondary_phone;
    }
  });
});


/**
 * Додає операцію до черги синхронізації.
 * @param {string} collectionName Назва таблиці/колекції.
 * @param {string} docId Унікальний ID документа.
 * @param {'put' | 'delete'} type Тип операції.
 * @param {object | null} payload Повні дані для операції 'put', або null для 'delete'.
 */
export const queueSync = async (collectionName, docId, type, payload) => {
    const existing = await db.syncQueue
        .where({ collectionName, docId })
        .first();

    if (existing) {
        if (type === 'delete') {
            await db.syncQueue.put({ id: existing.id, collectionName, docId, type, payload: null });
        } else {
            await db.syncQueue.put({ id: existing.id, collectionName, docId, type, payload });
        }
    } else {
        await db.syncQueue.add({ collectionName, docId, type, payload });
    }
};
