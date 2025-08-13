import { useEffect, useCallback } from 'react';

const useHotkeys = (hotkeys, dependencies = []) => {
  const handleKeyDown = useCallback((event) => {
    // --- ВИПРАВЛЕНО: Додано перевірку, щоб уникнути помилки, якщо event.key не визначено ---
    const key = event.key ? event.key.toLowerCase() : '';
    if (!key) return;

    const ctrl = event.ctrlKey || event.metaKey;
    const shift = event.shiftKey;

    for (const hotkey of hotkeys) {
      if (
        key === hotkey.key &&
        (hotkey.ctrl === undefined || hotkey.ctrl === ctrl) &&
        (hotkey.shift === undefined || hotkey.shift === shift)
      ) {
        event.preventDefault();
        hotkey.callback();
        break;
      }
    }
  }, [hotkeys, ...dependencies]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
};

export default useHotkeys;
