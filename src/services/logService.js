import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, appId, WORKSPACE_ID } from '../firebase/config';

// --- ЗМІНЕНО: Логи тепер пишуться у спільну робочу область ---
export const addLog = async (userEmail, action, details = '') => {
  if (!db) return;
  const logsCollectionRef = collection(db, `artifacts/${appId}/workspaces/${WORKSPACE_ID}/logs`);
  try {
    await addDoc(logsCollectionRef, {
      timestamp: serverTimestamp(),
      user: userEmail || 'unknown',
      action,
      details,
    });
  } catch (error) {
    console.error("Error adding log:", error);
  }
};
