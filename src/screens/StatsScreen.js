// src/screens/StatsScreen.js
import React, { useState, useMemo } from 'react';
import { ClipboardList, CheckCircle, Settings, Users, Download, Cloud, History } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useAppContext } from '../context/AppContext';
import StatCard from '../components/StatCard';
import StyledInput from '../components/StyledInput';
import { formatCurrency } from '../helpers';
import Loader from '../components/Loader';

const StatsScreen = () => {
  const { orders, dataLoading } = useAppContext();

  const getStartOfMonth = () => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]; };
  const getEndOfMonth = () => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0]; };
  const [startDate, setStartDate] = useState(getStartOfMonth());
  const [endDate, setEndDate] = useState(getEndOfMonth());

  const filteredOrdersByDate = useMemo(() => {
    if (!Array.isArray(orders)) return [];
    return orders.filter(order => {
      // --- ВИПРАВЛЕНО: Пряме використання об'єкта Date ---
      const orderDate = order.created_at;
      if (!(orderDate instanceof Date)) return false;
      
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      if (end) end.setHours(23, 59, 59, 999);
      return (!start || orderDate >= start) && (!end || orderDate <= end);
    });
  }, [orders, startDate, endDate]);

  const stats = useMemo(() => {
    const totalOrders = filteredOrdersByDate.length;
    const finishedOrders = filteredOrdersByDate.filter(order => order.status === 'Видано').length;
    const totalRevenue = filteredOrdersByDate.reduce((sum, order) => sum + (order.cost || 0), 0);
    const totalPartsCost = filteredOrdersByDate.reduce((sum, order) => sum + (order.parts_cost || 0), 0);
    const totalLaborCost = filteredOrdersByDate.reduce((sum, order) => sum + (order.labor_cost || 0), 0);
    
    return {
      totalOrders,
      inProgressOrders: filteredOrdersByDate.filter(order => order.status === 'В ремонті' || order.status === 'Прийнято').length,
      finishedOrders,
      totalRevenue,
      totalPartsCost,
      totalLaborCost,
      totalProfit: totalRevenue - totalPartsCost,
      avgRepairCost: totalOrders > 0 ? totalRevenue / totalOrders : 0,
    };
  }, [filteredOrdersByDate]);

  const monthlyRevenueData = useMemo(() => {
    if (!Array.isArray(orders)) return [];
    const revenueMap = new Map();
    const monthNames = ["Січ", "Лют", "Бер", "Кві", "Тра", "Чер", "Лип", "Сер", "Вер", "Жов", "Лис", "Гру"];
    const today = new Date();

    for (let i = 11; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      revenueMap.set(monthKey, { name: `${monthNames[date.getMonth()]} '${String(date.getFullYear()).slice(-2)}`, 'Дохід': 0 });
    }

    orders.forEach(order => {
      // --- ВИПРАВЛЕНО: Пряме використання об'єкта Date ---
      const orderDate = order.created_at;
      if (orderDate instanceof Date && order.status === 'Видано') {
        const monthKey = `${orderDate.getFullYear()}-${String(orderDate.getMonth() + 1).padStart(2, '0')}`;
        if (revenueMap.has(monthKey)) {
          revenueMap.get(monthKey)['Дохід'] += order.cost || 0;
        }
      }
    });
    return Array.from(revenueMap.values());
  }, [orders]);

  const topItems = useMemo(() => {
    const getTop = (key, count = 3) => {
        const itemCounts = filteredOrdersByDate.reduce((acc, order) => {
            const item = order[key];
            if (item) {
                const itemStr = String(item).trim();
                if (itemStr) acc[itemStr] = (acc[itemStr] || 0) + 1;
            }
            return acc;
        }, {});
        return Object.entries(itemCounts).sort(([, a], [, b]) => b - a).slice(0, count).map(([item, count]) => ({ item, count }));
    };
    return {
        manufacturers: getTop('manufacturer'),
        models: getTop('model'),
        issues: getTop('issue_description'),
    }
  }, [filteredOrdersByDate]);
  
  if (dataLoading && !orders) {
    return <Loader message="Завантаження статистики..." />;
  }

  const statCards = [
    { title: "Всього замовлень", value: stats.totalOrders, icon: ClipboardList, variant: 'primary' },
    { title: "Завершено", value: stats.finishedOrders, icon: CheckCircle, variant: 'success' },
    { title: "В роботі", value: stats.inProgressOrders, icon: Settings, variant: 'warning' },
    { title: "Загальний дохід", value: formatCurrency(stats.totalRevenue), icon: Download, variant: 'primary' },
    { title: "Чистий прибуток", value: formatCurrency(stats.totalProfit), icon: Cloud, variant: 'success' },
    { title: "Середній чек", value: formatCurrency(stats.avgRepairCost), icon: Users, variant: 'secondary' },
    { title: "Витрати на запчастини", value: formatCurrency(stats.totalPartsCost), icon: History, variant: 'danger' },
    { title: "Дохід від роботи", value: formatCurrency(stats.totalLaborCost), icon: Users, variant: 'success' },
  ];

  return (
    <div className="p-4 flex flex-col h-full overflow-y-auto hide-scrollbar space-y-6">
      <div className="glass-pane p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center">
        <h3 className="text-lg font-semibold shrink-0">Статистика за період:</h3>
        <StyledInput label="Від:" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <StyledInput label="До:" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => <StatCard key={i} {...stat} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-3 glass-pane p-6 rounded-2xl">
            <h3 className="text-lg font-semibold mb-4">Дохід за останні 12 місяців</h3>
            <ResponsiveContainer width="100%" height={250}>
                <LineChart data={monthlyRevenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--color-outline-variant))" />
                    <XAxis dataKey="name" stroke="hsl(var(--color-text-secondary))" fontSize={12} />
                    <YAxis stroke="hsl(var(--color-text-secondary))" fontSize={12} tickFormatter={(value) => formatCurrency(value)} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--color-surface))', borderColor: 'hsl(var(--color-outline))'}} formatter={(value) => formatCurrency(value)} />
                    <Legend />
                    <Line type="monotone" dataKey="Дохід" stroke="hsl(var(--color-primary))" strokeWidth={2} />
                </LineChart>
            </ResponsiveContainer>
        </div>
        <div className="glass-pane p-6 rounded-2xl">
            <h3 className="text-lg font-semibold mb-4">Топ виробники</h3>
            <ul>{topItems.manufacturers.map((item, index) => <li key={index} className="flex justify-between py-1"><span>{item.item}</span><span>{item.count}</span></li>)}</ul>
        </div>
        <div className="glass-pane p-6 rounded-2xl">
            <h3 className="text-lg font-semibold mb-4">Топ моделі</h3>
            <ul>{topItems.models.map((item, index) => <li key={index} className="flex justify-between py-1"><span>{item.item}</span><span>{item.count}</span></li>)}</ul>
        </div>
        <div className="glass-pane p-6 rounded-2xl">
            <h3 className="text-lg font-semibold mb-4">Топ несправності</h3>
            <ul>{topItems.issues.map((item, index) => <li key={index} className="flex justify-between py-1"><span>{item.item}</span><span>{item.count}</span></li>)}</ul>
        </div>
      </div>
    </div>
  );
};

export default StatsScreen;