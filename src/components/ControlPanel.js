import React from 'react';
import ActionButton from './ActionButton';

// --- ЗМІНЕНО: Видалено непотрібні пропси isDarkMode та bgColor ---
const ControlPanel = ({ actions, isIconOnly = true }) => (
  <div className="flex items-center justify-start space-x-2">
    {actions.map((action, index) => (
      <ActionButton
        key={index}
        icon={action.icon}
        text={action.text}
        onClick={action.onClick}
        disabled={action.disabled}
        className={action.className}
        isIconOnly={isIconOnly}
        // --- ЗМІНЕНО: Додано variant для гнучкості ---
        variant={action.variant || 'secondary'}
      />
    ))}
  </div>
);

export default ControlPanel;
