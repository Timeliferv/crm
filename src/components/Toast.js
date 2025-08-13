import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';

const Toast = ({ message, type, onClose }) => {
  const isSuccess = type === 'success';
  
  const styleClasses = isSuccess 
    ? 'bg-primaryContainer text-onPrimaryContainer' 
    : 'bg-errorContainer text-onErrorContainer';
  
  const Icon = isSuccess ? CheckCircle : AlertCircle;

  useEffect(() => {
    const timer = setTimeout(() => onClose(), 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl shadow-lg flex items-center space-x-4 z-[100] animate-fade-in ${styleClasses}`}
    >
      <Icon size={22} />
      <span>{message}</span>
      <button onClick={onClose} className="p-1 rounded-full hover:bg-black/10 transition-colors">
        <X size={18} />
      </button>
    </div>
  );
};

export default Toast;
