// src/components/StyledInput.js
import React from 'react';
import { X } from 'lucide-react';

const StyledInput = ({ label, icon: Icon, className = '', onClear, ...props }) => (
  <label className={`flex flex-col text-sm font-medium w-full text-text-secondary ${className}`}>
    {label && <span className="mb-1">{label}</span>}
    <div className="relative flex items-center w-full">
      {Icon && <Icon size={20} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-tertiary" />}
      <input
        {...props}
        className={`input-base ${Icon ? 'pl-10' : ''} ${props.value && onClear ? 'pr-10' : ''}`}
      />
      {props.value && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-text-tertiary hover:text-text-primary hover:bg-surface-200"
        >
          <X size={16} />
        </button>
      )}
    </div>
  </label>
);

export default StyledInput;