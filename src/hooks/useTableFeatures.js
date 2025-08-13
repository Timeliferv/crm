import { useState, useCallback, useEffect } from 'react';

export const useTableFeatures = (data) => {
  const [selectedIds, setSelectedIds] = useState([]);
  const [lastSelectedId, setLastSelectedId] = useState(null);

  const handleRowClick = useCallback((e, id) => {
    const dataArray = data || [];
    const allIds = dataArray.map(item => item.id);
    const currentIndex = allIds.indexOf(id);

    if (e.shiftKey && lastSelectedId) {
      const lastIndex = allIds.indexOf(lastSelectedId);
      const [start, end] = [Math.min(currentIndex, lastIndex), Math.max(currentIndex, lastIndex)];
      const rangeIds = allIds.slice(start, end + 1);
      setSelectedIds(prev => [...new Set([...prev, ...rangeIds])]);
    } else if (e.ctrlKey || e.metaKey) {
      setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    } else {
      setSelectedIds(prev => (prev.length === 1 && prev[0] === id) ? [] : [id]);
    }
    setLastSelectedId(id);
  }, [data, lastSelectedId]);

  const clearSelection = useCallback(() => {
      setSelectedIds([]);
      setLastSelectedId(null);
  }, []);

  const selectAll = useCallback(() => {
    const dataArray = data || [];
    setSelectedIds(dataArray.map(item => item.id));
  }, [data]);

  useEffect(() => {
    const dataArray = data || [];
    const currentSelected = new Set(selectedIds);
    const currentDataIds = new Set(dataArray.map(d => d.id));
    const newSelectedIds = [...currentSelected].filter(id => currentDataIds.has(id));
    
    if (newSelectedIds.length < selectedIds.length) {
      setSelectedIds(newSelectedIds);
    }
    
    if (lastSelectedId && !currentDataIds.has(lastSelectedId)) {
      setLastSelectedId(null);
    }
  }, [data]);

  return { selectedIds, handleRowClick, clearSelection, selectAll };
};
