// src/services/syncService.js
import { collection, onSnapshot, doc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { db as firestoreDB, appId, WORKSPACE_ID } from '../firebase/config';
import { db as dexieDB } from '../db/dexie';

const getFirestoreCollectionRef = (collectionName) => collection(firestoreDB, `artifacts/${appId}/workspaces/${WORKSPACE_ID}/${collectionName}`);

/**
 * Синхронізація з Firestore в локальну базу Dexie.
 * Слухає зміни в Firestore і оновлює локальні дані.
 * @param {string} collectionName Назва колекції для синхронізації.
 * @returns {Function} Функція для відписки від слухача.
 */
export const startFirestoreSync = (collectionName) => {
  const collectionRef = getFirestoreCollectionRef(collectionName);
  
  return onSnapshot(collectionRef, (snapshot) => {
    snapshot.docChanges().forEach(async (change) => {
      const data = { id: change.doc.id, ...change.doc.data() };
      
      for (const key in data) {
        if (data[key]?.toDate) {
          data[key] = data[key].toDate();
        }
      }

      const primaryKey = data.id;

      try {
        if (change.type === "added" || change.type === "modified") {
          // Для таблиці логів використовуємо спеціальну логіку, щоб уникнути ConstraintError
          if (collectionName === 'logs') {
            const existing = await dexieDB.logs.where('id').equals(data.id).first();
            if (existing) {
              // Оновлюємо існуючий запис, зберігаючи його унікальний localId
              await dexieDB.logs.put({ ...data, localId: existing.localId });
            } else {
              await dexieDB.logs.put(data);
            }
          } else {
            await dexieDB[collectionName].put(data);
          }
        }
        if (change.type === "removed") {
          await dexieDB[collectionName].delete(primaryKey);
        }
      } catch (error) {
        console.error(`Failed to apply change to Dexie table ${collectionName}:`, error);
      }
    });
  }, (error) => {
    console.error(`Error syncing ${collectionName} from Firestore:`, error);
  });
};

/**
 * Синхронізація з локальної бази Dexie в Firestore.
 * Обробляє чергу локальних змін і відправляє їх у хмару.
 */
export const processSyncQueue = async () => {
    const itemsToSync = await dexieDB.syncQueue.toArray();
    if (itemsToSync.length === 0) return;

    console.log(`Syncing ${itemsToSync.length} items to Firestore...`);
    const batch = writeBatch(firestoreDB);
    const itemsToDeleteFromQueue = [];

    for (const item of itemsToSync) {
        const docRef = doc(getFirestoreCollectionRef(item.collectionName), item.docId);
        if (item.type === 'put') {
            const payload = { ...item.payload };
            if ('localId' in payload) {
                delete payload.localId;
            }
            
            payload.updated_at = serverTimestamp();
            
            batch.set(docRef, payload, { merge: true });
        } else if (item.type === 'delete') {
            batch.delete(docRef);
        }
        itemsToDeleteFromQueue.push(item.id);
    }

    try {
        await batch.commit();
        await dexieDB.syncQueue.bulkDelete(itemsToDeleteFromQueue);
        console.log(`Successfully synced ${itemsToSync.length} items to Firestore.`);
    } catch (error) {
        console.error("Error processing sync queue:", error);
    }
};
