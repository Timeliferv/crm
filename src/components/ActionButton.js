// src/components/ActionButton.js
import React from 'react';
import { LoaderCircle } from 'lucide-react';

const ActionButton = ({ icon: Icon, text, onClick, className = '', disabled = false, variant = 'filled', isLoading = false, title = '' }) => {
  
  // Оновлені варіанти відповідно до Material 3 та index.css
  const variants = {
    filled: 'btn-filled',
    tonal: 'btn-tonal',
    outlined: 'btn-outlined',
    text: 'btn-text',
    danger: 'btn-danger',
  };

  // За замовчуванням використовуємо 'filled'
  const buttonClasses = variants[variant] || variants.filled;

  return (
    <button
      className={`${buttonClasses} ${className} ${isLoading ? 'opacity-70 cursor-wait' : ''}`}
      onClick={onClick}
      disabled={disabled || isLoading}
      title={title || text}
    >
      {isLoading ? (
        <LoaderCircle size={18} className={`animate-spin ${text ? 'mr-2' : ''}`} />
      ) : (
        Icon && <Icon size={18} className={text ? 'mr-2' : ''} />
      )}
      {text && <span>{text}</span>}
    </button>
  );
};

export default ActionButton;
