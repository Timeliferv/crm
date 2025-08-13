// src/components/StatCard.js
import React from 'react';

const StatCard = ({ title, value, icon: Icon, variant = 'primary' }) => {
  const variants = {
    primary: { bg: 'bg-primaryContainer', text: 'text-onPrimaryContainer' },
    success: { bg: 'bg-green-500/20', text: 'text-green-400' },
    warning: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
    secondary: { bg: 'bg-secondaryContainer', text: 'text-onSecondaryContainer' },
    danger: { bg: 'bg-errorContainer', text: 'text-onErrorContainer' },
  };

  const classes = variants[variant] || variants.primary;

  return (
    <div className="pane p-4 flex items-center gap-4">
      <div className={`p-3 rounded-full ${classes.bg}`}>
        <Icon className={`w-6 h-6 ${classes.text}`} />
      </div>
      <div>
        <p className="text-sm text-onSurfaceVariant">{title}</p>
        <p className="text-2xl font-bold text-onSurface">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
