// src/components/NavButton.js
import React from 'react';

const NavButton = ({ icon: Icon, text, isActive, onClick, isCollapsed }) => (
  <button
    className={`flex items-center w-full p-3 rounded-full text-left text-base font-medium transition-all duration-200 ease-in-out group
      ${isActive 
        ? `bg-secondaryContainer text-onSecondaryContainer` 
        : `text-onSurfaceVariant hover:bg-onSurface/10 hover:text-onSurface`}
      ${isCollapsed ? 'justify-center' : ''}
    `}
    onClick={onClick}
    title={isCollapsed ? text : ''}
  >
    <Icon size={20} className={isCollapsed ? '' : 'mr-4'} />
    {!isCollapsed && <span className="flex-grow">{text}</span>}
  </button>
);

export default NavButton;
