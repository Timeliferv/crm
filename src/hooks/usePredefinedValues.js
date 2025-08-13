import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db, appId, WORKSPACE_ID } from '../firebase/config';

export const usePredefinedValues = (shouldFetch) => {
  const [data, setData] = useState({
    devices: {},
    issue_description: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!shouldFetch) {
      setData({ devices: {}, issue_description: [] });
      setLoading(false);
      return;
    }
    
    const collectionRef = collection(db, `artifacts/${appId}/workspaces/${WORKSPACE_ID}/predefinedValues`);
    const unsubscribe = onSnapshot(collectionRef, (snapshot) => {
      const values = { devices: {}, issue_description: [] };
      snapshot.docs.forEach(doc => {
        if (doc.id === 'devices') {
          values.devices = doc.data() || {};
        } else if (doc.id === 'issue_description') {
          values.issue_description = doc.data().values || [];
        }
      });
      setData(values);
      setLoading(false);
    }, (err) => {
      console.error("Error fetching predefined values:", err);
      setError(err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [shouldFetch]);

  return { data, loading, error };
};
