// src/components/RecentOrderCard.js
import React from 'react';
import { Smartphone, Laptop } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { getStatusStyles } from '../helpers';

const RecentOrderCard = ({ order, onViewDetails }) => {
  // --- ВИПРАВЛЕНО: Додано отримання теми з контексту ---
  const { statusColors, theme } = useAppContext();
  if (!order) return null;

  // --- ВИПРАВЛЕНО: Передаємо theme.mode у функцію ---
  const { textColor } = getStatusStyles(order.status, statusColors, theme.mode);
  const deviceType = order.manufacturer?.toLowerCase().includes('macbook') ? 'laptop' : 'smartphone';

  return (
    <div
      className="flex items-center p-3 rounded-lg hover:bg-surface transition-colors cursor-pointer"
      onClick={() => onViewDetails(order)}
    >
      <div className="w-10 h-10 bg-surface border border-outline-variant rounded-lg flex items-center justify-center mr-4">
        {deviceType === 'laptop' ? <Laptop className="text-text-secondary" /> : <Smartphone className="text-text-secondary" />}
      </div>
      <div className="flex-grow">
        <p className="font-semibold text-text-primary">{order.manufacturer} {order.model}</p>
        <p className="text-sm text-text-secondary">{order.issue_description}</p>
      </div>
      <div className="text-sm font-semibold" style={{ color: textColor }}>{order.status}</div>
    </div>
  );
};

export default RecentOrderCard;
