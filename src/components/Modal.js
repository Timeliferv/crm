// src/components/Modal.js
import React, { useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import ActionButton from './ActionButton';

const Modal = ({ isOpen, onClose, title, children, footer, size = 'max-w-2xl' }) => {
  const handleKeyDown = useCallback((event) => {
    if (event.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="dialog-backdrop"
      onClick={onClose}
    >
      <div
        className={`dialog-pane ${size}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ЗАГОЛОВОК */}
        {title && (
          <div className="flex justify-between items-center p-4 border-b border-outlineVariant shrink-0">
            <h2 className="text-xl font-semibold text-onSurface">{title}</h2>
            <ActionButton icon={X} onClick={onClose} variant="text" title="Закрити (Esc)" />
          </div>
        )}

        {/* КОНТЕНТ */}
        <div className="flex-grow overflow-y-auto p-6">
          {children}
        </div>

        {/* ФУТЕР */}
        {footer && (
          <div className="flex justify-end space-x-4 p-4 border-t border-outlineVariant shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
