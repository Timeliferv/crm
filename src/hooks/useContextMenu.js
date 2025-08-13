// src/hooks/useContextMenu.js
import { useState, useCallback, useEffect } from 'react';

/**
 * Хук для керування станом контекстного меню.
 */
const useContextMenu = () => {
  const [contextMenu, setContextMenu] = useState({
    isOpen: false,
    position: { x: 0, y: 0 },
    items: [],
  });

  /**
   * Показує контекстне меню у вказаній позиції з заданими елементами.
   * @param {MouseEvent} event - Подія миші для отримання координат.
   * @param {Array<object>} items - Масив об'єктів, що описують пункти меню.
   */
  const showContextMenu = useCallback((event, items) => {
    event.preventDefault();
    event.stopPropagation();
    
    const { clientX: x, clientY: y } = event;
    
    setContextMenu({
      isOpen: true,
      position: { x, y },
      items: items,
    });
  }, []);

  /**
   * Ховає контекстне меню.
   */
  const hideContextMenu = useCallback(() => {
    if (contextMenu.isOpen) {
      setContextMenu(prev => ({ ...prev, isOpen: false }));
    }
  }, [contextMenu.isOpen]);

  // Ефект для закриття меню при кліку поза ним
  useEffect(() => {
    const handleClick = () => hideContextMenu();
    
    if (contextMenu.isOpen) {
      // Використовуємо capture фазу для contextmenu, щоб закрити старе меню перед відкриттям нового
      window.addEventListener('click', handleClick);
      window.addEventListener('contextmenu', handleClick, { capture: true });
    }

    return () => {
      window.removeEventListener('click', handleClick);
      window.removeEventListener('contextmenu', handleClick, { capture: true });
    };
  }, [contextMenu.isOpen, hideContextMenu]);

  return { contextMenu, showContextMenu, hideContextMenu };
};

export default useContextMenu;
