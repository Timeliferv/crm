import React from 'react';
import { PlusCircle, Users, BarChart } from 'lucide-react';
import ActionButton from './ActionButton';

const QuickActionsCard = ({ onAddOrder, onShowStats, onAddClient }) => (
  <div
    className="pane p-5 flex flex-col space-y-4"
  >
    <h3 className="text-lg font-semibold text-onSurface">Швидкі дії</h3>
    <ActionButton icon={PlusCircle} text="Створити замовлення" onClick={onAddOrder} variant="filled" className="w-full" />
    <ActionButton icon={Users} text="Додати клієнта" onClick={onAddClient} variant="tonal" className="w-full" />
    <ActionButton icon={BarChart} text="Статистика" onClick={onShowStats} variant="tonal" className="w-full" />
  </div>
);

export default QuickActionsCard;
