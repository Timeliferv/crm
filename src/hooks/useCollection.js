import { useState, useEffect } from 'react';
import { collection, onSnapshot, query as firestoreQuery, orderBy, limit as firestoreLimit } from 'firebase/firestore';
import { db, appId, WORKSPACE_ID } from '../firebase/config';

// --- ЗМІНЕНО: Хук тепер знову приймає shouldFetch, а не userId, оскільки дані спільні ---
export const useCollection = (collectionName, shouldFetch, qOptions = {}) => {
  const [data, setData] = useState(null); // Початковий стан null для чіткої індикації завантаження
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!shouldFetch) {
      setData([]);
      setLoading(false);
      return;
    }

    // --- ЗМІНЕНО: Шлях тепер використовує WORKSPACE_ID ---
    const path = `artifacts/${appId}/workspaces/${WORKSPACE_ID}/${collectionName}`;
    let collectionRef = collection(db, path);
    
    let q = qOptions.orderBy
      ? firestoreQuery(collectionRef, orderBy(qOptions.orderBy, qOptions.orderDirection || 'asc'))
      : firestoreQuery(collectionRef);
      
    if (qOptions.limit) {
      q = firestoreQuery(q, firestoreLimit(qOptions.limit));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setData(results);
      setLoading(false);
    }, (err) => {
      console.error(`Error fetching ${collectionName}:`, err);
      setError(err);
      setLoading(false);
    });

    return () => unsubscribe();

  }, [collectionName, shouldFetch, qOptions.orderBy, qOptions.orderDirection, qOptions.limit]);

  return { data, loading, error };
};
