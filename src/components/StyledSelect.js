// src/components/StyledSelect.js
import React from 'react';
import { ChevronDown } from 'lucide-react';

const StyledSelect = ({ label, className = '', ...props }) => (
  <label className={`flex flex-col text-sm font-medium w-full text-text-secondary ${className}`}>
    {label && <span className="mb-1">{label}</span>}
    <div className="relative">
        <select
          {...props}
          className="input-base appearance-none pr-8"
        >
          {props.children}
        </select>
        <ChevronDown size={20} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-tertiary" />
    </div>
  </label>
);

export default StyledSelect;